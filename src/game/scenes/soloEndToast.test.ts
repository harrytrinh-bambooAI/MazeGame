// K-260101-90 R-1 (PD-939, AC-102-7-6): ván một bé hết 150 giây báo «😴 Ván nghỉ rồi»; ván đội giữ câu cũ.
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
const end = (solo: boolean) => {
  const toast = vi.fn();
  const m: any = Object.assign(Object.create(MazeScene.prototype), { party: { solo }, partyEnded: false, finished: false, data_: { charId: 'c' }, app: { toast, enterVillage: vi.fn() } });
  m.onPartyEnd('closed');
  return toast.mock.calls[0]![0];
};

describe('câu báo khi ván chung đóng', () => {
  it('ván một bé: «Ván nghỉ rồi»', () => expect(end(true)).toBe('😴 Ván nghỉ rồi'));
  it('ván đội: như cũ', () => expect(end(false)).toBe('😴 Đội nghỉ rồi'));
});
