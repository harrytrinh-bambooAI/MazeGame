// Bản ghi được lưu bền (IndexedDB ở bản local, PostgreSQL ở bản server — cùng hình dạng).
// Schema zod dùng để kiểm khi tải save, nhập file save và trong migration.
import { z } from 'zod';
import { ClassId, RarityId, SlotId } from '@/content';

/** v2 (E7–E9): item.affixes/paidPrice/junk, character.autosell, store mới sales/shops/mazes. v3 (K-477): cờ hoàn điểm Trấn Phái `talrefund:*`. v4 (S96-07): nghề Sát Thủ `assassin` (bước migrate 3→4 rỗng; bản cũ không có nghề này). v5 (S97-12): nghề Dược Sĩ `alchemist` (bước migrate 4→5 rỗng). v6 (GT-1): nghề Người Gọi Thú `beastmaster` (bước migrate 5→6 rỗng). */
export const SAVE_VERSION = 6;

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

/** Đồ trên dây (đổi đồ PD-477): id mẫu, độ hiếm, cấp, dòng chỉ số đã quay (cơ bản trước, phụ sau), sao (1 = viền lấp lánh). Không id bản lưu. */
export const TradeItemWire = z.object({
  id: z.string().min(1).max(40),
  rarity: z.string().max(16),
  lv: z.number().int().min(1).max(999),
  lines: z.array(z.object({ s: z.string().max(24), v: z.number().finite() })).max(8),
  star: z.number().int().min(0).max(9).optional(),
});
export type TradeItemWire = z.infer<typeof TradeItemWire>;

/** Một giao dịch đổi đồ đang giữ/đã xong/đã huỷ trong bản lưu của bé (T1, INTERNET-PLAY §4.3). */
export const TradeRecord = z.object({
  state: z.enum(['prep', 'done', 'void']),
  /** Phần mình đưa: món (id bản lưu của mình, đang GIỮ) + vàng (đã chuyển sang escrowGold). */
  give: z.object({ itemIds: z.array(z.string()).max(20), gold: z.number().int().min(0) }),
  /** Phần mình nhận: món dạng dây (chưa thành bản ghi) + vàng. */
  get: z.object({ items: z.array(TradeItemWire).max(20), gold: z.number().int().min(0) }),
  /** Chỗ tạm của bạn kia (chuỗi do app đặt; để hỏi `tAsk` khi nối lại). */
  peer: z.string().max(40),
  at: z.number(),
  /** Chỉ bên commit TRƯỚC (BUG-041-08) mới tự hoàn khi quá 24 giờ; vắng (save cũ / bên sau) = giữ chờ gặp lại bạn, không hoàn mù. */
  canExpire: z.boolean().optional(),
  /** Id món mới đã nhận khi `done` (để gửi lại lệnh trả đúng kết quả). */
  got: z.array(z.string()).optional(),
});
export type TradeRecord = z.infer<typeof TradeRecord>;

/** Tủ đồ nghề (TECH-100 3.1): bộ đồ của nghề KHÁC nghề đang chơi (ô → id món). Mục hỏng thì bỏ riêng mục đó,
 * không làm cả bản lưu bị coi là hỏng. Id trỏ món không còn do `pruneOutfits` lọc khi nhập. */
const Outfits = z
  .record(z.string(), z.unknown())
  .transform((raw) => {
    const out: Partial<Record<ClassId, Partial<Record<SlotId, string>>>> = {};
    for (const [cls, set] of Object.entries(raw)) {
      if (!ClassId.safeParse(cls).success || typeof set !== 'object' || set === null || Array.isArray(set)) {
        console.warn(`Tủ đồ: bỏ bộ hỏng "${cls}"`);
        continue;
      }
      out[cls as ClassId] = Object.fromEntries(
        Object.entries(set).filter(([slot, id]) => {
          const ok = SlotId.safeParse(slot).success && typeof id === 'string';
          if (!ok) console.warn(`Tủ đồ: bỏ ô hỏng ${cls}.${slot}`);
          return ok;
        }),
      );
    }
    return out;
  })
  .optional()
  .catch(undefined);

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
  /** Vắng = chưa đổi nghề lần nào (save cũ). Không kiểm trong `validateData`. */
  outfits: Outfits,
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
  /** Giao dịch đổi đồ gần nhất (≤ 20, theo id giao dịch). Vắng = rỗng (save cũ hợp lệ). */
  trades: z.record(z.string(), TradeRecord).optional(),
  /** Vàng đang giữ cho giao dịch `prep` (đã trừ khỏi `gold`). Vắng = 0. */
  escrowGold: z.number().int().min(0).optional(),
  /** Bộ đếm bảo đảm Huyền thoại (K-250): số lần hạ boss vùng liên tiếp chưa rơi Huyền thoại+. Vắng = 0 (save cũ). */
  bossPity: z.number().int().min(0).optional(),
});
export type CharacterRecord = z.infer<typeof CharacterRecord>;

export const ItemSource = z.enum(['DROP', 'SHOP', 'CRAFT', 'QUEST', 'STARTER', 'BUYBACK', 'TRADE']);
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

/** Cửa hàng của nhân vật: lượt ghé hiện tại + kệ ghim (tối đa 10, không hết hạn). */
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
