import type {
  Change,
  CharacterRecord,
  GrantRecord,
  ItemRecord,
  LedgerRecord,
  MazeRecord,
  SaleRecord,
  ShopRecord,
  StackRecord,
  StoreName,
  StoreRecordMap,
} from '@/domain/records';

export interface LoadedCharacterState {
  character: CharacterRecord;
  items: ItemRecord[];
  stacks: StackRecord[];
  grants: GrantRecord[];
  sales: SaleRecord[];
  /** Bản ghi cửa hàng (0 hoặc 1). */
  shops: ShopRecord[];
  mazes: MazeRecord[];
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

/** Kho từ chối ghi: dữ liệu trên ổ đã do bản game mới hơn ghi (kiểm ngay trong giao dịch ghi). */
export class NewerDataError extends Error {
  override name = 'NewerDataError';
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
  /** Đọc cả kho rồi ghi lại trong MỘT giao dịch, không lệnh nào chen giữa được. `next` trả `undefined` = không ghi gì (kết quả `false`). */
  rewrite(next: (current: SaveData) => SaveData | undefined): Promise<boolean>;
  getMeta<T>(key: string): Promise<T | undefined>;
  setMeta(key: string, value: unknown): Promise<void>;
  readBackups(): Promise<BackupRecord[]>;
  writeBackup(backup: BackupRecord): Promise<void>;
  close(): void;
}

export const STORE_NAMES: readonly StoreName[] = ['characters', 'items', 'stacks', 'ledger', 'grants', 'sales', 'shops', 'mazes'];

/** Store chứa dữ liệu riêng của nhân vật (có trường charId). */
export const CHAR_STORES = ['items', 'stacks', 'ledger', 'grants', 'sales', 'shops', 'mazes'] as const;
/** Store nạp vào phiên chơi khi mở nhân vật (sổ giao dịch không nạp). */
export const SESSION_STORES = ['items', 'stacks', 'grants', 'sales', 'shops', 'mazes'] as const;

export const emptySaveData = (): SaveData => ({
  characters: [],
  items: [],
  stacks: [],
  ledger: [],
  grants: [],
  sales: [],
  shops: [],
  mazes: [],
});
