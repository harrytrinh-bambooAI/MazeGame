// #63 · AC-103G-63-1/3/5: cảnh ván bỏ số «+N vàng» nổi; lên cấp có vòng + cột sáng, giảm chuyển động thì không bắn hạt.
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

import { MazeScene } from './MazeScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const chain = (): any => {
  const o: any = new Proxy({}, { get: (_t, k) => (k === 'then' ? undefined : vi.fn(() => o)) });
  return o;
};
const levelUp = (reduceMotion: boolean) => {
  const burst = vi.fn();
  const graphics = vi.fn(chain);
  const m: any = Object.assign(Object.create(MazeScene.prototype), {
    app: { character: { classId: 'x', level: 2, flags: [], id: 'c' }, content: {}, store: { get: () => ({ settings: { reduceMotion } }) }, service: { view: () => ({ items: new Map() }) } },
    world: { hero: { pos: { x: 1, y: 2 }, applyKit() {} } },
    fx: { burst }, sfx: { levelUp: vi.fn() }, cameras: { main: { width: 932, worldView: { width: 466 } } }, game: { canvas: { getBoundingClientRect: () => ({ width: 932 }) } },
    add: { graphics }, heroSkills: () => [], classKitOn: () => false, shareSeat() {},
  });
  return { m, burst, graphics };
};
vi.mock('@/domain/items/equipment', async (orig) => ({ ...(await orig<object>()), characterStats: () => ({ hp: 1, mana: 1, atk: 1, def: 1, speed: 1 }) }));

describe('lên cấp', () => {
  it('bắn hạt + vòng sáng + cột sáng', () => {
    const { m, burst, graphics } = levelUp(false);
    m.onLevelUp();
    m.levelLight();
    expect(burst).toHaveBeenCalled();
    expect(graphics).toHaveBeenCalledTimes(2);
    m.levelLight();
    expect(graphics).toHaveBeenCalledTimes(2); // dùng lại
  });
  it('giảm chuyển động: không bắn hạt', () => {
    const { m, burst } = levelUp(true);
    m.onLevelUp();
    expect(burst).not.toHaveBeenCalled();
  });
});

describe('số vàng nổi', () => {
  it('quái, rương, boss không còn «+N vàng» trên sân; «+N EXP» giữ', () => {
    const src = readFileSync('src/game/scenes/MazeScene.ts', 'utf8');
    expect(src).not.toMatch(/\+\$\{r\.gold\} vàng/);
    expect(src.match(/\+\$\{r\.exp\} EXP/g)?.length).toBe(3);
  });
});
