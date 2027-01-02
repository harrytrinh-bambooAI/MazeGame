// K-260101-440 (Ben, C-1): máy vừa nhường vai đội trưởng còn giữ `engines` cũ; đồng hồ Lối Phép phải đọc số chủ mới gửi.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  g['window'] ??= { devicePixelRatio: 2, innerWidth: 667, innerHeight: 375, location: { search: '' }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  g['location'] ??= { search: '', href: 'http://x/' };
  g['screen'] ??= { width: 667, height: 375 };
  g['addEventListener'] ??= () => {};
  g['Element'] ??= class {};
  g['document'] ??= { createElement: () => ({ style: {}, getContext: () => null }), addEventListener() {}, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } }, body: { classList: { add() {}, remove() {} } } };
});
vi.mock('phaser', () => {
  const mk = (): unknown => new Proxy(class {}, { get: (t: unknown, k) => { const o = t as Record<PropertyKey, unknown>; return k in o || typeof k === 'symbol' || k === 'prototype' ? o[k] : (o[k] = mk()); } });
  return { default: mk(), __esModule: true };
});

import { getContent } from '@/content';
import { talentFlag } from '@/domain/character/talents';
import { MazeScene } from './MazeScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh giả */
const content = getContent();
const flags: Record<string, true> = {};
for (let i = 0; i <= 3; i++) flags[talentFlag('mage' as never, `phep_kich_phep.t${i}`)] = true;
/** Bé ghế 1: `engines` của máy này đếm 1 (số cũ), chủ gửi `sent`. */
const layers = (party: { isHost: boolean } | null, sent: number): number =>
  (MazeScene.prototype as any).gauge.call({
    app: { character: { classId: 'mage', flags }, content },
    gaugeHit: { uid: -1, pending: 0, shown: 0, engSeen: true },
    world: { engines: { layers: [0, 1], stacks: null }, castCounts: [0, sent] },
    mySeat: 1,
    party,
  }).layers;

describe('C-1 · đồng hồ Lối Phép sau khi đổi đội trưởng', () => {
  it('máy khách đọc số chủ gửi, không đọc số cũ của chính nó', () => {
    expect([0, 1, 0].map((n) => layers({ isHost: false }, n))).toEqual([0, 1, 0]);
  });
  it('chủ phòng và chơi một mình vẫn đọc số máy mình đếm', () => {
    expect([layers({ isHost: true }, 0), layers(null, 0)]).toEqual([1, 1]);
  });
});
