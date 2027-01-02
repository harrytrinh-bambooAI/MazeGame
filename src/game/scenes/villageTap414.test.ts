// K-260101-414 (soát K-407, T-7 và T-8): chạm ở Làng chỉ mở một thứ; khung nhìn thấy bé ngay từ khung hình đầu.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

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
import { friendPick, infoCard } from '@/app/infoCardApi';
import { villageLevel } from '@/sim/village';
import { cameraZoomFactor, VIEW_H } from '../viewport';
import { CAM_Y, leftPlaza, PLAZA, villageCamY } from '../view/villageArt';
import { MazeScene } from './MazeScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh giả */
const content = getContent();

describe('T-8 · khung nhìn lúc vào Làng', () => {
  const lv: any = villageLevel(content);
  const half = VIEW_H / cameraZoomFactor(375, false, content.juice.zoom as never) / 2;
  const start = (x: number, y: number, village = true) => {
    const m: any = Object.assign(Object.create(MazeScene.prototype), { data_: { levelId: village ? 'village' : 'forest_01' }, world: { hero: { pos: { x, y } }, level: { id: village ? 'village' : 'forest_01' } } });
    Object.defineProperty(m, 'isVillage', { value: village });
    m.startCam();
    return m;
  };
  it('mọi ô đi được: bé nằm trong khung ngay khi dựng', () => {
    const out: string[] = [];
    for (let ty = 1; ty < lv.grid.h - 1; ty++)
      for (let tx = 1; tx < lv.grid.w - 1; tx++)
        if (!lv.grid.isWall(tx, ty) && start(tx * 64 + 32, ty * 64 + 32).camY + 32 > half) out.push(`(${tx},${ty})`);
    expect(out).toEqual([]);
  });
  it('vào ở chỗ xa bệ: khung về thường luôn; ở gần bệ vẫn lệch như luật cũ', () => {
    const far = start(13 * 64 + 32, 17 * 64 + 32);
    expect([far.camY, far.camHome]).toEqual([CAM_Y, true]);
    const y = PLAZA.y + 3 * 64;
    expect(leftPlaza(PLAZA.x, y)).toBe(false);
    const near = start(PLAZA.x, y);
    expect([near.camY, near.camHome]).toEqual([villageCamY(y), false]);
    expect(start(13 * 64 + 32, 17 * 64 + 32, false).camY).toBe(CAM_Y);
  });
});

describe('T-7 · chạm vào bạn đứng trên bệ', () => {
  const L: Record<string, ((e: any) => void)[]> = {};
  beforeAll(() => {
    vi.stubGlobal('addEventListener', (k: string, f: any) => (L[k] ??= []).push(f));
    vi.stubGlobal('removeEventListener', (k: string, f: any) => (L[k] = (L[k] ?? []).filter((x) => x !== f)));
  });
  afterAll(() => vi.unstubAllGlobals());

  /** Cảnh Làng chung: bạn ghế 1 đứng giữa bệ; toạ độ trang = toạ độ thế giới. */
  function tap(at: { x: number; y: number }, { mates = 1, party6 = false, ms = 100, button = 0 } = {}) {
    for (const k of Object.keys(L)) delete L[k];
    const canvas = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 2000 }) };
    const opened: string[] = [];
    vi.spyOn(infoCard, 'open').mockImplementation(() => void opened.push('bạn'));
    vi.spyOn(friendPick, 'open').mockImplementation(() => void opened.push('danh sách bạn'));
    const box = { left: PLAZA.x - 24, right: PLAZA.x + 24, top: PLAZA.y - 40, bottom: PLAZA.y + 8, centerX: PLAZA.x, centerY: PLAZA.y - 16 };
    const seats = [...Array(mates + 1).keys()];
    const s: any = Object.assign(Object.create(MazeScene.prototype), {
      game: { canvas },
      finished: false,
      cameras: { main: { width: 2000, zoom: 1, worldView: { x: 0, y: 0 } } },
      party: { info: { party: seats, profiles: [] }, session: { party6 } },
      world: { viewSeat: 0, heroes: seats.map((seat) => ({ seat })) },
      heroViews: seats.map(() => ({ sprite: { getBounds: () => box } })),
      events: { once: () => {} },
      scene: { get: () => undefined },
      app: { store: { get: () => ({ screen: 'playing' }) } },
    });
    s.openPlaza = () => opened.push('Hành trình');
    s.watchMateTaps();
    s.watchPlazaTaps();
    const ev = (timeStamp: number) => ({ target: canvas, pointerId: 1, clientX: at.x, clientY: at.y, timeStamp, button });
    const down = ev(0), up = ev(ms);
    for (const f of L['pointerdown'] ?? []) f(down);
    for (const f of L['pointerup'] ?? []) f(up);
    return opened;
  }

  it('trúng bạn trên bệ: chỉ mở thẻ bạn', () => expect(tap({ x: PLAZA.x, y: PLAZA.y })).toEqual(['bạn']));
  it('tổ 6, nhiều bạn chồng trên bệ: chỉ mở danh sách bạn', () => expect(tap({ x: PLAZA.x, y: PLAZA.y }, { mates: 2, party6: true })).toEqual(['danh sách bạn']));
  it('chạm chỗ trống trên bệ: vẫn mở Hành trình', () => expect(tap({ x: PLAZA.x + 80, y: PLAZA.y + 80 })).toEqual(['Hành trình']));
  it.each([1, 2])('chuột giữa / chuột phải (nút %i) không mở gì, trúng bạn hay trúng bệ (TC-103L-2-2-3)', (button) => {
    expect(tap({ x: PLAZA.x, y: PLAZA.y }, { button })).toEqual([]);
    expect(tap({ x: PLAZA.x + 80, y: PLAZA.y + 80 }, { button })).toEqual([]);
  });
  it('một mình trong phòng (không có bạn): vẫn mở Hành trình', () => expect(tap({ x: PLAZA.x, y: PLAZA.y }, { mates: 0 })).toEqual(['Hành trình']));
});
