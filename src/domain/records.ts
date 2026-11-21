// Bản ghi được lưu bền (IndexedDB ở bản local, PostgreSQL ở bản server — cùng hình dạng).
// Schema zod dùng để kiểm khi tải save, nhập file save và trong migration.
import { z } from 'zod';
import { ClassId, RarityId, SlotId } from '@/content';

/** v2 (E7–E9): item.affixes/paidPrice/junk, character.autosell, store mới sales/shops/mazes. */
export const SAVE_VERSION = 2;

export const Gender = z.enum(['male', 'female']);
export type Gender = z.infer<typeof Gender>;

/** Mã pet (danh sách ở content `pets.json`; lệnh pet.choose kiểm mã có thật). */
export const PetId = z.string().min(1);
export type PetId = z.infer<typeof PetId>;

/** Tự bán: MẶC ĐỊNH TẮT; chỉ cho phép Thường/Tốt (Input 14.3). */
export const AutoSellPolicy = z.object({
  enabled: z.boolean(),
  rarities: z.array(RarityId),
});
export type AutoSellPolicy = z.infer<typeof AutoSellPolicy>;
export const DEFAULT_AUTOSELL: AutoSellPolicy = { enabled: false, rarities: ['common'] };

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
  autosell: AutoSellPolicy,
  /** Chỉ số cộng thêm từ cheat/kiểm thử (phẳng). Vắng = không có. */
  cheatStats: z.partialRecord(z.enum(['hp', 'mana', 'atk', 'def', 'speed']), z.number()).optional(),
  /** Ngoại hình pet đang dùng (mã trong pets.json → skins; cần cờ mở khóa). Vắng = mặc định. */
  petSkin: z.string().optional(),
  /** Tên tự đặt cho xe hàng (thẻ tên xe — SQ-BUON-01). */
  cartName: z.string().max(16).optional(),
  /** Tổng thời gian đã chơi (ms) — hiện ở màn chọn người chơi. Vắng = 0 (save cũ). */
  playMs: z.number().int().min(0).optional(),
  /** Tổng số đom đóm nhận ở thẻ cuối chuyến (0–3 mỗi chuyến). Vắng = 0 (save cũ). */
  fireflies: z.number().int().min(0).optional(),
  /** Sổ Quái (đợt 3A): số quái hạ theo mã loài / số tinh anh hạ. Vắng = 0 (save cũ). Thuần trang trí. */
  kills: z.record(z.string(), z.number().int().min(0)).optional(),
  eliteKills: z.record(z.string(), z.number().int().min(0)).optional(),
  /** Điểm chiến công theo pet (đợt 3A) → chặng "ánh sáng" 0–3. Vắng = 0 (save cũ). */
  petDeeds: z.record(z.string(), z.number().int().min(0)).optional(),
});
export type CharacterRecord = z.infer<typeof CharacterRecord>;

export const ItemSource = z.enum(['DROP', 'SHOP', 'CRAFT', 'QUEST', 'STARTER', 'BUYBACK']);
export type ItemSource = z.infer<typeof ItemSource>;

export const StatLine = z.object({ stat: z.string(), value: z.number() });
export type StatLine = z.infer<typeof StatLine>;

export const ItemRecord = z.object({
  id: z.string(),
  charId: z.string(),
  templateId: z.string(),
  level: z.number().int().min(1),
  rarity: RarityId,
  slot: SlotId,
  setId: z.string().nullable(),
  /** Tên phiên bản của quà mốc (vd "Mầm Sáng") — hiện sau tên món. */
  title: z.string().optional(),
  /** Thuộc tính thực tế đã sinh — không tính lại khi cân bằng đổi (Input 20.3). */
  stats: z.array(StatLine),
  /** Thuộc tính phụ (0–4 theo độ hiếm). */
  affixes: z.array(StatLine),
  source: ItemSource,
  /** Giá thực trả khi mua ở cửa hàng — giới hạn giá bán lại (Input 17.2). */
  paidPrice: z.number().int().nullable(),
  locked: z.boolean(),
  favorite: z.boolean(),
  /** Người chơi đánh dấu "không cần" → bỏ bảo vệ theo nguồn (Input 14.4). */
  junk: z.boolean(),
  isNew: z.boolean(),
  /** Viền lấp lánh (rèn theo nhịp 3/3) — chỉ để ngắm, không đổi chỉ số hay giá. Vắng = không. */
  sparkle: z.boolean().optional(),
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

/** Lịch sử bán (thủ công + tự bán). Mua lại trả đúng `gold`, chỉ một lần (Input 14.6). */
export const SaleRecord = z.object({
  id: z.string(),
  charId: z.string(),
  itemId: z.string(),
  gold: z.number().int().min(0),
  auto: z.boolean(),
  at: z.number(),
  requestId: z.string(),
  boughtBack: z.boolean(),
});
export type SaleRecord = z.infer<typeof SaleRecord>;

/** Đề nghị bán ở cửa hàng — thuộc tính & giá chốt lúc sinh (Input 15.6). */
export const OfferRecord = z.object({
  offerId: z.string(),
  visitId: z.string(),
  templateId: z.string(),
  slot: SlotId,
  level: z.number().int().min(1),
  rarity: RarityId,
  setId: z.string().nullable(),
  stats: z.array(StatLine),
  affixes: z.array(StatLine),
  price: z.number().int().min(0),
  purchased: z.boolean(),
});
export type OfferRecord = z.infer<typeof OfferRecord>;

/** Cửa hàng của nhân vật: lượt ghé hiện tại + kệ ghim (tối đa 3, không hết hạn). */
export const ShopRecord = z.object({
  charId: z.string(),
  visitId: z.string().nullable(),
  visitCount: z.number().int().min(0),
  offers: z.array(OfferRecord),
  pins: z.array(OfferRecord),
});
export type ShopRecord = z.infer<typeof ShopRecord>;

/** Mê cung đang chơi dở (ghi đè mỗi lần lưu, xóa khi kết thúc). `state` do game tự định nghĩa (JSON). */
export const MazeRecord = z.object({
  charId: z.string(),
  mazeKey: z.string(),
  levelId: z.string(),
  seed: z.string(),
  runId: z.string(),
  state: z.unknown(),
  updatedAt: z.number(),
});
export type MazeRecord = z.infer<typeof MazeRecord>;

export type StoreName = 'characters' | 'items' | 'stacks' | 'ledger' | 'grants' | 'sales' | 'shops' | 'mazes';

export interface StoreRecordMap {
  characters: CharacterRecord;
  items: ItemRecord;
  stacks: StackRecord;
  ledger: LedgerRecord;
  grants: GrantRecord;
  sales: SaleRecord;
  shops: ShopRecord;
  mazes: MazeRecord;
}

/** Thay đổi nguyên tử do một lệnh sinh ra; tầng lưu trữ áp tất cả hoặc không gì cả. */
export type Change =
  { [S in StoreName]: { store: S; op: 'put'; value: StoreRecordMap[S] } | { store: S; op: 'delete'; key: string } }[StoreName];

export const stackId = (charId: string, key: string) => `${charId}|${key}`;
export const grantId = (charId: string, key: string) => `${charId}|${key}`;
export const mazeId = (charId: string, mazeKey: string) => `${charId}|${mazeKey}`;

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
    case 'sales':
      return (value as SaleRecord).id;
    case 'shops':
      return (value as ShopRecord).charId;
    case 'mazes':
      return mazeId((value as MazeRecord).charId, (value as MazeRecord).mazeKey);
  }
  throw new Error(`store lạ: ${String(store)}`);
}
