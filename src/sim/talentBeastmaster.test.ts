// GT-7 (US-099-8): mỗi nút đo theo hành vi, đi đúng đường thật cờ → kitSkillsFor / kitCombat → phím trong sim.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitCombat, kitSkillsFor, kitSlotFlag } from '@/domain/character/classKit';
import { baseStats } from '@/domain/character/stats';
import { talentEffectsOf, talentFlag } from '@/domain/character/talents';
import { characterGear } from '@/domain/items/equipment';
import { bossArena } from './bossArenas';
import { craftItemSpec, getTemplate, makeItemRecord } from '@/domain/items/items';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import type { HeroWeapon } from './hero';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('beastmaster')!, content.progression, 40);
const BIG = Array.from({ length: 15 }, (_, y) => (y === 0 || y === 14 ? '#'.repeat(23) : '#' + Array.from({ length: 21 }, (_, x) => (y === 7 && x === 7 ? 'P' : '.')).join('') + '#'));
const ms = (t: number) => Math.ceil(t / STEP_MS);

const mk = (weapon: HeroWeapon, nodes: string[] = [], skill?: string) => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: stats, classKit: true });
  w.enemies.length = 0;
  w.rng.next = () => 0.5;
  const h = w.hero;
  h.weapon = weapon;
  h.pos = { x: h.pos.x + 2 * TILE, y: h.pos.y };
  h.setFacing(1, 0);
  const flags = { ...Object.fromEntries(nodes.map((n) => [talentFlag('beastmaster', n), true as const])), ...(skill ? { [kitSlotFlag(1, skill)]: true as const } : {}) };
  h.applyKit(kitCombat(content, 'beastmaster', 40, talentEffectsOf(content, 'beastmaster', flags, weapon))!);
  if (skill) h.skills = { K: kitSkillsFor(content, 'beastmaster', 40, flags, weapon).K! };
  h.manaRegen = 0;
  h.hpRegenPct = 0;
  return w;
};
const step = (w: World, n = 1, input: Partial<typeof NO_INPUT> = {}) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step({ ...NO_INPUT, ...input });
    ev.push(...w.drainEvents());
  }
  return ev;
};
const cast = (w: World, forMs = 2500) => [...step(w, 1, { skill: 'K' }), ...step(w, ms(forMs))];
const attack = (w: World, forMs = 1100) => [...step(w, 1, { attack: true }), ...step(w, ms(forMs))];
function foe(w: World, dx: number, dy = 0): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
  e.pos.x = e.prev.x = h.pos.x + dx;
  e.pos.y = e.prev.y = h.pos.y + dy;
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7;
  e.defense = 0;
  return e;
}
/** Khoảng cách xa nhất (px, bước 4) mà một đòn thường còn trúng quái trước mặt. */
const reach = (weapon: HeroWeapon, nodes: string[]) => {
  let best = 0;
  for (let dx = 2 * TILE; dx <= 7 * TILE; dx += 4) {
    const w = mk(weapon, nodes);
    const e = foe(w, dx);
    attack(w, 1500);
    if (lost(e) > 0) best = dx;
  }
  return best;
};
const hits = (ev: SimEvent[]) => ev.filter((e) => e.type === 'enemyHit').length;
const lost = (e: Enemy) => e.maxHp - e.hp;

describe('Lối Sói / Lối Chim', () => {
  it('Sói Con: Gọi Sói trúng 2 lần, lần sau bằng nửa', () => {
    const run = (nodes: string[]) => {
      const w = mk('whistle', nodes, 'kit_beastmaster_sinhvat_10');
      const e = foe(w, 150);
      return { n: hits(cast(w)), dmg: lost(e) };
    };
    const off = run([]);
    const on = run(['loi1.1']);
    expect([off.n, on.n]).toEqual([1, 2]);
    expect(Math.abs(on.dmg - off.dmg * 1.5)).toBeLessThanOrEqual(1);
  });
  it('Sói Nhanh: hồi Gọi Sói ngắn hơn 3 %', () => {
    const cd = (nodes: string[]) => {
      const w = mk('whistle', nodes, 'kit_beastmaster_sinhvat_10');
      step(w, 1, { skill: 'K' });
      return w.hero.cooldownUntil.K! - w.time;
    };
    expect(cd(['loi1.1', 'loi1.2']) / cd(['loi1.1'])).toBeCloseTo(0.97, 3);
  });
  it.each([['kit_beastmaster_sinhvat_10', 1, 2], ['kit_beastmaster_sinhvat_40', 6, 8]] as const)('Sói Đàn: %s từ %i lên %i lần trúng', (id, a, b) => {
    const run = (nodes: string[]) => {
      const w = mk('whistle', nodes, id);
      foe(w, 150);
      return hits(cast(w));
    };
    expect([run([]), run(['loi1.3'])]).toEqual([a, b]);
  });
  it('AC-099-8-6 · Chim Sáng: quái trong dấu chịu +6 % từ đòn của bé; hai chim vẫn +6 %', () => {
    const dmg = (nodes: string[], birds: number) => {
      const w = mk('whistle', nodes, 'kit_beastmaster_sinhvat_20');
      const e = foe(w, 120);
      for (let i = 0; i < birds; i++) {
        w.hero.cooldownUntil = {};
        w.hero.mana = w.hero.maxMana;
        cast(w, 800);
      }
      expect(w.beasts).toHaveLength(birds);
      const before = lost(e);
      attack(w);
      return lost(e) - before;
    };
    const off = dmg([], 1);
    expect(off).toBeGreaterThan(0);
    expect(Math.abs(dmg(['loi2.1'], 1) - off * 1.06)).toBeLessThanOrEqual(1);
    expect(dmg(['loi2.1'], 2)).toBe(dmg(['loi2.1'], 1));
  });
});

describe('AC-099-8-7 · chiêu phụ bấm bằng phím', () => {
  it('Gấu Chắn: gấu đứng 4 s, kéo quái, không trừ máu', () => {
    const w = mk('whistle', ['he1.f0'], 'tal_beastmaster_he1_f0');
    const e = foe(w, 2 * TILE, 60);
    cast(w, 500);
    expect(w.beasts.map((b) => [b.kind, b.r, Math.round(b.until - b.from)])).toEqual([['bear', 104, 4000]]);
    step(w, ms(2000));
    expect(Math.abs(e.pos.y - w.beasts[0]!.y)).toBeLessThan(45);
    expect(lost(e)).toBe(0);
    step(w, ms(2000));
    expect(w.beasts).toHaveLength(0);
  });
  it('Dây Siết: quái trong vùng bị trói 3 s một lần', () => {
    const w = mk('vinewhip', ['he1.f1'], 'tal_beastmaster_he1_f1');
    const e = foe(w, 2 * TILE);
    const ev = cast(w, 3500);
    const stuns = ev.filter((x) => x.type === 'enemyStunned') as Extract<SimEvent, { type: 'enemyStunned' }>[];
    expect(stuns.map((x) => [x.uid, x.ms])).toEqual([[e.uid, 3000]]);
  });
});

describe('Còi (AC-099-8-8)', () => {
  it('Còi Vang: sóng còi với xa thêm đúng nửa ô', () => {
    expect(reach('whistle', ['vk1.1']) - reach('whistle', [])).toBeGreaterThanOrEqual(28);
    expect(reach('whistle', ['vk1.1']) - reach('whistle', [])).toBeLessThanOrEqual(36);
  });
  it('Còi Gấp: sóng còi và thú nhỏ bay nhanh hơn 6 %', () => {
    const speeds = (nodes: string[]) => {
      const w = mk('whistle', nodes);
      const e = foe(w, 3 * TILE);
      const out = new Map<string, number>();
      for (let i = 0; i < 3; i++) {
        e.pos.x = e.prev.x = w.hero.pos.x + 3 * TILE;
        step(w, 1, { attack: true });
        for (let n = 0; n < ms(1100); n++) {
          step(w);
          for (const s of w.heroShots) out.set(s.fx, Math.hypot(s.vel.x, s.vel.y));
        }
      }
      return [...out].sort().map(([, v]) => v);
    };
    const off = speeds([]);
    expect(off).toHaveLength(2);
    speeds(['vk1.1', 'vk1.2']).forEach((v, i) => expect(v / off[i]!).toBeCloseTo(1.06, 3));
  });
});

describe('Trượng (AC-099-8-9)', () => {
  it('Chỉ Thú: đòn thường +8 %', () => {
    const dmg = (nodes: string[]) => {
      const w = mk('beaststaff', nodes);
      const flags = Object.fromEntries(nodes.map((n) => [talentFlag('beastmaster', n), true as const]));
      const item = { id: 'w1', templateId: 'guide_beaststaff', state: 'OWNED', stats: [], affixes: [] } as never;
      w.hero.applyGear(characterGear(content, { classId: 'beastmaster', flags, equipment: { weapon: 'w1' } }, new Map([['w1', item]])));
      const e = foe(w, 3 * TILE);
      attack(w, 1500);
      return lost(e);
    };
    expect(Math.abs(dmg(['vk2.1']) - dmg([]) * 1.08)).toBeLessThanOrEqual(1);
  });
  it('Chỉ Rộng: quái cách tâm nổ thêm nửa ô cũng trúng', () => {
    const run = (nodes: string[]) => {
      const w = mk('beaststaff', nodes);
      foe(w, 3 * TILE);
      const far = foe(w, 3 * TILE, 64 + 16 + 20); // ngoài bán kính 64 + thân quái, trong 96
      attack(w, 1500);
      return lost(far) > 0;
    };
    expect([run(['vk2.1']), run(['vk2.1', 'vk2.2'])]).toEqual([false, true]);
  });
});

describe('Roi (AC-099-8-10)', () => {
  it('Roi Dài: tầm quất 3 ô lên 3,5 ô', () => {
    const d = reach('vinewhip', ['vk3.1']) - reach('vinewhip', []);
    expect(d).toBeGreaterThanOrEqual(28);
    expect(d).toBeLessThanOrEqual(36);
  });
  it('Roi Trói: trói 600 ms thay vì 500', () => {
    const stun = (nodes: string[]) => {
      const w = mk('vinewhip', nodes);
      foe(w, 100);
      return (attack(w).find((x) => x.type === 'enemyStunned') as { ms: number }).ms;
    };
    expect([stun(['vk3.1']), stun(['vk3.1', 'vk3.f0'])]).toEqual([500, 600]);
  });
  const hurt = (w: World) => {
    for (const h of w.heroes) h.hp = Math.round(h.maxHp / 2);
    return w.heroes.map((h) => h.hp);
  };
  const gain = (w: World, before: number[]) => w.heroes.map((h, i) => h.hp - before[i]!);
  it('Roi Hoa: trúng thì hồi 1 % máu tối đa cho chính bé (chơi một mình), giãn 2 s', () => {
    const w = mk('vinewhip', ['vk3.1', 'vk3.f1']);
    foe(w, 100);
    const one = Math.round(w.hero.maxHp * 0.01);
    let before = hurt(w);
    attack(w, 900);
    expect(gain(w, before)).toEqual([one]);
    before = hurt(w);
    attack(w, 900); // mới qua ~0,9 s
    expect(gain(w, before)).toEqual([0]);
    step(w, ms(600));
    before = hurt(w);
    attack(w, 900);
    expect(gain(w, before)).toEqual([one]);
  });
  it('Roi Hoa: đánh hụt hoặc không có nút thì không hồi', () => {
    for (const [nodes, dx] of [[['vk3.1', 'vk3.f1'], 6 * TILE], [['vk3.1'], 100]] as const) {
      const w = mk('vinewhip', [...nodes]);
      foe(w, dx);
      const before = hurt(w);
      attack(w, 900);
      expect(gain(w, before)).toEqual([0]);
    }
  });
  it('Roi Hoa: bạn trong 160 px được hồi, bạn xa hơn và bạn ngã thì không', () => {
    const seat = { stats, weapon: 'sword' as const, hasShield: false };
    const run = (dyA: number, dyB: number, downA = false) => {
      const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: stats, classKit: true });
      w.enemies.length = 0;
      const [a, b] = [w.addSeat(seat), w.addSeat(seat)].map((i) => w.heroes[i]!) as [World['hero'], World['hero']];
      const h = w.hero;
      h.weapon = 'vinewhip';
      h.pos = { x: h.pos.x + 2 * TILE, y: h.pos.y };
      h.setFacing(1, 0);
      h.applyKit({ ...kitCombat(content, 'beastmaster', 40)!, bloomPct: 0.01, hpRegenPct: 0 });
      a.pos = { x: h.pos.x, y: h.pos.y + dyA };
      b.pos = { x: h.pos.x, y: h.pos.y + dyB };
      foe(w, 100);
      const before = hurt(w);
      if (downA) {
        a.setState('down', w.time);
        a.downedUntil = w.time + 60_000;
        a.hp = before[1] = 0;
      }
      attack(w, 900);
      return { got: gain(w, before), want: [h, a, b].map((x) => Math.round(x.maxHp * 0.01)) };
    };
    const near = run(150, -180);
    expect(near.got).toEqual([near.want[0], near.want[1], 0]);
    const down = run(100, -100, true);
    expect(down.got).toEqual([down.want[0], 0, down.want[2]]);
  });
  it('Roi Hoa: trúng trùm cũng nở', () => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 's', heroStats: stats, classKit: true });
    const h = w.hero;
    h.weapon = 'vinewhip';
    h.applyKit({ ...kitCombat(content, 'beastmaster', 40)!, bloomPct: 0.01, hpRegenPct: 0 });
    const b = w.boss!;
    b.state = 'idle';
    h.pos = { x: b.pos.x - b.radius - 40, y: b.pos.y };
    h.setFacing(1, 0);
    const before = hurt(w);
    attack(w, 500);
    expect(gain(w, before)).toEqual([Math.round(h.maxHp * 0.01)]);
  });
});

// K-260101-11 (K993 BT-11).
describe('BT-11 · số thật của nhánh vũ khí (AC-099-8-8, 8-9, 8-10)', () => {
  it('Còi: sóng còi 480 → 509 px/s khi có Còi Gấp', () => {
    const speed = (nodes: string[]) => {
      const w = mk('whistle', nodes);
      step(w, 1, { attack: true });
      let v = 0;
      for (let i = 0; i < 60 && !v; i++) {
        step(w);
        const p = w.heroShots[0];
        if (p) v = Math.round(Math.hypot(p.vel.x, p.vel.y));
      }
      return v;
    };
    expect([speed([]), speed(['vk1.1', 'vk1.2'])]).toEqual([480, 509]);
  });

  it('Trượng + Chỉ Thú: sói chớp (chiêu thật) × 1,08', () => {
    // Như App: phần +% đòn xa của nút đi vào hero qua gear (cờ → characterGear).
    const dmg = (nodes: string[]) => {
      const w = mk('beaststaff', nodes, 'kit_beastmaster_sinhvat_10');
      const flags = Object.fromEntries(nodes.map((n) => [talentFlag('beastmaster', n), true as const]));
      const spec = craftItemSpec(content, { template: getTemplate(content, 'guide_beaststaff'), level: 10, rarity: 'rare', forClass: 'beastmaster', variant: 'energy' });
      const items = new Map([['w', makeItemRecord(spec, { id: 'w', charId: 'c', source: 'DROP', now: 1 })]]);
      const gear = characterGear(content, { classId: 'beastmaster', equipment: { weapon: 'w' }, flags } as never, items);
      expect(gear.rangedDamage).toBeCloseTo(nodes.length ? 0.08 : 0);
      w.hero.applyGear(gear);
      w.hero.atk = 100;
      const e = foe(w, 150);
      cast(w);
      return lost(e);
    };
    const off = dmg([]);
    expect(off).toBeGreaterThan(0);
    expect(Math.abs(dmg(['vk2.1']) - off * 1.08)).toBeLessThanOrEqual(1);
  });

  it.each([[160, true], [161, false]] as const)('Roi Hoa: bạn cách %i px được hồi = %s', (d, healed) => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', classKit: true, party: [{ stats }, { stats }] });
    w.enemies.length = 0;
    w.rng.next = () => 0.5;
    const [h, a] = [w.heroes[0]!, w.heroes[1]!];
    h.weapon = 'vinewhip';
    h.setFacing(1, 0);
    h.applyKit({ ...kitCombat(content, 'beastmaster', 40, talentEffectsOf(content, 'beastmaster', { [talentFlag('beastmaster', 'vk3.f1')]: true, [talentFlag('beastmaster', 'vk3.f0')]: true }, 'vinewhip'))!, hpRegenPct: 0 });
    expect(h.bloomPct).toBe(0.01);
    step(w);
    h.pos = { x: h.pos.x + 3 * TILE, y: h.pos.y };
    a.pos = { x: h.pos.x, y: h.pos.y + d };
    foe(w, 100);
    a.hp = Math.round(a.maxHp / 2);
    const hp = a.hp;
    w.step([{ ...NO_INPUT, attack: true }, NO_INPUT]);
    for (let i = 0; i < ms(900); i++) w.step([NO_INPUT, NO_INPUT]);
    expect(a.hp - hp).toBe(healed ? Math.round(a.maxHp * 0.01) : 0);
  });
});
