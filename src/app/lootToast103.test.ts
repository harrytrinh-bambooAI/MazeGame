// #63 · AC-103G-63-2/3/4/6: trong ván bỏ toast nhặt đồ / tự mặc / lên cấp, phát `loot` cho HUD; toast khác giữ.
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';

/* eslint-disable @typescript-eslint/no-explicit-any -- App giả */
const result = (over: Record<string, unknown> = {}) => ({
  duplicate: false, exp: 5, gold: 40, autoSellGold: 25, expCapped: false, stacks: [],
  summary: { autoSold: 1, text: 'Đã nhặt 2 món · Giữ 1 · Tự bán 1 · +40 vàng' },
  items: [
    { templateId: 't1', slot: 'head', name: 'Mũ', level: 3, rarity: 'rare', autoSold: false },
    { templateId: 't2', slot: 'weapon', name: 'Kiếm', level: 2, rarity: 'common', autoSold: true },
  ],
  ...over,
});
const make = (screen = 'playing', value = result()) => {
  const toast = vi.fn();
  const emit = vi.fn();
  const app = Object.assign(Object.create(App.prototype), {
    toast, bus: { emit }, run: null,
    store: { get: () => ({ screen, charId: 'c', levelId: 'gen:forest:x' }) },
    service: { dispatch: async () => ({ ok: true, value }), view: () => null },
    content: { itemTemplates: new Map([['t1', { icon: 'hat' }], ['t2', { weaponType: 'sword' }]]), rarityById: new Map([['rare', { color: '#4da3ff' }]]), storyById: new Map() },
    telemetry: { bump: () => {}, count: () => {} },
    tutorial: () => {},
    emitCharacter: () => {},
  }) as any;
  return { app, toast, emit };
};
const enemy = { kind: 'enemy', key: 'k', enemyId: 'e', level: 1 } as any;

describe('thưởng trong ván', () => {
  it('không toast «Đã nhặt …» / «tên · Cấp N»; phát loot đủ vàng, món, chỗ rơi', async () => {
    const { app, toast, emit } = make();
    await app.claim(enemy, 'c', { x: 10, y: 20 });
    expect(toast).not.toHaveBeenCalled();
    expect(emit).toHaveBeenCalledWith('loot', { at: { x: 10, y: 20 }, gold: 40, items: [{ icon: 'hat', color: '#4da3ff', autoSold: false }, { icon: 'sword', color: '', autoSold: true }] });
  });
  it('ngoài ván giữ toast như cũ, không phát loot', async () => {
    const { app, toast, emit } = make('base');
    await app.claim(enemy, 'c');
    expect(toast).toHaveBeenCalledWith('Đã nhặt 2 món · Giữ 1 · Tự bán 1 · +40 vàng', 'reward', undefined);
    expect(emit).not.toHaveBeenCalled();
  });
  it('thưởng gửi bù sau khi nối lại, thưởng trùng, thưởng của nhân vật khác: không phát lại', async () => {
    const a = make();
    await a.app.claim(enemy, 'c', 'silent');
    const b = make('playing', result({ duplicate: true }));
    await b.app.claim(enemy, 'c');
    const c = make();
    await c.app.claim(enemy, 'other');
    for (const x of [a, b, c]) expect(x.emit).not.toHaveBeenCalled();
  });
  it('vàng nhiệm vụ không bay, chỉ vàng tự bán', async () => {
    const { app, emit } = make();
    await app.claim({ kind: 'quest', key: 'q' }, 'c');
    expect(emit.mock.calls[0]![1].gold).toBe(25);
  });
  it('bản thử 3D (không có HUD này): giữ toast, không phát loot', async () => {
    const { app, toast, emit } = make();
    app.noVision = true;
    await app.claim(enemy, 'c');
    expect(toast).toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });
  it('AC-63-4: toast cảnh báo / gợi ý khác vẫn hiện trong ván', async () => {
    const { app, toast } = make('playing', result({ items: [], expCapped: true }));
    await app.claim(enemy, 'c');
    expect(toast).toHaveBeenCalledWith('EXP +1 🔼👑', 'info');
  });
  it('tự mặc và lên cấp: trong ván im, ngoài ván giữ', () => {
    const inGame = make();
    inGame.app.wornToast('Lên cấp 3!', 'level');
    expect(inGame.toast).not.toHaveBeenCalled();
    const out = make('base');
    out.app.wornToast('Lên cấp 3!', 'level');
    expect(out.toast).toHaveBeenCalledWith('Lên cấp 3!', 'level', undefined);
  });
});
