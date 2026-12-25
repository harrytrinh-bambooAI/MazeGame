import { describe, expect, it } from 'vitest';
import { Grid, Tile } from '@/sim/grid';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import { labCsv, labRun, shortestPath } from './mazeLabCore';

describe('US-MAZE-06 Maze Lab (phần thuần)', () => {
  it('đường giải BFS ngắn nhất, đi qua cửa, rỗng khi bị chặn', () => {
    // 5x3: hàng giữa sàn, có 1 cửa ở x=2
    const t = [1, 1, 1, 1, 1, 0, 0, Tile.Door, 0, 0, 1, 1, 1, 1, 1];
    const g = new Grid(5, 3, t);
    const p = shortestPath(g, [0, 1], [4, 1]);
    expect(p.length).toBe(5);
    expect(p[0]).toEqual([4, 1]);
    expect(p.at(-1)).toEqual([0, 1]);
    expect(g.tiles[7]).toBe(Tile.Door); // không sửa lưới gốc
    const blocked = new Grid(5, 3, [1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 1, 1]);
    expect(shortestPath(blocked, [0, 1], [4, 1])).toEqual([]);
  });

  it('mọi vùng có thông số: cùng seed → cùng số liệu; đường giải (nếu có) đi trên ô không phải tường, nối bé → lối thoát', () => {
    for (const r of Object.keys(REGION_MAZE_PARAMS)) {
      const opts = { id: 'lab', regionId: r, seed: '7', level: 1, params: REGION_MAZE_PARAMS[r]! };
      const a = labRun(opts);
      const b = labRun(opts);
      expect(a.stats).toEqual(b.stats);
      expect(a.stats['coDuong']).toBe(a.path.length > 0);
      if (r !== 'crystal_mine') expect(a.stats['duongGiai'], r).toBeGreaterThan(0); // Mỏ: lối thoát sau đá phá được → lưới thuần có thể chưa nối
      if (a.path.length) {
        const hero = a.gen.level.spawns.find((s) => s.kind === 'hero')!;
        expect(a.path.at(-1)).toEqual([hero.tx, hero.ty]);
      }
      for (const [x, y] of a.path) expect(a.gen.level.grid.get(x, y) === Tile.Wall, `${r} ${x},${y}`).toBe(false);
    }
  });

  it('xuất CSV: dòng tiêu đề + mỗi seed một dòng, ô có dấu phẩy được bọc', () => {
    const csv = labCsv([{ seed: '1', loi: [] , x: 'a,b' }, { seed: '2', loi: ['e'], x: 'c' }]);
    expect(csv.split('\n')).toEqual(['seed,loi,x', '1,[],"a,b"', '2,"[""e""]",c']);
    expect(labCsv([])).toBe('');
  });
});
