import { describe, expect, it } from 'vitest';
import { mapCell, mapTier } from './mapLayout';

/** Vùng trong = cỡ màn trừ lề (lề dưới = max(tai thỏ, lề)). */
const inner = (W: number, H: number, l = 0, r = 0, b = 0) => {
  const t = mapTier(W, H);
  return { t, w: W - Math.max(l, 0) - r - 2 * t.gap, h: H - t.gap - Math.max(b, t.gap) };
};
const side = (W: number, H: number, l: number, r: number, b: number, dpr: number, bar = false) => {
  const { t, w, h } = inner(W, H, l, r, b);
  return 26 * mapCell({ w, h, gw: 26, gh: 26, dpr, tier: t, bar });
};

describe('mapCell: cạnh bản đồ Rừng 26 ô', () => {
  it('AC-098M-2-2: 312 · 390 · 780 · 1040, mọi mật độ', () => {
    for (const dpr of [1, 2, 3]) {
      expect(side(667, 375, 0, 0, 0, dpr)).toBe(312);
      expect(side(932, 430, 59, 59, 21, dpr)).toBe(390);
      expect(side(1366, 1024, 0, 0, 0, dpr)).toBe(780);
      expect(side(1920, 1080, 0, 0, 0, dpr)).toBe(1040);
    }
  });
  it('AC-098M-9A-1: màn Dừng 299 (mật độ 1: 286) · 338 · 780 · 962', () => {
    expect(side(667, 375, 0, 0, 0, 2, true)).toBe(299);
    expect(side(667, 375, 0, 0, 0, 1, true)).toBe(286);
    expect(side(932, 430, 59, 59, 21, 2, true)).toBe(338);
    expect(side(1366, 1024, 0, 0, 0, 2, true)).toBe(780);
    expect(side(1920, 1080, 0, 0, 0, 1, true)).toBe(962);
  });
});
