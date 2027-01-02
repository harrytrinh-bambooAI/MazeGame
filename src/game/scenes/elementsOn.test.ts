// AC-103E-1-1 (thẻ E2): cờ `he` bật → World của ván dựng với `elements: true`; công tắc `HE_LIVE` còn tắt, `?he` để thử.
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

import { HE_LIVE, HX_LIVE, heFlag, hxFlag } from '@/app/App';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from '@/sim/resolveLevel';
import type { World } from '@/sim/world';
import { MazeScene } from './MazeScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const content = getContent();
const char = { classId: 'mage', flags: {}, level: 10, petId: null, equipment: {}, skills: {}, talents: {} };

function build(levelId: string, he: boolean, party?: unknown, hx?: boolean): World {
  const level = resolveLevel(content, levelId, 10, undefined, 1).level;
  const m: any = Object.assign(Object.create(MazeScene.prototype), {
    app: { he, hx, content, service: { view: () => ({ character: char, items: new Map() }) } },
    data_: { charId: 'c', levelId },
    runId: 'seed',
    party,
    unsubs: [],
  });
  return m.makeWorld(level, char);
}

describe('công tắc hệ', () => {
  it('phản ứng: `HX_LIVE` còn tắt; `?hx` bật thì ván một mình có `reactions`', () => {
    expect(HX_LIVE).toBe(false);
    expect([hxFlag(''), hxFlag('?hx'), hxFlag('?hx=0')]).toEqual([false, true, false]);
    const id = 'gen:forest:abc12345';
    expect([build(id, true, undefined, true).reactions, build(id, true).reactions]).toEqual([true, false]);
  });

  it('`HE_LIVE` còn tắt; `?he` bật, `?he=0` tắt', () => {
    expect(HE_LIVE).toBe(false);
    expect([heFlag(''), heFlag('?he'), heFlag('?he=1'), heFlag('?he=0')]).toEqual([false, true, true, false]);
  });

  // TC-103E-1-1-1 (ca đổi theo CA-103-DOI-104): mặc định TẮT ở mọi nơi. «Đổi chủ vẫn tắt» ở `src/party/elementsParty.test.ts`.
  it.each(['', '?he=0'])('TC-103E-1-1-1: địa chỉ «%s» → một mình (mê cung, hợp đồng) và phòng 2 bé đều tắt hệ', (search) => {
    const he = heFlag(search);
    for (const id of ['gen:forest:abc12345', 'gen:forest:abc12345|q=']) expect(build(id, he).elements).toBe(false);
    for (const isHost of [true, false]) {
      const p = party(isHost, false);
      p.session.he = he;
      expect(build('gen:forest:abc12345', he, p).elements).toBe(false);
    }
  });

  for (const [name, id] of [
    ['mê cung', 'gen:forest:abc12345'],
    ['hợp đồng', 'gen:forest:abc12345|q='],
    ['Giữ Cổng', 'hold:gate:forest:abc12345'],
    ['Giữ Đèn', 'hold:lamp:forest:abc12345'],
  ] as const)
    it(`một mình, ${name}: theo cờ của máy`, () => {
      expect(build(id, true).elements).toBe(true);
      expect(build(id, false).elements).toBe(false);
    });

  const party = (isHost: boolean, peerHas: boolean) => {
    const seat = { stats: referenceHeroStats(content, 'mage', 10), weapon: 'wand' as const, shield: false, pet: null };
    const room = { me: 0, members: [{ seat: 0 }, { seat: 1, f: peerHas ? ['he'] : [] }] };
    return {
      isHost,
      sums: [],
      info: { start: { seed: 's', seats: [seat, seat] }, party: [0, 1] },
      session: { room, he: true, coop: false, party6: false },
      host: isHost ? { attach: () => {} } : null,
      client: isHost ? null : { attach: () => {} },
      onEnd: () => () => {},
      onRole: () => () => {},
      onStory: () => () => {},
      onReward: () => () => {},
    };
  };
  it('ván chung: chủ phòng bật khi mọi bé có cờ; khách không tự suy', () => {
    const id = 'gen:forest:abc12345';
    expect(build(id, true, party(true, true)).elements).toBe(true);
    expect(build(id, true, party(true, false)).elements).toBe(false);
    expect(build(id, true, party(false, true)).elements).toBe(false);
  });
});
