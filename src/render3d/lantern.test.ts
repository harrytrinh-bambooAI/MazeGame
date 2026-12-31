// K-251231-761 / PD-711: bản 3D không vẽ tác dụng đèn lồng → không hiện «Dùng», không trừ món.
import { describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { getContent } from '@/content';
import { installRender3d } from './index';

vi.hoisted(() => {
  Object.assign(globalThis, { window: { addEventListener: () => {}, matchMedia: () => ({ matches: false, addEventListener: () => {} }), location: { search: '' } }, location: { search: '' }, document: { addEventListener: () => {}, getElementById: () => null, createElement: () => ({ getContext: () => null, style: {} }), documentElement: { style: {} } } });
});

const mkApp = () => Object.assign(Object.create(App.prototype), { content: getContent(), bus: { on: () => () => {}, emit: vi.fn() }, cmd: vi.fn(async () => ({ effect: { type: 'vision' }, left: 0 })) }) as App & { cmd: ReturnType<typeof vi.fn> };

describe('3D · đèn lồng', () => {
  it('bản 2D: có nút Dùng và trừ 1 món', async () => {
    const app = mkApp();
    expect(app.canUseInMaze('lantern')).toBe(true);
    expect(await app.useInMaze('lantern')).toBe(true);
    expect(app.cmd).toHaveBeenCalledTimes(1);
  });
  it('bản 3D: không có nút Dùng, gọi thẳng cũng không trừ món', async () => {
    const app = mkApp();
    installRender3d(app, 'cel');
    expect(app.canUseInMaze('lantern')).toBe(false);
    expect(await app.useInMaze('lantern')).toBe(false);
    expect(app.cmd).not.toHaveBeenCalled();
  });
});
