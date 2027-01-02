// Nối máy chủ tài khoản (relay Fly, Docs/platform/ACCOUNT-API.md v1.00, K-60 của Justin) vào `AccountStore`.
// Máy chủ: đăng ký tên → ID, tải/lưu save theo ID. Không có relay hoặc mất mạng → bản cục bộ vẫn chạy (offline).
import { errorLog } from './errors';
import { SAVE_VERSION } from '@/domain/records';
import type { GameService, RestoreMark } from '@/services/GameService';
import { LocalChangedError } from '@/services/local/LocalGameService';
import { MAX_FAILS } from './accountPin';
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
  /** `login`: đăng nhập thật (máy chủ cấp token mới, THU HỒI token cũ). Có `token` mà đã bị thay → ApiError 409 session_replaced. */
  /** `rev`: chỉ hỏi số phiên bản (updatedAt); máy chủ biết câu hỏi này trả về KHÔNG có `save`, máy chủ cũ bỏ qua và trả đủ. */
  get(id: string, o?: { token?: string; login?: boolean; rev?: boolean }): Promise<{ id: string; name?: string; save?: object | null; updatedAt: number; token?: string; serverNow?: number }>;
  put(id: string, save: object, updatedAt: number, token?: string): Promise<{ saved: boolean; save?: object; updatedAt: number; name?: string; serverNow?: number }>;
}

/** Gói từ cỡ này mới nén (PD-849); nhỏ hơn thì gửi y như cũ. */
const GZIP_FROM = 64 * 1024;
const GZIP_CHUNK = 64 * 1024;

/** Nén gzip, cắt khúc và nhường luồng giữa các khúc để ván đang chơi không khựng. Máy không có CompressionStream (iOS < 16.4) hoặc lỗi → null: gửi thường. */
async function gzip(text: string): Promise<ArrayBuffer | null> {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const stream = new CompressionStream('gzip');
    const out = new Response(stream.readable).arrayBuffer();
    out.catch(() => {}); // lỗi đã bắt ở lệnh ghi bên dưới
    const data = new TextEncoder().encode(text);
    const w = stream.writable.getWriter();
    for (let i = 0; i < data.length; i += GZIP_CHUNK) {
      if (i) await new Promise((ok) => setTimeout(ok));
      await w.write(data.subarray(i, i + GZIP_CHUNK));
    }
    await w.close();
    return await out;
  } catch {
    return null;
  }
}

export class HttpAccountApi implements AccountApi {
  constructor(private base: string, private f: typeof fetch = (...a) => fetch(...a)) {}
  private async call<T>(method: string, path: string, body?: unknown, token?: string): Promise<T> {
    const auth: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}; // token thiết bị (hợp đồng v1.01, K-66); không bao giờ ghi log
    const send = (type: string, data?: BodyInit) => this.f(this.base + path, { method, headers: { 'Content-Type': type, ...auth }, body: data, signal: AbortSignal.timeout(8000) });
    const text = body === undefined ? undefined : JSON.stringify(body);
    const zipped = text && text.length >= GZIP_FROM ? await gzip(text) : null;
    // octet-stream: Vercel đưa nguyên Buffer cho hàm; không thêm header nào nên không đổi preflight CORS.
    let r = zipped ? await send('application/octet-stream', zipped) : await send('application/json', text);
    // Máy chủ chưa biết giải nén (400, hoặc 413 do chuỗi rác phình to): gửi lại dạng thường đúng một lần.
    if (zipped && (r.status === 400 || r.status === 413)) r = await send('application/json', text);
    const j = (await r.json().catch(() => ({}))) as T & { error?: string };
    if (!r.ok) throw new ApiError(r.status, j.error ?? 'error');
    return j;
  }
  create(name: string, save?: object, updatedAt?: number) {
    return this.call<{ id: string; name: string; updatedAt: number; token?: string }>('POST', '/api/accounts', { name, ...(save ? { save, updatedAt } : {}) });
  }
  get(id: string, o?: { token?: string; login?: boolean; rev?: boolean }) {
    return this.call<{ id: string; name?: string; save?: object | null; updatedAt: number; token?: string; serverNow?: number }>('GET', `/api/accounts/${encodeURIComponent(id)}${o?.login ? `?login=1&sv=${SAVE_VERSION}` : o?.rev ? '?rev=1' : ''}`, undefined, o?.token);
  }
  put(id: string, save: object, updatedAt: number, token?: string) {
    return this.call<{ saved: boolean; save?: object; updatedAt: number; name?: string }>('PUT', `/api/accounts/${encodeURIComponent(id)}`, { save, updatedAt }, token);
  }
}

/** Cầu nối save nhân vật ↔ máy chủ (App cấp, dùng exportCharacter / importCharacter của service). */
export interface SaveBridge {
  /** `restored`: bản này do app tự khôi phục từ sao lưu (hoặc đang hỏng), chưa đối chiếu với máy chủ. */
  exportSave(charId: string): Promise<{ save: object; updatedAt: number; restored?: RestoreMark } | null>;
  /** Nhân vật còn dữ liệu trên máy (vắng hàm = luôn còn). */
  exists?(charId: string): Promise<boolean>;
  /** Đang thử nghề (Phòng Thử): không hỏi máy chủ, không đẩy, không kéo. */
  trial?(): boolean;
  /** Đã đối chiếu xong với máy chủ: xoá dấu tự khôi phục. */
  restoreDone?(charId: string): Promise<void>;
  /** Nhập save tải về thành nhân vật mới trên máy này; trả id nhân vật. */
  /** `unchangedFrom`: chỉ ghi khi nhân vật trên máy còn đúng bản này; đã đổi thì không ghi, trả `null`. */
  importSave(save: object, unchangedFrom?: object): Promise<string | null>;
  /** Gọi sau khi đã gắn ID cho nhân vật vừa nhập (làm mới danh sách; không cấp ID thừa). */
  refresh?(): Promise<void>;
  /** Dữ liệu trên máy do bản mới hơn ghi: không gửi, không nhận bản lưu, không cấp ID. */
  frozen?(): boolean;
}

/** Cầu nối thật của App (và của test): đọc / ghi nhân vật qua service. */
export function serviceBridge(service: () => GameService): SaveBridge {
  return {
    exportSave: async (charId) => {
      // Đọc dấu TRƯỚC dữ liệu (PD-798): đồng bộ khác xoá dấu xen giữa thì thà thừa dấu còn hơn gửi bản cũ không dấu.
      const restored = await service().autoRestored(charId);
      const save = JSON.parse(await service().exportCharacter(charId)) as object;
      const c = (await service().listCharacters()).find((x) => x.id === charId);
      return { save, updatedAt: c?.updatedAt ?? Date.now(), restored };
    },
    exists: async (charId) => (await service().listCharacters()).some((c) => c.id === charId),
    restoreDone: (charId) => service().clearAutoRestored(charId),
    importSave: async (save, unchangedFrom) => {
      try {
        return (await service().importCharacter(JSON.stringify(save), { unchangedFrom })).id;
      } catch (e) {
        if (e instanceof LocalChangedError) return null;
        throw e;
      }
    },
    frozen: () => !!service().newerData,
    trial: () => service().inTrial,
  };
}

/** Kết quả một lần đồng bộ: kéo về / đẩy lên / bằng nhau / bỏ qua (đang trong ván) / offline / máy chủ giữ bản app này chưa đọc được. */
export type SyncResult = 'pulled' | 'pushed' | 'same' | 'skipped' | 'offline' | 'kicked' | 'newer';

/** Bản lưu do app mới hơn ghi (PD-774): không kéo về, không đẩy đè. */
const isNewer = (save: unknown) => Number((save as { saveVersion?: unknown } | null)?.saveVersion) > SAVE_VERSION;

export const LOCK_REMOTE_MS = 5 * 60_000;
/** Máy từng bị đá nhập lại ID: chờ bản máy chủ lâu nhất chừng này rồi báo chưa được (mỗi lượt hỏi trần 8 giây). */
export const OWED_WAIT_MS = 20_000;
/** Máy còn phiên nhập lại ID: chờ hết một lượt hỏi (trần 8 giây) để kịp biết mình đã bị đá. */
export const SESSION_WAIT_MS = 8500;
const replaced = (e: unknown): boolean => e instanceof ApiError && e.status === 409 && e.code === 'session_replaced';

/** Kho nhỏ (localStorage): token thiết bị theo ID và mốc đồng bộ lần trước theo nhân vật. */
export interface Kv {
  get(k: string): string | null;
  set(k: string, v: string): void;
}
const TOKEN_KEY = 'mca.acc.token';
const BASE_KEY = 'mca.acc.base';
/** Lần gửi gần nhất của một bản tự khôi phục: m = lần khôi phục, l = updatedAt của máy, e = `exportedAt` của đúng bản đã gửi (máy chủ kẹp updatedAt nên không so giờ máy chủ). Mất trả lời thì nhờ nó nhận ra bản máy chủ là của chính mình. */
const SENT_KEY = 'mca.acc.sent';
type Sent = { m: number; l: number; e: unknown };
const exportedAt = (save: unknown) => (save as { exportedAt?: unknown } | null)?.exportedAt;
/** ID đã bị đăng nhập nơi khác thay phiên (còn lưu qua lần mở app sau): phải nhập lại ID mới đồng bộ được. */
const KICKED_KEY = 'mca.acc.kicked';
/** Máy từng bị đá đã nhập lại ID mà CHƯA nhận được bản máy chủ: tới khi nhận được thì chỉ kéo, không đẩy (K-260101-465). */
const OWED_KEY = 'mca.acc.owed';
/** Mốc lần đồng bộ trước: l = updatedAt máy này, s = updatedAt máy chủ, cùng một thời điểm (dùng bù lệch giờ, ACC-04 C-2). */
type Base = { l: number; s: number };

const characterUpdatedAt = (save: unknown) => (save as { character?: { updatedAt?: unknown } } | null)?.character?.updatedAt;
/** Độ mạnh của một bản save: [cấp, EXP]; save không có `character` → 0 (rơi về so updatedAt). */
function progressOf(save: unknown): number[] {
  const c = (save as { character?: { level?: unknown; exp?: unknown } } | null)?.character;
  const n = (v: unknown) => (typeof v === 'number' ? v : 0);
  return [n(c?.level), n(c?.exp)];
}
/** >0: a mạnh hơn b; <0: yếu hơn; 0: bằng nhau (so lần lượt cấp → EXP). */
function cmpProgress(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! - b[i]!;
  return 0;
}

/** Bé máy này chưa được chơi (bị máy khác lấy chỗ, hoặc còn nợ bản máy chủ): sảnh đội ẩn đi (PD-1224). Hỏi máy chủ trước, tối đa 3 giây. */
export async function awayKids(acc: AccountStore, charIds: string[], canApply: () => boolean): Promise<string[]> {
  if (acc instanceof SyncedAccountStore) await Promise.race([Promise.all(charIds.map((c) => acc.sync(c, canApply))), new Promise((ok) => setTimeout(ok, 3000))]);
  const away = await Promise.all(charIds.map(async (c) => ((await acc.needsLogin?.(c)) ? c : '')));
  return away.filter(Boolean);
}

export class SyncedAccountStore implements AccountStore {
  private dead = new Set<string>(); // ID máy chủ báo 404/401 trong phiên này: không thử lặp (tránh khoá IP cả nhà)
  /** `onKicked`: gọi khi máy chủ báo phiên của nhân vật này đã bị đăng nhập nơi khác thay (App đưa về màn đăng nhập). `onNewer`: máy chủ giữ bản mới hơn app (App báo 🔄 và hỏi bản mới). */
  constructor(private local: LocalAccountStore, private api: AccountApi, private bridge: SaveBridge, private kv: Kv = { get: () => null, set: () => {} }, private onKicked: (charId: string) => void = () => {}, private onNewer: () => void = () => {}) {}

  /** Nhân vật này đã bị đá và chưa nhập lại ID: App bắt nhập ID thay vì vào thẳng. */
  async needsLogin(charId: string): Promise<boolean> {
    const id = await this.local.idOf(charId);
    return !!id && (!!this.readMap<boolean>(KICKED_KEY)[id] || !!this.readMap<boolean>(OWED_KEY)[id]);
  }

  /** Máy ĐÃ BIẾT bé này bị máy khác lấy chỗ và chưa nhận lại (không gọi mạng). Trừ bản máy chủ app không đọc được, ID không còn. */
  async away(charId: string): Promise<boolean> {
    const id = await this.local.idOf(charId);
    return !!id && !this.dead.has(id) && !this.unreadable.has(id) && (await this.needsLogin(charId));
  }

  /** Đã nhập lại ID mà chưa nhận được bản máy chủ: chưa cho chơi bé này (chơi lúc đó sẽ bị bản máy chủ đè). */
  async owes(charId: string): Promise<boolean> {
    const id = await this.local.idOf(charId);
    return !!id && !!this.readMap<boolean>(OWED_KEY)[id];
  }
  private owedLogged = new Set<string>();
  /** F-2: mỗi ID một lượt đăng nhập; bấm lại lúc đang chờ thì dùng lại lượt đó. */
  private logging = new Map<string, Promise<LoginResult>>();
  /** Lượt hỏi máy chủ của lần đăng nhập trước còn đang bay: lượt sau chờ nó xong, để máy chủ không cấp phiên cũ SAU phiên mới. */
  private flying = new Map<string, Promise<unknown>>();
  /** ID mà máy chủ vừa từ chối vì app này không đọc được bản đang giữ (AC-103ID-2-4): khác «bị máy khác lấy chỗ». */
  private unreadable = new Set<string>();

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
  /** Máy chủ giữ MỘT token mỗi ID: đăng nhập (`login`) cấp token mới thay token cũ; GET thường trả lại đúng token đang dùng. */
  private saveToken(id: string, t?: string) {
    if (t) this.writeMap(TOKEN_KEY, id, t);
  }
  private setKicked(id: string, on: boolean) {
    const m = this.readMap<boolean>(KICKED_KEY);
    if (!!m[id] === on) return;
    if (on) m[id] = true;
    else delete m[id];
    this.kv.set(KICKED_KEY, JSON.stringify(m));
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
  /** Số phiên bản máy chủ đã thấy là do app mới hơn ghi: số chưa đổi thì khỏi tải lại mỗi phút. */
  private newerAt = new Map<string, number>();
  private tooBig = new Set<string>();
  /** 413: chưa báo cho bé, chỉ ghi một dòng (mỗi phiên, mỗi nhân vật) vào nhật ký lỗi để bố mẹ gửi được (K-251231-964). */
  private logTooBig(charId: string, e: unknown, save: unknown) {
    if (!(e instanceof ApiError) || e.status !== 413 || this.tooBig.has(charId)) return;
    this.tooBig.add(charId);
    errorLog.add(`413 bản lưu quá to máy chủ không nhận: ${charId}, ${Math.round(new Blob([JSON.stringify(save)]).size / 1024)} KB`, 'manual');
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
  /** Gỡ nhân vật khỏi máy này (K-389): xoá bản cục bộ + token/cờ đá/mốc của ID này; KHÔNG gọi máy chủ (bản trên máy chủ còn nguyên, nhập ID lấy lại được). */
  async clear(charId: string) {
    const id = await this.local.idOf(charId);
    if (id) for (const k of [TOKEN_KEY, KICKED_KEY, OWED_KEY]) this.dropKey(k, id);
    this.dropKey(BASE_KEY, charId);
    this.dropKey(SENT_KEY, charId);
    return this.local.clear(charId);
  }
  private dropKey(key: string, k: string) {
    const m = this.readMap<unknown>(key);
    if (!(k in m)) return;
    delete m[k];
    this.kv.set(key, JSON.stringify(m));
  }

  /** Nhân vật chưa có ID: máy chủ cấp (kèm save hiện có). Mất mạng → null (KHÔNG tạo ID giả); có mạng lại thì gọi lại. */
  async ensure(charId: string, name: string) {
    const have = await this.local.idOf(charId);
    if (have) return have;
    if (this.bridge.frozen?.() || this.hot()) return null;
    let body: unknown;
    try {
      const snap = await this.bridge.exportSave(charId).catch(() => null);
      body = snap?.save;
      if (this.bridge.frozen?.()) return null; // tab khác vừa nâng dữ liệu: bản vừa đọc không được gửi
      if (snap?.restored?.broken) return null; // dữ liệu hỏng: không gửi gì (PD-797)
      let sent = snap;
      const r = await this.api.create(name, snap?.save, snap?.updatedAt).catch((e: unknown) => {
        if (!snap || !(e instanceof ApiError && e.status === 413)) throw e;
        sent = null; // bản lưu to hơn trần đăng ký (K-251231-972): xin ID trước, gửi bản lưu sau bằng phiên vừa cấp
        return this.api.create(name);
      });
      await this.local.adopt(charId, r.id);
      this.saveToken(r.id, r.token);
      if (sent) this.setBase(charId, sent.updatedAt, r.updatedAt ?? sent.updatedAt);
      if (sent?.restored) await this.bridge.restoreDone?.(charId); // máy chủ vừa nhận chính bản này
      if (snap && !sent) await this.push(charId);
      return r.id;
    } catch (e) {
      this.fail(null, e); // 503 full / mất mạng / 429: không có ID giả, thử lại sau
      this.logTooBig(charId, e, body);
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
  async sync(charId: string, canApply: () => boolean = () => true, pull = true, login = false): Promise<SyncResult> {
    if (!canApply() || this.bridge.trial?.()) return 'skipped';
    if (this.bridge.frozen?.()) {
      this.onNewer();
      return 'newer';
    }
    if (this.hot()) return 'offline';
    let id: string | null = null;
    let body: unknown;
    let used = ''; // phiên đã gửi kèm lượt hỏi gần nhất
    try {
      id = await this.local.idOf(charId);
      const snap = id ? await this.bridge.exportSave(charId) : null;
      if (!id || !snap || this.dead.has(id)) return 'offline';
      if (this.bridge.frozen?.()) {
        // Tab khác nâng dữ liệu đúng lúc đang đọc (exportSave vừa đóng băng kho).
        this.onNewer();
        return 'newer';
      }
      // đã bị đá: không đụng máy chủ cho tới khi nhập lại ID
      if (!login && this.readMap<boolean>(KICKED_KEY)[id]) return this.unreadable.has(id) ? 'newer' : 'kicked';
      const wasKicked = !!this.readMap<boolean>(KICKED_KEY)[id];
      if (login && wasKicked) this.writeMap(OWED_KEY, id, true); // ghi trước mọi lượt hỏi: mất mạng cũng tính là chưa nhận
      let had = this.token(id);
      used = had ?? '';
      const takeOver = login || !had; // chưa có token (đăng nhập lúc offline…) thì nhận phiên như một lần đăng nhập; đã bị đá thì đã dừng ở trên
      // Đọc trước khi nhận phiên: app này không đọc được bản máy chủ thì không đá máy đang chơi, giữ cờ «bị đá» để cập nhật xong còn theo K-389.
      if (takeOver && !had && isNewer((await this.api.get(id)).save)) {
        if (wasKicked) this.unreadable.add(id); // F-5: nhập đúng ID mà bản máy chủ mới hơn app thì không phải «bị đá» (AC-103ID-2-4)
        this.onNewer();
        return 'newer';
      }
      // K-251231-972: đã có phiên và mốc thì chỉ hỏi số phiên bản; số khác mốc mới tải bản lưu (máy chủ cũ trả đủ ngay lượt đầu).
      let owed = !!this.readMap<boolean>(OWED_KEY)[id];
      const known = takeOver || owed || snap.restored ? undefined : this.base(charId);
      const ask = () => this.api.get(id!, { token: had || undefined, login: takeOver, rev: !!known });
      let r = await ask().catch((e: unknown) => {
        // PD-1225: 409 khi đăng nhập CÓ GỬI phiên = máy khác có thể đã lấy chỗ (chưa chắc app cũ). Ghi nợ, bỏ phiên, hỏi lại một lần.
        if (!(login && had && replaced(e) && canApply())) throw e;
        this.writeMap(TOKEN_KEY, id!, '');
        this.setKicked(id!, true);
        this.writeMap(OWED_KEY, id!, (owed = true));
        had = undefined;
        used = '';
        return ask();
      });
      if (known && r.save === undefined && r.updatedAt !== known.s) {
        if (this.newerAt.get(id) === r.updatedAt) {
          this.onNewer();
          return 'newer';
        }
        r = await this.api.get(id, { token: had });
      }
      const unchanged = r.save === undefined; // máy chủ còn đúng bản lần trước, không tải về
      if (takeOver) this.setKicked(id, false);
      this.unreadable.delete(id);
      this.saveToken(id, r.token);
      used = this.token(id) ?? '';
      if (isNewer(r.save)) {
        this.newerAt.set(id, r.updatedAt);
        this.onNewer();
        return 'newer';
      }
      let b = this.base(charId);
      let mark = snap.restored;
      const sent = this.readMap<Sent>(SENT_KEY)[charId];
      if (mark && sent?.m === mark.at && sent.e === exportedAt(r.save) && characterUpdatedAt(r.save) === sent.l) {
        // Máy chủ đã nhận chính bản của lần khôi phục này mà trả lời bị mất: đối chiếu xong rồi, theo luật thường.
        b = { l: sent.l, s: r.updatedAt };
        this.setBase(charId, b.l, b.s);
        await this.bridge.restoreDone?.(charId);
        mark = undefined;
      }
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
        // Bé ghi thêm trong lúc kéo về thì không đè, lượt sau so lại theo luật thường. Máy từng bị đá: bản máy chủ thắng như cũ.
        const got = await this.bridge.importSave(x.save as object, owed ? undefined : (snap.save as object)).catch((e: unknown) => {
          // Bé chưa vào chơi được cho tới khi nhập xong: để lại một dòng cho bố mẹ gửi (máy đầy, trùng tên bé khác…).
          if (owed && !this.owedLogged.has(charId)) {
            this.owedLogged.add(charId);
            errorLog.add(`chưa nhận được bản máy chủ của ${charId}: ${e instanceof Error ? e.message : String(e)}`, 'manual');
          }
          throw e;
        });
        if (!got) return 'skipped';
        await this.bridge.refresh?.();
        const after = await this.bridge.exportSave(charId).catch(() => null);
        // Mốc là giờ của bản VỪA GHI (theo `keepForward`), không phải giờ lúc đọc lại: lệnh ghi sau đó phải được đẩy lên.
        const had = Number(characterUpdatedAt(snap.save) ?? snap.updatedAt);
        const pulled = Number(characterUpdatedAt(x.save) ?? Infinity);
        const written = had > pulled ? had + 1 : pulled;
        this.setBase(charId, Math.min(after?.updatedAt ?? snap.updatedAt, written), x.updatedAt);
        if (owed) this.writeMap(OWED_KEY, id!, false);
        return 'pulled';
      };
      // Nhập bản lỗi hay quá giờ chờ thì còn nợ: các lượt sau vẫn kéo, không rơi về luật «bản mới hơn» rồi đẩy bản cũ đè lên.
      if (owed && r.save) return await pullFrom(r); // máy từng bị đá nhập lại ID: NHẬN bản máy chủ, bản cục bộ cũ không được đè lên (K-389)
      if (owed) this.writeMap(OWED_KEY, id, false); // máy chủ chưa có bản nào: không có gì để nợ
      // PD-791: bản tự khôi phục cũ hơn hay không, không xét giờ: máy chủ tiến độ ≥ máy này thì máy chủ thắng, cao hơn thì đẩy.
      // PD-797: bản hỏng không bao giờ đẩy; máy chủ có bản thì kéo về bất kể cấp / EXP.
      if (mark?.broken) return r.save ? await pullFrom(r) : 'same';
      // PD-795: bản sao đã gồm mọi thứ máy chủ có (mới hơn hẳn mốc, máy chủ chưa đổi từ mốc) → theo luật thường.
      const ahead = mark?.from !== undefined && !!b && mark.from > b.l && r.updatedAt === b.s;
      const restored = !!mark && !!r.save && !ahead;
      if (restored ? cmpProgress(progressOf(r.save), progressOf(snap.save)) >= 0 : wins(r)) return await pullFrom(r);
      if (restored || localChanged || (!unchanged && !r.save)) {
        const sendAt = Math.max(localAt, r.updatedAt + 1);
        if (mark) this.writeMap<Sent>(SENT_KEY, charId, { m: mark.at, l: snap.updatedAt, e: exportedAt(snap.save) });
        body = snap.save;
        const w = await this.api.put(id, snap.save, sendAt, this.token(id));
        if (w.saved) {
          this.setBase(charId, snap.updatedAt, w.updatedAt ?? sendAt);
          if (mark) await this.bridge.restoreDone?.(charId);
          return 'pushed';
        }
        return 'same';
      }
      this.setBase(charId, snap.updatedAt, r.updatedAt);
      return 'same';
    } catch (e) {
      if (replaced(e) && id) {
        // Lượt nền mang phiên cũ về sau khi đã nhận phiên mới: không xoá phiên mới.
        if ((this.token(id) ?? '') !== used) return 'skipped';
        this.writeMap(TOKEN_KEY, id, '');
        this.setKicked(id, true);
        if (used || body !== undefined) {
          this.onKicked(charId);
          return 'kicked';
        }
        // Hỏi không kèm phiên mà vẫn 409: app này không đọc được bản máy chủ đang giữ.
        this.unreadable.add(id);
        this.onNewer();
        return 'newer';
      }
      this.fail(id, e);
      this.logTooBig(charId, e, body);
      return 'offline';
    }
  }

  login(raw: string): Promise<LoginResult> {
    const id = normalizeId(raw);
    let running = this.logging.get(id);
    if (!running) this.logging.set(id, (running = this.loginOnce(raw).finally(() => this.logging.delete(id))));
    return running;
  }

  private async loginOnce(raw: string): Promise<LoginResult> {
    const id = normalizeId(raw);
    if ((await this.local.lockLeftMs()) > 0) return this.local.login(id);
    const here = await this.local.charOf(id);
    // PD-796: ID còn trên máy mà dữ liệu nhân vật không còn (bị khôi phục về trước khi tạo) → đi đường tải về.
    const missing = !!here && this.bridge.exists !== undefined && !(await this.bridge.exists(here));
    const notYet: LoginResult = { ok: false, lockLeftMs: 0, triesLeft: MAX_FAILS }; // chưa lấy được: báo trung tính, không tính là nhập sai
    if (here && !missing) {
      // Đã bị đá / còn nợ chờ lâu nhất; máy còn phiên (có thể đã bị đá mà chưa biết) chờ hết một lượt hỏi; còn lại 3 giây.
      // Mất mạng thì trả ngay, không phải chờ. Hết giờ thì sync chạy nền không được nhập đè nhân vật bé đã mở (C-3).
      const until = Date.now() + ((await this.needsLogin(here)) ? OWED_WAIT_MS : this.token(id) ? SESSION_WAIT_MS : 3000);
      const run = (this.flying.get(id) ?? Promise.resolve()).then(() => this.sync(here, () => Date.now() < until, true, true));
      this.flying.set(id, run.catch(() => {}));
      let timer: ReturnType<typeof setTimeout> | undefined;
      const res = await Promise.race([run, new Promise<SyncResult>((ok) => (timer = setTimeout(() => ok('skipped'), until - Date.now())))]);
      clearTimeout(timer);
      if (this.dead.has(id)) this.dropKey(OWED_KEY, id); // 404: không còn gì để nợ
      // K-260101-465: máy bị đá (đã biết hay vừa biết) chỉ vào khi ĐÃ nhận bản máy chủ. Ngoại lệ: app không đọc được bản đó
      // ('newer', AC-103ID-1-7) hoặc máy chủ không còn ID này (404).
      if (res !== 'newer' && !this.dead.has(id) && (await this.needsLogin(here))) {
        const wait = this.coolUntil - Date.now(); // máy chủ vừa bảo chờ (429)
        return wait > 0 ? { ok: false, lockLeftMs: wait, triesLeft: 0 } : { ok: false, lockLeftMs: 0, triesLeft: MAX_FAILS, offline: true };
      }
      return this.local.login(id);
    }
    if (this.bridge.frozen?.()) {
      this.onNewer(); // không tải được nhân vật về máy này: không hỏi máy chủ, không báo sai ID
      return { ok: false, newer: true, lockLeftMs: 0, triesLeft: MAX_FAILS };
    }
    // PD-815: không gọi được máy chủ (khác 404 / 429) thì không nói «ID sai»; đếm và khóa giữ nguyên.
    let down = false;
    const get = (o?: { login?: boolean }) =>
      this.api.get(id, o).catch((e: unknown) => {
        down = !(e instanceof ApiError && (e.status === 404 || e.status === 429));
        throw e;
      });
    try {
      // Đọc trước, chưa nhận phiên: bản app này không đọc được thì không đá máy đang chơi và không tính là nhập sai.
      if (isNewer((await get()).save)) {
        this.onNewer();
        return { ok: false, newer: true, lockLeftMs: 0, triesLeft: MAX_FAILS };
      }
      const r = await get({ login: true });
      const charId = r.save ? await this.bridge.importSave(r.save) : null;
      if (charId) {
        if (here && here !== charId) await this.local.clear(here);
        await this.local.adopt(charId, id, true);
        this.saveToken(id, r.token);
        this.setKicked(id, false);
        this.dropKey(OWED_KEY, id);
        const after = await this.bridge.exportSave(charId).catch(() => null);
        if (after) this.setBase(charId, after.updatedAt, r.updatedAt);
        await this.bridge.refresh?.();
        return { ok: true, charId };
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 429) return { ok: false, lockLeftMs: LOCK_REMOTE_MS, triesLeft: 0 };
      // 404 hoặc mất mạng: tính một lần sai ở máy (sai nhiều bị chặn tạm)
    }
    const r = missing ? notYet : await this.local.login(id);
    return down && !r.ok && !r.lockLeftMs ? { ...r, offline: true } : r;
  }
}
