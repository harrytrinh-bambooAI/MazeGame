// Test API tài khoản User ID (ACC-02/03). Xem Docs/platform/ACCOUNT-API.md.
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { idLetter } from './accounts.mjs';
import { startRelayServer, type RelayServer } from './relay-server.mjs';

const ORIGIN = 'https://me-cung-anh-sang.vercel.app';
let srv: RelayServer;
let dir: string;
let clock: number;
let base: string;

async function boot(accountOpts: Record<string, unknown> = {}) {
  dir = mkdtempSync(join(tmpdir(), 'acc-test-'));
  clock = 1_000_000;
  srv = await startRelayServer({ port: 0, host: '127.0.0.1', allowedOrigins: [ORIGIN], accountsDir: dir, accountOpts: { now: () => clock, ...accountOpts } });
  base = `http://127.0.0.1:${srv.port}/api/accounts`;
}
beforeEach(() => boot());
afterEach(() => srv.close());

const call = (path: string, method = 'GET', body?: unknown, o: { origin?: string | null; ip?: string; raw?: string } = {}) =>
  fetch(base + path, {
    method,
    headers: {
      ...(o.origin === null ? {} : { Origin: o.origin ?? ORIGIN }),
      'Fly-Client-IP': o.ip ?? '2.2.2.2',
      'Content-Type': 'application/json',
    },
    body: o.raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
const reg = async (name: string, extra: object = {}, ip = '2.2.2.2') => {
  const r = await call('', 'POST', { name, ...extra }, { ip });
  return { status: r.status, body: (await r.json()) as any };
};

describe('đăng ký', () => {
  it('cấp ID đúng mẫu, chữ đầu bỏ dấu', async () => {
    for (const [name, letter] of [['Kem', 'K'], ['Đào', 'D'], ['Ánh', 'A'], ['  sữa', 'S'], ['123', 'B'], ['😀', 'B']] as const) {
      const r = await reg(name);
      expect(r.status).toBe(201);
      expect(r.body.id).toMatch(/^[A-Z]\d{4}$/);
      expect(r.body.id[0]).toBe(letter);
    }
    expect(idLetter('Ơn')).toBe('O');
  });
  it('không trùng qua 500 lần đăng ký cùng chữ', async () => {
    await srv.close();
    await boot({ registerPerMin: 100000 });
    const ids = new Set<string>();
    for (let i = 0; i < 500; i++) ids.add((await reg('Kem')).body.id);
    expect(ids.size).toBe(500);
  });
  it('hết số của chữ đó thì báo letter_full', async () => {
    await srv.close();
    await boot({ registerPerMin: 100000 });
    const { writeFileSync } = await import('node:fs');
    for (let i = 0; i < 10000; i++) writeFileSync(join(dir, `Z${String(i).padStart(4, '0')}.json`), '{}');
    const r = await reg('Zed');
    expect(r.status).toBe(409);
    expect(r.body.error).toBe('letter_full');
  });
  it('tên rỗng hoặc save sai kiểu bị từ chối', async () => {
    expect((await reg('   ')).status).toBe(400);
    expect((await reg('Kem', { save: 'x' })).status).toBe(400);
    expect((await call('', 'POST', undefined, { raw: '{bad' })).status).toBe(400);
  });
  it('chỉ lưu tên + ID + save + updatedAt, không có IP', async () => {
    const r = await reg('Kem', { save: { lv: 3 }, updatedAt: 500 }, '9.8.7.6');
    const files = readdirSync(dir);
    expect(files).toEqual([`${r.body.id}.json`]);
    const raw = readFileSync(join(dir, files[0]), 'utf8');
    expect(Object.keys(JSON.parse(raw)).sort()).toEqual(['id', 'name', 'save', 'updatedAt']);
    expect(raw).not.toContain('9.8.7.6');
  });
});

describe('GET / PUT save', () => {
  it('đăng ký kèm save rồi GET lại đúng', async () => {
    const { body } = await reg('Kem', { save: { lv: 3 }, updatedAt: 500 });
    const g = await (await call(`/${body.id}`)).json();
    expect(g).toEqual({ id: body.id, name: 'Kem', save: { lv: 3 }, updatedAt: 500 });
  });
  it('ID gõ thường vẫn tìm được', async () => {
    const { body } = await reg('Kem', { save: { a: 1 }, updatedAt: 5 });
    expect((await call(`/${body.id.toLowerCase()}`)).status).toBe(200);
  });
  it('PUT bản mới hơn thắng; bản cũ hơn không ghi đè và trả bản hiện có', async () => {
    const { body } = await reg('Kem', { save: { v: 'a' }, updatedAt: 100 });
    let r = await (await call(`/${body.id}`, 'PUT', { save: { v: 'b' }, updatedAt: 200 })).json();
    expect(r).toEqual({ saved: true, updatedAt: 200 });
    r = await (await call(`/${body.id}`, 'PUT', { save: { v: 'old' }, updatedAt: 150 })).json();
    expect(r.saved).toBe(false);
    expect(r.save).toEqual({ v: 'b' });
    expect(r.updatedAt).toBe(200);
    r = await (await call(`/${body.id}`, 'PUT', { save: { v: 'same' }, updatedAt: 200 })).json();
    expect(r.saved).toBe(false);
    expect((await (await call(`/${body.id}`)).json()).save).toEqual({ v: 'b' });
  });
  it('PUT thiếu updatedAt hoặc save sai bị từ chối', async () => {
    const { body } = await reg('Kem');
    expect((await call(`/${body.id}`, 'PUT', { save: {} })).status).toBe(400);
    expect((await call(`/${body.id}`, 'PUT', { updatedAt: 5, save: [1] })).status).toBe(400);
  });
  it('quá cỡ bị từ chối (đăng ký và PUT)', async () => {
    const big = { blob: 'x'.repeat(600 * 1024) };
    expect((await reg('Kem', { save: big })).status).toBe(413);
    const { body } = await reg('Kem');
    expect((await call(`/${body.id}`, 'PUT', { save: big, updatedAt: 9 }).catch(() => ({ status: 413 }))).status).toBe(413);
    expect((await (await call(`/${body.id}`)).json()).save).toBeNull();
  });
});

describe('chống đoán ID', () => {
  it('sai 10 lần/phút/IP → khoá 5 phút, lỗi trung tính, IP khác không ảnh hưởng', async () => {
    const { body } = await reg('Kem', { save: { a: 1 }, updatedAt: 1 });
    for (let i = 0; i < 10; i++) {
      const r = await call('/Q0000', 'GET', undefined, { ip: '6.6.6.6' });
      expect(r.status).toBe(404);
      expect(await r.json()).toEqual({ error: 'not_found' });
    }
    // đã khoá: ngay cả ID đúng cũng bị chặn
    let r = await call(`/${body.id}`, 'GET', undefined, { ip: '6.6.6.6' });
    expect(r.status).toBe(429);
    expect(await r.json()).toEqual({ error: 'try_later' });
    expect((await call(`/${body.id}`, 'GET', undefined, { ip: '7.7.7.7' })).status).toBe(200);
    clock += 4 * 60_000;
    expect((await call(`/${body.id}`, 'GET', undefined, { ip: '6.6.6.6' })).status).toBe(429);
    clock += 61_000;
    r = await call(`/${body.id}`, 'GET', undefined, { ip: '6.6.6.6' });
    expect(r.status).toBe(200);
  });
  it('sai rải rác quá 1 phút thì không khoá', async () => {
    for (let i = 0; i < 15; i++) {
      expect((await call('/Q0000', 'GET', undefined, { ip: '5.5.5.5' })).status).toBe(404);
      clock += 10_000;
    }
  });
  it('ID sai mẫu cũng tính là lần đoán sai', async () => {
    for (let i = 0; i < 10; i++) await call('/abc', 'GET', undefined, { ip: '4.4.4.4' });
    expect((await call('/Q0000', 'GET', undefined, { ip: '4.4.4.4' })).status).toBe(429);
  });
});

describe('Origin và CORS', () => {
  it('Origin lạ hoặc thiếu Origin bị chặn', async () => {
    expect((await call('', 'POST', { name: 'Kem' }, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await call('/K0000', 'GET', undefined, { origin: null })).status).toBe(403);
    expect(readdirSync(dir)).toEqual([]);
  });
  it('Origin Vercel được CORS; preflight OPTIONS ok', async () => {
    const r = await call('', 'POST', { name: 'Kem' });
    expect(r.headers.get('access-control-allow-origin')).toBe(ORIGIN);
    const p = await fetch(base, { method: 'OPTIONS', headers: { Origin: ORIGIN, 'Access-Control-Request-Method': 'PUT' } });
    expect(p.status).toBe(204);
    expect(p.headers.get('access-control-allow-methods')).toContain('PUT');
    const bad = await fetch(base, { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } });
    expect(bad.status).toBe(403);
    expect(bad.headers.get('access-control-allow-origin')).toBeNull();
  });
});
