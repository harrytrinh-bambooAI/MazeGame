// Quản lý kết nối WebSocket tới relay: tự nối lại (rejoin giữ chỗ), đo RTT/độ lệch đồng hồ. Không phụ thuộc DOM:
// hàm tạo WebSocket được truyền vào (test dùng bản giả ở fake.ts).
import { ClockSync } from './clock';
import { PROTOCOL_VERSION, parseServerMsg, type ClientMsg, type ServerMsg } from './protocol';

/** Trần một tin của relay (`maxPayload` ở `tools/lan-server.mjs`, `tools/relay/relay-server.mjs`): tính byte UTF-8. */
export const MAX_WIRE_BYTES = 16 * 1024;
export const wireBytes = (text: string) => new TextEncoder().encode(text).length;

export interface WebSocketLike {
  readyState: number;
  onopen: ((ev: unknown) => void) | null;
  onmessage: ((ev: { data: unknown }) => void) | null;
  onclose: ((ev: unknown) => void) | null;
  onerror: ((ev: unknown) => void) | null;
  send(data: string): void;
  close(code?: number, reason?: string): void;
}
export type WebSocketCtor = new (url: string) => WebSocketLike;

export type ConnState = 'idle' | 'connecting' | 'open' | 'reconnecting' | 'lost';
export type ConnEvent =
  | { type: 'state'; state: ConnState }
  | { type: 'msg'; msg: ServerMsg }
  | { type: 'clock'; rtt: number; offset: number }
  /** Không nối được (chưa vào phòng) hoặc hết ân hạn khi đang nối lại. */
  | { type: 'failed'; reason: 'connect' | 'grace' };

export interface Credentials {
  code: string;
  seat: number;
  token: string;
}

export interface ConnOptions {
  url: string;
  WebSocketCtor: WebSocketCtor;
  /** Đồng hồ đơn điệu (ms). Mặc định performance.now(). */
  now?: () => number;
  pingMs?: number;
  /** Thời gian tối đa thử nối lại (khớp ân hạn giữ chỗ của relay). */
  graceMs?: number;
  backoffMs?: number;
  backoffMaxMs?: number;
  /**
   * Không nhận được gì từ relay (kể cả `pong`) trong ngần này → coi kết nối đã chết (Wi-Fi rớt mà trình duyệt chưa báo `close`)
   * và tự nối lại. Mặc định 3,5 × pingMs.
   */
  deadMs?: number;
  /** Mở kết nối quá ngần này chưa xong (Wi-Fi treo) → bỏ, thử lại. Mặc định 5 s. */
  connectTimeoutMs?: number;
  /** Số lần nối hỏng liên tiếp (lần nối đầu, hoặc đang xem sảnh) trước khi bỏ cuộc và báo `failed: connect`. Mặc định 3 (PD-474). */
  maxConnectTries?: number;
  /** Bản giao thức gửi kèm create/join/rejoin/list. Mặc định `PROTOCOL_VERSION` (6); máy bật `party6` truyền `PROTOCOL_VERSION_P6` (7). */
  protocolVersion?: number;
}

/** Relay Internet (wss://) có thể đang ngủ → lần nối đầu cần dư giờ hơn LAN (INTERNET-PLAY §3). */
export const CONNECT_TIMEOUT_LAN_MS = 5000;
export const CONNECT_TIMEOUT_INTERNET_MS = 8000;

const OPEN = 1;

/** Vào/tạo/nối lại phòng luôn kèm bản giao thức (relay từ chối bản khác → máy cũ biết phải cập nhật). */
function withVersion(msg: ClientMsg, v: number): ClientMsg {
  return msg.t === 'create' || msg.t === 'join' || msg.t === 'rejoin' || (msg.t === 'list' && v > PROTOCOL_VERSION) ? { ...msg, v } : msg;
}

export class LanConnection {
  state: ConnState = 'idle';
  readonly clock = new ClockSync();
  private ws: WebSocketLike | null = null;
  private listeners = new Set<(e: ConnEvent) => void>();
  private first: ClientMsg | null = null;
  private creds: Credentials | null = null;
  private wanted = false;
  /** Đang cố ý vắng mặt (`rest`): `kick` không được nối lại sớm. */
  private resting = false;
  private attempt = 0;
  private lostAt = 0;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private dialTimer: ReturnType<typeof setTimeout> | null = null;
  private probeTimer: ReturnType<typeof setTimeout> | null = null;
  /** Lần cuối nhận tin từ relay / lần cuối nhịp ping chạy (để biết trang vừa bị đóng băng). */
  private lastRx = 0;
  private lastBeat = 0;
  /** Số lần tự bỏ kết nối "chết im" (đo/test). */
  deadDrops = 0;
  private readonly now: () => number;
  private readonly o: Required<Omit<ConnOptions, 'WebSocketCtor' | 'url' | 'now' | 'protocolVersion'>>;
  private readonly ver: number;

  constructor(private readonly opts: ConnOptions) {
    this.now = opts.now ?? (() => performance.now());
    this.ver = opts.protocolVersion ?? PROTOCOL_VERSION;
    const pingMs = opts.pingMs ?? 2000;
    this.o = {
      pingMs,
      graceMs: opts.graceMs ?? 20_000,
      backoffMs: opts.backoffMs ?? 400,
      backoffMaxMs: opts.backoffMaxMs ?? 3000,
      deadMs: opts.deadMs ?? Math.round(pingMs * 3.5),
      connectTimeoutMs: opts.connectTimeoutMs ?? (/^wss:/i.test(opts.url) ? CONNECT_TIMEOUT_INTERNET_MS : CONNECT_TIMEOUT_LAN_MS),
      maxConnectTries: opts.maxConnectTries ?? 3,
    };
  }

  on(fn: (e: ConnEvent) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit(e: ConnEvent) {
    for (const l of [...this.listeners]) l(e);
  }
  private setState(s: ConnState) {
    if (this.state === s) return;
    this.state = s;
    this.emit({ type: 'state', state: s });
  }

  /** Kết nối rồi gửi yêu cầu đầu tiên (create/join). */
  start(first: ClientMsg): void {
    this.stop();
    this.first = first;
    this.creds = null;
    this.wanted = true;
    this.attempt = 0;
    this.setState('connecting');
    this.dial();
  }

  /** Đổi thời gian tự nối lại (vd. giữa ván: bằng thời gian relay giữ chỗ, để máy rớt lâu vẫn tự về đội). */
  setGraceMs(ms: number): void {
    this.o.graceMs = ms;
  }

  /** Nhớ thông tin giữ chỗ (gọi khi nhận created/joined) để nối lại được. */
  setCredentials(c: Credentials): void {
    this.creds = c;
  }

  send(msg: ClientMsg): boolean {
    if (this.ws?.readyState !== OPEN) return false;
    const text = JSON.stringify(withVersion(msg, this.ver));
    // K-915 chốt chặn cuối: relay cắt kết nối khi gặp tin quá trần, nên thà bỏ tin đó.
    const size = wireBytes(text);
    if (size > MAX_WIRE_BYTES) {
      console.warn(`[lan] bỏ tin ${msg.t} quá trần relay: ${size} > ${MAX_WIRE_BYTES} byte`);
      return false;
    }
    this.ws.send(text);
    return true;
  }

  /** Rời hẳn (báo bye nếu còn nối). */
  stop(): void {
    this.wanted = this.resting = false;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.clearDialTimers();
    this.retryTimer = this.pingTimer = null;
    const ws = this.ws;
    this.ws = null;
    if (ws) {
      ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
      try {
        if (ws.readyState === OPEN) ws.send(JSON.stringify({ t: 'bye' }));
        ws.close(1000, 'bye');
      } catch {
        /* bỏ qua */
      }
    }
    this.clock.reset();
    this.setState('idle');
  }

  get credentials(): Credentials | null {
    return this.creds;
  }

  serverNow(): number {
    return this.now() + this.clock.offset;
  }

  private clearDialTimers() {
    if (this.dialTimer) clearTimeout(this.dialTimer);
    if (this.probeTimer) clearTimeout(this.probeTimer);
    this.dialTimer = this.probeTimer = null;
  }

  /**
   * Trang vừa hiện lại / có mạng lại: đang chờ nối lại thì thử ngay (bỏ thời gian lùi); đang "mở" thì ping thử,
   * không có hồi âm trong `probeMs` → coi kết nối đã chết, nối lại ngay.
   */
  kick(probeMs = 1500): void {
    if (!this.wanted || this.resting) return;
    if (this.state === 'reconnecting' && this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
      this.attempt = 0;
      this.dial();
      return;
    }
    if (this.state !== 'open' || !this.ws) return;
    const sentAt = this.now();
    this.ping();
    if (this.probeTimer) clearTimeout(this.probeTimer);
    this.probeTimer = setTimeout(() => {
      this.probeTimer = null;
      if (this.state === 'open' && this.lastRx < sentAt) this.dead();
    }, probeMs);
  }

  /** Cố ý rớt mạng `ms` (không `bye`, relay vẫn giữ chỗ) rồi tự nối lại đúng chỗ. */
  rest(ms: number): void {
    const ws = this.ws;
    if (!ws || !this.creds || this.resting) return;
    this.ws = null;
    ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = null;
    this.clearDialTimers();
    try {
      ws.close(4001, 'rest');
    } catch {
      /* bỏ qua */
    }
    this.resting = true;
    this.attempt = 0;
    this.lostAt = this.now() + ms; // hạn tự nối lại tính từ lúc hết nghỉ
    this.setState('reconnecting');
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.resting = false;
      if (this.wanted) this.dial();
    }, ms);
  }

  /** Kết nối đang treo (không có tin vào): bỏ socket ngay (không chờ trình duyệt báo close) rồi nối lại như rớt mạng. */
  private dead() {
    const ws = this.ws;
    if (!ws) return;
    this.deadDrops++;
    this.ws = null;
    ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
    try {
      ws.close(4000, 'dead');
    } catch {
      /* bỏ qua */
    }
    this.onDrop();
  }

  private dial() {
    let ws: WebSocketLike;
    try {
      ws = new this.opts.WebSocketCtor(this.opts.url);
    } catch {
      this.onDrop();
      return;
    }
    this.ws = ws;
    this.clearDialTimers();
    this.dialTimer = setTimeout(() => {
      this.dialTimer = null;
      if (this.ws === ws && ws.readyState !== OPEN) this.dead();
    }, this.o.connectTimeoutMs);
    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.clearDialTimers();
      this.attempt = 0;
      this.lastRx = this.lastBeat = this.now();
      const c = this.creds;
      ws.send(JSON.stringify(withVersion(c ? { t: 'rejoin', code: c.code, seat: c.seat, token: c.token } : this.first!, this.ver)));
      this.setState('open');
      this.pingTimer ??= setInterval(() => this.ping(), this.o.pingMs);
      this.ping();
    };
    ws.onmessage = (ev) => {
      if (this.ws !== ws) return;
      this.lastRx = this.now();
      const msg = parseServerMsg(ev.data);
      if (!msg) return;
      if (msg.t === 'pong') {
        this.clock.addSample(msg.c, msg.s, this.now());
        this.emit({ type: 'clock', rtt: this.clock.rtt, offset: this.clock.offset });
        return;
      }
      if ((msg.t === 'created' || msg.t === 'joined') && msg.v !== this.ver) {
        // Máy chủ LAN khác bản giao thức: rời phòng ngay (không chiếm chỗ), báo "cần cập nhật".
        this.stop();
        this.emit({ type: 'msg', msg: { t: 'err', c: 'ver' } });
        return;
      }
      if (msg.t === 'created' || msg.t === 'joined') this.creds = { code: msg.code, seat: msg.seat, token: msg.token };
      if (msg.t === 'closed' || (msg.t === 'err' && (msg.c === 'nocode' || msg.c === 'full' || msg.c === 'started'))) this.creds = null;
      this.emit({ type: 'msg', msg });
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.ws = null;
      this.onDrop();
    };
    ws.onerror = () => {
      /* onclose theo sau */
    };
  }

  private ping() {
    const t = this.now();
    // Nhịp ping bị trễ quá xa (trang vừa bị đóng băng/ẩn): chưa kết luận gì, cho relay một nhịp để trả lời.
    if (t - this.lastBeat > this.o.pingMs * 2.5) this.lastRx = Math.max(this.lastRx, t - this.o.pingMs);
    this.lastBeat = t;
    if (this.state === 'open' && this.ws && t - this.lastRx > this.o.deadMs) return this.dead();
    this.send({ t: 'ping', c: t });
  }

  private onDrop() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = null;
    this.clearDialTimers();
    if (!this.wanted) return;
    if (!this.creds && this.first?.t === 'list') {
      // Đang xem sảnh: chưa có gì để giữ → thử lại, nhưng sau maxConnectTries lần hỏng liên tiếp thì dừng (không quay mãi) và báo lỗi.
      const tries = ++this.attempt;
      if (tries >= this.o.maxConnectTries) {
        this.wanted = false;
        this.setState('idle');
        this.emit({ type: 'failed', reason: 'connect' });
        return;
      }
      this.setState('reconnecting');
      const wait = Math.min(this.o.backoffMaxMs, this.o.backoffMs * 2 ** (tries - 1));
      this.retryTimer = setTimeout(() => {
        this.retryTimer = null;
        if (this.wanted) this.dial();
      }, wait);
      return;
    }
    if (!this.creds) {
      // Chưa có chỗ để giữ → báo lỗi, không thử mãi.
      this.wanted = false;
      this.setState('idle');
      this.emit({ type: 'failed', reason: 'connect' });
      return;
    }
    if (this.state !== 'reconnecting') this.lostAt = this.now();
    this.setState('reconnecting');
    if (this.now() - this.lostAt > this.o.graceMs) {
      this.wanted = false;
      this.setState('lost');
      this.emit({ type: 'failed', reason: 'grace' });
      return;
    }
    const wait = Math.min(this.o.backoffMaxMs, this.o.backoffMs * 2 ** this.attempt++);
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      if (this.wanted) this.dial();
    }, wait);
  }
}
