// US-091-1 · AC-091-1-2 (TC-091-1-2): không truyền `engines` → `world.engines === null`, không cấp bộ nhớ, không vào nhánh cỗ máy.
import { Engines } from './index';
import { addEnemy, idle, mkWorld, strike } from './testkit';

describe('cờ WorldOptions.engines', () => {
  it('không truyền: engines === null suốt 3600 tick, 3 bé', () => {
    const w = mkWorld(undefined, 3);
    expect(w.engines).toBeNull();
    const e = addEnemy(w, 1, 600, 300);
    const spy = vi.spyOn(Engines.prototype, 'onHit');
    for (let i = 0; i < 3600; i++) {
      if (i % 60 === 0) strike(w, e, i % 3);
      idle(w);
    }
    expect(w.engines).toBeNull();
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
  it('có truyền: engines là Engines, hàng đợi rỗng', () => {
    const w = mkWorld({ lanes: [] });
    expect(w.engines).toBeInstanceOf(Engines);
    expect(w.engines!.queues.length).toBe(0);
    expect(w.engines!.stacks.size).toBe(0);
  });
});
