// S97-13 C5 · behavior `potion` (PD-668, TECH-DUOC-SI-097 §11 B5) + tham số độc tuỳ chọn trên power_shot / slow_zone / rain (T1-T5, §3, §11 B3 B4 B7; US-097 AC-097-3-1, 3-2, 3-14, 7-5, 7-6, 7-8, 7-10).
// Vắng tham số thì chạy đường cũ (không độc, không buff). Bé dựng bằng đường thật (referenceHeroStats / Gear + kitCombat).
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId, type SkillDef } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const BIG = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const BOSS_ROWS = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P....G........#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const LV = 30;
const seat = (cls: ClassId) => ({ stats: referenceHeroStats(content, cls, LV, undefined, undefined, true), gear: referenceHeroGear(content, cls, LV), kit: kitCombat(content, cls, LV), weapon: content.classes.get(cls)!.starterWeapon as never });
const mk = (n = 1, rows = BIG, cls: ClassId = 'alchemist') => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed: 'sk', classKit: true, party: Array.from({ length: n }, () => seat(cls)) });
  for (const h of w.heroes) h.mana = h.maxMana = 9999;
  return w;
};
const sk = (behavior: string, params: Record<string, number | string>, id = `t_${behavior}`): SkillDef => ({ id, behavior, params } as unknown as SkillDef);
function foe(w: World, dx: number, dy = 0): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  e.pos = { x: h.pos.x + dx, y: h.pos.y + dy };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  e.cooldownUntil = 1e9;
  e.freezeUntil = 1e9;
  return e;
}
const place = (w: World, seatNo: number, dx: number, dy = 0) => {
  const o = w.heroes[seatNo]!;
  o.pos = { x: w.hero.pos.x + dx, y: w.hero.pos.y + dy };
  o.prev = { ...o.pos };
};
const cast = (w: World, s: SkillDef, seatNo = 0) => getSkill(s.behavior).release(w, s, w.heroes[seatNo]!);
const run = (w: World, ticks: number) => {
  for (let i = 0; i < ticks; i++) w.step(NO_INPUT);
};

describe('potion · chọn người nhận theo PD-668 (B5)', () => {
  const a = (extra: Record<string, number | string> = {}) => sk('potion', { pick: 'nearest', rangeTiles: 7, buffDamage: 0.2, buffMs: 6000, ...extra }, 'flask_power');
  it('a, n = 3: nhận 1 bạn GẦN NHẤT khác mình; bé khác và chính mình không nhận (AC-3-1)', () => {
    const w = mk(3);
    place(w, 1, 200);
    place(w, 2, 120);
    cast(w, a());
    expect(w.heroes[2]!.alchAmt('damage', w.time)).toBe(0.2);
    expect(w.heroes[1]!.alchAmt('damage', w.time)).toBe(0);
    expect(w.hero.alchAmt('damage', w.time)).toBe(0);
  });
  it('a: hoà khoảng cách thì ghế nhỏ hơn', () => {
    const w = mk(3);
    place(w, 1, 0, 150);
    place(w, 2, 0, -150);
    cast(w, a());
    expect(w.heroes[1]!.alchAmt('damage', w.time)).toBe(0.2);
    expect(w.heroes[2]!.alchAmt('damage', w.time)).toBe(0);
  });
  it('a: bạn ngã / ngoài tầm / sau tường không tính; hết bạn thì lên chính mình (AC-3-2, PD-668)', () => {
    const w = mk(3);
    place(w, 1, 100);
    place(w, 2, 5 * TILE); // trong tầm 7 ô nhưng ta cho ngã
    w.heroes[1]!.state = 'down';
    w.heroes[2]!.removed = true;
    cast(w, a());
    expect(w.hero.alchAmt('damage', w.time)).toBe(0.2);
    const w2 = mk(2);
    place(w2, 1, 8 * TILE); // ngoài tầm 7 ô
    cast(w2, a());
    expect(w2.heroes[1]!.alchAmt('damage', w2.time)).toBe(0);
    expect(w2.hero.alchAmt('damage', w2.time)).toBe(0.2);
  });
  it('a, một mình (n = 1): rơi lên chính mình, 0 lỗi', () => {
    const w = mk(1);
    expect(() => cast(w, a())).not.toThrow();
    expect(w.hero.alchAmt('damage', w.time)).toBe(0.2);
  });
  it('b (self_zone): mọi bé trong bán kính TÂM–TÂM, gồm mình; đúng 144 nhận, 145 không (AC-3-1)', () => {
    const w = mk(3);
    place(w, 1, 144);
    place(w, 2, 145);
    cast(w, sk('potion', { pick: 'self_zone', radius: 144, buffDamage: 0.16, buffMs: 6000 }, 'flask_power_b'));
    expect(w.hero.alchAmt('damage', w.time)).toBeCloseTo(0.16, 9);
    expect(w.heroes[1]!.alchAmt('damage', w.time)).toBeCloseTo(0.16, 9);
    expect(w.heroes[2]!.alchAmt('damage', w.time)).toBe(0);
  });
  it('c (cone): bạn trong tầm VÀ trong nón quanh hướng nhìn nhận; ngoài nón / ngoài tầm / chính mình không (AC-3-1)', () => {
    const c = () => sk('potion', { pick: 'cone', rangeTiles: 4, spreadDeg: 30, buffDamage: 0.2, buffMs: 4200 }, 'flask_power_c');
    const w = mk(3);
    w.hero.setFacing(1, 0);
    place(w, 1, 200, 10); // trong nón
    place(w, 2, 200, 200); // ngoài nón (±15°)
    cast(w, c());
    expect(w.heroes[1]!.alchAmt('damage', w.time)).toBe(0.2);
    expect(w.heroes[2]!.alchAmt('damage', w.time)).toBe(0);
    expect(w.hero.alchAmt('damage', w.time)).toBe(0);
    const w2 = mk(2);
    w2.hero.setFacing(1, 0);
    place(w2, 1, 5 * TILE); // ngoài tầm 4 ô
    cast(w2, c());
    expect(w2.heroes[1]!.alchAmt('damage', w2.time)).toBe(0);
  });
  it('c, một mình: không có bạn trong chùm → không buff, không lỗi (AC-3-14)', () => {
    const w = mk(1);
    expect(() => cast(w, sk('potion', { pick: 'cone', rangeTiles: 4, spreadDeg: 30, buffSpeed: 0.25, buffMs: 3500 }, 'x'))).not.toThrow();
    expect(w.hero.alchBuff.length).toBe(0);
  });
});

describe('potion · loại buff, thời hạn, nguồn', () => {
  it('3 loại cùng lúc (Mưa Thuốc Thần): mỗi loại hạn riêng, hết là tắt; giáp c = 4200 ms', () => {
    const w = mk(1);
    cast(w, sk('potion', { pick: 'self_zone', radius: 192, buffDamage: 0.15, buffSpeed: 0.15, buffDef: 0.15, buffMs: 5000 }, 'rain_potion'));
    expect(w.hero.alchBuff.map((b) => b.kind).sort()).toEqual(['damage', 'def', 'speed']);
    run(w, 200); // 3,3 s
    expect(w.hero.alchAmt('def', w.time)).toBe(0.15);
    run(w, 100); // > 5 s
    expect(w.hero.alchAmt('speed', w.time)).toBe(0);
    const w2 = mk(1);
    cast(w2, sk('potion', { pick: 'nearest', rangeTiles: 6, buffDef: 0.25, buffMs: 4200 }, 'armor_c'));
    run(w2, 240); // 4 s
    expect(w2.hero.alchAmt('def', w2.time)).toBe(0.25);
    run(w2, 30);
    expect(w2.hero.alchAmt('def', w2.time)).toBe(0);
  });
  it('cùng chiêu thả lại = làm mới (không chồng); hai Dược Sĩ cùng buff 1 bé → cộng dồn kẹp 0,30 (AC-4-8)', () => {
    const w = mk(2);
    place(w, 1, 100);
    cast(w, sk('potion', { pick: 'nearest', rangeTiles: 7, buffDamage: 0.2, buffMs: 6000 }, 'flask_power'), 0);
    cast(w, sk('potion', { pick: 'nearest', rangeTiles: 7, buffDamage: 0.2, buffMs: 6000 }, 'flask_power'), 0);
    expect(w.heroes[1]!.alchAmt('damage', w.time)).toBe(0.2);
    cast(w, sk('potion', { pick: 'nearest', rangeTiles: 7, buffDamage: 0.2, buffMs: 6000 }, 'flask_power'), 1); // ghế 1 ném lại cho ghế 0... và ghế 0 nhận
    cast(w, sk('potion', { pick: 'self_zone', radius: 300, buffDamage: 0.2, buffMs: 6000 }, 'flask_power_b'), 0);
    expect(w.heroes[1]!.alchAmt('damage', w.time)).toBe(0.3);
  });
});

describe('tham số độc trên power_shot (T1, T2, T4)', () => {
  const shot = (extra: Record<string, number | string> = {}) => sk('power_shot', { rangeTiles: 7, damageMul: 2, ...extra });
  it('đường cũ: vắng tham số độc → đạn không mang độc, quái không dính, anyPoison false', () => {
    const w = mk(1);
    const e = foe(w, 150);
    w.hero.setFacing(1, 0);
    cast(w, shot());
    expect(w.heroShots[0]!.poison).toBeUndefined();
    run(w, 40);
    expect(e.hp).toBeLessThan(e.maxHp);
    expect(e.poisonStacks).toBe(0);
    expect(w.anyPoison).toBe(false);
  });
  it('có poisonStacks / poisonMs: quái trúng dính độc đúng số lớp, hệ chiêu theo skill', () => {
    const w = mk(1);
    const e = foe(w, 150);
    w.hero.setFacing(1, 0);
    cast(w, shot({ poisonStacks: 2, poisonMs: 5000 }));
    run(w, 40);
    expect(e.poisonStacks).toBe(2);
    expect(e.poisonUntil).toBeGreaterThan(w.time);
    expect(w.anyPoison).toBe(true);
    expect(e.poisonSeat).toBe(0);
  });
  it('bình nổ vùng (aoeRadius): quái ăn nổ cũng dính độc + chậm theo quái (slowMs / slowMul)', () => {
    const w = mk(1);
    const a = foe(w, 200);
    const b = foe(w, 200, 40);
    w.hero.setFacing(1, 0);
    cast(w, shot({ poisonStacks: 1, poisonMs: 5000, aoeRadius: 96, aoeMul: 1, slowMs: 2000, slowMul: 0.45 }));
    run(w, 60);
    expect(a.poisonStacks).toBe(1);
    expect(b.poisonStacks).toBe(1);
    expect(a.slowMul).toBe(0.45);
    expect(b.slowUntil).toBeGreaterThan(0);
  });
  it('trúng boss: boss nhận độc (có lớp), KHÔNG chậm', () => {
    const w = mk(1, BOSS_ROWS);
    for (let i = 0; i < 3; i++) w.step(NO_INPUT);
    const b = w.boss!;
    b.pos = { x: w.hero.pos.x + 150, y: w.hero.pos.y };
    b.prev = { ...b.pos };
    w.hero.setFacing(1, 0);
    cast(w, shot({ poisonStacks: 1, poisonMs: 5000, slowMs: 2000, slowMul: 0.45 }));
    run(w, 40);
    expect(b.poisonStacks).toBe(1);
    expect((b as unknown as { slowUntil?: number }).slowUntil).toBeUndefined();
  });
  it('T4 bounces: độc nhảy, tối đa 3 quái nhận (gồm quái đầu), mỗi quái 1 lớp; quái đầu chết thì KHÔNG nhảy (AC-7-5)', () => {
    const w = mk(1);
    const e1 = foe(w, 150);
    const e2 = foe(w, 150 + 130);
    const e3 = foe(w, 150 + 260);
    const e4 = foe(w, 150 + 390);
    w.hero.setFacing(1, 0);
    cast(w, shot({ poisonStacks: 1, poisonMs: 6000, bounces: 2, bounceRangeTiles: 3 }));
    run(w, 90);
    expect([e1, e2, e3].map((e) => e.poisonStacks)).toEqual([1, 1, 1]);
    expect(e4.poisonStacks).toBe(0);
    const w2 = mk(1);
    const f1 = foe(w2, 150);
    const f2 = foe(w2, 280);
    f1.hp = 1;
    w2.hero.setFacing(1, 0);
    cast(w2, shot({ poisonStacks: 1, poisonMs: 6000, bounces: 2, bounceRangeTiles: 3 }));
    run(w2, 60);
    expect(f1.alive).toBe(false);
    expect(f2.poisonStacks).toBe(0);
  });
  it('chùm 5 bong bóng chỉ bong bóng giữa mang độc thì tối đa 1 lớp mỗi lần phun (dùng count + poisonStacks trên 1 viên)', () => {
    const w = mk(1);
    const e = foe(w, 150);
    w.hero.setFacing(1, 0);
    cast(w, shot({ count: 1, poisonStacks: 1, poisonMs: 5000 }));
    run(w, 40);
    expect(e.poisonStacks).toBe(1);
  });
});

describe('tham số nổ khi đủ lớp (T5: burstAt / burstMul / burstRadius / chainMax)', () => {
  const tich = () => sk('power_shot', { rangeTiles: 6, damageMul: 1, poisonStacks: 2, poisonMs: 5000, burstAt: 3, burstMul: 1, burstRadius: 96, fx: 'light' });
  it('Độc Tích Lớp (AC-7-6): lần 1 → 2 lớp, không nổ; lần 2 → đủ 3 → nổ 1 lần, lớp về 0; quái kề trong 96 ăn nổ', () => {
    const w = mk(1);
    const e = foe(w, 150);
    const nb = foe(w, 150, 60);
    w.hero.setFacing(1, 0);
    cast(w, tich());
    run(w, 40);
    expect(e.poisonStacks).toBe(2);
    expect(nb.hp).toBe(nb.maxHp);
    cast(w, tich());
    run(w, 40);
    expect(e.poisonStacks).toBe(0);
    expect(nb.hp).toBeLessThan(nb.maxHp);
    const lost = nb.maxHp - nb.hp;
    run(w, 40);
    expect(nb.maxHp - nb.hp).toBe(lost); // nổ đúng 1 lần
  });
  it('Dịch Bùng Phát (AC-7-10): chuyền nổ, mỗi quái tối đa 1 lần và tổng tối đa 3 lần mỗi cast, không lặp vô hạn', () => {
    const w = mk(1);
    const line = [0, 1, 2, 3, 4].map((i) => foe(w, 150 + i * 100));
    for (const e of line) w.applyPoison(e, { stacks: 4, ms: 9000 }, 0, e); // đã 4 lớp: thêm 2 là ≥ 5
    w.hero.setFacing(1, 0);
    const bursts: string[] = [];
    cast(w, sk('power_shot', { rangeTiles: 6, damageMul: 1, poisonStacks: 2, poisonMs: 5000, burstAt: 5, burstMul: 3.5, burstRadius: 192, chainMax: 3, fx: 'burst_t' }));
    for (let i = 0; i < 300; i++) {
      w.step(NO_INPUT);
      for (const ev of w.drainEvents()) if (ev.type === 'strike' && ev.fx === 'burst_t') bursts.push(ev.fx);
    }
    expect(bursts.length).toBe(3);
    expect(line.filter((e) => e.poisonStacks === 0).length).toBeGreaterThanOrEqual(1);
  });
  it('Dịch Bùng Phát: quái dưới 5 lớp không nổ', () => {
    const w = mk(1);
    const e = foe(w, 150);
    w.hero.setFacing(1, 0);
    cast(w, sk('power_shot', { rangeTiles: 6, damageMul: 1, poisonStacks: 2, poisonMs: 5000, burstAt: 5, burstMul: 3.5, burstRadius: 192, chainMax: 3 }));
    run(w, 60);
    expect(e.poisonStacks).toBe(2);
  });
});

describe('tham số độc trên slow_zone (T1, T3) và rain', () => {
  it('Vạc Bong Bóng Lớn: thêm 1 lớp mỗi poisonEveryMs cho quái trong vùng, tối đa poisonMax; ra khỏi hạn vùng thì thôi thêm; boss chỉ độc, không chậm (AC-7-8)', () => {
    const w = mk(1, BOSS_ROWS);
    for (let i = 0; i < 3; i++) w.step(NO_INPUT);
    const e = foe(w, 100);
    const far = foe(w, 600);
    const b = w.boss!;
    b.pos = { x: w.hero.pos.x + 100, y: w.hero.pos.y + 30 };
    b.prev = { ...b.pos };
    w.hero.setFacing(1, 0);
    cast(w, sk('slow_zone', { aheadTiles: 1.5, radius: 160, durationMs: 4000, slowMul: 0.45, poisonStacks: 1, poisonMs: 5000, poisonEveryMs: 1000, poisonMax: 3 }));
    run(w, 130); // ~2,2 s
    expect(e.poisonStacks).toBe(2);
    expect(b.poisonStacks).toBeGreaterThanOrEqual(1);
    expect(far.poisonStacks).toBe(0);
    run(w, 300); // quá hạn vùng 4 s
    expect(e.poisonStacks).toBe(3); // trần poisonMax 3
    expect((b as unknown as { slowUntil?: number }).slowUntil).toBeUndefined();
  });
  it('slow_zone có follow: vùng đi theo bé (Vạc dạng b, AC-097-7-8); vắng follow thì đứng yên như cũ', () => {
    for (const follow of [true, false]) {
      const w = mk(1);
      for (let i = 0; i < 3; i++) w.step(NO_INPUT);
      const e = foe(w, 500);
      const x0 = w.hero.pos.x;
      cast(w, sk('slow_zone', { aheadTiles: 0, radius: 100, durationMs: 6000, slowMul: 0.45, poisonStacks: 1, poisonMs: 5000, poisonEveryMs: 500, poisonMax: 5, ...(follow ? { follow: 1 } : {}) }));
      w.hero.pos = { x: x0 + 450, y: w.hero.pos.y }; // bé đi tới gần quái
      w.hero.prev = { ...w.hero.pos };
      run(w, 120);
      if (follow) {
        expect(e.poisonStacks).toBeGreaterThan(0);
        expect(w.slowZones[0]!.x).toBeCloseTo(w.hero.pos.x, 0);
      } else {
        expect(e.poisonStacks).toBe(0);
        expect(w.slowZones[0]!.x).toBeCloseTo(x0, 0);
      }
    }
  });
  it('slow_zone vắng tham số độc: y như cũ (không độc)', () => {
    const w = mk(1);
    const e = foe(w, 100);
    w.hero.setFacing(1, 0);
    cast(w, sk('slow_zone', { aheadTiles: 1.5, radius: 96, damageMul: 2 }));
    run(w, 90);
    expect(e.poisonStacks).toBe(0);
    expect(w.anyPoison).toBe(false);
  });
  it('rain mang độc: quái trong vùng mưa dính độc ở đợt đòn', () => {
    const w = mk(1);
    const e = foe(w, 4 * TILE);
    w.hero.setFacing(1, 0);
    cast(w, sk('rain', { aheadTiles: 4, radius: 120, waves: 2, intervalMs: 300, damageMul: 1, poisonStacks: 1, poisonMs: 5000 }));
    run(w, 60);
    expect(e.poisonStacks).toBeGreaterThanOrEqual(1);
  });
});
