// Giao thức phòng LAN (v1). Máy chủ relay (tools/lan-server.mjs) chỉ hiểu lớp ngoài ("t"); nội dung ván nằm trong `d`.
// Mã phòng = 4 chữ số ngẫu nhiên (1000–9999). Danh sách phòng đang ở sảnh được máy chủ đẩy cho máy nào đang "xem sảnh".
// Không có chuỗi tự do nào từ người chơi, ngoại trừ tên nhân vật (≤ 12 ký tự, có thể ẩn).
import { z } from 'zod';

/**
 * 2: thêm tin `host` (chuyển quyền chủ phòng), `decline`, trường ảnh `cp`; máy vào phòng phải gửi `v` đúng bản này.
 * 3: thêm `pause` (máy ẩn trang / bị đóng băng — chủ phòng ẩn thì cả đội chờ, relay giữ chỗ tối đa ân hạn) và `p` trong `members`.
 */
export const PROTOCOL_VERSION = 3;
export const MAX_MEMBERS = 3;
export const CODE_LEN = 4;
export const LAN_PATH = '/lan';

/** Lời nhắn nhanh (nhãn dán) — gửi bằng chỉ số. */
export const EMOTES = ['👋', '👍', '❤️', '😄', '😮', '🆘', '🎉', '⏳'] as const;

export const Code = z.string().regex(/^[0-9]{4}$/);
export const Seat = z.number().int().min(0).max(MAX_MEMBERS - 1);

/** Hồ sơ hiển thị của một bạn: biểu tượng nghề + giới + tên (vắng = ẩn tên) + cấp. */
export const HeroProfile = z.object({
  cls: z.string().min(1).max(24),
  g: z.enum(['m', 'f']),
  n: z.string().max(12).optional(),
  lv: z.number().int().min(1).max(999),
});
export type HeroProfile = z.infer<typeof HeroProfile>;

/** Phần của một chỗ mà MỌI máy cần để dựng cùng một ván (World phản chiếu): chỉ số + kiểu đánh + pet. Không có tên, không có đồ. */
export const SeatBase = z.object({
  stats: z.record(z.string().max(16), z.number().finite()).refine((r) => Object.keys(r).length <= 24),
  weapon: z.enum(['sword', 'hammer', 'bow', 'gun', 'wand', 'scepter']),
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
});

/**
 * Tóm tắt nhân vật của một bạn gửi cho host (đi cùng `hello`): đủ để host dựng chỗ của bạn đó trong sim — chỉ số, vũ khí, kỹ năng,
 * chỉ số phụ của đồ, pet và phần trăm máu bình hồi phục (cho nút Giúp). Không có túi đồ, vàng, tên thật, cờ cốt truyện.
 */
export const SeatSummary = SeatBase.extend({
  skills: z.object({ K: SkillWire.optional(), L: SkillWire.optional(), SPACE: SkillWire.optional() }),
  gear: z.object({
    rangedDamage: z.number().finite(),
    skillCost: z.number().finite(),
    cdr: z.number().finite(),
    manaRegen: z.number().finite(),
    specials: z.array(z.object({ id: z.string().max(32), value: z.number().finite(), cooldownMs: z.number().finite() })).max(6),
  }),
  /** Phần trăm máu tối đa của người nhận mà một bình hồi phục (host điền `healPct`). */
  potionPct: z.number().min(0).max(1),
});
export type SeatSummary = z.infer<typeof SeatSummary>;

/** Lệnh bắt đầu ván: màn (id sinh từ hạt giống do host chọn), cấp dựng màn, hạt giống mô phỏng, và các chỗ theo thứ tự `party`. */
export const StartInfo = z.object({
  level: z.string().min(1).max(240),
  lv: z.number().int().min(1).max(999),
  seed: z.string().min(1).max(64),
  seats: z.array(SeatBase).min(2).max(MAX_MEMBERS),
});
export type StartInfo = z.infer<typeof StartInfo>;

// ----- Nội dung ván / phòng chờ (trường "d"), gửi giữa các thành viên qua relay.
export const AppMsg = z.discriminatedUnion('k', [
  z.object({ k: z.literal('hello'), hero: HeroProfile, sum: SeatSummary.optional() }),
  z.object({ k: z.literal('ready'), on: z.boolean() }),
  z.object({ k: z.literal('start'), party: z.array(Seat).min(2).max(MAX_MEMBERS), g: StartInfo.optional() }),
  /** Bạn vừa nối lại giữa ván: xin host gửi lại toàn bộ trạng thái (Phase 1). */
  z.object({ k: z.literal('need') }),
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
  z.object({ k: z.literal('helpUse'), t: z.number().int().min(0).max(MAX_MEMBERS - 1).optional() }),
  /** Client → host: đã uống bình máu của mình (máy gửi đã trừ bình) → host hồi `potionPct` máu tối đa cho chỗ gửi (sim không có túi đồ). */
  z.object({ k: z.literal('potion') }),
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
  }),
  /** Host → mọi máy: báo ván kết thúc (về sảnh/làng). */
  z.object({ k: z.literal('end'), why: z.enum(['win', 'quit']) }),
]);
export type AppMsg = z.infer<typeof AppMsg>;

// ----- Client → relay
export const ClientMsg = z.discriminatedUnion('t', [
  z.object({ t: z.literal('list') }),
  z.object({ t: z.literal('create'), v: z.number().int().optional() }),
  z.object({ t: z.literal('join'), code: Code, v: z.number().int().optional() }),
  z.object({ t: z.literal('rejoin'), code: Code, seat: Seat, token: z.string().min(1).max(64), v: z.number().int().optional() }),
  /** Máy vừa được chọn làm chủ phòng nhưng không dựng lại được ván (chưa có ảnh mới) → relay chọn bạn kế tiếp. */
  z.object({ t: z.literal('decline') }),
  /** Máy này ẩn trang / sắp bị đóng băng (`on`) hoặc đã quay lại. Chủ phòng giữa ván: relay KHÔNG chuyển quyền khi đang tạm nghỉ, quá ân hạn thì đóng phòng. */
  z.object({ t: z.literal('pause'), on: z.boolean() }),
  z.object({ t: z.literal('m'), to: z.union([Seat, z.literal('*')]).optional(), d: AppMsg }),
  z.object({ t: z.literal('lock'), on: z.boolean() }),
  z.object({ t: z.literal('bye') }),
  z.object({ t: z.literal('ping'), c: z.number() }),
]);
export type ClientMsg = z.infer<typeof ClientMsg>;

// ----- Relay → client
const MemberInfo = z.object({ seat: Seat, away: z.boolean(), p: z.boolean().optional() });
export const ErrCode = z.enum(['full', 'nocode', 'bad', 'rate', 'started', 'busy', 'tries', 'ver']);
export type ErrCode = z.infer<typeof ErrCode>;
export const RoomCard = z.object({
  code: Code,
  host: HeroProfile.nullable(),
  n: z.number().int().min(0).max(MAX_MEMBERS),
  max: z.number().int(),
  full: z.boolean(),
});
export type RoomCard = z.infer<typeof RoomCard>;
export const ServerMsg = z.discriminatedUnion('t', [
  z.object({ t: z.literal('rooms'), rooms: z.array(RoomCard).max(200) }),
  z.object({ t: z.literal('created'), v: z.number(), code: Code, seat: Seat, token: z.string(), max: z.number() }),
  z.object({
    t: z.literal('joined'),
    v: z.number(),
    code: Code,
    seat: Seat,
    token: z.string(),
    host: Seat,
    members: z.array(MemberInfo).max(MAX_MEMBERS),
    locked: z.boolean(),
    max: z.number(),
  }),
  z.object({ t: z.literal('join'), seat: Seat }),
  z.object({ t: z.literal('leave'), seat: Seat }),
  z.object({ t: z.literal('away'), seat: Seat, on: z.boolean() }),
  z.object({ t: z.literal('hostLeft') }),
  /** Chủ phòng rớt giữa ván quá ân hạn: chỗ `seat` (bạn còn nối, chỗ nhỏ nhất) làm chủ phòng mới. */
  z.object({ t: z.literal('host'), seat: Seat }),
  /** Bạn chỗ `seat` vừa ẩn trang (`on`) / quay lại. Chủ phòng ẩn → cả đội "chờ chủ phòng". */
  z.object({ t: z.literal('pause'), seat: Seat, on: z.boolean() }),
  z.object({ t: z.literal('closed'), why: z.string().max(16) }),
  z.object({ t: z.literal('err'), c: ErrCode }),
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
