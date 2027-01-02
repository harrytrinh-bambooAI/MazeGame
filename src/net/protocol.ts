// Giao thức phòng LAN/Internet (v4: sảnh theo bản đồ, mã 4|6 số; relay nhận cả v3 và v4). Máy chủ relay (tools/lan-server.mjs) chỉ hiểu lớp ngoài ("t"); nội dung ván nằm trong `d`.
// Mã phòng = 4 chữ số ngẫu nhiên (1000–9999). Danh sách phòng đang ở sảnh được máy chủ đẩy cho máy nào đang "xem sảnh".
// Không có chuỗi tự do nào từ người chơi, ngoại trừ tên nhân vật (≤ 12 ký tự, có thể ẩn).
import { z } from 'zod';

/**
 * 2: thêm tin `host` (chuyển quyền chủ phòng), `decline`, trường ảnh `cp`; máy vào phòng phải gửi `v` đúng bản này.
 * 3: thêm `pause` (máy ẩn trang / bị đóng băng — chủ phòng ẩn thì cả đội chờ, relay giữ chỗ tối đa ân hạn) và `p` trong `members`.
 * 4: sảnh theo bản đồ (`pick/count/wait`, `to:'all'`, `lock.party`, vào phòng đang chơi ở dạng chờ, `joined.party`), mã 4|6 số, lỗi `wait`. Relay nhận cả 3 và 4 (máy v3 không vào được phòng đang chơi).
 * 5: vào giữa ván (tin `seat`: host báo có chỗ mới) + cờ tính năng `f` trong `hello` (K-251227-222). Relay nhận 3, 4, 5; máy v4 vẫn chơi được (bỏ qua `seat`, không có `f`).
 * 6: xã hội LAN 0.8.1 (K-251228-SOC-2): thẻ thông tin `iAsk/iCard`, lời mời vào tổ `inv/invAns`, cửa sổ đổi đồ `tPut/tTake/tGold/tLock/tCount`; cờ `soc` trong `hello.f`. Relay nhận 3–6; máy v5 vào phòng v6 vẫn chơi được (bỏ qua tin mới, không có cờ `soc` nên không đổi đồ).
 * (0.9.2b, K-251229-353) Tổ 6 bé (PD-538/540): bản 7 CHỈ do máy bật cờ `party6` gửi (máy 0.9.2 cờ tắt vẫn gửi 6, y như 0.9.1). v7 = "máy này hiểu ghế 3–5": `create.max` 6, `Seat` 0..5, cờ `p6` trong `hello.f`. Relay nhận 3–7; phòng có một máy < v7 khoá ở 3 (máy cũ không bao giờ thấy ghế ≥ 3). Ván chiến đấu vẫn ≤ 3 (`MAX_MEMBERS`, `lock.party`); RIÊNG làng chung (`lock.r`/`start.r` = `VILLAGE_REGION`) nhận tới 6 bé trong `start.party`/`StartInfo.seats`/`lock.party`/`joined.party` và snap `*` tới cả 6 (K-251229-366).
 * (0.9.1, B-K-251229-319) Cỗ máy chơi chung: KHÔNG đổi `PROTOCOL_VERSION` (relay + máy 0.9.0 vẫn vào được); chỉ THÊM cờ `eng` trong `hello.f`, trường `eng` (loadout) trong `hello.sum` và sự kiện `eng` trong `ev` của `snap` (không có loại tin mới).
 */
export const PROTOCOL_VERSION = 6;
/** 0.9.2b: bản giao thức của máy bật `party6` (tổ 6 bé). Máy cờ tắt vẫn gửi `PROTOCOL_VERSION`. */
export const PROTOCOL_VERSION_P6 = 7;
/** Cờ `hello.f` (0.9.2b): máy này hiểu ghế 3–5 / phòng 6 bé (đi kèm v7). */
export const P6_FLAG = 'p6';
/** Số chỗ tối đa của một phòng 6 bé (chỉ khi mọi máy v7 + chủ phòng xin `create.max: 6`). Phòng thường = `MAX_MEMBERS`. */
export const ROOM_MAX_P6 = 6;
/** Id vùng của làng chung (= `VILLAGE_ID` của sim; net không import sim). CHỈ ván ở vùng này nhận tới `ROOM_MAX_P6` bé (PD-538); mọi vùng khác ≤ `MAX_MEMBERS`. */
export const VILLAGE_REGION = 'village';
/** Cờ `hello.f` (0.9.1): máy này hiểu cỗ máy chơi chung và đang bật TALENT_LIVE. Một máy trong phòng thiếu cờ → host tắt cỗ máy cho cả ván. */
export const ENG_FLAG = 'eng';
/** Cờ `hello.f` (0.9.3, E2-9): máy này hiểu nhiệm vụ đội (`together` / `role`). CHỈ THÊM cờ, không đổi `PROTOCOL_VERSION`: host bật `coopQuests` khi MỌI bé có cờ; một máy thiếu cờ → nhiệm vụ thường. */
export const COOP_FLAG = 'coop';
/** Cờ `hello.x` (1.0.3, TECH-103-HE 3.3): máy này tính được hệ khắc chế. Chủ phòng bật hệ khi MỌI bé trong ván có cờ; khách theo `he` trong ảnh. */
export const HE_FLAG = 'he';
/** Cờ `hello.x` (1.0.3 #17, TECH-103-HE 3.3): máy này hiểu phản ứng hệ. Một bé trong ván thiếu cờ → chỉ tắt phản ứng, hệ vẫn theo `he`; khách theo `he: 2` trong ảnh. */
export const HX_FLAG = 'hx';
/** Cờ `hello.f` (0.9.6, S96-07): máy này hiểu nghề Sát Thủ (`assassin`: hành vi `stealth`/`shadow`, hình). CHỈ THÊM cờ, không đổi `PROTOCOL_VERSION`; phòng có ghế Sát Thủ chỉ nhận máy có cờ này. */
export const CLS2_FLAG = 'cls2';
/** Cờ `hello.f` (0.9.7, S97-12): máy này hiểu nghề Dược Sĩ (`alchemist`, 3 vũ khí `flask`/`cauldron`/`bubbler`). CHỈ THÊM cờ, không đổi `PROTOCOL_VERSION`; luật phòng (`cls3ForParty`) làm ở S97-18. */
export const CLS3_FLAG = 'cls3';
/** Cờ `hello.x` (0.9.8, KT-1 / PD-784): máy này hiểu nghề Gọi Thú. Đi ở danh sách thứ hai vì `hello.f` đã đủ 8 chỗ; cờ mới từ 0.9.8 đều vào `x`. */
export const CLS4_FLAG = 'cls4';
/** Cờ tính năng trong `hello.f`: máy này hiểu thẻ thông tin, lời mời và cửa sổ đổi đồ (v6). Máy không có cờ → các nút xã hội xám, không gửi tin mới. */
export const SOC_FLAG = 'soc';
/** Thẻ thông tin: tối đa 10 ô đồ (10 loại ô, Dom chốt nới 9 → 10). */
export const INFO_CARD_MAX_EQ = 12;
/** Số bản có tính năng v4 (relay so với `v` của máy để bật `to:'all'`, `lock.party`…). Chi tiết: Docs/platform/INTERNET-PLAY.md §3.2. */
export const PROTOCOL_FEATURES = 4;
/** Số bé tối đa trong MỘT VÁN chiến đấu và trong phòng thường (không đổi ở 0.9.2b: partyScale khoá "1".."3"). Phòng 6 bé: `ROOM_MAX_P6`. */
export const MAX_MEMBERS = 3;
/** Cờ `hello.x` (1.0.1): máy này chạy được VÁN trên 3 bé. Bản 0.9.x mở `?party6` cũng là v7 nhưng không có cờ này. Chỉ gửi khi trần trên 3. */
export const G6_FLAG = 'g6';
/** Cờ `hello.x` (1.0.1, TECH-101 G2): máy này hiểu tin `seat` THAY CHỖ bé đã rời hẳn. Một máy trong phòng thiếu → không thay chỗ. */
export const RSEAT_FLAG = 'rseat';
/** US-102 hai trò giữ: mã trò trên dây (`pick.md`) cũng là cờ khả năng trong `hello.x`; màn của ván là `hold:<mã>:<vùng>:<hạt>`. */
export const HOLD_MODES: readonly string[] = ['gate', 'lamp'];
export const HOLD_LEVEL = 'hold:';
/** #66 Phòng Đố Vui: mã trò trên dây (`pick.md`, cờ `hello.x`); màn của ván là `quiz:<vùng>:<hạt>`. */
export const QUIZ_MODE = 'quiz';
export const QUIZ_LEVEL = 'quiz:';
/** Độ dài mã phòng theo đường nối: LAN 4 số, Internet 6 số (bàn phím lấy theo `kind`, không đoán theo mã). */
export const CODE_LEN = 4;
export const CODE_LEN_INTERNET = 6;
export const LAN_PATH = '/lan';

/** Lời nhắn nhanh (nhãn dán) — gửi bằng chỉ số. */
export const EMOTES = ['👋', '👍', '💪', '😄', '😮', '🆘', '🎉', '⏳'] as const;

export const Code = z.string().regex(/^(?:[0-9]{4}|[0-9]{6})$/);
/** Chỗ trong PHÒNG: 0..5 (v7). Phòng thường chỉ dùng 0..2; relay không bao giờ gửi ghế ≥ 3 cho máy chưa có `p6`. */
export const Seat = z.number().int().min(0).max(ROOM_MAX_P6 - 1);

/** Hồ sơ hiển thị của một bạn: biểu tượng nghề + giới + tên (vắng = ẩn tên) + cấp. */
export const HeroProfile = z.object({
  cls: z.string().min(1).max(24),
  g: z.enum(['m', 'f']),
  n: z.string().max(12).optional(),
  lv: z.number().int().min(1).max(999),
  /** Bé đang mang nghề (HP-4, TECH-100 5.3): vắng = bé gốc của nghề. Giá trị lạ (bản mới hơn) coi như vắng; máy cũ bỏ khoá này. */
  lk: z.enum(['bo', 'sua', 'kem']).optional().catch(undefined),
});
export type HeroProfile = z.infer<typeof HeroProfile>;

/** Phần của một chỗ mà MỌI máy cần để dựng cùng một ván (World phản chiếu): chỉ số + kiểu đánh + pet. Không có tên, không có đồ. */
export const SeatBase = z.object({
  stats: z.record(z.string().max(16), z.number().finite()).refine((r) => Object.keys(r).length <= 24),
  weapon: z.enum(['sword', 'hammer', 'bow', 'gun', 'wand', 'scepter', 'crossbow', 'beam_cannon', 'dagger', 'shuriken', 'claw', 'flask', 'cauldron', 'bubbler', 'whistle', 'beaststaff', 'vinewhip']),
  shield: z.boolean(),
  pet: z.string().max(24).nullable(),
});
export type SeatBase = z.infer<typeof SeatBase>;

const SkillWire = z.object({
  id: z.string().max(40),
  classId: z.string().max(24),
  name: z.string().max(60),
  key: z.enum(['K', 'L', 'SPACE']),
  unlock: z.string().max(40),
  manaCost: z.number().int().min(0).max(999),
  cooldownMs: z.number().int().min(0).max(120_000),
  castMs: z.number().int().min(0).max(10_000),
  behavior: z.string().max(32),
  params: z.record(z.string().max(24), z.union([z.number().finite(), z.string().max(40)])).refine((r) => Object.keys(r).length <= 24),
  desc: z.string().max(240),
  variantOf: z.string().max(40).optional(),
  /** 0.9.7 T2: hệ của chiêu (host dựng ghế từ tin này); máy 0.9.6 bỏ qua khoá lạ. */
  element: z.string().max(24).optional(),
});

/** Phần chiến đấu nghề mới (KitCombat) trên dây; không có = bạn dùng bản cũ, host giữ đường cũ cho chỗ đó. */
const KitWire = z.object({
  critRate: z.number().finite().min(0).max(1),
  critMul: z.number().finite().min(1).max(10),
  hpRegenPct: z.number().finite().min(0).max(1),
  cdr: z.number().finite().min(0).max(1),
  manaRegen: z.number().finite().min(0).max(999),
  pierce: z.boolean(),
  basicMul: z.number().finite().min(0).max(10),
  backstabMul: z.number().finite().min(0).max(10).optional(),
  /** K-590: nút vũ khí Sát Thủ (Tiêu Nhanh: tốc đạn phi tiêu; Tiêu Nảy: nảy thêm). */
  projSpeed: z.number().finite().min(0).max(1).optional(),
  bounceAdd: z.number().int().min(0).max(3).optional(),
  /** Dược Sĩ · Ống Dài: đòn thường thêm bong bóng + tầm. */
  shotAdd: z.number().int().min(0).max(3).optional(),
  shotRange: z.number().finite().min(0).max(1).optional(),
  /** Gọi Thú: Chỉ Rộng, Roi Trói, Roi Hoa (GT-7). */
  shotRadius: z.number().finite().min(0).max(128).optional(),
  rootAdd: z.number().finite().min(0).max(500).optional(),
  bloomPct: z.number().finite().min(0).max(0.05).optional(),
  atkSpeed: z.number().finite().min(0.5).max(3).optional(),
  projSpeedMul: z.number().finite().min(0.5).max(3).optional(),
  dmgMul: z.number().finite().min(0.5).max(3).optional(),
  dmgTakenMul: z.number().finite().min(0.2).max(1).optional(),
});

/** Loadout cỗ máy của một ghế (0.9.1): Lối `id`, tầng cao nhất đã mua `t`, ⭐ `s`, và số đã tính (`kind` + `params`) host đưa thẳng vào `WorldOptions.engines.lanes[ghế]`. */
export const EngLoadout = z.object({
  id: z.string().min(1).max(40),
  t: z.number().int().min(0).max(4),
  s: z.number().int().min(0).max(99),
  /** 0.9.3 (E2-2a): id các nút có hiệu lực đã mua của Lối (nhỏ hoặc lớn), nối bằng dấu phẩy; vắng = không có. Host kiểm lại bằng dữ liệu của MÌNH, không tin `params`. */
  m: z.string().min(1).max(60).optional(),
  kind: z.string().min(1).max(16),
  params: z.record(z.string().max(24), z.number().finite()).refine((r) => Object.keys(r).length <= 16),
});
export type EngLoadout = z.infer<typeof EngLoadout>;

/**
 * Tóm tắt nhân vật của một bạn gửi cho host (đi cùng `hello`): đủ để host dựng chỗ của bạn đó trong sim — chỉ số, vũ khí, kỹ năng,
 * chỉ số phụ của đồ, pet và phần trăm máu bình hồi phục (cho nút Giúp). Không có túi đồ, vàng, tên thật, cờ cốt truyện.
 */
export const SeatSummary = SeatBase.extend({
  skills: z.object({ K: SkillWire.optional(), L: SkillWire.optional(), SPACE: SkillWire.optional() }),
  gear: z.object({
    rangedDamage: z.number().finite(),
    skillCost: z.number().finite(),
    elementDamage: z.number().finite().optional(),
    cdr: z.number().finite(),
    manaRegen: z.number().finite(),
    specials: z.array(z.object({ id: z.string().max(32), value: z.number().finite(), cooldownMs: z.number().finite() })).max(6),
  }),
  /** Phần trăm máu tối đa của người nhận mà một bình hồi phục (host điền `healPct`). */
  potionPct: z.number().min(0).max(1),
  kit: KitWire.nullable().optional(),
  /** 0.9.1: loadout cỗ máy. Vắng = TALENT_LIVE tắt / máy cũ (không có cờ `eng`); null = bật nhưng bé không có Lối. */
  eng: EngLoadout.nullable().optional(),
});
export type SeatSummary = z.infer<typeof SeatSummary>;

/** Lệnh bắt đầu ván: màn (id sinh từ hạt giống do host chọn), cấp dựng màn, hạt giống mô phỏng, và các chỗ theo thứ tự `party`. */
export const StartInfo = z.object({
  level: z.string().min(1).max(240),
  lv: z.number().int().min(1).max(999),
  seed: z.string().min(1).max(64),
  /** 1 chỗ: chủ phòng chơi ván một mình trong lúc giữ chỗ cho bạn đang vắng (K-260101-147). */
  seats: z.array(SeatBase).min(1).max(ROOM_MAX_P6),
  /** K-260101-329: luật nhiệm vụ đội của ván, chủ phòng chốt lúc Bắt đầu. Máy vào lại không suy được từ cờ của bạn đang vắng / đã rời. Vắng (chủ bản cũ): tự tính. */
  cq: z.boolean().optional(),
  /** K-260101-347: cả nhóm có cỗ máy lúc Bắt đầu (cùng lý do như `cq`). Máy cũ bỏ qua. */
  en: z.boolean().optional(),
});
export type StartInfo = z.infer<typeof StartInfo>;

// ----- v4: dạng dây của giao dịch (không có id bản lưu, không tên). Bên nhận kiểm lại với nội dung (zero-trust).
export const TradeId = z.string().min(1).max(40);
export const ItemWire = z.object({
  id: z.string().min(1).max(40),
  rarity: z.string().max(16),
  lv: z.number().int().min(1).max(999),
  lines: z.array(z.object({ s: z.string().max(24), v: z.number().finite() })).max(8),
  star: z.number().int().min(0).max(9).optional(),
});
export type ItemWire = z.infer<typeof ItemWire>;
export const TradeSide = z.object({ items: z.array(ItemWire).max(20), gold: z.number().int().min(0).max(999_999) });
export type TradeSide = z.infer<typeof TradeSide>;

/** v6: thẻ thông tin của một bạn (trả lời `iAsk`). KHÔNG có vàng, balo, cờ cốt truyện, pet, tên thật; `n` vắng = bạn ẩn tên. `pw` = ⚡ Chiến lực. */
export const InfoCard = z
  .object({
    n: z.string().max(12).optional(),
    cls: z.string().min(1).max(24),
    g: z.enum(['m', 'f']),
    lv: z.number().int().min(1).max(999),
    pw: z.number().int().min(0).max(99_999_999),
    st: z.record(z.string().max(16), z.number().finite()).refine((r) => Object.keys(r).length <= 24),
    eq: z.array(ItemWire).max(INFO_CARD_MAX_EQ),
  })
  .strict();
export type InfoCard = z.infer<typeof InfoCard>;

// ----- Nội dung ván / phòng chờ (trường "d"), gửi giữa các thành viên qua relay.
/** Sổ thưởng gửi bù (party/rewardLog): `n` = số ghế lúc có thưởng, `e` = sự kiện sim. */
const Rewards = z.array(z.object({ n: z.number().int().min(1).max(ROOM_MAX_P6), e: z.record(z.string(), z.unknown()) })).max(80);

export const AppMsg = z.discriminatedUnion('k', [
  /** `f` (v5): cờ tính năng của máy này (vd 'mid' = nhận chỗ giữa ván). Vắng = máy cũ (v4). */
  z.object({ k: z.literal('hello'), hero: HeroProfile, sum: SeatSummary.optional(), f: z.array(z.string().min(1).max(8)).max(8).optional(), /** Cờ thứ hai (0.9.8): máy cũ bỏ khoá lạ này; máy mới gộp vào cờ của thành viên. KHÔNG nới `f`: máy cũ sẽ bỏ cả tin. */ x: z.array(z.string().min(1).max(8)).max(16).optional() }),
  z.object({ k: z.literal('ready'), on: z.boolean() }),
  z.object({ k: z.literal('start'), party: z.array(Seat).min(1).max(ROOM_MAX_P6), g: StartInfo.optional(), /** v4: id vùng của ván (bé ngoài nhóm vẽ ⏳ + bản đồ của đội). */ r: z.string().min(1).max(24).optional(), /** TECH-101 S1: số ghế lúc chủ phòng dựng màn, gửi riêng cho bé vào sau / nối lại, CHỈ ở phòng trần > 3. Máy cũ bỏ qua. */ bn: z.number().int().min(1).max(ROOM_MAX_P6).optional(), /** G2: chỗ (trong `party`) của bé đã rời hẳn, chỉ khi ván đã thay chỗ. */ gone: z.array(z.number().int().min(0).max(ROOM_MAX_P6 - 1)).max(ROOM_MAX_P6).optional(), /** K-101 N-3: số lần thay của từng chỗ (kể cả chỗ đang trống), để máy lỡ tin không đếm lại từ thấp hơn khi lên chủ. Máy cũ bỏ qua. */ sn: z.record(z.string().max(2), z.number().int().min(1)).optional() }).refine((d) => d.party.length >= 2 || d.g?.seats.length === 1), // 1 chỗ: chỉ ván giữ chỗ cho bạn vắng (K-147)
  /** Bạn vừa nối lại giữa ván: xin host gửi lại toàn bộ trạng thái (Phase 1). */
  z.object({ k: z.literal('need') }),
  /** Mọi máy → tất cả: ping (RTT tới relay, ms) của máy gửi, ~3 s/lần. Máy cũ bỏ qua; máy không gửi → hiện "?" (NET-PING-01). */
  z.object({ k: z.literal('ping'), ms: z.number().int().min(0).max(9999) }),
  z.object({ k: z.literal('emote'), e: z.number().int().min(0).max(EMOTES.length - 1) }),
  // Giai đoạn 2: client → host, ~30 Hz. `tick` = đếm gói của máy gửi (host bỏ gói cũ/trùng); `f` = cờ bit:
  // 1 đánh · 2 tương tác · 4 K · 8 L · 16 Space (cạnh lên, host giữ tới khi sim dùng) · 32 giữ nút cứu (giữ theo mức).
  z.object({
    k: z.literal('in'),
    tick: z.number().int().min(0),
    mx: z.number().min(-1).max(1),
    my: z.number().min(-1).max(1),
    f: z.number().int().min(0).max(63),
  }),
  /** Client → host: nút Giúp. `t` = chỗ trong ván của bạn được chọn (vắng = bạn thiếu máu nhất trong tầm). Host kiểm rồi trả lời bằng sự kiện helpOk/helpNo trong `snap`. */
  z.object({ k: z.literal('helpUse'), t: z.number().int().min(0).max(ROOM_MAX_P6 - 1).optional() }),
  /** Client → host: đã uống bình máu của mình (máy gửi đã trừ bình) → host hồi `potionPct` máu tối đa cho chỗ gửi (sim không có túi đồ). */
  /** `m: 1` = bình năng lượng (hồi mana thay vì máu); máy host cũ bỏ qua `m`. `m: 2` (K-746) = Giày Gió: tăng tốc; `m: 3` (K-753) = Khiên bong bóng; host cũ bỏ cả tin. */
  z.object({ k: z.literal('potion'), m: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional() }),
  /**
   * Host → mọi máy, 20 Hz: ảnh trạng thái (`d` = NetSnap, cấu trúc kiểm lúc áp dụng) + sự kiện sim kể từ ảnh trước (`ev`).
   * `n` = số thứ tự tăng dần của tin phát sóng (máy nhận thấy thiếu số → xin `need`); −1 = ảnh đầy đủ gửi riêng một máy; `full` = ảnh đầy đủ (nối lại / định kỳ) chứ không phải delta.
   */
  z.object({
    k: z.literal('snap'),
    n: z.number().int().min(-1),
    full: z.boolean().optional(),
    d: z.record(z.string(), z.unknown()),
    ev: z.array(z.record(z.string(), z.unknown())).max(200).optional(),
    /** K-260101-16: Thẻ Đội của chủ phòng (mỗi ghế 5 số), chỉ gửi khi ván đã có bé vào giữa. Máy cũ bỏ qua. */
    tl: z.array(z.array(z.number().int().min(0)).max(5)).max(ROOM_MAX_P6).optional(),
    /** TECH-103: sổ thưởng gửi bù cho bạn vừa nối lại (một phần ảnh đầy đủ đi riêng). Máy cũ bỏ qua khoá này. */
    rw: Rewards.optional(),
  }),
  /** v5: host → nhóm đang chơi: có chỗ mới giữa ván. `i` = chỗ trong ván (≥ 1), `ls` = chỗ trong phòng, `base` = chỉ số của bạn mới. Máy v4 bỏ qua. */
  /** `n` = lần thay thứ mấy của chỗ `i` (G2): có `n` là thay bé đã rời hẳn, vắng là thêm chỗ mới. */
  z.object({ k: z.literal('seat'), i: z.number().int().min(0).max(ROOM_MAX_P6 - 1), ls: Seat, base: SeatBase, n: z.number().int().min(1).max(999).optional() }).refine((d) => d.i >= 1 || d.n !== undefined), // chỗ 0 chỉ thay (chủ phòng cũ đã rời), không thêm
  /** Host → mọi máy: báo ván kết thúc (về sảnh/làng). */
  /** `g` (K-199, máy cũ bỏ khoá này): tin GỬI BÙ kết quả của đúng một ván (mã phòng|mê cung|hạt giống) khi `end` lỡ lúc đứt mạng: chủ phòng → bạn vừa nối lại, hoặc chủ cũ → chủ mới. Không phải ván đang chơi thì bỏ qua. */
  z.object({ k: z.literal('end'), why: z.enum(['win', 'quit']), g: z.string().min(1).max(200).optional(), q: z.array(z.string().min(1).max(64)).max(8).optional(), rw: Rewards.optional() }),
  // ----- v4: sảnh theo bản đồ
  /** Mọi máy → tất cả (`to:'all'`): bản đồ bé đang chọn; gửi lại khi đổi / có người vào / nối lại. */
  z.object({ k: z.literal('pick'), /** 1.0.2 (US-102): mã chế độ KHÔNG nói được bằng `m` (vd 'coop'). Vắng = theo `m`. Mã lạ vẫn nhận; máy cũ bỏ khoá này. */ md: z.string().min(1).max(24).optional(), r: z.string().min(1).max(24), lv: z.number().int().min(1).max(999).optional(), /** HOTFIX 0.7.8: chế độ của đội trưởng, 's' = 📜 Cốt truyện, 'f' (hoặc vắng) = 🌀 Tự do. Máy cũ bỏ qua. */ m: z.enum(['s', 'f']).optional(), /** 0.7.10: mức boss do đội trưởng chọn ('hard' = Vừa, 'very_hard' = Khó; vắng = Dễ). Máy cũ bỏ qua. */ d: z.enum(['hard', 'very_hard']).optional() }),
  /** HOTFIX 0.7.8: mỗi máy → tất cả: tiến độ cốt truyện chính của bé (số thứ tự nhiệm vụ chính đầu tiên chưa xong). Đội tính màn Cốt truyện từ số nhỏ nhất. */
  z.object({ k: z.literal('sp'), n: z.number().int().min(0).max(99) }),
  /** Host → tất cả: đếm 3-2-1 theo `at` (giờ relay, ms) cho nhóm `party`; hoặc `cancel` huỷ đếm. */
  z.object({
    k: z.literal('count'),
    r: z.string().min(1).max(24).optional(),
    party: z.array(Seat).min(1).max(ROOM_MAX_P6).optional(), // 1 chỗ: trò một bé chơi được (AC-102-2-1); máy cũ bỏ tin này, không ảnh hưởng vì không có trong nhóm
    at: z.number().int().min(0).optional(),
    cancel: z.literal(true).optional(),
  }),
  /** Host → máy không trong nhóm: "đội đang chơi" bản đồ `r` (vẽ ⏳). */
  z.object({ k: z.literal('wait'), r: z.string().min(1).max(24) }),
  /** PARTY-NEXT-01: mỗi máy → tất cả: máy mình đủ điều kiện (đã mở vùng, đủ cấp) vào bản đồ `r` chưa. Máy cũ không gửi → đội trưởng tính là máy cũ. */
  z.object({ k: z.literal('elig'), r: z.string().min(1).max(24), ok: z.boolean() }),
  /** PARTY-NEXT-01: đội trưởng → tất cả: cả đội về làng (sau màn thắng). Máy cũ bỏ qua. */
  z.object({ k: z.literal('home') }),
  // ----- v4: khung giao dịch (chỉ khai báo kiểu — T1/T2 làm logic; host điều phối, không chạm bản lưu bé khác)
  z.object({ k: z.literal('tOffer'), id: TradeId.optional(), to: Seat.optional(), from: Seat.optional(), give: TradeSide, want: TradeSide }),
  z.object({ k: z.literal('tAns'), id: TradeId, ok: z.boolean() }),
  z.object({ k: z.literal('tPrep'), id: TradeId }),
  z.object({ k: z.literal('tReady'), id: TradeId, ok: z.boolean(), why: z.literal('bagFull').optional() }),
  z.object({ k: z.literal('tDo'), id: TradeId }),
  z.object({ k: z.literal('tDone'), id: TradeId }),
  z.object({ k: z.literal('tStop'), id: TradeId, why: z.enum(['no', 'fail', 'bagFull']) }),
  /** Máy thấy giao dịch dở (`prep`) sau khi nối lại: hỏi host và bên kia quyết định. */
  z.object({ k: z.literal('tAsk'), id: TradeId }),
  // ----- v6: cửa sổ đổi đồ (SOC-2). Chỉ số, id mẫu, boolean — không có chuỗi tự do. Máy v5 bỏ qua.
  /** Bỏ một món vào ô của mình. Bé → host không có `from`; host phát lại cho CẢ HAI bên kèm `from` (chỗ người sửa): máy chỉ áp tin do host phát, theo thứ tự host. */
  z.object({ k: z.literal('tPut'), id: TradeId, from: Seat.optional(), item: ItemWire }),
  /** Lấy món ra; `key` = id mẫu + dấu băm ngắn do máy tạo lúc `tPut`. */
  z.object({ k: z.literal('tTake'), id: TradeId, from: Seat.optional(), key: z.string().min(1).max(64) }),
  /** Đặt số vàng của mình. */
  z.object({ k: z.literal('tGold'), id: TradeId, from: Seat.optional(), gold: z.number().int().min(0).max(999_999) }),
  /** `on:true` = ✔ Xác nhận (khóa); `on:false` = ✖ Hủy / mở khóa. `rev` = số phiên cửa sổ bên khóa đã thấy (host chỉ nhận ✔ khi khớp; B-254). */
  z.object({ k: z.literal('tLock'), id: TradeId, from: Seat.optional(), on: z.boolean(), rev: z.number().int().min(0).optional() }),
  /** Host → hai bên: đếm ngược theo đồng hồ host (`ms` còn lại); các máy chỉ vẽ. */
  z.object({ k: z.literal('tCount'), id: TradeId, ms: z.number().int().min(0).max(30_000) }),
  /** Host → mọi máy: công tắc phụ huynh của host (`off`) + các chỗ đang có giao dịch mở (`seats`) → nút 🔁 xám 🔒 / ⏳ trước khi bấm. */
  z.object({ k: z.literal('tBusy'), off: z.boolean(), seats: z.array(Seat).max(ROOM_MAX_P6) }),
  // ----- v6: thẻ thông tin theo yêu cầu (pull) và lời mời vào tổ
  /** Chạm bạn → hỏi thẻ thông tin của bạn đó (gửi riêng một chỗ). */
  z.object({ k: z.literal('iAsk') }),
  /** Trả lời `iAsk` (gửi riêng người hỏi). */
  z.object({ k: z.literal('iCard'), c: InfoCard }),
  /** Đội trưởng → bạn: mời vào tổ (cách vào ván của K-222). */
  z.object({ k: z.literal('inv') }),
  /** Bạn → đội trưởng: nhận (`ok:true`) hoặc từ chối. */
  z.object({ k: z.literal('invAns'), ok: z.boolean() }),
]);
export type AppMsg = z.infer<typeof AppMsg>;
/** Lựa chọn của một bạn (tin `pick` bỏ `k`). */
export type RoomPick = Omit<Extract<AppMsg, { k: 'pick' }>, 'k'>;

// ----- Client → relay
export const ClientMsg = z.discriminatedUnion('t', [
  /** `v` (0.9.2b, tùy chọn): máy v7 báo để relay gửi số bé thật (> 3); vắng = relay cắt `n` ≤ 3 cho máy cũ. */
  z.object({ t: z.literal('list'), v: z.number().int().optional() }),
  /** ROOM-LOCK-01 (không đổi `v`): `pin` = mật khẩu 4 số của phòng Khoá (vắng = phòng Mở). Relay cũ bỏ qua trường lạ. */
  /** `max` (0.9.2b, chỉ máy v7): chủ phòng xin phòng 6 bé; vắng = 3. Relay cũ bỏ qua trường lạ. */
  z.object({ t: z.literal('create'), v: z.number().int().optional(), pin: z.string().regex(/^[0-9]{4}$/).optional(), max: z.literal(ROOM_MAX_P6).optional(), /** TECH-101: trần 3..6 cho mọi vùng, thay `max` khi trần trên 3. */ cap: z.number().int().min(MAX_MEMBERS).max(ROOM_MAX_P6).optional() }),
  /** `pin`: máy mới luôn gửi (rỗng = chưa có); vắng = máy cũ (vào phòng Khoá bị `bad`). */
  z.object({ t: z.literal('join'), code: Code, v: z.number().int().optional(), pin: z.string().max(4).optional() }),
  z.object({ t: z.literal('rejoin'), code: Code, seat: Seat, token: z.string().min(1).max(64), v: z.number().int().optional() }),
  /** Máy vừa được chọn làm chủ phòng nhưng không dựng lại được ván (chưa có ảnh mới) → relay chọn bạn kế tiếp. */
  z.object({ t: z.literal('decline') }),
  /** Máy này ẩn trang / sắp bị đóng băng (`on`) hoặc đã quay lại. Chủ phòng giữa ván: relay KHÔNG chuyển quyền khi đang tạm nghỉ, quá ân hạn thì đóng phòng. */
  z.object({ t: z.literal('pause'), on: z.boolean() }),
  /** `to`: chỗ · `'*'` (khi khoá = chỉ nhóm chơi) · `'all'` (v4: mọi người trong phòng, kể cả bé đang chờ). */
  z.object({ t: z.literal('m'), to: z.union([Seat, z.literal('*'), z.literal('all')]).optional(), d: AppMsg }),
  /** `party` (v4): các chỗ trong ván khi khoá; vắng = mọi chỗ như bản cũ. */
  z.object({ t: z.literal('lock'), on: z.boolean(), party: z.array(Seat).max(ROOM_MAX_P6).optional(), r: z.string().min(1).max(24).optional(), /** Ván «Giữ Cổng»: ván một ghế có bạn đang chờ thì chủ khoá máy cũng nhường chủ (PD-944). Máy chủ cũ bỏ qua. */ hold: z.literal(true).optional() }),
  z.object({ t: z.literal('bye') }),
  /** HOTFIX 0.7.3: chỉ chủ phòng (đội trưởng) — mời một bạn ra khỏi đội; bạn đó nhận `closed` why 'kick'. Relay cũ trả `bad`. */
  z.object({ t: z.literal('kick'), seat: Seat }),
  z.object({ t: z.literal('ping'), c: z.number() }),
]);
export type ClientMsg = z.infer<typeof ClientMsg>;

// ----- Relay → client
const MemberInfo = z.object({ seat: Seat, away: z.boolean(), p: z.boolean().optional() });
/** `wait` (v4): khoá đoán mã theo địa chỉ, kèm `s` giây còn lại ở tin `err`. */
/** `pin` (ROOM-LOCK-01): phòng Khoá, thiếu/sai mật khẩu. */
export const ErrCode = z.enum(['full', 'nocode', 'bad', 'rate', 'started', 'busy', 'tries', 'ver', 'wait', 'pin']);
export type ErrCode = z.infer<typeof ErrCode>;
export const RoomCard = z.object({
  code: Code,
  host: HeroProfile.nullable(),
  n: z.number().int().min(0).max(ROOM_MAX_P6),
  max: z.number().int(),
  full: z.boolean(),
  /** Tùy chọn (không đổi PROTOCOL_VERSION): bản đồ của ván đang chơi và cờ "đang chơi". Vắng = phòng ở sảnh / chủ phòng cũ. */
  r: z.string().min(1).max(24).optional(),
  p: z.boolean().optional(),
  /** ROOM-LOCK-01: phòng Khoá (cần mật khẩu 4 số). Vắng = phòng Mở / relay cũ. */
  lk: z.boolean().optional(),
});
export type RoomCard = z.infer<typeof RoomCard>;
export const ServerMsg = z.discriminatedUnion('t', [
  z.object({ t: z.literal('rooms'), rooms: z.array(RoomCard).max(200) }),
  z.object({ t: z.literal('created'), v: z.number(), code: Code, seat: Seat, token: z.string(), max: z.number(), /** Phòng tạo bằng `create.cap`; vắng = phòng kiểu cũ / relay cũ. */ cap: z.number().int().optional() }),
  z.object({
    t: z.literal('joined'),
    v: z.number(),
    code: Code,
    seat: Seat,
    token: z.string(),
    host: Seat,
    members: z.array(MemberInfo).max(ROOM_MAX_P6),
    locked: z.boolean(),
    /** v4: khi phòng đang chơi, các chỗ trong ván; chỗ không có ở đây = đang chờ ván kế. Vắng = máy chủ cũ (mọi chỗ trong ván). */
    party: z.array(Seat).max(ROOM_MAX_P6).optional(),
    max: z.number(),
    cap: z.number().int().optional(),
  }),
  z.object({ t: z.literal('join'), seat: Seat, /** Phòng `cap`: trần hiện tại (máy cũ vào / rời làm đổi). */ max: z.number().int().optional() }),
  z.object({ t: z.literal('leave'), seat: Seat, /** Phòng `cap`: trần hiện tại (máy cũ vào / rời làm đổi). */ max: z.number().int().optional() }),
  z.object({ t: z.literal('away'), seat: Seat, on: z.boolean(), /** Phòng `cap`: bản khác nối lại làm trần đổi. */ max: z.number().int().optional() }),
  z.object({ t: z.literal('hostLeft') }),
  /** Chủ phòng rớt giữa ván quá ân hạn: chỗ `seat` (bạn còn nối, chỗ nhỏ nhất) làm chủ phòng mới. */
  z.object({ t: z.literal('host'), seat: Seat }),
  /** Bạn chỗ `seat` vừa ẩn trang (`on`) / quay lại. Chủ phòng ẩn → cả đội "chờ chủ phòng". */
  z.object({ t: z.literal('pause'), seat: Seat, on: z.boolean() }),
  z.object({ t: z.literal('closed'), why: z.string().max(16) }),
  z.object({ t: z.literal('err'), c: ErrCode, s: z.number().int().min(0).max(3600).optional() }),
  z.object({ t: z.literal('pong'), c: z.number(), s: z.number() }),
  z.object({ t: z.literal('m'), from: Seat, d: z.unknown() }),
]);
export type ServerMsg = z.infer<typeof ServerMsg>;

/** Phân tích tin từ relay; sai dạng → null (không ném lỗi, không ghi nội dung). */
export function parseServerMsg(text: unknown): ServerMsg | null {
  if (typeof text !== 'string' || text.length > 20_000) return null;
  try {
    const r = ServerMsg.safeParse(JSON.parse(text));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

/** Phân tích nội dung `d` của một tin `m`; sai dạng → null. */
export function parseAppMsg(d: unknown): AppMsg | null {
  const r = AppMsg.safeParse(d);
  return r.success ? r.data : null;
}
