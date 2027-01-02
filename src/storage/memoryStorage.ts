// Lưu trữ trong bộ nhớ — dùng cho test và chế độ chơi không lưu. Hành vi nguyên tử giống IndexedDB.
import { recordKey, type Change, type StoreName } from '@/domain/records';
import type { LoadedCharacterState } from './types';
import { CHAR_STORES, SESSION_STORES, STORE_NAMES, emptySaveData, type BackupRecord, type SaveData, type StorageAdapter } from './types';

type Stores = Record<StoreName, Map<string, unknown>>;

export class MemoryStorage implements StorageAdapter {
  private stores: Stores = Object.fromEntries(STORE_NAMES.map((s) => [s, new Map()])) as Stores;
  private meta = new Map<string, unknown>();
  private backups = new Map<number, BackupRecord>();
  /** Test: làm commit kế tiếp thất bại giữa chừng (giả lập mất điện/tab bị đóng). */
  failNextCommit = false;

  private all<S extends StoreName>(s: S) {
    return [...this.stores[s].values()].map((v) => structuredClone(v)) as SaveData[S];
  }

  async listCharacters() {
    return this.all('characters');
  }

  async loadCharacterState(charId: string) {
    const character = this.stores.characters.get(charId);
    if (!character) return null;
    const out: Record<string, unknown> = { character: structuredClone(character) };
    for (const s of SESSION_STORES) {
      const list: unknown[] = [];
      for (const v of this.stores[s].values()) if ((v as { charId: string }).charId === charId) list.push(structuredClone(v));
      out[s] = list;
    }
    return out as unknown as LoadedCharacterState;
  }

  async findLedger(requestId: string) {
    const r = this.stores.ledger.get(requestId);
    return r ? (structuredClone(r) as SaveData['ledger'][number]) : undefined;
  }

  async commit(changes: readonly Change[]) {
    // Dựng bản nháp rồi mới tráo vào → lỗi giữa chừng không để lại trạng thái nửa vời.
    const draft = Object.fromEntries(STORE_NAMES.map((s) => [s, new Map(this.stores[s])])) as Stores;
    changes.forEach((ch, i) => {
      if (this.failNextCommit && i === Math.floor(changes.length / 2)) {
        this.failNextCommit = false;
        throw new Error('Giả lập lỗi giữa giao dịch');
      }
      if (ch.op === 'put') draft[ch.store].set(recordKey(ch.store, ch.value as never), structuredClone(ch.value));
      else draft[ch.store].delete(ch.key);
    });
    this.stores = draft;
  }

  async deleteCharacter(charId: string) {
    this.stores.characters.delete(charId);
    for (const s of CHAR_STORES) {
      for (const [k, v] of this.stores[s]) if ((v as { charId: string }).charId === charId) this.stores[s].delete(k);
    }
  }

  async exportData(): Promise<SaveData> {
    return this.snapshot();
  }

  async rewrite(next: (current: SaveData) => SaveData | undefined) {
    const data = next(this.snapshot()); // đọc và ghi liền nhau, không `await` ở giữa
    if (!data) return false;
    await this.replaceAll(data);
    return true;
  }

  private snapshot(): SaveData {
    const out = emptySaveData();
    for (const s of STORE_NAMES) (out[s] as unknown[]) = this.all(s);
    return out;
  }

  async replaceAll(data: SaveData) {
    const next = Object.fromEntries(STORE_NAMES.map((s) => [s, new Map()])) as Stores;
    for (const s of STORE_NAMES) {
      for (const v of data[s]) next[s].set(recordKey(s, v as never), structuredClone(v));
    }
    this.stores = next;
  }

  async getMeta<T>(key: string) {
    return this.meta.get(key) as T | undefined;
  }

  async setMeta(key: string, value: unknown) {
    this.meta.set(key, structuredClone(value));
  }

  async readBackups() {
    return [...this.backups.values()].map((b) => structuredClone(b));
  }

  async writeBackup(backup: BackupRecord) {
    this.backups.set(backup.slot, structuredClone(backup));
  }

  /** Test: ghi đè thẳng một bản ghi (giả lập dữ liệu hỏng). */
  corrupt(store: StoreName, key: string, value: unknown) {
    this.stores[store].set(key, value);
  }

  close() {}
}
