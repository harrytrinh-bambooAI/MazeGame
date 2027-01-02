// Đăng nhập bằng User ID (ACC-02/03): ID = chữ đầu của tên (bỏ dấu, viết hoa) + 4 số, duy nhất (vd Kem → K4821).
// Tầng lưu đi qua giao diện `AccountStore`: bản cục bộ chạy ngay (offline vẫn chơi); bản máy chủ (relay Fly, K-60 của Justin)
// cắm sau theo hợp đồng: đăng ký tên → ID, tải/lưu save theo ID. Không import ui/game/net.
import { LOCK_MS, MAX_FAILS, loosenName } from './accountPin';

export const ID_DIGITS = 4;
const ID_RE = /^[A-Z]\d{4}$/;

export const isUserId = (s: string): boolean => ID_RE.test(s);
/** Chuẩn hoá ID bé gõ: bỏ khoảng trắng, viết hoa. */
export const normalizeId = (s: string): string => s.replace(/\s+/g, '').toUpperCase();

/** Chữ cái của ID từ tên: chữ đầu bỏ dấu viết hoa; tên không bắt đầu bằng chữ a-z thì dùng X. */
export function idLetter(name: string): string {
  const c = loosenName(name).replace(/[^a-z0-9]/g, '')[0] ?? '';
  return /[a-z]/.test(c) ? c.toUpperCase() : 'X';
}

/** Cấp ID mới không trùng `taken`. `rand` trả số [0,1). */
export function makeUserId(name: string, taken: (id: string) => boolean, rand: () => number = Math.random): string {
  const L = idLetter(name);
  for (let i = 0; i < 200; i++) {
    const id = `${L}${1000 + Math.floor(rand() * 9000)}`;
    if (!taken(id)) return id;
  }
  for (let n = 1000; n <= 9999; n++) if (!taken(`${L}${n}`)) return `${L}${n}`; // gần đầy: quét tuần tự
  throw new Error('Hết ID cho chữ ' + L);
}

/** Đọc ID cho bé: "K 4 8 2 1" (đọc từng ký tự cho rõ). */
export const speakId = (id: string): string => `ID của bạn là ${id[0]}, ${[...id.slice(1)].join(', ')}`;

export type LoginResult = { ok: true; charId: string } | { ok: false; lockLeftMs: number; triesLeft: number; newer?: true; offline?: true };

export interface AccountStore {
  /** ID của nhân vật, null nếu chưa cấp. */
  idOf(charId: string): Promise<string | null>;
  /** Cấp ID nếu chưa có (đăng ký mới hoặc save cũ); trả ID hiện có nếu đã có; null = chưa có mạng nên chưa nhận được ID (ACC-04: không bao giờ hiện ID giả). Không đổi dữ liệu nhân vật. */
  ensure(charId: string, name: string): Promise<string | null>;
  /** Đã hiện ID cho bé xem chưa (màn "nhớ ID này"). */
  wasShown(charId: string): Promise<boolean>;
  markShown(charId: string): Promise<void>;
  /** Đăng nhập bằng ID: đúng → id nhân vật; sai → báo trung tính, sai nhiều bị chặn tạm. */
  login(id: string): Promise<LoginResult>;
  clear(charId: string): Promise<void>;
  /** Phiên nhân vật này đã bị máy khác thay: chọn thẳng không được, phải nhập lại ID (chỉ bản máy chủ có). */
  needsLogin?(charId: string): Promise<boolean>;
  /** Đã nhập lại ID mà chưa nhận được bản máy chủ: chưa chơi bé này được. */
  owes?(charId: string): Promise<boolean>;
}

interface Data {
  byChar: Record<string, { id: string; shown: boolean }>;
  fails: number;
  lockUntil: number;
}
export const ID_KEY = 'mca.userIds.v1';

export class LocalAccountStore implements AccountStore {
  constructor(
    private kv: { get(k: string): string | null; set(k: string, v: string): void },
    private now: () => number = () => Date.now(),
    private rand: () => number = Math.random,
  ) {}

  private read(): Data {
    try {
      const o = JSON.parse(this.kv.get(ID_KEY) ?? '{}');
      return { byChar: o.byChar ?? {}, fails: o.fails ?? 0, lockUntil: o.lockUntil ?? 0 };
    } catch {
      return { byChar: {}, fails: 0, lockUntil: 0 };
    }
  }
  private write(d: Data) {
    this.kv.set(ID_KEY, JSON.stringify(d));
  }

  async idOf(charId: string) {
    return this.read().byChar[charId]?.id ?? null;
  }

  async ensure(charId: string, name: string) {
    const d = this.read();
    const have = d.byChar[charId];
    if (have) return have.id;
    const used = new Set(Object.values(d.byChar).map((x) => x.id));
    const id = makeUserId(name, (x) => used.has(x), this.rand);
    d.byChar[charId] = { id, shown: false };
    this.write(d);
    return id;
  }

  /** Nhận ID do máy chủ cấp (hoặc tải về từ máy khác) cho nhân vật trên máy này. */
  async adopt(charId: string, id: string, shown = false) {
    const d = this.read();
    d.byChar[charId] = { id: normalizeId(id), shown };
    this.write(d);
  }
  async lockLeftMs() {
    return Math.max(0, this.read().lockUntil - this.now());
  }
  async charOf(raw: string) {
    const id = normalizeId(raw);
    return Object.entries(this.read().byChar).find(([, v]) => v.id === id)?.[0] ?? null;
  }

  async wasShown(charId: string) {
    return !!this.read().byChar[charId]?.shown;
  }
  async markShown(charId: string) {
    const d = this.read();
    if (d.byChar[charId]) (d.byChar[charId]!.shown = true), this.write(d);
  }

  async login(raw: string): Promise<LoginResult> {
    const d = this.read();
    const left = d.lockUntil - this.now();
    if (left > 0) return { ok: false, lockLeftMs: left, triesLeft: 0 };
    if (d.lockUntil) (d.lockUntil = 0), (d.fails = 0);
    const id = normalizeId(raw);
    const hit = Object.entries(d.byChar).find(([, v]) => v.id === id);
    if (hit) {
      d.fails = 0;
      this.write(d);
      return { ok: true, charId: hit[0] };
    }
    d.fails += 1;
    if (d.fails >= MAX_FAILS) d.lockUntil = this.now() + LOCK_MS;
    this.write(d);
    return { ok: false, lockLeftMs: d.lockUntil ? LOCK_MS : 0, triesLeft: Math.max(0, MAX_FAILS - d.fails) };
  }

  async clear(charId: string) {
    const d = this.read();
    delete d.byChar[charId];
    this.write(d);
  }
}

/** Màn "nhớ ID này" + ô nhập ID: trình duyệt tự động hóa (e2e) mặc định bỏ qua cho các bài test cũ, ép bật bằng ?id. */
export function idFlowOn(search = typeof location === 'undefined' ? '' : location.search, webdriver = typeof navigator !== 'undefined' && navigator.webdriver): boolean {
  if (new URLSearchParams(search).has('id')) return true;
  return !webdriver;
}
