import type {
  Change,
  CharacterRecord,
  GrantRecord,
  ItemRecord,
  LedgerRecord,
  StackRecord,
  StoreName,
  StoreRecordMap,
} from '@/domain/records';

export interface LoadedCharacterState {
  character: CharacterRecord;
  items: ItemRecord[];
  stacks: StackRecord[];
  grants: GrantRecord[];
}

export type SaveData = { [S in StoreName]: StoreRecordMap[S][] };

export interface SaveBundle {
  format: 'mca-save';
  saveVersion: number;
  exportedAt: number;
  data: SaveData;
  /** FNV-1a của JSON `data` — phát hiện file hỏng/bị sửa tay. */
  checksum: string;
}

export interface BackupRecord {
  slot: number;
  at: number;
  bundle: SaveBundle;
}

/**
 * Cổng lưu trữ. Bản local: IndexedDB; bản test: bộ nhớ; bản server: PostgreSQL.
 * `commit` PHẢI nguyên tử: áp hết hoặc không áp gì.
 */
export interface StorageAdapter {
  listCharacters(): Promise<CharacterRecord[]>;
  loadCharacterState(charId: string): Promise<LoadedCharacterState | null>;
  findLedger(requestId: string): Promise<LedgerRecord | undefined>;
  commit(changes: readonly Change[]): Promise<void>;
  deleteCharacter(charId: string): Promise<void>;
  exportData(): Promise<SaveData>;
  /** Xóa sạch và ghi lại toàn bộ (dùng khi nhập save / khôi phục backup) — nguyên tử. */
  replaceAll(data: SaveData): Promise<void>;
  getMeta<T>(key: string): Promise<T | undefined>;
  setMeta(key: string, value: unknown): Promise<void>;
  readBackups(): Promise<BackupRecord[]>;
  writeBackup(backup: BackupRecord): Promise<void>;
  close(): void;
}

export const STORE_NAMES: readonly StoreName[] = ['characters', 'items', 'stacks', 'ledger', 'grants'];

export const emptySaveData = (): SaveData => ({ characters: [], items: [], stacks: [], ledger: [], grants: [] });
