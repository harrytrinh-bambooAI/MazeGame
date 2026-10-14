import { Rng } from './rng';
import { uuidFrom } from './ids';

describe('Rng', () => {
  it('cùng seed → cùng chuỗi số', () => {
    const a = new Rng('seed-1');
    const b = new Rng('seed-1');
    for (let i = 0; i < 100; i++) expect(a.nextUint()).toBe(b.nextUint());
  });

  it('khôi phục từ state', () => {
    const a = new Rng('x');
    a.next();
    const b = new Rng(a.state);
    expect(b.next()).toBe(a.next());
  });

  it('int nằm trong khoảng và phủ đủ giá trị', () => {
    const r = new Rng('int');
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const v = r.int(1, 6);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(6);
      seen.add(v);
    }
    expect(seen.size).toBe(6);
  });

  it('weightedIndex hội tụ về tỉ lệ trọng số', () => {
    const r = new Rng('w');
    const counts = [0, 0, 0];
    const n = 100_000;
    for (let i = 0; i < n; i++) counts[r.weightedIndex([70, 25, 5])]!++;
    expect(counts[0]! / n).toBeCloseTo(0.7, 1);
    expect(counts[2]! / n).toBeCloseTo(0.05, 2);
  });

  it('fork độc lập với lượt gọi của nhánh cha sau đó', () => {
    const a = new Rng('f');
    const b = new Rng('f');
    const fa = a.fork('loot');
    const fb = b.fork('loot');
    b.next();
    expect(fa.next()).toBe(fb.next());
  });

  it('uuid đúng định dạng v4', () => {
    expect(uuidFrom(new Rng('u'))).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});
