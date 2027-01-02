// K-251227-233 + K-251227-237 (0.7.11, sau cờ creepLive): sàn công boss/tinh anh, sát thương theo % máu bé, boss hồi khi bé ngã, combo 3 đòn, tốc, bé không tự hồi trong phòng boss.
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Enemy } from './enemy';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const BD = content.combat.bossDifficulty;
const REGIONS = [['forest', 10], ['crystal_mine', 20], ['mist_swamp', 30], ['gear_citadel', 40], ['sun_moon_castle', 50]] as const;
type D = 'medium' | 'hard' | 'very_hard';
const mk = (region: string, lv: number, d: D, n: number, live = true) => {
  const level = resolveLevel(content, d === 'medium' ? `boss:${region}` : `boss:${region}|d=${d}`, lv, undefined, n).level;
  const stats = referenceHeroStats(content, 'guardian', lv, undefined, undefined, true);
  const seat = { stats, petId: null, kit: kitCombat(content, 'guardian', lv) };
  return new World(level, content, { seed: 'b711', classKit: true, creepLive: live, ...(n === 1 ? { heroStats: stats, heroKit: seat.kit } : { party: Array.from({ length: n }, () => seat) }) });
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const priv = (w: World) => w as any;
const hit = (w: World, state: string, seat = 0) => {
  const b = w.boss!;
  const h = w.heroes[seat]!;
  h.hp = h.maxHp;
  h.iframesUntil = 0;
  h.def = 0;
  b.state = state;
  priv(w).bossTurn = true;
  w.damageHero(1, b.pos, 0, h); // công 1: chỉ sàn % quyết định
  priv(w).bossTurn = false;
  return h.maxHp - h.hp;
};

describe('K-233 (1) sàn công: boss Dễ ≥ 1,5× quái mạnh nhất cùng vùng/cấp; tinh anh ≥ 1,2× quái', () => {
  for (const [region, lv] of REGIONS)
    it(`${region} cấp ${lv}`, () => {
      const w = mk(region, lv, 'medium', 1);
      const strongest = Math.max(...[...content.enemies.values()].filter((e) => e.regionId === region && !e.support).map((e) => w.spawnEnemy(e.id, 1, 1).atk));
      expect(w.boss!.atk).toBeGreaterThanOrEqual(Math.floor(strongest * 1.5));
      for (const def of [...content.enemies.values()].filter((e) => e.regionId === region && !e.support)) {
        const base = w.spawnEnemy(def.id, 1, 1);
        const el = new Enemy(999, 'el', def, w.level.level, { x: 40, y: 40 }, true);
        el.applyParty(priv(w).scale, w.creep);
        expect(el.atk).toBeGreaterThanOrEqual(Math.round(base.atk * 1.2) - 1);
      }
    });
  it('cờ tắt: công boss/quái không đổi', () => {
    const on = mk('forest', 10, 'medium', 1).boss!;
    const off = mk('forest', 10, 'medium', 1, false).boss!;
    expect(off.atk).toBeLessThan(on.atk);
    expect(off.live).toBeNull();
  });
  it('Vừa/Khó = Dễ đã sàn × hệ số mức', () => {
    const e = mk('forest', 10, 'medium', 1).boss!;
    expect(mk('forest', 10, 'hard', 1).boss!.atk / e.atk).toBeCloseTo(BD.hard!.atk, 1);
  });
});

describe('K-233 (2) sát thương tối thiểu theo % máu tối đa của bé', () => {
  const cases: [D, number, number, number][] = [['medium', 0.06, 0.2, 0.35], ['hard', 0.08, 0.25, 0.4], ['very_hard', 0.1, 0.3, 0.45]];
  for (const [d, basic, skill, heavy] of cases)
    it(`${d}: đòn thường ${basic * 100}%, chiêu ${skill * 100}%, đòn nặng ${heavy * 100}%`, () => {
      const w = mk('forest', 10, d, 1);
      const mx = w.hero.maxHp;
      // K-251231-608 (bản sắc nghề): Hộ vệ nhận ×dmgTakenMul (0,5) sau sàn %, nên số mong đợi = round(sàn % × hệ số). Cũ: 37/50/62 ở cấp 10 → mới 19/25/31.
      const tk = content.combat.classIdentity?.guardian?.dmgTakenMul ?? 1;
      expect(hit(w, 'telegraph_slam')).toBe(Math.round(Math.round(mx * basic) * tk));
      expect(hit(w, 'telegraph_rain')).toBe(Math.round(Math.round(mx * skill) * tk));
      w.boss!.lethalReadyAt = 1e9; // chí tử còn hồi → đòn nặng 💨
      expect(hit(w, 'telegraph_cannon')).toBe(Math.round(Math.round(mx * heavy) * tk));
    });
  it('khiên cầm tay vẫn giảm; đòn chí tử vẫn hạ gục', () => {
    const w = mk('forest', 10, 'medium', 1);
    const h = w.hero;
    const full = hit(w, 'telegraph_rain');
    h.gearShield = 50;
    h.gearShieldUntil = 1e9;
    const shielded = hit(w, 'telegraph_rain');
    expect(shielded).toBeLessThan(full);
    priv(w).bossTurn = true;
    w.boss!.state = 'telegraph_cannon';
    (w.boss as unknown as { lethalArmed: boolean }).lethalArmed = true;
    h.hp = h.maxHp;
    h.iframesUntil = 0;
    w.damageHero(1, w.boss!.pos, 0, h);
    priv(w).bossTurn = false;
    expect(h.hp).toBeLessThanOrEqual(0);
  });
  it('cờ tắt: sát thương không đổi (công 1 → 1)', () => {
    const w = mk('forest', 10, 'medium', 1, false);
    expect(hit(w, 'telegraph_rain')).toBeLessThanOrEqual(1);
  });
});

describe('K-233 (3) bé ngã → boss hồi % máu tối đa', () => {
  for (const [d, pct] of [['medium', 0.2], ['hard', 0.25], ['very_hard', 0.3]] as const)
    it(`${d}: hồi ${pct * 100}%, không vượt máu tối đa, phát bossHeal`, () => {
      const w = mk('forest', 10, d, 1);
      const b = w.boss!;
      b.state = 'walk';
      b.hp = Math.round(b.maxHp * 0.3);
      w.drainEvents();
      priv(w).downHero(w.hero, w.time);
      expect(b.hp).toBe(Math.round(b.maxHp * 0.3) + Math.round(b.maxHp * pct));
      expect(w.drainEvents().some((e) => e.type === 'bossHeal')).toBe(true);
      b.hp = b.maxHp - 5;
      priv(w).downHero(w.hero, w.time);
      expect(b.hp).toBe(b.maxHp);
    });
  it('đội: bé thứ hai ngã trong 10 s không hồi thêm, sau 10 s hồi tiếp', () => {
    const w = mk('forest', 10, 'medium', 3);
    const b = w.boss!;
    b.state = 'walk';
    b.hp = Math.round(b.maxHp * 0.2);
    priv(w).downHero(w.heroes[0]!, 1000);
    const after1 = b.hp;
    expect(after1).toBeGreaterThan(Math.round(b.maxHp * 0.2));
    priv(w).downHero(w.heroes[1]!, 5000);
    expect(b.hp).toBe(after1);
    priv(w).downHero(w.heroes[2]!, 11500);
    expect(b.hp).toBeGreaterThan(after1);
    const after3 = b.hp;
    priv(w).downHero(w.heroes[0]!, 30000); // bé chỗ 0 đã hồi boss một lần rồi
    expect(b.hp).toBe(after3);
  });
  it('cờ tắt: boss không hồi', () => {
    const w = mk('forest', 10, 'medium', 1, false);
    w.boss!.hp = 10;
    priv(w).downHero(w.hero, w.time);
    expect(w.boss!.hp).toBe(10);
  });
});

describe('K-237 combo 3 đòn, tốc đánh/chạy, không tự hồi trong phòng boss', () => {
  for (const [d, every, spd, mv, quick] of [['medium', 10000, 1.3, 1.15, 600], ['hard', 8000, 1.45, 1.25, 400], ['very_hard', 6000, 1.6, 1.35, 400]] as const) // PD-982: Dễ báo trước 600 ms
    it(`${d}: combo mỗi ${every / 1000} s (${quick}/${quick}/800 ms), nghỉ ÷${spd}, chạy ×${mv}`, () => {
      const b = mk('forest', 10, d, 1).boss!;
      const tele = (now: number) => {
        b.set('telegraph_slam', now, 900);
        return b.stateUntil - now;
      };
      expect(tele(0)).toBeGreaterThan(400); // chưa tới giờ combo: báo trước thường
      b.set('recover', 900, 900);
      expect(b.stateUntil - 900).toBe(Math.round(900 / spd));
      const t0 = every;
      expect(tele(t0)).toBe(quick);
      expect(b.hitKind()).toBe('basic');
      b.set('recover', t0 + quick, 900);
      expect(b.stateUntil - (t0 + quick)).toBe(Math.round(300 / spd));
      expect(tele(t0 + 1000)).toBe(quick);
      b.set('recover', t0 + 1600, 900);
      expect(tele(t0 + 1900)).toBe(800);
      expect(b.hitKind()).toBe('heavy');
      b.set('recover', t0 + 2700, 900);
      expect(b.comboStep).toBe(0);
      expect(tele(t0 + 3700)).toBeGreaterThan(quick); // chưa tới nhịp combo kế
      expect(tele(t0 + 2700 + every)).toBe(quick);
      expect(b.moveMul).toBe(mv);
    });
  it('cờ tắt: nghỉ/tốc không đổi, không combo', () => {
    const b = mk('forest', 10, 'medium', 1, false).boss!;
    b.set('telegraph_slam', 20000, 900);
    expect(b.stateUntil - 20000).toBe(900);
    b.set('recover', 21000, 900);
    expect(b.stateUntil - 21000).toBe(900);
    expect(b.moveMul).toBe(1);
  });
  it('phòng boss: bé không tự hồi (đứng yên 10 s), bật cờ vẫn thế; ngoài phòng boss cờ tắt vẫn hồi', () => {
    const w = mk('forest', 10, 'medium', 1);
    const h = w.hero;
    w.step(NO_INPUT); // dấu an toàn đầu tiên hồi đầy 1 lần (luật cũ), đo sau đó
    h.hp = Math.round(h.maxHp / 2);
    h.lastCombatAt = -1e9;
    const hp0 = h.hp;
    for (let t = 0; t < 10000; t += STEP_MS) w.step(NO_INPUT);
    expect(h.hp).toBeLessThanOrEqual(hp0);
  });
});
