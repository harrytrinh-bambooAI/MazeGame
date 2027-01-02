// #58 (AC-103G-58-*, spec THE-BOSS-103): thẻ giới thiệu boss. Phần thuần: đồng hồ 1,5 s và chỗ đặt thẻ (px CSS).

export const BOSS_CARD = { inMs: 180, holdMs: 1140, outMs: 180, totalMs: 1500, slant: 14, slideX: 24 } as const;

export interface CssRect { x: number; y: number; w: number; h: number }
export interface CardInput {
  /** Khổ canvas (px CSS). */
  w: number;
  h: number;
  safeB: number;
  /** Cần ảo và cụm nút đánh; null = máy không có nút trên màn. */
  touch: { rest: CssRect; cluster: CssRect; lefty: boolean } | null;
  /** Lưới chân dung đội 4–6 (mép trái, phải); null = không có. */
  grid: { l: number; r: number } | null;
}
export interface CardSpot { x: number; y: number; w: number; h: number; scale: number; art: number; font: number; textX: number }

/** Góc trên trái + cỡ chưa thu; `scale` < 1 khi khe giữa hẹp hơn thẻ + 12 px. */
export function cardSpot(i: CardInput): CardSpot {
  const wide = i.w >= 900 || !i.touch;
  const six = !!i.grid && !wide && !!i.touch;
  const w = six ? 276 : wide ? 320 : 280;
  const h = six ? 58 : wide ? 92 : 80;
  const base = { w, h, art: six ? 92 : wide ? 116 : 100, font: six ? 22 : 24, textX: wide ? 128 : 124 };
  if (!i.touch) return { ...base, x: (i.w - w) / 2, y: i.h * 0.82 - h, scale: 1 };
  const { rest, cluster, lefty } = i.touch;
  if (six) return { ...base, x: lefty ? i.grid!.l - 8 - w : i.grid!.r + 8, y: i.h - 81 - i.safeB - h, scale: 1 };
  const left = lefty ? cluster : rest;
  const right = lefty ? rest : cluster;
  const x0 = left.x + left.w;
  const gap = right.x - x0;
  const scale = Math.max(0.5, Math.min(1, (gap - 12) / w));
  const bottom = i.h - (wide ? 74 : 69) - i.safeB;
  return { ...base, x: x0 + (gap - w * scale) / 2, y: bottom - h * scale, scale };
}

/** Vào: trượt từ trái + hiện dần (Cubic.out); ra: mờ dần tại chỗ; null = đã tắt. */
export function cardAnim(age: number): { alpha: number; dx: number } | null {
  if (age >= BOSS_CARD.totalMs) return null;
  if (age < BOSS_CARD.inMs) {
    const e = 1 - Math.pow(1 - age / BOSS_CARD.inMs, 3);
    return { alpha: e, dx: -BOSS_CARD.slideX * (1 - e) };
  }
  const out = BOSS_CARD.inMs + BOSS_CARD.holdMs;
  return { alpha: age > out ? (BOSS_CARD.totalMs - age) / BOSS_CARD.outMs : 1, dx: 0 };
}

/**
 * Một lần trong ván (AC-103G-58-1/2/5). Hang: thẻ lúc ván bắt đầu chạy nếu boss còn ngủ. Mê cung: lúc boss thức.
 * Vào giữa ván / nối lại khi boss đã thức: coi như đã xem.
 */
export class BossCardGate {
  private looked = false;
  private seen = false;
  private due = false;

  /** Gọi mỗi khung ván đang chạy (máy khách: sau khi có ảnh đầu tiên); chỉ lần đầu có tác dụng. */
  look(hang: boolean, boss: { alive: boolean; state: string } | null | undefined) {
    if (this.looked) return;
    this.looked = true;
    if (!boss?.alive) return;
    if (boss.state !== 'dormant') this.seen = true;
    else if (hang) this.due = true;
  }

  awake() {
    if (!this.seen) this.due = true;
  }

  /** true đúng một lần khi tới lượt hiện. */
  take(): boolean {
    if (!this.due || this.seen) return false;
    this.due = false;
    this.seen = true;
    return true;
  }
}
