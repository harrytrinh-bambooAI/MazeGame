// K-251231-744 U4: giảm chuyển động → bong bóng nổ của Dược Sĩ đứng yên một khung rồi tắt, như hình trúng Nỏ / Pháo.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: { Animations: { Events: { ANIMATION_COMPLETE: 'done' } } } }));
const { FxView } = await import('./FxView');

function play(reduce: boolean) {
  const sprite = { setScale: () => sprite, setRotation: () => sprite, setFlipY: () => sprite, setDepth: () => sprite, play: vi.fn(), once: vi.fn(), setFrame: vi.fn(), destroy: vi.fn(), anims: { stop: vi.fn() } };
  const timers: number[] = [];
  const anim = { frames: [{ textureKey: 'fx', frame: 'f0' }, { textureKey: 'fx', frame: 'f1' }] };
  const fx = Object.assign(Object.create(FxView.prototype), {
    scene: { add: { sprite: () => sprite }, anims: { exists: () => true, get: () => anim }, textures: { exists: () => true }, time: { delayedCall: (ms: number) => timers.push(ms) } },
    reduceMotion: () => reduce,
    prog: { layers: () => {} },
  });
  fx.skillClip('alc_bubble_pop', 0, 0, { radius: 40 });
  return { sprite, timers };
}

describe('alc_bubble_pop khi giảm chuyển động', () => {
  it('giảm chuyển động: dừng ở khung đứng yên ~150 ms', () => {
    const { sprite, timers } = play(true);
    expect(sprite.anims.stop).toHaveBeenCalled();
    expect(sprite.setFrame).toHaveBeenCalledWith('f1');
    expect(timers).toEqual([150]);
  });
  it('bình thường: phát đủ clip', () => {
    const { sprite, timers } = play(false);
    expect(sprite.anims.stop).not.toHaveBeenCalled();
    expect(timers).toEqual([]);
  });
});
