// K-251231-989: trần kho tính theo cỡ bản ghi SAU khi ghi lại; bản lớn chỉ được nửa kho; đăng ký tới 512 KB; bản lồng quá sâu bị chặn sớm; 413 phải tới được máy đang gửi.
import { createServer, request } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import { afterEach, describe, expect, it } from 'vitest';
import { memoryStore } from './accounts-store.mjs';
import { createAccountApi } from './accounts.mjs';

const MB = 1024 * 1024;
const closers: (() => void)[] = [];
afterEach(() => closers.splice(0).forEach((c) => c()));

/** Máy chủ cục bộ, kho giả trong bộ nhớ, trần mặc định (200 MB); chỉ nới trần theo IP. */
async function serve(opts: { drainMs?: number } = {}) {
  const store = memoryStore();
  const api = createAccountApi({ originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 1e9, registerPerHour: 1e9, store, ...opts });
  const server = createServer((q, s) => void api.handle(q, s, (q.url ?? '').split('?')[0]!));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  closers.push(() => void server.close());
  const port = (server.address() as AddressInfo).port;
  const base = `http://127.0.0.1:${port}/api/accounts`;
  const register = async (body: string | Buffer = '{"name":"Zed"}') => {
    const r = await fetch(base, { method: 'POST', body: body as BodyInit });
    return { status: r.status, ...((await r.json()) as { id: string; token: string }) };
  };
  const put = async (a: { id: string; token: string }, body: string | Buffer) =>
    (await fetch(`${base}/${a.id}`, { method: 'PUT', headers: { Authorization: `Bearer ${a.token}` }, body: body as BodyInit })).status;
  return { port, register, put, bytes: async () => (await store.stats()).bytes };
}
const save = (n: number, updatedAt: number) => JSON.stringify({ save: { saveVersion: 6, p: 'x'.repeat(n) }, updatedAt });
/** `1e20` gửi 5 byte, máy chủ ghi lại thành 22 byte. */
const blown = (count: number) => `{"save":{"a":[${'1e20,'.repeat(count)}0]},"updatedAt":9}`;

describe('A1: đầy kho', () => {
  it('kẻ phá dừng dưới nửa kho; bé có sẵn vẫn lưu được cả bản nhỏ lẫn bản lớn', async () => {
    const s = await serve();
    const small = await s.register();
    const big = await s.register();
    expect([await s.put(small, save(5_000, 1)), await s.put(big, gzipSync(save(600_000, 1)))]).toEqual([200, 200]);

    const junk = gzipSync(save(4_190_000, 10));
    let pairs = 0;
    let status = 0;
    for (; pairs < 60; pairs++) {
      const a = await s.register();
      status = a.status === 201 ? await s.put(a, junk) : a.status;
      if (status !== 200) break;
    }
    const used = await s.bytes();
    console.log(`[989] gói ${junk.length} B trên đường truyền: ${pairs} cặp thì ${status}, kho ${(used / MB).toFixed(1)} MB`);
    expect(status).toBe(503);
    expect(used).toBeLessThanOrEqual(100 * MB);
    expect(await s.put(small, save(5_200, 2))).toBe(200);
    expect(await s.put(small, save(400_000, 3))).toBe(200);
    expect(await s.put(big, gzipSync(save(601_000, 2)))).toBe(200);
  }, 300_000);

  it('bản phình khi ghi lại: tính theo cỡ sau khi ghi, cả PUT lẫn đăng ký', async () => {
    const s = await serve();
    const a = await s.register();
    const before = await s.bytes();
    expect(await s.put(a, gzipSync(blown(830_000)))).toBe(413); // 4,15 MB gửi lên, ghi lại ~18 MB
    expect((await s.register(`{"name":"Zed",${blown(100_000).slice(1)}`)).status).toBe(413); // 500 KB gửi lên, ghi lại 2,2 MB
    expect(await s.bytes()).toBe(before);
  }, 300_000);
});

describe('A2: đăng ký', () => {
  it('gói 97 KB tới 512 KB được cấp ID', async () => {
    const s = await serve();
    for (const n of [97 * 1024, 512 * 1024]) {
      const head = '{"name":"Na","save":{"p":"';
      const body = `${head}${'x'.repeat(n - head.length - 3)}"}}`;
      expect(Buffer.byteLength(body)).toBe(n);
      expect((await s.register(body)).status, `${n} B`).toBe(201);
    }
  });
});

describe('A4: lồng quá sâu', () => {
  const deep = (n: number) => `{"name":"Na","save":{"a":${'['.repeat(n)}${']'.repeat(n)}},"updatedAt":5}`;
  it('400 ở cả đăng ký lẫn PUT, không ghi', async () => {
    const s = await serve();
    const a = await s.register();
    const before = await s.bytes();
    expect(await s.put(a, gzipSync(deep(2_000_000)))).toBe(400);
    expect(await s.put(a, deep(100))).toBe(400);
    expect((await s.register(gzipSync(deep(200_000)))).status).toBe(400);
    expect(await s.bytes()).toBe(before);
  }, 300_000);

  it('dấu ngoặc nằm trong chữ không tính; lồng vừa phải vẫn nhận', async () => {
    const s = await serve();
    const a = await s.register();
    expect(await s.put(a, JSON.stringify({ save: { t: `${'['.repeat(500)}"\\${'{'.repeat(500)}` }, updatedAt: 5 }))).toBe(200);
    expect(await s.put(a, deep(30).replace('"updatedAt":5', '"updatedAt":6'))).toBe(200);
  });
});

describe('A6: gói thường quá trần', () => {
  it('200 lần gửi 1,3 MB: lần nào cũng nhận 413, không đứt kết nối', async () => {
    const s = await serve();
    const body = `{"name":"Na","save":{"p":"${'x'.repeat(1_300_000)}"}}`;
    const got: Record<string, number> = {};
    for (let i = 0; i < 200; i++) {
      const k = await s.register(body).then(
        (r) => String(r.status),
        (e: { cause?: { code?: string } }) => `đứt ${e.cause?.code}`,
      );
      got[k] = (got[k] ?? 0) + 1;
    }
    console.log(`[989] A6: ${JSON.stringify(got)}`);
    expect(got).toEqual({ 413: 200 });
  }, 300_000);

  /** Gửi `chunk` liên tục (hoặc một lần rồi im) tới khi máy chủ trả lời và cắt. */
  const flood = (port: number, chunk: Buffer, forever: boolean) =>
    new Promise<{ status?: number; sent: number }>((ok) => {
      let sent = 0;
      let status: number | undefined;
      const q = request({ port, host: '127.0.0.1', method: 'POST', path: '/api/accounts' });
      const done = () => (q.destroy(), ok({ status, sent }));
      q.on('response', (r) => ((status = r.statusCode), r.resume(), r.on('end', done)));
      q.on('error', done);
      q.on('close', done);
      const pump = () => {
        do sent += chunk.length;
        while (q.write(chunk) && forever && sent < 200 * MB);
        if (forever && !q.destroyed && sent < 200 * MB) q.once('drain', pump);
      };
      pump();
    });

  it('máy gửi mãi: máy chủ cắt sau vài MB', async () => {
    const s = await serve();
    const r = await flood(s.port, Buffer.alloc(64 * 1024, 97), true);
    expect(r.sent).toBeLessThan(40 * MB);
  }, 60_000);

  it('máy gửi quá trần rồi im: vẫn trả 413 khi hết giờ chờ', async () => {
    const s = await serve({ drainMs: 300 });
    const t0 = Date.now();
    const r = await flood(s.port, Buffer.alloc(600 * 1024, 97), false);
    expect(r.status).toBe(413);
    expect(Date.now() - t0).toBeLessThan(5_000);
  }, 30_000);
});
