// K-251231-674 (review Ben R1): vào 3D với Dược Sĩ không được sập (CLASS_COL.alchemist có, mô hình dựng được cho cả 3 vũ khí).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { heroSpec } from './models';

describe('render3d heroSpec Dược Sĩ', () => {
  it.each(['flask', 'cauldron', 'bubbler'])('dựng được mô hình với vũ khí %s: có thân, vũ khí, mọi màu là số hợp lệ', (weapon) => {
    const spec = heroSpec('alchemist', weapon, false);
    expect(spec.parts['body']).toBeTruthy();
    expect(spec.parts['weapon']!.prims.length).toBeGreaterThan(0);
    for (const part of Object.values(spec.parts)) for (const p of part.prims) expect(Number.isFinite(p.color)).toBe(true);
  });
  it('K-732: giáp than chì + neon hồng #FF4F9A như nhân vật 2D; không khối nào dùng vật liệu phát sáng chung (cháy thành trắng)', () => {
    const prims = Object.values(heroSpec('alchemist', 'flask', false).parts).flatMap((p) => p.prims);
    expect(prims.filter((p) => p.glow)).toEqual([]);
    expect(prims.filter((p) => p.color === 0xff4f9a).length).toBeGreaterThanOrEqual(5);
    expect(prims.filter((p) => Math.min(p.color >> 16, (p.color >> 8) & 255, p.color & 255) > 0xc0).map((p) => p.color.toString(16))).toEqual([]); // hết mảng trắng
  });
  it('mọi nghề có trong dữ liệu đều dựng được mô hình 3D (không nghề nào undefined)', () => {
    // Gọi Thú: mô hình 3D chờ GT-8 (TECH-099 5.5) — GT-8 bỏ điều kiện.
    for (const c of [...getContent().classes.values()].filter((x) => x.id !== 'beastmaster')) expect(() => heroSpec(c.id as never, c.starterWeapon, false)).not.toThrow();
  });
});
