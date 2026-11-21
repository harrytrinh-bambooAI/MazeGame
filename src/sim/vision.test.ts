import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Grid } from './grid';
import { parseAsciiLevel } from './level';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { clockAt, DAY_NIGHT, FOG_MIN_SIGHT, Vision } from './vision';
import { World } from './world';

describe('DAY-01 · chu kỳ ngày đêm', () => {
  it('ngày 5 phút, đêm 5 phút; co dần đầu đêm', () => {
    expect(clockAt(0, true).phase).toBe('day'); // vào màn = giữa ban ngày
    expect(clockAt(0, true).nightness).toBe(0);
    expect(clockAt(DAY_NIGHT.dayMs + DAY_NIGHT.nightMs, true).phase).toBe('dawn'); // bình minh chỉ từ chu kỳ 2
    expect(clockAt(DAY_NIGHT.dayMs + DAY_NIGHT.nightMs, true).nightness).toBe(1);
    expect(clockAt(60_000, true).phase).toBe('day');
    expect(clockAt(DAY_NIGHT.dayMs - 1, true).nightSoon).toBe(true);
    expect(clockAt(DAY_NIGHT.dayMs + 1000, true).phase).toBe('dusk');
    expect(clockAt(DAY_NIGHT.dayMs + 1000, true).nightness).toBeLessThan(0.1);
    expect(clockAt(DAY_NIGHT.dayMs + 120_000, true).nightness).toBe(1);
    expect(clockAt(DAY_NIGHT.dayMs + DAY_NIGHT.nightMs + 60_000, true).phase).toBe('day');
  });
  it('làng không có ngày đêm', () => {
    expect(clockAt(DAY_NIGHT.dayMs + 100_000, false).nightness).toBe(0);
  });
  it('tầm nhìn ban đêm không dưới mức tối thiểu, ban ngày đủ rộng', () => {
    const content = getContent();
    const rows = ['#'.repeat(30), '#P' + '.'.repeat(27) + '#', '#'.repeat(30)];
    const w = new World(parseAsciiLevel('v', 'forest', 1, rows), content, {
      seed: 's',
      heroStats: baseStats(content.classes.get('guardian')!, content.progression, 1),
    });
    w.time = 60_000;
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    const countVisible = () => Array.from(w.vision.visible.slice(30, 60)).filter(Boolean).length;
    const day = countVisible();
    w.time = DAY_NIGHT.dayMs + 200_000;
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    const night = countVisible();
    expect(day).toBeGreaterThanOrEqual(DAY_NIGHT.dayRadius);
    expect(night).toBeGreaterThanOrEqual(Math.floor(DAY_NIGHT.nightRadius));
    expect(night).toBeLessThan(day);
  });
});

describe('tầm nhìn', () => {
  it('tường che: không thấy phòng bên kia tường, thấy chính bức tường', () => {
    const g = new Grid(7, 3, [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]);
    const v = new Vision(g, []);
    v.update({ x: 32, y: 96 }, 8);
    expect(v.visible[1 * 7 + 2]).toBe(1);
    expect(v.visible[1 * 7 + 3]).toBe(1); // tường
    expect(v.visible[1 * 7 + 5]).toBe(0);
  });
  it('bản đồ đã khám phá lưu/khôi phục qua base64', () => {
    const g = new Grid(20, 20);
    const a = new Vision(g, []);
    a.update({ x: 100, y: 100 }, 4);
    const b = new Vision(g, []);
    b.loadExplored(a.exploredBase64());
    expect(Array.from(b.explored)).toEqual(Array.from(a.explored));
  });
});

describe('tầm nhìn · tâm vòng sáng & sương', () => {
  it('tâm vòng sáng là vị trí thật của anh hùng, không tụt lại ở mép ô đã bước vào', () => {
    const g = new Grid(30, 3, Array.from({ length: 90 }, (_, i) => (i < 30 || i >= 60 ? 1 : 0)));
    const v = new Vision(g, []);
    const row = (tx: number) => v.visible[30 + tx];
    v.update({ x: 10 * 64 + 2, y: 96 }, 4.5); // vừa bước vào ô 10 ở mép trái
    expect(row(15)).toBe(0); // cách 5,47 ô
    v.update({ x: 10 * 64 + 62, y: 96 }, 4.5); // đi hết ô 10 sang mép phải (cùng ô)
    expect(row(15)).toBe(1); // cách 4,53 ô → phải thấy
    expect(row(5)).toBe(0); // phía sau: 5,47 ô → không thấy
    expect(row(6)).toBe(1);
  });
  it('vòng sáng đối xứng quanh anh hùng giữa phòng trống', () => {
    const g = new Grid(21, 21);
    const v = new Vision(g, []);
    v.update({ x: 10 * 64 + 20, y: 10 * 64 + 44 }, 4.5);
    const hx = 10 + 20 / 64, hy = 10 + 44 / 64;
    for (let ty = 0; ty < 21; ty++) for (let tx = 0; tx < 21; tx++) {
      const d = Math.hypot(tx + 0.5 - hx, ty + 0.5 - hy);
      if (d > 5.05 && d < 6) expect(v.visible[ty * 21 + tx]).toBe(0);
      if (d < 4.95) expect(v.visible[ty * 21 + tx]).toBe(1);
    }
  });
  it('sương ban đêm không co tầm nhìn dưới 4 ô; ban ngày co theo hệ số', () => {
    const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: 'ms-t', level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
    const w = new World(g.level, getContent(), { seed: 's', heroStats: baseStats(getContent().classes.get('guardian')!, getContent().progression, 25) });
    const fog = g.level.spawns.find((s) => s.kind === 'fog')!;
    w.hero.pos = { x: fog.tx * 64 + 32, y: fog.ty * 64 + 32 };
    w.time = 60_000;
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(w.visionRadius).toBeCloseTo(5.5, 1);
    w.time = DAY_NIGHT.dayMs + 120_000;
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(w.visionRadius).toBeGreaterThanOrEqual(FOG_MIN_SIGHT);
    expect(w.visionRadius).toBeLessThanOrEqual(DAY_NIGHT.nightRadius);
  });
});
