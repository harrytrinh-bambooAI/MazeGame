import { describe, expect, it } from 'vitest';
import { LocalAccountStore } from './accountId';
import { ApiError, HttpAccountApi, SyncedAccountStore, accountApiBase, type AccountApi } from './accountServer';

const mem = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
};

describe('accountApiBase', () => {
  it('wss→https, bỏ /lan; vắng/sai → null', () => {
    expect(accountApiBase('wss://mca-relay.fly.dev/lan')).toBe('https://mca-relay.fly.dev');
    expect(accountApiBase('ws://localhost:8787/lan')).toBe('http://localhost:8787');
    expect(accountApiBase('')).toBeNull();
    expect(accountApiBase('https://x')).toBeNull();
    expect(accountApiBase('rác')).toBeNull();
  });
});

describe('HttpAccountApi (giả fetch)', () => {
  it('gọi đúng đường dẫn/phương thức/thân; lỗi thành ApiError theo mã', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const f = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      if (url.endsWith('/K0000')) return new Response('{"error":"not_found"}', { status: 404 });
      return new Response(JSON.stringify({ id: 'K4821', name: 'Kem', updatedAt: 5, save: null }), { status: url.endsWith('accounts') ? 201 : 200 });
    }) as unknown as typeof fetch;
    const api = new HttpAccountApi('https://r', f);
    expect((await api.create('Kem', { a: 1 }, 5)).id).toBe('K4821');
    expect(calls[0]!.url).toBe('https://r/api/accounts');
    expect(calls[0]!.init.method).toBe('POST');
    expect(JSON.parse(calls[0]!.init.body as string)).toEqual({ name: 'Kem', save: { a: 1 }, updatedAt: 5 });
    await api.get('K4821');
    expect(calls[1]!.url).toBe('https://r/api/accounts/K4821');
    await api.put('K4821', { a: 2 }, 9);
    expect(JSON.parse(calls[2]!.init.body as string)).toEqual({ save: { a: 2 }, updatedAt: 9 });
    await expect(api.get('K0000')).rejects.toMatchObject({ status: 404, code: 'not_found' });
  });
});

function fake(): AccountApi & { posted: unknown[]; accounts: Map<string, { name: string; save: object | null; updatedAt: number }>; down: boolean; limited: boolean } {
  const accounts = new Map<string, { name: string; save: object | null; updatedAt: number }>();
  const o = {
    posted: [] as unknown[],
    accounts,
    down: false,
    limited: false,
    async create(name: string, save?: object, updatedAt?: number) {
      if (o.down) throw new TypeError('offline');
      o.posted.push({ name, save, updatedAt });
      const id = `${name[0]!.toUpperCase()}4821`;
      accounts.set(id, { name, save: save ?? null, updatedAt: updatedAt ?? 1 });
      return { id, name, updatedAt: updatedAt ?? 1 };
    },
    async get(id: string) {
      if (o.limited) throw new ApiError(429, 'try_later');
      const a = accounts.get(id);
      if (!a) throw new ApiError(404, 'not_found');
      return { id, ...a };
    },
    async put(id: string, save: object, updatedAt: number) {
      const a = accounts.get(id)!;
      if (updatedAt > a.updatedAt) return Object.assign(a, { save, updatedAt }), { saved: true, updatedAt };
      return { saved: false, save: a.save!, updatedAt: a.updatedAt, name: a.name };
    },
  };
  return o;
}
const bridge = (imported: string[] = []) => ({
  exportSave: async (c: string) => ({ save: { char: c, gold: 55 }, updatedAt: 100 }),
  importSave: async (s: object) => (imported.push(JSON.stringify(s)), "new-char"),
});

describe('SyncedAccountStore', () => {
  it('save cũ: gửi kèm save + updatedAt để nhận ID máy chủ, giữ ID; không gọi lại khi đã có', async () => {
    const api = fake();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge());
    expect(await s.ensure('c1', 'Kem')).toBe('K4821');
    expect(api.posted).toEqual([{ name: 'Kem', save: { char: 'c1', gold: 55 }, updatedAt: 100 }]);
    expect(await s.ensure('c1', 'Kem')).toBe('K4821');
    expect(api.posted.length).toBe(1);
  });
  it('mất mạng: cấp ID ở máy, vẫn chơi được', async () => {
    const api = fake();
    api.down = true;
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge());
    expect(await s.ensure('c1', 'Kem')).toMatch(/^K\d{4}$/);
  });
  it('đăng nhập máy khác: tải save theo ID, nhập thành nhân vật, ID gắn vào; ID gõ thường vẫn nhận', async () => {
    const api = fake();
    api.accounts.set('K4821', { name: 'Kem', save: { gold: 9 }, updatedAt: 3 });
    const imported: string[] = [];
    const local = new LocalAccountStore(mem());
    const s = new SyncedAccountStore(local, api, bridge(imported));
    expect(await s.login('k4821')).toEqual({ ok: true, charId: 'new-char' });
    expect(imported).toEqual(['{"gold":9}']);
    expect(await s.idOf('new-char')).toBe('K4821');
    expect(await s.login('K4821')).toEqual({ ok: true, charId: 'new-char' }); // lần sau vào thẳng, không gọi máy chủ
  });
  it('ID sai báo trung tính + đếm sai; máy chủ khoá 429 thì báo ⏳', async () => {
    const api = fake();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge());
    expect(await s.login('Z0000')).toMatchObject({ ok: false, triesLeft: 4 });
    api.limited = true;
    expect(await s.login('Z0001')).toMatchObject({ ok: false, lockLeftMs: 300000 });
  });
  it('push: gửi save mới hơn; máy chủ mới hơn thì không ghi đè', async () => {
    const api = fake();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge());
    await s.ensure('c1', 'Kem');
    expect(await s.push('c1')).toBe(false); // updatedAt bằng bản đã gửi
    api.accounts.get('K4821')!.updatedAt = 50;
    expect(await s.push('c1')).toBe(true);
  });
});
