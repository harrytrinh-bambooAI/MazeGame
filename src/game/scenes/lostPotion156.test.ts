// K-260101-156: nút bình của khách không trừ bình khi chủ phòng chưa nghe được (mất sóng / đổi chủ).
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

const press = async (reachable: boolean) => {
  const toast = vi.fn();
  const cmd = vi.fn(async () => ({ effect: { type: 'heal', amount: 0.35 }, left: 4 }));
  const potion = vi.fn();
  const m = Object.create(MazeScene.prototype) as object;
  const set = (k: string, value: unknown) => Object.defineProperty(m, k, { value, writable: true, configurable: true });
  set('world', { hero: { hp: 10, maxHp: 100, mana: 10, maxMana: 100, state: 'idle' }, time: 0 });
  set('clientLink', { hostReachable: () => reachable, potion });
  set('isPractice', false);
  set('paused', false);
  set('drinking', false);
  set('potionReadyAt', 0);
  set('potionReadyPlay', 0);
  set('playMs', 0);
  set('sfx', { heal() {} });
  set('app', { toast, cmd, content: { combat: { liveRules: { potionCdMs: 1000 } } }, store: { get: () => ({ charId: 'c' }) } });
  const scene = m as { drinkPotion(kind?: string): Promise<void>; potionCdFrac(): number; world: { time: number }; playMs: number };
  await scene.drinkPotion();
  return { toast, cmd, potion, scene };
};

describe('K-260101-156 nút bình của khách', () => {
  it('chủ phòng nghe được: trừ bình và gửi', async () => {
    const r = await press(true);
    expect(r.cmd).toHaveBeenCalledTimes(1);
    expect(r.potion).toHaveBeenCalledTimes(1);
  });
  it('chủ phòng chưa nghe được: không trừ, không gửi, có báo', async () => {
    const r = await press(false);
    expect(r.cmd).not.toHaveBeenCalled();
    expect(r.potion).not.toHaveBeenCalled();
    expect(r.toast).toHaveBeenCalled();
  });
});

describe('K-260101-367 khách chơi chung có lượt chờ bình như chủ phòng', () => {
  it('uống xong thì cả máu lẫn năng lượng phải chờ, vòng hồi hiện; hết giờ uống lại được', async () => {
    const r = await press(true);
    expect(r.scene.potionCdFrac()).toBe(1);
    await r.scene.drinkPotion();
    await r.scene.drinkPotion('mana_potion');
    expect(r.cmd).toHaveBeenCalledTimes(1);
    expect(r.potion).toHaveBeenCalledTimes(1);
    r.scene.world.time = 1000;
    r.scene.playMs = 1000;
    expect(r.scene.potionCdFrac()).toBe(0);
    await r.scene.drinkPotion('mana_potion');
    expect(r.cmd).toHaveBeenCalledTimes(2);
  });
  it('chủ phòng mất sóng: không đặt lượt chờ, bình còn nguyên', async () => {
    const r = await press(false);
    expect(r.scene.potionCdFrac()).toBe(0);
    expect(r.cmd).not.toHaveBeenCalled();
  });
});
