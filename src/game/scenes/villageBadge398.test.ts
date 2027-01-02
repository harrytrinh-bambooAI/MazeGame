// K-260101-398: thẻ nhiệm vụ ở Làng dùng huy hiệu vùng trên lối thay hình hệ thống.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 932, innerHeight: 430, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', href: 'http://x/' };
  g['screen'] ??= { width: 932, height: 430 };
  g['addEventListener'] ??= () => {};
  g['document'] ??= { createElement: () => ({ style: {}, getContext: () => null }), addEventListener() {}, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } }, body: { classList: { add() {}, remove() {} } } };
});
vi.mock('phaser', () => {
  const mk = (): unknown => new Proxy(class {}, { get: (t: unknown, k) => { const o = t as Record<PropertyKey, unknown>; return k in o || typeof k === 'symbol' || k === 'prototype' ? o[k] : (o[k] = mk()); } });
  return { default: mk(), __esModule: true };
});

import { goalIcons, villageBadge } from '../hudGoals';

const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const atlas = JSON.parse(readFileSync('public/assets/atlases/props_village_floor.json', 'utf8')) as { frames: Record<string, unknown> };

describe('thẻ Làng: huy hiệu vùng', () => {
  it('cả 5 vùng: chừa chỗ cho huy hiệu trên lối, giữ mũi tên, bỏ hình hệ thống', () => {
    for (const gate of REGIONS) {
      const raw = goalIcons({ village: true, boss: false, locked: 0, keys: 0, gate });
      const b = villageBadge(raw, gate)!;
      expect(b.frame).toBe(`head_${gate}`);
      expect(atlas.frames[b.frame], gate).toBeTruthy();
      expect(b.line).toBe(`\u2003 ${raw.split(' ')[1]}`);
    }
  });
  it('atlas chưa tải: Đầm Lầy lùi về 🍄, không phải ô sương', () => {
    expect(goalIcons({ village: true, boss: false, locked: 0, keys: 0, gate: 'mist_swamp' })).toBe('🍄 ⬇️');
  });
  it('không trỏ cổng nào thì giữ nguyên 🚪', () => {
    expect(villageBadge('🚪', null)).toBeUndefined();
    expect(villageBadge('🏁 🚪', undefined)).toBeUndefined();
  });
});
