// K-260101-321 · câu nhắc giọng «đi theo lối sáng» chỉ được đọc khi Làng đang vẽ lối sáng (LANG-BIEN-KHU-103: không lối thì im).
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

import { MazeScene } from './MazeScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const snap = (villageGate: string | null | undefined) => {
  const m: any = Object.assign(Object.create(MazeScene.prototype), {
    villageGate, data_: { levelId: 'village' }, nudgeLevel: '', nudgeMinAlive: Infinity,
    world: { level: { id: 'village' }, aliveEnemies: 0, doors: [], quests: [], partyKeys: 0 },
  });
  return m.nudgeSnap();
};

describe('nhắc nhiệm vụ ở Làng', () => {
  it('có lối sáng → có câu nhắc loại village', () => {
    expect(snap('forest')?.kind).toBe('village');
    expect(snap('crystal_mine')?.kind).toBe('village');
  });
  it('không có lối (mục tiêu không trỏ cổng / cổng chưa mở) → câu chỉ vào biểu tượng giữa; chưa tính → im', () => {
    expect(snap(null)?.kind).toBe('village_plaza');
    expect(snap(undefined)).toBeNull();
  });
});
