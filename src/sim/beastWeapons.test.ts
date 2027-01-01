// GT-3 (TECH-099 §5.2, US-099 mục 4): đòn thường của Còi Thú, Trượng Bạn Thú, Roi Dây Leo. Số đọc từ content.
import { describe, expect, it } from 'vitest';
import { getContent, WeaponType } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import { BUFFS } from './buffs';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import { RANGED_WEAPONS, MELEE_WEAPONS, type HeroWeapon } from './hero';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const cfg = content.combat;
const stats = baseStats(content.classes.get('beastmaster')!, content.progression, 5);
const BIG = ['###################', '#.................#', '#.................#', '#.................#', '#...P.............#', '#.................#', '#.................#', '#.................#', '###################'];
const ms = (t: number) => Math.ceil(t / STEP_MS);

const mk = (weapon: HeroWeapon) => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: stats });
  w.enemies.length = 0;
  w.hero.weapon = weapon;
  w.hero.setFacing(1, 0);
  return w;
};
const step = (w: World, n = 1, attack = false) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(attack ? { ...NO_INPUT, attack: true } : NO_INPUT);
    ev.push(...w.drainEvents());
  }
  return ev;
};
/** Bấm một lần rồi chờ đòn bay tới. */
const attackOnce = (w: World) => [...step(w, 1, true), ...step(w, ms(1100))];
/** Quái đứng yên tại (dx, dy) px so với bé, máu rất lớn, giáp 0. */
function foe(w: World, dx: number, dy: number, still = true): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  if (still) Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
  e.pos.x = h.pos.x + dx;
  e.pos.y = h.pos.y + dy;
  e.prev.x = e.pos.x;
  e.prev.y = e.pos.y;
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7;
  e.defense = 0;
  return e;
}
/** Đặt lại chỗ đứng (đòn đẩy lùi làm quái xa dần qua nhiều đòn). */
const put = (w: World, e: Enemy, dx: number, dy = 0) => {
  e.pos.x = e.prev.x = w.hero.pos.x + dx;
  e.pos.y = e.prev.y = w.hero.pos.y + dy;
};
const lost = (e: Enemy) => e.maxHp - e.hp;
const pups = (ev: SimEvent[]) => ev.filter((e) => e.type === 'heroShot' && e.fx === 'beast_pup').length;
const enemyHits = (ev: SimEvent[]) => ev.filter((e) => e.type === 'enemyHit') as Extract<SimEvent, { type: 'enemyHit' }>[];

describe('kiểu vũ khí', () => {
  it('mọi WeaponType thuộc đúng một nhóm: bắn hoặc cận chiến', () => {
    const all = [...RANGED_WEAPONS, ...MELEE_WEAPONS] as string[];
    expect([...all].sort()).toEqual([...WeaponType.options].sort());
    expect(MELEE_WEAPONS).toContain('vinewhip');
  });
  it('dữ liệu của Kane nạp được đủ trường', () => {
    expect(cfg.ranged.whistle).toMatchObject({ rangeTiles: 5, damageMul: 1.2, beastEvery: 3, beastMul: 0.9 });
    expect(cfg.ranged.beaststaff).toMatchObject({ rangeTiles: 5, aoeRadius: 64, aoeMul: 1, damageMul: 2.9 });
    expect(cfg.vinewhip).toMatchObject({ range: 192, arcDeg: 100, windupMs: 400, recoverMs: 450, damageMul: 3.1, rootMs: 500 });
  });
});

describe('Còi Thú (AC-099-4-3, 4-4)', () => {
  it('sóng còi tầm 5 ô; nút Còi Vang +10 % tầm', () => {
    const far = (range: number) => {
      const w = mk('whistle');
      w.hero.shotRange = range;
      const e = foe(w, 385, 0);
      attackOnce(w);
      return lost(e);
    };
    expect(far(0)).toBe(0);
    expect(far(0.1)).toBeGreaterThan(0);
  });

  it('2 đòn trúng và 1 đòn trượt chưa gọi thú; đòn trúng thứ ba gọi đúng 1 con cắn đúng mục tiêu, đếm về 0', () => {
    const w = mk('whistle');
    const e = foe(w, 3 * TILE, 0);
    const first = [...attackOnce(w), ...(put(w, e, 3 * TILE), attackOnce(w))];
    w.hero.setFacing(-1, 0);
    const miss = attackOnce(w);
    w.hero.setFacing(1, 0);
    expect(pups([...first, ...miss])).toBe(0);
    expect(w.hero.whistleHits).toBe(2);
    put(w, e, 3 * TILE);
    const third = attackOnce(w);
    expect(pups(third)).toBe(1);
    const dmg = enemyHits(third).map((h) => h.damage);
    expect(dmg).toHaveLength(2); // sóng còi + thú nhỏ
    expect(dmg[1]! / dmg[0]!).toBeLessThan(0.95); // 0,9 so với 1,2 (dao động sát thương ±10 %)
    expect(w.hero.whistleHits).toBe(0); // đòn của thú không được đếm
    expect(w.heroShots).toHaveLength(0);
  });

  it('thú nhỏ sát thương atk × 0,9, nhanh theo nút Còi Gấp', () => {
    const w = mk('whistle');
    w.hero.projSpeed = 0.06;
    foe(w, 3 * TILE, 0);
    w.hero.whistleHits = 2;
    step(w, 1, true);
    for (let i = 0; i < 60 && !w.heroShots.some((s) => s.fx === 'beast_pup'); i++) step(w);
    const pup = w.heroShots.find((s) => s.fx === 'beast_pup')!;
    expect(pup.damage).toBe(Math.round(w.hero.atk * 0.9));
    expect(Math.hypot(pup.vel.x, pup.vel.y)).toBeCloseTo(480 * 1.06);
  });

  it('đổi vũ khí hoặc ngã: bộ đếm về 0', () => {
    const w = mk('whistle');
    w.hero.whistleHits = 2;
    w.hero.weapon = 'vinewhip';
    step(w);
    expect(w.hero.whistleHits).toBe(0);
    w.hero.weapon = 'whistle';
    w.hero.whistleHits = 2;
    w.hero.hp = 1;
    w.damageHero(1e6, { x: w.hero.pos.x + 10, y: w.hero.pos.y }, 0, w.hero);
    expect(w.hero.state).toBe('down');
    expect(w.hero.whistleHits).toBe(0);
  });
});

describe('Trượng Bạn Thú (AC-099-4-5, 4-6, 8-9)', () => {
  const blast = (radius: number) => {
    const w = mk('beaststaff');
    w.hero.shotRadius = radius;
    const target = foe(w, 3 * TILE, 0);
    const near = foe(w, 3 * TILE + 20, 55);
    const edge = foe(w, 3 * TILE, -105);
    return { ev: attackOnce(w), target, near, edge };
  };
  it('nổ vùng: mỗi quái trong bán kính nhận đúng 1 đòn; ngoài bán kính không', () => {
    const { ev, target, near, edge } = blast(0);
    const count = (e: Enemy) => enemyHits(ev).filter((h) => h.uid === e.uid).length;
    expect([count(target), count(near), count(edge)]).toEqual([1, 1, 0]);
  });
  it('Chỉ Rộng: bán kính +0,5 ô', () => {
    expect(lost(blast(TILE / 2).edge)).toBeGreaterThan(0);
  });
  it('giữ đánh 6 s: ít đòn hơn Còi Thú', () => {
    const count = (weapon: HeroWeapon) => step(mk(weapon), ms(6000), true).filter((e) => e.type === 'heroAttack').length;
    expect(count('beaststaff')).toBeLessThan(count('whistle'));
    expect(count('beaststaff')).toBeLessThanOrEqual(8);
  });
});

describe('Roi Dây Leo (AC-099-4-7, 4-8, 8-10)', () => {
  const lash = (rootAdd = 0, range = 0, dx = 180, dy = 0) => {
    const w = mk('vinewhip');
    w.hero.rootAdd = rootAdd;
    w.hero.shotRange = range;
    const e = foe(w, dx, dy);
    const ev = step(w, 1, true);
    for (let i = 0; i < 60 && !w.hero.attackHitDone; i++) ev.push(...step(w));
    return { w, e, ev, stun: ev.find((x) => x.type === 'enemyStunned') as Extract<SimEvent, { type: 'enemyStunned' }> | undefined };
  };
  it('quái trong cung trước mặt nhận đòn và bị trói 500 ms; sau lưng và quá tầm thì không', () => {
    const hit = lash();
    expect(lost(hit.e)).toBeGreaterThan(0);
    expect(hit.stun?.ms).toBe(500);
    expect(hit.e.freezeUntil - hit.w.time).toBeCloseTo(500, -2);
    expect(lost(lash(0, 0, -100).e)).toBe(0);
    expect(lost(lash(0, 0, 230).e)).toBe(0);
    expect(hit.w.heroShots).toHaveLength(0);
  });
  it('nút Roi Trói: 600 ms; nút Roi Dài: tầm 3,5 ô', () => {
    expect(lash(100).stun?.ms).toBe(600);
    expect(lost(lash(0, 0.167, 230).e)).toBeGreaterThan(0);
  });
  it('quất trúng boss: boss mất máu, không bị trói', () => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 's', heroStats: stats });
    w.enemies.length = 0;
    const b = w.boss!;
    (b as unknown as { update: () => void }).update = () => {};
    Object.defineProperty(b, 'invulnerable', { get: () => false });
    (b as unknown as { shieldBlocks: () => boolean }).shieldBlocks = () => false;
    b.state = 'idle' as never;
    w.hero.weapon = 'vinewhip';
    w.hero.pos = { x: b.pos.x - 100, y: b.pos.y };
    w.hero.setFacing(1, 0);
    const hp = b.hp;
    const ev = attackOnce(w);
    expect(b.hp).toBeLessThan(hp);
    expect(ev.some((e) => e.type === 'enemyStunned')).toBe(false);
  });

  it('trói (kể cả nút) ngắn hơn nhịp đánh khi có buff tốc đánh', () => {
    const w = cfg.vinewhip;
    expect(w.rootMs! + 100).toBeLessThan((w.windupMs + w.recoverMs) / (1 + BUFFS.atkSpeed.amount));
  });

  for (const [name, buff, rootAdd] of [['thường', false, 0], ['buff tốc đánh', true, 0], ['buff tốc đánh + nút Roi Trói', true, 100]] as const)
    it(`giữ đánh 15 s (${name}): quái thường không đứng yên mãi, giây nào cũng tự đi được`, () => {
      const w = mk('vinewhip');
      w.hero.rootAdd = rootAdd;
      if (buff) w.applyBuff(w.hero, 'atkSpeed');
      const e = foe(w, 150, 0, false);
      Object.assign(e, { def: { ...e.def, attack: { ...e.def.attack, triggerTiles: 0 } } }); // chỉ đuổi, để "tự đi" đo được mỗi giây
      const acted: number[] = [];
      let roots = 0;
      for (let s = 0; s < 15; s++) {
        let n = 0;
        for (let i = 0; i < ms(1000); i++) {
          put(w, e, 150); // giữ trong tầm roi để lần nào cũng trúng
          w.hero.hp = w.hero.maxHp;
          w.hero.knock.until = 0;
          if (w.hero.state === 'hurt') w.hero.setState('idle', w.time);
          roots += step(w, 1, true).filter((x) => x.type === 'enemyStunned').length;
          if (Math.hypot(e.pos.x - w.hero.pos.x, e.pos.y - w.hero.pos.y) < 149.9) n++; // tự bước về phía bé
        }
        acted.push(n);
      }
      expect(roots).toBeGreaterThanOrEqual(15);
      expect(Math.min(...acted)).toBeGreaterThan(0);
    });
});

// K943 N3 (AC-099-4-4, 4-7, 6-1): Còi lên trùm / bị chặn / sóng xuyên / thú nhỏ bám đích, công của bé ghế khác 0, góc cung Roi.
const atBoss = (weapon: HeroWeapon, seats = 1, seat = 0) => {
  const w = new World(bossArena('forest', 10)!.level, content, { seed: 's', ...(seats > 1 ? { party: Array.from({ length: seats }, () => ({ stats })) } : { heroStats: stats }) });
  w.enemies.length = 0;
  const b = w.boss!;
  let blocked = false;
  (b as unknown as { update: () => void }).update = () => {};
  Object.defineProperty(b, 'invulnerable', { get: () => blocked });
  (b as unknown as { shieldBlocks: () => boolean }).shieldBlocks = () => false;
  b.state = 'idle' as never;
  const h = w.heroes[seat]!;
  h.weapon = weapon;
  h.pos = { x: b.pos.x - 130, y: b.pos.y };
  h.setFacing(1, 0);
  return { w, b, h, block: (v: boolean) => void (blocked = v) };
};
/** Bé ghế `seat` bấm đánh một lần (các ghế khác đứng yên) rồi chờ. */
const attackAs = (w: World, seat: number) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i <= ms(1100); i++) {
    w.step(w.heroes.length > 1 ? w.heroes.map((_, s) => (s === seat && i === 0 ? { ...NO_INPUT, attack: true } : NO_INPUT)) : i === 0 ? { ...NO_INPUT, attack: true } : NO_INPUT);
    ev.push(...w.drainEvents());
  }
  return ev;
};
const bossHits = (ev: SimEvent[]) => ev.filter((e) => e.type === 'bossHit') as Extract<SimEvent, { type: 'bossHit' }>[];

describe('Còi Thú: các ca K943 (AC-099-4-4, 6-1)', () => {
  it('sóng lên trùm được đếm: 3 đòn gọi 1 thú, thú cắn trùm và không được đếm', () => {
    const { w, h } = atBoss('whistle');
    const ev = [...attackAs(w, 0), ...attackAs(w, 0), ...attackAs(w, 0)];
    expect(pups(ev)).toBe(1);
    expect(bossHits(ev)).toHaveLength(4);
    expect(h.whistleHits).toBe(0);
  });

  it('đòn bị chặn (trùm bất tử, khiên quái) không được đếm', () => {
    const boss = atBoss('whistle');
    boss.h.whistleHits = 2;
    boss.block(true);
    expect(pups(attackAs(boss.w, 0))).toBe(0);
    expect(boss.h.whistleHits).toBe(2);

    const w = mk('whistle');
    const e = foe(w, 3 * TILE, 0);
    e.ward = 99;
    w.hero.whistleHits = 2;
    const ev = attackOnce(w);
    expect(ev.some((x) => x.type === 'blocked')).toBe(true);
    expect([pups(ev), w.hero.whistleHits]).toEqual([0, 2]);
  });

  it('một sóng xuyên hai quái chỉ đếm một lần', () => {
    const w = mk('whistle');
    w.hero.kitPierce = true;
    const a = foe(w, 2 * TILE, 0);
    const b = foe(w, 3 * TILE, 0);
    attackOnce(w);
    expect([lost(a) > 0, lost(b) > 0]).toEqual([true, true]);
    expect(w.hero.whistleHits).toBe(1);
  });

  it('thú nhỏ bám đích: quái dời khỏi đường thẳng vẫn bị cắn', () => {
    const w = mk('whistle');
    const e = foe(w, 4 * TILE, 0);
    w.hero.whistleHits = 2;
    step(w, 1, true);
    for (let i = 0; i < 60 && !w.heroShots.some((s) => s.fx === 'beast_pup'); i++) step(w);
    expect(w.heroShots.some((s) => s.fx === 'beast_pup')).toBe(true);
    put(w, e, 3 * TILE, 110);
    const hp = e.hp;
    step(w, ms(900));
    expect(e.hp).toBeLessThan(hp);
  });

  it('bé ghế 1: đếm, thú nhỏ và công trên quái, trùm đều tính cho ghế 1', () => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', party: [{ stats }, { stats }] });
    w.enemies.length = 0;
    const h = w.heroes[1]!;
    h.weapon = 'whistle';
    h.setFacing(1, 0);
    h.pos = { x: h.pos.x, y: h.pos.y + TILE };
    const e = foe(w, 0, 0);
    e.pos.x = e.prev.x = h.pos.x + 3 * TILE;
    e.pos.y = e.prev.y = h.pos.y;
    h.whistleHits = 2;
    const ev = attackAs(w, 1);
    expect(enemyHits(ev).map((x) => x.seat)).toEqual([1, 1]);
    expect([w.heroes[0]!.whistleHits, h.whistleHits]).toEqual([0, 0]);

    const boss = atBoss('whistle', 2, 1);
    boss.h.whistleHits = 2;
    expect(bossHits(attackAs(boss.w, 1)).map((x) => x.seat)).toEqual([1, 1]);
  });
});

describe('Roi Dây Leo: các ca K943 (AC-099-4-7)', () => {
  const at = (deg: number) => {
    const w = mk('vinewhip');
    foe(w, 80, 0); // quái gần ở chính diện giữ hướng đánh (đòn tự ngắm con gần nhất)
    const e = foe(w, 150 * Math.cos((deg * Math.PI) / 180), 150 * Math.sin((deg * Math.PI) / 180));
    attackOnce(w);
    return lost(e) > 0;
  };
  it('cung 100 độ: 45 độ mỗi bên trúng, 55 độ trượt', () => {
    expect([at(45), at(-45), at(55), at(-55)]).toEqual([true, true, false, false]);
  });

  it('đòn roi của bé ghế 1 tính công cho ghế 1 (quái và trùm)', () => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', party: [{ stats }, { stats }] });
    w.enemies.length = 0;
    const h = w.heroes[1]!;
    h.weapon = 'vinewhip';
    h.setFacing(1, 0);
    h.pos = { x: h.pos.x, y: h.pos.y + TILE };
    const e = foe(w, 0, 0);
    e.pos.x = e.prev.x = h.pos.x + 150;
    e.pos.y = e.prev.y = h.pos.y;
    expect(enemyHits(attackAs(w, 1)).map((x) => x.seat)).toEqual([1]);

    const boss = atBoss('vinewhip', 2, 1);
    boss.h.pos.x = boss.b.pos.x - 100;
    expect(bossHits(attackAs(boss.w, 1)).map((x) => x.seat)).toEqual([1]);
  });
});

// K-260101-11 (K993 BT-5).
describe('BT-5 · biên tầm, chọn đích, nhịp (AC-099-4-3, 4-5, 4-6, 4-7)', () => {
  it('Còi: sóng còi bay đúng 5 ô (320 px) rồi tan', () => {
    const w = mk('whistle');
    let a: { x: number; y: number } | undefined;
    let far = 0;
    for (let i = 0; i < 120; i++) {
      step(w, 1, i === 0);
      const p = w.heroShots[0];
      if (!p) continue;
      a ??= { ...p.prev };
      far = Math.hypot(p.pos.x - a.x, p.pos.y - a.y);
    }
    expect(far).toBeLessThanOrEqual(320);
    expect(far).toBeGreaterThan(320 - 480 / 60 - 1);
    expect(w.heroShots).toHaveLength(0);
  });

  /** Góc bay (độ) của đạn Trượng khi có quái ở `deg`/250 px và một quái sau lưng. */
  const aim = (deg: number | null, face: [number, number] = [1, 0]) => {
    const w = mk('beaststaff');
    w.hero.setFacing(...face);
    const back = foe(w, -90, 0);
    const t = deg === null ? null : foe(w, 250 * Math.cos((deg * Math.PI) / 180), 250 * Math.sin((deg * Math.PI) / 180));
    step(w, 1, true);
    let shot: number | undefined;
    for (let i = 0; i < ms(1300); i++) {
      step(w);
      const p = w.heroShots[0];
      if (p && shot === undefined) shot = Math.round((Math.atan2(p.vel.y, p.vel.x) * 180) / Math.PI);
    }
    return { shot, target: t ? lost(t) > 0 : false, back: lost(back) };
  };
  it.each([0, 40, -40, 49])('Trượng: quái ở %i độ được chọn, quái gần hơn sau lưng thì không', (deg) => {
    expect(aim(deg)).toEqual({ shot: deg, target: true, back: 0 });
  });
  it('Trượng: 70 độ ngoài ±50 → bắn theo hướng mặt; không đích cũng vậy', () => {
    expect(aim(70)).toEqual({ shot: 0, target: false, back: 0 });
    expect(aim(null)).toEqual({ shot: 0, target: false, back: 0 });
    expect(aim(null, [0, 1])).toEqual({ shot: 90, target: false, back: 0 });
  });

  it('giữ đánh 6 s: Còi nhả 14 đạn, Trượng 7', () => {
    const shots = (weapon: HeroWeapon) => step(mk(weapon), Math.floor(6000 / STEP_MS), true).filter((e) => e.type === 'heroShot').length;
    expect([shots('whistle'), shots('beaststaff')]).toEqual([14, 7]);
  });

  it('Roi: 192 px ở ±45 độ trúng × 3,1 ATK; 55 độ, sau lưng, 214 px trở ra trượt', () => {
    const lash = (d: number, deg: number) => {
      const w = mk('vinewhip');
      w.rng.next = () => 0.5;
      if (deg) foe(w, 60, 0); // giữ hướng quất chính diện
      const e = foe(w, d * Math.cos((deg * Math.PI) / 180), d * Math.sin((deg * Math.PI) / 180));
      attackOnce(w);
      return Math.round((lost(e) / w.hero.atk) * 10) / 10;
    };
    expect([lash(192, 45), lash(192, -45)]).toEqual([3.1, 3.1]);
    expect([lash(192, 55), lash(192, 180), lash(214, 0), lash(240, 0)]).toEqual([0, 0, 0, 0]);
  });

  it('Roi: nhịp giữ đánh 850 ms (làm tròn theo tick)', () => {
    const w = mk('vinewhip');
    const at: number[] = [];
    for (let i = 0; i < ms(6000); i++) if (step(w, 1, true).some((e) => e.type === 'heroAttack')) at.push(w.time);
    const gaps = at.slice(1).map((t, i) => t - at[i]!);
    expect(gaps.length).toBeGreaterThan(3);
    for (const g of gaps) {
      expect(g).toBeGreaterThanOrEqual(850 - 1);
      expect(g).toBeLessThanOrEqual(850 + STEP_MS + 1);
    }
  });
});
