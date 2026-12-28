// AC-091-13-3: trần hạt chỉ ở lớp vẽ → cùng ván, trần bật / tắt, băm trạng thái sim giống từng bit.
import { addEnemy, idle, mkWorld, strike } from '@/sim/engines/testkit';
import { hashString, partyStateKey } from '@/sim/golden/scenarios';
import { EngineParticleBudget, ENGINE_PARTICLE_CAP, tierFx } from './engineFx';

/** Chạy một ván có LAN + 6 quái, mỗi khung "vẽ" các đòn cỗ máy qua `budget` (nếu có). Trả băm sim + tổng hạt vẽ. */
function run(budget: EngineParticleBudget | null) {
  const w = mkWorld({ lanes: [{ kind: 'spread', params: { jumps: 6, growMul: 1.3, decay: 0.05, range: 8 } }] });
  const list = [1, 2, 3, 4, 5, 6].map((u) => addEnemy(w, u, 300 + u * 30, 300));
  const hashes: number[] = [];
  let drawn = 0;
  for (let i = 0; i < 120; i++) {
    if (i % 20 === 0) strike(w, list[0]!);
    idle(w);
    budget?.beginFrame();
    for (const ev of w.drainEvents()) if (ev.type === 'enemyHit' && ev.eng && budget) drawn += budget.take(tierFx(4).particles * 10);
    if (i % 10 === 9) hashes.push(hashString(partyStateKey(w)));
  }
  return { hashes, drawn };
}

describe('trần hạt không đổi kết quả sim (AC-091-13-3)', () => {
  it('trần 60 bật / trần rất lớn / không vẽ: băm sim giống nhau; chỉ số hạt vẽ khác', () => {
    const capped = run(new EngineParticleBudget(ENGINE_PARTICLE_CAP));
    const loose = run(new EngineParticleBudget(1e9));
    const none = run(null);
    expect(capped.hashes).toEqual(none.hashes);
    expect(loose.hashes).toEqual(none.hashes);
    expect(capped.drawn).toBeGreaterThan(0);
    expect(capped.drawn).toBeLessThan(loose.drawn);
  });
});
