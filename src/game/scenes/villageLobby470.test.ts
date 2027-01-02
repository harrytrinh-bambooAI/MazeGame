// K-260101-470 (PD-1217): ván LÀNG CHUNG kết thúc «quit» = đội trưởng chọn «Cùng bạn» → máy này về sảnh của phòng.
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

import { MazeScene } from './MazeScene';

const scene = (levelId: string, kept = true) => {
  const app = { toast: vi.fn(), enterVillage: vi.fn(async () => {}), villageToLobby: vi.fn(async () => kept), completeLevel: vi.fn() };
  const m: any = Object.assign(Object.create(MazeScene.prototype), { party: { solo: false }, partyEnded: false, finished: false, data_: { charId: 'c', levelId }, app });
  return { m, app };
};
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('onPartyEnd ở làng chung', () => {
  it('quit: về sảnh, không đi đường «đội nghỉ»', async () => {
    const { m, app } = scene('village');
    m.onPartyEnd('quit');
    await flush();
    expect(app.villageToLobby).toHaveBeenCalledWith('c');
    expect(app.enterVillage).not.toHaveBeenCalled();
    expect(app.toast).not.toHaveBeenCalled();
  });

  it('quit mà phòng không còn giữ: báo như cũ', async () => {
    const { m, app } = scene('village', false);
    m.onPartyEnd('quit');
    await flush();
    expect(app.toast).toHaveBeenCalledTimes(1);
  });

  it.each([['gen:forest:a', 'quit'], ['village', 'closed']] as const)('%s / %s: y như cũ', async (level, why) => {
    const { m, app } = scene(level);
    m.onPartyEnd(why);
    await flush();
    expect(app.villageToLobby).not.toHaveBeenCalled();
    expect(app.enterVillage).toHaveBeenCalledWith('c');
  });
});
