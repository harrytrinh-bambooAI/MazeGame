// K-251231-860 · AC-096-8-17: bóng = hình bé tung (đúng nghề, đúng áo) làm mờ, đứng ở 2 chỗ sẽ nổ.
import { describe, expect, it } from 'vitest';
import { spawnShadows } from './shadowClones';

describe('spawnShadows', () => {
  it('chép khung / lật / neo / cỡ của bé, mờ 50 %, đúng chỗ', () => {
    const made: any[] = [];
    const scene = { add: { sprite: (x: number, y: number, key: string, frame: string) => {
      const o: any = { x, y, key, frame };
      o.setOrigin = (a: number, b: number) => ((o.origin = [a, b]), o);
      o.setScale = (a: number, b: number) => ((o.scale = [a, b]), o);
      o.setFlipX = (f: boolean) => ((o.flipX = f), o);
      o.setAlpha = (a: number) => ((o.alpha = a), o);
      o.setDepth = (d: number) => ((o.depth = d), o);
      made.push(o);
      return o;
    } } };
    const src = { x: 100, y: 108, depth: 1100, originX: 0.5, originY: 0.9, scaleX: 0.5, scaleY: 0.5, flipX: true, texture: { key: 'assassin_f' }, frame: { name: 'idle_01' } };
    spawnShadows(scene as any, src as any, { x: 100, y: 100 }, [{ x: 100, y: 4 }, { x: 100, y: 196 }]);
    expect(made.map((m) => [m.x, m.y, m.depth])).toEqual([[100, 12, 1004], [100, 204, 1196]]);
    expect(made[0]).toMatchObject({ key: 'assassin_f', frame: 'idle_01', flipX: true, alpha: 0.5, origin: [0.5, 0.9], scale: [0.5, 0.5] });
  });
});
