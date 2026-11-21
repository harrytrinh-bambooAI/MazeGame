// Nhật ký phiên chơi (NDJSON, mỗi dòng một JSON). Lõi thuần: không biết sim/Phaser/trình duyệt.
// Định dạng + danh mục sự kiện: Docs/engineering/LOGGING.md. Người ghi (sim/worldLogger.ts, app/*) chỉ cần `LogSink`.
export const LOG_VERSION = 1;

/** Cái mà người ghi cần: `k` = loại sự kiện (xem Docs/engineering/LOGGING.md), `data` = trường phụ, `simT` = giờ mô phỏng (ms). */
export interface LogSink {
  event(k: string, data?: Record<string, unknown>, simT?: number): void;
}

/** Mức lấy mẫu: full = dev (hero 8 Hz, quái gần 4 Hz), low = bản PROD (nhẹ cho máy yếu). */
export type LogProfile = 'full' | 'low';

export interface LogHeader {
  app: string;
  ver: string;
  mode: 'dev' | 'prod' | 'test';
  profile: LogProfile;
  seed?: string;
  char?: { id: string; name?: string; classId?: string; level?: number };
  level?: { id: string; regionId?: string };
  device?: Record<string, unknown>;
  [k: string]: unknown;
}

/** Nơi nhận các dòng đã tuần tự hóa (một lô mỗi lần). */
export interface LogTransport {
  append(session: string, lines: string[]): void | Promise<void>;
}

const fin = (_k: string, v: unknown) => (typeof v === 'number' && !Number.isFinite(v) ? String(v) : v);

/** JSON an toàn: NaN/Infinity thành chuỗi "NaN"/"Infinity" (để dòng WARN còn đọc được). */
export function lineOf(obj: unknown): string {
  try {
    return JSON.stringify(obj, fin);
  } catch {
    return JSON.stringify({ k: 'log.bad', note: 'không tuần tự hóa được' });
  }
}

export const slug = (s: string) =>
  s
    .replace(/\u0110/g, 'D')
    .replace(/\u0111/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'x';

export interface SessionLogOptions {
  now?: () => number;
  /** Số dòng tối đa chờ trước khi đẩy lô (mặc định 200). */
  batch?: number;
  /** Tự đẩy lô sau ms này (đặt 0 để chỉ đẩy tay — dùng trong test). */
  flushMs?: number;
  /** Trần số dòng của một phiên (chống ghi mãi: mặc định 400 000). */
  maxLines?: number;
}

export class SessionLog implements LogSink {
  enabled = false;
  profile: LogProfile = 'full';
  /** Tên phiên hiện tại (tên file ở dev), null = chưa bắt đầu. */
  session: string | null = null;
  /** Mọi dòng của phiên (chỉ khi `keepAll`, dùng cho test/phân tích). */
  readonly kept: string[] = [];
  keepAll = false;
  /** Giờ mô phỏng gần nhất báo qua `setSimTime`. */
  private simNow: number | undefined;
  private seq = 0;
  private t0 = 0;
  private lines = 0;
  private dropped = 0;
  private buf: string[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly transports: LogTransport[] = [];
  private readonly now: () => number;
  private readonly batch: number;
  private readonly flushMs: number;
  private readonly maxLines: number;

  constructor(opts: SessionLogOptions = {}) {
    this.now = opts.now ?? Date.now;
    this.batch = opts.batch ?? 200;
    this.flushMs = opts.flushMs ?? 1000;
    this.maxLines = opts.maxLines ?? 400_000;
  }

  addTransport(t: LogTransport) {
    this.transports.push(t);
  }

  get active(): boolean {
    return this.enabled && this.session !== null;
  }

  /** Bắt đầu phiên mới (đóng phiên cũ). Trả tên phiên. */
  begin(header: LogHeader, name?: string): string {
    if (this.session) this.end('switch');
    const at = new Date(this.now());
    const stamp = at.toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');
    this.session = name ?? `session-${stamp}-${slug(header.char?.name ?? header.char?.id ?? 'anon')}-${slug(header.level?.id ?? 'menu')}.ndjson`;
    this.seq = 0;
    this.lines = 0;
    this.dropped = 0;
    this.simNow = undefined;
    this.t0 = this.now();
    this.kept.length = 0;
    this.put({ n: this.seq++, w: 0, k: 'hdr', logVersion: LOG_VERSION, startedAt: at.toISOString(), ...header });
    return this.session;
  }

  end(reason: string, extra?: Record<string, unknown>) {
    if (!this.session) return;
    if (this.dropped) this.event('log.dropped', { lines: this.dropped });
    this.event('log.end', { reason, lines: this.lines, ...extra });
    this.flush();
    this.session = null;
  }

  setSimTime(t: number | undefined) {
    this.simNow = t;
  }

  event(k: string, data?: Record<string, unknown>, simT?: number) {
    if (!this.active) return;
    if (this.lines >= this.maxLines && !k.startsWith('log.')) {
      this.dropped++;
      return;
    }
    const t = simT ?? this.simNow;
    this.put({ n: this.seq++, w: Math.round(this.now() - this.t0), ...(t === undefined ? {} : { t: Math.round(t) }), k, ...data });
  }

  private put(o: Record<string, unknown>) {
    const s = lineOf(o);
    this.lines++;
    if (this.keepAll) this.kept.push(s);
    this.buf.push(s);
    if (this.buf.length >= this.batch) this.flush();
    else if (!this.timer && this.flushMs > 0) this.timer = setTimeout(() => this.flush(), this.flushMs);
  }

  flush() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (!this.buf.length || !this.session) return;
    const lines = this.buf;
    this.buf = [];
    for (const t of this.transports) {
      try {
        const r = t.append(this.session, lines);
        if (r && typeof (r as Promise<void>).catch === 'function') (r as Promise<void>).catch(() => {});
      } catch {
        /* nhật ký không bao giờ được làm hỏng trò chơi */
      }
    }
  }
}

// ---------------------------------------------------------------- vòng đệm có trần dung lượng

export interface RingSession {
  name: string;
  lines: string[];
  bytes: number;
}

/**
 * Vòng đệm trong bộ nhớ: giữ tối đa `maxBytes` và `maxSessions` phiên gần nhất. Quá trần thì bỏ phiên cũ nhất;
 * nếu chỉ còn phiên hiện tại mà vẫn quá thì bỏ các dòng cũ của nó (giữ dòng `hdr` đầu tiên).
 */
export class LogRing implements LogTransport {
  private sessions: RingSession[] = [];
  bytes = 0;
  constructor(
    readonly maxBytes = 20 * 1024 * 1024,
    readonly maxSessions = 8,
  ) {}

  append(session: string, lines: string[]) {
    let s = this.sessions.find((x) => x.name === session);
    if (!s) {
      s = { name: session, lines: [], bytes: 0 };
      this.sessions.push(s);
    }
    for (const l of lines) {
      const b = l.length + 1;
      s.lines.push(l);
      s.bytes += b;
      this.bytes += b;
    }
    this.trim();
  }

  private trim() {
    while (this.sessions.length > this.maxSessions || (this.bytes > this.maxBytes && this.sessions.length > 1)) {
      const old = this.sessions.shift()!;
      this.bytes -= old.bytes;
    }
    const cur = this.sessions[this.sessions.length - 1];
    if (cur && this.bytes > this.maxBytes) {
      // Bỏ ~25% dòng cũ (trừ hdr) một lượt để không phải cắt từng dòng.
      const drop = Math.max(1, Math.floor(cur.lines.length * 0.25));
      const removed = cur.lines.splice(1, drop);
      const b = removed.reduce((a, l) => a + l.length + 1, 0);
      cur.bytes -= b;
      this.bytes -= b;
      cur.lines.splice(1, 0, lineOf({ k: 'log.trimmed', lines: removed.length }));
      cur.bytes += cur.lines[1]!.length + 1;
      this.bytes += cur.lines[1]!.length + 1;
    }
  }

  names(): string[] {
    return this.sessions.map((s) => s.name);
  }

  /** Toàn bộ NDJSON (các phiên nối nhau, mỗi phiên mở đầu bằng dòng hdr). */
  toNdjson(): string {
    return this.sessions.map((s) => s.lines.join('\n')).join('\n') + (this.sessions.length ? '\n' : '');
  }

  clear() {
    this.sessions = [];
    this.bytes = 0;
  }
}
