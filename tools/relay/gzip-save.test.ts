// K-251231-967 (PD-849): máy chủ nhận cả thân gzip và thân thường; trần riêng cho thân sau giải nén.
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { HttpAccountApi } from '../../src/app/accountServer';
import { memoryStore } from './accounts-store.mjs';
import { createAccountApi, MAX_SAVE_BYTES } from './accounts.mjs';
import { makeHandler } from './vercel-accounts.mjs';

let base = '';
let close = () => {};
beforeAll(async () => {
  const api = createAccountApi({ originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 1000 });
  const server = createServer((q, s) => void api.handle(q, s, (q.url ?? '').split('?')[0]!));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => void server.close();
});
afterAll(() => close());
const big = { pad: 'x'.repeat(80_000) }; // trên ngưỡng nén 64 KB, dưới trần đăng ký 512 KB (K-251231-989)

describe('phía máy chủ', () => {
  const account = async () => {
    const r = await new HttpAccountApi(base).create('Na', { saveVersion: 6 }, 5);
    const put = async (body: BodyInit) => {
      const res = await fetch(`${base}/api/accounts/${r.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream', Authorization: `Bearer ${r.token}` }, body });
      return [res.status, await res.json()] as [number, { error?: string; saved?: boolean }];
    };
    return { ...r, put };
  };
  const pack = (v: unknown) => gzipSync(JSON.stringify(v));

  it('nhận gói nén, giữ chống ghi đè và mã phiên', async () => {
    const a = await account();
    expect((await a.put(pack({ save: { saveVersion: 6, n: 1 }, updatedAt: 10 })))[1].saved).toBe(true);
    expect((await a.put(pack({ save: { saveVersion: 6, n: 2 }, updatedAt: 9 })))[1].saved).toBe(false);
    expect((await a.put(pack({ save: { saveVersion: 5, n: 3 }, updatedAt: 99 })))[1].saved).toBe(false);
    await new HttpAccountApi(base).get(a.id, { login: true });
    expect((await a.put(pack({ save: { saveVersion: 6 }, updatedAt: 100 })))[0]).toBe(409);
  });

  it('gói nén nhỏ bung quá 4 MB → 413; dưới 4 MB nhận', async () => {
    const a = await account();
    const bomb = pack({ save: { saveVersion: 6, p: 'a'.repeat(64 * 1024 * 1024) }, updatedAt: 10 });
    expect(bomb.length).toBeLessThan(MAX_SAVE_BYTES);
    expect((await a.put(bomb))[0]).toBe(413);
    expect((await a.put(pack({ save: { saveVersion: 6, p: 'a'.repeat(4 * 1024 * 1024) }, updatedAt: 10 })))[0]).toBe(413);
    expect((await a.put(pack({ save: { saveVersion: 6, p: 'a'.repeat(3_900_000) }, updatedAt: 10 })))[1].saved).toBe(true);
  });

  it('thân nén quá trần 512 KB → 413', async () => {
    const a = await account();
    const noise = pack({ save: { p: randomBytes(600 * 1024).toString('base64') }, updatedAt: 10 });
    expect(noise.length).toBeGreaterThan(MAX_SAVE_BYTES);
    expect((await a.put(noise))[0]).toBe(413);
  });

  it('thân nén hỏng / cụt / không phải JSON / sai nội dung → 400, máy chủ vẫn sống', async () => {
    const a = await account();
    const ok = pack({ save: { saveVersion: 6 }, updatedAt: 10 });
    for (const bad of [Buffer.from([0x1f, 0x8b, 1, 2, 3]), ok.subarray(0, ok.length - 6), gzipSync('xin chào'), pack({ save: [1], updatedAt: 10 }), pack({ save: {}, updatedAt: -1 })]) {
      expect((await a.put(bad))[0]).toBe(400);
    }
    expect((await a.put(ok))[1].saved).toBe(true);
  });

  it('PUT thân thường: đã xác thực thì nhận tới 4 MB (K-260101-451), quá thì 413', async () => {
    const a = await account();
    expect((await a.put(JSON.stringify({ save: { saveVersion: 6, p: 'a'.repeat(600 * 1024) }, updatedAt: 10 })))[1].saved).toBe(true);
    expect((await a.put(JSON.stringify({ save: { saveVersion: 6, p: 'a'.repeat(4 * 1024 * 1024) }, updatedAt: 11 })))[0]).toBe(413);
  });

  it('hàm Vercel: req.body là Buffer nén (application/octet-stream) vẫn nhận', async () => {
    const handler = makeHandler(false, { env: {}, store: memoryStore() });
    const out = { status: 0, body: '' };
    const res = { writeHead: (s: number) => void (out.status = s), end: (b: string) => void (out.body = b), once: () => {} };
    await handler({ method: 'POST', url: '/api/accounts', headers: {}, body: pack({ name: 'Bé', save: big, updatedAt: 5 }) } as never, res as never);
    expect(out.status).toBe(201);
  });
});
