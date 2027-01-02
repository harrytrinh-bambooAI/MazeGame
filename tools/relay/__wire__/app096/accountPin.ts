// Hồ sơ bé = tên + PIN 4 số (ACC-01, bước 1: lưu trên máy). PIN lưu dạng băm có muối, không bao giờ lưu số thật.
// Sai PIN 5 lần khoá 60 giây. Tầng lưu đi qua giao diện `PinVault` để bước 2 (máy chủ, chờ H-14) cắm vào sau.
// Hàm thuần + lớp lưu theo bộ nhớ khoá-giá trị; không import ui/game/net.

export const PIN_LEN = 4;
export const MAX_FAILS = 5;
export const LOCK_MS = 60_000;

/** Chuẩn hoá tên để so trùng: bỏ dấu (đ→d), không phân biệt hoa/thường, bỏ khoảng trắng thừa. */
export function loosenName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/** Tìm người chơi có tên trùng sau khi chuẩn hoá. */
export function findNameTaken<T extends { id: string; name: string }>(name: string, list: readonly T[]): T | undefined {
  const k = loosenName(name);
  return k ? list.find((c) => loosenName(c.name) === k) : undefined;
}

export const isPin = (s: string): boolean => /^\d{4}$/.test(s);

// --- SHA-256 thuần JS (crypto.subtle không có trên http của LAN) ---
const K = Uint32Array.from(
  [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ],
);

export function sha256(msg: string): string {
  const bytes = new TextEncoder().encode(msg);
  const len = bytes.length;
  const total = (((len + 9 + 63) >> 6) << 6);
  const buf = new Uint8Array(total);
  buf.set(bytes);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(total - 4, (len * 8) >>> 0);
  dv.setUint32(total - 8, Math.floor((len * 8) / 2 ** 32));
  const h = Uint32Array.of(0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19);
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15]!, 7) ^ rotr(w[i - 15]!, 18) ^ (w[i - 15]! >>> 3);
      const s1 = rotr(w[i - 2]!, 17) ^ rotr(w[i - 2]!, 19) ^ (w[i - 2]! >>> 10);
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h as unknown as number[];
    for (let i = 0; i < 64; i++) {
      const t1 = (hh! + (rotr(e!, 6) ^ rotr(e!, 11) ^ rotr(e!, 25)) + ((e! & f!) ^ (~e! & g!)) + K[i]! + w[i]!) >>> 0;
      const t2 = ((rotr(a!, 2) ^ rotr(a!, 13) ^ rotr(a!, 22)) + ((a! & b!) ^ (a! & c!) ^ (b! & c!))) >>> 0;
      hh = g; g = f; f = e; e = (d! + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    [a, b, c, d, e, f, g, hh].forEach((v, i) => (h[i] = (h[i]! + v!) >>> 0));
  }
  return [...h].map((v) => v.toString(16).padStart(8, '0')).join('');
}

/** Băm PIN có muối, lặp nhiều vòng cho chậm dò ngược. */
export function hashPin(pin: string, salt: string, rounds = 3000): string {
  let d = sha256(`${salt}:${pin}`);
  for (let i = 0; i < rounds; i++) d = sha256(`${salt}:${d}`);
  return d;
}

export interface PinRecord {
  salt: string;
  hash: string;
  fails: number;
  lockUntil: number;
}

export type VerifyResult = { ok: true } | { ok: false; lockLeftMs: number; triesLeft: number };

/** Giao diện lưu PIN. Bản máy này: LocalPinVault. Bước 2 (máy chủ) viết một lớp khác cùng giao diện. */
export interface PinVault {
  has(id: string): Promise<boolean>;
  set(id: string, pin: string): Promise<void>;
  verify(id: string, pin: string): Promise<VerifyResult>;
  lockLeftMs(id: string): Promise<number>;
  clear(id: string): Promise<void>;
}

export interface PinKv {
  get(k: string): string | null;
  set(k: string, v: string): void;
}

export const PIN_KEY = 'mca.pins.v1';

export class LocalPinVault implements PinVault {
  constructor(
    private kv: PinKv,
    private now: () => number = () => Date.now(),
    private newSalt: () => string = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''),
  ) {}

  private read(): Record<string, PinRecord> {
    try {
      const o = JSON.parse(this.kv.get(PIN_KEY) ?? '{}');
      return o && typeof o === 'object' ? o : {};
    } catch {
      return {};
    }
  }
  private write(all: Record<string, PinRecord>) {
    this.kv.set(PIN_KEY, JSON.stringify(all));
  }

  async has(id: string) {
    return !!this.read()[id];
  }

  async set(id: string, pin: string) {
    if (!isPin(pin)) throw new Error('PIN phải đủ 4 số');
    const all = this.read();
    const salt = this.newSalt();
    all[id] = { salt, hash: hashPin(pin, salt), fails: 0, lockUntil: 0 };
    this.write(all);
  }

  async lockLeftMs(id: string) {
    return Math.max(0, (this.read()[id]?.lockUntil ?? 0) - this.now());
  }

  async verify(id: string, pin: string): Promise<VerifyResult> {
    const all = this.read();
    const r = all[id];
    if (!r) return { ok: false, lockLeftMs: 0, triesLeft: MAX_FAILS };
    const left = r.lockUntil - this.now();
    if (left > 0) return { ok: false, lockLeftMs: left, triesLeft: 0 };
    if (r.lockUntil) (r.lockUntil = 0), (r.fails = 0); // hết khoá: đếm lại từ đầu
    if (hashPin(pin, r.salt) === r.hash) {
      r.fails = 0;
      this.write(all);
      return { ok: true };
    }
    r.fails += 1;
    if (r.fails >= MAX_FAILS) r.lockUntil = this.now() + LOCK_MS;
    this.write(all);
    return { ok: false, lockLeftMs: r.lockUntil ? LOCK_MS : 0, triesLeft: Math.max(0, MAX_FAILS - r.fails) };
  }

  async clear(id: string) {
    const all = this.read();
    delete all[id];
    this.write(all);
  }
}

/** Cần PIN không: trình duyệt tự động hóa (e2e) mặc định bỏ qua cho các bài test cũ, ép bật bằng ?pin. */
export function pinRequired(search = typeof location === 'undefined' ? '' : location.search, webdriver = typeof navigator !== 'undefined' && navigator.webdriver): boolean {
  if (new URLSearchParams(search).has('pin')) return true;
  return !webdriver;
}
