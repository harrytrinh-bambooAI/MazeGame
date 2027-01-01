// K-251231-937, AC-099-2-8: chơi một mình, mở bản đồ lớn (`setMapPause`) 10 s thì thời hạn vật thú không trôi; đóng lại thì chạy tiếp.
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

import { getContent, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { parseAsciiLevel } from '@/sim/level';
import { getSkill } from '@/sim/skills';
import { NO_INPUT } from '@/sim/types';
import { STEP_MS, World } from '@/sim/world';
import { MazeScene } from './MazeScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const content = getContent();

describe('tạm dừng không làm trôi thời hạn vật thú (AC-099-2-8)', () => {
  it('10 s bản đồ lớn mở: còn đủ hạn, sim không bước; đóng lại thì bước tiếp', () => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, ['#####', '#.P.#', '#####']), content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 5) });
    getSkill('beast_call').release(w, { id: 'x', key: 'K', behavior: 'beast_call', castMs: 0, params: { summon: 'bear', durationMs: 5000, radius: 100, aheadTiles: 0 } } as unknown as SkillDef, w.hero);
    const beast = w.beasts[0]!;
    const step = w.step.bind(w);
    // Dừng khung ngay sau bước sim đầu: phần vẽ phía sau không thuộc bài này.
    w.step = (i: any) => {
      step(i);
      throw new Error('đã bước sim');
    };
    const m: any = Object.assign(Object.create(MazeScene.prototype), {
      world: w, lastNowMs: 0, playMs: 0, acc: 0, timeScale: 1, paused: false, mapPaused: false, finished: false,
      perf: { record() {} }, engineFx: { update() {} }, events: { emit() {} }, input2: { clear() {}, consume: () => NO_INPUT },
      app: { logs: { log: { event() {} } }, coach: { signal() {} } },
    });
    const frame = () => m.update(0, STEP_MS + 0.01);
    const left = beast.until - w.time;
    m.setMapPause(true);
    for (let i = 0; i < 600; i++) frame();
    expect(beast.until - w.time).toBe(left);
    m.setMapPause(false);
    expect(frame).toThrow('đã bước sim');
    expect(beast.until - w.time).toBeLessThan(left);
    expect(w.beasts).toHaveLength(1);
  });
});
