// K-260101-418 (K-416 V-1) · hai món KHÁC nhau bấm gần như cùng lúc đều được; một món bấm dồn vẫn chỉ trừ 1. Lệnh trừ có độ trễ ghi.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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
import { potionCooldowns } from '@/domain/potionCd';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { ClientLink } from '@/party/link';
import { LocalGameService } from '@/services/local/LocalGameService';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { MemoryStorage } from '@/storage/memoryStorage';
import { MazeScene } from '@/game/scenes/MazeScene';

const content = getContent();
const ITEMS = ['hp_potion', 'mana_potion', 'wind_boots', 'bubble_shield', 'lantern'];
const kv = new Map<string, string>();

/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
async function rig(delay: number, client: unknown = null) {
  const sv = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await sv.init();
  const ch = await sv.createCharacter({ name: 'Bo', classId: 'guardian', gender: 'male' }, { starterKit: true });
  await sv.openCharacter(ch.id);
  await sv.dispatch({ type: 'dev.grant', charId: ch.id, requestId: 'g', stacks: Object.fromEntries(ITEMS.map((k) => [`use:${k}`, 9])) } as any);
  const app = new App(sv, content, 'memory', false) as any;
  app.store.set({ charId: ch.id, screen: 'playing' });
  app.toast = () => {};
  const cmd = app.cmd.bind(app);
  app.cmd = async (...a: unknown[]): Promise<unknown> => {
    await new Promise((ok) => setTimeout(ok, delay));
    return cmd(...a);
  };
  const world = new World(resolveLevel(content, 'gen:forest:abc12345', 10).level, content, { seed: 'x', heroStats: referenceHeroStats(content, 'guardian', 10) });
  world.hero.hp = 1;
  world.hero.mana = 0;
  const s = Object.create(MazeScene.prototype) as any;
  const own = { app, world, data_: { levelId: 'gen:forest:abc12345' }, clientLink: client, hostLink: null, isPractice: false, paused: false, playMs: 0, potionCd: potionCooldowns(() => 25_000), sfx: { heal() {} }, fx: { number() {}, burst() {} } };
  for (const [k, value] of Object.entries(own)) Object.defineProperty(s, k, { value, writable: true, configurable: true });
  app.useProbe = (t: string) => s.probeUse(t);
  app.bus.on('consumableUsed', (u: unknown) => s.applyConsumable(u));
  const qty = (k: string) => sv.view(ch.id)!.stacks.get(`use:${k}`)?.qty ?? 0;
  const base = new Map(ITEMS.map((k) => [k, qty(k)]));
  return { s, app, id: ch.id, spent: () => Object.fromEntries(ITEMS.map((k) => [k, base.get(k)! - qty(k)]).filter(([, n]) => n)) };
}

beforeEach(() => {
  kv.clear();
  (globalThis as any).localStorage = { getItem: (k: string) => kv.get(k) ?? null, setItem: (k: string, v: string) => void kv.set(k, v), removeItem: (k: string) => void kv.delete(k) };
  vi.useFakeTimers();
});
afterEach(() => void vi.useRealTimers());

describe.each([
  ['một mình / chủ phòng', (): unknown => null],
  ['khách', () => ({ hostReachable: () => true, potion: vi.fn(), itemLive: () => false })],
] as const)('K-418 hai bình · %s', (_role, client) => {
  it.each([8, 30, 80])('lệnh trừ mất %i ms: máu và năng lượng cách 0..50 ms đều được, kho trừ đúng cả hai', async (delay) => {
    for (const gap of [0, 16, 50]) {
      const t = await rig(delay, client());
      t.s.useSlot(0);
      await vi.advanceTimersByTimeAsync(gap);
      t.s.useSlot(1);
      await vi.advanceTimersByTimeAsync(500);
      expect(t.spent(), `cách ${gap} ms`).toEqual({ hp_potion: 1, mana_potion: 1 });
    }
  });

  it.each([8, 30, 80])('lệnh trừ mất %i ms: một bình bấm dồn vẫn chỉ trừ 1', async (delay) => {
    const t = await rig(delay, client());
    for (let i = 0; i < 5; i++) {
      t.s.useSlot(0);
      await vi.advanceTimersByTimeAsync(4);
    }
    await vi.advanceTimersByTimeAsync(500);
    expect(t.spent()).toEqual({ hp_potion: 1 });
  });
});

describe('K-418 món khác nhau cùng lúc', () => {
  it.each([8, 30, 80])('lệnh trừ mất %i ms: giày + khiên + đèn + bình đều được; bấm dồn mỗi món chỉ 1', async (delay) => {
    const t = await rig(delay);
    setSlot(t.id, 0, 'wind_boots');
    setSlot(t.id, 1, 'bubble_shield');
    t.s.useSlot(0);
    t.s.useSlot(1);
    void t.app.useInMaze('lantern'); // Balo
    void t.app.useInMaze('wind_boots');
    setSlot(t.id, 0, 'hp_potion');
    t.s.useSlot(0);
    t.s.useSlot(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(t.spent()).toEqual({ hp_potion: 1, wind_boots: 1, bubble_shield: 1, lantern: 1 });
  });

  it('khách: xin giày rồi khiên ngay, chủ phòng trả lời trong một ảnh → cả hai được; xin lại món đang chờ thì không gửi thêm', async () => {
    const send = vi.fn();
    const self: any = Object.assign(Object.create(ClientLink.prototype), {
      newest: { t: 1000, h: [{ wb: [0, 0, 0], gu: 0, bf: [0, 0, 0, 0, 0, 0] }] },
      info: { mySeat: 0, party: [0] },
      session: { sendApp: send },
      world: { content },
      itemWait: new Map(),
      hostSeatIndex: () => 0,
    });
    const boots = self.useBoots();
    const shield = self.useShield();
    expect(await self.useBoots()).toBeNull();
    expect(send.mock.calls.map((c) => c[0].m)).toEqual([2, 3]);
    self.newest = { t: 1100, h: [{ wb: [21_000, 15, 999], gu: 16_100, bf: [0, 0, 0, 0, 0, 0] }] };
    self.ackItems();
    expect(await Promise.all([boots, shield])).toEqual([true, true]);
  });
});
