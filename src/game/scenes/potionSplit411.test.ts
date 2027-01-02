// K-260101-411: bình máu và bình năng lượng chờ riêng (một mình / chủ phòng / khách).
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

import { potionCooldowns } from '@/domain/potionCd';
import { MazeScene } from './MazeScene';

type Scene = { drinkPotion(kind?: string): Promise<void>; potionCdFrac(kind?: string): number; world: { time: number; hero: { hp: number; mana: number } }; playMs: number };

function make(client?: { reachable: boolean }) {
  const toast = vi.fn();
  const cmd = vi.fn(async (_t: string, p: { consumableId: string }) => ({ effect: { type: 'heal', amount: p.consumableId === 'hp_potion' ? 0.35 : 0.4 }, left: 4 }));
  const potion = vi.fn();
  const m = Object.create(MazeScene.prototype) as object;
  const app = { toast, cmd, logs: { log: { event() {} } }, content: { combat: { liveRules: { potionCdMs: 25_000 } } }, store: { get: () => ({ charId: 'c' }) } };
  const own = {
    world: { hero: { hp: 10, maxHp: 100, mana: 10, maxMana: 100, state: 'idle', pos: { x: 0, y: 0 } }, time: 0 },
    clientLink: client ? { hostReachable: () => client.reachable, potion } : null,
    isPractice: false,
    paused: false,
    drinking: false,
    playMs: 0,
    potionCd: potionCooldowns(() => 25_000),
    sfx: { heal() {} },
    fx: { number() {}, burst() {} },
    app,
  };
  for (const [k, value] of Object.entries(own)) Object.defineProperty(m, k, { value, writable: true, configurable: true });
  const s = m as Scene;
  const drank = () => cmd.mock.calls.map((c) => c[1].consumableId);
  const at = (ms: number) => ((s.world.time = ms), (s.playMs = ms));
  return { s, drank, toast, potion, at };
}

for (const [role, client] of [['một mình / chủ phòng', undefined], ['khách', { reachable: true }]] as const) {
  describe(`K-411 lượt chờ tách · ${role} · TC-103V-1-5-5`, () => {
    it('uống máu chỉ máu chờ 25 s, năng lượng uống được ngay và ngược lại', async () => {
      const t = make(client);
      await t.s.drinkPotion('hp_potion');
      expect([t.s.potionCdFrac('hp_potion'), t.s.potionCdFrac('mana_potion')]).toEqual([1, 0]);
      t.at(10_000);
      await t.s.drinkPotion('hp_potion');
      expect(t.toast.mock.calls.at(-1)![0]).toBe('Bình máu hồi chiêu 15 giây.');
      await t.s.drinkPotion('mana_potion');
      await t.s.drinkPotion('mana_potion');
      expect(t.toast.mock.calls.at(-1)![0]).toBe('Bình năng lượng hồi chiêu 25 giây.');
      expect(t.drank()).toEqual(['hp_potion', 'mana_potion']);
      t.at(25_000);
      await t.s.drinkPotion('hp_potion');
      await t.s.drinkPotion('mana_potion');
      expect(t.drank()).toEqual(['hp_potion', 'mana_potion', 'hp_potion']);
      // Khách gửi đúng gói như bản cũ: máu không cờ, năng lượng có cờ.
      if (client) expect(t.potion.mock.calls.map((c) => c[0])).toEqual([false, true, false]);
    });

    it('sang mê cung mới (giờ thế giới về 0) mỗi loại giữ phần còn lại của nó', async () => {
      const t = make(client);
      t.at(40_000);
      await t.s.drinkPotion('hp_potion');
      t.at(50_000);
      await t.s.drinkPotion('mana_potion');
      t.s.world.time = 0;
      expect([t.s.potionCdFrac('hp_potion'), t.s.potionCdFrac('mana_potion')]).toEqual([0.6, 1]);
    });
  });
}

describe('K-411 khách · TC-103V-1-5-5', () => {
  it('chủ phòng mất sóng: không đặt lượt chờ loại nào, không trừ bình', async () => {
    const t = make({ reachable: false });
    await t.s.drinkPotion('hp_potion');
    await t.s.drinkPotion('mana_potion');
    expect([t.s.potionCdFrac('hp_potion'), t.s.potionCdFrac('mana_potion'), t.drank().length]).toEqual([0, 0, 0]);
  });
});
