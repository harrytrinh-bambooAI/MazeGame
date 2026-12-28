// US-091-2 · AC-091-2-4 (TC-091-2-4): vòng chéo A→B→A dừng ở depth 4; không đệ quy, không vòng vô hạn.
import { registerEngine } from './index';
import type { Activation } from './types';
import { idle, mkWorld } from './testkit';

const depths: number[] = [];
registerEngine('ta', { run: (en, _w, a) => { depths.push(a.depth); en.enqueue({ ...a, kind: 'tb' }, a); } });
registerEngine('tb', { run: (en, _w, a) => { depths.push(a.depth); en.enqueue({ ...a, kind: 'ta' }, a); } });

describe('depth chéo', () => {
  it('depth tăng 1 mỗi lần chéo; > 4 bị bỏ; dừng sau 5 kích hoạt, không ngoại lệ trong 10 000 tick', () => {
    const w = mkWorld({ lanes: [] });
    w.engines!.enqueue({ seat: 0, kind: 'ta', uid: 0, x: 0, y: 0, depth: 0, power: 1 } as Activation);
    for (let i = 0; i < 600; i++) idle(w);
    expect(depths).toEqual([0, 1, 2, 3, 4]);
    expect(w.engines!.stats.dropped).toBe(1);
    for (let i = 0; i < 9400; i++) idle(w);
    expect(depths.length).toBe(5);
  }, 60_000);
  it('cùng động cơ nối tiếp (LAN) không tăng depth', () => {
    const w = mkWorld({ lanes: [] });
    expect(w.engines!.enqueue({ seat: 0, kind: 'ta', uid: 0, x: 0, y: 0, depth: 0, power: 1 }, { seat: 0, kind: 'ta', uid: 0, x: 0, y: 0, depth: 3, power: 1 })).toBe(true);
    expect(w.engines!.queues[0]![0]!.depth).toBe(3);
  });
});
