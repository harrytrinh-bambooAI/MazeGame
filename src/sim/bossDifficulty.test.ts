// BOSS-DIFFICULTY (K-251227-220): Dễ = số live 0.7.9 không đổi; Vừa (hard) / Khó (very_hard) = bảng combat.bossDifficulty, thay hệ số makeHard cũ.
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const BD = content.combat.bossDifficulty;
const LR = content.combat.liveRules;
const REGIONS = [['forest', 10], ['crystal_mine', 20], ['mist_swamp', 30], ['gear_citadel', 40], ['sun_moon_castle', 50]] as const;
const mk = (region: string, lv: number, d: 'medium' | 'hard' | 'very_hard', n: number, live = true) => {
  const level = resolveLevel(content, d === 'medium' ? `boss:${region}` : `boss:${region}|d=${d}`, lv, undefined, n).level;
  const stats = referenceHeroStats(content, 'guardian', lv, undefined, undefined, true);
  const seat = { stats, petId: null, kit: kitCombat(content, 'guardian', lv) };
  return new World(level, content, { seed: 'bd', classKit: true, creepLive: live, ...(n === 1 ? { heroStats: stats, heroKit: seat.kit } : { party: Array.from({ length: n }, () => seat) }) });
};

describe('bossDifficulty: hệ số theo mức (5 boss × 1–3 người)', () => {
  for (const [region, lv] of REGIONS)
    for (const n of [1, 2, 3])
      for (const d of ['hard', 'very_hard'] as const)
        it(`${region} n=${n} ${d}: máu/công = Dễ × bảng (±1%), ‼️ ≥ 1200 ms, số đòn chí tử theo bảng`, () => {
          const easy = mk(region, lv, 'medium', n).boss!;
          const b = mk(region, lv, d, n).boss!;
          expect(b.maxHp / easy.maxHp).toBeGreaterThan(BD[d]!.hp * 0.99);
          expect(b.maxHp / easy.maxHp).toBeLessThan(BD[d]!.hp * 1.01);
          expect(b.atk / easy.atk).toBeGreaterThan(BD[d]!.atk * 0.99);
          expect(b.atk / easy.atk).toBeLessThan(BD[d]!.atk * 1.01);
          expect(b.live!.lethalMs).toBe(BD[d]!.lethalMs);
          expect(b.live!.lethalMs).toBeGreaterThanOrEqual(1200);
          expect([b.ults.count, b.ults.conc]).toEqual(BD[d]!.ults[n - 1]);
          expect(b.ults.conc).toBeLessThanOrEqual(2);
        });
  it('Dễ giữ số live 0.7.9: máu ×liveRules.bossHp, lethalMs 1800, 1 đòn chí tử / 1 vòng', () => {
    const off = mk('forest', 10, 'medium', 1, false).boss!;
    const on = mk('forest', 10, 'medium', 1).boss!;
    expect(on.maxHp).toBe(Math.round(off.maxHp * LR.bossHp));
    expect(on.live!.lethalMs).toBe(LR.lethalMs);
    expect(on.live!.teleMul).toBe(1);
    expect([on.ults.count, on.ults.conc]).toEqual([1, 1]);
  });
  it('cờ tắt: Khó/Vừa giữ hệ số makeHard cũ (golden không đổi)', () => {
    const off = mk('forest', 10, 'medium', 1, false).boss!;
    const hard = mk('forest', 10, 'hard', 1, false).boss!;
    const vh = mk('forest', 10, 'very_hard', 1, false).boss!;
    expect(hard.atk / off.atk).toBeCloseTo(1.1, 1);
    expect(vh.maxHp / off.maxHp).toBeCloseTo(1.1, 1);
    expect(hard.live).toBeNull();
  });
  it('Khó, 2 người: 2 vòng chí tử cuối pha, 1 vòng dưới chân bé; đứng yên giữa phòng chết, né sống', () => {
    for (const dodge of [false, true]) {
      const w = mk('forest', 10, 'very_hard', 2);
      const b = w.boss!;
      w.heroes.forEach((h, i) => (h.pos = { x: b.pos.x + 60 + i * 30, y: b.pos.y }));
      w.drainEvents();
      b.set('phase_change', w.time, b.spec.phaseChangeMs + (b.live?.phaseMs ?? 0) + (b.ults.count - 1) * b.ultGap);
      let lethalWarns = 0;
      let downs = 0;
      for (let t = 0; t < 4500; t += STEP_MS) {
        w.step(NO_INPUT);
        for (const e of w.drainEvents()) {
          if (e.type === 'telegraph' && e.lethal) {
            lethalWarns++;
            // né: sau mỗi vòng đỏ báo, chạy sang chỗ mới cách xa mọi vòng đã báo
            if (dodge) for (const h of w.heroes) h.pos = { x: b.pos.x + 60 + LR.bossPhaseLethalRadius * 2.5 * lethalWarns, y: b.pos.y + 40 * h.seat };
          }
          if (e.type === 'heroDown') downs++;
        }
        if (b.state === 'recover') break;
      }
      expect(lethalWarns).toBe(2);
      if (dodge) expect(downs).toBe(0);
      else expect(downs).toBeGreaterThan(0);
    }
  });
});
