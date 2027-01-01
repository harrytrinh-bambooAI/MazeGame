import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: { Animations: { Events: { ANIMATION_COMPLETE: 'done' } }, GameObjects: { Events: { DESTROY: 'destroy' } }, BlendModes: { ADD: 1 } } }));
const { FxView } = await import('./FxView');

// K-260101-111: giảm chuyển động thì không chớp toàn màn, không mảnh / tia bay.
function fake(reduce: boolean) {
  const calls: string[] = [];
  const node = { setOrigin: () => node, setScrollFactor: () => node, setDepth: () => node };
  const emitter = { setParticleTint: () => {}, setParticleAlpha: () => {}, explode: () => calls.push('particles') };
  const self = {
    reduceMotion: () => reduce,
    allow: (n: number) => n,
    sparks: emitter,
    engineSparks: emitter,
    debrisFx: emitter,
    scene: { cameras: { main: { width: 100, height: 100 } }, add: { rectangle: () => (calls.push('flash'), node) }, tweens: { add: () => {} } },
  };
  const p = FxView.prototype as unknown as Record<string, (...a: unknown[]) => void>;
  p['burst']!.call(self, 0, 0, 1, 5);
  p['debris']!.call(self, 0, 0, 1, 5);
  p['screenFlash']!.call(self, 0xffffff, 0.3);
  return calls;
}

describe('FxView khi giảm chuyển động', () => {
  it('không bắn hạt, không chớp màn', () => expect(fake(true)).toEqual([]));
  it('không bật thì giữ nguyên', () => expect(fake(false)).toEqual(['particles', 'particles', 'flash']));
});
