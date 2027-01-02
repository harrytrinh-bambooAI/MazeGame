// #58 · AC-103G-58-1/2/4: HUD hiện thẻ + thanh máu; giảm chuyển động chỉ còn thanh máu; hang có thanh từ đầu.
import { beforeEach, describe, expect, it, vi } from 'vitest';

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
const made = vi.fn();
vi.mock('../view/bossCardView', () => ({ BossCardView: class { constructor(...a: unknown[]) { made(a[1]); } step() { return true; } destroy() {} } }));

import { HudScene } from './HudScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- HUD giả */
const node = (): any => { const o: any = new Proxy({ visible: false } as any, { get: (t, k) => (k === 'setVisible' ? (v: boolean) => ((t.visible = v), o) : k in t ? t[k] : () => o) }); return o; };
const hud = ({ reduce = false, hang = true, due = true, state = 'dormant' } = {}) => {
  const bar = { g: node(), name: node(), tip: node() };
  const h: any = Object.assign(Object.create(HudScene.prototype), {
    W: 1334, B: 0, K: 1, touchOn: false, bossBar: bar, bossBarBox: { x: 0, y: 0, w: 100 }, bossCardView: null,
    canvasRect: { left: 0, top: 0, width: 667, height: 375 },
    app: { store: { get: () => ({ settings: { reduceMotion: reduce } }) }, content: { regionById: new Map([['forest', { gateColor: '#9BFF3C' }]]) } },
    maze: {
      isBossHang: hang, frozen: false, takeBossCard: () => due,
      world: { level: { regionId: 'forest' }, boss: { id: 'moss_bear', spec: { atlas: 'boss_moss_bear', phases: [] }, displayName: 'Gấu Rêu', state, alive: true, hp: 10, maxHp: 10, level: 3, phase: 1, exposed: false, allTip: () => 'mẹo' } },
    },
    game: { loop: { delta: 16 } },
  });
  return { h, bar };
};

describe('thẻ boss ở HUD', () => {
  beforeEach(() => made.mockClear());
  it('hiện thẻ đúng boss: Gấu Rêu dùng hình nghiêng, màu vùng', () => {
    hud().h.updateBossCard();
    expect(made).toHaveBeenCalledWith({ atlas: 'boss_moss_bear', frame: 'idle_side/00', name: 'Gấu Rêu', color: 0x9bff3c });
  });
  it('giảm chuyển động: không thẻ, thanh máu vẫn hiện', () => {
    const { h, bar } = hud({ reduce: true });
    h.updateBossCard();
    h.updateBossBar();
    expect(made).not.toHaveBeenCalled();
    expect(bar.g.visible).toBe(true);
  });
  it('hang: thanh máu + tên từ đầu khi boss còn ngủ, chưa có dòng mách; mê cung: chờ boss thức', () => {
    const a = hud();
    a.h.updateBossBar();
    expect([a.bar.g.visible, a.bar.name.visible, a.bar.tip.visible]).toEqual([true, true, false]);
    const b = hud({ hang: false });
    b.h.updateBossBar();
    expect(b.bar.g.visible).toBe(false);
  });
});
