// K-251231-972: hỏi số phiên bản (`?rev=1`, số đó là updatedAt của máy chủ) trước, chỉ kéo bản lưu khi số khác; trần riêng cho đăng ký.
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore } from '../../src/app/accountServer';
import { createAccountApi, MAX_REGISTER_BYTES } from './accounts.mjs';

/** Hai máy chủ cục bộ chung mã: `oldServer` bỏ `?rev=1` đúng như bản chưa biết câu hỏi này. */
let base = '';
let oldBase = '';
const closers: (() => void)[] = [];
async function serve(old: boolean) {
  const api = createAccountApi({ originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 1000 });
  const server = createServer((q, s) => {
    if (old) q.url = (q.url ?? '').replace('?rev=1', '');
    void api.handle(q, s, (q.url ?? '').split('?')[0]!);
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  closers.push(() => void server.close());
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}
beforeAll(async () => {
  base = await serve(false);
  oldBase = await serve(true);
});
afterAll(() => closers.forEach((c) => c()));

type Save = { saveVersion: number; character: { level: number; exp: number }; pad: string; exportedAt: number };
const mem = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
};
const PAD = 'x'.repeat(200_000);

/** Một máy: nhân vật `c1`, đếm mỗi lần tải về có kèm bản lưu (`full`), chỉ có số (`light`) và số lần PUT. */
async function device(url: string, level = 3, pad = PAD) {
  const count = { full: 0, light: 0, put: 0 };
  const f = (async (u: string, init: RequestInit) => {
    const r = await fetch(u, init);
    const text = await r.text();
    if (init.method === 'GET') count['save' in JSON.parse(text) ? 'full' : 'light']++;
    if (init.method === 'PUT') count.put++;
    return new Response(text, { status: r.status });
  }) as unknown as typeof fetch;
  const local = { save: { saveVersion: 6, character: { level, exp: 0 }, pad, exportedAt: 1 } as Save, updatedAt: 1000 };
  const api = new HttpAccountApi(url, f);
  const kv = mem();
  const store = new SyncedAccountStore(new LocalAccountStore(mem()), api, {
    exportSave: async () => ({ save: local.save, updatedAt: local.updatedAt }),
    importSave: async (s) => ((local.save = s as Save), (local.updatedAt += 1), 'c1'),
  }, kv);
  const id = (await store.ensure('c1', 'Kem'))!;
  const token = () => (JSON.parse(kv.get('mca.acc.token')!) as Record<string, string>)[id]!;
  /** Nơi khác (cùng phiên, ví dụ tab thứ hai) ghi bản mới lên máy chủ. */
  const elsewhere = async (lv: number) => {
    const res = await new HttpAccountApi(url).put(id, { ...local.save, character: { level: lv, exp: 0 } }, Date.now() + 1000, token());
    expect(res.saved).toBe(true);
  };
  const server = async () => (await new HttpAccountApi(url).get(id, { token: token() })).save as Save;
  const reset = () => Object.assign(count, { full: 0, light: 0, put: 0 });
  reset();
  return { id, store, local, count, elsewhere, server, reset, token };
}

describe('app mới, máy chủ mới', () => {
  it('số không đổi: không kéo bản lưu', async () => {
    const d = await device(base);
    for (let i = 0; i < 3; i++) expect(await d.store.sync('c1')).toBe('same');
    expect(d.count).toEqual({ full: 0, light: 3, put: 0 });
  });

  it('số đổi: kéo đúng một lần rồi thôi', async () => {
    const d = await device(base);
    await d.elsewhere(9);
    expect(await d.store.sync('c1')).toBe('pulled');
    expect(await d.store.sync('c1')).toBe('same');
    expect(d.local.save.character.level).toBe(9);
    expect(d.count).toEqual({ full: 1, light: 2, put: 0 });
  });

  it('chỉ máy này đổi: gửi lên, không tải gì về', async () => {
    const d = await device(base);
    d.local.save = { ...d.local.save, character: { level: 4, exp: 0 } };
    d.local.updatedAt += 60_000;
    expect(await d.store.sync('c1')).toBe('pushed');
    expect(await d.store.sync('c1')).toBe('same');
    expect(d.count).toEqual({ full: 0, light: 2, put: 1 });
    expect((await d.server()).character.level).toBe(4);
  });

  it('hai bên cùng đổi, nơi khác cao cấp hơn: không đè, kéo về', async () => {
    const d = await device(base);
    await d.elsewhere(9);
    d.local.save = { ...d.local.save, character: { level: 4, exp: 0 } };
    d.local.updatedAt += 10_000_000;
    expect(await d.store.sync('c1')).toBe('pulled');
    expect(d.count.put).toBe(0);
    expect((await d.server()).character.level).toBe(9);
  });

  it('máy khác đăng nhập: câu hỏi số vẫn báo phiên bị thay', async () => {
    const d = await device(base);
    await new HttpAccountApi(base).get(d.id, { login: true });
    expect(await d.store.sync('c1')).toBe('kicked');
  });
});

describe('hai chiều khác bản', () => {
  it('app mới, máy chủ cũ: mỗi lượt một lần GET đầy đủ, kéo / gửi vẫn đúng', async () => {
    const d = await device(oldBase);
    expect(await d.store.sync('c1')).toBe('same');
    expect(d.count).toEqual({ full: 1, light: 0, put: 0 });
    await d.elsewhere(9);
    d.reset();
    expect(await d.store.sync('c1')).toBe('pulled');
    expect(d.count).toEqual({ full: 1, light: 0, put: 0 });
    d.local.save = { ...d.local.save, character: { level: 10, exp: 0 } };
    d.local.updatedAt += 60_000;
    expect(await d.store.sync('c1')).toBe('pushed');
    expect((await d.server()).character.level).toBe(10);
  });

  it('app 0.9.6 (GET không có ?rev) với máy chủ mới: vẫn nhận nguyên bản lưu', async () => {
    const d = await device(base);
    const r = await (await fetch(`${base}/api/accounts/${d.id}`, { headers: { Authorization: `Bearer ${d.token()}` } })).json();
    expect(Object.keys(r).sort()).toEqual(['id', 'name', 'save', 'serverNow', 'token', 'updatedAt']);
    expect(r.save.pad).toBe(PAD);
  });
});

describe('trần đăng ký (chưa đăng nhập)', () => {
  const post = (body: BodyInit) => fetch(`${base}/api/accounts`, { method: 'POST', body });
  const body = (n: number) => JSON.stringify({ name: 'Na', save: { p: 'a'.repeat(n) }, updatedAt: 1 });

  it('đăng ký bình thường vẫn được (kể cả gói nén)', async () => {
    expect((await post(body(1500))).status).toBe(201);
    expect((await post(gzipSync(body(80_000)))).status).toBe(201);
  });

  it('quá trần: 413 too_large, cả thường lẫn nén nhỏ bung to', async () => {
    for (const b of [body(MAX_REGISTER_BYTES), gzipSync(body(3_900_000)), gzipSync(JSON.stringify({ name: 'Na', save: { p: randomBytes(400 * 1024).toString('base64') } }))]) {
      const r = await post(b);
      expect([r.status, await r.json()]).toEqual([413, { error: 'too_large' }]);
    }
  });

  it('máy có bản lưu to hơn trần vẫn được cấp ID rồi gửi bản lưu bằng phiên của mình', async () => {
    const pad = 'y'.repeat(600_000); // trên trần đăng ký 512 KB (K-251231-989)
    const d = await device(base, 7, pad);
    expect(d.id).toBeTruthy();
    expect((await d.server()).pad).toBe(pad);
  });
});
