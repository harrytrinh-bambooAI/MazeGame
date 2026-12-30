import { describe, expect, it } from 'vitest';
import { DamageMerger, EngineParticleBudget, ENGINE_PARTICLE_CAP, mergedLabel, planParticles, remoteFx, tierFx } from './engineFx';

describe('engineFx (US-091-13, 15)', () => {
  it('AC-091-13-1: mọi khung vẽ ≤ 60 hạt, phần vượt gộp thành vòng to hơn', () => {
    const p = planParticles([30, 30, 30, 30]);
    expect(p.draw.reduce((a, b) => a + b, 0)).toBe(ENGINE_PARTICLE_CAP);
    expect(p.overflow).toBe(60);
    expect(p.ringScale).toBeGreaterThan(1);
    const q = planParticles([10, 10]);
    expect(q.overflow).toBe(0);
    expect(q.ringScale).toBe(1);
    const b = new EngineParticleBudget();
    for (let f = 0; f < 5; f++) {
      b.beginFrame();
      let got = 0;
      for (let i = 0; i < 40; i++) got += b.take(7);
      expect(got).toBeLessThanOrEqual(60);
      expect(b.overflow).toBe(40 * 7 - got);
    }
  });
  it('AC-091-13-2: một quái nhận 5 số trong 250 ms hiện 1 số "×5"; quái khác nhau không gộp chung', () => {
    const m = new DamageMerger();
    for (let i = 0; i < 5; i++) m.add(1, 10, 0, 0, 100 + i * 40);
    for (let i = 0; i < 3; i++) m.add(2, 7, 0, 0, 100 + i * 40);
    expect(m.flush(200)).toEqual([]);
    const out = m.flush(360);
    expect(out).toHaveLength(2);
    expect(mergedLabel(out.find((o) => o.uid === 1)!)).toBe('50 ×5');
    expect(mergedLabel(out.find((o) => o.uid === 2)!)).toBe('21 ×3');
    expect(m.flush(900)).toEqual([]);
    expect(mergedLabel({ sum: 9, n: 1 })).toBe('9');
  });
  it('AC-091-13-4: kích cỡ, độ sáng, số hạt không giảm theo tầng, T4 lớn nhất', () => {
    for (let t = 1; t <= 4; t++) {
      expect(tierFx(t).size).toBeGreaterThanOrEqual(tierFx(t - 1).size);
      expect(tierFx(t).glow).toBeGreaterThanOrEqual(tierFx(t - 1).glow);
      expect(tierFx(t).particles).toBeGreaterThanOrEqual(tierFx(t - 1).particles);
    }
    expect(tierFx(4).size).toBeGreaterThan(tierFx(3).size);
  });
  it('x13 · FX-PROGRESSION-094 §4.1: size 0,8→1,85 và glow 0,5→1,0, mỗi tầng lớn hơn tầng trước (T0..T4)', () => {
    for (let t = 1; t <= 4; t++) {
      expect(tierFx(t).size).toBeGreaterThan(tierFx(t - 1).size);
      expect(tierFx(t).glow).toBeGreaterThan(tierFx(t - 1).glow);
    }
    expect([tierFx(0).size, tierFx(4).size]).toEqual([0.8, 1.85]);
    expect([tierFx(0).glow, tierFx(4).glow]).toEqual([0.5, 1]);
    expect([0, 1, 2, 3, 4].map((t) => tierFx(t).particles)).toEqual([3, 6, 10, 15, 22]);
  });
  it('AC-091-15-1: sự kiện `eng` của khách quy ra hạt theo toạ độ + nhãn ×n, chung trần 60', () => {
    const r = remoteFx(12, 8, 4);
    expect(r.wants).toHaveLength(8);
    expect(r.label).toBe('×12');
    expect(r.wants.every((w) => w >= 1)).toBe(true);
    expect(planParticles([...r.wants, ...r.wants, ...r.wants, ...r.wants]).draw.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(60);
  });
});
