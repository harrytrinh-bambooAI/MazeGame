// Máy trạng thái phòng chờ phía client: thuần dữ liệu, không I/O. Mỗi bạn tự phát hello/ready/pick cho cả phòng;
// mọi máy dựng cùng danh sách từ cùng chuỗi tin. v4 (Docs/platform/INTERNET-PLAY.md §3.2): nhóm = các bạn cùng bản đồ với host, tất cả sẵn sàng (≥ 2);
// đủ nhóm → host phát `count` 3-2-1 rồi `start`; bạn ngoài nhóm (hoặc vào muộn) ở dạng chờ ⏳.
import { MAX_MEMBERS, parseAppMsg, type HeroProfile, type RoomCard, type SeatSummary, type ServerMsg, type StartInfo } from './protocol';

export type RoomPhase = 'idle' | 'connecting' | 'browsing' | 'lobby' | 'started' | 'closed';
export type CloseReason = 'host' | 'other' | 'error' | 'left' | 'server';
export type RoomError = 'full' | 'nocode' | 'started' | 'busy' | 'bad' | 'rate' | 'tries' | 'connect' | 'grace' | 'ver' | 'wait';

/** Đếm 3-2-1 trước khi vào ván (ms). */
export const COUNT_MS = 3000;

export interface Member {
  seat: number;
  hero: HeroProfile | null;
  ready: boolean;
  away: boolean;
  /** Đang ẩn trang / bị đóng băng (tin `pause`). Chủ phòng tạm nghỉ → cả đội chờ. */
  paused?: boolean;
  /** Tóm tắt nhân vật (chỉ host dùng để dựng chỗ trong sim). */
  sum?: SeatSummary;
}

export interface RoomView {
  phase: RoomPhase;
  code: string | null;
  me: number;
  host: number;
  members: Member[];
  /** Phòng đang mở (khi xem sảnh). */
  rooms: RoomCard[];
  party: number[];
  /** Thông tin ván do host gửi kèm lệnh Bắt đầu (màn, hạt giống, các chỗ) — null cho tới khi bắt đầu. */
  startInfo: StartInfo | null;
  locked: boolean;
  closeReason: CloseReason | null;
  error: RoomError | null;
  /** Nhãn dán mới nhất để hiển thị (tăng id mỗi lần có mới). */
  emote: { seat: number; e: number; id: number } | null;
  /** Bản đồ mỗi bạn đang chọn (tin `pick`). Chưa có = theo bản đồ của host. */
  picks: Record<number, { r: string; lv?: number }>;
  /** Đang đếm 3-2-1 (host phát): `at` = giờ relay (ms). */
  count: { r: string; party: number[]; at: number } | null;
  /** Phòng đang chơi mà mình KHÔNG trong nhóm: ở sảnh dạng chờ ⏳ (vào muộn hoặc bản đồ khác). */
  waiting: boolean;
  /** Vùng của ván đang chơi (từ `start.r` / `wait.r`). */
  playRegion: string | null;
  /** Số giây còn lại của lỗi `wait` (khoá đoán mã) do relay báo. */
  errorSecs: number | null;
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
  | { type: 'localPick'; r: string; lv?: number };

export const initialRoom = (): RoomView => ({ phase: 'idle', code: null, me: -1, host: -1, members: [], rooms: [], party: [], startInfo: null, locked: false, closeReason: null, error: null, emote: null, picks: {}, count: null, waiting: false, playRegion: null, errorSecs: null });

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
      return v.phase === 'started' || v.phase === 'lobby' ? { ...v, phase: 'lobby', locked: false, waiting: false, party: [], startInfo: null, count: null, playRegion: null, members: v.members.map((m) => ({ ...m, ready: false })) } : v;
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
      return v.me < 0 ? v : setPick(v, v.me, ev.r, ev.lv);
    case 'server':
      return reduceServer(v, ev.msg);
  }
}

/** Ghi bản đồ của một bạn; đổi bản đồ thì tự bỏ sẵn sàng (đội phải xác nhận lại). */
function setPick(v: RoomView, seat: number, r: string, lv?: number): RoomView {
  const old = regionOf(v, seat) ?? undefined;
  const picks = { ...v.picks, [seat]: { r, ...(lv === undefined ? {} : { lv }) } };
  const base = { ...v, picks };
  return old !== undefined && old !== r ? upd(base, seat, (m) => ({ ...m, ready: false })) : base;
}

function reduceServer(v: RoomView, msg: ServerMsg): RoomView {
  switch (msg.t) {
    case 'rooms':
      return { ...v, rooms: msg.rooms };
    case 'created':
      return { ...initialRoom(), phase: 'lobby', code: msg.code, me: msg.seat, host: msg.seat, members: [{ seat: msg.seat, hero: null, ready: false, away: false }] };
    case 'joined': {
      const known = new Map(v.members.map((m) => [m.seat, m]));
      // Nối lại (rejoin): giữ hồ sơ/ready đã biết; vào mới: bắt đầu trống.
      const members = sorted(msg.members.map((m) => ({ seat: m.seat, hero: known.get(m.seat)?.hero ?? null, ready: known.get(m.seat)?.ready ?? false, away: m.away, ...(m.p ? { paused: true } : {}) })));
      // Phòng đang chơi: chỗ trong `party` = nối lại giữa ván; ngoài `party` (vào muộn) = ở sảnh dạng chờ. Máy chủ cũ không gửi `party` = mọi chỗ trong ván.
      const waiting = msg.locked && !!msg.party && !msg.party.includes(msg.seat);
      const picks = Object.fromEntries(Object.entries(v.picks).filter(([k]) => members.some((m) => m.seat === Number(k))));
      return { ...v, phase: msg.locked && !waiting ? 'started' : 'lobby', code: msg.code, me: msg.seat, host: msg.host, members, locked: msg.locked, waiting, party: waiting && msg.party ? msg.party : v.party, picks, count: null, error: null, errorSecs: null, closeReason: null };
    }
    case 'join':
      if (v.members.some((m) => m.seat === msg.seat) || v.members.length >= MAX_MEMBERS) return v;
      return { ...v, members: sorted([...v.members, { seat: msg.seat, hero: null, ready: false, away: false }]) };
    case 'leave': {
      const members = v.members.filter((m) => m.seat !== msg.seat);
      const { [msg.seat]: _gone, ...picks } = v.picks;
      v = { ...v, picks, count: v.count?.party.includes(msg.seat) ? null : v.count };
      // Có người rời → sảnh bắt đầu lại phần "sẵn sàng" để không vào ván bất ngờ (chỉ khi chưa bắt đầu).
      return v.phase === 'started' ? { ...v, members } : { ...v, members: members.map((m) => ({ ...m, ready: false })) };
    }
    case 'away':
      // Mất sóng ở sảnh: bỏ "sẵn sàng" (về lại thì bấm lại) để mọi máy cùng thấy một trạng thái.
      return upd(v, msg.seat, (m) => ({ ...m, away: msg.on, ready: msg.on && v.phase === 'lobby' ? false : m.ready }));
    case 'pause':
      return upd(v, msg.seat, (m) => ({ ...m, paused: msg.on }));
    case 'hostLeft':
      return { ...v, phase: 'closed', closeReason: 'host' };
    case 'host':
      // Chuyển quyền chủ phòng giữa ván (relay chọn bạn còn nối có chỗ nhỏ nhất).
      return v.phase === 'closed' ? v : { ...v, host: msg.seat };
    case 'closed':
      return v.phase === 'closed' ? v : { ...v, phase: 'closed', closeReason: msg.why === 'host' ? 'host' : msg.why === 'other' ? 'other' : 'server' };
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
          return upd(v, msg.from, (m) => ({ ...m, hero: d.hero, ...(d.sum ? { sum: d.sum } : {}) }));
        case 'ready':
          return upd(v, msg.from, (m) => ({ ...m, ready: d.on }));
        case 'pick':
          return setPick(v, msg.from, d.r, d.lv);
        case 'count':
          // Chỉ nghe đếm từ host.
          if (msg.from !== v.host || v.phase !== 'lobby') return v;
          return d.cancel || !d.party || d.at === undefined || !d.r ? { ...v, count: null } : { ...v, count: { r: d.r, party: d.party, at: d.at } };
        case 'wait':
          return msg.from === v.host && v.phase === 'lobby' ? { ...v, waiting: true, locked: true, playRegion: d.r, count: null } : v;
        case 'start':
          // Chỉ nghe lệnh Bắt đầu từ host. Ngoài nhóm → ở lại sảnh dạng chờ.
          if (msg.from !== v.host) return v;
          if (d.party.includes(v.me)) return { ...v, phase: 'started', party: d.party, startInfo: d.g ?? v.startInfo, count: null, waiting: false, playRegion: d.r ?? v.playRegion };
          return v.phase === 'lobby' ? { ...v, waiting: true, locked: true, party: d.party, count: null, playRegion: d.r ?? v.playRegion } : v;
        case 'end':
          // Ván kết thúc: bạn đang chờ về sảnh (sẵn sàng đặt lại).
          return v.waiting ? { ...v, waiting: false, locked: false, party: [], count: null, playRegion: null, members: v.members.map((m) => ({ ...m, ready: false })) } : v;
        case 'need':
          return v;
        case 'emote':
          return { ...v, emote: { seat: msg.from, e: d.e, id: (v.emote?.id ?? 0) + 1 } };
        default:
          return v;
      }
    }
  }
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
 * Nhóm vào ván (chỉ host tính): các bạn cùng bản đồ với host, tất cả đang nối và sẵn sàng (host coi như sẵn sàng), ≥ 2.
 * Lúc BẮT ĐẦU đếm: bạn cùng bản đồ mà chưa sẵn sàng / đang mất sóng thì CHẶN (đội chờ bạn, như LAN cũ); bạn khác bản đồ không chặn (họ ⏳ chờ ván kế).
 * Khi ĐANG đếm: ai đã trong nhóm mà rớt thì huỷ; bạn khác sẵn sàng kịp thì vào nhóm lớn hơn.
 * `needSum` = host cần tóm tắt nhân vật của từng bạn trong nhóm để dựng ván. Trả danh sách chỗ (tăng dần) hoặc null.
 */
export function hostGroup(v: RoomView, needSum = false): number[] | null {
  if (v.phase !== 'lobby' || v.me !== v.host || v.waiting || v.locked) return null;
  const r = regionOf(v, v.host);
  const g = v.members.filter((m) => regionOf(v, m.seat) === r);
  if (g.length < 2 || !g.some((m) => m.seat === v.host)) return null;
  const c = v.count;
  if (c) {
    // Đang đếm: bạn ĐÃ trong nhóm mà mất sóng / bỏ sẵn sàng / đổi bản đồ / rời → huỷ (host đếm lại từ đầu nếu còn đủ nhóm).
    if (c.r !== r) return null;
    const kept = c.party.every((seat) => {
      const m = v.members.find((x) => x.seat === seat);
      return !!m && !m.away && m.hero !== null && regionOf(v, seat) === r && (seat === v.host || m.ready);
    });
    if (!kept) return null;
    // Bạn khác vừa đổi sang bản đồ này (tự bỏ sẵn sàng) không làm huỷ đếm; ai sẵn sàng kịp trước giờ thì vào nhóm lớn hơn (AC-PARTY-22-5).
    const ready = g.filter((m) => m.seat === v.host || (m.ready && !m.away && m.hero !== null));
    if (needSum && ready.some((m) => !m.sum)) return null;
    return ready.map((m) => m.seat).sort((a, b) => a - b);
  }
  if (g.some((m) => m.away || m.hero === null || (m.seat !== v.host && !m.ready) || (needSum && !m.sum))) return null;
  return g.map((m) => m.seat).sort((a, b) => a - b);
}

export type CountPlan = { act: 'none' } | { act: 'cancel' } | { act: 'count'; r: string; party: number[]; at: number };

/**
 * Việc host phải làm lúc này với đếm 3-2-1. Nhóm đổi: lớn hơn (có bạn mới đổi sang bản đồ này trước `at`) → giữ `at`;
 * có bạn rời nhóm → đếm lại từ đầu; hết nhóm → huỷ. `now` = giờ relay (ms).
 */
export function planCount(v: RoomView, now: number, needSum = false): CountPlan {
  const g = hostGroup(v, needSum);
  const c = v.count;
  if (!g) return c ? { act: 'cancel' } : { act: 'none' };
  const r = regionOf(v, v.host);
  if (!r) return { act: 'none' };
  const same = c && c.r === r && c.party.length === g.length && c.party.every((s, i) => s === g[i]);
  if (same) return { act: 'none' };
  const grown = !!c && c.r === r && c.party.every((s) => g.includes(s));
  return { act: 'count', r, party: g, at: grown && c ? c.at : now + COUNT_MS };
}

/** Host chỉ được bắt đầu khi có nhóm ≥ 2 bạn cùng bản đồ với host, tất cả đã sẵn sàng và không ai mất sóng. */
export function canStart(v: RoomView, needSum = false): boolean {
  return hostGroup(v, needSum) !== null;
}
