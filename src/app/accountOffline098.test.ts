// PD-815 (AC-ID-1..3): gọi máy chủ lỗi mạng / lỗi khác 404, 429 → báo «chưa có mạng», luật đếm và khóa giữ nguyên.
import { describe, expect, it } from 'vitest';
import { LocalAccountStore } from './accountId';
import { MAX_FAILS } from './accountPin';
import { ApiError, SyncedAccountStore, type AccountApi } from './accountServer';

const mem = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
};
const bridge = { exportSave: async () => null, importSave: async () => null };
function store(err: () => unknown) {
  let writes = 0;
  const no = async () => {
    writes++;
    throw err();
  };
  const api: AccountApi = { create: no, put: no, get: async () => Promise.reject(err()) };
  const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge, mem());
  return { s, writes: () => writes };
}

describe('PD-815 · nhập ID', () => {
  for (const [name, err] of [
    ['mất mạng', () => new TypeError('Failed to fetch')],
    ['quá giờ', () => new DOMException('signal timed out', 'TimeoutError')],
    ['máy chủ lỗi 500', () => new ApiError(500, 'error')],
    ['máy chủ lỗi 503', () => new ApiError(503, 'full')],
  ] as const) {
    it(`AC-ID-1 · ${name} → offline, không ghi gì lên máy chủ`, async () => {
      const { s, writes } = store(err);
      expect(await s.login('Z0000')).toMatchObject({ ok: false, offline: true, lockLeftMs: 0 });
      expect(writes()).toBe(0);
    });
  }
  it('AC-ID-2 · máy chủ trả 404 → vẫn báo ID sai', async () => {
    const r = await store(() => new ApiError(404, 'not_found')).s.login('Z0000');
    expect(r).toMatchObject({ ok: false, triesLeft: MAX_FAILS - 1 });
    expect(r).not.toHaveProperty('offline');
  });
  it('AC-ID-2 · 429 → câu chờ', async () => {
    const r = await store(() => new ApiError(429, 'try_later')).s.login('Z0000');
    expect(r.ok ? 0 : r.lockLeftMs).toBeGreaterThan(0);
    expect(r).not.toHaveProperty('offline');
  });
  it('AC-ID-3 · mất mạng nhiều lần: đếm như cũ, tới ngưỡng thì khóa (không còn cờ offline)', async () => {
    const { s } = store(() => new TypeError('offline'));
    for (let i = 1; i < MAX_FAILS; i++) expect(await s.login('Z0000')).toMatchObject({ triesLeft: MAX_FAILS - i, offline: true });
    const locked = await s.login('Z0000');
    expect(locked.ok ? 0 : locked.lockLeftMs).toBeGreaterThan(0);
    expect(locked).not.toHaveProperty('offline');
    const again = await s.login('Z0000');
    expect(again).not.toHaveProperty('offline');
  });
});
