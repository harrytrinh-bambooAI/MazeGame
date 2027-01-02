// Lưu trữ IndexedDB (bản local). Mỗi commit = 1 transaction trên mọi store liên quan → nguyên tử.
import { SAVE_VERSION, recordKey, type Change, type StoreName } from '@/domain/records';
import {
  CHAR_STORES,
  SESSION_STORES,
  STORE_NAMES,
  emptySaveData,
  NewerDataError,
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
  // v3 (K-251231-936): bước rỗng, dữ liệu không đổi. Thẻ mã 0.9.x còn mở tự đóng kho (`onversionchange`), mở lại thì bị
  // trình duyệt từ chối (VersionError) nên không ghi đè được. Bản quay lui phải giữ bước này (PD-776).
  () => {},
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

  /** `onBlocked`: thẻ khác chưa chịu đóng kho, lời hứa chờ tới khi nó đóng. */
  static async open(name = DB_NAME, factory: IDBFactory = indexedDB, onBlocked?: () => void): Promise<IdbStorage> {
    const open = factory.open(name, SCHEMA_STEPS.length);
    open.onblocked = () => onBlocked?.();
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

  /** Mọi lần ghi đi qua đây: đọc số bản lưu TRONG CÙNG giao dịch ghi, tab khác đã nâng dữ liệu thì huỷ, không ghi gì (K-838 L3). */
  private async write(stores: (StoreName | 'backups')[], fill: (tx: IDBTransaction) => unknown, durability: IDBTransactionDurability = 'default') {
    const tx = this.db.transaction([...new Set([...stores, 'meta'])], 'readwrite', { durability });
    const finished = done(tx);
    try {
      const version = await req(tx.objectStore('meta').get('saveVersion'));
      if (typeof version === 'number' && version > SAVE_VERSION) throw new NewerDataError();
      await fill(tx);
    } catch (e) {
      try {
        tx.abort();
      } catch {
        // giao dịch đã tự huỷ
      }
      await finished.catch(() => {});
      throw e;
    }
    await finished;
  }

  async commit(changes: readonly Change[]) {
    if (changes.length === 0) return;
    await this.write(
      changes.map((c) => c.store),
      (tx) => {
        for (const ch of changes) {
          const os = tx.objectStore(ch.store);
          if (ch.op === 'put') os.put(ch.value, recordKey(ch.store, ch.value as never));
          else os.delete(ch.key);
        }
      },
      'strict',
    );
  }

  async deleteCharacter(charId: string) {
    await this.write(['characters', ...CHAR_STORES], async (tx) => {
      tx.objectStore('characters').delete(charId);
      for (const s of CHAR_STORES) {
        const keys = await req(tx.objectStore(s).index('charId').getAllKeys(charId));
        for (const k of keys) tx.objectStore(s).delete(k);
      }
    });
  }

  async exportData(): Promise<SaveData> {
    return this.readAll(this.db.transaction([...STORE_NAMES], 'readonly'));
  }

  private async readAll(tx: IDBTransaction): Promise<SaveData> {
    const out = emptySaveData();
    await Promise.all(
      STORE_NAMES.map(async (s) => {
        (out[s] as unknown[]) = await req(tx.objectStore(s).getAll());
      }),
    );
    return out;
  }

  private putAll(tx: IDBTransaction, data: SaveData) {
    for (const n of STORE_NAMES) {
      const os = tx.objectStore(n);
      os.clear();
      for (const v of data[n]) os.put(v, recordKey(n, v as never));
    }
  }

  async replaceAll(data: SaveData) {
    await this.write([...STORE_NAMES], (tx) => this.putAll(tx, data), 'strict');
  }

  async rewrite(next: (current: SaveData) => SaveData | undefined) {
    let written = false;
    await this.write(
      [...STORE_NAMES],
      async (tx) => {
        const data = next(await this.readAll(tx));
        if (data) this.putAll(tx, data);
        written = !!data;
      },
      'strict',
    );
    return written;
  }

  async getMeta<T>(key: string) {
    const tx = this.db.transaction('meta', 'readonly');
    return (await req(tx.objectStore('meta').get(key))) as T | undefined;
  }

  async setMeta(key: string, value: unknown) {
    await this.write([], (tx) => tx.objectStore('meta').put(value, key));
  }

  async readBackups() {
    const tx = this.db.transaction('backups', 'readonly');
    return req(tx.objectStore('backups').getAll()) as Promise<BackupRecord[]>;
  }

  async writeBackup(backup: BackupRecord) {
    await this.write(['backups'], (tx) => tx.objectStore('backups').put(backup, backup.slot));
  }

  close() {
    this.db.close();
  }
}
