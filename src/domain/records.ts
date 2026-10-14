// Bản ghi được lưu bền (IndexedDB ở bản local, PostgreSQL ở bản server — cùng hình dạng).
// Schema zod dùng để kiểm khi tải save, nhập file save và trong migration.
import { z } from 'zod';
import { ClassId, RarityId, SlotId } from '@/content';

export const SAVE_VERSION = 1;

export const Gender = z.enum(['male', 'female']);
export type Gender = z.infer<typeof Gender>;

export const PetId = z.enum(['drone', 'fox', 'turtle']);
export type PetId = z.infer<typeof PetId>;

export const CharacterRecord = z.object({
  id: z.string(),
  name: z.string().min(1).max(24),
  classId: ClassId,
  gender: Gender,
  level: z.number().int().min(1),
  exp: z.number().int().min(0),
  gold: z.number().int().min(0),
  hp: z.number().min(0),
  mana: z.number().min(0),
  unlockedRegions: z.array(z.string()),
  flags: z.record(z.string(), z.literal(true)),
  equipment: z.partialRecord(SlotId, z.string()),
  petId: PetId.nullable(),
  teleports: z.array(z.string()),
  createdAt: z.number(),
  updatedAt: z.number(),
  contentVersion: z.number().int(),
});
export type CharacterRecord = z.infer<typeof CharacterRecord>;

export const ItemSource = z.enum(['DROP', 'SHOP', 'CRAFT', 'QUEST', 'STARTER', 'BUYBACK']);
export type ItemSource = z.infer<typeof ItemSource>;

export const ItemRecord = z.object({
  id: z.string(),
  charId: z.string(),
  templateId: z.string(),
  level: z.number().int().min(1),
  rarity: RarityId,
  slot: SlotId,
  setId: z.string().nullable(),
  /** Thuộc tính thực tế đã sinh — không tính lại khi cân bằng đổi (Input 20.3). */
  stats: z.array(z.object({ stat: z.string(), value: z.number() })),
  source: ItemSource,
  locked: z.boolean(),
  favorite: z.boolean(),
  isNew: z.boolean(),
  state: z.enum(['OWNED', 'SOLD']),
  acquiredAt: z.number(),
});
export type ItemRecord = z.infer<typeof ItemRecord>;

/** Vật phẩm đếm số lượng: vật phẩm dùng, nguyên liệu, huy hiệu, trang sách. key = "<loại>:<id>". */
export const StackRecord = z.object({ charId: z.string(), key: z.string(), qty: z.number().int().min(0) });
export type StackRecord = z.infer<typeof StackRecord>;

export const LedgerRecord = z.object({
  requestId: z.string(),
  charId: z.string(),
  type: z.string(),
  at: z.number(),
  goldBefore: z.number().int(),
  goldAfter: z.number().int(),
  itemsIn: z.array(z.string()),
  itemsOut: z.array(z.string()),
  stacksDelta: z.record(z.string(), z.number().int()),
  /** Kết quả trả lại nguyên văn khi cùng requestId được gửi lại. */
  result: z.unknown(),
});
export type LedgerRecord = z.infer<typeof LedgerRecord>;

/** Sự kiện phần thưởng đã cấp — khóa theo nguồn để tải lại game không cấp lại (LOOT-02). */
export const GrantRecord = z.object({ charId: z.string(), key: z.string(), requestId: z.string(), at: z.number() });
export type GrantRecord = z.infer<typeof GrantRecord>;

export type StoreName = 'characters' | 'items' | 'stacks' | 'ledger' | 'grants';

export interface StoreRecordMap {
  characters: CharacterRecord;
  items: ItemRecord;
  stacks: StackRecord;
  ledger: LedgerRecord;
  grants: GrantRecord;
}

/** Thay đổi nguyên tử do một lệnh sinh ra; tầng lưu trữ áp tất cả hoặc không gì cả. */
export type Change =
  { [S in StoreName]: { store: S; op: 'put'; value: StoreRecordMap[S] } | { store: S; op: 'delete'; key: string } }[StoreName];

export const stackId = (charId: string, key: string) => `${charId}|${key}`;
export const grantId = (charId: string, key: string) => `${charId}|${key}`;

/** Khóa chính của bản ghi trong từng store. */
export function recordKey<S extends StoreName>(store: S, value: StoreRecordMap[S]): string {
  switch (store) {
    case 'characters':
    case 'items':
      return (value as CharacterRecord | ItemRecord).id;
    case 'stacks':
      return stackId((value as StackRecord).charId, (value as StackRecord).key);
    case 'grants':
      return grantId((value as GrantRecord).charId, (value as GrantRecord).key);
    case 'ledger':
      return (value as LedgerRecord).requestId;
  }
  throw new Error(`store lạ: ${String(store)}`);
}
