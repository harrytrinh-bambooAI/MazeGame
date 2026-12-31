// K-251231-766: hình nhấp nhô (tween repeat -1) bị huỷ thì tween phải dừng theo, không chạy tiếp trên hình đã huỷ.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: {} }));
const { CombatFeel } = await import('./CombatFeel');

/** Cảnh giả: giữ danh sách tween lặp còn sống theo đích. */
function harness() {
  const live: object[][] = [];
  const obj = () => {
    const o: any = new Proxy({} as any, { get: (t, p) => (p in t ? t[p] : () => o) });
    return o;
  };
  const scene = {
    add: { image: obj, graphics: obj, text: obj },
    textures: { exists: () => true, get: () => ({ has: () => false }) },
    cache: { json: { get: () => undefined, exists: () => false } },
    tweens: {
      add: (c: any) => c.repeat === -1 && live.push([c.targets].flat()),
      killTweensOf: (targets: object | object[]) => {
        const gone = new Set([targets].flat());
        live.splice(0, live.length, ...live.filter((ts) => !ts.some((t) => gone.has(t))));
      },
    },
  };
  const world = { time: 0, buffDrops: [] as { id: number; kind: string; x: number; y: number }[], hero: {} };
  const feel: any = Object.assign(Object.create(CombatFeel.prototype), {
    h: { scene, world: () => world, reduceMotion: () => false, fx: () => ({ burst() {}, number() {} }), sfx: () => ({ charge() {} }), toast() {} },
    buffViews: new Map(),
    trial: { start() {} },
    j: { skillTrial: { durationMs: 1000 } },
    applyTrial: () => {},
  });
  return { feel, world, live };
}

describe('CombatFeel · tween lặp dừng khi hình bị huỷ', () => {
  it('nhặt 10 vật bổ trợ: không còn tween nào', () => {
    const { feel, world, live } = harness();
    for (let i = 0; i < 10; i++) world.buffDrops.push({ id: i, kind: 'speed', x: i, y: 0 });
    feel.updateBuffs(world);
    expect(live).toHaveLength(10);
    world.buffDrops.length = 0;
    feel.updateBuffs(world);
    expect(live).toHaveLength(0);
  });
  it('nhặt pin thử chiêu: không còn tween nào', () => {
    const { feel, live } = harness();
    feel.trialPick = { key: 'L', skill: { id: 'x' } };
    feel.drawTrialPickup({ x: 0, y: 0 }, { id: 'x' });
    expect(live).toHaveLength(1);
    feel.takeTrial({ maxMana: 1 }, { x: 0, y: 0 });
    expect(live).toHaveLength(0);
  });
});
