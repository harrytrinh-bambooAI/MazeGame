// K-260101-411 · AC-VP-6-1..6-4 (PD-1196, PD-1197): món còn tác dụng và ở Làng thì không trừ (đường nút / phím / tay cầm / Balo đều qua App.useInMaze).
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
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { ClientLink } from '@/party/link';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { MazeScene } from './MazeScene';

const content = getContent();
const ITEMS = ['wind_boots', 'bubble_shield', 'lantern'] as const;

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
function rig(levelId = 'gen:forest:abc12345', client: unknown = null) {
  const world = new World(resolveLevel(content, levelId, 10).level, content, { seed: 'x', heroStats: referenceHeroStats(content, 'guardian', 10) });
  const spent: string[] = [];
  const toast = vi.fn();
  let scene: any;
  const app: any = Object.assign(Object.create(App.prototype), {
    content,
    toast,
    logs: { log: { event() {} } },
    useProbe: (t: string) => scene.probeUse(t),
    bus: { emit: (_: string, u: unknown) => scene.applyConsumable(u) },
    cmd: async (_: string, p: { consumableId: string }) => {
      await Promise.resolve();
      spent.push(p.consumableId);
      return { effect: content.consumables.get(p.consumableId)!.effect, left: 9 };
    },
  });
  Object.defineProperty(app, 'character', { value: { classId: 'guardian' } });
  scene = Object.create(MazeScene.prototype);
  const own = { app, world, data_: { levelId }, clientLink: client, fx: { burst() {}, number() {} } };
  for (const [k, value] of Object.entries(own)) Object.defineProperty(scene, k, { value, writable: true });
  return { world, spent, toast, use: (id: string) => app.useInMaze(id) as Promise<boolean>, scene };
}

describe('AC-VP-6-1 / 6-3: còn tác dụng thì không trừ, không làm mới', () => {
  it.each(ITEMS)('%s: bấm lại cách 0, 50, 600, 3000 ms chỉ trừ 1, hạn không đổi', async (id) => {
    const t = rig();
    const h = t.world.hero;
    const until = () => (id === 'wind_boots' ? h.boots!.until : id === 'bubble_shield' ? h.itemShieldUntil : h.visionBonusUntil);
    expect(await Promise.all([t.use(id), t.use(id)])).toEqual([true, false]);
    const first = until();
    for (const ms of [50, 600, 3000]) {
      t.world.time += ms;
      expect(await t.use(id)).toBe(false);
    }
    expect([t.spent, until()]).toEqual([[id], first]);
  });

  it('AC-VP-6-2: hết hạn thì dùng được; khiên đã vỡ thì dùng được ngay', async () => {
    for (const id of ITEMS) {
      const t = rig();
      await t.use(id);
      t.world.time += 61_000;
      expect(await t.use(id), id).toBe(true);
    }
    const t = rig();
    await t.use('bubble_shield');
    t.world.hero.gearShield = 0;
    expect(await t.use('bubble_shield')).toBe(true);
    // Khiên bộ đồ mọc lại (ngắn hơn) sau khi khiên món đã vỡ: không tính là khiên của món.
    t.world.hero.gearShield = 5;
    t.world.hero.gearShieldUntil = t.world.time + 1000;
    expect(await t.use('bubble_shield')).toBe(true);
    expect(t.spent).toHaveLength(3);
  });

  it('TC-103V-6-3-1: đèn còn sáng bấm lại không trừ; đã tắt thì trừ 1 và sáng lại', async () => {
    const t = rig();
    const h = t.world.hero;
    await t.use('lantern');
    const first = h.visionBonusUntil;
    t.world.time = first - 1;
    expect(await t.use('lantern')).toBe(false);
    expect([t.spent.length, h.visionBonusUntil]).toEqual([1, first]);
    t.world.time = first + 1;
    expect(await t.use('lantern')).toBe(true);
    expect(t.spent).toEqual(['lantern', 'lantern']);
    expect(h.visionBonusUntil).toBeGreaterThan(t.world.time);
  });

  it('AC-VP-6-4: ở Làng không trừ, không hiệu ứng, có lời nhắc', async () => {
    const t = rig('village');
    for (const id of ITEMS) expect(await t.use(id), id).toBe(false);
    const h = t.world.hero;
    expect([t.spent, h.boots ?? null, h.itemShieldUntil, h.visionBonusUntil]).toEqual([[], null, 0, 0]);
    expect(t.toast).toHaveBeenCalledTimes(3);
  });

  it('khách: nhìn theo ảnh của chủ phòng — còn tác dụng thì không xin, không trừ', async () => {
    const live = { useBoots: vi.fn(async () => true), useShield: vi.fn(async () => true), itemLive: () => true, hostReachable: () => true };
    const t = rig(undefined, live);
    t.world.hero.boots = { amt: 0.15, until: 0, cap: 999 };
    expect([await t.use('wind_boots'), await t.use('bubble_shield')]).toEqual([false, false]);
    expect([live.useBoots.mock.calls.length, live.useShield.mock.calls.length, t.spent.length]).toEqual([0, 0, 0]);
  });

  it('ClientLink.itemLive: hạn còn theo ảnh mới nhất; khiên vỡ hoặc chỉ là khiên bộ đồ thì không', () => {
    const live = (h: Record<string, unknown> | undefined, m: 2 | 3) => ClientLink.prototype.itemLive.call({ newest: h && { t: 1000, h: [null, h] }, info: { mySeat: 1 } } as any, m);
    expect([live({ wb: [2000, 15, 1] }, 2), live({ wb: [1000, 15, 1] }, 2), live(undefined, 2)]).toEqual([true, false, false]);
    expect([live({ isu: 2000, gs: 10, gu: 2000 }, 3), live({ isu: 2000, gs: 0, gu: 2000 }, 3), live({ isu: 2000, gs: 10, gu: 1500 }, 3), live({ gs: 10, gu: 2000 }, 3)]).toEqual([true, false, false, false]);
  });
});
