// Test Vercel Functions api/accounts (cầu nối tools/relay/vercel-accounts.mjs) với req/res giả: thân đã parse sẵn, thân dạng luồng, CORS, IP, thiếu env, trần theo env.
import { Readable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { memoryStore } from './accounts-store.mjs';
import { limitsFromEnv, makeHandler, makeOriginAllowed, vercelClientIp } from './vercel-accounts.mjs';

// Tệp route ở api/ (không có .d.mts trong api/): nạp động, kiểu any.
const routeIndex = '../../api/accounts/index.mjs';
const routeById = '../../api/accounts/[id].mjs';
const index = ((await import(/* @vite-ignore */ routeIndex)) as any).default;
const byId = ((await import(/* @vite-ignore */ routeById)) as any).default;

const ORIGIN = 'https://me-cung-anh-sang.vercel.app';
function res() {
  const r: any = { status: 0, headers: {} as Record<string, string>, body: '' };
  r.writeHead = (s: number, h: Record<string, string>) => { r.status = s; r.headers = h; };
  r.end = (b?: string) => { r.body = b ?? ''; };
  return r;
}
const run = async (h: (q: any, s: any) => Promise<void>, req: any) => { const s = res(); await h(req, s); return { status: s.status as number, headers: s.headers, json: s.body ? JSON.parse(s.body) : null }; };
const hdr = (extra: Record<string, string> = {}) => ({ origin: ORIGIN, 'x-forwarded-for': '7.7.7.7, 10.0.0.1', host: 'me-cung-anh-sang.vercel.app', ...extra });
const deps = () => ({ store: memoryStore(), env: {} as Record<string, string> });

describe('api/accounts handler', () => {
  it('mặc định export là hàm; thiếu env Redis → 503 {error:store}, không sập', async () => {
    expect(typeof index).toBe('function');
    expect(typeof byId).toBe('function');
    const h = makeHandler(false, { env: {} });
    const r = await run(h, { method: 'POST', headers: hdr(), url: '/api/accounts', body: { name: 'A' } });
    expect(r.status).toBe(503);
    expect(r.json).toEqual({ error: 'store' });
  });
  it('thân đã parse sẵn (object): đăng ký + GET [id] qua req.query.id', async () => {
    const d = deps();
    const r = await run(makeHandler(false, d), { method: 'POST', headers: hdr(), url: '/api/accounts', body: { name: 'Kem', save: { x: 1 }, updatedAt: 5 } });
    expect(r.status).toBe(201);
    expect(r.headers['Access-Control-Allow-Origin']).toBe(ORIGIN);
    const g = await run(makeHandler(true, d), { method: 'GET', headers: hdr(), url: `/api/accounts/${r.json.id}`, query: { id: r.json.id } });
    expect(g.status).toBe(200);
    expect(g.json.save).toEqual({ x: 1 });
  });
  it('thân dạng luồng thô (chưa parse): PUT lưu được', async () => {
    const d = deps();
    const r = await run(makeHandler(false, d), { method: 'POST', headers: hdr(), url: '/api/accounts', body: { name: 'Bơ' } });
    const stream: any = Readable.from([Buffer.from(JSON.stringify({ save: { y: 2 }, updatedAt: 99 }))]);
    stream.method = 'PUT'; stream.headers = hdr({ authorization: `Bearer ${r.json.token}` }); stream.url = `/api/accounts/${r.json.id}`; stream.query = { id: r.json.id };
    const p = await run(makeHandler(true, d), stream);
    expect(p.status).toBe(200);
    expect(p.json.saved).toBe(true);
  });
  it('thân chuỗi/Buffer JSON được nhận; chuỗi hỏng → 400; getter ném → 400; quá 512KB → 413', async () => {
    const h = makeHandler(false, deps());
    expect((await run(h, { method: 'POST', headers: hdr(), url: '/api/accounts', body: '{"name":"A"}' })).status).toBe(201);
    expect((await run(h, { method: 'POST', headers: hdr(), url: '/api/accounts', body: Buffer.from('{"name":"B"}') })).status).toBe(201);
    expect((await run(h, { method: 'POST', headers: hdr(), url: '/api/accounts', body: '{hỏng' })).status).toBe(400);
    const bad: any = { method: 'POST', headers: hdr(), url: '/api/accounts', readableEnded: true };
    Object.defineProperty(bad, 'body', { get() { throw new Error('Invalid JSON'); } });
    expect((await run(h, bad)).status).toBe(400);
    expect((await run(h, { method: 'POST', headers: hdr(), url: '/api/accounts', body: { name: 'C', save: { z: 'z'.repeat(600 * 1024) } } })).status).toBe(413);
  });
  it('IP lấy từ x-forwarded-for (phần tử đầu) rồi x-real-ip: khoá theo IP đó', async () => {
    expect(vercelClientIp({ headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' } })).toBe('1.2.3.4');
    expect(vercelClientIp({ headers: { 'x-real-ip': '9.9.9.9' } })).toBe('9.9.9.9');
    const get = makeHandler(true, deps());
    const q = { url: '/api/accounts/Z0000', query: { id: 'Z0000' }, method: 'GET' };
    for (let i = 0; i < 10; i++) await run(get, { ...q, headers: hdr({ 'x-forwarded-for': '4.4.4.4' }) });
    expect((await run(get, { ...q, headers: hdr({ 'x-forwarded-for': '4.4.4.4, 1.1.1.1' }) })).status).toBe(429);
    expect((await run(get, { ...q, headers: hdr({ 'x-forwarded-for': '4.4.4.5' }) })).status).toBe(404);
  });
  it('CORS: OPTIONS 204; origin lạ 403; không Origin được nhận; localhost & cùng host được nhận', async () => {
    const h = makeHandler(false, deps());
    const o = await run(h, { method: 'OPTIONS', headers: hdr(), url: '/api/accounts' });
    expect(o.status).toBe(204);
    expect(o.headers['Access-Control-Allow-Methods']).toContain('PUT');
    expect((await run(h, { method: 'POST', headers: hdr({ origin: 'https://evil.example' }), url: '/api/accounts', body: { name: 'A' } })).status).toBe(403);
    const noOrigin: any = hdr(); delete noOrigin.origin;
    expect((await run(h, { method: 'OPTIONS', headers: noOrigin, url: '/api/accounts' })).status).toBe(204);
    const ok = makeOriginAllowed({});
    expect(ok('http://localhost:5173', { headers: {} })).toBe(true);
    expect(ok('https://preview-abc.vercel.app', { headers: { host: 'preview-abc.vercel.app' } })).toBe(true);
    expect(ok('https://preview-abc.vercel.app', { headers: { host: 'other' } })).toBe(false);
  });
  it('trần chỉnh được bằng env', async () => {
    expect(limitsFromEnv({ ACCOUNTS_MAX: '5', ACCOUNTS_MAX_MB: '2', ACCOUNTS_REG_PER_MIN: '3', ACCOUNTS_REG_PER_HOUR: 'x' })).toEqual({ maxAccounts: 5, maxTotalBytes: 2 * 1024 * 1024, registerPerMin: 3 });
    const h = makeHandler(false, { store: memoryStore(), env: { ACCOUNTS_MAX: '1' } });
    expect((await run(h, { method: 'POST', headers: hdr(), url: '/api/accounts', body: { name: 'A' } })).status).toBe(201);
    expect((await run(h, { method: 'POST', headers: hdr(), url: '/api/accounts', body: { name: 'A' } })).status).toBe(503);
  });
  it('phương thức sai → 405', async () => {
    const h = makeHandler(false, deps());
    expect((await run(h, { method: 'GET', headers: hdr(), url: '/api/accounts' })).status).toBe(405);
  });
});

describe('ACC-08: Origin LAN', () => {
  it('nhận http://IP nội bộ, chặn IP công khai và https lạ', async () => {
    const { makeOriginAllowed } = await import('./vercel-accounts.mjs');
    const ok = makeOriginAllowed({});
    for (const o of ['http://192.168.1.113:4174', 'http://10.1.2.3:4174', 'http://172.16.0.9', 'http://100.77.36.118:4174']) expect(ok(o, { headers: {} })).toBe(true);
    for (const o of ['http://8.8.8.8:4174', 'http://172.32.0.1', 'https://evil.example', 'http://192.168.1.1.evil.com']) expect(ok(o, { headers: {} })).toBe(false);
  });
});
