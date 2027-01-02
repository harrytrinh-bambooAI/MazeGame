// #63 · AC-103G-63-1/3/5: HUD đổi toạ độ sân → HUD, ô vàng hiện «+N», số cấp đặt dưới nút Balo / dưới tên trùm.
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

import { HudScene } from './HudScene';
import { LootFly } from '../view/lootFly';

/* eslint-disable @typescript-eslint/no-explicit-any -- HUD giả */
// Canvas 667 px CSS ứng với 1334 đơn vị HUD → 1 px CSS = 2 đơn vị.
const hud = (over: Record<string, unknown> = {}) => {
  const text = { text: '', width: 100, scale: 1, setText(s: string) { this.text = s; return this; }, setScale(s: number) { this.scale = s; return this; } };
  const drawLevel = vi.fn();
  const h: any = Object.assign(Object.create(HudScene.prototype), {
    W: 1334, H: 750, T: 18, cx: 667, panelW: 300, touchOn: true, goldMaxW: 60,
    canvasRect: { left: 0, top: 0, width: 667, height: 375 },
    statusC: { x: 10, y: 5 }, coinIcon: { x: 130, y: 122 }, lvChip: { x: 66, y: 92 },
    goldText: text, loot: new LootFly(), lootView: { draw: vi.fn(), drawLevel },
    touchUi: { bagRect: () => ({ x: 300, y: 10, w: 60, h: 50 }) },
    app: { store: { get: () => ({ settings: {} }) } },
    maze: { frozen: false, cameras: { main: { worldView: { x: 100, y: 200, width: 667, height: 375 } } }, world: { hero: { pos: { x: 400, y: 400 } } } },
    game: { loop: { delta: 16 } },
    bossCover: () => ({ tip: false, top: 0 }),
    ...over,
  });
  return { h, text, drawLevel };
};
const drop = { at: { x: 500, y: 300 }, gold: 12000, items: [{ icon: 'hat', color: '', autoSold: false }] };

describe('HUD đồ bay', () => {
  it('chỗ rơi đổi sang toạ độ HUD; món nhắm dưới nút Balo, vàng nhắm icon ô vàng', () => {
    const { h } = hud();
    h.onLoot(drop);
    const [item, coin] = h.loot.slots;
    expect(item.from).toEqual({ x: 800, y: 200 });
    expect(item.to).toEqual({ x: 660, y: 144 });
    expect(coin.to).toEqual({ x: 140, y: 127 });
  });
  it('không có nút Balo: món về chip cấp; không có chỗ rơi thì từ nhân vật', () => {
    const { h } = hud({ touchOn: false });
    h.onLoot({ gold: 0, items: drop.items });
    expect(h.loot.slots[0].to).toEqual({ x: 76, y: 97 });
    expect(h.loot.slots[0].from).toEqual({ x: 600, y: 400 });
  });
  it('ô vàng: tổng → «+N» khi đồng tới (thu vừa chỗ) → tổng mới', () => {
    const { h, text } = hud();
    h.updateLoot(23200);
    expect(text.text).toBe('23.200');
    h.onLoot(drop);
    h.game.loop.delta = 700;
    h.updateLoot(35200);
    expect(text.text).toBe('+12.000');
    expect(text.scale).toBeCloseTo(0.6 * 1, 1);
    h.game.loop.delta = 1100;
    h.updateLoot(35200);
    expect(text.text).toBe('35.200');
  });
  it('tạm dừng thì đứng', () => {
    const { h } = hud();
    h.onLoot(drop);
    h.maze.frozen = true;
    h.updateLoot(1);
    expect(h.loot.slots[1].age).toBe(0);
  });
  it('số cấp: giữa nút Balo, tâm dưới đáy 36 px; có thanh trùm thì dưới tên trùm 22 px, cỡ 40', () => {
    const a = hud();
    a.h.loot.level(13);
    a.h.updateLoot(1);
    expect(a.drawLevel.mock.calls[0]!.slice(2)).toEqual([660, 192, 60, 2]);
    const b = hud({ bossCover: () => ({ tip: false, top: 80 }) });
    b.h.loot.level(13);
    b.h.updateLoot(1);
    expect(b.drawLevel.mock.calls[0]!.slice(2)).toEqual([660, 204, 40, 2]);
  });
});
