// Phiên LAN: ghép LanConnection + máy trạng thái phòng + phát hello/ready tự động. UI chỉ gọi hàm ở đây.
import { LanConnection, type ConnState, type WebSocketCtor } from './connection';
import { z } from 'zod';
import { Code, LAN_PATH, parseAppMsg, Seat, type AppMsg, type ClientMsg, type SeatSummary, type StartInfo } from './protocol';
import { canStart, initialRoom, reduceRoom, type RoomEvent, type RoomView } from './room';
import type { HeroProfile } from './protocol';

/** Nơi nhớ chỗ ngồi để "↩ Về đội" (localStorage; rỗng/lỗi thì bỏ qua). */
export interface SeatStorage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}
export const SAVED_SEAT_KEY = 'mca.lan.seat.v1';
const SavedSeat = z.object({
  code: Code,
  seat: Seat,
  token: z.string().min(1).max(64),
  at: z.number(),
  roster: z.array(z.object({ seat: Seat, cls: z.string().max(24), g: z.enum(['m', 'f']) })).max(3),
});
export type SavedSeat = z.infer<typeof SavedSeat>;

/** Đọc chỗ đã lưu nếu còn trong thời gian giữ chỗ (mặc định 150 s = ân hạn của relay). */
export function readSavedSeat(storage: SeatStorage | undefined, nowMs: number, reserveMs = 150_000): SavedSeat | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(SAVED_SEAT_KEY);
    if (!raw) return null;
    const r = SavedSeat.safeParse(JSON.parse(raw));
    if (!r.success || nowMs - r.data.at > reserveMs || nowMs < r.data.at) {
      storage.removeItem(SAVED_SEAT_KEY);
      return null;
    }
    return r.data;
  } catch {
    return null;
  }
}

export interface SessionOptions {
  storage?: SeatStorage;
  /** Giờ treo tường (ms) để so tuổi chỗ đã lưu; mặc định Date.now. */
  wallNow?: () => number;
  reserveMs?: number;
  url: string;
  /** Đường nối: 'lan' (relay cùng nguồn, mã 4 số, có `list`) hoặc 'internet' (relay công cộng, mã 6 số, không `list`). Mặc định 'lan'. */
  kind?: RelayKind;
  WebSocketCtor: WebSocketCtor;
  hero: HeroProfile;
  /** Tóm tắt nhân vật gửi kèm hello cho host (Giai đoạn 2). */
  summary?: SeatSummary;
  now?: () => number;
  pingMs?: number;
  graceMs?: number;
}

/** URL relay cùng nguồn với trang (hoặc ?lan=host:port để thử). */
export function defaultLanUrl(loc: { protocol: string; host: string; search: string }): string {
  const q = new URLSearchParams(loc.search).get('lan');
  const host = q && /^[A-Za-z0-9.\-:]{1,80}$/.test(q) ? q : loc.host;
  return `${loc.protocol === 'https:' ? 'wss' : 'ws'}://${host}${LAN_PATH}`;
}

export type RelayKind = 'lan' | 'internet';
export interface Endpoint {
  kind: RelayKind;
  url: string;
}
export interface EndpointInput {
  loc: { protocol: string; host: string; search: string };
  /** `import.meta.env.VITE_RELAY_URL` (vắng/rỗng = không có đường Internet). */
  relayUrl?: string | undefined;
  /** Công tắc phụ huynh "Chơi qua Internet" (REL-04, mặc định bật). */
  internetOn: boolean;
  /** Kết quả `GET /lan/ping` = 204 (trang đang mở từ `npm run lan`). */
  lanPing: boolean;
}

/**
 * Các đường nối khả dụng, theo thứ tự LAN rồi Internet (Docs/platform/INTERNET-PLAY.md §1.6). Thuần: kết quả ping và công tắc do nơi gọi truyền vào.
 * 1) `?lan=host:port` → chỉ [lan] (thử tay như 0.4.0). 2) LAN cùng nguồn chỉ khi `lanPing`. 3) Internet khi có `VITE_RELAY_URL` hợp lệ (ws/wss) VÀ công tắc bật.
 */
export function relayEndpoints(i: EndpointInput): Endpoint[] {
  if (new URLSearchParams(i.loc.search).get('lan')) return [{ kind: 'lan', url: defaultLanUrl(i.loc) }];
  const out: Endpoint[] = [];
  if (i.lanPing) out.push({ kind: 'lan', url: defaultLanUrl(i.loc) });
  const u = i.relayUrl?.trim();
  if (i.internetOn && u && /^wss?:\/\/[^\s]+$/i.test(u)) out.push({ kind: 'internet', url: u });
  return out;
}

/** Hỏi `GET /lan/ping` cùng nguồn; 204 = có máy chủ LAN. Lỗi mạng/404 (Vercel) = không có. */
export async function probeLanPing(fetchFn: (url: string) => Promise<{ status: number }>): Promise<boolean> {
  try {
    return (await fetchFn(`${LAN_PATH}/ping`)).status === 204;
  } catch {
    return false;
  }
}

export class LanSession {
  readonly kind: RelayKind;
  room: RoomView = initialRoom();
  readonly conn: LanConnection;
  private listeners = new Set<() => void>();
  private myReady = false;
  /** Máy này đang ẩn trang / bị đóng băng (gửi `pause` cho relay; nối lại thì gửi lại). */
  private myPaused = false;
  /** Đang giữ kết nối xem sảnh (chưa vào phòng). */
  private browsing = false;
  hero: HeroProfile;
  summary?: SeatSummary;
  /** Tin giữa ván (in/snap/helpUse/end/need) đi đường riêng — không đánh thức giao diện sảnh 20 lần/giây. */
  private appListeners = new Set<(from: number, d: AppMsg) => void>();
  private readonly storage?: SeatStorage;
  private readonly wallNow: () => number;
  private readonly reserveMs: number;

  constructor(opts: SessionOptions) {
    this.kind = opts.kind ?? 'lan';
    this.hero = opts.hero;
    this.summary = opts.summary;
    this.storage = opts.storage;
    this.wallNow = opts.wallNow ?? (() => Date.now());
    this.reserveMs = opts.reserveMs ?? 150_000;
    this.conn = new LanConnection({ url: opts.url, WebSocketCtor: opts.WebSocketCtor, now: opts.now, pingMs: opts.pingMs, graceMs: opts.graceMs });
    this.conn.on((e) => {
      if (e.type === 'state') {
        if (e.state === 'open' && this.room.phase === 'connecting' && this.browsing) this.dispatch({ type: 'browsing' });
        return this.notify();
      }
      if (e.type === 'clock') return this.notify();
      if (e.type === 'failed') return this.dispatch({ type: 'fail', error: e.reason });
      const m = e.msg;
      if (m.t === 'm') {
        const d = parseAppMsg(m.d);
        if (d && (d.k === 'in' || d.k === 'snap' || d.k === 'helpUse' || d.k === 'potion' || d.k === 'end' || d.k === 'need')) {
          for (const l of [...this.appListeners]) l(m.from, d);
          if (d.k !== 'need' && d.k !== 'end') return;
        }
      }
      this.dispatch({ type: 'server', msg: e.msg });
      const r = this.room;
      if (m.t === 'created' || m.t === 'joined') {
        // Giới thiệu mình (và trạng thái sẵn sàng) cho cả phòng; nối lại cũng phát lại.
        this.dispatch({ type: 'localHello', hero: this.hero, sum: this.summary });
        this.dispatch({ type: 'localReady', on: this.myReady });
        this.sendApp(this.helloMsg());
        if (this.myReady) this.sendApp({ k: 'ready', on: true });
        // Relay nhớ trạng thái tạm nghỉ của chỗ này; lệch với máy (vd. ẩn rồi hiện lại khi đang mất sóng) → gửi lại.
        const relayPaused = m.t === 'joined' && m.members.some((x) => x.seat === m.seat && x.p === true);
        if (relayPaused !== this.myPaused) {
          this.conn.send({ t: 'pause', on: this.myPaused });
          this.dispatch({ type: 'server', msg: { t: 'pause', seat: m.seat, on: this.myPaused } });
        }
        // Nối lại giữa ván: xin host gửi lại trạng thái đầy đủ.
        if (m.t === 'joined' && m.locked && m.host !== m.seat) this.sendApp({ k: 'need' }, m.host);
      } else if (m.t === 'join' || (m.t === 'away' && !m.on && m.seat !== r.me)) {
        // Bạn mới vào / vừa nối lại: gửi riêng hồ sơ + sẵn sàng (host giữa ván: gửi lại lệnh Bắt đầu) để đồng bộ.
        const to = m.t === 'join' ? m.seat : m.seat;
        this.sendApp(this.helloMsg(), to);
        if (this.myReady) this.sendApp({ k: 'ready', on: true }, to);
        if (m.t === 'away' && r.phase === 'started' && r.me === r.host) this.sendApp({ k: 'start', party: r.party, ...(r.startInfo ? { g: r.startInfo } : {}) }, to);
      } else if (m.t === 'closed' || m.t === 'hostLeft') {
        this.forget();
      } else if (m.t === 'err') {
        if (r.phase === 'lobby' || r.phase === 'started') {
          // Nối lại mà phòng/chỗ không còn (hết ân hạn, relay khởi động lại) → đội đã nghỉ.
          if (m.c === 'nocode' || m.c === 'ver') {
            this.forget();
            this.dispatch({ type: 'server', msg: { t: 'closed', why: 'gone' } });
          }
          return; // lỗi tốc độ/tin xấu trong phòng: bỏ qua
        }
        if (m.c === 'nocode' || m.c === 'started' || m.c === 'ver') this.forget();
        // Vào/nối lại không được: quay lại xem sảnh trên cùng kết nối.
        this.browsing = true;
        this.conn.send({ t: 'list' });
        this.dispatch({ type: 'browsing' });
        this.dispatch({ type: 'server', msg: m });
      }
      if (this.room.phase === 'lobby' || this.room.phase === 'started') this.persist();
    });
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private notify() {
    for (const l of [...this.listeners]) l();
  }
  private dispatch(ev: RoomEvent) {
    this.room = reduceRoom(this.room, ev);
    this.notify();
  }

  /** Chỗ đã lưu còn giữ được → hiện nút "↩ Về đội". */
  saved(): SavedSeat | null {
    return readSavedSeat(this.storage, this.wallNow(), this.reserveMs);
  }
  /** Nối lại đúng chỗ cũ bằng mã bí mật của chỗ đó. */
  rejoinSaved(): boolean {
    const sv = this.saved();
    if (!sv) return false;
    this.myReady = false;
    this.browsing = false;
    this.dispatch({ type: 'connecting' });
    this.conn.start({ t: 'rejoin', code: sv.code, seat: sv.seat, token: sv.token });
    return true;
  }
  /** Bỏ chỗ đã lưu (✖ trên nút Về đội, hoặc đội đã nghỉ). */
  forget() {
    try {
      this.storage?.removeItem(SAVED_SEAT_KEY);
    } catch {
      /* bỏ qua */
    }
  }
  private persist() {
    const c = this.conn.credentials;
    if (!this.storage || !c) return;
    const roster = this.room.members.flatMap((m) => (m.hero ? [{ seat: m.seat, cls: m.hero.cls, g: m.hero.g }] : []));
    try {
      this.storage.setItem(SAVED_SEAT_KEY, JSON.stringify({ ...c, at: this.wallNow(), roster }));
    } catch {
      /* bỏ qua */
    }
  }

  get connState(): ConnState {
    return this.conn.state;
  }
  get rtt(): number {
    return this.conn.clock.rtt;
  }
  get synced(): boolean {
    return this.conn.clock.has;
  }
  get canStart(): boolean {
    return canStart(this.room);
  }

  private helloMsg(): AppMsg {
    return { k: 'hello', hero: this.hero, ...(this.summary ? { sum: this.summary } : {}) };
  }

  /** Gửi một tin ván (`to` vắng = mọi bạn). Trả false nếu đang không nối được. */
  sendApp(d: AppMsg, to?: number | '*'): boolean {
    const msg: ClientMsg = { t: 'm', d, ...(to === undefined ? {} : { to }) };
    return this.conn.send(msg);
  }

  /** Nghe tin giữa ván từ bạn khác (`from` = chỗ trong phòng). Trả hàm hủy. */
  onApp(fn: (from: number, d: AppMsg) => void): () => void {
    this.appListeners.add(fn);
    return () => this.appListeners.delete(fn);
  }

  /** Nối relay và xem danh sách phòng mở. */
  browse() {
    this.myReady = false;
    this.browsing = true;
    this.dispatch({ type: 'connecting' });
    this.conn.start({ t: 'list' });
  }
  private enter(msg: ClientMsg) {
    this.myReady = false;
    this.browsing = false;
    // Đang xem sảnh → dùng luôn kết nối; chưa nối được thì mở mới.
    if (this.conn.state === 'open' && this.conn.send(msg)) return;
    this.dispatch({ type: 'connecting' });
    this.conn.start(msg);
  }
  create() {
    this.enter({ t: 'create' });
  }
  join(code: string) {
    this.enter({ t: 'join', code });
  }

  setReady(on: boolean) {
    this.myReady = on;
    this.dispatch({ type: 'localReady', on });
    this.sendApp({ k: 'ready', on });
  }
  setHero(hero: HeroProfile, summary?: SeatSummary) {
    this.hero = hero;
    if (summary) this.summary = summary;
    this.dispatch({ type: 'localHello', hero, sum: this.summary });
    this.sendApp(this.helloMsg());
  }
  /**
   * Trang bị ẩn / sắp đóng băng (`on`) hoặc hiện lại. Báo relay (relay báo cả phòng); khi hiện lại thì kiểm kết nối ngay
   * (Wi-Fi/iOS có thể đã cắt socket mà trình duyệt chưa báo) để nối lại sớm.
   */
  setPaused(on: boolean) {
    if (this.myPaused !== on) {
      this.myPaused = on;
      if (this.room.me >= 0) {
        this.conn.send({ t: 'pause', on });
        this.dispatch({ type: 'server', msg: { t: 'pause', seat: this.room.me, on } });
      }
    }
    if (!on) this.conn.kick();
  }
  get paused(): boolean {
    return this.myPaused;
  }
  /** Có mạng lại (sự kiện `online`): thử nối lại ngay. */
  kick() {
    this.conn.kick();
  }
  /** Được chọn làm chủ phòng nhưng không dựng lại được ván: nhờ relay chọn bạn kế tiếp (không còn ai → đội nghỉ). */
  decline() {
    this.conn.send({ t: 'decline' });
  }
  emote(e: number) {
    this.sendApp({ k: 'emote', e });
  }
  /** Host: khóa phòng + báo cả phòng bắt đầu (kèm thông tin ván nếu có). */
  start(info?: StartInfo): boolean {
    if (!this.canStart) return false;
    const party = this.room.members.map((m) => m.seat);
    this.conn.send({ t: 'lock', on: true });
    const d: AppMsg = { k: 'start', party, ...(info ? { g: info } : {}) };
    this.sendApp(d);
    this.dispatch({ type: 'server', msg: { t: 'm', from: this.room.me, d } });
    return true;
  }
  /** Rời phòng (về xem sảnh) hoặc, khi đang xem sảnh, ngắt hẳn. */
  leave(backToBrowse = false) {
    this.conn.stop();
    this.forget();
    this.myReady = false;
    this.browsing = false;
    this.dispatch({ type: 'leave' });
    if (backToBrowse) this.browse();
  }
}
