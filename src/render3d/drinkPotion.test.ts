// K-251231-796 (M5): bản 3D cũng không được mất 2 bình khi bấm hai lần lúc lệnh trừ đang chạy.
import { describe, expect, it, vi } from 'vitest';
import { Render3dRun } from './run';

vi.hoisted(() => {
  Object.assign(globalThis, { window: { addEventListener: () => {}, matchMedia: () => ({ matches: false, addEventListener: () => {} }), location: { search: '' } }, location: { search: '' }, document: { addEventListener: () => {}, createElement: () => ({ getContext: () => null, style: {} }), documentElement: { style: {} } } });
});

describe('3D · nút bình', () => {
  it('bấm hai lần khi đang trừ → trừ 1 bình; xong rồi bấm lại vẫn uống được', async () => {
    const cmd = vi.fn(async () => {
      await new Promise((ok) => setTimeout(ok, 20));
      return { effect: { type: 'heal_hp', amount: 0.35 }, left: 0 };
    });
    const hero = { hp: 1, maxHp: 1000, state: 'idle', pos: { x: 0, y: 0 } };
    const self = { world: { hero }, paused: false, app: { cmd }, hud: { toast: vi.fn() }, fx: { number: vi.fn(), burst: vi.fn() } };
    const drink = () => (Render3dRun.prototype as unknown as { drinkPotion(this: unknown): Promise<void> }).drinkPotion.call(self);
    await Promise.all([drink(), drink()]);
    expect(cmd).toHaveBeenCalledTimes(1);
    await drink();
    expect(cmd).toHaveBeenCalledTimes(2);
  });
});
