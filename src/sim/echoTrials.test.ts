// Bài tập riêng của hình vọng (SQ-CANH-02/03/04): gương dẫn sáng, mái nấm đổi chỗ, cửa cho hình nhân; bot thắng cả ba.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { DUMMY, MIRROR, SHELTER } from './boss/echoTrials';
import { Bot } from './bot';
import { TILE } from './grid';
import { resolveLevel } from './resolveLevel';
import type { SimEvent } from './types';
import { World } from './world';

const content = getContent();
const CASES = [
  ['SQ-CANH-02', 'crystal_mine'],
  ['SQ-CANH-03', 'mist_swamp'],
  ['SQ-CANH-04', 'gear_citadel'],
] as const;

function arena(id: string, region: string, hpMul = 1, geared = false) {
  const lvl = content.regionById.get(region)!.levelRange![1];
  const r = resolveLevel(content, `boss:${region}|s=${id}`, lvl);
  // geared: người chơi tham chiếu mặc đồ vùng (Docs/balance/BALANCE.md) — boss đã cân cho người có đồ.
  const b = geared ? referenceHeroStats(content, 'guardian', lvl) : baseStats(content.classes.get('guardian')!, content.progression, lvl);
  const w = new World(r.level, content, { seed: 's', heroStats: { ...b, hp: b.hp * hpMul } });
  w.hero.skills = skillsFor(content, 'guardian', lvl);
  return w;
}

/** Chạy riêng bài tập (không cho boss đánh) n khung; trả sự kiện. */
function tick(w: World, frames: number, each?: () => void): SimEvent[] {
  const out: SimEvent[] = [];
  const b = w.boss!;
  for (let i = 0; i < frames; i++) {
    each?.();
    w.time += 1000 / 60;
    b.trial!.update(w, b);
    out.push(...w.drainEvents());
  }
  return out;
}

const prop = (w: World, kind: string) => w.boss!.allProps(w).find((p) => p.kind === kind);
const fxs = (ev: SimEvent[]) => ev.flatMap((e) => (e.type === 'bossFx' ? [e.fx] : []));

describe('bài tập hình vọng (SQ-CANH)', () => {
  it.each(CASES)('%s có bài tập riêng; boss thường không có', (id, region) => {
    expect(arena(id, region).boss!.trial).not.toBeNull();
    expect(resolveLevel(content, `boss:${region}|s=SQ-CANH-01`, 40).level.spawns.find((s) => s.kind === 'boss')?.data?.echo).toBe('SQ-CANH-01');
    const lvl = content.regionById.get(region)!.levelRange![1];
    const plain = new World(resolveLevel(content, `boss:${region}`, lvl).level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, lvl) });
    expect(plain.boss!.trial).toBeNull();
  });

  it('CANH-02: đứng sát gương che được mảnh pha lê; bỏ mặc thì mất vỏ, hết vỏ mất thưởng sát thương; đứng 2 s dựng lại', () => {
    const w = arena('SQ-CANH-02', 'crystal_mine');
    const b = w.boss!;
    const m = prop(w, 'emirror')!;
    expect(b.trial!.damageMul(w, b)).toBe(MIRROR.bonus);
    // Che: đứng cạnh gương suốt một lượt bắn.
    const guardSpot = { x: m.x + TILE, y: m.y };
    let ev = tick(w, 60 * 7, () => (w.hero.pos = { ...guardSpot }));
    expect(fxs(ev)).toContain('mirror_guard');
    expect(prop(w, 'emirror')!.p).toBe(1);
    // Bỏ mặc: đứng xa → mất đủ 3 vỏ.
    const far = { x: m.x + 6 * TILE, y: m.y };
    ev = tick(w, 60 * 40, () => (w.hero.pos = { ...far }));
    expect(fxs(ev)).toContain('mirror_break');
    expect(b.trial!.damageMul(w, b)).toBe(1);
    expect(prop(w, 'beam')).toBeUndefined();
    // Dựng lại.
    ev = tick(w, 60 * 3, () => (w.hero.pos = { x: m.x, y: m.y }));
    expect(fxs(ev)).toContain('mirror_fix');
    expect(b.trial!.damageMul(w, b)).toBe(MIRROR.bonus);
  });

  it('CANH-03: mái nấm báo trước 3 s ở chỗ đi tới được; đứng dưới mái thì không mất máu, ngoài mái thì mất', () => {
    const w = arena('SQ-CANH-03', 'mist_swamp', 5);
    let hurtOutside = 0;
    let ev = tick(w, 60 * 9);
    expect(fxs(ev)).toContain('spore_warn');
    const sh = w.boss!.allProps(w).filter((p) => p.kind === 'shelter');
    expect(sh.length).toBe(SHELTER.count);
    expect(sh.every((s) => !w.grid.isSolid(Math.floor(s.x / TILE), Math.floor(s.y / TILE)))).toBe(true);
    // Lượt 1: đứng dưới mái.
    ev = tick(w, 60 * 3, () => (w.hero.pos = { x: sh[0]!.x, y: sh[0]!.y }));
    expect(fxs(ev)).toContain('spore_rain');
    expect(ev.some((e) => e.type === 'heroHurt')).toBe(false);
    // Lượt 2: đứng ngoài mọi mái (lấy điểm cách mái ≥ 3 ô).
    ev = tick(w, 60 * 20, () => {
      const list = w.boss!.allProps(w).filter((p) => p.kind === 'shelter');
      const s0 = list[0]!;
      w.hero.iframesUntil = 0;
      w.hero.pos = { x: s0.x + (s0.x > 10 * TILE ? -3 : 3) * TILE, y: s0.y };
      if (list.some((s) => Math.hypot(s.x - w.hero.pos.x, s.y - w.hero.pos.y) <= SHELTER.radiusTiles * TILE)) w.hero.pos = { x: s0.x, y: s0.y + 3 * TILE };
    });
    hurtOutside = ev.filter((e) => e.type === 'heroHurt').length;
    expect(hurtOutside).toBeGreaterThan(0);
  });

  it('CANH-04: hình nhân chờ ở cửa đóng; đứng tấm gạt 1 s mở cửa; hình nhân qua → hiệp sĩ nhận thêm sát thương', () => {
    const w = arena('SQ-CANH-04', 'gear_citadel');
    const b = w.boss!;
    const plate = prop(w, 'switch')!;
    const away = { x: plate.x + 5 * TILE, y: plate.y };
    tick(w, 60 * 25, () => (w.hero.pos = { ...away }));
    const waiting = w.boss!.allProps(w).filter((p) => p.kind === 'dummy');
    expect(waiting.length).toBeGreaterThan(0);
    expect(waiting.some((d) => d.on)).toBe(true);
    // Hướng đi (đơn vị) được đưa ra view; đã tới cửa thì p = 0 (đứng chờ).
    for (const d of waiting) expect(Math.hypot(d.dir!.x, d.dir!.y)).toBeCloseTo(1, 3);
    expect(waiting.filter((d) => d.on).every((d) => d.p === 0)).toBe(true);
    expect(prop(w, 'egate')!.on).toBe(false);
    expect(b.trial!.damageMul(w, b)).toBe(1);
    const ev = tick(w, 60 * 3, () => (w.hero.pos = { x: plate.x, y: plate.y }));
    expect(fxs(ev)).toContain('gate_open');
    expect(fxs(ev)).toContain('dummy_pass');
    expect(b.trial!.damageMul(w, b)).toBe(DUMMY.bonus);
  });

  it.each(CASES)('bot thắng hình vọng %s (bài tập bật)', (id, region) => {
    const w = arena(id, region, 1, true);
    const bot = new Bot(w);
    let done = false;
    let downs = 0;
    const seen = new Set<string>();
    for (let i = 0; i < 60 * 60 * 12 && !done; i++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'exitReached' || e.type === 'bossDefeated') done = true;
        if (e.type === 'heroDown') downs++;
        if (e.type === 'bossFx') seen.add(e.fx);
      }
    }
    console.log(`${id}: ${(w.time / 60000).toFixed(1)} phút, bị hạ ${downs}, fx ${[...seen].filter((f) => /mirror|spore|gate|dummy/.test(f)).join(',')}`);
    expect(done).toBe(true);
    expect(downs).toBeLessThanOrEqual(3);
  }, 300_000);
});
