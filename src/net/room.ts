// Máy trạng thái phòng chờ phía client: thuần dữ liệu, không I/O. Mỗi bạn tự phát hello/ready cho cả phòng;
// mọi máy dựng cùng danh sách từ cùng chuỗi tin. Host bấm Bắt đầu khi đủ ≥ 2 bạn và tất cả sẵn sàng.
import { MAX_MEMBERS, parseAppMsg, type HeroProfile, type RoomCard, type SeatSummary, type ServerMsg, type StartInfo } from './protocol';

export type RoomPhase = 'idle' | 'connecting' | 'browsing' | 'lobby' | 'started' | 'closed';
export type CloseReason = 'host' | 'other' | 'error' | 'left' | 'server';
export type RoomError = 'full' | 'nocode' | 'started' | 'busy' | 'bad' | 'rate' | 'tries' | 'connect' | 'grace' | 'ver';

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
}

export type RoomEvent =
  | { type: 'connecting' }
  /** Đã nối relay, đang xem danh sách phòng. */
  | { type: 'browsing' }
  | { type: 'server'; msg: ServerMsg }
  | { type: 'fail'; error: RoomError }
  | { type: 'leave' }
  | { type: 'localHello'; hero: HeroProfile; sum?: SeatSummary }
  | { type: 'localReady'; on: boolean };

export const initialRoom = (): RoomView => ({ phase: 'idle', code: null, me: -1, host: -1, members: [], rooms: [], party: [], startInfo: null, locked: false, closeReason: null, error: null, emote: null });

const sorted = (m: Member[]) => m.sort((a, b) => a.seat - b.seat);
const upd = (v: RoomView, seat: number, f: (m: Member) => Member): RoomView => ({ ...v, members: v.members.map((m) => (m.seat === seat ? f(m) : m)) });

export function reduceRoom(v: RoomView, ev: RoomEvent): RoomView {
  switch (ev.type) {
    case 'connecting':
      return { ...initialRoom(), phase: 'connecting' };
    case 'browsing':
      return { ...initialRoom(), phase: 'browsing', rooms: v.rooms };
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
    case 'server':
      return reduceServer(v, ev.msg);
  }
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
      return { ...v, phase: msg.locked ? 'started' : 'lobby', code: msg.code, me: msg.seat, host: msg.host, members, locked: msg.locked, error: null, closeReason: null };
    }
    case 'join':
      if (v.members.some((m) => m.seat === msg.seat) || v.members.length >= MAX_MEMBERS) return v;
      return { ...v, members: sorted([...v.members, { seat: msg.seat, hero: null, ready: false, away: false }]) };
    case 'leave': {
      const members = v.members.filter((m) => m.seat !== msg.seat);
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
      // `wait` (v4, khoá đoán mã) chưa có chữ riêng trong sảnh (C3 thêm ⏳ + `s`): tạm hiện như 'tries'.
      const e: RoomError = msg.c === 'wait' ? 'tries' : msg.c;
      return { ...v, phase: v.phase === 'lobby' || v.phase === 'started' ? v.phase : v.phase === 'connecting' ? 'browsing' : v.phase, error: e };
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
        case 'start':
          // Chỉ nghe lệnh Bắt đầu từ host.
          return msg.from === v.host && d.party.includes(v.me) ? { ...v, phase: 'started', party: d.party, startInfo: d.g ?? v.startInfo } : v;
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

/** Host chỉ được bắt đầu khi đủ ≥ 2 bạn, tất cả (trừ host) đã sẵn sàng và không ai đang mất sóng. */
export function canStart(v: RoomView): boolean {
  if (v.phase !== 'lobby' || v.me !== v.host) return false;
  if (v.members.length < 2) return false;
  return v.members.every((m) => m.away === false && m.hero !== null && (m.seat === v.host || m.ready));
}
