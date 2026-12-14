import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Tile } from '@/sim/grid';
import { generateMaze } from '@/sim/maze/generate';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import { World } from '@/sim/world';
import { MAP_COLORS, MAP_MEMORY_ALPHA, mapSpecials, paintMapPixels } from './minimapPixels';

describe('US-MAZE-05 bản đồ nhỏ/lớn từ sương mù', () => {
  it('chỉ ô đã khám phá có màu; tường/cửa/sàn đúng màu; sàn nhớ mờ hơn sàn đang thấy', () => {
    const tiles = [Tile.Floor, Tile.Wall, Tile.Door, Tile.Floor, Tile.Floor];
    const fog = { explored: [1, 1, 1, 1, 0], visible: [1, 0, 0, 0, 0] };
    const out = new Uint8ClampedArray(5 * 4).fill(9);
    expect(paintMapPixels(out, tiles, fog, new Map())).toBe(4);
    expect([...out.slice(0, 4)]).toEqual([...MAP_COLORS.floor, 255]);
    expect([...out.slice(4, 8)]).toEqual([...MAP_COLORS.wall, 255]);
    expect([...out.slice(8, 12)]).toEqual([...MAP_COLORS.door, 255]);
    expect(out[15]).toBe(MAP_MEMORY_ALPHA);
    expect(out[19]).toBe(0); // chưa khám phá: trong suốt
  });

  it('ô đặc biệt: nhiệm vụ đè lối thoát đè an toàn; chưa khám phá thì vẫn ẩn', () => {
    const sp = mapSpecials(3, [{ tx: 0, ty: 0 }, { tx: 1, ty: 0 }], [{ tx: 1, ty: 0 }, { tx: 2, ty: 0 }], [{ tx: 2, ty: 0 }]);
    const out = new Uint8ClampedArray(3 * 4);
    paintMapPixels(out, [0, 0, 0], { explored: [1, 1, 0], visible: [1, 1, 0] }, sp);
    expect([...out.slice(0, 3)]).toEqual([...MAP_COLORS.safe]);
    expect([...out.slice(4, 7)]).toEqual([...MAP_COLORS.exit]);
    expect(out[11]).toBe(0);
  });

  it('mê cung Rừng thật: số ô có màu = số ô đã khám phá, tăng khi đi; không lộ ô chưa thấy', () => {
    const content = getContent();
    const g = generateMaze({ id: 'm05', regionId: 'forest', seed: 'm05', level: 1, params: REGION_MAZE_PARAMS['forest']! });
    const w = new World(g.level, content, { seed: 'm05', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 1) });
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    const v = w.vision;
    const out = new Uint8ClampedArray(v.explored.length * 4);
    const count = () => v.explored.reduce((a, b) => a + b, 0);
    const drawn0 = paintMapPixels(out, w.grid.tiles, v, new Map());
    expect(drawn0).toBe(count());
    expect(drawn0).toBeGreaterThan(0);
    expect(drawn0).toBeLessThan(v.explored.length / 2);
    for (let i = 0; i < v.explored.length; i++) expect(out[i * 4 + 3]! > 0).toBe(!!v.explored[i]);
    for (let f = 0; f < 120; f++) w.step({ mx: 1, my: 0, attack: false, interact: false });
    for (let f = 0; f < 120; f++) w.step({ mx: 0, my: 1, attack: false, interact: false });
    const drawn1 = paintMapPixels(out, w.grid.tiles, v, new Map());
    expect(drawn1).toBe(count());
    expect(drawn1).toBeGreaterThanOrEqual(drawn0);
  });
});
