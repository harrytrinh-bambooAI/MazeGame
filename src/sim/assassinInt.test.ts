// 0.9.6 K-251231-579 (S96-14): nối chiêu Sát Thủ với cơ chế sim — Lốc Dao hút, lướt repeat / ném / xé, Màn Đêm veil, Hóa Bóng b / c,
// luật ẩn thống nhất (đòn của bóng không phá ẩn, không đòn hiểm) và đòn thường dagger / claw / shuriken.
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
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
const tick = (w: World, ms: number) => {
  for (let i = 0; i < Math.ceil(ms / STEP_MS); i++) w.step(NO_INPUT);
  w.drainEvents();
};
function foe(w: World, dx: number, dy: number, id = 'moss_wolf'): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy(id, Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  e.pos = { x: h.pos.x + dx, y: h.pos.y + dy };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = 1e9;
  e.defense = 0;
  e.cooldownUntil = 1e9;
  return e;
}
const still = (e: Enemy) => (e.freezeUntil = 1e9);

describe('K-579 · Lốc Dao hút (pull 160 px/s, nhịp 250 ms)', () => {
  it('quái thường lại gần tâm; boss / quái khiên không bị hút', () => {
    const w = mk();
    const e = foe(w, 80, 0);
    const sh = foe(w, 0, 80, 'golem_khien');
    expect(sh.def.shield).toBeTruthy();
    still(sh);
    const d0 = Math.hypot(e.pos.x - w.hero.pos.x, e.pos.y - w.hero.pos.y);
    const s0 = { ...sh.pos };
    w.step(NO_INPUT);
    cast(w, 'kit_assassin_gio_30');
    tick(w, 1100);
    expect(Math.hypot(e.pos.x - w.hero.pos.x, e.pos.y - w.hero.pos.y)).toBeLessThan(d0);
    expect(sh.pos.x).toBeCloseTo(s0.x, 0);
    expect(sh.pos.y).toBeCloseTo(s0.y, 0);
  });
});

describe('K-579 · lướt repeat / ném / xé', () => {
  it('repeat 3 lướt xa gấp 3 lần repeat 1', () => {
    const a = mk();
    const b = mk();
    a.step(NO_INPUT);
    b.step(NO_INPUT);
    for (const w of [a, b]) w.hero.setFacing(1, 0);
    const x0 = a.hero.pos.x;
    getSkill('dash').release(a, { ...sk('kit_assassin_gio_40'), params: { tiles: 2, damageMul: 0 } }, a.hero);
    cast(b, 'kit_assassin_gio_40');
    expect(b.hero.pos.x - x0).toBeGreaterThan(2 * (a.hero.pos.x - x0));
  });
  it('Nhát Sau Lưng: lướt ra sau quái, đòn hiểm ×2,5 (giáp 0)', () => {
    const w = mk();
    const e = foe(w, 100, 0);
    still(e);
    e.facing = { x: -1, y: 0 }; // quái nhìn về phía bé; sau lưng quái là phía +x
    w.step(NO_INPUT);
    const hp0 = e.hp;
    const base = Math.round(w.hero.atk * 1.32);
    cast(w, 'kit_assassin_am_20');
    expect(hp0 - e.hp).toBeGreaterThan(base * 2.5 * 0.88);
    expect(w.hero.pos.x).toBeGreaterThan(e.pos.x);
  });
  it('dạng b ném phi tiêu / dạng c xé vùng cuối lướt', () => {
    const w = mk();
    cast(w, 'kit_assassin_gio_10_shuriken');
    expect(w.heroShots.length).toBe(2);
    const c = mk();
    c.strikes.length = 0;
    cast(c, 'kit_assassin_am_20_claw');
    expect(c.strikes.some((s) => s.r === 112)).toBe(true);
  });
});

describe('K-579 · luật ẩn thống nhất', () => {
  it('Màn Đêm: bé trong vùng ẩn riêng (veilUntil); cast không làm hết Hóa Bóng', () => {
    const w = mk();
    w.step(NO_INPUT);
    cast(w, 'kit_assassin_am_10');
    expect(w.hero.stealthUntil).toBeGreaterThan(w.time);
    cast(w, 'kit_assassin_am_40');
    w.step(NO_INPUT);
    expect(w.hero.stealthUntil).toBeGreaterThan(w.time);
    expect(w.hero.veilUntil).toBeGreaterThan(w.time);
  });
  it('Hóa Bóng b / c: bóng ném / cào gây sát thương mà không phá ẩn, không đòn hiểm', () => {
    for (const id of ['kit_assassin_am_10_shuriken', 'kit_assassin_am_10_claw']) {
      const w = mk();
      const e = foe(w, 70, 0);
      still(e);
      e.facing = { x: 1, y: 0 };
      w.step(NO_INPUT);
      const hp0 = e.hp;
      cast(w, id);
      tick(w, 600);
      expect(e.hp, id).toBeLessThan(hp0);
      expect(w.hero.stealthUntil, id).toBeGreaterThan(w.time);
    }
  });
  it('Bóng Đánh Theo / Phân Thân: đòn của bóng không phá ẩn', () => {
    const w = mk();
    const e = foe(w, 60, 0);
    still(e);
    w.step(NO_INPUT);
    cast(w, 'kit_assassin_am_10');
    cast(w, 'kit_assassin_am_30');
    tick(w, 2200);
    expect(e.hp).toBeLessThan(1e9);
    expect(w.hero.stealthUntil).toBeGreaterThan(w.time);
  });
});

describe('K-579 · đòn thường vũ khí Sát Thủ', () => {
  const swing = (w: World, ms: number) => {
    for (let i = 0; i < Math.ceil(ms / STEP_MS); i++) w.step({ ...NO_INPUT, ...(i === 0 ? { attack: true } : {}) } as typeof NO_INPUT);
    w.drainEvents();
  };
  it('Song Đoản Đao: 1 lần bấm ra đúng 3 nhát', () => {
    const w = mk();
    w.hero.weapon = 'dagger';
    const e = foe(w, 40, 0);
    still(e);
    w.hero.setFacing(1, 0);
    let hits = 0;
    w.step(NO_INPUT);
    let hp = e.hp;
    for (let i = 0; i < Math.ceil(900 / STEP_MS); i++) {
      w.step({ ...NO_INPUT, ...(i === 0 ? { attack: true } : {}) } as typeof NO_INPUT);
      if (e.hp < hp) hits++;
      hp = e.hp;
    }
    expect(hits).toBe(3);
  });
  it('Phi Tiêu Bóng: 2 phi tiêu; Móng Vuốt: đòn 3 xé vùng', () => {
    const w = mk();
    w.hero.weapon = 'shuriken';
    w.hero.setFacing(1, 0);
    w.step(NO_INPUT);
    swing(w, 300);
    expect(w.heroShots.length).toBe(2);
    const c = mk();
    c.hero.weapon = 'claw';
    c.hero.setFacing(1, 0);
    const e = foe(c, 0, 90); // ngoài cung 120° phía trước, trong bán kính xé 96
    still(e);
    c.step(NO_INPUT);
    for (let k = 0; k < 3; k++) {
      swing(c, 1000);
      if (k < 2) expect(e.hp).toBe(1e9);
    }
    expect(e.hp).toBeLessThan(1e9);
  });
});
