import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import type { TelegraphShape } from '@/sim/types';
import { ComboTracker, comboPitch, HitStop, particleCapFor, ParticleBudget, PerfectDodge, shakeFor, TimeFx } from './juice';

const j = getContent().juice;

describe('juice.json (đợt 1A)', () => {
  it('khớp đặc tả §3e', () => {
    expect(j.hitStopMs).toBe(60);
    expect(j.shake).toEqual({ hit: 0.12, kill: 0.2, bossSlam: 0.4 });
    expect(j.particles.hit).toBeGreaterThanOrEqual(4);
    expect(j.particles.hit).toBeLessThanOrEqual(8);
    expect(j.particleCap.phone).toBeLessThanOrEqual(120);
    expect(j.numbers.max).toBeLessThanOrEqual(12);
    expect(j.zoom).toMatchObject({ phone: 1.3, boss: 1.45, easeMs: 400 });
  });
});

describe('HitStop', () => {
  it('khựng 60 ms, không khựng lại trong khoảng nghỉ, tắt khi giảm chuyển động', () => {
    const h = new HitStop(60, 140);
    expect(h.trigger(1000, false)).toBe(60);
    expect(h.trigger(1100, false)).toBe(0);
    expect(h.trigger(1140, false)).toBe(60);
    expect(new HitStop(60, 140).trigger(0, true)).toBe(0);
  });
});

describe('ParticleBudget', () => {
  it('cắt theo trần mỗi khung, đặt lại khung mới', () => {
    const b = new ParticleBudget(120);
    expect(b.take(100)).toBe(100);
    expect(b.take(40)).toBe(20);
    expect(b.take(5)).toBe(0);
    b.beginFrame();
    expect(b.take(40)).toBe(40);
    expect(particleCapFor(j, true)).toBe(120);
    expect(particleCapFor(j, false)).toBeGreaterThan(120);
  });
});

describe('shakeFor', () => {
  it('giảm chuyển động = không rung; mức rung tăng dần hit < kill < bossSlam', () => {
    expect(shakeFor(j, 'hit', true)).toBeNull();
    const a = shakeFor(j, 'hit', false)!.intensity;
    const b = shakeFor(j, 'kill', false)!.intensity;
    const c = shakeFor(j, 'bossSlam', false)!.intensity;
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
    expect(c).toBeLessThanOrEqual(0.012);
  });
});

describe('ComboTracker', () => {
  it('3 đòn trong 2 s hiện vòng; quá 2 s thì đứt', () => {
    const c = new ComboTracker(2000, 3);
    c.hit(0);
    c.hit(800);
    expect(c.shown(800)).toBe(false);
    expect(c.hit(1500)).toBe(3);
    expect(c.shown(1500)).toBe(true);
    expect(c.left(2500)).toBeCloseTo(0.5);
    expect(c.shown(3600)).toBe(false);
    expect(c.hit(3600)).toBe(1);
  });
  it('cao độ tăng dần rồi chạm trần', () => {
    expect(comboPitch(3, 3, 8)).toBe(1);
    expect(comboPitch(4, 3, 8)).toBeGreaterThan(1);
    expect(comboPitch(20, 3, 8)).toBe(comboPitch(11, 3, 8));
  });
});

describe('PerfectDodge', () => {
  const cfg = { ...j.perfectDodge, windowMs: 450, settleMs: 120, cooldownMs: 1500 };
  const circle: TelegraphShape = { type: 'circle', from: { x: 0, y: 0 }, radius: 50 };
  const run = (path: (t: number) => { x: number; y: number }, hurtAt?: number, d = new PerfectDodge(cfg), t0 = 0) => {
    d.telegraph(circle, t0, 600);
    let got = false;
    for (let t = t0; t <= t0 + 900; t += 16) {
      if (hurtAt !== undefined && t >= hurtAt && t < hurtAt + 16) d.hurt(t);
      got = d.step(t, path(t), 12) || got;
    }
    return got;
  };
  it('ở trong vùng rồi ra đúng lúc trước khi rơi → né hoàn hảo', () => {
    expect(run((t) => (t < 450 ? { x: 0, y: 0 } : { x: 200, y: 0 }))).toBe(true);
  });
  it('ra khỏi vùng quá sớm → không tính', () => {
    expect(run((t) => (t < 100 ? { x: 0, y: 0 } : { x: 200, y: 0 }))).toBe(false);
  });
  it('chưa từng vào vùng → không tính', () => {
    expect(run(() => ({ x: 300, y: 0 }))).toBe(false);
  });
  it('còn trong vùng lúc đòn rơi hoặc bị trúng → không tính', () => {
    expect(run(() => ({ x: 0, y: 0 }))).toBe(false);
    expect(run((t) => (t < 450 ? { x: 0, y: 0 } : { x: 200, y: 0 }), 610)).toBe(false);
  });
  it('quái bị hạ giữa lúc báo trước → bỏ; nghỉ giữa hai lần thưởng', () => {
    const d = new PerfectDodge(cfg);
    d.telegraph(circle, 0, 600);
    d.cancelNear(0, 0);
    let got = false;
    for (let t = 0; t <= 900; t += 16) got = d.step(t, t < 450 ? { x: 0, y: 0 } : { x: 200, y: 0 }, 12) || got;
    expect(got).toBe(false);
    const d2 = new PerfectDodge(cfg);
    const path = (t: number) => (t % 1000 < 450 ? { x: 0, y: 0 } : { x: 200, y: 0 });
    expect(run(path, undefined, d2, 0)).toBe(true);
    expect(run(path, undefined, d2, 1000)).toBe(false); // trong 1,5 s nghỉ
    expect(run(path, undefined, d2, 3000)).toBe(true);
  });
});

describe('TimeFx', () => {
  it('khựng = 0, chậm = slowScale, rồi về 1; giảm chuyển động bỏ chậm', () => {
    const t = new TimeFx();
    t.hold(0, 60);
    expect(t.scale(30)).toBe(0);
    t.slow(30, 300, 0.35, false);
    expect(t.scale(70)).toBe(0.35);
    expect(t.scale(400)).toBe(1);
    const r = new TimeFx();
    r.slow(0, 300, 0.35, true);
    expect(r.scale(10)).toBe(1);
  });
});
