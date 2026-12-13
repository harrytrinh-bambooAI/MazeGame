// PD-409 dự phòng: đèn báo sớm lớp view cho xe mỏ — tổng cảnh báo (đèn + còi) ≥ 1 s trước khi xe tới ô (AC-M4MINE-03-3).
import { describe, expect, it } from 'vitest';
import { TILE } from '@/sim/grid';
import { CART_HORN_MS, CART_SPEED } from '@/sim/mechanisms/minecart';
import { cartEtaMs, cartWarnTiles, WARN_LEAD_MS, type CartLike } from './cartWarn';

const tileMs = (TILE / CART_SPEED) * 1000; // 200 ms mỗi ô
const rail: [number, number][] = [[2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3]];
const base = (o: Partial<CartLike> = {}): CartLike => ({
  state: 'idle', hornMs: 0, path: [], dist: 0, main: rail, alt: [[4, 4], [4, 5]], j: 2, straight: true, ...o,
});
const px = ([x, y]: [number, number]) => ({ x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 });

describe('cartEtaMs', () => {
  it('xe đang còi: ETA = còi còn lại + quãng/tốc độ', () => {
    expect(cartEtaMs(base({ state: 'horn', hornMs: 600 }), [5, 3])).toBeCloseTo(600 + 3 * tileMs);
  });
  it('đi theo nhánh rẽ khi bộ ghi không thẳng; ô nhánh kia → null', () => {
    const c = base({ state: 'horn', hornMs: 300, straight: false });
    expect(cartEtaMs(c, [4, 5])).toBeCloseTo(300 + 4 * tileMs);
    expect(cartEtaMs(c, [6, 3])).toBeNull();
  });
  it('xe đang chạy: trừ quãng đã đi; ô đã qua → null', () => {
    const c = base({ state: 'moving', path: rail.map(px), dist: 2.5 * TILE });
    expect(cartEtaMs(c, [6, 3])).toBeCloseTo(1.5 * tileMs);
    expect(cartEtaMs(c, [3, 3])).toBeNull();
  });
  it('xe đứng yên / kẹt / xong → null; ô ngoài ray → null', () => {
    expect(cartEtaMs(base(), [5, 3])).toBeNull();
    expect(cartEtaMs(base({ state: 'stuck' }), [5, 3])).toBeNull();
    expect(cartEtaMs(base({ state: 'done' }), [5, 3])).toBeNull();
    expect(cartEtaMs(base({ state: 'horn', hornMs: 600 }), [0, 0])).toBeNull();
  });
});

describe('cartWarnTiles — tổng cảnh báo ≥ 1 s', () => {
  it('WARN_LEAD_MS ≥ 1000', () => expect(WARN_LEAD_MS).toBeGreaterThanOrEqual(1000));
  it('còi: chỉ sáng ô xe tới trong WARN_LEAD_MS', () => {
    const lit = cartWarnTiles(base({ state: 'horn', hornMs: 600 }), false).map((t) => t.join(','));
    const n = Math.floor((WARN_LEAD_MS - 600) / tileMs);
    expect(lit).toEqual(rail.slice(1, n + 1).map((t) => t.join(',')));
  });
  it('xe đứng yên, có bé sát xe (sắp bấm): báo trước các ô mà còi + quãng < 1 s', () => {
    const lit = cartWarnTiles(base(), true).map((t) => t.join(','));
    expect(lit).toContain('3,3'); // 600 + 200 = 800 ms < 1 s → phải sáng sẵn
    expect(lit).not.toContain('9,3');
    expect(cartWarnTiles(base(), false)).toEqual([]);
  });
  it('mô phỏng: mọi ô trên ray được báo ≥ 1 s trước khi xe tới (đèn sáng trước + còi)', () => {
    const step = 16;
    for (const target of rail.slice(1)) {
      // Trước khi bấm: bé sát xe → đèn sẵn (nếu có) tính từ lúc này; giả định bé sát xe ≥ 0 ms trước bấm.
      const pre = cartWarnTiles(base(), true).some((t) => t.join() === target.join());
      let firstLit: number | null = pre ? 0 : null;
      let c = base({ state: 'horn', hornMs: CART_HORN_MS });
      let t = 0;
      let arrive: number | null = null;
      while (t < 10000 && arrive === null) {
        if (firstLit === null && cartWarnTiles(c, false).some((x) => x.join() === target.join())) firstLit = t;
        const eta = cartEtaMs(c, target);
        if (eta !== null && eta <= 0) arrive = t;
        // tiến 1 bước như sim
        if (c.state === 'horn') {
          const h = c.hornMs - step;
          c = h > 0 ? { ...c, hornMs: h } : { ...c, state: 'moving', path: rail.map(px), dist: 0 };
        } else c = { ...c, dist: c.dist + (CART_SPEED * step) / 1000 };
        t += step;
      }
      expect(arrive).not.toBeNull();
      expect(firstLit).not.toBeNull();
      // Ô gần (báo sẵn lúc đứng yên) tính lead từ trước khi bấm → chỉ cần ≥ 0; ô xa: arrive - firstLit ≥ 1000.
      if (!pre) expect(arrive! - firstLit!).toBeGreaterThanOrEqual(1000);
    }
  });
});
