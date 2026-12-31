// K-251231-870: chiêu Sát Thủ có hình riêng → lớp sáng theo mốc nằm DƯỚI hình và mờ đi; 3 nghề cũ giữ nguyên.
import { describe, expect, it, vi } from 'vitest';
import skillFx from '@/content/data/skillFx.json';
import { DEPTH } from '../config';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: { Animations: { Events: { ANIMATION_COMPLETE: 'done' } }, GameObjects: { Events: { DESTROY: 'destroy' } }, BlendModes: { ADD: 1 } } }));
const { SkillProgView } = await import('./skillProgView');

type Obj = { depth: number; alpha: number };
function draw(id: string) {
  const made: Obj[] = [];
  const obj = () => {
    const s: Obj = { depth: 0, alpha: 1 };
    const o: any = new Proxy({} as any, {
      get: (_t, p) => (v: number, a?: number, b?: number) => {
        if (p === 'setDepth') s.depth = v;
        if (p === 'setAlpha') s.alpha = v;
        if (p === 'fillStyle') s.alpha = a!;
        if (p === 'lineStyle') s.alpha = Math.min(s.alpha, b!);
        return o;
      },
    });
    made.push(s);
    return o;
  };
  const scene = { add: { sprite: obj, graphics: obj }, time: { now: 10_000, delayedCall() {} }, tweens: { add() {} } };
  const bursts: number[] = [];
  const prog = new SkillProgView(scene as any, (_x, _y, _c, n) => bursts.push(n), () => false);
  prog.cfg = skillFx as any;
  const clone: any = { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, flipY: false, depth: DEPTH.fx, texture: { key: 't' }, once() {} };
  expect(prog.layers(id, 0, 0, { clone, key: 'k' })).toBe(true);
  return { made, hat: bursts.reduce((a, b) => a + b, 0) };
}

describe('K-870 · lớp sáng theo mốc không che hình chiêu Sát Thủ', () => {
  it.each(['kit_assassin_gio_40', 'kit_assassin_gio_40_claw', 'kit_assassin_gio_40_shuriken', 'kit_assassin_am_40', 'kit_assassin_am_50', 'kit_assassin_gio_50_claw'])('%s: mọi lớp nằm dưới hình và mờ', (id) => {
    const { made } = draw(id);
    expect(made.length).toBeGreaterThan(0);
    for (const o of made) {
      expect(o.depth).toBeLessThan(DEPTH.fx);
      expect(o.alpha).toBeLessThanOrEqual(0.4);
    }
  });
  it('3 nghề cũ giữ nguyên: bản chồng sáng trên hình, lõi 0,55 trên cùng, đủ hạt', () => {
    const { made, hat } = draw('kit_guardian_kim_40');
    expect(Math.max(...made.map((o) => o.depth))).toBe(DEPTH.fx + 1);
    expect(made.some((o) => o.alpha === 0.55)).toBe(true);
    expect(hat).toBe(skillFx.elements.kim.rows.find((r) => r.level === 40)!.hat);
  });
  it('Sát Thủ: bớt nửa số hạt', () => {
    expect(draw('kit_assassin_gio_40').hat).toBe(12);
  });
});
