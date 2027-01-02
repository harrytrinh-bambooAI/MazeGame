// K-260101-380 (K-373 S1, S2): khung nhìn lúc vào Làng và hình cổng theo vùng đã mở.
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

import { MazeScene } from '../scenes/MazeScene';
import { LevelView } from './LevelView';
import { villageCamY } from './villageArt';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const at = (tx: number, ty: number) => ({ x: tx * 64 + 32, y: ty * 64 + 32 });
const scene = (pos: { x: number; y: number }) => {
  const off = { x: 0, y: 30 };
  const m: any = Object.assign(Object.create(MazeScene.prototype), { world: { hero: { pos } }, cameras: { main: { followOffset: off } } });
  m.camY = villageCamY(pos.y);
  off.y = m.camY;
  m.camHome = false;
  return { m, off, pos };
};

describe('S1 · khung nhìn lúc vào Làng', () => {
  it('ô sinh ra (13,11) lệch 96; chơi chung max(30, y − 640)', () => {
    expect(villageCamY(at(13, 11).y)).toBe(96);
    expect(villageCamY(at(13, 12).y)).toBe(160);
    expect(villageCamY(at(13, 10).y)).toBe(32);
    expect(villageCamY(at(13, 9).y)).toBe(30);
  });
  it('quanh bệ giữ nguyên; rời tâm bệ quá 320 thì về 30 êm và giữ 30', () => {
    const s = scene(at(13, 11));
    s.pos.x = 864 + 320;
    s.m.followVillage(16, false);
    expect(s.off.y).toBe(96);
    s.pos.x = 864 + 321;
    s.m.followVillage(16, false);
    expect(s.off.y).toBeLessThan(96);
    expect(s.off.y).toBeGreaterThan(80); // không nhảy một phát
    for (let i = 0; i < 200; i++) s.m.followVillage(16, false);
    expect(s.off.y).toBe(30);
    s.pos.x = 864;
    s.m.followVillage(16, false);
    expect(s.off.y).toBe(30);
  });
  it('rời theo y cũng về; giảm chuyển động đổi thẳng', () => {
    const s = scene(at(13, 11));
    s.pos.y = 544 - 321;
    s.m.followVillage(16, true);
    expect(s.off.y).toBe(30);
  });
});

describe('S2 · cổng đã mở vẽ hình mở', () => {
  const tints: Record<string, number> = {};
  const frames = (unlocked: string[]) => {
    for (const k of Object.keys(tints)) delete tints[k];
    const got: Record<string, string> = {};
    const v: any = Object.create(LevelView.prototype);
    v.gates = new Map(['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'].map((r) => [r, { r, setTint: (c: number) => void (tints[r] = c) }]));
    v.setFrame = (img: { r: string }, f: string) => void (got[img.r] = f);
    v.setGates(unlocked);
    return Object.values(got);
  };
  it('bé mới chỉ Rừng mở; mở thêm vùng nào cổng đó mở; đủ 5 thì 5 cổng sáng', () => {
    expect(frames([])).toEqual(['exit_open', 'exit_closed', 'exit_closed', 'exit_closed', 'exit_closed']);
    expect(frames(['mist_swamp'])[2]).toBe('exit_open');
    expect(frames(['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'])).toEqual(Array(5).fill('exit_open'));
  });
  it('K-468: cổng Đầm, Thành Cổ chỉ sáng màu hơn khi mở; cổng khoá và vùng khác giữ màu vùng', () => {
    frames(['crystal_mine', 'sun_moon_castle']);
    expect(tints).toEqual({});
    frames(['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']);
    expect(tints).toEqual({ mist_swamp: 0xffa9d3, gear_citadel: 0xdead83 });
  });
});
