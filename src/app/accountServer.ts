// Nối máy chủ tài khoản (relay Fly, Docs/platform/ACCOUNT-API.md v1.00, K-60 của Justin) vào `AccountStore`.
// Máy chủ: đăng ký tên → ID, tải/lưu save theo ID. Không có relay hoặc mất mạng → bản cục bộ vẫn chạy (offline).
import { LocalAccountStore, normalizeId, type AccountStore, type LoginResult } from './accountId';

/** URL gốc của API từ VITE_RELAY_URL (wss → https, bỏ đuôi /lan); null nếu vắng/sai. */
export function accountApiBase(relayUrl?: string): string | null {
  if (!relayUrl) return null;
  try {
    const u = new URL(relayUrl);
    if (u.protocol !== 'wss:' && u.protocol !== 'ws:') return null;
    return `${u.protocol === 'wss:' ? 'https' : 'http'}://${u.host}`;
  } catch {
    return null;
  }
}

/** Host công khai (tên miền thật): không phải localhost, IP (v4/v6) hay .local → API chạy cùng domain (Vercel, ACC-06). */
export function isPublicHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (!h || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local')) return false;
  if (/\.(ngrok(-free)?\.(app|dev|io)|trycloudflare\.com|loca\.lt)$/.test(h)) return false; // tunnel dev: không có /api cùng domain
  if (h.includes(':') || /^\d{1,3}(\.\d{1,3}){3}$/.test(h)) return false;
  return h.includes('.');
}

/** Máy chủ tài khoản thật (Vercel + Redis): trang LAN (IP nội bộ) đăng nhập ID vào đây để dùng chung save với link Vercel (ACC-08). */
export const CLOUD_ACCOUNT_BASE = 'https://me-cung-anh-sang.vercel.app';

/** IP nội bộ trong nhà: 10.x, 172.16–31.x, 192.168.x, 100.64–127.x (Tailscale/CGNAT). */
export function isPrivateLanIp(hostname: string): boolean {
  const m = /^(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(hostname);
  if (!m) return false;
  const a = +m[1], b = +m[2];
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

/**
 * URL gốc API tài khoản (ACC-06): `VITE_ACCOUNT_BASE` nếu đặt; không thì trang https trên host công khai → cùng domain (`location.origin`);
 * còn lại (dev / LAN) → suy từ `VITE_RELAY_URL` như cũ.
 */
export function resolveAccountBase(env: { account?: string; relay?: string }, loc?: { protocol: string; hostname: string; origin: string }): string | null {
  const a = env.account?.trim().replace(/\/+$/, '');
  if (a) return a;
  if (loc && loc.protocol === 'https:' && isPublicHost(loc.hostname)) return loc.origin;
  if (loc && isPrivateLanIp(loc.hostname)) return CLOUD_ACCOUNT_BASE; // chơi LAN, tài khoản trên Vercel (ACC-08)
  return accountApiBase(env.relay);
}

export class ApiError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}
export interface AccountApi {
  create(name: string, save?: object, updatedAt?: number): Promise<{ id: string; name: string; updatedAt: number; token?: string; serverNow?: number }>;
  get(id: string): Promise<{ id: string; name: string; save: object | null; updatedAt: number; token?: string; serverNow?: number }>;
  put(id: string, save: object, updatedAt: number, token?: string): Promise<{ saved: boolean; save?: object; updatedAt: number; name?: string; serverNow?: number }>;
}

export class HttpAccountApi implements AccountApi {
  constructor(private base: string, private f: typeof fetch = (...a) => fetch(...a)) {}
  private async call<T>(method: string, path: string, body?: unknown, token?: string): Promise<T> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`; // token thiết bị (hợp đồng v1.01, K-66); không bao giờ ghi log
    const r = await this.f(this.base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(8000) });
    const j = (await r.json().catch(() => ({}))) as T & { error?: string };
    if (!r.ok) throw new ApiError(r.status, j.error ?? 'error');
    return j;
  }
  create(name: string, save?: object, updatedAt?: number) {
    return this.call<{ id: string; name: string; updatedAt: number; token?: string }>('POST', '/api/accounts', { name, ...(save ? { save, updatedAt } : {}) });
  }
  get(id: string) {
    return this.call<{ id: string; name: string; save: object | null; updatedAt: number; token?: string }>('GET', `/api/accounts/${encodeURIComponent(id)}`);
  }
  put(id: string, save: object, updatedAt: number, token?: string) {
    return this.call<{ saved: boolean; save?: object; updatedAt: number; name?: string }>('PUT', `/api/accounts/${encodeURIComponent(id)}`, { save, updatedAt }, token);
  }
}

/** Cầu nối save nhân vật ↔ máy chủ (App cấp, dùng exportCharacter / importCharacter của service). */
export interface SaveBridge {
  exportSave(charId: string): Promise<{ save: object; updatedAt: number } | null>;
  /** Nhập save tải về thành nhân vật mới trên máy này; trả id nhân vật. */
  importSave(save: object): Promise<string | null>;
  /** Gọi sau khi đã gắn ID cho nhân vật vừa nhập (làm mới danh sách; không cấp ID thừa). */
  refresh?(): Promise<void>;
}

/** Kết quả một lần đồng bộ: kéo về / đẩy lên / bằng nhau / bỏ qua (đang trong ván) / offline. */
export type SyncResult = 'pulled' | 'pushed' | 'same' | 'skipped' | 'offline';

export const LOCK_REMOTE_MS = 5 * 60_000;

/** Kho nhỏ (localStorage): token thiết bị theo ID và mốc đồng bộ lần trước theo nhân vật. */
export interface Kv {
  get(k: string): string | null;
  set(k: string, v: string): void;
}
const TOKEN_KEY = 'mca.acc.token';
const BASE_KEY = 'mca.acc.base';
/** Mốc lần đồng bộ trước: l = updatedAt máy này, s = updatedAt máy chủ, cùng một thời điểm (dùng bù lệch giờ, ACC-04 C-2). */
type Base = { l: number; s: number };

/** Tiến độ nhân vật trong save (cấp, EXP, số cờ nhiệm vụ đã xong `story:*`; cờ này không bị xoá nên chỉ tăng) để so hai bản lệch nhau; save không có `character` → 0 (rơi về so updatedAt). */
function progressOf(save: unknown): number[] {
  const c = (save as { character?: { level?: unknown; exp?: unknown; flags?: unknown } } | null)?.character;
  const n = (v: unknown) => (typeof v === 'number' ? v : 0);
  return [n(c?.level), n(c?.exp), c?.flags && typeof c.flags === 'object' ? Object.keys(c.flags).filter((f) => f.startsWith('story:')).length : 0];
}
/** >0: a cao hơn b; <0: thấp hơn; 0: bằng nhau (so lần lượt cấp → EXP → cờ). */
function cmpProgress(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! - b[i]!;
  return 0;
}

export class SyncedAccountStore implements AccountStore {
  private dead = new Set<string>(); // ID máy chủ báo 404/401 trong phiên này: không thử lặp (tránh khoá IP cả nhà)
  constructor(private local: LocalAccountStore, private api: AccountApi, private bridge: SaveBridge, private kv: Kv = { get: () => null, set: () => {} }) {}

  private readMap<T>(key: string): Record<string, T> {
    try {
      return JSON.parse(this.kv.get(key) ?? '{}') as Record<string, T>;
    } catch {
      return {};
    }
  }
  private writeMap<T>(key: string, k: string, v: T) {
    const m = this.readMap<T>(key);
    m[k] = v;
    this.kv.set(key, JSON.stringify(m));
  }
  private token(id: string): string | undefined {
    return this.readMap<string>(TOKEN_KEY)[id];
  }
  /** Mỗi GET máy chủ cấp token mới (giữ tối đa 5/ID): chỉ giữ token đầu tiên, token mới chỉ thay khi PUT bị 404 (`force`). */
  private saveToken(id: string, t?: string, force = false) {
    if (t && (force || !this.token(id))) this.writeMap(TOKEN_KEY, id, t);
  }
  private coolUntil = 0; // 429: nghỉ 60 giây, không dồn yêu cầu
  private hot() {
    return Date.now() < this.coolUntil;
  }
  private fail(id: string | null, e: unknown) {
    if (!(e instanceof ApiError)) return;
    if (e.status === 429) this.coolUntil = Date.now() + 60_000;
    else if (id && (e.status === 404 || e.status === 401)) this.dead.add(id);
  }
  private base(charId: string): Base | undefined {
    return this.readMap<Base>(BASE_KEY)[charId];
  }
  private setBase(charId: string, l: number, s: number) {
    this.writeMap<Base>(BASE_KEY, charId, { l, s });
  }

  idOf(charId: string) {
    return this.local.idOf(charId);
  }
  wasShown(charId: string) {
    return this.local.wasShown(charId);
  }
  markShown(charId: string) {
    return this.local.markShown(charId);
  }
  clear(charId: string) {
    return this.local.clear(charId);
  }

  /** Nhân vật chưa có ID: máy chủ cấp (kèm save hiện có). Mất mạng → null (KHÔNG tạo ID giả); có mạng lại thì gọi lại. */
  async ensure(charId: string, name: string) {
    const have = await this.local.idOf(charId);
    if (have) return have;
    if (this.hot()) return null;
    try {
      const snap = await this.bridge.exportSave(charId).catch(() => null);
      const r = await this.api.create(name, snap?.save, snap?.updatedAt);
      await this.local.adopt(charId, r.id);
      this.saveToken(r.id, r.token);
      if (snap) this.setBase(charId, snap.updatedAt, r.updatedAt ?? snap.updatedAt);
      return r.id;
    } catch (e) {
      this.fail(null, e); // 503 full / mất mạng / 429: không có ID giả, thử lại sau
      return null;
    }
  }

  /** Gửi save lên máy chủ (không kéo về; bỏ qua khi offline). Trả true khi máy chủ nhận bản mới. */
  async push(charId: string): Promise<boolean> {
    return (await this.sync(charId, () => true, false)) === 'pushed';
  }

  /**
   * Đồng bộ hai chiều. So theo MỐC lần trước (không so giờ máy bé với giờ máy chủ):
   * chỉ máy chủ đổi → kéo về; chỉ máy này đổi → PUT với updatedAt = mốc máy chủ + phần đã chơi thêm (bù lệch giờ);
   * cả hai đổi → bản có TIẾN ĐỘ cao hơn (cấp → EXP → cờ nhiệm vụ) thắng, không xét mới sửa hơn (máy đang mở game không đè bản cao hơn);
   * tiến độ bằng nhau → bản có updatedAt (đã bù) lớn hơn thắng. Cùng nhân vật mà hai bên đổi khác nhau (đồ, vàng) → giữ nguyên bản tiến độ cao hơn.
   * Chưa có mốc → so thẳng như hợp đồng.
   * `canApply` false (đang trong ván…) thì không ghi đè gì. Offline/lỗi → 'offline', không ném lỗi.
   */
  async sync(charId: string, canApply: () => boolean = () => true, pull = true): Promise<SyncResult> {
    if (!canApply()) return 'skipped';
    if (this.hot()) return 'offline';
    let id: string | null = null;
    try {
      id = await this.local.idOf(charId);
      const snap = id ? await this.bridge.exportSave(charId) : null;
      if (!id || !snap || this.dead.has(id)) return 'offline';
      const r = await this.api.get(id);
      this.saveToken(id, r.token);
      const b = this.base(charId);
      const localChanged = !b || snap.updatedAt !== b.l;
      const serverChanged = !b || r.updatedAt !== b.s;
      const skew = r.serverNow ? r.serverNow - Date.now() : 0; // lệch đồng hồ máy này so với máy chủ
      const localAt = b ? b.s + (snap.updatedAt - b.l) : snap.updatedAt + skew; // updatedAt máy này quy về đồng hồ máy chủ
      const wins = (x: { save?: unknown; updatedAt: number }) => {
        const prog = x.save && localChanged && serverChanged ? cmpProgress(progressOf(x.save), progressOf(snap.save)) : 0;
        return !!x.save && serverChanged && (!localChanged || prog > 0 || (prog === 0 && x.updatedAt > localAt));
      };
      const pullFrom = async (x: { save?: unknown; updatedAt: number }): Promise<SyncResult> => {
        if (!pull) return 'same';
        if (!canApply()) return 'skipped'; // người chơi vào ván trong lúc chờ mạng
        if (!(await this.bridge.importSave(x.save as object))) return 'offline';
        await this.bridge.refresh?.();
        const after = await this.bridge.exportSave(charId).catch(() => null);
        this.setBase(charId, after?.updatedAt ?? snap.updatedAt, x.updatedAt);
        return 'pulled';
      };
      if (wins(r)) return pullFrom(r);
      if (localChanged || !r.save) {
        const sendAt = Math.max(localAt, r.updatedAt + 1);
        let w;
        try {
          w = await this.api.put(id, snap.save, sendAt, this.token(id));
        } catch (e) {
          if (!(e instanceof ApiError) || e.status !== 404) throw e;
          const again = await this.api.get(id); // token bị thu hồi (hoặc mất): lấy token mới rồi PUT lại ĐÚNG MỘT lần
          this.saveToken(id, again.token, true);
          if (wins(again)) return pullFrom(again); // máy khác vừa đẩy bản cao hơn trong lúc chờ: kéo về, không PUT
          w = await this.api.put(id, snap.save, Math.max(localAt, again.updatedAt + 1), this.token(id));
        }
        if (w.saved) {
          this.setBase(charId, snap.updatedAt, w.updatedAt ?? sendAt);
          return 'pushed';
        }
        return 'same';
      }
      this.setBase(charId, snap.updatedAt, r.updatedAt);
      return 'same';
    } catch (e) {
      this.fail(id, e);
      return 'offline';
    }
  }

  async login(raw: string): Promise<LoginResult> {
    const id = normalizeId(raw);
    if ((await this.local.lockLeftMs()) > 0) return this.local.login(id);
    const here = await this.local.charOf(id);
    if (here) {
      let late = false; // hết 3 giây thì sync chạy nền không được nhập đè nhân vật bé đã mở (C-3); lần syncAccounts sau xử lý
      await Promise.race([this.sync(here, () => !late), new Promise((ok) => setTimeout(ok, 3000))]);
      late = true;
      return this.local.login(id);
    }
    try {
      const r = await this.api.get(id);
      const charId = r.save ? await this.bridge.importSave(r.save) : null;
      if (charId) {
        await this.local.adopt(charId, id, true);
        this.saveToken(id, r.token);
        const after = await this.bridge.exportSave(charId).catch(() => null);
        if (after) this.setBase(charId, after.updatedAt, r.updatedAt);
        await this.bridge.refresh?.();
        return { ok: true, charId };
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 429) return { ok: false, lockLeftMs: LOCK_REMOTE_MS, triesLeft: 0 };
      // 404 hoặc mất mạng: tính một lần sai ở máy (báo trung tính, sai nhiều bị chặn tạm)
    }
    return this.local.login(id);
  }
}
