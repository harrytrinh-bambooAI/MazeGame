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

export class ApiError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}
export interface AccountApi {
  create(name: string, save?: object, updatedAt?: number): Promise<{ id: string; name: string; updatedAt: number }>;
  get(id: string): Promise<{ id: string; name: string; save: object | null; updatedAt: number }>;
  put(id: string, save: object, updatedAt: number): Promise<{ saved: boolean; save?: object; updatedAt: number; name?: string }>;
}

export class HttpAccountApi implements AccountApi {
  constructor(private base: string, private f: typeof fetch = (...a) => fetch(...a)) {}
  private async call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const r = await this.f(this.base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as T & { error?: string };
    if (!r.ok) throw new ApiError(r.status, j.error ?? 'error');
    return j;
  }
  create(name: string, save?: object, updatedAt?: number) {
    return this.call<{ id: string; name: string; updatedAt: number }>('POST', '/api/accounts', { name, ...(save ? { save, updatedAt } : {}) });
  }
  get(id: string) {
    return this.call<{ id: string; name: string; save: object | null; updatedAt: number }>('GET', `/api/accounts/${encodeURIComponent(id)}`);
  }
  put(id: string, save: object, updatedAt: number) {
    return this.call<{ saved: boolean; save?: object; updatedAt: number; name?: string }>('PUT', `/api/accounts/${encodeURIComponent(id)}`, { save, updatedAt });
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

export const LOCK_REMOTE_MS = 5 * 60_000;

export class SyncedAccountStore implements AccountStore {
  constructor(private local: LocalAccountStore, private api: AccountApi, private bridge: SaveBridge) {}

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

  /** Nhân vật chưa có ID: máy chủ cấp (kèm save hiện có để không mất dữ liệu); mất mạng thì cấp ID ở máy. */
  async ensure(charId: string, name: string) {
    const have = await this.local.idOf(charId);
    if (have) return have;
    try {
      const snap = await this.bridge.exportSave(charId).catch(() => null);
      const r = await this.api.create(name, snap?.save, snap?.updatedAt);
      await this.local.adopt(charId, r.id);
      return r.id;
    } catch {
      return this.local.ensure(charId, name);
    }
  }

  /** Gửi save lên máy chủ (bỏ qua khi offline). Máy chủ có bản mới hơn thì giữ nguyên bản máy này, không ghi đè nhân vật đang chơi. */
  async push(charId: string): Promise<boolean> {
    const id = await this.local.idOf(charId);
    const snap = id ? await this.bridge.exportSave(charId).catch(() => null) : null;
    if (!id || !snap) return false;
    try {
      return (await this.api.put(id, snap.save, snap.updatedAt)).saved;
    } catch {
      return false;
    }
  }

  async login(raw: string): Promise<LoginResult> {
    const id = normalizeId(raw);
    if ((await this.local.lockLeftMs()) > 0) return this.local.login(id);
    const here = await this.local.charOf(id);
    if (here) return this.local.login(id);
    try {
      const r = await this.api.get(id);
      const charId = r.save ? await this.bridge.importSave(r.save) : null;
      if (charId) {
        await this.local.adopt(charId, id, true);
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
