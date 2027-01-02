// K-260101-284 (thẻ 217): viên đo cỗ máy và hàng đồng đội không đè nhau — cả hình lẫn vùng chạm. Đơn vị HUD (1 đơn vị ≥ 1 px CSS ở điện thoại).
import { describe, expect, it } from 'vitest';
import { GAUGE_H, gaugeHitTop, gaugeTop, STRIP_H, STRIP_TOP, stripHitTop } from './hudStrip';

const MAP_TOP_WITH_STRIP = 128 + 24 + 34 - 6; // khung bản đồ nhỏ bên trái trong ván đội
const overlap = (a: [number, number], b: [number, number]) => a[0] < b[1] && b[0] < a[1];

describe('dải dưới khung trạng thái', () => {
  it('một mình: viên đo giữ chỗ cũ (T+129)', () => expect(gaugeTop(false)).toBe(129));
  it('có hàng đồng đội: viên đo không đè hàng, không đè bản đồ nhỏ', () => {
    const pill: [number, number] = [gaugeTop(true), gaugeTop(true) + GAUGE_H];
    expect(overlap(pill, [STRIP_TOP, STRIP_TOP + STRIP_H])).toBe(false);
    expect(pill[1]).toBeLessThanOrEqual(MAP_TOP_WITH_STRIP);
  });
  it('vùng chạm 44 của thẻ đội và của viên đo không đè nhau, đều phủ hình của mình', () => {
    const team: [number, number] = [stripHitTop(44), stripHitTop(44) + 44];
    const g: [number, number] = [gaugeHitTop(gaugeTop(true), 44, true), gaugeHitTop(gaugeTop(true), 44, true) + 44];
    expect(overlap(team, g)).toBe(false);
    expect(team[0]).toBeLessThanOrEqual(STRIP_TOP);
    expect(team[1]).toBeGreaterThanOrEqual(STRIP_TOP + STRIP_H);
    expect(g[0]).toBeLessThanOrEqual(gaugeTop(true));
    expect(g[1]).toBeGreaterThanOrEqual(gaugeTop(true) + GAUGE_H);
  });
  it('một mình: vùng chạm viên đo vẫn canh giữa viên', () => expect(gaugeHitTop(129, 44, false)).toBe(129 + GAUGE_H / 2 - 22));
});
