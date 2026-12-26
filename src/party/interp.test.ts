import { describe, expect, it } from 'vitest';
import { EXTRAP_MAX_MS, extrapolate, INTERP_MAX_MS, INTERP_MIN_MS, JitterMeter } from './interp';

describe('JitterMeter · bộ đệm nội suy co giãn (NET-LAG-02 P1-a)', () => {
  it('LAN êm (tới đều 50 ms, lệch ≤ 5 ms) giữ 100 ms', () => {
    const j = new JitterMeter();
    let now = 0;
    for (let i = 0; i < 200; i++) {
      now += 50 + (i % 2 ? 4 : -4);
      j.onSnap(now, i * 50);
    }
    expect(j.interpMs()).toBe(INTERP_MIN_MS);
  });

  it('jitter ~60 ms → 50 + 2×jitter, kẹp 100..200', () => {
    const j = new JitterMeter();
    let now = 0;
    for (let i = 0; i < 300; i++) {
      now += i % 2 ? 110 : -10 + 50; // 40 / 110 xen kẽ → lệch ≈ 10 / 60
      j.onSnap(now, i * 50);
    }
    expect(j.interpMs()).toBeGreaterThan(110);
    expect(j.interpMs()).toBeLessThan(INTERP_MAX_MS);
  });

  it('một lần kẹt 400 ms đẩy lên trần 200 ngay, rồi co dần về 100 khi mạng êm', () => {
    const j = new JitterMeter();
    let now = 0;
    for (let i = 0; i < 20; i++) j.onSnap((now += 50), i * 50);
    j.onSnap((now += 450), 20 * 50);
    expect(j.interpMs()).toBe(INTERP_MAX_MS);
    for (let i = 21; i < 600; i++) j.onSnap((now += 50), i * 50);
    expect(j.interpMs()).toBe(INTERP_MIN_MS);
  });

  it('gap() quên mốc trước: khoảng trống do nối lại không tính là jitter', () => {
    const j = new JitterMeter();
    j.onSnap(0, 0);
    j.gap();
    j.onSnap(5000, 50);
    expect(j.jitter).toBe(0);
  });
});

describe('extrapolate · đoán trước ngắn', () => {
  const prev = { x: 100, y: 50 };
  const cur = { x: 110, y: 50 }; // 10 px / 50 ms
  it('đẩy theo vận tốc, tối đa EXTRAP_MAX_MS', () => {
    expect(extrapolate(cur, prev, 50, 50)).toEqual({ x: 120, y: 50 });
    expect(extrapolate(cur, prev, 50, 1000).x).toBeCloseTo(110 + (10 * EXTRAP_MAX_MS) / 50);
  });
  it('đứng yên / không có ảnh trước / dịch chuyển xa thì giữ nguyên', () => {
    expect(extrapolate(cur, cur, 50, 80)).toEqual(cur);
    expect(extrapolate(cur, undefined, 50, 80)).toBe(cur);
    expect(extrapolate({ x: 900, y: 0 }, { x: 100, y: 0 }, 50, 80)).toEqual({ x: 900, y: 0 });
    expect(extrapolate(cur, prev, 0, 80)).toBe(cur);
  });

  it('R2: bạn lướt 192 px trong một ảnh (> 2 × tốc độ tối đa × gap) → không đoán thêm; đi thường vẫn đoán', () => {
    const prev = { x: 0, y: 0 };
    const dash = { x: 192, y: 0 };
    expect(extrapolate(dash, prev, 50, 100, 300)).toEqual(dash);
    expect(extrapolate({ x: 10, y: 0 }, prev, 50, 50, 300)).toEqual({ x: 20, y: 0 });
  });
});
