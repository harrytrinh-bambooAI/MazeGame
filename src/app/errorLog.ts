// Nhật ký lỗi cục bộ (E17): vòng đệm 50 mục trong localStorage, KHÔNG gửi đi đâu. Không lưu tên người chơi (chỉ id nhân vật).
export interface ErrorEntry {
  t: string;
  msg: string;
  stack: string;
  ver: string;
  screen: string;
  charId: string | null;
  kind: 'error' | 'promise' | 'phaser' | 'manual';
}

export const ERROR_LOG_KEY = 'mca.errorlog.v1';
export const ERROR_LOG_MAX = 50;
const MSG_MAX = 300;
const STACK_MAX = 1200;

type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s);

export class ErrorLog {
  private mem: ErrorEntry[] = [];
  /** Nghe lỗi mới (nhật ký phiên chơi đọc từ đây — không nhân đôi bộ bắt lỗi). */
  onAdd: ((e: ErrorEntry) => void) | null = null;
  constructor(
    private readonly version: string,
    private readonly kv: () => KV | null = () => {
      try {
        return globalThis.localStorage ?? null;
      } catch {
        return null;
      }
    },
    private readonly ctx: () => { screen: string; charId: string | null } = () => ({ screen: '?', charId: null }),
    private readonly now: () => Date = () => new Date(),
  ) {}

  list(): ErrorEntry[] {
    try {
      const raw = this.kv()?.getItem(ERROR_LOG_KEY);
      if (raw) {
        const a: unknown = JSON.parse(raw);
        if (Array.isArray(a)) return a as ErrorEntry[];
      }
    } catch {
      /* hỏng hoặc bị chặn: dùng bản trong bộ nhớ */
    }
    return this.mem;
  }

  add(err: unknown, kind: ErrorEntry['kind'] = 'error'): ErrorEntry {
    const e = err as { message?: unknown; stack?: unknown } | null | undefined;
    let msg: string;
    try {
      msg = typeof err === 'string' ? err : typeof e?.message === 'string' ? e.message : (JSON.stringify(err) ?? String(err));
    } catch {
      msg = String(err);
    }
    let ctx = { screen: '?', charId: null as string | null };
    try {
      ctx = this.ctx();
    } catch {
      /* bỏ qua */
    }
    const entry: ErrorEntry = {
      t: this.now().toISOString(),
      msg: cut(msg, MSG_MAX),
      stack: typeof e?.stack === 'string' ? cut(e.stack, STACK_MAX) : '',
      ver: this.version,
      screen: ctx.screen,
      charId: ctx.charId,
      kind,
    };
    const next = [...this.list(), entry].slice(-ERROR_LOG_MAX);
    this.mem = next;
    try {
      this.kv()?.setItem(ERROR_LOG_KEY, JSON.stringify(next));
    } catch {
      /* đầy / bị chặn: giữ trong bộ nhớ */
    }
    try {
      this.onAdd?.(entry);
    } catch {
      /* bỏ qua */
    }
    return entry;
  }

  clear() {
    this.mem = [];
    try {
      this.kv()?.removeItem(ERROR_LOG_KEY);
    } catch {
      /* bỏ qua */
    }
  }

  toJson(): string {
    return JSON.stringify({ app: 'me-cung-anh-sang', ver: this.version, exportedAt: this.now().toISOString(), errors: this.list() }, null, 1);
  }
}

/** Bắt lỗi toàn cục; `onFatal` gọi (đã giới hạn tần suất) để báo bé một cách nhẹ nhàng. */
export function installErrorCapture(log: ErrorLog, onFatal: () => void, target: Pick<Window, 'addEventListener'> = window): void {
  let last = 0;
  const handle = (err: unknown, kind: ErrorEntry['kind']) => {
    log.add(err, kind);
    const n = Date.now();
    if (n - last > 60_000) {
      last = n;
      try {
        onFatal();
      } catch {
        /* bỏ qua */
      }
    }
  };
  target.addEventListener('error', (ev) => {
    const e = ev as ErrorEvent;
    if (!e.error && !e.message) return; // lỗi tải tài nguyên (img/script) không có nội dung
    if (!e.error && /ResizeObserver loop/.test(e.message)) return; // trình duyệt báo đo lại ở khung sau (xoay máy), không hỏng gì
    handle(e.error ?? e.message, 'error');
  });
  target.addEventListener('unhandledrejection', (ev) => handle((ev as PromiseRejectionEvent).reason, 'promise'));
}
