// K-251231-746 · Giày Gió từ balo: hỏi màn chơi trước, không nhanh thêm được thì không trừ món.
import { describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { App } from './App';

const content = getContent();

describe('K-746 Giày Gió từ balo (App)', () => {
  const call = (probe: (() => boolean) | null) => {
    const self = { content, useProbe: probe, toast: vi.fn(), bus: { emit: vi.fn() }, cmd: vi.fn(async () => ({ effect: content.consumables.get('wind_boots')!.effect, left: 0 })) };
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

describe('K-753 Khiên bong bóng từ balo (App)', () => {
  const effect = content.consumables.get('bubble_shield')!.effect;
  const call = (ok: boolean) => {
    const self = { content, useProbe: vi.fn(() => ok), toast: vi.fn(), bus: { emit: vi.fn() }, cmd: vi.fn(async () => ({ effect, left: 0 })) };
    return { self, done: App.prototype.useInMaze.call(self as unknown as App, 'bubble_shield') };
  };

  it('có nút Dùng; áp được thì trừ 1 món', async () => {
    expect(App.prototype.canUseInMaze.call({ content } as unknown as App, 'bubble_shield')).toBe(true);
    const { self, done } = call(true);
    expect(await done).toBe(true);
    expect(self.useProbe).toHaveBeenCalledWith('shield');
    expect(self.cmd).toHaveBeenCalledTimes(1);
  });

  it('không áp được → KHÔNG trừ món, có lời nhắc', async () => {
    const { self, done } = call(false);
    expect(await done).toBe(false);
    expect(self.cmd).not.toHaveBeenCalled();
    expect(self.toast).toHaveBeenCalled();
  });
});

describe('K-796 bấm hai lần khi lệnh trừ món đang chạy', () => {
  const rig = (probe: () => boolean | Promise<boolean>) => {
    const cmd = vi.fn(async (_: string, p: { consumableId: string }) => {
      await new Promise((ok) => setTimeout(ok, 20));
      return { effect: content.consumables.get(p.consumableId)!.effect, left: 0 };
    });
    const self = { content, useProbe: probe, toast: vi.fn(), bus: { emit: vi.fn() }, cmd };
    return { self, use: (id: string) => App.prototype.useInMaze.call(self as unknown as App, id) };
  };

  it.each(['wind_boots', 'bubble_shield', 'lantern'])('%s → trừ đúng 1, không báo gì; xong rồi bấm lại vẫn dùng được', async (id) => {
    const { self, use } = rig(() => true);
    expect(await Promise.all([use(id), use(id)])).toEqual([true, false]);
    expect(self.cmd).toHaveBeenCalledTimes(1);
    expect(self.bus.emit).toHaveBeenCalledTimes(1);
    expect(self.toast).not.toHaveBeenCalled();
    expect(await use(id)).toBe(true);
    expect(self.cmd).toHaveBeenCalledTimes(2);
  });

  it('món khác đang chạy không chặn nhau (đèn lồng khi đang chờ khiên)', async () => {
    const { self, use } = rig(() => true);
    expect(await Promise.all([use('bubble_shield'), use('lantern')])).toEqual([true, true]);
    expect(self.cmd).toHaveBeenCalledTimes(2);
  });

  it('lệnh lỗi hoặc không áp được → lần sau vẫn bấm được', async () => {
    let ok = false;
    const { self, use } = rig(() => ok);
    expect(await use('wind_boots')).toBe(false);
    ok = true;
    self.cmd.mockRejectedValueOnce(new Error('lỗi lưu'));
    await expect(use('wind_boots')).rejects.toThrow('lỗi lưu');
    expect(await use('wind_boots')).toBe(true);
  });
});
