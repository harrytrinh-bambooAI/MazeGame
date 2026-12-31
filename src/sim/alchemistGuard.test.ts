// S97-13 C3 (TECH-DUOC-SI-097 §4 G1/G2/G3/G4): ván không có Dược Sĩ chạy mọi kịch bản golden thì không bao giờ vào nhánh độc / buff;
// số lượt rng của hai lần chạy giống nhau (vòng nhịp độc không chạy, không rút rng).
import { describe, expect, it } from 'vitest';
import { buildWorld, SCENARIOS, scriptedInput } from './golden/scenarios';
import { NO_INPUT } from './types';

const TICKS = 600;
const run = (id: string) => {
  const sc = SCENARIOS.find((s) => s.id === id)!;
  const w = buildWorld(sc, 1);
  const input = scriptedInput(sc.seed);
  let bad = 0;
  for (let t = 0; t < TICKS; t++) {
    w.step({ ...NO_INPUT, ...input(t) });
    if (w.anyPoison || w.boss?.poisonUntil || w.boss?.poisonStacks) bad++;
    for (const h of w.heroes) if (h.alchBuff.length !== 0 || h.alchAmt('damage', w.time) !== 0 || h.alchAmt('speed', w.time) !== 0 || h.alchAmt('def', w.time) !== 0) bad++;
    for (const e of w.enemies) if (e.poisonUntil !== 0 || e.poisonStacks !== 0 || e.poisonDmg !== 0 || e.slowUntil !== 0 || e.slowMul !== 1) bad++;
  }
  return { bad, rng: JSON.stringify(w.rng) };
};

describe('alchemistGuard · nghề cũ không chạm đường độc', () => {
  it.each(SCENARIOS.map((s) => s.id))('%s · mỗi tick: anyPoison=false, mọi quái poison*=0 và không chậm, mọi bé alchBuff rỗng; hai lần chạy cùng trạng thái rng', (id) => {
    const a = run(id);
    expect(a.bad).toBe(0);
    expect(run(id).rng).toBe(a.rng);
  });
});
