// S3-d · Đầm Lầy Sương phần hình: ván hẹp 1 ô (US-M4SWAMP-01) + đèn tín hiệu cam trên cọc (US-M4SWAMP-08).
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { TILE } from '@/sim/grid';
import { generateMaze } from '@/sim/maze/generate';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import { SIGNAL_EVERY, SIGNAL_MAX } from '@/sim/maze/regions';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { SWAMP_SIGNAL, narrowLanes, postCorner, signalFrame, signalGlowAlpha, signalOn, signalPosts } from './swampSignals';

const content = getContent();
const swamp = (seed: string) => generateMaze({ id: 's', regionId: 'mist_swamp', seed, level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });

describe('US-M4SWAMP-01 · ván cầu thép hẹp 1 ô giữa nước sâu', () => {
  it('AC-M4SWAMP-01-1: ô ván hẹp đi được, hai bên vuông góc là nước (tường), đi tiếp được theo hướng ván (30 màn)', () => {
    let total = 0;
    for (let i = 0; i < 30; i++) {
      const { grid } = swamp(`lane-${i}`).level;
      const lanes = narrowLanes(grid);
      expect(lanes.length, `seed ${i}`).toBeGreaterThan(0);
      for (const l of lanes) {
        expect(grid.isSolid(l.tx, l.ty)).toBe(false);
        const [px, py] = l.dir === 'h' ? [0, 1] : [1, 0];
        expect(grid.isSolid(l.tx + px, l.ty + py) && grid.isSolid(l.tx - px, l.ty - py), `seed ${i} ${l.tx},${l.ty}`).toBe(true);
        const [ax, ay] = l.dir === 'h' ? [1, 0] : [0, 1];
        expect(!grid.isSolid(l.tx + ax, l.ty + ay) || !grid.isSolid(l.tx - ax, l.ty - ay)).toBe(true);
      }
      total += lanes.length;
    }
    expect(total).toBeGreaterThan(30);
  });

  it('lưới nhỏ: lối ngang/dọc 1 ô nhận đúng hướng; ô rộng 2 không phải ván hẹp', () => {
    // # = nước (đặc), . = ván
    const rows = ['#######', '#.....#', '#.....#', '##.####', '##.####', '#######'];
    const grid = { w: 7, h: rows.length, isSolid: (x: number, y: number) => rows[y]?.[x] !== '.' };
    const lanes = narrowLanes(grid).map((l) => `${l.tx},${l.ty},${l.dir}`);
    expect(lanes).toEqual(['2,3,v', '2,4,v']);
    expect(postCorner(grid, 1, 1)).toEqual([-1, -1]);
  });
});

describe('US-M4SWAMP-08 · đèn tín hiệu cam trên cọc', () => {
  it('cọc đèn: deco landmark "signal" trên nền, góc ô lớn tuyến chính, 1..SIGNAL_MAX, màn vẫn hợp lệ (100 màn)', () => {
    for (let i = 0; i < 100; i++) {
      const g = swamp(`sig-${i}`);
      const posts = signalPosts(g.level);
      expect(posts.length, `seed ${i}`).toBeLessThanOrEqual(SIGNAL_MAX);
      if (g.metrics.mainPathCells > 1 + SIGNAL_EVERY) expect(posts.length, `seed ${i}`).toBeGreaterThan(0);
      for (const p of posts) {
        expect(g.level.grid.isSolid(p.tx, p.ty)).toBe(false);
        const [dx, dy] = postCorner(g.level.grid, p.tx, p.ty);
        expect(Math.abs(dx) + Math.abs(dy), `seed ${i} góc`).toBeGreaterThanOrEqual(1);
      }
      expect(g.report.errors, `seed ${i}`).toEqual([]);
    }
  });

  it('AC-M4SWAMP-08-1: đèn là nguồn sáng tĩnh 2,5 ô của tầm nhìn — sáng dù Bé ở xa và đứng trong sương', () => {
    let checked = 0;
    for (let i = 0; i < 20 && checked < 5; i++) {
      const r = resolveLevel(content, `gen:mist_swamp:sig${i}`, 25);
      const posts = signalPosts(r.level);
      if (!posts.length) continue;
      const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 25) });
      const hero = w.heroes[0]!.pos;
      for (const p of posts) {
        if (Math.hypot(hero.x / TILE - p.tx, hero.y / TILE - p.ty) < 12) continue; // xa ngoài tầm nhìn Bé
        expect(w.vision.light[p.ty * r.level.grid.w + p.tx]!, `${r.level.id} cọc ${p.tx},${p.ty}`).toBeGreaterThan(0);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
    expect(SWAMP_SIGNAL.radius).toBe(2.5);
  });

  it('AC-M4SWAMP-08-2: bật ban đêm, `signal_blink` 2 khung · 2 fps (≤ 3 lần/s); ban ngày tắt', () => {
    expect(signalOn(0)).toBe(false);
    expect(signalOn(1)).toBe(true);
    expect(signalFrame(1234, false, false)).toBe('signal_off');
    let changes = 0;
    let prev = signalFrame(0, true, false);
    for (let t = 10; t <= 10_000; t += 10) {
      const f = signalFrame(t, true, false);
      expect(['signal_0', 'signal_1']).toContain(f);
      if (f !== prev) changes++;
      prev = f;
    }
    expect(changes).toBe(20); // 2 khung/s × 10 s
    expect(changes / 2 / 10).toBeLessThanOrEqual(3); // số lần nháy (sáng→tắt→sáng)/s
  });

  it('PD-419: giảm chuyển động → sáng đặc, không nhấp nháy; quầng theo độ tối', () => {
    for (let t = 0; t < 5000; t += 37) expect(signalFrame(t, true, true)).toBe('signal_1');
    expect(signalGlowAlpha(1, 'signal_1')).toBe(1);
    expect(signalGlowAlpha(1, 'signal_0')).toBeCloseTo(0.6);
    expect(signalGlowAlpha(0.5, 'signal_1')).toBeCloseTo(0.5);
    expect(signalGlowAlpha(1, 'signal_off')).toBe(0);
  });
});
