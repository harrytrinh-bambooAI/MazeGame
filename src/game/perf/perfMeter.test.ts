import { describe, expect, it } from 'vitest';
import { PerfMeter, formatPerf } from './perfMeter';

const ctx = { scene: 'playing', region: 'forest', enemies: 3 };

describe('PerfMeter', () => {
  it('chưa đủ 1 s thì chưa ra mẫu', () => {
    const m = new PerfMeter();
    for (let t = 0; t < 900; t += 16) m.frame(t);
    expect(m.flush(900, ctx)).toBeNull();
  });

  it('FPS, ms trung bình/max, đếm khung > 33 ms', () => {
    const m = new PerfMeter();
    // 0..1000: 58 khung 16 ms + 1 khung 40 ms + 1 khung 32 ms (không tính chậm)
    let t = 0;
    m.frame(t);
    for (let i = 0; i < 58; i++) m.frame((t += 16));
    m.frame((t += 40));
    m.frame((t += 32));
    const s = m.flush(t, ctx)!;
    expect(t).toBe(1000);
    expect(s.fps).toBe(60);
    expect(s.msMax).toBe(40);
    expect(s.slow).toBe(1);
    expect(s.msAvg).toBeCloseTo(1000 / 60, 1);
    expect(s).toMatchObject({ scene: 'playing', region: 'forest', enemies: 3, lat: null, latMax10s: null, inputs: 0 });
  });

  it('cửa sổ mới sau mỗi lần flush', () => {
    const m = new PerfMeter();
    for (let t = 0; t <= 1000; t += 50) m.frame(t);
    expect(m.flush(1000, ctx)!.fps).toBe(20);
    for (let t = 1100; t <= 2000; t += 100) m.frame(t);
    const s = m.flush(2000, ctx)!;
    expect(s.fps).toBe(10);
    expect(s.msMax).toBe(100);
  });

  it('độ trễ chạm→hình = khung đầu tiên sau input; nhiều input trước khung chỉ tính cái đầu', () => {
    const m = new PerfMeter();
    m.frame(0);
    m.input(5);
    m.input(10);
    m.frame(16);
    m.frame(32);
    m.input(40);
    m.frame(48);
    const s = m.flush(1000, ctx)!;
    expect(s.lat).toBe(8);
    expect(s.latMax10s).toBe(11);
    expect(s.inputs).toBe(2);
  });

  it('max độ trễ chỉ giữ 10 s gần nhất, giá trị gần nhất vẫn còn', () => {
    const m = new PerfMeter();
    m.frame(0);
    m.input(0);
    m.frame(100); // trễ 100 lúc t=100
    m.input(500);
    m.frame(520); // trễ 20
    expect(m.flush(1000, ctx)!.latMax10s).toBe(100);
    for (let t = 1000; t <= 10_400; t += 200) m.frame(t);
    const s = m.flush(10_400, ctx)!;
    expect(s.latMax10s).toBe(20);
    expect(s.lat).toBe(20);
    for (let t = 10_400; t <= 12_400; t += 200) m.frame(t);
    const s2 = m.flush(12_400, ctx)!;
    expect(s2.latMax10s).toBeNull();
    expect(s2.lat).toBe(20);
  });
});

describe('formatPerf', () => {
  it('có đồng hồ ms, FPS, độ trễ, cảnh + vùng + quái', () => {
    const lines = formatPerf({ t: 5000, fps: 59.6, msAvg: 16.8, msMax: 41, slow: 2, lat: 47.3, latMax10s: 90, inputs: 1, ...ctx }, 5123.4);
    expect(lines).toEqual(['⏱ 5123 ms', 'FPS 60  ·  16.8 / max 41 ms  ·  >33ms: 2', 'Chạm→hình 47 ms  ·  max10s 90 ms', 'playing · forest  ·  quái 3']);
    expect(formatPerf(null, 10)[0]).toBe('⏱ 10 ms');
  });
});
