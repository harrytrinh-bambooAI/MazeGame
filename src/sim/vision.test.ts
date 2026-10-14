import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Grid } from './grid';
import { parseAsciiLevel } from './level';
import { clockAt, DAY_NIGHT, Vision } from './vision';
import { World } from './world';

describe('DAY-01 · chu kỳ ngày đêm', () => {
  it('ngày 5 phút, đêm 5 phút; co dần đầu đêm', () => {
    expect(clockAt(0, true).phase).toBe('dawn');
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
