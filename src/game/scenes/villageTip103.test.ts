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

import { VoiceNudge } from '@/app/voiceNudge';
import voiceData from '@/content/data/voiceNudge.json';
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

// K-260101-475 · TC-103L-4-5-1 (4-5-2: tools/voiceVillageK475.test.ts).
const TIP = 'Đi theo lối sáng nhất tới cổng, hoặc chạm biểu tượng ở giữa nhé!';

describe('TC-103L-4-5-1 · đứng yên ở Làng, đồng hồ giả', () => {
  it.each([
    ['B0', 'forest'],
    ['B5, mục tiêu vùng đã mở', 'sun_moon_castle'],
  ])('%s: đọc ở 60 s rồi mỗi 90 s, đúng câu, tối đa 3 lần, không còn câu cũ', (_n, gate) => {
    const nudge = new VoiceNudge(voiceData as never);
    const said: [number, string][] = [];
    for (let t = 5; t <= 1200; t += 5) {
      const line = nudge.tick(5000, { on: true, snap: snap(gate) });
      if (line) said.push([t, line]);
    }
    expect(said.map(([t]) => t)).toEqual([60, 150, 240]);
    for (const [, line] of said) expect(line).toBe(`Lên đường thôi. ${TIP}`);
    expect(JSON.stringify(voiceData)).not.toContain('Đi lên phía trên tới cổng Rừng nhé!');
  });
});
