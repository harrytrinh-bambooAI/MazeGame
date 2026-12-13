// S3-d2: logic hình thuần cho fx quái Đầm (AC-M4SWAMP-10-1/10-2/11-1, PD-412/413). Không Phaser.
import { describe, expect, it } from 'vitest';
import { SPORE_BURST } from '@/sim/enemies/swamp';
import { SWAMP_ENEMY_FX, SWAMP_FX, burstParticle, chargeFill, chargeRadius, shieldArc, shieldFlashAlpha, sporeTrail } from './swampFx';

describe('S3-d2 fx Đầm (lớp hình)', () => {
  it('vệt hồng: đốt nằm ngược hướng bay, nhỏ và mờ dần; đứng yên thì không vệt (AC-M4SWAMP-10-1)', () => {
    const t = sporeTrail(100, 50, 60, 0);
    expect(t).toHaveLength(SWAMP_FX.trailDots);
    for (const d of t) {
      expect(d.x).toBeLessThan(100);
      expect(d.y).toBe(50);
    }
    for (let i = 1; i < t.length; i++) {
      expect(t[i]!.x).toBeLessThan(t[i - 1]!.x);
      expect(t[i]!.r).toBeLessThan(t[i - 1]!.r);
      expect(t[i]!.alpha).toBeLessThan(t[i - 1]!.alpha);
    }
    expect(sporeTrail(0, 0, 0, 0)).toEqual([]);
    const diag = sporeTrail(0, 0, 3, 4)[0]!;
    expect(Math.hypot(diag.x, diag.y)).toBeCloseTo(SWAMP_FX.trailGap, 6);
  });

  it('nòng nạp hồng đầy dần trong 1,0 s (PD-412); giảm chuyển động → đầy sẵn, tĩnh', () => {
    expect(SWAMP_FX.chargeMs).toBe(1000);
    expect(chargeFill(0, 1000, false)).toBe(0);
    expect(chargeFill(500, 1000, false)).toBeCloseTo(0.5);
    expect(chargeFill(1500, 1000, false)).toBe(1);
    for (const t of [0, 300, 999]) expect(chargeFill(t, 1000, true)).toBe(1);
    expect(chargeRadius(1)).toBeGreaterThan(chargeRadius(0));
  });

  it('viền lóe trắng chỉ trong 0,7 s (PD-413); giảm chuyển động → đặc, không nhấp nháy', () => {
    expect(SWAMP_FX.flashMs).toBe(700);
    expect(shieldFlashAlpha(-1, 700, false)).toBe(0);
    expect(shieldFlashAlpha(700, 700, false)).toBe(0);
    const seen = new Set<number>();
    for (let t = 0; t < 700; t += 10) {
      const a = shieldFlashAlpha(t, 700, false);
      expect(a).toBeGreaterThan(0.5);
      seen.add(Math.round(a * 100));
      expect(shieldFlashAlpha(t, 700, true)).toBe(0.9);
    }
    expect(seen.size).toBeGreaterThan(1); // có lóe khi không giảm chuyển động
    expect(SWAMP_FX.flashHz).toBeLessThanOrEqual(3);
  });

  it('cung khiên quay về mặt trước (hướng dir), rộng nửa vòng', () => {
    const { a0, a1 } = shieldArc({ x: 0, y: 1 });
    expect((a0 + a1) / 2).toBeCloseTo(Math.PI / 2);
    expect(a1 - a0).toBeCloseTo(Math.PI);
    expect(shieldArc(undefined)).toEqual({ a0: -Math.PI / 2, a1: Math.PI / 2 });
  });

  it('6 hạt vỡ bay ra 6 hướng rồi tắt; giảm chuyển động → đứng yên (AC-M4SWAMP-10-2)', () => {
    expect(SPORE_BURST).toBe(6);
    const pts = Array.from({ length: SPORE_BURST }, (_, k) => {
      const a = (k * 2 * Math.PI) / SPORE_BURST;
      return burstParticle(0, 0, { x: Math.cos(a), y: Math.sin(a) }, SWAMP_FX.burstMs / 2, false)!;
    });
    const keys = new Set(pts.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`));
    expect(keys.size).toBe(6);
    for (const p of pts) expect(Math.hypot(p.x, p.y)).toBeGreaterThan(10);
    expect(burstParticle(0, 0, { x: 1, y: 0 }, SWAMP_FX.burstMs, false)).toBeNull();
    const r1 = burstParticle(0, 0, { x: 1, y: 0 }, 10, true)!;
    const r2 = burstParticle(0, 0, { x: 1, y: 0 }, 400, true)!;
    expect(r1).toEqual(r2);
  });

  it('tên fx khớp sự kiện sim S3-a (src/sim/enemies/swamp.ts, world.ts `<fx>_burst`)', async () => {
    const fs = await import('node:fs');
    const sim = fs.readFileSync('src/sim/enemies/swamp.ts', 'utf8');
    expect(sim).toContain("fx: 'spore_charge'");
    expect(sim).toContain("fx: 'shield_flash'");
    expect(sim).toContain("'spore', 1, SPORE_BURST");
    const view = fs.readFileSync('src/game/view/FxView.ts', 'utf8');
    for (const fx of SWAMP_ENEMY_FX) expect(view).toContain(`case '${fx}'`);
    expect(view).toContain("p.fx === 'spore'");
  });
});
