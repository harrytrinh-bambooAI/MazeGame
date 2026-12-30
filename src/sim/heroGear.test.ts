// Chỉ số phụ (rangedDamage/skillCost/cdr/manaRegen) + hiệu ứng 6 món bộ nghề (periodic_shield/pierce/bonus_spell)
// trong sim, và khiên lăng kính Golem Khiên (bật lệch) / mai gương Rùa Long (dội đạn) — M4 2.1 / 5.1.
import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { baseStats } from '@/domain/character/stats';
import { combatGear, NO_GEAR, type CombatGear } from '@/domain/items/equipment';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import type { Enemy } from './enemy';
import { Grid } from './grid';
import type { HeroInput, SimEvent } from './types';
import { World } from './world';

const content = getContent();
const STILL: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const gear = (g: Partial<CombatGear>): CombatGear => ({ ...NO_GEAR, ...g });

/** Phòng boss của vùng (phòng rộng) bỏ boss → sân thử. */
function yard(region: string, cls: 'guardian' | 'ranger' | 'mage' = 'guardian', heroGear?: CombatGear) {
  const lvl = content.regionById.get(region)!.levelRange![1];
  const a = bossArena(region, lvl)!;
  a.level.spawns = a.level.spawns.filter((s) => s.kind !== 'boss');
  const w = new World(a.level, content, { seed: 'g', heroStats: baseStats(content.classes.get(cls)!, content.progression, lvl), heroGear });
  w.enemies.length = 0;
  // Đặt anh hùng ở hàng trống: 4 ô bên trái, 8 ô bên phải, hàng trên/dưới cũng trống (để bước né).
  const free = (x: number, y: number) => !w.grid.isSolid(x, y);
  outer: for (let y = 1; y < w.grid.h - 1; y++)
    for (let x = 4; x < w.grid.w - 8; x++) {
      let ok = true;
      for (let dx = -4; dx <= 8 && ok; dx++) for (let dy = -1; dy <= 1 && ok; dy++) ok = free(x + dx, y + dy);
      if (!ok) continue;
      w.hero.pos = { x: x * 64 + 32, y: y * 64 + 32 };
      w.hero.prev = { ...w.hero.pos };
      break outer;
    }
  w.hero.skills = skillsFor(content, cls, lvl);
  w.hero.weapon = cls === 'guardian' ? 'sword' : cls === 'ranger' ? 'bow' : 'wand';
  return w;
}

/** Ô trống thẳng hàng ngang với anh hùng (cách dx ô), không bị chặn tầm nhìn; quái đứng yên (đóng băng), quay mặt về anh hùng. */
function place(w: World, id: string, dx: number): Enemy {
  const h = w.hero;
  const ty = Grid.tileOf(h.pos.y);
  const tx = Grid.tileOf(h.pos.x) + dx;
  expect(w.grid.isSolid(tx, ty)).toBe(false);
  const e = w.spawnEnemy(id, tx, ty);
  e.pos.y = h.pos.y;
  e.face(h.pos.x - e.pos.x, 0);
  e.freezeUntil = 1e12;
  return e;
}

function run(w: World, ms: number, input = STILL, stop?: (evs: SimEvent[]) => boolean): SimEvent[] {
  const all: SimEvent[] = [];
  for (let t = 0; t < ms; t += 1000 / 60) {
    w.step(input);
    const evs = w.drainEvents();
    all.push(...evs);
    if (stop?.(evs)) break;
  }
  return all;
}

/** Bắn 1 viên thẳng sang phải từ anh hùng. */
const shootRight = (w: World, o: Partial<Parameters<World['fireHeroShot']>[1]> = {}) =>
  w.fireHeroShot({ x: 1, y: 0 }, { speed: 600, rangeTiles: 8, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0, ...o });

describe('combatGear (domain → sim)', () => {
  it('gom chỉ số phụ + hiệu ứng bộ từ equipmentBonuses', () => {
    const g = combatGear({ extras: { cdr: 0.1, manaRegen: 1.5, rangedDamage: 0.12, skillCost: -0.1 }, specials: [{ id: 'pierce', value: 0.6, cooldownMs: 0, source: 'set:x:6' }] });
    expect(g).toEqual({ rangedDamage: 0.12, skillCost: -0.1, elementDamage: 0, cdr: 0.1, manaRegen: 1.5, specials: [{ id: 'pierce', value: 0.6, cooldownMs: 0 }] });
  });
});

describe('chỉ số phụ trong sim', () => {
  it('cdr + skillCost: hồi chiêu và mana kỹ năng giảm, có trần', () => {
    const w = yard('crystal_mine', 'ranger', gear({ cdr: 0.2, skillCost: -0.1 }));
    const k = w.hero.skills.K!;
    expect(w.hero.skillCooldown(k)).toBe(Math.round(k.cooldownMs * 0.8));
    expect(w.hero.skillCost(k)).toBe(Math.round(k.manaCost * 0.9));
    w.hero.mana = w.hero.maxMana - 5; // chưa đầy → hồi mana bước này không bị chặn trần
    const mana = w.hero.mana;
    w.step({ ...STILL, skill: 'K' });
    expect(mana - w.hero.mana).toBeCloseTo(w.hero.skillCost(k) - (w.hero.manaRegen / 60), 3);
    expect(w.hero.cooldownUntil.K! - w.time).toBeCloseTo(w.hero.skillCooldown(k), 0);
    // Trần: cdr ≤ 40%, giảm mana ≤ 50%.
    w.hero.applyGear(gear({ cdr: 0.95, skillCost: -0.9 }));
    expect(w.hero.skillCooldown(k)).toBe(Math.round(k.cooldownMs * (1 - content.combat.gear.cdrCap)));
    expect(w.hero.skillCost(k)).toBe(Math.round(k.manaCost * (1 - content.combat.gear.skillCostCap)));
  });

  it('manaRegen cộng vào hồi mana nền', () => {
    const w = yard('crystal_mine', 'mage', gear({ manaRegen: 3 }));
    expect(w.hero.manaRegen).toBe(content.combat.manaRegenPerSec + 3);
    w.hero.mana = 0;
    run(w, 1000);
    expect(w.hero.mana).toBeCloseTo(content.combat.manaRegenPerSec + 3, 0);
    w.hero.applyGear(gear({ manaRegen: 50 }));
    expect(w.hero.manaRegen).toBe(content.combat.manaRegenPerSec + content.combat.gear.manaRegenCap);
  });

  it('rangedDamage tăng sát thương đạn (đánh thường + kỹ năng), có trần', () => {
    const w = yard('crystal_mine', 'ranger');
    const base = shootRight(w).damage;
    w.hero.applyGear(gear({ rangedDamage: 0.2 }));
    expect(shootRight(w).damage).toBe(Math.round(w.hero.atk * 1.2));
    expect(base).toBe(Math.round(w.hero.atk));
    w.hero.applyGear(gear({ rangedDamage: 5 }));
    expect(w.hero.rangedMul).toBe(1 + content.combat.gear.rangedDamageCap);
  });
});

describe('hiệu ứng 6 món bộ nghề', () => {
  it('periodic_shield (Vệ Binh): chịu đòn → khiên % máu, hút đòn sau, hồi chiêu', () => {
    const w = yard('crystal_mine', 'guardian', gear({ specials: [{ id: 'periodic_shield', value: 0.1, cooldownMs: 8000 }] }));
    const h = w.hero;
    const from = { x: h.pos.x + 40, y: h.pos.y };
    w.damageHero(100, from, 0);
    const hp1 = h.hp;
    expect(hp1).toBeLessThan(h.maxHp);
    expect(h.gearShield).toBe(Math.round(h.maxHp * 0.1));
    let evs = w.drainEvents();
    expect(evs.some((e) => e.type === 'gearShield' && e.on && e.absorbed === 0)).toBe(true);
    // Đòn nhỏ kế tiếp bị khiên hút trọn.
    h.iframesUntil = 0;
    w.damageHero(30, from, 0);
    expect(h.hp).toBe(hp1);
    expect(h.gearShield).toBeLessThan(Math.round(h.maxHp * 0.1));
    // Hồi chiêu chưa xong: khiên hết hạn rồi chịu đòn không bật lại.
    run(w, content.combat.gear.shieldMs + 100);
    h.iframesUntil = 0;
    w.damageHero(30, from, 0);
    expect(h.hp).toBeLessThan(hp1);
    expect(h.gearShield).toBe(0);
    // Sau hồi chiêu: bật lại.
    run(w, 8000);
    h.iframesUntil = 0;
    w.damageHero(30, from, 0);
    evs = w.drainEvents();
    expect(h.gearShield).toBeGreaterThan(0);
  });

  it('pierce (Lữ Khách Gió): mũi tên đánh thường xuyên thêm 1 quái, sát thương sau xuyên giảm', () => {
    const w = yard('crystal_mine', 'ranger', gear({ specials: [{ id: 'pierce', value: 0.5, cooldownMs: 0 }] }));
    w.hero.setFacing(1, 0);
    const a = place(w, 'golem_dam', 2);
    const b = place(w, 'golem_dam', 4);
    const c = place(w, 'golem_dam', 6);
    const hits: { uid: number; damage: number }[] = [];
    run(w, 1500, { ...STILL, attack: true }, (evs) => {
      for (const e of evs) if (e.type === 'enemyHit') hits.push({ uid: e.uid, damage: e.damage });
      return hits.length >= 2;
    });
    run(w, 800); // đợi viên đạn bay hết
    expect(hits.slice(0, 2).map((x) => x.uid)).toEqual([a.uid, b.uid]);
    expect(c.hp).toBe(c.maxHp); // chỉ xuyên 1 quái
    // Không có bộ: dừng ở quái đầu.
    const w2 = yard('crystal_mine', 'ranger');
    w2.hero.setFacing(1, 0);
    place(w2, 'golem_dam', 2);
    const b2 = place(w2, 'golem_dam', 4);
    run(w2, 1500, { ...STILL, attack: true });
    expect(b2.hp).toBe(b2.maxHp);
  });

  it('bonus_spell (Tinh Tú): dùng kỹ năng → sao rơi trúng quái gần nhất; hồi chiêu 6 s', () => {
    const w = yard('crystal_mine', 'mage', gear({ specials: [{ id: 'bonus_spell', value: 0.3, cooldownMs: 6000 }] }));
    w.hero.setFacing(-1, 0);
    w.hero.mana = w.hero.maxMana;
    const e = place(w, 'golem_dam', 3); // phía sau lưng → kỹ năng bắn hướng khác, chỉ sao rơi trúng
    e.hp = e.maxHp = 1e6;
    let evs = run(w, 1200, { ...STILL, skill: 'K' }, (x) => x.some((v) => v.type === 'strike'));
    expect(evs.some((v) => v.type === 'strike' && v.fx === 'star')).toBe(true);
    expect(e.hp).toBeLessThan(e.maxHp);
    // Lần tung thứ hai trong 6 s: không có sao.
    run(w, Math.max(0, w.hero.cooldownUntil.K! - w.time) + 50);
    w.hero.mana = w.hero.maxMana;
    evs = run(w, 1000, { ...STILL, skill: 'K' });
    expect(evs.some((v) => v.type === 'skillCast')).toBe(true);
    expect(evs.some((v) => v.type === 'strike')).toBe(false);
  });
});

describe('khiên đặc biệt quái (M4)', () => {
  it('Golem Khiên: đạn trúng mặt trước bật lệch sang bên, vô hại; đánh từ sau vẫn trúng', () => {
    const w = yard('crystal_mine', 'ranger');
    const g = place(w, 'golem_khien', 3);
    shootRight(w);
    const evs = run(w, 1500);
    expect(g.hp).toBe(g.maxHp);
    expect(evs.some((e) => e.type === 'enemyFx' && e.fx === 'glance')).toBe(true);
    expect(evs.some((e) => e.type === 'heroHurt')).toBe(false);
    expect(w.heroShots.length).toBe(0);
    // Đạn bật lệch không quay về người chơi (bay vuông góc / ra xa).
    const glance = evs.find((e) => e.type === 'enemyFx' && e.fx === 'glance') as Extract<SimEvent, { type: 'enemyFx' }>;
    expect(glance.dir!.x).toBeGreaterThanOrEqual(-0.5);
    // Quay lưng → trúng.
    g.face(1, 0);
    shootRight(w);
    run(w, 1000);
    expect(g.hp).toBeLessThan(g.maxHp);
  });

  // Lô 3 (AUTOMATION-PLAN): khiên Golem Khiên nhấc lên sau cú đập; Nấm Khiên Mũ (code: Nấm Chiến Giáp `nam_dam`).
  it('TC-M4MINE-10-3: Golem Khiên húc xong nhấc khiên 1,5 s (đánh mặt trước trúng), hết 1,5 s khiên chặn lại', () => {
    const w = yard('crystal_mine', 'ranger');
    const g = place(w, 'golem_khien', 2);
    g.freezeUntil = 0;
    g.aggro = true;
    run(w, 5000, STILL, () => g.state === 'recover');
    expect(g.state).toBe('recover');
    const t0 = w.time;
    expect(g.shieldOpenUntil - t0).toBeGreaterThanOrEqual(1500 - 1000 / 60);
    expect(g.shieldOpenUntil - t0).toBeLessThanOrEqual(1500);
    const front = { x: g.pos.x + g.facing.x * 60, y: g.pos.y + g.facing.y * 60 };
    expect(g.shieldBlocks(front, t0 + 1400)).toBe(false); // còn nhấc
    expect(g.shieldBlocks(front, t0 + 1520)).toBe(true); // hạ khiên lại
    // Đánh mặt trước ngay sau cú đập: trúng.
    const hp = g.hp;
    w.hitEnemy(g, 60, front, 0, 0);
    expect(w.drainEvents().some((e) => e.type === 'blocked')).toBe(false);
    expect(g.hp).toBeLessThan(hp);
  });

  it('TC-M4SWAMP-11-1: Nấm Khiên Mũ đối mặt Bé thì đòn phía trước bị chặn', () => {
    const w = yard('mist_swamp', 'ranger');
    const n = place(w, 'nam_dam', 3);
    const hp = n.hp;
    w.hitEnemy(n, 60, w.hero.pos, 0, 0);
    expect(w.drainEvents().some((e) => e.type === 'blocked' && e.uid === n.uid)).toBe(true);
    expect(n.hp).toBe(hp);
  });

  // AC-M4SWAMP-11-1 (PD-413: 0,7 s): viền lóe trắng suốt lúc báo trước húc.
  it('TC-M4SWAMP-11-1: viền lóe trắng 0,7 s (±0,05) trước khi húc', () => {
    const w = yard('mist_swamp', 'ranger');
    const n = place(w, 'nam_dam', 2);
    n.freezeUntil = 0;
    n.aggro = true;
    const evs = run(w, 5000, STILL, (es) => es.some((e) => e.type === 'enemyAttack' && e.uid === n.uid));
    const tel = evs.find((e) => e.type === 'telegraph' && e.uid === n.uid) as Extract<SimEvent, { type: 'telegraph' }>;
    expect(tel.durationMs).toBeGreaterThanOrEqual(650);
    expect(tel.durationMs).toBeLessThanOrEqual(750);
    const flash = evs.find((e) => e.type === 'enemyFx' && e.uid === n.uid && e.fx === 'shield_flash') as Extract<SimEvent, { type: 'enemyFx' }>;
    expect(flash).toBeDefined();
    expect(flash.ms).toBeGreaterThanOrEqual(650);
    expect(flash.ms).toBeLessThanOrEqual(750);
    expect(evs.some((e) => e.type === 'enemyAttack' && e.uid === n.uid)).toBe(true);
  });

  it('TC-M4SWAMP-11-2: đánh điểm sáng vàng sau lưng Nấm Khiên Mũ thì trúng (> 0), mặt trước = 0', () => {
    const w = yard('mist_swamp', 'ranger');
    const n = place(w, 'nam_dam', 3);
    const hp = n.hp;
    w.hitEnemy(n, 60, w.hero.pos, 0, 0); // mặt trước
    expect(n.hp).toBe(hp);
    const back = { x: n.pos.x - n.facing.x * 60, y: n.pos.y - n.facing.y * 60 };
    w.hitEnemy(n, 60, back, 0, 0); // sau lưng
    const hit = w.drainEvents().find((e) => e.type === 'enemyHit' && e.uid === n.uid) as Extract<SimEvent, { type: 'enemyHit' }>;
    expect(hit.damage).toBeGreaterThan(0);
    expect(n.hp).toBeLessThan(hp);
  });

  it('Rùa Long: mai gương dội đạn về phía bắn, có vạch báo, chậm → bước ngang thì né được', () => {
    const w = yard('sun_moon_castle', 'ranger');
    const r = place(w, 'long_khien', 4);
    shootRight(w);
    const evs = run(w, 500, STILL, (x) => x.some((v) => v.type === 'enemyFx' && v.fx === 'mirror'));
    expect(r.hp).toBe(r.maxHp);
    expect(evs.some((e) => e.type === 'enemyFx' && e.fx === 'mirror')).toBe(true);
    expect(evs.some((e) => e.type === 'telegraph' && e.uid === r.uid && e.shape.type === 'aim')).toBe(true);
    const p = w.projectiles.find((x) => x.ownerUid === r.uid)!;
    expect(p).toBeDefined();
    expect(p.vel.x).toBeLessThan(0);
    expect(Math.hypot(p.vel.x, p.vel.y)).toBeLessThanOrEqual(300);
    // Đứng yên → trúng (sát thương nhỏ).
    const hp = w.hero.hp;
    const hurt = run(w, 2500, STILL, (x) => x.some((v) => v.type === 'heroHurt'));
    expect(hurt.some((v) => v.type === 'heroHurt')).toBe(true);
    expect(hp - w.hero.hp).toBeLessThan(w.hero.maxHp * 0.25);

    // Lần 2: bước ngang khi thấy vạch báo → không trúng.
    const w2 = yard('sun_moon_castle', 'ranger');
    const r2 = place(w2, 'long_khien', 4);
    shootRight(w2);
    run(w2, 500, STILL, (x) => x.some((v) => v.type === 'enemyFx' && v.fx === 'mirror'));
    const dodge = run(w2, 2500, { ...STILL, my: w2.grid.isSolid(Grid.tileOf(w2.hero.pos.x), Grid.tileOf(w2.hero.pos.y) + 1) ? -1 : 1 });
    expect(dodge.some((v) => v.type === 'heroHurt')).toBe(false);
    expect(r2.hp).toBe(r2.maxHp);
  });

  it('Rùa Long: đánh từ cạnh/lưng hoặc lúc thò đầu cắn thì trúng, không dội', () => {
    const w = yard('sun_moon_castle', 'ranger');
    const r = place(w, 'long_khien', 4);
    r.face(1, 0);
    shootRight(w);
    run(w, 1000);
    expect(r.hp).toBeLessThan(r.maxHp);
    expect(w.projectiles.some((p) => p.ownerUid === r.uid)).toBe(false);
    const hp = r.hp;
    r.face(-1, 0);
    r.setState('telegraph', w.time, 2000); // đang thò đầu cắn
    shootRight(w);
    run(w, 1000);
    expect(r.hp).toBeLessThan(hp);
  });
  describe('Rùa Long Khó: mai gương theo ngày/đêm', () => {
    const setup = (cls: 'ranger' | 'mage', hard: boolean, night: boolean) => {
      const w = yard('sun_moon_castle', cls);
      (w as unknown as { hasDayNight: boolean }).hasDayNight = true;
      if (hard) w.level.quests = [{ difficulty: 'hard' } as never];
      w.time = night ? 400_000 : 1000;
      const r = place(w, 'long_khien', 4);
      w.step(STILL); // cập nhật đồng hồ ngày đêm
      w.drainEvents();
      return { w, r };
    };
    const mirrored = (w: World) => run(w, 600, STILL, (x) => x.some((v) => v.type === 'enemyFx' && v.fx === 'mirror')).some((e) => e.type === 'enemyFx' && e.fx === 'mirror');

    it('Khó ban ngày: đạn vật lý bị dội, đạn phép xuyên mai và gây sát thương', () => {
      const a = setup('ranger', true, false);
      expect(a.w.nightNow).toBe(false);
      shootRight(a.w);
      expect(mirrored(a.w)).toBe(true);
      expect(a.r.hp).toBe(a.r.maxHp);
      const b = setup('mage', true, false);
      shootRight(b.w);
      expect(mirrored(b.w)).toBe(false);
      expect(b.r.hp).toBeLessThan(b.r.maxHp);
    });

    it('Khó ban đêm: đạn phép cũng bị dội', () => {
      const { w, r } = setup('mage', true, true);
      expect(w.nightNow).toBe(true);
      shootRight(w);
      expect(mirrored(w)).toBe(true);
      expect(r.hp).toBe(r.maxHp);
      // Vạch báo cam vẫn có → né được.
      expect(w.dangers.length).toBeGreaterThan(0);
    });

    it('độ khó thường: ban ngày đạn phép vẫn bị dội như cũ', () => {
      const { w, r } = setup('mage', false, false);
      shootRight(w);
      expect(mirrored(w)).toBe(true);
      expect(r.hp).toBe(r.maxHp);
    });
  });
});

describe('bot đánh Rùa Long Khó (mai gương theo ngày/đêm)', () => {
  const LEVEL = 50;
  const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
  /** Sân Lâu Đài, 1 Rùa Long thật (không đóng băng), Khó, ngày/đêm ghim cố định; bot đánh tới khi rùa chết. */
  function duel(cls: 'guardian' | 'ranger' | 'mage', night: boolean, seed: string) {
    const a = bossArena('sun_moon_castle', LEVEL)!;
    a.level.spawns = a.level.spawns.filter((s) => s.kind !== 'boss');
    const w = new World(a.level, content, { seed, heroStats: referenceHeroStats(content, cls, LEVEL), heroGear: referenceHeroGear(content, cls, LEVEL) });
    w.enemies.length = 0;
    w.level.quests = [{ difficulty: 'hard' } as never];
    Object.defineProperty(w, 'nightNow', { get: () => night });
    w.hero.skills = skillsFor(content, cls, LEVEL);
    w.hero.weapon = WEAPON[cls];
    if (cls === 'guardian') w.hero.hasShield = true;
    const free = (x: number, y: number) => !w.grid.isSolid(x, y);
    outer: for (let y = 1; y < w.grid.h - 1; y++)
      for (let x = 4; x < w.grid.w - 8; x++) {
        let ok = true;
        for (let dx = -4; dx <= 8 && ok; dx++) for (let dy = -1; dy <= 1 && ok; dy++) ok = free(x + dx, y + dy);
        if (!ok) continue;
        w.hero.pos = { x: x * 64 + 32, y: y * 64 + 32 };
        w.hero.prev = { ...w.hero.pos };
        const r = w.spawnEnemy('long_khien', x + 4, y);
        r.face(-1, 0);
        break outer;
      }
    const turtle = w.enemies[0]!;
    turtle.maxHp = turtle.hp = turtle.maxHp * 12; // kéo dài trận để cách đánh của bot thật sự được thử (người chơi tham chiếu hạ rùa trong ~3 s)
    const bot = new Bot(w, { chests: false });
    let downs = 0;
    let mirrored = 0;
    let hurtByMirror = 0;
    let areaCasts = 0;
    for (let i = 0; i < 60 * 180 && turtle.alive; i++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'heroDown') downs++;
        if (e.type === 'enemyFx' && e.fx === 'mirror') mirrored++;
        if (e.type === 'heroHurt') hurtByMirror++;
        if (e.type === 'skillCast' && e.key !== 'K') areaCasts++;
      }
    }
    return { w, turtle, downs, mirrored, hurtByMirror, areaCasts, secs: w.time / 1000 };
  }

  describe.each([
    ['ngày', false],
    ['đêm', true],
  ] as const)('Khó ban %s', (_label, night) => {
    it.each(['guardian', 'ranger', 'mage'] as const)('%s hạ Rùa Long, bị hạ ≤ 1 lần', (cls) => {
      const r = duel(cls, night, `rua-${cls}-${night}`);
      console.log(`rùa ${night ? 'đêm' : 'ngày'}/${cls}: ${r.secs.toFixed(1)} s, dội ${r.mirrored}, trúng ${r.hurtByMirror}, bị hạ ${r.downs}`);
      expect(r.turtle.alive).toBe(false);
      expect(r.downs).toBeLessThanOrEqual(1);
      if (cls !== 'guardian') expect(r.hurtByMirror).toBeLessThanOrEqual(2); // né đạn dội nhờ vạch báo cam
      // Bot dùng kỹ năng vùng/choáng (L/␣) khi mai gương đang chặn đòn thường của mình.
      if (cls === 'ranger' || (cls === 'mage' && night)) expect(r.areaCasts).toBeGreaterThan(0);
      if (cls === 'mage' && !night) expect(r.mirrored).toBe(0); // pháp sư ban ngày: đạn phép xuyên mai, không bị dội
    }, 240_000);
  });
});
