// K-251229-361 · AC-092-12-1/2: lưới HUD 6 bé = mình 56 px + 5 bạn 44 px, 2 cột × 3 hàng, bề ngang ≤ 20% của màn 667 px.
import { describe, expect, it } from 'vitest';
import { hud6Grid } from './hud6Grid';

const hit = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => Math.min(a.x + a.w, b.x + b.w) > Math.max(a.x, b.x) && Math.min(a.y + a.h, b.y + b.h) > Math.max(a.y, b.y);

describe('hud6Grid', () => {
  const g = hud6Grid(1, 10, 20);
  it('6 ô: ô đầu (mình) 56, 5 ô còn lại 44 px', () => {
    expect(g).toHaveLength(6);
    expect(g[0]!.w).toBe(56);
    for (const t of g.slice(1)) expect(t.w).toBe(44);
  });
  it('2 cột × 3 hàng, bắt đầu ở (x0, y0), không ô nào chồng ô khác', () => {
    expect(new Set(g.map((t) => t.x)).size).toBe(2);
    expect(new Set(g.map((t) => t.y)).size).toBe(3);
    expect(Math.min(...g.map((t) => t.x))).toBe(10);
    expect(Math.min(...g.map((t) => t.y))).toBe(20);
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) expect(hit(g[i]!, g[j]!), `${i}/${j}`).toBe(false);
  });
  it('che ≤ 20% chiều rộng màn 667 px (≤ 133 px)', () => {
    expect(Math.max(...g.map((t) => t.x + t.w)) - 10).toBeLessThanOrEqual(133);
  });
  it('đổi tỉ lệ HUD→màn (u = 1,5): mọi số nhân theo u', () => {
    const k = hud6Grid(1.5, 0, 0);
    expect(k[0]!.w).toBe(84);
    expect(k[1]!.w).toBe(66);
  });
});
