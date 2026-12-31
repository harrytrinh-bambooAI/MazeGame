// K-251231-585 (Ben L5, TECH G1/G2): nghề cũ chạy mọi kịch bản golden thì không bao giờ ẩn, không backstab; số lượt rng của hai lần chạy giống nhau (đường nóng pickTarget giữ nguyên).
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
    for (const h of w.heroes) if (w.anyStealth || h.stealthUntil !== 0 || h.veilUntil !== 0 || h.backstabMul !== 0 || h.shadowJobs.length) bad++;
  }
  return { bad, rng: JSON.stringify(w.rng) };
};

describe('assassinGuard · 3 nghề cũ không chạm đường Sát Thủ', () => {
  it.each(SCENARIOS.map((s) => s.id))('%s · mỗi tick: anyStealth=false, stealthUntil=veilUntil=0, backstabMul=0, shadowJobs rỗng; hai lần chạy cùng trạng thái rng', (id) => {
    const a = run(id);
    expect(a.bad).toBe(0);
    expect(run(id).rng).toBe(a.rng);
  });
});
