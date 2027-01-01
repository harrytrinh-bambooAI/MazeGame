// K-251231-860: PD-799 (AC-096-4-9) báo khi Nhát Sau Lưng không có mục tiêu · PD-800 (AC-096-4-8) đánh được boss · PD-801 (AC-096-8-17) vị trí 2 bóng.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitCombat, kitSkillsFor, kitSlotFlag, type KitSkill } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import { bossArena } from './bossArenas';
import { compactEvents } from './netSnapshot';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const V = ['', '_shuriken', '_claw'] as const;

/** Phòng boss thật; bé Sát Thủ đứng cách boss `gap` px bên trái, quái thường đẩy đi xa. */
function mk(id: string, gap = 140) {
  const all = [...content.classKit.skills, ...content.classKit.weaponSkills];
  const sk = all.find((s) => s.id === id)! as KitSkill & { weapon?: string };
  const stats = characterStats(content, { classId: 'assassin', level: 50, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(bossArena('forest', 10)!.level, content, { seed: 'run', heroStats: { ...stats, mana: 9999, hp: 99999 }, classKit: true, heroKit: kitCombat(content, 'assassin', 50) });
  w.step({ ...NO_INPUT });
  w.drainEvents();
  w.enemies.length = 0;
  const b = w.boss!;
  w.hero.pos = { x: b.pos.x - gap, y: b.pos.y };
  w.hero.prev = { ...w.hero.pos };
  w.hero.critRate = 0;
  w.hero.mana = 9999;
  w.hero.weapon = (sk.weapon ?? 'dagger') as typeof w.hero.weapon;
  w.hero.skills = { K: kitSkillsFor(content, 'assassin', 50, { [kitSlotFlag(1, sk.counterpart ?? sk.id)]: true } as Record<string, true>, sk.weapon).K! };
  w.hero.setFacing(1, 0);
  Object.assign(b, { state: 'idle', stateSince: w.time, stateUntil: 1e9 });
  return { w, b };
}
function cast(w: World, ms = 700) {
  const ev: SimEvent[] = [];
  for (let i = 0; i < Math.ceil(ms / STEP_MS); i++) {
    w.step(i === 0 ? { ...NO_INPUT, skill: 'K' } : { ...NO_INPUT });
    ev.push(...w.drainEvents());
  }
  return ev;
}
const addMob = (w: World, dx: number) => {
  const e = w.spawnEnemy('moss_wolf', Math.floor((w.hero.pos.x + dx) / 64), Math.floor(w.hero.pos.y / 64));
  Object.assign(e, { pos: { x: w.hero.pos.x + dx, y: w.hero.pos.y }, hp: 1e9, cooldownUntil: 1e9, freezeUntil: 1e9 });
  return e;
};

describe.each(V)('Nhát Sau Lưng%s', (v) => {
  const id = `kit_assassin_am_20${v}`;

  it('AC-096-4-9: không quái / boss trong tầm → skillFail no_target, không trừ mana, không hồi chiêu', () => {
    const { w } = mk(id, 600);
    const mana = w.hero.mana;
    const ev = cast(w, 100);
    expect(ev.filter((e) => e.type === 'skillFail')).toEqual([{ type: 'skillFail', key: 'K', reason: 'no_target', seat: 0 }]);
    expect(ev.some((e) => e.type === 'skillCast')).toBe(false);
    expect(w.hero.mana).toBeGreaterThanOrEqual(mana);
    expect(w.hero.cooldownUntil.K ?? 0).toBe(0);
  });

  it('AC-096-4-9: boss còn ngủ không tính là mục tiêu', () => {
    const { w, b } = mk(id);
    b.state = 'dormant';
    w.hero.pos = { x: b.pos.x - 140, y: b.pos.y };
    expect(cast(w, 20).some((e) => e.type === 'skillFail' && e.reason === 'no_target')).toBe(true);
  });

  it('AC-096-4-8: chỉ có boss → tung được, đứng ngoài thân boss, không trong tường, đòn ×2,5', () => {
    const { w, b } = mk(id);
    const hp = b.hp;
    const ev: SimEvent[] = [];
    let look = { ...b.facing }; // hướng boss nhìn ngay trước nhịp bé lướt tới (boss quay lại sau đó)
    for (let i = 0; i < 40; i++) {
      const f = { ...b.facing };
      w.step(i === 0 ? { ...NO_INPUT, skill: 'K' } : { ...NO_INPUT });
      const e = w.drainEvents();
      if (e.some((x) => x.type === 'zoneOn' && x.fx === 'dash')) look = f;
      ev.push(...e);
    }
    expect(ev.some((e) => e.type === 'skillCast')).toBe(true);
    expect(b.hp).toBeLessThan(hp);
    expect(ev.some((e) => e.type === 'bossHit' && e.backstab)).toBe(true);
    expect(Math.hypot(w.hero.pos.x - b.pos.x, w.hero.pos.y - b.pos.y)).toBeGreaterThanOrEqual(b.radius + w.hero.radius - 1);
    expect(w.grid.isSolid(Math.floor(w.hero.pos.x / 64), Math.floor(w.hero.pos.y / 64))).toBe(false);
    // đứng phía sau hướng boss đang nhìn
    expect((w.hero.pos.x - b.pos.x) * look.x + (w.hero.pos.y - b.pos.y) * look.y).toBeLessThan(0);
  });

  it('AC-096-4-8: boss bất khả xâm phạm → vẫn tung, boss không mất máu', () => {
    const { w, b } = mk(id);
    b.state = 'phase_change';
    const hp = b.hp;
    const ev = cast(w);
    expect(ev.some((e) => e.type === 'skillCast')).toBe(true);
    expect(b.hp).toBe(hp);
  });

  it('AC-096-4-8: có cả quái gần hơn → chọn quái', () => {
    const { w, b } = mk(id);
    const e = addMob(w, 70);
    const hp = b.hp;
    cast(w);
    expect(e.hp).toBeLessThan(1e9);
    expect(Math.hypot(w.hero.pos.x - e.pos.x, w.hero.pos.y - e.pos.y)).toBeLessThan(Math.hypot(w.hero.pos.x - b.pos.x, w.hero.pos.y - b.pos.y));
    expect(b.hp).toBeLessThanOrEqual(hp);
  });
});

describe('AC-096-8-17 · vị trí 2 bóng Phân Thân Bóng', () => {
  it.each(V)('am_50%s: shadowOn 2 điểm = 2 chỗ nổ, sống đúng tới lúc nổ, gửi được cho máy khách', (v) => {
    const { w } = mk(`kit_assassin_am_50${v}`);
    const ev = cast(w);
    const on = ev.filter((e) => e.type === 'shadowOn');
    expect(on).toHaveLength(1);
    expect(on[0]).toMatchObject({ ms: 4000, seat: 0 });
    const blasts = w.strikes.filter((s) => s.shadow && s.r >= 160).map((s) => ({ x: s.x, y: s.y }));
    expect((on[0] as Extract<SimEvent, { type: 'shadowOn' }>).pts).toEqual(blasts);
    expect(blasts).toHaveLength(2);
    expect((compactEvents(on)[0] as { pts: unknown[] }).pts).toHaveLength(2);
  });
  it('Bóng Đánh Theo không phát shadowOn (không có bóng đứng)', () => {
    expect(cast(mk('kit_assassin_am_30').w).some((e) => e.type === 'shadowOn')).toBe(false);
  });
});
