// Máy trạng thái phòng chờ phía client: thuần dữ liệu, không I/O. Mỗi bạn tự phát hello/ready/pick cho cả phòng;
// mọi máy dựng cùng danh sách từ cùng chuỗi tin. Chế độ đội trưởng (PARTY-MAP-01): khách tự theo `pick` của chủ phòng, không cần ✅;
// đội trưởng bấm 🚀 → host phát `count` 3-2-1 cho các bạn đang nối cùng bản đồ rồi `start`; bạn ngoài nhóm (hoặc vào muộn) ở dạng chờ ⏳.
import { G6_FLAG, HOLD_LEVEL, RSEAT_FLAG, MAX_MEMBERS, VILLAGE_REGION, parseAppMsg, type HeroProfile, type RoomPick, type RoomCard, type SeatSummary, type ServerMsg, type StartInfo, ROOM_MAX_P6, HOLD_MODES, QUIZ_LEVEL, QUIZ_MODE } from './protocol';

export type RoomPhase = 'idle' | 'connecting' | 'browsing' | 'lobby' | 'started' | 'closed';
export type CloseReason = 'host' | 'other' | 'error' | 'left' | 'server' | 'kicked';
export type RoomError = 'full' | 'nocode' | 'started' | 'busy' | 'bad' | 'rate' | 'tries' | 'connect' | 'grace' | 'ver' | 'wait' | 'pin';

/** Đếm 3-2-1 trước khi vào ván (ms). */
export const COUNT_MS = 3000;

/** Số bé tối đa của MỘT ván ở vùng `r`: làng chung trong phòng 6 bé (`max` > 3) = `max`; mọi vùng khác = `MAX_MEMBERS` (PD-538). */
/**
 * K-875 S4 / S7: thay ghế của bé đã rời (`gone`) bằng số không ai ngồi, ưu tiên số relay không bao giờ cấp (≥ `max`).
 * Không dùng -1 (khuôn `Seat` từ chối cả tin). Hết số trống thì giữ số cũ.
 */
export function vacate(party: readonly number[], gone: (seat: number) => boolean, members: readonly { seat: number }[], max: number): number[] {
  const used = new Set([...party, ...members.map((m) => m.seat)]);
  const free = Array.from({ length: ROOM_MAX_P6 }, (_, i) => (i + max) % ROOM_MAX_P6).filter((i) => !used.has(i));
  return party.map((s) => (gone(s) ? (free.shift() ?? s) : s));
}
export const partyCap = (r: string | null | undefined, max: number, wide = false): number => ((wide || r === VILLAGE_REGION) && max > MAX_MEMBERS ? max : MAX_MEMBERS);
/** K-199: mọi máy trong phòng tô màu, đánh số theo ghế phòng (cờ `rseat`). Có máy bản cũ thì giữ cách cũ (theo thứ tự) để hai máy giống nhau. */
export const roomSeatLook = (v: RoomView): boolean => v.members.every((m) => m.seat === v.me || !!m.f?.includes(RSEAT_FLAG));
/**
 * Số (0–5) ở hàng `row` của sảnh đội đông: null = bé đang chờ ⏳ chưa có ghế trong ván (không số, viền xám, PD-969).
 * `left` = `LanSession.leftSeats` (K-875: số ghế bé cũ cấp lại cho bé đang chờ).
 */
export function lobbyNo(v: RoomView, left: ReadonlySet<number>, seat: number, row: number): number | null {
  if (v.waiting && !(v.party.includes(seat) && !left.has(seat))) return null;
  return roomSeatLook(v) ? seat : row;
}
/** TECH-101: phòng `cap` mà mọi bạn có cờ `g6` → ván MỌI vùng tới trần phòng. Máy mình chạy mã này nên không cần cờ của chính nó. */
export type ModeRules = Readonly<Record<string, { min: number; max: number }>>;
/** Luật số bé của trò đội trưởng đang chọn. */
const modeRule = (v: RoomView) => {
  const p = v.picks?.[v.host];
  return v.rules?.[p?.md ?? (p?.m === 's' ? 'story' : 'free')];
};
/** Trần một ván: trần phòng / vùng, rồi không quá số bé tối đa của trò (AC-102A-4-5). */
const matchCap = (v: RoomView, r: string | null | undefined): number => Math.min(partyCap(r, v.max, wideRoom(v)), modeRule(v)?.max ?? Infinity);
/** Ván Giữ Cổng tối đa 3 bé (PD-884), tính theo màn đang chơi: chủ mới chưa chắc có `pick` của trò. */
export const holdMatch = (start: StartInfo | null | undefined): boolean => !!start?.level.startsWith(HOLD_LEVEL);

// TECH-103 3.2 · MỘT luật cho mọi cửa vào ván: «màn này» / «lựa chọn này» cần cờ máy nào. Hai trò giữ: mã trò; nhiệm vụ đội: `peer` trong bảng sảnh đưa vào.
export interface CoopNeed {
  id: string;
  region: string;
  peer: string;
}
/** Nhiệm vụ đội không có trong bảng: coi là không máy nào chơi được. */
const NOBODY = '?';
export function matchNeed(v: RoomView, start: StartInfo | null | undefined): string | null {
  if (!start) return null;
  if (holdMatch(start)) return start.level.split(':')[1]!;
  if (start.level.startsWith(QUIZ_LEVEL)) return QUIZ_MODE;
  const id = /\|s=(coop_[^|]*)/.exec(start.level)?.[1];
  return id && v.quests ? (v.quests.find((q) => q.id === id)?.peer ?? NOBODY) : null;
}
export function pickNeed(v: RoomView): string | null {
  const p = v.picks[v.host];
  if (p?.md && (HOLD_MODES.includes(p.md) || p.md === QUIZ_MODE)) return p.md;
  return p?.md === 'coop' && v.quests ? (v.quests.find((q) => q.region === p.r)?.peer ?? NOBODY) : null;
}
/** Máy bạn `m` thiếu cờ `need`: không bao giờ được đưa vào ván. Máy mình: trò giữ đương nhiên có; nhiệm vụ đội theo `v.own` (`?coop=0`). */
export const lacks = (v: RoomView, m: Member, need: string | null): boolean => !!need && (m.seat === v.me ? !HOLD_MODES.includes(need) && v.own?.includes(need) === false : !m.f?.includes(need));
/** Bạn `seat` chơi được ván đang chạy không (AC-102-7-8, AC-102D-7-8, AC-103M-3-7). */
export const canJoinMatch = (v: RoomView, seat: number): boolean => {
  const need = matchNeed(v, v.startInfo);
  const m = v.members.find((x) => x.seat === seat);
  return !need || (!!m && !lacks(v, m, need));
};
export const wideRoom = (v: RoomView): boolean => v.cap !== undefined && v.members.every((m) => m.seat === v.me || !!m.f?.includes(G6_FLAG));

/**
 * TECH-101 G2 (PD-821): bạn sắp vào giữa ván ngồi chỗ nào trong nhóm. Còn trống thì thêm cuối (`party.length`, như trước);
 * đủ trần thì thay chỗ đầu tiên của bé đã rời hẳn, CHỈ khi mọi máy trong phòng có `rseat`. null = không còn chỗ.
 * `left` = ghế phòng đã rời (`LanSession.leftSeats`); bé đang vắng trong hạn vẫn là thành viên nên không bị lấy.
 */
export function seatSlot(v: RoomView, left: ReadonlySet<number>, ls?: number): number | null {
  const cap = Math.min(matchCap(v, v.playRegion), holdMatch(v.startInfo) ? MAX_MEMBERS : Infinity);
  if (v.party.length < cap) return v.party.length;
  if (v.party.length > cap || !v.members.every((m) => m.seat === v.me || !!m.f?.includes(RSEAT_FLAG))) return null;
  const gone = (s: number) => left.has(s) || !v.members.some((m) => m.seat === s);
  // Relay cấp lại số ghế: ưu tiên chỗ còn mang đúng số `ls`, để một số không đứng ở hai chỗ (hết số trống thì `vacate` giữ số cũ).
  const own = v.party.findIndex((s) => s === ls && left.has(s));
  const at = own >= 0 ? own : v.party.findIndex(gone);
  return at < 0 ? null : at;
}

export interface Member {
  seat: number;
  hero: HeroProfile | null;
  ready: boolean;
  away: boolean;
  /** Đang ẩn trang / bị đóng băng (tin `pause`). Chủ phòng tạm nghỉ → cả đội chờ. */
  paused?: boolean;
  /** Ping (ms) bạn này tự đo tới relay và phát cho phòng; vắng = máy cũ / chưa có (hiện "?"). */
  ping?: number;
  /** Tóm tắt nhân vật (chỉ host dùng để dựng chỗ trong sim). */
  sum?: SeatSummary;
  /** Cờ tính năng bản 5 trở lên (tin `hello.f`); vắng = máy v4 cũ. */
  f?: string[];
}

export interface RoomView {
  phase: RoomPhase;
  code: string | null;
  me: number;
  host: number;
  members: Member[];
  /** Sức chứa phòng do relay báo (`created.max` / `joined.max`): 3, hoặc 6 khi phòng 6 bé mà mọi máy v7. Ván chiến đấu luôn ≤ `MAX_MEMBERS`; riêng làng chung ≤ `max` (`partyCap`). */
  max: number;
  /** TECH-101: trần lúc tạo, chỉ có ở phòng tạo bằng `create.cap`. */
  cap?: number;
  /** US-102: số bé tối thiểu / tối đa của từng trò (theo mã `pick.md`, 📜 = `story`, 🌀 = `free`). Vắng = luật cũ. */
  rules?: ModeRules;
  /** Phòng đang mở (khi xem sảnh). */
  rooms: RoomCard[];
  party: number[];
  /** Thông tin ván do host gửi kèm lệnh Bắt đầu (màn, hạt giống, các chỗ) — null cho tới khi bắt đầu. */
  startInfo: StartInfo | null;
  /** K-199 L-2: `startInfo` của ván đã biết trước khi nối lại, chưa dùng được (chờ lệnh Bắt đầu mới); chỉ dùng lại nếu mình lên chủ phòng. */
  oldStart?: StartInfo | null;
  /** K-251231-990: máy này được thêm GIỮA ván (tin `seat` mang đúng ghế mình, hoặc `start.bn` của chủ phòng) → số ghế lúc dựng màn; vắng = vào từ đầu. */
  lateAt?: number;
  /** G2: chỗ trong nhóm đã thay bé (chỗ → số lần), để gửi lại cho máy lỡ tin và để máy vào sau biết ván đã thay chỗ. Hết ván thì bỏ. */
  swaps?: Record<number, number>;
  locked: boolean;
  closeReason: CloseReason | null;
  error: RoomError | null;
  /** Nhãn dán mới nhất để hiển thị (tăng id mỗi lần có mới). */
  emote: { seat: number; e: number; id: number } | null;
  /** Bản đồ mỗi bạn đang chọn (tin `pick`). Chưa có = theo bản đồ của host. */
  picks: Record<number, RoomPick>;
  /** Đang đếm 3-2-1 (host phát): `at` = giờ relay (ms). */
  count: { r: string; party: number[]; at: number } | null;
  /** Phòng đang chơi mà mình KHÔNG trong nhóm: ở sảnh dạng chờ ⏳ (vào muộn hoặc bản đồ khác). */
  waiting: boolean;
  /** Đang chờ ⏳: trò giữ của ván đang chạy, đọc từ mã màn trong `start` (đội trưởng mới có thể chưa hề gửi `pick`). Vắng = không biết / ván thường. */
  waitMd?: string;
  /** Cờ mà ván đang chạy đòi, ghi lúc bé ⏳ nhận lệnh `start`. */
  waitNeed?: string;
  /** Bảng nhiệm vụ đội → cờ, và cờ của chính máy này; sảnh đưa vào (`SessionOptions.quests`). */
  quests?: readonly CoopNeed[];
  own?: readonly string[];
  /** Vùng của ván đang chơi (từ `start.r` / `wait.r`). */
  playRegion: string | null;
  /** Số giây còn lại của lỗi `wait` (khoá đoán mã) do relay báo. */
  errorSecs: number | null;
  /** PARTY-NEXT-01: mỗi bạn đã báo đủ/không đủ điều kiện vào bản đồ `r` (tin `elig`). */
  elig: Record<number, { r: string; ok: boolean }>;
  /** HOTFIX 0.7.8: tiến độ cốt truyện chính của từng bạn (tin `sp`). */
  story: Record<number, number>;
  /** PARTY-NEXT-01: đếm số lần đội trưởng báo "cả đội về làng" (tin `home`). */
  homeCall: number;
  /** Hàng chờ xoay vòng chọn bé vào ván khi tổ > 3 bé (PD-541): bé thường, đầu hàng vào trước. Chỉ trong bộ nhớ, không gửi đi. */
  queue: number[];
}

export type RoomEvent =
  | { type: 'connecting' }
  /** Đã nối relay, đang xem danh sách phòng. */
  | { type: 'browsing' }
  | { type: 'server'; msg: ServerMsg }
  | { type: 'fail'; error: RoomError }
  | { type: 'leave' }
  | { type: 'lobbyAgain' }
  | { type: 'localHello'; hero: HeroProfile; sum?: SeatSummary }
  | { type: 'localReady'; on: boolean }
  | ({ type: 'localPick' } & RoomPick)
  | { type: 'localStory'; n: number }
  | { type: 'localElig'; r: string; ok: boolean };

export const initialRoom = (): RoomView => ({ phase: 'idle', code: null, me: -1, host: -1, members: [], max: MAX_MEMBERS, rooms: [], party: [], startInfo: null, locked: false, closeReason: null, error: null, emote: null, picks: {}, count: null, waiting: false, playRegion: null, errorSecs: null, elig: {}, story: {}, homeCall: 0, queue: [] });

const sorted = (m: Member[]) => m.sort((a, b) => a.seat - b.seat);
const upd = (v: RoomView, seat: number, f: (m: Member) => Member): RoomView => ({ ...v, members: v.members.map((m) => (m.seat === seat ? f(m) : m)) });

export function reduceRoom(v: RoomView, ev: RoomEvent): RoomView {
  switch (ev.type) {
    case 'connecting':
      return { ...initialRoom(), phase: 'connecting' };
    case 'browsing':
      return { ...initialRoom(), phase: 'browsing', rooms: v.rooms };
    case 'lobbyAgain':
      // Ván xong: cả phòng về sảnh, giữ chỗ + bản đồ đã chọn (vào ván kế); sẵn sàng đặt lại.
      return v.phase === 'started' || v.phase === 'lobby' ? { ...v, phase: 'lobby', locked: false, waiting: false, waitMd: undefined, waitNeed: undefined, lateAt: undefined, swaps: undefined, party: [], startInfo: null, count: null, playRegion: null, members: v.members.map((m) => ({ ...m, ready: false })) } : v;
    case 'leave':
      return { ...initialRoom(), phase: 'idle', closeReason: v.phase === 'idle' ? null : 'left' };
    case 'fail':
      // Phòng đã đóng (host rời/hết ân hạn) → giữ nguyên màn "đội nghỉ"; ngắt socket sau đó không đổi gì.
      if (v.phase === 'closed') return v;
      return { ...v, phase: v.phase === 'lobby' || v.phase === 'started' ? 'closed' : 'idle', error: ev.error, closeReason: 'error' };
    case 'localHello':
      return v.me < 0 ? v : upd(v, v.me, (m) => ({ ...m, hero: ev.hero, ...(ev.sum ? { sum: ev.sum } : {}) }));
    case 'localReady':
      return v.me < 0 ? v : upd(v, v.me, (m) => ({ ...m, ready: ev.on }));
    case 'localPick':
      return v.me < 0 ? v : setPick(v, v.me, ev);
    case 'localStory':
      return v.me < 0 ? v : { ...v, story: { ...v.story, [v.me]: ev.n } };
    case 'localElig':
      return v.me < 0 ? v : { ...v, elig: { ...v.elig, [v.me]: { r: ev.r, ok: ev.ok } } };
    case 'server':
      return reduceServer(v, ev.msg);
  }
}

/** Ghi bản đồ / chế độ của một bạn; đổi một trong hai thì tự bỏ sẵn sàng (đội phải xác nhận lại). */
function setPick(v: RoomView, seat: number, { r, lv, m, d, md }: RoomPick): RoomView {
  const old = regionOf(v, seat) ?? undefined;
  const was = v.picks[seat];
  const picks = { ...v.picks, [seat]: { r, ...(lv === undefined ? {} : { lv }), ...(m === undefined ? {} : { m }), ...(d === undefined ? {} : { d }), ...(md === undefined ? {} : { md }) } };
  const base = { ...v, picks };
  return (old !== undefined && old !== r) || (was?.m ?? 'f') !== (m ?? 'f') || was?.md !== md ? upd(base, seat, (x) => ({ ...x, ready: false })) : base;
}

/** Số lần thay chỗ: giữ số lớn hơn giữa máy này và chủ phòng. */
function mergeSwaps(mine: RoomView['swaps'], host: Record<string, number>): Record<number, number> {
  const out: Record<number, number> = { ...mine };
  for (const [i, n] of Object.entries(host)) out[Number(i)] = Math.max(n, out[Number(i)] ?? 0);
  return out;
}

function reduceServer(v: RoomView, msg: ServerMsg): RoomView {
  switch (msg.t) {
    case 'rooms':
      return { ...v, rooms: msg.rooms };
    case 'created':
      return { ...initialRoom(), phase: 'lobby', code: msg.code, me: msg.seat, host: msg.seat, max: msg.max, ...(msg.cap ? { cap: msg.cap } : {}), members: [{ seat: msg.seat, hero: null, ready: false, away: false }], queue: [] };
    case 'joined': {
      const known = new Map(v.members.map((m) => [m.seat, m]));
      // Nối lại (rejoin): giữ hồ sơ/ready đã biết; vào mới: bắt đầu trống.
      // K-199 L-1 / L-6: giữ cả cờ `f` và tóm tắt `sum`: bạn đang vắng không chào lại, mất cờ là phòng lớn tụt về 3 và hai máy tô lệch.
      const members = sorted(msg.members.map((m) => { const k = known.get(m.seat); return { seat: m.seat, hero: k?.hero ?? null, ready: k?.ready ?? false, away: m.away, ...(m.p ? { paused: true } : {}), ...(k?.f ? { f: k.f } : {}), ...(k?.sum ? { sum: k.sum } : {}) }; }));
      // Phòng đang chơi: chỗ trong `party` = nối lại giữa ván; ngoài `party` (vào muộn) = ở sảnh dạng chờ. Máy chủ cũ không gửi `party` = mọi chỗ trong ván.
      const waiting = msg.locked && !!msg.party && !msg.party.includes(msg.seat);
      const picks = Object.fromEntries(Object.entries(v.picks).filter(([k]) => members.some((m) => m.seat === Number(k))));
      const queue = [...v.queue.filter((s) => s !== msg.host && members.some((m) => m.seat === s)), ...members.map((m) => m.seat).filter((s) => s !== msg.host && !v.queue.includes(s))];
      // K-199 L-2: nối lại vào phòng đang chơi, ván có thể đã khác → chưa tin `startInfo` cũ, chờ chủ phòng gửi `start` (chủ bản này luôn gửi).
      const stale = msg.locked && !waiting && msg.host !== msg.seat && !!known.get(msg.host)?.f?.includes(RSEAT_FLAG);
      return { ...v, ...(stale ? { startInfo: null, oldStart: v.startInfo ?? v.oldStart } : {}), queue, phase: msg.locked && !waiting ? 'started' : 'lobby', code: msg.code, me: msg.seat, host: msg.host, members, max: msg.max, cap: msg.cap, locked: msg.locked, waiting, lateAt: undefined, party: waiting && msg.party ? msg.party : v.party, picks, count: null, error: null, errorSecs: null, closeReason: null };
    }
    case 'join':
      if (msg.max !== undefined) v = { ...v, max: msg.max };
      if (v.members.some((m) => m.seat === msg.seat) || v.members.length >= v.max) return v;
      return { ...v, queue: [...v.queue.filter((s) => s !== msg.seat), msg.seat], members: sorted([...v.members, { seat: msg.seat, hero: null, ready: false, away: false }]) };
    case 'leave': {
      const members = v.members.filter((m) => m.seat !== msg.seat);
      const { [msg.seat]: _gone, ...picks } = v.picks;
      const { [msg.seat]: _el, ...elig } = v.elig;
      const { [msg.seat]: _st, ...story } = v.story;
      const party = v.count?.party.filter((x) => x !== msg.seat);
      v = { ...v, queue: v.queue.filter((s) => s !== msg.seat), picks, elig, story, count: v.count && party && party.length >= (modeRule(v)?.min === 1 ? 1 : 2) ? { ...v.count, party } : null };
      return { ...v, members, ...(msg.max === undefined ? {} : { max: msg.max }) };
    }
    case 'away':
      // Mất sóng ở sảnh: không chặn 🚀; đội trưởng mất sóng giữa lúc đếm → đếm huỷ (AC-25-5).
      return { ...upd(v, msg.seat, (m) => ({ ...m, away: msg.on })), count: msg.on && msg.seat === v.host ? null : v.count, ...(msg.max === undefined ? {} : { max: msg.max }) };
    case 'pause':
      return upd(v, msg.seat, (m) => ({ ...m, paused: msg.on }));
    case 'hostLeft':
      return { ...v, phase: 'closed', closeReason: 'host' };
    case 'host':
      // Chuyển quyền chủ phòng giữa ván (relay chọn bạn còn nối có chỗ nhỏ nhất).
      // Chủ cũ (nếu còn trong phòng) thành bé thường xếp cuối hàng; chủ mới ra khỏi hàng (PD-541).
      return v.phase === 'closed' ? v : { ...v, ...(msg.seat === v.me && v.phase === 'started' && !v.startInfo && v.oldStart ? { startInfo: v.oldStart } : {}), host: msg.seat, count: null, queue: [...v.queue.filter((s) => s !== msg.seat && s !== v.host), ...(v.members.some((m) => m.seat === v.host) && v.host !== msg.seat ? [v.host] : [])] };
    case 'closed':
      return v.phase === 'closed' ? v : { ...v, phase: 'closed', closeReason: msg.why === 'host' ? 'host' : msg.why === 'other' ? 'other' : msg.why === 'kick' ? 'kicked' : 'server' };
    case 'err': {
      // `wait` (v4, khoá đoán mã): sảnh hiện ⏳ + số giây còn lại (`s`).
      return { ...v, phase: v.phase === 'lobby' || v.phase === 'started' ? v.phase : v.phase === 'connecting' ? 'browsing' : v.phase, error: msg.c, errorSecs: msg.c === 'wait' ? (msg.s ?? null) : null };
    }
    case 'pong':
      return v;
    case 'm': {
      const d = parseAppMsg(msg.d);
      if (!d) return v;
      switch (d.k) {
        case 'hello':
          return upd(v, msg.from, (m) => ({ ...m, hero: d.hero, ...(d.sum ? { sum: d.sum } : {}), ...(d.f || d.x ? { f: [...(d.f ?? []), ...(d.x ?? [])] } : {}) }));
        case 'ready':
          return upd(v, msg.from, (m) => ({ ...m, ready: d.on }));
        case 'pick':
          return setPick(v, msg.from, d);
        case 'sp':
          return { ...v, story: { ...v.story, [msg.from]: d.n } };
        case 'count':
          // Chỉ nghe đếm từ host.
          if (msg.from !== v.host || v.phase !== 'lobby') return v;
          return d.cancel || !d.party || d.at === undefined || !d.r ? { ...v, count: null } : { ...v, count: { r: d.r, party: d.party, at: d.at } };
        case 'elig':
          return { ...v, elig: { ...v.elig, [msg.from]: { r: d.r, ok: d.ok } } };
        case 'home':
          return msg.from === v.host ? { ...v, homeCall: v.homeCall + 1 } : v;
        case 'wait':
          return msg.from === v.host && v.phase === 'lobby' ? { ...v, waiting: true, locked: true, playRegion: d.r, count: null } : v;
        case 'start':
          // Chỉ nghe lệnh Bắt đầu từ host. Ngoài nhóm → ở lại sảnh dạng chờ.
          if (msg.from !== v.host) return v;
          // PD-541: phòng > 3 bé, ván mới bắt đầu → các bé thường vừa được chọn xuống cuối hàng (theo thứ tự hàng).
          if (v.phase === 'lobby' && !v.locked && v.members.length > MAX_MEMBERS && (holdMatch(d.g) ? MAX_MEMBERS : matchCap(v, d.r)) === MAX_MEMBERS) v = { ...v, queue: [...v.queue.filter((s) => !d.party.includes(s)), ...v.queue.filter((s) => d.party.includes(s))] };
          if (d.party.includes(v.me)) return { ...v, ...(d.sn ? { swaps: mergeSwaps(v.swaps, d.sn) } : {}), ...(d.bn ? { lateAt: d.bn } : {}), elig: {}, homeCall: 0, phase: 'started', party: d.party, startInfo: d.g ?? v.startInfo, count: null, waiting: false, playRegion: d.r ?? v.playRegion };
          return v.phase === 'lobby' ? { ...v, ...(d.g ? { waitMd: holdMatch(d.g) ? d.g.level.split(':')[1] : undefined, waitNeed: matchNeed(v, d.g) ?? undefined } : {}), waiting: true, locked: true, party: d.party, count: null, playRegion: d.r ?? v.playRegion } : v;
        case 'seat':
          // v5: host thêm chỗ giữa ván — nhóm và danh sách chỗ dài thêm (idempotent: đã có thì bỏ qua).
          if (msg.from === v.host && d.n) {
            // G2: thay chỗ bé đã rời hẳn — nhóm giữ nguyên độ dài, chỗ `i` đổi sang số ghế và tóm tắt của bé mới.
            v = { ...v, swaps: { ...v.swaps, [d.i]: d.n }, ...(d.ls === v.me && v.phase !== 'started' ? { lateAt: d.i } : {}) };
            if (v.phase !== 'started' || d.i >= v.party.length) return v;
            const party = vacate(v.party, (s) => s === d.ls, v.members, v.max);
            party[d.i] = d.ls;
            return { ...v, party, startInfo: v.startInfo ? { ...v.startInfo, seats: v.startInfo.seats.map((s, i) => (i === d.i ? d.base : s)) } : v.startInfo };
          }
          if (msg.from === v.host && d.ls === v.me && v.phase !== 'started') return { ...v, lateAt: d.i };
          if (msg.from !== v.host || v.phase !== 'started' || v.party.length !== d.i) return v;
          // Số `d.ls` còn trong nhóm = bé cũ đã rời, bé mới được cấp lại số đó.
          return { ...v, party: [...vacate(v.party, (s) => s === d.ls, v.members, v.max), d.ls], startInfo: v.startInfo ? { ...v.startInfo, seats: [...v.startInfo.seats, d.base] } : v.startInfo };
        case 'end':
          // Ván kết thúc: bạn đang chờ về sảnh (sẵn sàng đặt lại). Tin gửi bù (`g`) là của ván đã qua, không đụng ván phòng đang chạy.
          return v.waiting && !d.g ? { ...v, waitMd: undefined, waitNeed: undefined, lateAt: undefined, swaps: undefined, waiting: false, locked: false, party: [], count: null, playRegion: null, members: v.members.map((m) => ({ ...m, ready: false })) } : v;
        case 'need':
          return v;
        case 'ping':
          return upd(v, msg.from, (m) => ({ ...m, ping: d.ms }));
        case 'emote':
          return { ...v, emote: { seat: msg.from, e: d.e, id: (v.emote?.id ?? 0) + 1 } };
        default:
          return v;
      }
    }
  }
}

/** Ghế bạn bè KHÔNG chơi được chế độ cần cờ `peer` (máy cũ / cờ tắt). Không cần cờ → rỗng. */
export const lackingSeats = (v: RoomView, peer: string | null): number[] => (peer ? v.members.filter((m) => m.seat !== v.me && !m.away && !m.f?.includes(peer)).map((m) => m.seat) : []);

/** Dải cấp của một vùng (bản đồ vùng của `content`; lớp mạng không đọc content nên sảnh đưa vào). */
export interface HoldStage {
  id: string;
  from: number;
  to: number;
}
/** AC-102-2-12, BALANCE 2.3 (PD-937): ván giữ lấy vùng (hình, kiểu đánh quái) và cấp màn theo bé cấp THẤP NHẤT, kẹp trong dải vùng. */
export function holdStage(stages: readonly HoldStage[], low: number): { region: string; lv: number } | null {
  const s = stages.find((x) => low <= x.to) ?? stages.at(-1);
  return s ? { region: s.id, lv: Math.max(s.from, Math.min(s.to, low)) } : null;
}

/** C9: ván qua phòng chỉ có một ghế (một bé chơi một mình). Ván thường bắt đầu từ ≥ 2 ghế và `party` không ngắn lại. */
export function soloMatch(v: RoomView): boolean {
  return v.party.length === 1;
}

/** K-260101-147: còn bạn chỉ đang vắng (giữ chỗ, chưa rời) → chủ phòng chơi tiếp một mình vẫn giữ phòng. */
export function holdsAway(v: RoomView): boolean {
  return v.members.some((m) => m.seat !== v.me && m.away);
}

/** Chủ phòng đang ẩn trang / bị đóng băng (cả đội chờ). */
export function hostPaused(v: RoomView): boolean {
  return v.members.some((m) => m.seat === v.host && m.paused === true);
}

/** Bản đồ của một bạn; chưa chọn thì theo host (tương thích bản chưa gửi `pick`). */
export function regionOf(v: RoomView, seat: number): string | null {
  return v.picks[seat]?.r ?? v.picks[v.host]?.r ?? null;
}

/**
 * Nhóm vào ván (chỉ host = đội trưởng tính; PARTY-MAP-01, thay LOB-01 a): các bạn đang nối, đã có hồ sơ và cùng bản đồ với đội trưởng, ≥ 2.
 * KHÔNG cần ✅ Sẵn sàng; bạn 📡 mất sóng KHÔNG chặn (vào sau bằng nối lại). Khách máy cũ chọn bản đồ khác (không tự theo) ở lại sảnh với 🔀, không chặn.
 * Khi ĐANG đếm: bản đồ + nhóm chốt lúc bắt đầu đếm (AC-25-6); bạn rớt thì bị bỏ khỏi nhóm, đội vẫn vào nếu còn ≥ 2 gồm đội trưởng.
 * `needSum` = host cần tóm tắt nhân vật của từng bạn trong nhóm để dựng ván. Trả danh sách chỗ (tăng dần) hoặc null.
 */
export function hostGroup(v: RoomView, needSum = false, alone = false): number[] | null {
  if (v.phase !== 'lobby' || v.me !== v.host || v.waiting || v.locked) return null;
  const c = v.count;
  const r = c ? c.r : regionOf(v, v.host);
  const ok = (m: Member) => !m.away && m.hero !== null && (!needSum || !!m.sum);
  const g = c
    ? v.members.filter((m) => c.party.includes(m.seat) && ok(m))
    : v.members.filter((m) => regionOf(v, m.seat) === r && ok(m));
  // Trò tối thiểu 1 bé (🏰, AC-102A-4-4): đội trưởng một mình cũng bắt đầu được.
  if (g.length < (modeRule(v)?.min === 1 || (alone && holdsAway(v)) ? 1 : 2) || !g.some((m) => m.seat === v.host)) return null;
  // Đường A (PD-538) + xoay vòng (PD-541): ván tối đa 3 bé. Đội trưởng luôn vào, rồi bé đầu hàng chờ (hàng khởi đầu = chỗ nhỏ trước); bé thừa ở ⏳ (`begin` báo `wait`).
  const seats = g.map((m) => m.seat).sort((a, b) => a - b);
  const cap = matchCap(v, r);
  if (seats.length <= cap) return seats;
  const rest = seats.filter((s) => s !== v.host);
  return [v.host, ...v.queue.filter((s) => rest.includes(s)), ...rest.filter((s) => !v.queue.includes(s))].slice(0, cap).sort((a, b) => a - b);
}

/**
 * V1b (AC-101-6-10): đang đếm mà bé đang giữ ghế nối lại (`back`), cùng bản đồ, còn chỗ → nhóm thêm bé đó (chủ giữ nguyên giờ `at`).
 * Bé mới vào phòng giữa lúc đếm không nằm trong `back`. null = nhóm không đổi.
 */
export function joinCount(v: RoomView, back: ReadonlySet<number>, needSum = false): number[] | null {
  const c = v.count;
  if (!c || v.phase !== 'lobby' || v.me !== v.host) return null;
  const need = pickNeed(v); // bạn thiếu cờ nối lại cũng không vào nhóm (thêm vào là huỷ cả lượt đếm)
  const more = v.members.filter((m) => back.has(m.seat) && !lacks(v, m, need) && !c.party.includes(m.seat) && !m.away && m.hero !== null && (!needSum || !!m.sum) && regionOf(v, m.seat) === c.r).map((m) => m.seat);
  const add = more.slice(0, Math.max(0, matchCap(v, c.r) - c.party.length));
  return add.length ? [...c.party, ...add].sort((a, b) => a - b) : null;
}

export type CountPlan = { act: 'none' } | { act: 'cancel' } | { act: 'count'; r: string; party: number[]; at: number };

/**
 * Việc host phải làm lúc này với đếm 3-2-1. Chưa đếm: chỉ bắt đầu khi đội trưởng đã bấm 🚀 (`go`) và có nhóm; đang đếm: giữ nguyên
 * nhóm/bản đồ đã chốt, nhóm hết hợp lệ (đội trưởng đứng một mình / mất sóng) → huỷ. `now` = giờ relay (ms).
 */
export function planCount(v: RoomView, now: number, needSum = false, go = false): CountPlan {
  const g = hostGroup(v, needSum);
  const c = v.count;
  if (c) return g ? { act: 'none' } : { act: 'cancel' };
  if (!go || !g) return { act: 'none' };
  const r = regionOf(v, v.host);
  return r ? { act: 'count', r, party: g, at: now + COUNT_MS } : { act: 'none' };
}

/** 🚀 sáng khi có ít nhất một bạn đang nối cùng bản đồ với đội trưởng (không cần sẵn sàng). */
export function canStart(v: RoomView, needSum = false): boolean {
  return hostGroup(v, needSum) !== null;
}
