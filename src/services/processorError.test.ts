// S98-39: lệnh văng lỗi kỹ thuật → bé thấy câu tiếng Việt, chi tiết chỉ vào console.
import { describe, expect, it, vi } from 'vitest';
import { registerCommand } from '@/domain/commands/registry';
import { MemoryStorage } from '@/storage/memoryStorage';
import { harness } from './local/testkit';

describe('S98-39 · lỗi lệnh không đưa tiếng Anh ra màn hình', () => {
  it('handler ném lỗi → INTERNAL với câu cho bé; lỗi gốc ghi console', async () => {
    const boom = new TypeError('Cannot read properties of undefined');
    registerCommand('test.boom', () => {
      throw boom;
    });
    const h = await harness(new MemoryStorage());
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await h.run('test.boom')).toEqual({ ok: false, error: { code: 'INTERNAL', message: 'Chưa làm được, thử lại nhé.' } });
    expect(log.mock.calls.flat()).toContain(boom);
    log.mockRestore();
  });
});
