// S97-13 C4 · buff 3 loại của Dược Sĩ (TECH-DUOC-SI-097 §2 D1-D12, L1-L5; US-097 AC-097-3-12, 3-13, 4-1..4-6, 4-8): sát thương / tốc độ / giáp, cộng dồn có trần 30 %,
// cùng nguồn không chồng, lấy lớn nhất với vật bổ trợ K-393, đòn pet không nhận. Bé dựng bằng đường thật (referenceHeroStats / Gear + kitCombat → applyGear → applyKit), không dựng Hero giả.
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId, type SkillDef } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { mitigate } from '@/domain/character/stats';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { ALCH_BUFF_CAP, type AlchBuffKind } from './buffs';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { resolveLevel } from './resolveLevel';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const BIG = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const BOSS_ROWS = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P....G........#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const LV = 30;
const seat = (cls: ClassId) => ({ stats: referenceHeroStats(content, cls, LV, undefined, undefined, true), gear: referenceHeroGear(content, cls, LV), kit: kitCombat(content, cls, LV), weapon: content.classes.get(cls)!.starterWeapon as never });
const mk = (cls: ClassId[] = ['guardian'], rows = BIG, seed = 'ab') => new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed, classKit: true, party: cls.map(seat) });
function foe(w: World, dx = 56, dy = 0, elite = false): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  e.pos = { x: h.pos.x + dx, y: h.pos.y + dy };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  e.cooldownUntil = 1e9;
  e.freezeUntil = 1e9;
  if (elite) (e as { elite: boolean }).elite = true;
  return e;
}
const give = (w: World, kind: AlchBuffKind, amt: number, src = '0:t', seatNo = 0, ms = 60000) => w.heroes[seatNo]!.addAlchBuff(src, kind, amt, w.time + ms, w.time);
const sk = (behavior: string, params: Record<string, number | string>): SkillDef => ({ id: `t_${behavior}`, behavior, params } as unknown as SkillDef);
const close = (a: number, b: number, rel = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.max(2, b * rel));
const ratio = (fn: (buff: boolean) => number, amt = 0.2) => {
  const a = fn(false);
  const b = fn(true);
  expect(a).toBeGreaterThan(0);
  close(b / a, 1 + amt, 0.03);
};

describe('C4 cộng dồn có trần, đọc tại chỗ dùng (AC-3-12, 3-5, 3-13)', () => {
  it.each([[1, 0.2], [2, 0.3], [3, 0.3]])('bảng n = %i Dược Sĩ, mỗi người một nguồn +20 %% → tổng %d (kẹp 0,30)', (n, want) => {
    const w = mk(['alchemist', 'alchemist', 'alchemist'].slice(0, n) as ClassId[]);
    for (let s = 0; s < n; s++) give(w, 'damage', 0.2, `${s}:flask_power`);
    expect(w.hero.alchAmt('damage', w.time)).toBeCloseTo(want, 9);
  });
  it('3 nguồn: bình +20 %, Mưa +15 %, Phước +6 % → +30 %; mỗi loại kẹp riêng', () => {
    const w = mk();
    give(w, 'damage', 0.2, '0:a');
    give(w, 'damage', 0.15, '0:rain');
    give(w, 'damage', 0.06, '0:bless');
    give(w, 'speed', 0.25, '0:b');
    expect(w.hero.alchAmt('damage', w.time)).toBe(ALCH_BUFF_CAP);
    expect(w.hero.alchAmt('speed', w.time)).toBe(0.25);
    expect(w.hero.alchAmt('def', w.time)).toBe(0);
  });
  it('cùng nguồn không chồng (ghi đè / làm mới hạn); hết nguồn nào thì trừ nguồn đó', () => {
    const w = mk();
    give(w, 'damage', 0.2, '0:a', 0, 1000);
    give(w, 'damage', 0.2, '0:a', 0, 6000);
    expect(w.hero.alchAmt('damage', w.time)).toBe(0.2);
    expect(w.hero.alchBuff.length).toBe(1);
    give(w, 'damage', 0.2, '1:a', 0, 2000);
    expect(w.hero.alchAmt('damage', w.time)).toBe(0.3);
    for (let i = 0; i < 150; i++) w.step(NO_INPUT); // 2,5 s: nguồn 2000 ms hết
    expect(w.hero.alchAmt('damage', w.time)).toBe(0.2);
    for (let i = 0; i < 240; i++) w.step(NO_INPUT);
    expect(w.hero.alchAmt('damage', w.time)).toBe(0);
  });
  it('AC-3-13: lấy lớn nhất với K-393, không nhân, không cộng', () => {
    const w = mk();
    const h = w.hero;
    h.buffUntil.damage = w.time + 1e6;
    give(w, 'damage', 0.2);
    expect(h.buffAmt('damage', w.time)).toBe(0.3); // K-393 0,30 + Dược Sĩ 0,20 → 0,30
    h.buffUntil.speed = w.time + 1e6;
    give(w, 'speed', 0.3);
    expect(h.buffAmt('speed', w.time)).toBe(0.3); // K-393 0,25, Dược Sĩ 0,30 → 0,30
    h.buffUntil = {};
    expect(h.buffAmt('damage', w.time)).toBe(0.2); // K-393 tắt
    expect(h.alchAmt('def', w.time)).toBe(0); // giáp không có trong K-393
  });
  it('L2: buff không sửa chỉ số gốc; applyGear / applyKit gọi lại không đổi gì (không cộng hai lần)', () => {
    const w = mk();
    const h = w.hero;
    const before = { atk: h.atk, def: h.def, speed: h.speed };
    give(w, 'damage', 0.2);
    give(w, 'speed', 0.2, '0:s');
    give(w, 'def', 0.2, '0:d');
    h.applyGear(referenceHeroGear(content, 'guardian', LV));
    h.applyKit(kitCombat(content, 'guardian', LV)!);
    expect({ atk: h.atk, def: h.def, speed: h.speed }).toEqual(before);
    expect(h.alchAmt('damage', w.time)).toBe(0.2);
  });
});

describe('C4 buff sát thương trên mọi đường lên quái / boss (D1-D8)', () => {
  it('D1 đánh thường cận chiến (Hộ vệ): ×1,2', () =>
    ratio((buff) => {
      const w = mk(['guardian']);
      const e = foe(w, 50);
      if (buff) give(w, 'damage', 0.2);
      w.hero.setFacing(1, 0);
      for (let i = 0; i < 80; i++) w.step({ ...NO_INPUT, attack: true });
      return e.maxHp - e.hp;
    }));
  it('D2 đạn đánh thường (Xạ thủ) và đạn nổ vùng (bình nổ): ×1,2', () => {
    ratio((buff) => {
      const w = mk(['ranger']);
      const e = foe(w, 150);
      if (buff) give(w, 'damage', 0.2);
      w.hero.setFacing(1, 0);
      for (let i = 0; i < 120; i++) w.step({ ...NO_INPUT, attack: true });
      return e.maxHp - e.hp;
    });
    ratio((buff) => {
      const w = mk(['mage']);
      const a = foe(w, 200);
      const b = foe(w, 200, 40); // quái kế bên chỉ ăn nổ vùng
      if (buff) give(w, 'damage', 0.2);
      w.hero.setFacing(1, 0);
      w.fireHeroShot({ x: 1, y: 0 }, { speed: 500, rangeTiles: 7, radius: 9, damageMul: 2, fx: 'arrow', pierce: 0, aoeRadius: 96, aoeMul: 1 }, w.hero);
      for (let i = 0; i < 60; i++) w.step(NO_INPUT);
      expect(a.maxHp - a.hp).toBeGreaterThan(0);
      return b.maxHp - b.hp;
    });
  });
  it('D3 strike / mưa và vùng (slow_zone) lên quái: ×1,2', () => {
    ratio((buff) => {
      const w = mk(['mage']);
      const e = foe(w, 100);
      if (buff) give(w, 'damage', 0.2);
      w.strikes.push({ at: w.time, x: e.pos.x, y: e.pos.y, r: 80, dmg: 200, fx: 'x', seat: 0 });
      for (let i = 0; i < 5; i++) w.step(NO_INPUT);
      return e.maxHp - e.hp;
    });
    ratio((buff) => {
      const w = mk(['mage']);
      const e = foe(w, 100);
      if (buff) give(w, 'damage', 0.2);
      w.hero.setFacing(1, 0);
      getSkill('slow_zone').release(w, sk('slow_zone', { aheadTiles: 1.5, radius: 96, damageMul: 2 }), w.hero);
      return e.maxHp - e.hp;
    });
  });
  const callers: [string, (w: World) => void][] = [
    ['slam', (w) => getSkill('slam').release(w, sk('slam', { radius: 160, damageMul: 3, stunMs: 0 }), w.hero)],
    ['dash', (w) => getSkill('dash').release(w, sk('dash', { tiles: 3, damageMul: 3, pushRadius: 90 }), w.hero)],
    ['slow_zone', (w) => getSkill('slow_zone').release(w, sk('slow_zone', { aheadTiles: 2, radius: 140, damageMul: 3 }), w.hero)],
  ];
  describe('D4 AC-4-4: 3 đường × (quái thường, tinh anh, boss) = 9 ca đều ×1,2', () => {
    for (const [name, cast] of callers) {
      it(`${name} · quái thường`, () => ratio((buff) => { const w = mk(['guardian']); const e = foe(w, 100); w.hero.setFacing(1, 0); if (buff) give(w, 'damage', 0.2); cast(w); return e.maxHp - e.hp; }));
      it(`${name} · tinh anh`, () => ratio((buff) => { const w = mk(['guardian']); const e = foe(w, 100, 0, true); w.hero.setFacing(1, 0); if (buff) give(w, 'damage', 0.2); cast(w); return e.maxHp - e.hp; }));
      it(`${name} · boss`, () =>
        ratio((buff) => {
          const w = mk(['guardian'], BOSS_ROWS);
          for (let i = 0; i < 3; i++) w.step(NO_INPUT);
          const b = w.boss!;
          b.pos = { x: w.hero.pos.x + 100, y: w.hero.pos.y };
          b.prev = { ...b.pos };
          w.hero.setFacing(1, 0);
          if (buff) give(w, 'damage', 0.2);
          const hp0 = b.hp;
          cast(w);
          return hp0 - b.hp;
        }));
    }
  });
  it('D5 AC-4-6: đòn pet (noKit) không nhận buff Dược Sĩ; K-393 vẫn áp cho pet như cũ', () => {
    const hurt = (setup: (w: World) => void) => {
      const w = mk(['mage']);
      const e = foe(w, 80);
      setup(w);
      w.hitEnemy(e, 100, w.hero.pos, 0, 0, { seat: 0, noKit: true, noCrit: true });
      return e.maxHp - e.hp;
    };
    const base = hurt(() => {});
    expect(hurt((w) => give(w, 'damage', 0.2))).toBe(base);
    expect(hurt((w) => (w.hero.buffUntil.damage = w.time + 1e6))).toBeGreaterThan(base);
  });
  it('D6 đòn cỗ máy (engine) không nhận buff', () => {
    const hurt = (buff: boolean) => {
      const w = mk(['mage']);
      const e = foe(w, 80);
      if (buff) give(w, 'damage', 0.2);
      w.hitEnemy(e, 100, w.hero.pos, 0, 0, { seat: 0, engine: true });
      return e.maxHp - e.hp;
    };
    expect(hurt(true)).toBe(hurt(false));
  });
  it('D7 nhịp độc lên quái: buff chốt lúc bám, bỏ buff sau đó nhịp không đổi', () => {
    const run = (dropBuff: boolean) => {
      const w = mk(['alchemist']);
      w.step(NO_INPUT);
      const e = foe(w, 150);
      give(w, 'damage', 0.2);
      w.applyPoison(e, { stacks: 2, ms: 3000 }, 0, e);
      if (dropBuff) w.hero.alchBuff = [];
      for (let i = 0; i < 200; i++) w.step(NO_INPUT);
      return e.maxHp - e.hp;
    };
    expect(run(true)).toBe(run(false));
  });
  it('D8 nhịp độc lên boss: không nhân buff lần hai (bật / tắt buff sau lúc bám cho cùng kết quả)', () => {
    const run = (dropBuff: boolean) => {
      const w = mk(['alchemist'], BOSS_ROWS);
      for (let i = 0; i < 3; i++) w.step(NO_INPUT);
      const b = w.boss!;
      give(w, 'damage', 0.2);
      w.applyPoison(b, { stacks: 2, ms: 3000 }, 0);
      if (dropBuff) w.hero.alchBuff = [];
      const hp0 = b.hp;
      for (let i = 0; i < 200; i++) w.step(NO_INPUT);
      return hp0 - b.hp;
    };
    expect(run(true)).toBe(run(false));
    expect(run(false)).toBeGreaterThan(0);
  });
});

describe('C4 buff tốc độ (D9) và giáp (D11, D12)', () => {
  it('D9 bé chạy (host): quãng đường ×1,2; vật K-393 0,25 + Dược Sĩ 0,2 → lấy 0,25', () => {
    const dist = (setup: (w: World) => void) => {
      const w = mk(['ranger']);
      setup(w);
      const x0 = w.hero.pos.x;
      for (let i = 0; i < 30; i++) w.step({ ...NO_INPUT, mx: 1 });
      return w.hero.pos.x - x0;
    };
    const base = dist(() => {});
    close(dist((w) => give(w, 'speed', 0.2)) / base, 1.2, 0.01);
    close(dist((w) => { w.hero.buffUntil.speed = w.time + 1e6; give(w, 'speed', 0.2); }) / base, 1.25, 0.01);
  });
  const hitFor = (cls: ClassId, from: (h: World['hero']) => { x: number; y: number }, setup: (w: World) => void, atk = 100) => {
    const w = mk([cls]);
    for (const e of w.enemies) e.cooldownUntil = 1e9;
    const h = w.hero;
    h.setFacing(1, 0);
    h.iframesUntil = 0;
    setup(w);
    w.drainEvents();
    const hp0 = h.hp;
    w.damageHero(atk, from(h), 0);
    return { w, lost: hp0 - h.hp, ev: w.drainEvents(), h };
  };
  const front = (h: World['hero']) => ({ x: h.pos.x + 20, y: h.pos.y });
  const back = (h: World['hero']) => ({ x: h.pos.x - 20, y: h.pos.y });
  it('D11 công thức: mitigate(atk, def × (1 + g)) một lần (def 60, g 0,25)', () => {
    const r = hitFor('ranger', front, (w) => { w.hero.def = 60; w.hero.kitDmgTaken = 1; give(w, 'def', 0.25); });
    expect(r.lost).toBe(mitigate(100, 75));
    const r0 = hitFor('ranger', front, (w) => { w.hero.def = 60; w.hero.kitDmgTaken = 1; });
    expect(r0.lost).toBe(mitigate(100, 60));
    expect(r.lost).toBeLessThan(r0.lost);
  });
  it('D11 H1 / AC-4-2: Hộ vệ không khiên + buff giáp: heroHurt, state hurt, bị đẩy, KHÔNG heroBlock', () => {
    const r = hitFor('guardian', front, (w) => { w.hero.hasShield = false; give(w, 'def', 0.25); });
    expect(r.ev.some((e) => e.type === 'heroHurt')).toBe(true);
    expect(r.ev.some((e) => e.type === 'heroBlock')).toBe(false);
    expect(r.h.state).toBe('hurt');
    expect(r.h.knock.until).toBeGreaterThan(r.w.time);
  });
  it('D11 Hộ vệ CẦM KHIÊN + buff giáp: đòn từ sau lưng → heroHurt + bị đẩy, không heroBlock', () => {
    const r = hitFor('guardian', back, (w) => { w.hero.hasShield = true; give(w, 'def', 0.25); });
    expect(r.ev.some((e) => e.type === 'heroHurt')).toBe(true);
    expect(r.ev.some((e) => e.type === 'heroBlock')).toBe(false);
    expect(r.h.state).toBe('hurt');
    expect(r.h.knock.until).toBeGreaterThan(r.w.time);
  });
  it('D11 AC-4-3: Hộ vệ cầm khiên + buff giáp, đòn trực diện: vẫn heroBlock; giảm thêm đúng một lần', () => {
    const r = hitFor('guardian', front, (w) => { w.hero.hasShield = true; give(w, 'def', 0.25); });
    expect(r.ev.some((e) => e.type === 'heroBlock')).toBe(true);
    expect(r.h.state).toBe('block');
    const r0 = hitFor('guardian', front, (w) => { w.hero.hasShield = true; });
    const mul = content.combat.shieldBlock.damageTaken * r0.h.kitDmgTaken;
    expect(r.lost).toBe(Math.max(1, Math.round(mitigate(100, r0.h.def * 1.25) * mul)));
    expect(r.lost).toBeLessThanOrEqual(r0.lost);
  });
  it('D12 boss live: sàn sát thương % máu đứng ngoài mitigate nên buff giáp không giảm sàn', () => {
    const lv = 10;
    const stats = referenceHeroStats(content, 'guardian', lv, undefined, undefined, true);
    const mkBoss = (buff: boolean) => {
      const level = resolveLevel(content, 'boss:forest', lv, undefined, 1).level;
      const w = new World(level, content, { seed: 'b711', classKit: true, creepLive: true, heroStats: stats, heroKit: kitCombat(content, 'guardian', lv) });
      const h = w.hero;
      h.hp = h.maxHp;
      h.iframesUntil = 0;
      h.def = 100;
      if (buff) give(w, 'def', 0.3);
      const b = w.boss!;
      b.state = 'telegraph_slam';
      const priv = w as unknown as { bossTurn: boolean };
      priv.bossTurn = true;
      w.damageHero(1, b.pos, 0, h); // công 1: chỉ sàn quyết định
      priv.bossTurn = false;
      return h.maxHp - h.hp;
    };
    expect(mkBoss(true)).toBe(mkBoss(false));
    expect(mkBoss(false)).toBeGreaterThan(1);
  });
});
