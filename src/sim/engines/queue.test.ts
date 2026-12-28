// US-091-2 · AC-091-2-1..3 (TC-091-2-1..3): hàng đợi ≤ 8 / tick / bé, ≤ 64 / giây / bé, dư dời sang tick sau.
import { ENGINE_CAP, registerEngine } from './index';
import type { Activation } from './types';
import { idle, mkWorld } from './testkit';

const seen: number[] = [];
registerEngine('q', { run: (_en, _w, a) => void seen.push(a.seat) });
const act = (seat: number): Activation => ({ seat, kind: 'q', uid: 0, x: 0, y: 0, depth: 0, power: 1 });
const reset = () => (seen.length = 0);
const processedBy = (seat: number) => seen.filter((s) => s === seat).length;

describe('hàng đợi kích hoạt', () => {
  it('trần là 8 / tick / bé và 64 / giây', () => expect([ENGINE_CAP.perTick, ENGINE_CAP.perSecond, ENGINE_CAP.maxDepth]).toEqual([8, 64, 4]));
  it('AC-2-1: 20 kích hoạt → tick 1 xử 8 (còn 12), tick 2 xử 8 (còn 4), tick 3 xử 4 (còn 0)', () => {
    reset();
    const w = mkWorld({ lanes: [] });
    for (let i = 0; i < 20; i++) w.engines!.enqueue(act(0));
    const got: number[][] = [];
    for (let t = 0; t < 3; t++) {
      idle(w);
      got.push([w.engines!.tickProcessed[0]!, w.engines!.queues[0]!.length]);
    }
    expect(got).toEqual([[8, 12], [8, 4], [4, 0]]);
    expect(seen.length).toBe(20);
  });
  it.each([2, 3])('AC-2-2: %i bé × 20 → mỗi bé 8, tổng 8 × số bé, dư còn nguyên', (n) => {
    reset();
    const w = mkWorld({ lanes: [] }, n);
    for (let s = 0; s < n; s++) for (let i = 0; i < 20; i++) w.engines!.enqueue(act(s));
    idle(w);
    for (let s = 0; s < n; s++) expect([processedBy(s), w.engines!.queues[s]!.length]).toEqual([8, 12]);
    expect(seen.length).toBe(8 * n);
  });
  it('AC-2-3: sinh 20 / tick trong 2 giây → mỗi giây ≤ 64, phần dư nằm trong hàng đợi', () => {
    reset();
    const w = mkWorld({ lanes: [] });
    let made = 0;
    const bySec = new Map<number, number>();
    for (let t = 1; t <= 120; t++) {
      for (let i = 0; i < 20; i++, made++) w.engines!.enqueue(act(0));
      const before = seen.length;
      idle(w);
      const sec = Math.floor(w.tick / 60);
      bySec.set(sec, (bySec.get(sec) ?? 0) + seen.length - before);
    }
    expect([...bySec.values()].every((n) => n <= 64)).toBe(true);
    expect(bySec.get(1)).toBe(64);
    expect(seen.length + w.engines!.queues[0]!.length).toBe(made);
  });
});
