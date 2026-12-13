// S5-a+c phần hình (US-M4CASTLE-03/09/10): logic thuần castleFx — Long Vuốt Thép, cầu trăng, gương đặt lại.
import { readFileSync } from 'node:fs';
import { CLAW_CROUCH_FRAMES, MOON_ORB_FX } from '@/sim/enemies/castle';
import {
  CASTLE_ENEMY_FX,
  CASTLE_FX,
  clawHooks,
  crouchFrame,
  crouchScale,
  enemyLook,
  isMoonOrb,
  moonOrbLook,
  moonTrail,
  mouthGlow,
  resetRing,
  slideMarks,
  turnRingAlpha,
} from './castleFx';

const castleSim = readFileSync('src/sim/enemies/castle.ts', 'utf8');

describe('castleFx · Long Vuốt Thép (CASTLE-09)', () => {
  it('có diện mạo riêng: thép xanh + vuốt (khác Long Giáp); quái khác không đổi', () => {
    expect(enemyLook('long_vuot')).toEqual({ tint: CASTLE_FX.clawTint, claws: true });
    expect(enemyLook('long_giap')).toBeNull();
    expect(enemyLook('long_phun')).toBeNull();
  });

  it('nhún đúng 4 khung, chia đều thời gian báo trước, hết thì đứng thẳng', () => {
    expect(CASTLE_FX.crouchFrames).toBe(CLAW_CROUCH_FRAMES);
    const ms = 1000;
    expect([0, 260, 510, 760, 999].map((t) => crouchFrame(t, ms, false))).toEqual([0, 1, 2, 3, 3]);
    expect(crouchFrame(1000, ms, false)).toBe(-1);
    expect(crouchFrame(-1, ms, false)).toBe(-1);
    const frames = new Set(Array.from({ length: 100 }, (_, i) => crouchFrame(i * 10, ms, false)));
    expect(frames.size).toBe(4);
  });

  it('khung sau thấp hơn khung trước; giảm chuyển động giữ một khung tĩnh', () => {
    const ys = [0, 1, 2, 3].map((f) => crouchScale(f).sy);
    for (let i = 1; i < 4; i++) expect(ys[i]!).toBeLessThan(ys[i - 1]!);
    expect(crouchScale(-1)).toEqual({ sx: 1, sy: 1 });
    expect(crouchScale(3).sx).toBeGreaterThan(1);
    expect(new Set([0, 300, 700].map((t) => crouchFrame(t, 1000, true)))).toEqual(new Set([3]));
  });

  it('vuốt: 2 chân × 3 móc, lật theo hướng mặt', () => {
    const r = clawHooks(false, -1);
    const l = clawHooks(true, -1);
    expect(r).toHaveLength(6);
    expect(r.every((h) => h.x2 > h.x1)).toBe(true);
    expect(l.every((h) => h.x2 < h.x1)).toBe(true);
    expect(clawHooks(false, 3)[0]!.x2 - clawHooks(false, 3)[0]!.x1).toBeGreaterThan(r[0]!.x2 - r[0]!.x1);
  });

  it('vệt cào: 3 vạch NGƯỢC hướng lao, mờ dần rồi tắt', () => {
    const m = slideMarks(100, 100, { x: 1, y: 0 }, 0, false);
    expect(m).toHaveLength(CASTLE_FX.slideMarks);
    expect(m.every((v) => v.x2 < v.x1 && v.y1 === v.y2)).toBe(true);
    expect(slideMarks(100, 100, { x: 1, y: 0 }, 300, false)[0]!.alpha).toBeLessThan(m[0]!.alpha);
    expect(slideMarks(100, 100, { x: 1, y: 0 }, CASTLE_FX.slideMs, false)).toEqual([]);
    // giảm chuyển động: độ đậm không đổi theo thời gian
    expect(slideMarks(0, 0, { x: 0, y: 1 }, 0, true)[0]!.alpha).toBe(slideMarks(0, 0, { x: 0, y: 1 }, 400, true)[0]!.alpha);
  });

  it('quay đầu (sơ hở): vòng ngắm đặc suốt thời gian thở, không chớp — chỉ mờ đều ở 300 ms cuối', () => {
    const ms = 2000;
    const a = Array.from({ length: 170 }, (_, i) => turnRingAlpha(i * 10, ms));
    expect(a.every((v) => v === 0.85)).toBe(true);
    const tail = Array.from({ length: 30 }, (_, i) => turnRingAlpha(1700 + i * 10, ms));
    for (let i = 1; i < tail.length; i++) expect(tail[i]!).toBeLessThanOrEqual(tail[i - 1]!); // đơn điệu: không nhấp nháy
    expect(turnRingAlpha(ms, ms)).toBe(0);
  });

  it('sim phát đủ các fx mà lớp hình vẽ', () => {
    for (const fx of CASTLE_ENEMY_FX) expect(castleSim).toContain(`fx: '${fx}'`);
  });
});

describe('castleFx · Long Phun Nguyệt cầu trăng (CASTLE-10)', () => {
  it('nhận đúng 2 fx đạn của sim', () => {
    expect(isMoonOrb(MOON_ORB_FX.day)).toBe(true);
    expect(isMoonOrb(MOON_ORB_FX.night)).toBe(true);
    expect(isMoonOrb('spore')).toBe(false);
    expect(isMoonOrb(undefined)).toBe(false);
  });

  it('đêm quầng to và đậm hơn ngày; màu cyan trăng, lõi trắng', () => {
    const d = moonOrbLook(MOON_ORB_FX.day);
    const n = moonOrbLook(MOON_ORB_FX.night);
    expect(n.haloR).toBeGreaterThan(d.haloR);
    expect(n.haloAlpha).toBeGreaterThan(d.haloAlpha);
    expect(d.halo).toBe(CASTLE_FX.moon);
    expect(d.core).toBe(CASTLE_FX.white);
  });

  it('có vệt phía sau theo hướng bay, nhỏ + mờ dần; đứng yên không vệt', () => {
    const t = moonTrail(200, 100, 150, 0, false);
    expect(t).toHaveLength(CASTLE_FX.orbTrailDots);
    expect(t.every((d) => d.x < 200 && d.y === 100)).toBe(true);
    for (let i = 1; i < t.length; i++) expect(t[i]!.alpha).toBeLessThan(t[i - 1]!.alpha);
    expect(moonTrail(200, 100, 0, 0, false)).toEqual([]);
    expect(moonTrail(0, 0, 0, 150, true)[0]!.alpha).toBeGreaterThan(moonTrail(0, 0, 0, 150, false)[0]!.alpha);
  });

  it('miệng sáng lớn dần suốt báo trước, đêm sáng hơn; giảm chuyển động tĩnh; hết giờ tắt', () => {
    const a = mouthGlow(100, 1000, false, false)!;
    const b = mouthGlow(900, 1000, false, false)!;
    expect(b.r).toBeGreaterThan(a.r);
    expect(b.alpha).toBeGreaterThan(a.alpha);
    expect(mouthGlow(500, 1000, true, false)!.alpha).toBeGreaterThan(mouthGlow(500, 1000, false, false)!.alpha);
    expect(mouthGlow(100, 1000, false, true)).toEqual(mouthGlow(900, 1000, false, true));
    expect(mouthGlow(1000, 1000, false, false)).toBeNull();
  });
});

describe('castleFx · gương đặt lại (CASTLE-03)', () => {
  it('vòng vàng co về gương, cung ↺ mở dần, rồi tắt', () => {
    const a = resetRing(0, false)!;
    const b = resetRing(400, false)!;
    expect(a.r).toBe(CASTLE_FX.resetFrom);
    expect(b.r).toBeLessThan(a.r);
    expect(b.arc).toBeGreaterThan(a.arc);
    expect(resetRing(CASTLE_FX.resetMs, false)).toBeNull();
  });

  it('giảm chuyển động: cỡ vòng + cung đứng yên, chỉ mờ đều', () => {
    const a = resetRing(0, true)!;
    const b = resetRing(400, true)!;
    expect(a.r).toBe(b.r);
    expect(a.arc).toBe(b.arc);
    expect(b.alpha).toBeLessThan(a.alpha);
  });
});
