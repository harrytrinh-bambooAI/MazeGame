// tools/trace-check.mjs: trace sạch → ĐẠT; tiêm lỗi (anh hùng trong tường, đạn trong tường, đòn quá tầm, báo trước quá ngắn) → bắt đủ.
import { describe, expect, it } from 'vitest';
import { checkTrace } from './trace-check.mjs';

const map = { k: 'map', tile: 64, w: 4, h: 3, rows: ['####', '#..#', '####'], spawns: [{ kind: 'door', id: 'd1', tx: 3, ty: 1 }], enemies: [{ id: 'e1', telegraphMs: 500 }] };
const head = { k: 'header', fmt: 'mca-trace/1', everyTicks: 1, level: 't' };
const jl = (rows: object[]) => [head, map, ...rows].map((r) => JSON.stringify(r)).join('\n');

describe('trace-check', () => {
  it('trace sạch → ok', () => {
    const r = checkTrace(jl([{ t: 1, id: 'h0', k: 'hero', x: 96, y: 96, r: 14 }, { t: 1, id: 's1', k: 'proj', x: 140, y: 96, r: 6 }]));
    expect(r.ok).toBe(true);
    expect(r.checked.entities).toBe(1);
  });
  it('bắt lấn tường, đạn trong tường, đòn quá tầm, báo trước quá ngắn', () => {
    const rows = [
      { t: 1, id: 'h0', k: 'hero', x: 70, y: 96, r: 14 }, // lấn 8 px vào tường trái
      { t: 1, id: 's1', k: 'proj', x: 30, y: 30, r: 6 },
      { t: 1, ev: 'dmg', from: 'h0', to: 'e1', kind: 'melee', dist: 120, reach: 70 },
      { t: 1, id: 'e1', k: 'enemy', x: 160, y: 96, r: 16, act: 'attack:telegraph', tgMs: 500 },
      { t: 6, id: 'e1', k: 'enemy', x: 160, y: 96, r: 16, act: 'attack:active' },
    ];
    const r = checkTrace(jl(rows));
    expect(r.ok).toBe(false);
    expect(r.counts).toEqual({ wall: 1, proj: 1, reach: 1, telegraph: 1 });
  });
  it('cửa đã mở (sự kiện door) thì đứng ở ô cửa không bị tính lấn tường', () => {
    const r = checkTrace(jl([{ t: 1, ev: 'door', spawn: 'd1', open: true }, { t: 2, id: 'h0', k: 'hero', x: 224, y: 96, r: 14 }]));
    expect(r.counts.wall).toBe(0);
  });
  it('ô động: tileChange mở ô → hết lấn tường; đóng lại → bắt lại; cổng G là đặc', () => {
    const m2 = { ...map, rows: ['####', '#.##', '####'], spawns: [] };
    const jl2 = (rows: object[]) => [head, m2, ...rows].map((r) => JSON.stringify(r)).join('\n');
    const h = { id: 'h0', k: 'hero', x: 160, y: 96, r: 14 };
    expect(checkTrace(jl2([{ t: 1, ...h }])).counts.wall).toBe(1);
    expect(checkTrace(jl2([{ t: 1, ev: 'tileChange', tx: 2, ty: 1, from: '#', to: '.' }, { t: 2, ...h }])).counts.wall).toBe(0);
    expect(checkTrace(jl2([{ t: 1, ev: 'tileChange', tx: 2, ty: 1, from: '#', to: 'G' }, { t: 2, ...h }])).counts.wall).toBe(1);
  });
  it('cầu tầng trên: anh hùng layer 1 đứng trên ô cầu (ô dưới là tường) không bị tính; layer 0 thì bị', () => {
    const m3 = { ...map, w: 5, rows: ['#####', '#...#', '#####'], spawns: [], layers: [{ id: 'b1', tiles: [[1, 1, 2], [2, 0, 1], [3, 1, 2]] }] };
    const jl3 = (rows: object[]) => [head, m3, ...rows].map((r) => JSON.stringify(r)).join('\n');
    const h = { id: 'h0', k: 'hero', x: 160, y: 32, r: 14 };
    expect(checkTrace(jl3([{ t: 1, ...h, layer: 1 }])).counts.wall).toBe(0);
    expect(checkTrace(jl3([{ t: 1, ...h }])).counts.wall).toBe(1);
  });
  it('dòng truncated → kết quả mang cờ truncated (CLI thoát 2)', () => {
    const r = checkTrace(jl([{ t: 1, id: 'h0', k: 'hero', x: 96, y: 96, r: 14 }, { k: 'truncated', t: 1, maxLines: 3 }]));
    expect(r.ok).toBe(true);
    expect(r.truncated).toMatchObject({ t: 1, maxLines: 3 });
    expect(checkTrace(jl([])).truncated).toBeNull();
  });
});
