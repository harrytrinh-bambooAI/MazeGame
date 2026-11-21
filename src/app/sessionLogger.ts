// Nhật ký phiên chơi của ứng dụng: gom SessionLog + vòng đệm bộ nhớ + IndexedDB (+ POST lên dev-server).
// Mặc định: BẬT ở dev (lấy mẫu đầy đủ), TẮT ở PROD (bật bằng Cài đặt → "Ghi nhật ký chơi", lấy mẫu thưa) — máy của bé không bị nặng thêm.
import { LogRing, SessionLog, type LogProfile } from '@/core/sessionLog';
import { DevPostTransport, IdbLogStore } from './logSinks';
import { APP_VERSION } from './version';

export interface LogRuntime {
  log: SessionLog;
  ring: LogRing;
  idb: IdbLogStore | null;
  dev: boolean;
  /** Toàn bộ nhật ký còn giữ (IndexedDB nếu có, không thì bộ nhớ). */
  exportText(): Promise<string>;
  clear(): Promise<void>;
  stats(): Promise<{ bytes: number; sessions: number }>;
  /** Bật/tắt theo cài đặt (dev luôn bật). */
  apply(settingOn: boolean): void;
}

export function createLogRuntime(opts: { dev: boolean; mode?: 'dev' | 'prod' | 'test'; remote?: boolean }): LogRuntime {
  const log = new SessionLog();
  const profile: LogProfile = opts.dev ? 'full' : 'low';
  log.profile = profile;
  const ring = new LogRing(20 * 1024 * 1024, 8);
  log.addTransport(ring);
  let idb: IdbLogStore | null = null;
  try {
    if (typeof indexedDB !== 'undefined') {
      idb = new IdbLogStore(indexedDB);
      log.addTransport(idb);
    }
  } catch {
    idb = null;
  }
  if (opts.remote && typeof fetch !== 'undefined') log.addTransport(new DevPostTransport());
  const rt: LogRuntime = {
    log,
    ring,
    idb,
    dev: opts.dev,
    async exportText() {
      try {
        const t = idb ? await idb.exportText() : '';
        if (t) return t;
      } catch {
        /* dùng bản trong bộ nhớ */
      }
      return ring.toNdjson();
    },
    async clear() {
      ring.clear();
      try {
        await idb?.clear();
      } catch {
        /* bỏ qua */
      }
    },
    async stats() {
      try {
        if (idb) return await idb.stats();
      } catch {
        /* dùng bộ nhớ */
      }
      return { bytes: ring.bytes, sessions: ring.names().length };
    },
    apply(on) {
      log.enabled = opts.dev || on;
      if (!log.enabled && log.session) log.end('disabled');
    },
  };
  return rt;
}

export const LOG_APP_ID = 'me-cung-anh-sang';
export const LOG_APP_VERSION = APP_VERSION;

/** Thông tin thiết bị cho dòng đầu (không có dữ liệu cá nhân). */
export function deviceInfo(): Record<string, unknown> {
  try {
    const n = globalThis.navigator;
    const q = new URLSearchParams(globalThis.location?.search ?? '');
    return {
      ua: (n?.userAgent ?? '').slice(0, 160),
      touch: (n?.maxTouchPoints ?? 0) > 0,
      vw: globalThis.innerWidth,
      vh: globalThis.innerHeight,
      dpr: globalThis.devicePixelRatio,
      res: q.get('res') ?? undefined,
      online: n?.onLine,
    };
  } catch {
    return {};
  }
}
