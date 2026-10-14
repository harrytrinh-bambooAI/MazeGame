// Bộ sinh số ngẫu nhiên có seed (sfc32). Mọi ngẫu nhiên trong game đi qua đây để
// tái hiện được lỗi và kiểm định thống kê. Không dùng Math.random() trong domain.

export type RngState = readonly [number, number, number, number];

/** Băm chuỗi thành 4 số 32-bit (cyrb128) — dùng làm seed. */
export function hashSeed(text: string): RngState {
  let h1 = 1779033703,
    h2 = 3144134277,
    h3 = 1013904242,
    h4 = 2773480762;
  for (let i = 0; i < text.length; i++) {
    const k = text.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  h4 ^= h1;
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
}

export class Rng {
  private a: number;
  private b: number;
  private c: number;
  private d: number;

  constructor(seed: string | RngState) {
    if (typeof seed === 'string') {
      [this.a, this.b, this.c, this.d] = hashSeed(seed);
      for (let i = 0; i < 12; i++) this.nextUint(); // khởi động để seed gần nhau vẫn tách biệt
    } else {
      [this.a, this.b, this.c, this.d] = seed; // khôi phục nguyên trạng
    }
  }

  get state(): RngState {
    return [this.a, this.b, this.c, this.d];
  }

  nextUint(): number {
    const t = (((this.a + this.b) | 0) + this.d) | 0;
    this.d = (this.d + 1) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.c = (this.c + t) | 0;
    return t >>> 0;
  }

  /** Số thực trong [0, 1). */
  next(): number {
    return this.nextUint() / 4294967296;
  }

  /** Số nguyên trong [min, max] (gồm cả hai đầu). */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  chance(p: number): boolean {
    return this.next() < p;
  }

  pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new Error('Rng.pick: danh sách rỗng');
    return items[Math.floor(this.next() * items.length)]!;
  }

  /** Chọn theo trọng số (không cần cộng thành 1). Trả về chỉ số. */
  weightedIndex(weights: readonly number[]): number {
    let total = 0;
    for (const w of weights) total += w;
    if (!(total > 0)) throw new Error('Rng.weightedIndex: tổng trọng số phải > 0');
    let r = this.next() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i]!;
      if (r < 0) return i;
    }
    return weights.length - 1;
  }

  shuffle<T>(items: T[]): T[] {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [items[i], items[j]] = [items[j]!, items[i]!];
    }
    return items;
  }

  /** Nhánh RNG độc lập theo nhãn — thêm lượt gọi ở nhánh này không làm lệch nhánh khác. */
  fork(label: string): Rng {
    return new Rng(`${this.a}:${this.b}:${this.c}:${this.d}:${label}`);
  }
}
