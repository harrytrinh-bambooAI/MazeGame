// Lưu trữ IndexedDB (bản local). Mỗi commit = 1 transaction trên mọi store liên quan → nguyên tử.
import { recordKey, type Change, type StoreName } from '@/domain/records';
import {
  CHAR_STORES,
  SESSION_STORES,
  STORE_NAMES,
  emptySaveData,
  type BackupRecord,
  type LoadedCharacterState,
  type SaveData,
  type StorageAdapter,
} from './types';

const DB_NAME = 'me-cung-anh-sang';

/** Bước nâng cấu trúc DB. Chỉ THÊM bước mới, không sửa bước cũ. */
const SCHEMA_STEPS: ((db: IDBDatabase) => void)[] = [
  (db) => {
    db.createObjectStore('characters');
    db.createObjectStore('items').createIndex('charId', 'charId');
    db.createObjectStore('stacks').createIndex('charId', 'charId');
    db.createObjectStore('ledger').createIndex('charId', 'charId');
    db.createObjectStore('grants').createIndex('charId', 'charId');
    db.createObjectStore('meta');
    db.createObjectStore('backups');
  },
  // v2 (E7–E9): lịch sử bán, cửa hàng, mê cung đang dở.
  (db) => {
    db.createObjectStore('sales').createIndex('charId', 'charId');
    db.createObjectStore('shops').createIndex('charId', 'charId');
    db.createObjectStore('mazes').createIndex('charId', 'charId');
  },
];

const req = <T>(r: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

const done = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Giao dịch IndexedDB lỗi'));
    tx.onabort = () => reject(tx.error ?? new Error('Giao dịch IndexedDB bị hủy'));
  });

export class IdbStorage implements StorageAdapter {
  private constructor(private db: IDBDatabase) {}

  static async open(name = DB_NAME, factory: IDBFactory = indexedDB): Promise<IdbStorage> {
    const open = factory.open(name, SCHEMA_STEPS.length);
    open.onupgradeneeded = (e) => {
      for (let v = e.oldVersion; v < SCHEMA_STEPS.length; v++) SCHEMA_STEPS[v]!(open.result);
    };
    const db = await req(open);
    // Tab khác mở bản game mới hơn → đóng để không chặn nâng cấp.
    db.onversionchange = () => db.close();
    return new IdbStorage(db);
  }

  async listCharacters() {
    const tx = this.db.transaction('characters', 'readonly');
    return req(tx.objectStore('characters').getAll()) as Promise<SaveData['characters']>;
  }

  async loadCharacterState(charId: string) {
    const tx = this.db.transaction(['characters', ...SESSION_STORES], 'readonly');
    const [character, ...rest] = await Promise.all([
      req(tx.objectStore('characters').get(charId)),
      ...SESSION_STORES.map((s) => req(tx.objectStore(s).index('charId').getAll(charId))),
    ]);
    if (!character) return null;
    const out: Record<string, unknown> = { character };
    SESSION_STORES.forEach((s, i) => (out[s] = rest[i]));
    return out as unknown as LoadedCharacterState;
  }

  async findLedger(requestId: string) {
    const tx = this.db.transaction('ledger', 'readonly');
    return (await req(tx.objectStore('ledger').get(requestId))) ?? undefined;
  }

  async commit(changes: readonly Change[]) {
    if (changes.length === 0) return;
    const stores = [...new Set(changes.map((c) => c.store))];
    const tx = this.db.transaction(stores, 'readwrite', { durability: 'strict' });
    const finished = done(tx);
    try {
      for (const ch of changes) {
        const os = tx.objectStore(ch.store);
        if (ch.op === 'put') os.put(ch.value, recordKey(ch.store, ch.value as never));
        else os.delete(ch.key);
      }
    } catch (e) {
      tx.abort();
      await finished.catch(() => {});
      throw e;
    }
    await finished;
  }

  async deleteCharacter(charId: string) {
    const stores: StoreName[] = ['characters', ...CHAR_STORES];
    const tx = this.db.transaction(stores, 'readwrite');
    const finished = done(tx);
    tx.objectStore('characters').delete(charId);
    for (const s of CHAR_STORES) {
      const keys = await req(tx.objectStore(s).index('charId').getAllKeys(charId));
      for (const k of keys) tx.objectStore(s).delete(k);
    }
    await finished;
  }

  async exportData(): Promise<SaveData> {
    const tx = this.db.transaction([...STORE_NAMES], 'readonly');
    const out = emptySaveData();
    await Promise.all(
      STORE_NAMES.map(async (s) => {
        (out[s] as unknown[]) = await req(tx.objectStore(s).getAll());
      }),
    );
    return out;
  }

  async replaceAll(data: SaveData) {
    const tx = this.db.transaction([...STORE_NAMES], 'readwrite', { durability: 'strict' });
    const finished = done(tx);
    for (const s of STORE_NAMES) {
      const os = tx.objectStore(s);
      os.clear();
      for (const v of data[s]) os.put(v, recordKey(s, v as never));
    }
    await finished;
  }

  async getMeta<T>(key: string) {
    const tx = this.db.transaction('meta', 'readonly');
    return (await req(tx.objectStore('meta').get(key))) as T | undefined;
  }

  async setMeta(key: string, value: unknown) {
    const tx = this.db.transaction('meta', 'readwrite');
    tx.objectStore('meta').put(value, key);
    await done(tx);
  }

  async readBackups() {
    const tx = this.db.transaction('backups', 'readonly');
    return req(tx.objectStore('backups').getAll()) as Promise<BackupRecord[]>;
  }

  async writeBackup(backup: BackupRecord) {
    const tx = this.db.transaction('backups', 'readwrite');
    tx.objectStore('backups').put(backup, backup.slot);
    await done(tx);
  }

  close() {
    this.db.close();
  }
}
