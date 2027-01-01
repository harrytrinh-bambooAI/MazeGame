import { describe, expect, it } from 'vitest';
import { ERROR_LOG_KEY, ERROR_LOG_MAX, ErrorLog, installErrorCapture } from './errorLog';

const fakeKv = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

describe('ErrorLog', () => {
  it('chỉ giữ 50 mục cuối, cắt ngắn stack, ghi phiên bản/màn hình/id', () => {
    const kv = fakeKv();
    const log = new ErrorLog('1.2.3', () => kv, () => ({ screen: 'playing', charId: 'c1' }));
    for (let i = 0; i < 60; i++) log.add(new Error(`lỗi ${i}`));
    const l = log.list();
    expect(l).toHaveLength(ERROR_LOG_MAX);
    expect(l[0]!.msg).toBe('lỗi 10');
    expect(l.at(-1)).toMatchObject({ ver: '1.2.3', screen: 'playing', charId: 'c1', kind: 'error' });
    log.add({ message: 'x', stack: 'a'.repeat(5000) });
    expect(log.list().at(-1)!.stack.length).toBeLessThan(1300);
    expect(JSON.parse(kv.getItem(ERROR_LOG_KEY)!)).toHaveLength(ERROR_LOG_MAX);
  });
  it('không có localStorage vẫn chạy (giữ trong bộ nhớ); clear xóa sạch', () => {
    const log = new ErrorLog('v', () => null);
    log.add('chuỗi');
    log.add(undefined);
    expect(log.list()).toHaveLength(2);
    expect(JSON.parse(log.toJson()).errors).toHaveLength(2);
    log.clear();
    expect(log.list()).toHaveLength(0);
  });
  it('kv ném lỗi cũng không làm sập', () => {
    const boom = () => {
      throw new Error('chặn');
    };
    const log = new ErrorLog('v', () => ({ getItem: boom, setItem: boom, removeItem: boom }));
    expect(() => log.add(new Error('a'))).not.toThrow();
    expect(log.list()).toHaveLength(1);
    expect(() => log.clear()).not.toThrow();
  });
  it('bắt error/unhandledrejection, báo fatal tối đa 1 lần / phút', () => {
    const h: Record<string, (e: unknown) => void> = {};
    const log = new ErrorLog('v', () => fakeKv());
    let fatal = 0;
    installErrorCapture(log, () => fatal++, { addEventListener: ((t: string, f: (e: unknown) => void) => (h[t] = f)) as never });
    h.error!({ error: new Error('boom'), message: 'boom' });
    h.error!({}); // lỗi tải tài nguyên: bỏ qua
    h.unhandledrejection!({ reason: new Error('rej') });
    expect(log.list().map((e) => [e.msg, e.kind])).toEqual([
      ['boom', 'error'],
      ['rej', 'promise'],
    ]);
    expect(fatal).toBe(1);
  });
  it('cảnh báo «ResizeObserver loop» của trình duyệt (xoay máy ở màn Dừng) không phải lỗi game', () => {
    const h: Record<string, (e: unknown) => void> = {};
    const log = new ErrorLog('v', () => fakeKv());
    let fatal = 0;
    installErrorCapture(log, () => fatal++, { addEventListener: ((t: string, f: (e: unknown) => void) => (h[t] = f)) as never });
    h.error!({ message: 'ResizeObserver loop completed with undelivered notifications.' }); // Chromium, Safari mới
    h.error!({ message: 'ResizeObserver loop limit exceeded' }); // bản cũ
    expect([log.list().length, fatal]).toEqual([0, 0]);
    h.error!({ error: new Error('ResizeObserver loop: lỗi thật của mã'), message: 'x' });
    expect([log.list().length, fatal]).toEqual([1, 1]);
  });
});
