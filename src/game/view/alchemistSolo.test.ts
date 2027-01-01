// K-260101-150 (D-2): chơi một mình, chiêu nào tung ra cũng phải thấy gì đó. Chùm Ống Phun chỉ cho bạn (Q-PO-9) nên trước đây không có hình.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import { parseAsciiLevel } from '@/sim/level';
import { NO_INPUT } from '@/sim/types';
import { STEP_MS, World } from '@/sim/world';
import { DEPTH } from '../config';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: { Animations: { Events: { ANIMATION_COMPLETE: 'done' } }, GameObjects: { Events: { DESTROY: 'destroy' } }, BlendModes: { ADD: 1 } } }));
const { FxView } = await import('./FxView');

const content = getContent();
const manifest = JSON.parse(readFileSync('public/assets/manifest.json', 'utf8')) as { clips: { key: string; atlas: string }[] };
const anims = new Map(manifest.clips.map((c) => [c.key, { repeat: 0, duration: 400, frames: [0, 1, 2].map(() => ({ textureKey: c.atlas, frame: 'f' })) }]));
const ROWS = Array.from({ length: 9 }, (_, y) => (y === 0 || y === 8 ? '#'.repeat(15) : '#' + Array.from({ length: 13 }, (_, x) => (y === 4 && x === 2 ? 'P' : '.')).join('') + '#'));

function harness(reduce: boolean) {
  const drawn: { key: string; x: number; y: number; depth: number }[] = [];
  const obj = (x = 0, y = 0) => {
    const s = { key: '', x, y, depth: 0 };
    const o: any = new Proxy({ active: true, anims: { stop() {} }, texture: { key: 't' } } as any, {
      get: (t, p) => {
        if (p in t) return t[p];
        if (p === 'play') return (key: string) => ((s.key = key), drawn.push(s), o);
        if (p === 'setDepth') return (d: number) => ((s.depth = d), o);
        return typeof p === 'string' && /^(set|once|on$|destroy)/.test(p) ? () => o : t[p];
      },
    });
    return o;
  };
  const scene = { add: { sprite: obj, graphics: obj }, anims: { exists: (k: string) => anims.has(k), get: (k: string) => anims.get(k) }, time: { now: 0, delayedCall() {} }, tweens: { add() {}, addCounter() {} } };
  const fx: any = Object.assign(Object.create(FxView.prototype), { scene, prog: { layers: () => false }, reduceMotion: () => reduce });
  return { fx, drawn };
}

const skills = [...content.classKit.skills, ...content.classKit.weaponSkills].filter((s) => s.classId === 'alchemist');

/** Tung `sk` thật trong sim (một bé, không quái gần), nhánh chọn hình giống MazeScene. */
function play(sk: (typeof skills)[number], reduce = false) {
  const stats = characterStats(content, { classId: 'alchemist', level: 50, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'run', heroStats: stats, classKit: true, heroKit: kitCombat(content, 'alchemist', 50) });
  w.step({ ...NO_INPUT });
  w.drainEvents();
  const h = w.hero;
  h.weapon = ((sk as { weapon?: string }).weapon ?? 'flask') as typeof h.weapon;
  h.skills = { K: { ...sk, key: 'K' } };
  h.mana = h.maxMana = 999;
  h.setFacing(1, 0);
  const { fx, drawn } = harness(reduce);
  let other = false;
  for (let i = 0; i < Math.ceil(2000 / STEP_MS); i++) {
    w.step(i === 0 ? { ...NO_INPUT, skill: 'K' } : { ...NO_INPUT });
    for (const ev of w.drainEvents() as any[]) {
      if (ev.type === 'skillCast' && ev.behavior === 'potion') fx.potionSpray?.(h.skills[ev.key as 'K']?.params, h.pos.x, h.pos.y, h.facing);
      if (ev.type === 'zoneOn') other = true; // vùng: alchZone vẽ (alchemistColor.test.ts)
    }
    if (w.heroShots.length || h.alchBuff.length) other = true; // đạn / hình buff trên bé (alchView)
  }
  return { drawn, other, hero: h, buffs: h.alchBuff.length };
}

describe('K-150 D-2 · Dược Sĩ một mình: chiêu nào cũng thấy được', () => {
  it.each(skills.map((s) => [s.id, s] as const))('%s: có hình', (_id, sk) => {
    const r = play(sk);
    expect(r.other || r.drawn.length > 0).toBe(true);
  });

  const cones = skills.filter((s) => s.params['pick'] === 'cone').map((s) => [s.id, s] as const);
  it('đúng 4 chùm Y dược', () => expect(cones).toHaveLength(4));

  it.each(cones)('%s: sương hồng phun ra trước mặt, dưới chân bé và quái, không cho thêm buff', (_id, sk) => {
    for (const reduce of [false, true]) {
      const r = play(sk, reduce);
      expect(r.buffs).toBe(0);
      expect(r.drawn.map((d) => d.key)).toEqual(['fx_weapons.alc_buff_ring.side', 'fx_weapons.alc_buff_ring.side']);
      for (const d of r.drawn) {
        expect(d.x).toBeGreaterThan(r.hero.pos.x);
        expect(d.depth).toBeLessThan(DEPTH.actors);
      }
    }
  });

  it('bình ném / vạc không phun thêm sương', () => {
    for (const sk of skills.filter((s) => s.params['pick'] !== 'cone')) expect(play(sk).drawn, sk.id).toEqual([]);
  });
});
