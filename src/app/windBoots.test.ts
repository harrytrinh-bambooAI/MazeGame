// K-251231-746 · Giày Gió từ balo: hỏi màn chơi trước, không nhanh thêm được thì không trừ món.
import { describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { App } from './App';

const content = getContent();

describe('K-746 Giày Gió từ balo (App)', () => {
  const call = (probe: (() => boolean) | null) => {
    const self = { content, speedProbe: probe, toast: vi.fn(), bus: { emit: vi.fn() }, cmd: vi.fn(async () => ({ effect: content.consumables.get('wind_boots')!.effect, left: 0 })) };
    return { self, done: App.prototype.useInMaze.call(self as unknown as App, 'wind_boots') };
  };

  it('có nút Dùng trong mê cung', () => {
    expect(App.prototype.canUseInMaze.call({ content } as unknown as App, 'wind_boots')).toBe(true);
  });

  it('màn chơi báo áp được → trừ 1 món, phát consumableUsed', async () => {
    const { self, done } = call(() => true);
    expect(await done).toBe(true);
    expect(self.cmd).toHaveBeenCalledTimes(1);
    expect(self.bus.emit).toHaveBeenCalledWith('consumableUsed', expect.objectContaining({ consumableId: 'wind_boots' }));
  });

  it.each([['không áp được', () => false], ['không có màn chơi nghe (bản 3D)', null]] as const)('%s → KHÔNG trừ món, có lời nhắc', async (_n, probe) => {
    const { self, done } = call(probe);
    expect(await done).toBe(false);
    expect(self.cmd).not.toHaveBeenCalled();
    expect(self.toast).toHaveBeenCalled();
  });
});
