// GT-10 (K-251231-994): thời gian mỗi bước `World.step` của tổ 3 Gọi Thú so với tổ 3 nghề cũ, cùng màn đông nhất, bot lái. Chỉ chạy khi BENCH=1:
// `BENCH=1 npx vitest run src/sim/botBeastmaster.bench.test.ts --pool=forks --maxWorkers=1` (nên đo lúc máy rảnh; ghi tải máy kèm số).
import { appendFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { kitSkillsFor } from '@/domain/character/classKit';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

const content = getContent();
const LV = content.regionById.get('sun_moon_castle')!.levelRange![1];
const LEVEL = 'gen:sun_moon_castle:sz0'; // màn nhiều quái nhất (như beastNetSize / K-915)
const TICKS = 1200; // 20 giây chơi: đủ một vòng gọi thú
const REPS = 3;
const OLD = [['guardian', 'sword'], ['ranger', 'bow'], ['mage', 'wand'], ['assassin', 'dagger'], ['alchemist', 'flask']] as const;
const NEW = [['beastmaster', 'whistle'], ['beastmaster', 'beaststaff'], ['beastmaster', 'vinewhip']] as const;

/** `crowd`: dồn mọi quái quanh đội, quái không chết và bé luôn đầy máu, mana, để mọi nghề đo trên cùng số quái. */
const measure = (cls: ClassId, weapon: string, crowd: boolean) => {
  const level = resolveLevel(content, LEVEL, LV, undefined, 3).level;
  const seat = { stats: referenceHeroStats(content, cls, LV, undefined, undefined, true), gear: referenceHeroGear(content, cls, LV), weapon: weapon as never, skills: kitSkillsFor(content, cls, LV, undefined, weapon) };
  const w = new World(level, content, { seed: 'gt10', classKit: true, creepLive: true, foeRespawn: true, party: [seat, seat, seat] });
  const bots = w.heroes.map((_, i) => new Bot(w, i));
  if (crowd)
    w.enemies.forEach((e, i) => {
      e.pos.x = w.heroes[0]!.pos.x + ((i % 12) - 6) * 24;
      e.pos.y = w.heroes[0]!.pos.y + ((Math.floor(i / 12) % 8) - 4) * 24;
      e.aggro = true;
      e.hp = 1e9;
    });
  let t = 0;
  let beasts = 0;
  let shots = 0;
  for (let i = 0; i < TICKS; i++) {
    const inputs = bots.map((b) => b.input());
    if (crowd) for (const h of w.heroes) (h.hp = h.maxHp), (h.mana = h.maxMana);
    const t0 = performance.now();
    w.step(inputs);
    t += performance.now() - t0;
    w.drainEvents();
    beasts = Math.max(beasts, w.beasts.length);
    shots = Math.max(shots, w.heroShots.length);
  }
  return { us: (t / TICKS) * 1000, beasts, shots, foes: w.enemies.filter((e) => e.alive).length };
};

describe.runIf(process.env.BENCH === '1')('GT-10 bench · thời gian mỗi bước, tổ 3', () => {
  it.each([true, false])('dồn quái: %s', (crowd) => {
    const all = [...OLD, ...NEW];
    const got = new Map<string, ReturnType<typeof measure>[]>();
    // Xen kẽ các nghề trong mỗi vòng để tải máy đổi theo giờ chia đều; vòng đầu làm nóng, bỏ.
    for (let rep = 0; rep <= REPS; rep++)
      for (const [cls, weapon] of all) {
        const m = measure(cls, weapon, crowd);
        if (process.env.BENCH_OUT) appendFileSync(process.env.BENCH_OUT, `${crowd} ${rep} ${cls} ${weapon} ${m.us.toFixed(0)} µs thú=${m.beasts} đạn=${m.shots} quái=${m.foes} tải=${loadavg()[0]!.toFixed(0)}\n`);
        const k = `${cls} ${weapon}`;
        if (rep) got.set(k, [...(got.get(k) ?? []), m]);
      }
    const med = (k: string) => got.get(k)!.map((m) => m.us).sort((a, b) => a - b)[REPS >> 1]!;
    const oldMax = Math.max(...OLD.map(([c, wp]) => med(`${c} ${wp}`)));
    console.log(`[GT-10] dồn quái ${crowd} · tải máy ${loadavg().map((x) => x.toFixed(0)).join('/')} · nghề cũ chậm nhất ${oldMax.toFixed(0)} µs`);
    for (const [k, ms] of got) console.log(`[GT-10]   ${k}: giữa ${med(k).toFixed(0)} µs · min ${Math.min(...ms.map((m) => m.us)).toFixed(0)} µs · thú ≤ ${ms[0]!.beasts} · đạn ≤ ${ms[0]!.shots} · quái còn ${ms[0]!.foes} · so chậm nhất ${((med(k) / oldMax - 1) * 100).toFixed(0)} %`);
    expect(got.size).toBe(all.length);
  }, 600_000);
});
