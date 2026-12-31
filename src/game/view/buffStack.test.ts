// K-777 (PD-714, S98-19): các bé đứng sát, hàng icon buff trên đầu không được đè nhau.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => Object.assign(globalThis, { location: { search: '', hostname: 'localhost' }, window: { innerWidth: 667, innerHeight: 375, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} } }));
vi.mock('phaser', () => ({ default: {} }));
const { HeroBuffView, stackBuffRows } = await import('./alchView');

type Icon = { x: number; y: number; visible: boolean };
function scene() {
  const icons: Icon[] = [];
  const image = () => {
    const o = { x: 0, y: 0, visible: true, setDisplaySize: () => o, setDepth: () => o, setVisible: (v: boolean) => ((o.visible = v), o), setPosition: (x: number, y: number) => ((o.x = x), (o.y = y), o), setY: (y: number) => ((o.y = y), o) };
    icons.push(o);
    return o;
  };
  return { icons, sc: { add: { image }, textures: { exists: () => true }, anims: { exists: () => false } } };
}
const buffs = (['damage', 'speed', 'def'] as const).map((kind) => ({ kind, until: 9999 }));

/** Vẽ hàng icon cho từng bé rồi trả về các cặp icon đè nhau (icon 24 px). */
function overlaps(at: [number, number][]) {
  const { icons, sc } = scene();
  const views = at.map(([x, y]) => {
    const v = new HeroBuffView(sc as never);
    v.update({ state: 'idle', removed: false, alchBuff: buffs } as never, 0, { x, y, depth: 1 } as never, false);
    return v;
  });
  stackBuffRows(views);
  const shown = icons.filter((i) => i.visible);
  expect(shown).toHaveLength(at.length * 3);
  return shown.flatMap((a, i) => shown.slice(i + 1).filter((b) => Math.abs(a.x - b.x) < 24 && Math.abs(a.y - b.y) < 24));
}

describe('K-777 · hàng icon buff khi đứng sát', () => {
  it.each([
    ['2 bé cách nửa ô', [[100, 200], [132, 200]]],
    ['2 bé cùng một chỗ', [[100, 200], [100, 200]]],
    ['2 bé lệch dọc nhẹ', [[100, 200], [120, 180]]],
    ['3 bé sát nhau', [[100, 200], [130, 204], [160, 196]]],
    ['3 bé cùng một chỗ', [[100, 200], [100, 200], [100, 200]]],
  ] as [string, [number, number][]][])('%s: không icon nào đè nhau', (_, at) => {
    expect(overlaps(at)).toEqual([]);
  });

  it('đứng xa nhau: hàng giữ đúng chỗ trên đầu', () => {
    const { icons, sc } = scene();
    const views = [100, 300].map((x) => {
      const v = new HeroBuffView(sc as never);
      v.update({ state: 'idle', removed: false, alchBuff: buffs } as never, 0, { x, y: 200, depth: 1 } as never, false);
      return v;
    });
    stackBuffRows([...views, null]);
    expect(new Set(icons.map((i) => i.y))).toEqual(new Set([96]));
  });
});
