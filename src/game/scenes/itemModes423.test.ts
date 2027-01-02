// K-260101-423 · PD-1200, AC-VP-4-7 / 4-8: màn tính giờ có bóng ma không dùng giày gió; Phòng Đố Vui không dùng đèn, giày, khiên. Không trừ.
// Nút, phím H / U, tay cầm đều qua `input2.onItem` → `useSlot`; Balo qua `App.useInMaze`. Cả hai hỏi cùng cửa `probeUse`.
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

import { App } from '@/app/App';
import { setSlot } from '@/app/potionPick';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { MazeScene } from './MazeScene';

const disk = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v), removeItem: (k: string) => void disk.delete(k) });

const content = getContent();
const ITEMS = ['wind_boots', 'bubble_shield', 'lantern'] as const;
type Item = (typeof ITEMS)[number];
type Who = 'một mình' | 'chủ phòng' | 'khách';
const WAYS = ['Balo', 'nút / phím / tay cầm'] as const;

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
function rig(levelId: string, who: Who = 'một mình') {
  const world = new World(resolveLevel(content, levelId, 10).level, content, { seed: 'x', heroStats: referenceHeroStats(content, 'guardian', 10) });
  // Khách: chủ phòng «đồng ý» mọi lời xin, để thấy máy khách tự chặn trước khi gửi.
  const asked = { useBoots: vi.fn(async () => true), useShield: vi.fn(async () => true), itemLive: () => false, hostReachable: () => true };
  if (who === 'khách') world.hero.boots = { amt: 0.15, until: 0, cap: 999 };
  const spent: string[] = [];
  const toast = vi.fn();
  let scene: any;
  const app: any = Object.assign(Object.create(App.prototype), {
    content,
    toast,
    logs: { log: { event() {} } },
    store: { get: () => ({ charId: 'c1' }) },
    service: { view: () => ({ stacks: new Map(ITEMS.map((i) => [`use:${i}`, { qty: 9 }])) }) },
    useProbe: (t: string) => scene.probeUse(t),
    bus: { emit: (_: string, u: unknown) => scene.applyConsumable(u) },
    cmd: async (_: string, p: { consumableId: string }) => {
      spent.push(p.consumableId);
      return { effect: content.consumables.get(p.consumableId)!.effect, left: 9 };
    },
  });
  Object.defineProperty(app, 'character', { value: { classId: 'guardian' } });
  scene = Object.create(MazeScene.prototype);
  const own = { app, world, data_: { levelId }, clientLink: who === 'khách' ? asked : null, paused: false, fx: { burst() {}, number() {} } };
  for (const [k, value] of Object.entries(own)) Object.defineProperty(scene, k, { value, writable: true });
  const use = async (id: Item, way: (typeof WAYS)[number]) => {
    if (way === 'Balo') await app.useInMaze(id);
    else {
      setSlot('c1', 0, id);
      scene.useSlot(0);
      await new Promise((r) => setTimeout(r));
    }
  };
  const effect = (id: Item) => (id === 'wind_boots' ? (world.hero.boots?.until ?? 0) : id === 'bubble_shield' ? world.hero.itemShieldUntil : world.hero.visionBonusUntil);
  return { world, spent, toast, asked, use, effect };
}

const TIMED = [
  ['đường đua', 'race:forest:1'],
  ['phòng bẫy', 'race:forest:1|t=trap'],
  ['xe tốc hành', 'race:crystal_mine:1|t=cart'],
  ['mê cung nhanh', 'quick:forest:abc12345'],
] as const;

describe.each(TIMED)('AC-VP-4-7 · %s: giày gió không dùng', (_, level) => {
  it.each(WAYS)('%s: không trừ, tốc độ không đổi, có lời nhắc', async (way) => {
    const t = rig(level);
    await t.use('wind_boots', way);
    expect([t.spent, t.effect('wind_boots')]).toEqual([[], 0]);
    expect(t.toast).toHaveBeenCalledWith('👟 Chưa nhanh thêm được, để dành nhé.', 'info');
  });
  it('đèn và khiên vẫn dùng như cũ', async () => {
    const t = rig(level);
    for (const id of ['bubble_shield', 'lantern'] as const) await t.use(id, 'Balo');
    expect(t.spent).toEqual(['bubble_shield', 'lantern']);
  });
});

describe.each(['một mình', 'chủ phòng', 'khách'] as const)('AC-VP-4-8 · Phòng Đố Vui (%s)', (who) => {
  it.each(ITEMS.flatMap((id) => WAYS.map((way) => [id, way] as const)))('%s bằng %s: không dùng, không trừ, không xin chủ phòng', async (id, way) => {
    const t = rig('quiz:crystal_mine:abc12345', who);
    await t.use(id, way);
    expect([t.spent, t.effect(id), t.asked.useBoots.mock.calls.length, t.asked.useShield.mock.calls.length]).toEqual([[], 0, 0, 0]);
    expect(t.toast).toHaveBeenCalledTimes(1);
  });
});

describe('đối chứng: mê cung thường vẫn dùng được cả ba món', () => {
  it.each(ITEMS.flatMap((id) => WAYS.map((way) => [id, way] as const)))('%s bằng %s', async (id, way) => {
    const t = rig('gen:forest:abc12345');
    await t.use(id, way);
    expect(t.spent).toEqual([id]);
    expect(t.effect(id)).toBeGreaterThan(0);
  });
});
