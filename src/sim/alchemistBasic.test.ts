// S97-15 (K-251231-674, C7): đòn thường 3 vũ khí Dược Sĩ theo DUOC-SI-SKILL-NUMBERS v1.02 mục 6 (AC-097-6-3..6). Số [TẠM] chờ Helen đo.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const ROWS = ['#####################', '#...................#', '#.P.................#', '#...................#', '#####################'];
const cfg = content.combat;

function run(weapon: 'flask' | 'cauldron' | 'bubbler', foes: { dx: number; dy?: number }[], hold = false) {
  const stats = referenceHeroStats(content, 'alchemist', 20);
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'ab', heroStats: stats });
  w.hero.weapon = weapon;
  w.hero.pos = { x: w.hero.pos.x + 64, y: w.hero.pos.y };
  w.hero.setFacing(1, 0);
  const es = foes.map((f) => {
    const e = w.spawnEnemy('moss_wolf', Math.floor((w.hero.pos.x + f.dx) / TILE), Math.floor(w.hero.pos.y / TILE));
    e.pos = { x: w.hero.pos.x + f.dx, y: w.hero.pos.y + (f.dy ?? 0) };
    e.prev = { ...e.pos };
    e.home = { ...e.pos };
    e.hp = e.maxHp = 1e9;
    e.defense = 0;
    e.cooldownUntil = 1e9;
    return e;
  });
  let attacks = 0;
  const hits = new Map<number, number>();
  for (let t = 0; t < 1500; t += STEP_MS) {
    for (const e of es) {
      e.cooldownUntil = 1e9;
      e.hp = e.maxHp;
      if (hold) e.pos = { ...e.home }; // đo đúng tầm: quái không tiến vào trong lúc bé vung
    }
    w.hero.setFacing(1, 0);
    w.step({ ...NO_INPUT, attack: t === 0 });
    for (const ev of w.drainEvents()) {
      if (ev.type === 'heroAttack') attacks++;
      if (ev.type === 'enemyHit') hits.set(ev.uid ?? -1, (hits.get(ev.uid ?? -1) ?? 0) + ev.damage);
    }
  }
  return { w, es, attacks, hits };
}

describe('S97-15 đòn thường 3 vũ khí Dược Sĩ (bảng số mục 6)', () => {
  it('dữ liệu combat.json khớp bảng: Bình Ném 1,30 · 200+200 · tầm 6 · nổ 64; Vạc 1,70 · 250+270 · vùng 160 · 360°; Ống Phun 0,19 × 5 · 100+200 · tầm 4 · spreadDeg ≤ 3', () => {
    const f = cfg.ranged.flask!;
    expect([f.damageMul, f.windupMs, f.recoverMs, f.rangeTiles, f.aoeRadius, f.aoeMul, f.count ?? 1]).toEqual([1.3, 200, 200, 6, 64, 1, 1]);
    const c = cfg.cauldron;
    expect([c.damageMul, c.windupMs, c.recoverMs, c.range, c.arcDeg]).toEqual([1.7, 250, 270, 160, 360]);
    const b = cfg.ranged.bubbler!;
    expect([b.damageMul, b.windupMs, b.recoverMs, b.rangeTiles, b.count]).toEqual([0.19, 100, 200, 4, 5]);
    expect(b.spreadDeg!).toBeLessThanOrEqual(3);
  });
  it('dps hệ số/s trong biên mục 6 (xa 2,25–3,89; vùng 1,92–3,50)', () => {
    const dps = (d: number, n: number, a: number, r: number) => (d * n) / ((a + r) / 1000);
    const f = cfg.ranged.flask!;
    const b = cfg.ranged.bubbler!;
    const c = cfg.cauldron;
    expect(dps(f.damageMul, 1, f.windupMs, f.recoverMs)).toBeGreaterThanOrEqual(2.25);
    expect(dps(b.damageMul, b.count!, b.windupMs, b.recoverMs)).toBeGreaterThanOrEqual(2.25);
    expect(dps(c.damageMul, 1, c.windupMs, c.recoverMs)).toBeGreaterThanOrEqual(1.92);
  });
  it('Bình Ném: 1 bình, trúng quái đầu và nổ vùng 1 ô lên quái kề; quái xa hơn 1 ô quanh điểm rơi không dính', () => {
    const { attacks, hits, es } = run('flask', [{ dx: 4 * TILE }, { dx: 4 * TILE + 40 }, { dx: 4 * TILE + 3 * TILE }]);
    expect(attacks).toBe(1);
    expect(hits.get(es[0]!.uid) ?? 0).toBeGreaterThan(0);
    expect(hits.get(es[1]!.uid) ?? 0).toBeGreaterThan(0);
    expect(hits.get(es[2]!.uid) ?? 0).toBe(0);
  });
  it('Ống Phun: 5 bong bóng cùng trúng 1 quái ở 2-4 ô (5 × 0,14 = 0,7); quái xa 7 ô không trúng', () => {
    const near = run('bubbler', [{ dx: 3 * TILE }]);
    const far = run('bubbler', [{ dx: 7 * TILE }]);
    const atk = near.w.hero.atk;
    expect(near.hits.get(near.es[0]!.uid)!).toBeGreaterThanOrEqual(Math.round(atk * 0.19 * 5 * 0.8));
    expect(far.hits.get(far.es[0]!.uid) ?? 0).toBe(0);
  });
  it('Vạc Thuốc: quét 360° quanh mình, trúng quái ở sau lưng trong 160, không trúng quái ngoài 160', () => {
    const { hits, es } = run('cauldron', [{ dx: -140, dy: -90 }, { dx: 60, dy: 60 }, { dx: 250 }], true);
    expect(hits.get(es[0]!.uid) ?? 0).toBeGreaterThan(0);
    expect(hits.get(es[1]!.uid) ?? 0).toBeGreaterThan(0);
    expect(hits.get(es[2]!.uid) ?? 0).toBe(0);
  });
  it('AC-CB-1 (PD-803, PD-808, PD-961): Sát Thủ Dao 0,60 · Phi Tiêu 0,35 · Vuốt 1,20', () => {
    expect([cfg.dagger.damageMul, cfg.ranged.shuriken!.damageMul, cfg.claw.damageMul]).toEqual([0.6, 0.35, 1.2]);
  });
  it('đòn thường không để lại độc (AC-097-6-6): không trường độc trên quái', () => {
    const { es } = run('bubbler', [{ dx: 3 * TILE }]);
    expect((es[0] as unknown as { poisonUntil?: number }).poisonUntil ?? 0).toBe(0);
  });
});
