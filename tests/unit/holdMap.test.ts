// US-102 C2: map cổng và bảng đợt «Giữ Cổng».
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { holdLevelId, isShortRun } from '@/domain/race';
import { FlowField } from '@/sim/flowField';
import { Grid, TILE } from '@/sim/grid';
import { HOLD_LAYOUT as L, holdWave, type Cell } from '@/sim/holdMap';
import { levelRegion, resolveLevel } from '@/sim/resolveLevel';

const content = getContent();
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const key = (c: Cell) => `${c.tx},${c.ty}`;
const map = () => resolveLevel(content, holdLevelId('forest', 'abc'), 1).level;

function toStands(grid: Grid): FlowField {
  const f = new FlowField(grid);
  f.setTargets(L.stands.map((c) => c.tx), L.stands.map((c) => c.ty), L.stands.length);
  return f;
}

describe('map «Giữ Cổng»', () => {
  it('5 vùng dựng được, đúng vùng và cấp, không bẫy, không lối ra, không lưu lượt dở', () => {
    for (const region of REGIONS) {
      const id = holdLevelId(region, 'Ab-1');
      const r = resolveLevel(content, id, 50);
      expect(r.level.regionId).toBe(region);
      expect(r.level.level).toBeLessThanOrEqual(content.regionById.get(region)!.levelRange![1]);
      expect(r.level.spawns.map((s) => s.kind).sort()).toEqual(['hero', 'hold']); // không trạm an toàn: bé dậy cạnh cổng chỉ 50 % máu (AC-102-5-7)
      expect(levelRegion(content, id)).toBe(region);
      expect(isShortRun(id)).toBe(true);
    }
    expect(() => resolveLevel(content, 'hold:gate:village:a', 1)).toThrow();
    expect(() => resolveLevel(content, 'hold:lamp:village:a', 1)).toThrow();
  });

  it('mọi ô cửa quái đi tới cổng, và lối ngắn nhất nằm trọn trên đường vẽ', () => {
    const g = map().grid;
    const f = toStands(g);
    const road = new Set(L.road.map(key));
    const stands = new Set(L.stands.map(key));
    for (const start of L.doors.flat()) {
      let at = start;
      for (let i = 0; !stands.has(key(at)); i++) {
        expect(road.has(key(at)), `ra khỏi đường ở ${key(at)}`).toBe(true);
        const n = f.nextStep(at.tx * TILE + TILE / 2, at.ty * TILE + TILE / 2);
        expect(n, `kẹt ở ${key(at)}`).not.toBeNull();
        expect(i).toBeLessThan(60);
        at = { tx: Grid.tileOf(n!.x), ty: Grid.tileOf(n!.y) };
      }
    }
  });

  it('lối rộng ít nhất 3 ô: ô nền nào cũng nằm trong một khối nền 3×3', () => {
    const g = map().grid;
    const open3 = (x0: number, y0: number) => [0, 1, 2].every((dy) => [0, 1, 2].every((dx) => !g.isSolid(x0 + dx, y0 + dy)));
    const narrow: string[] = [];
    for (let ty = 0; ty < g.h; ty++)
      for (let tx = 0; tx < g.w; tx++)
        if (!g.isSolid(tx, ty) && ![0, 1, 2].some((dy) => [0, 1, 2].some((dx) => open3(tx - dx, ty - dy)))) narrow.push(`${tx},${ty}`);
    expect(narrow).toEqual([]);
  });

  it('6 chỗ đánh kề cổng; ô của từng vai, chỗ an toàn và 6 chỗ đều đi tới được từ điểm vào', () => {
    const level = map();
    const g = level.grid;
    const hero = level.spawns.find((s) => s.kind === 'hero')!;
    const f = new FlowField(g);
    f.update(hero.tx, hero.ty);
    const zones = Object.values(L.zones).flat();
    for (const c of [...L.stands, ...zones, L.safe, ...L.doors.flat()]) expect(f.distanceAt(c.tx, c.ty), key(c)).toBeLessThan(Infinity);
    const gate = new Set(L.gate.map(key));
    for (const c of L.gate) expect(g.isSolid(c.tx, c.ty)).toBe(true);
    expect(new Set(L.stands.map(key)).size).toBe(6);
    for (const c of L.stands) expect([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => gate.has(`${c.tx + dx!},${c.ty + dy!}`)), key(c)).toBe(true);
    // Ô vai không đè nhau, không đè chỗ đánh cổng hay chỗ an toàn.
    const taken = [...zones, ...L.stands, L.safe].map(key);
    expect(new Set(taken).size).toBe(taken.length);
  });
});

describe('bảng đợt «Giữ Cổng» (BALANCE 2.2, 3.3; 1–3 bé chỉnh theo 2.9, K-220)', () => {
  const sizes = (kids: number, w: number) => holdWave(content, 'forest', kids, w).map((g) => g.length);
  const byRole = (kids: number, w: number) => {
    const all = holdWave(content, 'forest', kids, w).flat();
    return ['moss_wolf', 'leaf_beetle', 'leaf_pangolin'].map((id) => all.filter((x) => x === id).length);
  };

  it('số con từng loại đúng bảng 1–6 bé', () => {
    const table = [
      [[5, 0, 0], [6, 1, 0], [5, 2, 2]],
      [[8, 0, 0], [9, 2, 0], [8, 3, 3]],
      [[11, 0, 0], [12, 3, 0], [11, 4, 4]],
      [[9, 0, 0], [11, 3, 0], [10, 4, 4]],
      [[10, 0, 0], [12, 3, 0], [10, 5, 5]],
      [[11, 0, 0], [13, 4, 0], [12, 5, 5]],
    ];
    table.forEach((waves, i) => waves.forEach((want, w) => expect(byRole(i + 1, w), `${i + 1} bé đợt ${w + 1}`).toEqual(want)));
  });

  it('đợt ra 3 / 4 / 5 nhóm; chia lẻ thì nhóm đầu nhận thêm', () => {
    expect([0, 1, 2].map((w) => sizes(1, w))).toEqual([[2, 2, 1], [2, 2, 2, 1], [2, 2, 2, 2, 1]]);
    expect([0, 1, 2].map((w) => sizes(2, w))).toEqual([[3, 3, 2], [3, 3, 3, 2], [3, 3, 3, 3, 2]]);
    expect([0, 1, 2].map((w) => sizes(3, w))).toEqual([[4, 4, 3], [4, 4, 4, 3], [4, 4, 4, 4, 3]]);
    expect(sizes(4, 0)).toEqual([3, 3, 3]);
    expect(holdWave(content, 'forest', 1, 2)).toEqual([['moss_wolf', 'moss_wolf'], ['moss_wolf', 'moss_wolf'], ['moss_wolf', 'leaf_beetle'], ['leaf_beetle', 'leaf_pangolin'], ['leaf_pangolin']]);
  });

  it('mỗi vùng đủ cận chiến, bắn xa, giáp; không quái hỗ trợ', () => {
    for (const region of REGIONS) expect(content.hold.enemyByRegion[region]!.map((id) => content.enemies.get(id)!.role)).toEqual(['melee', 'ranged', 'shield']);
  });
});
