// K-251227-234 (0.7.12, sau cờ creepLive): 🛡 Gọi giáp + hồi máu khi yên của boss.
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from './resolveLevel';
import { STEP_MS, World } from './world';

const content = getContent();
const BD = content.combat.bossDifficulty;
type D = 'medium' | 'hard' | 'very_hard';
const mk = (d: D, live = true) => {
  const level = resolveLevel(content, d === 'medium' ? 'boss:forest' : `boss:forest|d=${d}`, 10, undefined, 1).level;
  const stats = referenceHeroStats(content, 'guardian', 10, undefined, undefined, true);
  return new World(level, content, { seed: 'b712', classKit: true, creepLive: live, heroStats: stats, heroKit: kitCombat(content, 'guardian', 10) });
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const live = (b: unknown, w: World) => (b as any).updateLive(w, STEP_MS);
/** Tiến `ms` giả lập, trả về sự kiện boss thu được. */
const run = (w: World, ms: number) => {
  const ev: { type: string; state?: string; amount?: number }[] = [];
  for (let i = 0, n = Math.round(ms / STEP_MS); i < n; i++) {
    w.time += STEP_MS;
    live(w.boss, w);
    ev.push(...(w.drainEvents() as typeof ev));
  }
  return ev;
};
const awake = (d: D, live_ = true) => {
  const w = mk(d, live_);
  const b = w.boss!;
  b.state = 'idle';
  live(b, w); // mốc đầu: hồi chiêu giáp tính từ lúc thức
  return { w, b };
};
const LEVELS = [['medium', 1000, 35000, 0.0025], ['hard', 2500, 17000, 0.02], ['very_hard', 3000, 14000, 0.03]] as const;

describe('K-234 (1) 🛡 Gọi giáp', () => {
  for (const [d, ms, cd] of LEVELS)
    it(`${d}: số liệu ${ms} ms / hồi ${cd} ms, báo trước ${BD[d]!.armorWarnMs} ms`, () => {
      expect(BD[d]!.armorMs).toBe(ms);
      expect(BD[d]!.armorCdMs).toBe(cd);
      const warn = BD[d]!.armorWarnMs;
      expect(warn).toBe(d === 'medium' ? 800 : 600);
      const { w, b } = awake(d);
      const t0 = w.time;
      let ev = run(w, cd - 2 * STEP_MS);
      expect(ev.some((e) => e.type === 'bossArmor')).toBe(false);
      expect(b.invulnerable).toBe(false);
      ev = run(w, 3 * STEP_MS);
      expect(ev.find((e) => e.type === 'bossArmor')?.state).toBe('warn');
      expect(b.armorOn).toBe(false);
      expect(b.invulnerable).toBe(false); // đang báo trước: còn nhận sát thương
      ev = run(w, warn + 2 * STEP_MS);
      expect(ev.find((e) => e.type === 'bossArmor')?.state).toBe('on');
      expect(b.armorOn).toBe(true);
      expect(b.invulnerable).toBe(true);
      const onAt = w.time;
      expect(onAt - t0).toBeGreaterThanOrEqual(cd + warn);
      ev = run(w, ms - 4 * STEP_MS);
      expect(b.armorOn).toBe(true);
      ev = run(w, 8 * STEP_MS);
      expect(ev.some((e) => e.type === 'bossArmor' && e.state === 'off')).toBe(true);
      expect(b.armorOn).toBe(false);
      // hồi chiêu tính từ lúc hết giáp: chưa tới thì không báo trước lần nữa
      ev = run(w, cd - 20 * STEP_MS);
      expect(ev.some((e) => e.type === 'bossArmor' && e.state === 'warn')).toBe(false);
      ev = run(w, 40 * STEP_MS);
      expect(ev.some((e) => e.type === 'bossArmor' && e.state === 'warn')).toBe(true);
    });
  it('trúng đòn khi giáp bật = 0 sát thương, hết giáp nhận lại', () => {
    const { w, b } = awake('medium');
    run(w, BD.medium!.armorCdMs + BD.medium!.armorWarnMs + 2 * STEP_MS);
    expect(b.armorOn).toBe(true);
    const hp = b.hp;
    expect(b.takeHit(w, 99999)).toBe(0);
    expect(b.hp).toBe(hp);
    run(w, BD.medium!.armorMs + 4 * STEP_MS);
    expect(b.takeHit(w, 50)).toBeGreaterThan(0);
  });
  it('không gọi giáp khi đang bất tử chuyển pha', () => {
    const { w, b } = awake('medium');
    run(w, BD.medium!.armorCdMs - 6 * STEP_MS);
    b.state = 'phase_change';
    const ev = run(w, 3000);
    expect(ev.some((e) => e.type === 'bossArmor')).toBe(false);
    expect(b.armorOn).toBe(false);
  });
  it('cờ tắt: không giáp, không hồi', () => {
    const { w, b } = awake('medium', false);
    expect(b.live).toBeNull();
    const ev = run(w, 30000);
    expect(ev.some((e) => e.type === 'bossArmor' || e.type === 'bossRegen')).toBe(false);
  });
});

describe('K-234 (2) hồi máu khi yên', () => {
  for (const [d, , , pct] of LEVELS)
    it(`${d}: ${pct * 100}%/s sau ${BD[d]!.idleHealAfterMs} ms không nhận sát thương`, () => {
      const after = BD[d]!.idleHealAfterMs;
      const { w, b } = awake(d);
      b.hp = Math.round(b.maxHp * 0.5);
      const hp0 = b.hp;
      let ev = run(w, after - 100);
      expect(b.hp).toBe(hp0); // chưa đủ thời gian yên
      ev = run(w, 1100); // qua mốc 3 s, đúng ~1 s hồi
      expect(b.hp).toBeGreaterThan(hp0);
      expect(b.hp - hp0).toBeGreaterThanOrEqual(Math.round(b.maxHp * pct * 0.9));
      expect(b.hp - hp0).toBeLessThanOrEqual(Math.round(b.maxHp * pct * 1.3));
      expect(ev.some((e) => e.type === 'bossRegen')).toBe(true);
    });
  it('mức Dễ < Vừa < Khó theo tốc độ hồi', () => {
    const got = (['medium', 'hard', 'very_hard'] as const).map((d) => {
      const { w, b } = awake(d);
      b.hp = Math.round(b.maxHp * 0.5);
      const f = b.hp / b.maxHp;
      run(w, 5000);
      return b.hp / b.maxHp - f;
    });
    expect(got[0]!).toBeLessThan(got[1]!);
    expect(got[1]!).toBeLessThan(got[2]!);
  });
  it('trúng đòn → dừng ngay, lại đợi đủ 3 s', () => {
    const { w, b } = awake('very_hard');
    b.hp = Math.round(b.maxHp * 0.5);
    run(w, 5000);
    const hpA = b.hp;
    expect(hpA).toBeGreaterThan(Math.round(b.maxHp * 0.5));
    expect(b.takeHit(w, 10)).toBeGreaterThan(0);
    const hpB = b.hp;
    run(w, 2900);
    expect(b.hp).toBe(hpB);
    run(w, 1100);
    expect(b.hp).toBeGreaterThan(hpB);
  });
  it('đòn bị giáp chặn (0 sát thương) không tính là trúng', () => {
    const { w, b } = awake('medium');
    run(w, BD.medium!.armorCdMs + BD.medium!.armorWarnMs + 2 * STEP_MS);
    expect(b.armorOn).toBe(true);
    b.hp = Math.round(b.maxHp * 0.5);
    run(w, 200);
    const hp = b.hp;
    expect(b.takeHit(w, 10)).toBe(0); // giáp chặn
    run(w, 400);
    expect(b.armorOn).toBe(true);
    expect(b.hp).toBeGreaterThan(hp);
  });
  it('không vượt máu tối đa', () => {
    const { w, b } = awake('very_hard');
    b.hp = b.maxHp - 3;
    run(w, 6000);
    expect(b.hp).toBe(b.maxHp);
  });
});
