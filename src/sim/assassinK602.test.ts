// K-251231-602 · BUG-K598-05 Nhát Sau Lưng ×2,5 khi quái đang nhắm Sát Thủ (hướng chốt lúc bắt đầu lướt); -01 Song Đoản Đao 1 tay;
// -02 Phi Tiêu trúng quái thẳng trước mặt ở 5 ô; -06 Hero.shadowUntil + khoá snapshot `sdu`.
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { kitCombat } from '@/domain/character/classKit';
import { buildWorld, type Scenario } from './golden/scenarios';
import { emptyFrame, mergeSnap, NetMirror } from './netSnapshot';
import { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const BIG = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const mk = () => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: { ...stats, mana: 9999 } });
  w.hero.backstabMul = 2.5;
  w.hero.setFacing(1, 0);
  return w;
};
const all = () => [...content.classKit.skills, ...content.classKit.weaponSkills];
const sk = (id: string) => all().find((s) => s.id === id)! as SkillDef;
const cast = (w: World, id: string) => getSkill(sk(id).behavior).release(w, sk(id), w.hero);
function foe(w: World, dx: number, dy: number): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  e.pos = { x: h.pos.x + dx, y: h.pos.y + dy };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = 1e9;
  e.defense = 0;
  e.cooldownUntil = 1e9;
  e.freezeUntil = 1e9;
  return e;
}
/** Quái đang nhắm chính Sát Thủ (nhìn về bé), đúng bối cảnh TC-096-8-6. */
function aggroFoe(w: World, dx: number): Enemy {
  const e = foe(w, dx, 0);
  e.facing = { x: -1, y: 0 };
  e.aggro = true;
  e.targetSeat = 0;
  e.targetUntil = w.time + 60000;
  return e;
}

describe('K-602 BUG-05 · Nhát Sau Lưng tính sau lưng dù quái đang nhắm Sát Thủ', () => {
  it('dạng a: quái aggro nhắm bé vẫn ×2,5', () => {
    const w = mk();
    w.step(NO_INPUT);
    const e = aggroFoe(w, 150);
    const hp0 = e.hp;
    cast(w, 'kit_assassin_am_20');
    expect(hp0 - e.hp).toBeGreaterThan(Math.round(w.hero.atk * 1.32) * 2.5 * 0.88);
  });
  it('dạng b: cả 2 phi tiêu mang cờ đòn hiểm', () => {
    const w = mk();
    w.step(NO_INPUT);
    aggroFoe(w, 120);
    cast(w, 'kit_assassin_am_20_shuriken');
    expect(w.heroShots.length).toBe(2);
    expect(w.heroShots.every((s) => s.stealthed === true)).toBe(true);
  });
  it('dạng c: nhát xé cuối lướt ×2,5', () => {
    const w = mk();
    w.step(NO_INPUT);
    const e = aggroFoe(w, 120);
    const hp0 = e.hp;
    cast(w, 'kit_assassin_am_20_claw');
    for (let i = 0; i < 3; i++) w.step(NO_INPUT);
    expect(hp0 - e.hp).toBeGreaterThan(Math.round(w.hero.atk * 1.12) * 2.5 * 0.88);
  });
  it('đối chứng: đánh thường vào quái đang nhắm bé (trước mặt) vẫn ×1', () => {
    const w = mk();
    w.step(NO_INPUT);
    const e = aggroFoe(w, 60);
    expect(w.backstabFor(0, e)).toBe(1);
  });
});

describe('K-602 BUG-01 · số tay vũ khí Sát Thủ 1 / 1 / 2', () => {
  it('dagger 1, shuriken 1, claw 2', () => {
    expect((['dagger', 'shuriken', 'claw'] as const).map((id) => content.weaponTypes.get(id)?.hands)).toEqual([1, 1, 2]);
  });
});

describe('K-602 BUG-02 · Phi Tiêu trúng quái thẳng trước mặt ở 4–5 ô', () => {
  for (const tiles of [4, 4.5, 5]) {
    it(`quái ở ${tiles} ô: đánh thường trúng`, () => {
      const w = mk();
      w.hero.weapon = 'shuriken';
      w.hero.applyKit({ ...kitCombat(content, 'assassin', 50)!, backstabMul: 2.5 });
      w.hero.setFacing(1, 0);
      w.step(NO_INPUT);
      const e = foe(w, tiles * TILE, 0);
      const hp0 = e.hp;
      for (let i = 0; i < Math.ceil(1200 / STEP_MS); i++) w.step({ ...NO_INPUT, ...(i === 0 ? { attack: true } : {}) } as typeof NO_INPUT);
      expect(e.hp).toBeLessThan(hp0);
    });
  }
  it('quái ở 6 ô không trúng (tầm tối đa 5 ô)', () => {
    const w = mk();
    w.hero.weapon = 'shuriken';
    w.hero.applyKit({ ...kitCombat(content, 'assassin', 50)!, backstabMul: 2.5 });
    w.hero.setFacing(1, 0);
    w.step(NO_INPUT);
    const e = foe(w, 6 * TILE, 0);
    const hp0 = e.hp;
    for (let i = 0; i < Math.ceil(1200 / STEP_MS); i++) w.step({ ...NO_INPUT, ...(i === 0 ? { attack: true } : {}) } as typeof NO_INPUT);
    expect(e.hp).toBe(hp0);
  });
});

describe('K-602 BUG-06 · Hero.shadowUntil + snapshot sdu', () => {
  const SC: Scenario = { id: 's602', level: 'gen:forest:net1', cls: 'guardian', seed: 'n1', mode: 'bot', ticks: 10, heroLevel: 10, mazeLevel: 10 };
  const wire = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  it('Bóng Đánh Theo a: shadowUntil = t0 + 6000 (giây theo đơn vị sim)', () => {
    const w = mk();
    w.step(NO_INPUT);
    const t0 = w.time;
    expect(w.hero.shadowUntil).toBe(0);
    cast(w, 'kit_assassin_am_30');
    expect(w.hero.shadowUntil).toBeCloseTo(t0 + 6000, 6);
  });
  it('sdu chỉ gửi khi > 0; qua ảnh đầy đủ + delta; hết hạn gửi 0 một lần; máy cũ không sập', () => {
    const host = buildWorld(SC, 3);
    const mirror = buildWorld(SC, 3);
    mirror.viewSeat = 1;
    const nm = new NetMirror(mirror);
    const rec = (d: unknown) => (d as { h?: Record<string, Record<string, unknown>> }).h ?? {};
    const full = wire(host.netFull()) as { h: Record<string, Record<string, unknown>> };
    for (const r of Object.values(full.h)) expect('sdu' in r).toBe(false);
    let frame = mergeSnap(emptyFrame(), full as never);
    host.netSnapshot();
    host.netTap = true;
    host.heroes[1]!.shadowUntil = host.time + 6;
    const d = host.netSnapshot();
    expect(rec(d)[1]!['sdu']).toBe(Math.round((host.time + 6) * 100) / 100);
    expect('sdu' in (rec(d)[0] ?? {})).toBe(false);
    frame = mergeSnap(frame, wire(d) as never);
    nm.apply(frame, null, 0, frame.t);
    expect(mirror.heroes[1]!.shadowUntil).toBeCloseTo(Math.round((host.time + 6) * 100) / 100, 6);
    host.heroes[1]!.shadowUntil = 0;
    const d2 = host.netSnapshot();
    expect(rec(d2)[1]!['sdu']).toBe(0);
    frame = mergeSnap(frame, wire(d2) as never);
    nm.apply(frame, null, 0, frame.t);
    expect(mirror.heroes[1]!.shadowUntil).toBe(0);
  });
});
