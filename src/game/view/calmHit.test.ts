// K-260101-129: bật «giảm chuyển động» thì quái trúng đòn không chớp trắng, chỉ ám màu đứng yên.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: { Animations: { Events: { ANIMATION_COMPLETE: 'done' } }, GameObjects: { Events: { DESTROY: 'destroy' } }, BlendModes: { ADD: 1 } } }));
const { CombatFeel } = await import('./CombatFeel');
const { EnemyView, CALM_HIT_TINT } = await import('./ActorView');

function hit(calm: boolean) {
  const calls: [string, number?][] = [];
  const self = { flashUntil: 0, sprite: { setTintFill: (c: number) => calls.push(['fill', c]), setTint: (c: number) => calls.push(['tint', c]) } };
  (EnemyView.prototype.flash as (this: unknown, now: number, ms: number, calm?: boolean) => void).call(self, 1000, 90, calm);
  return { calls, until: self.flashUntil };
}

describe('dấu trúng đòn', () => {
  it('thường: chớp trắng như cũ', () => expect(hit(false)).toEqual({ calls: [['fill', 0xffffff]], until: 1090 }));
  it('màu ám là cam đậm, đọc được trên nền cả năm vùng (Dom, K-274)', () => expect(CALM_HIT_TINT).toBe(0xff7a2e));
  it('giảm chuyển động: ám màu, giữ đủ lâu để không nhấp nháy', () => expect(hit(true)).toEqual({ calls: [['tint', CALM_HIT_TINT]], until: 1300 }));
});

describe('đòn trúng quái báo công tắc cho hình quái', () => {
  it.each([false, true])('giảm chuyển động = %s', (calm) => {
    const flashes: unknown[][] = [];
    const feel = Object.assign(Object.create(CombatFeel.prototype) as object, {
      h: { world: () => ({ time: 5 }), fx: () => ({ number() {}, debris() {} }), reduceMotion: () => calm, enemyView: () => ({ flash: (...a: unknown[]) => flashes.push(a), kick() {} }) },
      j: { flashMs: 90, knockbackPx: 4, knockbackMs: 80, particles: { hit: 1 }, numbers: { killScale: 1 } },
      debrisColor: () => 0,
    });
    (feel as unknown as { onEvent(ev: unknown, mine: boolean, a: unknown): void }).onEvent({ type: 'enemyHit', uid: 1, x: 1, y: 1, damage: 3 }, false, { pos: { x: 0, y: 0 } });
    expect(flashes).toEqual([[5, 90, calm]]);
  });
});

describe('bé trúng đòn cũng theo công tắc', () => {
  it('MazeScene báo công tắc cho hình bé, cùng dấu đứng yên như quái', () => {
    const src = readFileSync('src/game/scenes/MazeScene.ts', 'utf8');
    const heroHurt = src.slice(src.indexOf("case 'heroHurt':"));
    expect(heroHurt.slice(0, heroHurt.indexOf('break;'))).toContain('.flash(now, 70, !!app.store.get().settings.reduceMotion)');
  });
});
