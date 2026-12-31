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
  it('mọi nghề có trong dữ liệu đều dựng được mô hình 3D (không nghề nào undefined)', () => {
    for (const c of getContent().classes.values()) expect(() => heroSpec(c.id as never, c.starterWeapon, false)).not.toThrow();
  });
});
