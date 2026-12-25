import { describe, expect, it } from 'vitest';
import { EXIT_GATE_PREFIX, EXIT_GUIDE, exitGuide, exitGuideText, resumeGateRegion } from './exitGuide';
import { regionGateFlag } from '../../domain/commands/mazeCommands';

describe('US-M4X-02 mũi tên chỉ lối thoát', () => {
  it('chỉ về lối thoát gần nhất, nằm trên vòng quanh bé', () => {
    const g = exitGuide({ x: 0, y: 0 }, [{ x: 1000, y: 0 }, { x: 0, y: 300 }], 0, true)!;
    expect(g.target).toEqual({ x: 0, y: 300 });
    expect(g.x).toBeCloseTo(0);
    expect(g.y).toBeCloseTo(EXIT_GUIDE.radius);
    expect(g.rotation).toBeCloseTo(0); // icon vẽ chỉ xuống → chỉ xuống không xoay
  });
  it('xoay đúng hướng: phải = -90°, lên = 180°', () => {
    expect(exitGuide({ x: 0, y: 0 }, [{ x: 500, y: 0 }], 0, true)!.rotation).toBeCloseTo(-Math.PI / 2);
    expect(Math.abs(exitGuide({ x: 0, y: 0 }, [{ x: 0, y: -500 }], 0, true)!.rotation)).toBeCloseTo(Math.PI);
  });
  it('ẩn khi không có lối thoát hoặc bé đã sát lối thoát', () => {
    expect(exitGuide({ x: 0, y: 0 }, [], 0, false)).toBeNull();
    expect(exitGuide({ x: 0, y: 0 }, [{ x: EXIT_GUIDE.hideDist - 1, y: 0 }], 0, false)).toBeNull();
  });
  it('giảm chuyển động: kích thước cố định; bình thường chỉ phồng nhẹ (không nhấp nháy)', () => {
    const ts = [0, 100, 225, 450, 700];
    for (const t of ts) expect(exitGuide({ x: 0, y: 0 }, [{ x: 500, y: 0 }], t, true)!.scale).toBe(1);
    const sc = ts.map((t) => exitGuide({ x: 0, y: 0 }, [{ x: 500, y: 0 }], t, false)!.scale);
    expect(Math.max(...sc)).toBeGreaterThan(1);
    for (const s of sc) expect(Math.abs(s - 1)).toBeLessThanOrEqual(EXIT_GUIDE.pulseAmp + 1e-9);
  });
  it('lời đọc to không có emoji, toast có icon đầu', () => {
    const t = exitGuideText('Mỏ Pha Lê');
    expect(t.toast.startsWith('🚪')).toBe(true);
    expect(t.speak).toBe('Ra lối thoát để mở cổng Mỏ Pha Lê!');
    expect(/\p{Extended_Pictographic}/u.test(t.speak)).toBe(false);
  });
});

describe('Nit Ben B9b: tiếp lượt dở đã hạ boss → bật lại mũi tên', () => {
  it('tiếp lượt dở một mình còn cờ cổng chờ → trả vùng chờ', () => {
    expect(resumeGateRegion({ 'region_gate:mine_depths': true, other: true }, { resume: true, party: false })).toBe('mine_depths');
  });
  it('không tiếp lượt dở / ván chung / không có cờ → null', () => {
    expect(resumeGateRegion({ 'region_gate:mine_depths': true }, { resume: false, party: false })).toBeNull();
    expect(resumeGateRegion({ 'region_gate:mine_depths': true }, { resume: true, party: true })).toBeNull();
    expect(resumeGateRegion({ workshop_unlocked: true }, { resume: true, party: false })).toBeNull();
  });
  it('tiền tố cờ khớp domain', () => {
    expect(regionGateFlag('x')).toBe(`${EXIT_GATE_PREFIX}x`);
  });
});
