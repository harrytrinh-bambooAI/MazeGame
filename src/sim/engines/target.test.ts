// US-091-2 · AC-091-2-5, 2-6 (TC-091-2-5, 2-6): chọn mục tiêu theo (khoảng cách, uid) và nhật ký kích hoạt tất định; tìm bằng lưới ô.
import { createHash } from 'node:crypto';
import { registerEngine } from './index';
import { addEnemy, idle, mkWorld } from './testkit';

const log: string[] = [];
registerEngine('tlog', { run: (en, w, a) => { const t = en.query(w, a.x, a.y, 500)[0]; log.push(`${a.seat}:${t?.uid}`); } });

describe('chọn mục tiêu tất định', () => {
  it('hoà khoảng cách: uid nhỏ thắng; không phụ thuộc thứ tự mảng quái', () => {
    for (const rev of [false, true]) {
      const w = mkWorld({ lanes: [] });
      const mk = [() => addEnemy(w, 7, 300, 200), () => addEnemy(w, 3, 300, 200), () => addEnemy(w, 5, 300, 200)];
      (rev ? [...mk].reverse() : mk).forEach((f) => f());
      expect(w.engines!.query(w, 300, 100, 500).map((e) => e.uid)).toEqual([3, 5, 7]);
    }
  });
  it('gần hơn thắng dù uid lớn', () => {
    const w = mkWorld({ lanes: [] });
    addEnemy(w, 1, 300, 300);
    addEnemy(w, 9, 300, 150);
    expect(w.engines!.query(w, 300, 100, 500)[0]!.uid).toBe(9);
  });
  it('không quét mọi quái: 200 quái, tầm nhỏ chỉ quét vài ô', () => {
    const w = mkWorld({ lanes: [] });
    for (let i = 0; i < 200; i++) addEnemy(w, i + 1, 200 + (i % 50) * 40, 150 + Math.floor(i / 50) * 40);
    const before = w.engines!.stats.cells;
    w.engines!.query(w, 300, 150, 128);
    expect(w.engines!.stats.cells - before).toBeLessThan(10);
  });
  it('AC-2-6: cùng seed, cùng đầu vào → băm nhật ký giống 5/5 seed', () => {
    const hash = (seed: string) => {
      log.length = 0;
      const w = mkWorld({ lanes: [] }, 3, seed);
      for (let i = 0; i < 30; i++) addEnemy(w, i + 1, 200 + ((i * 37) % 11) * 50, 150 + ((i * 53) % 7) * 50);
      for (let t = 0; t < 600; t++) {
        if (t % 5 === 0) for (let s = 0; s < 3; s++) w.engines!.enqueue({ seat: s, kind: 'tlog', uid: 0, x: 100 + t, y: 100 + s * 30, depth: 0, power: 1 });
        idle(w);
      }
      return createHash('sha256').update(log.join(',')).digest('hex');
    };
    for (const s of ['s1', 's2', 's3', 's4', 's5']) expect(hash(s)).toBe(hash(s));
  });
});
