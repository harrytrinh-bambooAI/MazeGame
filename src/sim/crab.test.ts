import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { bossFlag } from '@/domain/craft/craft';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { TILE } from './grid';
import { villageLevel } from './village';
import { World } from './world';

const content = getContent();

function world(cls: 'guardian' | 'ranger' | 'mage', seed = 'crab') {
  const lvl = 20;
  const w = new World(bossArena('crystal_mine', lvl)!.level, content, { seed, heroStats: baseStats(content.classes.get(cls)!, content.progression, lvl) });
  w.hero.skills = skillsFor(content, cls, lvl);
  if (cls === 'ranger') w.hero.weapon = 'bow';
  if (cls === 'mage') w.hero.weapon = 'wand';
  return w;
}

describe('Cua Xe Khoan — xe mỏ, công tắc, cột pha lê', () => {
  it.each(['guardian', 'ranger', 'mage'] as const)('bot %s dùng xe mỏ lật cua ở GĐ1 rồi thắng', (cls) => {
    const w = world(cls, `crab-${cls}`);
    const bot = new Bot(w);
    const fx: Record<string, number> = {};
    let flipsP1 = 0;
    let done = false;
    for (let i = 0; i < 60 * 60 * 8 && !done; i++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'bossFx') fx[e.fx] = (fx[e.fx] ?? 0) + 1;
        if (e.type === 'bossFx' && e.fx === 'cart_hit' && w.boss!.phase === 1) flipsP1++;
        if (e.type === 'exitReached') done = true;
      }
    }
    expect(done).toBe(true);
    expect(flipsP1).toBeGreaterThanOrEqual(1);
    expect(fx.burrow ?? 0).toBeGreaterThan(0);
  });

  it('cua tự lật sau 2 lần lướt nếu không ai bấm công tắc (chống kẹt)', () => {
    const w = world('guardian');
    const b = w.boss!;
    let stunned = 0;
    let carts = 0;
    // Người chơi đứng yên ngoài tầm (sát mép dưới cửa vào), không bao giờ giẫm công tắc.
    for (let i = 0; i < 60 * 90 && stunned === 0; i++) {
      if (b.state === 'dormant') w.hero.pos = { x: 12.5 * TILE, y: 11.5 * TILE };
      w.hero.hp = w.hero.maxHp;
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      for (const e of w.drainEvents()) {
        if (e.type === 'bossStunned') stunned++;
        if (e.type === 'bossFx' && e.fx === 'cart_hit') carts++;
      }
    }
    expect(stunned).toBe(1);
    expect(carts).toBe(0);
    expect(b.state).toBe('flipped');
  });

  it('tia làm cột nứt, vỡ sau 3 lần; đứng công tắc 2 s dựng lại', () => {
    const w = world('guardian');
    const b = w.boss!;
    const pillar = w.level.spawns.find((s) => s.kind === 'pillar')!;
    // Giả lập 3 tia trúng cột.
    const hit = (b as unknown as { onBeamBlocked(w: World, tx: number, ty: number): void }).onBeamBlocked.bind(b);
    hit(w, pillar.tx, pillar.ty);
    hit(w, pillar.tx, pillar.ty);
    expect(w.isPillar(pillar.tx, pillar.ty)).toBe(true);
    hit(w, pillar.tx, pillar.ty);
    expect(w.isPillar(pillar.tx, pillar.ty)).toBe(false);
    expect(w.grid.isSolid(pillar.tx, pillar.ty)).toBe(false);
    // Sang GĐ2, đứng trên công tắc.
    b.phase = 2;
    b.set('recover', w.time, 60_000);
    const sw = w.level.spawns.find((s) => s.kind === 'bprop' && s.data?.tag === 's')!;
    w.hero.pos = { x: (sw.tx + 0.5) * TILE, y: (sw.ty + 0.5) * TILE };
    for (let i = 0; i < 60 * 2.2; i++) w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(w.isPillar(pillar.tx, pillar.ty)).toBe(true);
    expect(w.grid.isSolid(pillar.tx, pillar.ty)).toBe(true);
  });
});

// ---------------------------------------------------------------- Lô 2 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven
describe('Cua Xe Khoan · Lô 2', () => {
  type Beginner = { begin(w: World, mv: string, ux: number, uy: number): void };
  const idle = (w: World) => {
    w.hero.hp = w.hero.maxHp;
    w.step({ mx: 0, my: 0, attack: false, interact: false });
  };
  /** Cua ở GĐ2, đang thức; quái phụ dọn sạch. */
  function phase2() {
    const w = world('guardian', 'crab-l2');
    w.enemies.length = 0;
    const b = w.boss!;
    b.phase = 2;
    b.set('recover', w.time, 60_000);
    return { w, b };
  }

  it('TC-M4MINE-16-3 sau tia: quá nhiệt 3,0 s, sát thương lên lõi tăng; Mưa Pha Lê 3 vòng, 1 vòng ngay chỗ Bé', () => {
    const { w, b } = phase2();
    (b as unknown as Beginner).begin(w, 'beam', 0, 1);
    let openAt = -1;
    let closeAt = -1;
    let dmgOpen = 0;
    for (let i = 0; i < 60 * 8 && closeAt < 0; i++) {
      idle(w);
      if (b.state === 'open' && openAt < 0) {
        openAt = w.time;
        const hp = b.hp;
        dmgOpen = b.takeHit(w, 200, 0);
        b.hp = hp;
      }
      if (openAt >= 0 && b.state !== 'open') closeAt = w.time;
    }
    expect(openAt).toBeGreaterThan(0);
    expect(Math.abs(closeAt - openAt - 3000)).toBeLessThanOrEqual(17);
    b.set('recover', w.time, 60_000);
    const hp = b.hp;
    const dmgNormal = b.takeHit(w, 200, 0);
    b.hp = hp;
    expect(dmgOpen / dmgNormal).toBeCloseTo(1.5, 1);
    // Mưa Pha Lê: Bé đứng giữa khoảng sàn trống (bán kính 3 ô) để không vòng nào rơi vào cột/tường.
    let open: { x: number; y: number } | null = null;
    for (let y = 3; y < w.grid.h - 3 && !open; y++)
      for (let x = 3; x < w.grid.w - 3 && !open; x++) {
        let ok = true;
        for (let dy = -3; dy <= 3 && ok; dy++) for (let dx = -3; dx <= 3 && ok; dx++) ok = !w.grid.isSolid(x + dx, y + dy);
        if (ok) open = { x: (x + 0.5) * TILE, y: (y + 0.5) * TILE };
      }
    expect(open).not.toBeNull();
    w.hero.pos = { ...open! };
    w.drainEvents();
    (b as unknown as Beginner).begin(w, 'rain', 0, 1);
    const rings = w.drainEvents().filter((e) => e.type === 'telegraph' && e.shape.type === 'circle');
    expect(rings).toHaveLength(3);
    expect(rings.some((e) => e.type === 'telegraph' && Math.hypot(e.shape.from.x - w.hero.pos.x, e.shape.from.y - w.hero.pos.y) < 1)).toBe(true);
  });

  // AC-M4MINE-16-3 / PD-410 dự phòng: Mưa Pha Lê báo trước 0,9 s (ngoại lệ luật boss ≥ 1,0 s; CRYSTAL_CRAB.telegraphMs = 900).
  it('TC-M4MINE-16-3 Mưa Pha Lê báo trước 0,9 s', () => {
    const { w, b } = phase2();
    w.drainEvents();
    (b as unknown as Beginner).begin(w, 'rain', 0, 1);
    const rings = w.drainEvents().filter((e) => e.type === 'telegraph');
    expect(rings.length).toBeGreaterThan(0);
    for (const e of rings) expect(e.type === 'telegraph' && e.durationMs).toBeGreaterThanOrEqual(900);
  });

  it('TC-M4MINE-18-1 hạ cua (HP về 0): thanh tẩy (hoạt ảnh defeat), cờ boss:crystal_crab, lối thoát mở', () => {
    const w = world('guardian', 'crab-l2-end');
    w.enemies.length = 0;
    const exit = w.exits[0]!;
    const toExit = () => {
      w.hero.pos = { x: exit.tx * 64 + 32, y: (exit.ty + 1) * 64 + 32 };
      w.step({ mx: 0, my: 0, attack: false, interact: true });
      const t = w.drainEvents().map((e) => e.type);
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      return t.concat(w.drainEvents().map((e) => e.type));
    };
    expect(toExit()).toContain('exitLocked');
    const b = w.boss!;
    b.phase = 2;
    b.set('recover', w.time, 60_000);
    b.hp = 1;
    b.takeHit(w, 99_999, 0);
    const ev = w.drainEvents().find((e) => e.type === 'bossDefeated');
    expect(ev && ev.type === 'bossDefeated' && ev.bossId).toBe('crystal_crab');
    expect(bossFlag((ev as { bossId: string }).bossId)).toBe('boss:crystal_crab');
    expect(b.alive).toBe(false);
    expect(b.clip().name).toBe('defeat');
    const after = toExit();
    expect(after).not.toContain('exitLocked');
    expect(after).toContain('exitReached');
  });

  // AC-M4MINE-18-2 (S2-b, hết BUG-L2-08): npc "crab" (npcs.json) cần cờ boss:crystal_crab, như Gấu Rêu cần boss:moss_bear.
  it('TC-M4MINE-18-2 đã thanh tẩy cua → về làng thấy cua làm "máy đào"', () => {
    const who = { unlockedRegions: ['forest', 'crystal_mine', 'mist_swamp'], flags: { 'boss:moss_bear': true, 'boss:crystal_crab': true } as Record<string, true> };
    const before = villageLevel(content, { ...who, flags: { 'boss:moss_bear': true } }).spawns.map((s) => s.id);
    const after = villageLevel(content, who).spawns;
    const crab = after.filter((s) => !before.includes(s.id) && (s.kind === 'npc' || s.kind === 'deco'));
    expect(crab.length, 'cua/máy đào xuất hiện ở làng').toBeGreaterThan(0);
    const def = content.npcs.get(crab[0]!.npcId ?? '');
    expect(def?.label).toBe('Máy đào');
    expect(def?.region).toBe('crystal_mine');
    // Ô đứng của cua đi tới được (không phải tường).
    const lv = villageLevel(content, who);
    expect(lv.grid.isWall(crab[0]!.tx, crab[0]!.ty)).toBe(false);
  });

  it('TC-M4MINE-18-2 chưa thanh tẩy cua → làng chưa có cua máy đào', () => {
    const who = { unlockedRegions: ['forest', 'crystal_mine'], flags: { 'boss:moss_bear': true } as Record<string, true> };
    expect(villageLevel(content, who).spawns.some((s) => s.npcId === 'crab')).toBe(false);
  });
});
