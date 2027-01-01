// K-260101-27 mục 2: quái bị trói luôn hiện dây quấn, kể cả khi bé khác tung chiêu chen vào trước lúc chiêu trói nổ.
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

import { getContent } from '@/content';
import { MazeScene } from '@/game/scenes/MazeScene';

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const content = getContent();
const noop: any = new Proxy(() => noop, { get: (_t, k) => (k === 'then' ? undefined : noop) });

function scene() {
  const wrapped: number[] = [];
  const stars: number[] = [];
  const hero = { pos: { x: 0, y: 0 }, facing: { x: 1, y: 0 }, weapon: 'wand', state: 'idle', ranged: true, skills: { L: content.talents.trees.flatMap((t) => t.branches.flatMap((b) => b.nodes)).find((n) => n.skill?.id === 'tal_beastmaster_he1_f1')!.skill } };
  const enemies = [{ uid: 7, radius: 20, pos: { x: 500, y: 500 } }];
  const world = { time: 1000, viewSeat: 0, heroes: [hero, { ...hero, skills: {} }], hero, beasts: [], enemies };
  const fx = new Proxy({ stunStar: () => stars.push(1), prog: noop } as Record<string, unknown>, { get: (t, k) => (k in t ? t[k as string] : noop) });
  const s: any = Object.assign(Object.create(MazeScene.prototype), {
    app: { content, coach: noop, store: { get: () => ({ settings: {} }) }, character: null },
    world, fx, sfx: noop, feel: noop, lastCastId: '', beastStuns: new Map(), events: noop,
    beasts: { root: (e: { uid: number }) => (wrapped.push(e.uid), true) },
  });
  const cast = (seat: number, skillId: string, behavior: string) => s.onSimEvent({ type: 'skillCast', key: 'L', seat, skillId, behavior });
  const stun = (ms: number) => s.onSimEvent({ type: 'enemyStunned', uid: 7, x: 500, y: 500, ms });
  return { world, wrapped, stars, cast, stun };
}

describe('dây quấn quái bị trói khi bé khác tung chiêu xen giữa', () => {
  const ROOT = 'tal_beastmaster_he1_f1';
  const OTHER = content.classKit.skills.find((k) => k.classId === 'mage')!;

  it('Dây Siết: bé khác tung chiêu trước khi dây nổ → vẫn là dây, không phải sao', () => {
    const t = scene();
    t.cast(0, ROOT, 'slow_zone');
    t.world.time += 100;
    t.cast(1, OTHER.id, OTHER.behavior);
    t.world.time += 200;
    t.stun(3000);
    expect([t.wrapped, t.stars]).toEqual([[7], []]);
  });

  it('choáng của bé khác (thời lượng khác) vẫn ra sao', () => {
    const t = scene();
    t.cast(0, ROOT, 'slow_zone');
    t.cast(1, OTHER.id, OTHER.behavior);
    t.stun(700);
    expect([t.wrapped, t.stars]).toEqual([[], [1]]);
  });

  it('hết lượt trói thì choáng cùng thời lượng của bé khác ra sao', () => {
    const t = scene();
    t.cast(0, ROOT, 'slow_zone');
    t.cast(1, OTHER.id, OTHER.behavior);
    t.world.time += 5000;
    t.stun(3000);
    expect([t.wrapped, t.stars]).toEqual([[], [1]]);
  });
});
