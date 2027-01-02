// Test API tài khoản User ID (ACC-02/03). Xem Docs/platform/ACCOUNT-API.md.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { idLetter } from './accounts.mjs';
import { startRelayServer, type RelayServer } from './relay-server.mjs';

const ORIGIN = 'https://me-cung-anh-sang.vercel.app';
let srv: RelayServer;
let dir: string;
let clock: number;
let base: string;
const made: string[] = []; // mọi thư mục của lượt này, để dọn

async function boot(accountOpts: Record<string, unknown> = {}) {
  made.push((dir = mkdtempSync(join(tmpdir(), 'acc-test-'))));
  clock = 1_000_000;
  srv = await startRelayServer({ port: 0, host: '127.0.0.1', allowedOrigins: [ORIGIN], accountsDir: dir, accountOpts: { now: () => clock, ...accountOpts } });
  base = `http://127.0.0.1:${srv.port}/api/accounts`;
}
beforeEach(() => boot());
afterEach(async () => {
  await srv.close();
  for (const d of made) rmSync(d, { recursive: true, force: true }); // chạy cả khi bài đỏ
});
afterAll(() => expect(made.filter((d) => existsSync(d)), 'thư mục acc-test-* còn lại').toEqual([]));

const call = (path: string, method = 'GET', body?: unknown, o: { origin?: string | null; ip?: string; raw?: string; token?: string } = {}) =>
  fetch(base + path, {
    method,
    headers: {
      ...(o.origin === null ? {} : { Origin: o.origin ?? ORIGIN }),
      'Fly-Client-IP': o.ip ?? '2.2.2.2',
      'Content-Type': 'application/json',
      ...(o.token ? { Authorization: `Bearer ${o.token}` } : {}),
    },
    body: o.raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
const put = (id: string, token: string | undefined, body: unknown, ip = '2.2.2.2') => call(`/${id}`, 'PUT', body, { ip, token });
const reg = async (name: string, extra: object = {}, ip = '2.2.2.2') => {
  const r = await call('', 'POST', { name, ...extra }, { ip });
  return { status: r.status, body: (await r.json()) as any };
};

describe('đăng ký', () => {
  it('cấp ID đúng mẫu, chữ đầu bỏ dấu', async () => {
    await srv.close();
    await boot({ registerPerMin: 100 });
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
    await boot({ registerPerMin: 100000, registerPerHour: 100000 });
    const ids = new Set<string>();
    for (let i = 0; i < 500; i++) ids.add((await reg('Kem')).body.id);
    expect(ids.size).toBe(500);
  });
  it('hết số của chữ đó thì báo letter_full', async () => {
    await srv.close();
    await boot({ registerPerMin: 100000, maxAccounts: 100000 });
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
  it('chỉ lưu tên + ID + save + updatedAt + băm token, không có IP', async () => {
    const r = await reg('Kem', { save: { lv: 3 }, updatedAt: 500 }, '9.8.7.6');
    const files = readdirSync(dir);
    expect(files).toEqual([`${r.body.id}.json`]);
    const raw = readFileSync(join(dir, files[0]), 'utf8');
    expect(Object.keys(JSON.parse(raw)).sort()).toEqual(['id', 'name', 'save', 'tokens', 'updatedAt']);
    expect(raw).not.toContain(r.body.token); // chỉ lưu băm
    expect(raw).not.toContain('9.8.7.6');
  });
});

describe('GET / PUT save', () => {
  it('đăng ký kèm save rồi GET lại đúng', async () => {
    const { body } = await reg('Kem', { save: { lv: 3 }, updatedAt: 500 });
    const g = await (await call(`/${body.id}`)).json();
    expect(g).toMatchObject({ id: body.id, name: 'Kem', save: { lv: 3 }, updatedAt: 500 });
  });
  it('ID gõ thường vẫn tìm được', async () => {
    const { body } = await reg('Kem', { save: { a: 1 }, updatedAt: 5 });
    expect((await call(`/${body.id.toLowerCase()}`)).status).toBe(200);
  });
  it('PUT bản mới hơn thắng; bản cũ hơn không ghi đè và trả bản hiện có', async () => {
    const { body } = await reg('Kem', { save: { v: 'a' }, updatedAt: 100 });
    let r = await (await put(body.id, body.token, { save: { v: 'b' }, updatedAt: 200 })).json();
    expect(r).toMatchObject({ saved: true, updatedAt: 200 });
    r = await (await put(body.id, body.token, { save: { v: 'old' }, updatedAt: 150 })).json();
    expect(r.saved).toBe(false);
    expect(r.save).toEqual({ v: 'b' });
    expect(r.updatedAt).toBe(200);
    r = await (await put(body.id, body.token, { save: { v: 'same' }, updatedAt: 200 })).json();
    expect(r.saved).toBe(false);
    expect((await (await call(`/${body.id}`)).json()).save).toEqual({ v: 'b' });
  });
  it('PUT thiếu updatedAt hoặc save sai bị từ chối', async () => {
    const { body } = await reg('Kem');
    expect((await put(body.id, body.token, { save: {} })).status).toBe(400);
    expect((await put(body.id, body.token, { updatedAt: 5, save: [1] })).status).toBe(400);
  });
  it('quá cỡ bị từ chối (đăng ký và PUT)', async () => {
    const big = { blob: 'x'.repeat(600 * 1024) };
    expect((await reg('Kem', { save: big }).catch(() => ({ status: 413 }))).status).toBe(413); // server ngắt kết nối sau 413: client có thể thấy EPIPE
    const { body } = await reg('Kem');
    const huge = { blob: 'x'.repeat(4 * 1024 * 1024) }; // PUT nhận thân thường tới 4 MB (K-260101-451)
    expect((await put(body.id, body.token, { save: huge, updatedAt: 9 }).catch(() => ({ status: 413 }))).status).toBe(413);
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

describe('ACC-04 · token thiết bị (A-1)', () => {
  it('POST và GET ?login=1 trả token 128 bit; đăng nhập mới thu hồi token cũ (một phiên mỗi ID)', async () => {
    const { body } = await reg('Kem', { save: { v: 1 }, updatedAt: 10 });
    expect(body.token).toMatch(/^[0-9a-f]{32}$/);
    const g = await (await call(`/${body.id}?login=1`)).json();
    expect(g.token).toMatch(/^[0-9a-f]{32}$/);
    expect(g.token).not.toBe(body.token);
    expect((await put(body.id, g.token, { save: { v: 2 }, updatedAt: 20 })).status).toBe(200);
    const old = await put(body.id, body.token, { save: { v: 3 }, updatedAt: 30 });
    expect(old.status).toBe(409);
    expect(await old.json()).toEqual({ error: 'session_replaced' });
    expect((await (await call(`/${body.id}`)).json()).save).toEqual({ v: 2 });
  });
  it('PUT thiếu / sai token / token của ID khác → 404 trung tính, không ghi', async () => {
    const a = (await reg('Kem', { save: { v: 'a' }, updatedAt: 10 })).body;
    const b = (await reg('Sua', { save: { v: 'b' }, updatedAt: 10 })).body;
    for (const tok of [undefined, 'x']) {
      const r = await put(a.id, tok, { save: { v: 'hack' }, updatedAt: 9e12 });
      expect(r.status).toBe(404);
      expect(await r.json()).toEqual({ error: 'not_found' });
    }
    for (const tok of ['0'.repeat(32), b.token]) {
      const r = await put(a.id, tok, { save: { v: 'hack' }, updatedAt: 9e12 });
      expect(r.status).toBe(409);
      expect(await r.json()).toEqual({ error: 'session_replaced' });
    }
    expect((await (await call(`/${a.id}`)).json()).save).toEqual({ v: 'a' });
  });
  it('đoán sai ID 10 lần → khoá IP; PUT token cũ/sai trên ID có thật KHÔNG tính là đoán sai (R4)', async () => {
    const a = (await reg('Kem')).body;
    for (let i = 0; i < 20; i++) await put(a.id, '0'.repeat(32), { save: {}, updatedAt: 1 }, '8.8.4.4');
    expect((await call(`/${a.id}`, 'GET', undefined, { ip: '8.8.4.4' })).status).toBe(200);
    for (let i = 0; i < 10; i++) await call('/Z0000', 'GET', undefined, { ip: '8.8.8.8' });
    expect((await call(`/${a.id}`, 'GET', undefined, { ip: '8.8.8.8' })).status).toBe(429);
  });
  it('token cũ của nhiều lần đăng nhập đều bị thu hồi: chỉ token cuối còn dùng, tệp giữ đúng 1 băm', async () => {
    const a = (await reg('Kem', { save: {}, updatedAt: 1 })).body;
    const toks = [a.token];
    for (let i = 0; i < 5; i++) toks.push((await (await call(`/${a.id}?login=1`)).json()).token);
    for (const t of toks.slice(0, -1)) expect((await put(a.id, t, { save: {}, updatedAt: 2 })).status).toBe(409);
    expect((await put(a.id, toks[5], { save: {}, updatedAt: 2 })).status).toBe(200);
    const raw = JSON.parse(readFileSync(join(dir, `${a.id}.json`), 'utf8'));
    expect(raw.tokens).toHaveLength(1);
  });
  it('tệp cũ chưa có token: GET vẫn vào được và nhận token', async () => {
    const { writeFileSync } = await import('node:fs');
    writeFileSync(join(dir, 'K0001.json'), JSON.stringify({ id: 'K0001', name: 'Cu', save: { z: 1 }, updatedAt: 5 }));
    const g = await (await call('/K0001?login=1')).json();
    expect(g.save).toEqual({ z: 1 });
    expect((await put('K0001', g.token, { save: { z: 2 }, updatedAt: 6 })).status).toBe(200);
  });
  it('preflight cho phép header Authorization', async () => {
    const p = await fetch(base, { method: 'OPTIONS', headers: { Origin: ORIGIN } });
    expect(p.headers.get('access-control-allow-headers')).toContain('Authorization');
  });
});

describe('ACC-04 · kẹp updatedAt (A-1.3)', () => {
  it('PUT với updatedAt tương lai xa bị kẹp ≤ giờ máy chủ + 5 phút; bản thật sau đó vẫn thắng được khi ở trước mốc đó', async () => {
    const a = (await reg('Kem', { save: { v: 0 }, updatedAt: 1 })).body;
    const r = await (await put(a.id, a.token, { save: { v: 'x' }, updatedAt: 9e15 })).json();
    expect(r.saved).toBe(true);
    expect(r.updatedAt).toBe(clock + 5 * 60_000);
    clock += 10 * 60_000; // sau 10 phút, bản thật mới hơn mốc kẹp
    const r2 = await (await put(a.id, a.token, { save: { v: 'real' }, updatedAt: clock })).json();
    expect(r2.saved).toBe(true);
  });
  it('POST với updatedAt tương lai cũng bị kẹp', async () => {
    const { body } = await reg('Kem', { save: {}, updatedAt: 9e15 });
    expect(body.updatedAt).toBe(clock + 5 * 60_000);
  });
});

describe('ACC-04 · khoá /64 và toàn cục (A-2)', () => {
  it('IPv6 cùng /64 dùng chung bộ đếm; /64 khác không bị ảnh hưởng', async () => {
    const { body } = await reg('Kem');
    for (let i = 0; i < 10; i++) await call('/Q0000', 'GET', undefined, { ip: `2001:db8:1:2:${i}:aaaa::${i + 1}` });
    expect((await call(`/${body.id}`, 'GET', undefined, { ip: '2001:db8:1:2:ffff:1:2:3' })).status).toBe(429);
    expect((await call(`/${body.id}`, 'GET', undefined, { ip: '2001:db8:1:3::1' })).status).toBe(200);
  });
  it('ipKey: nén :: và ::ffff:v4', async () => {
    const { ipKey } = await import('./accounts.mjs');
    expect(ipKey('2001:db8::1')).toBe(ipKey('2001:0db8:0:0:5:6:7:8'));
    expect(ipKey('::ffff:1.2.3.4')).toBe('1.2.3.4');
    expect(ipKey('1.2.3.4')).toBe('1.2.3.4');
  });
  it('≥ 100 sai/phút từ nhiều IP → mọi GET/PUT 429; hết phút thì bình thường', async () => {
    const { body } = await reg('Kem');
    for (let i = 0; i < 100; i++) await call('/Q0000', 'GET', undefined, { ip: `10.0.${Math.floor(i / 250)}.${i % 250}` });
    expect((await call(`/${body.id}`, 'GET', undefined, { ip: '3.3.3.3' })).status).toBe(429);
    clock += 61_000;
    expect((await call(`/${body.id}`, 'GET', undefined, { ip: '3.3.3.3' })).status).toBe(200);
  });
  it('ID lỗi mã hoá URL → 404 trung tính, không 500', async () => {
    const r = await call('/%E0%A4%A', 'GET', undefined, { ip: '1.1.1.1' });
    expect(r.status).toBe(404);
  });
});

describe('ACC-04 · trần toàn cục (A-3)', () => {
  it('vượt số tài khoản → 503 full', async () => {
    await srv.close();
    await boot({ maxAccounts: 3, registerPerMin: 100 });
    for (let i = 0; i < 3; i++) expect((await reg('Kem')).status).toBe(201);
    const r = await reg('Kem');
    expect(r.status).toBe(503);
    expect(r.body).toEqual({ error: 'full' });
  });
  it('vượt dung lượng → 503 full (POST) và PUT làm phình thêm cũng 503', async () => {
    await srv.close();
    await boot({ maxTotalBytes: 2000, registerPerMin: 100 });
    const a = (await reg('Kem', { save: {}, updatedAt: 1 })).body;
    const r = await put(a.id, a.token, { save: { blob: 'x'.repeat(3000) }, updatedAt: 2 });
    expect(r.status).toBe(503);
    await srv.close();
    await boot({ maxTotalBytes: 600, registerPerMin: 100 }); // chỗ cho đúng một bản ~540 byte: đăng ký cũng không được lố trần (K-260101-03)
    expect((await reg('Kem', { save: { blob: 'x'.repeat(400) } })).status).toBe(201);
    expect((await reg('Kem')).status).toBe(503);
  });
  it('vượt 200 đăng ký/giờ → 503; sau 1 giờ đăng ký lại được', async () => {
    await srv.close();
    await boot({ registerPerHour: 4, registerPerMin: 100 });
    for (let i = 0; i < 4; i++) expect((await reg('Kem')).status).toBe(201);
    expect((await reg('Kem')).status).toBe(503);
    clock += 3_600_001;
    expect((await reg('Kem')).status).toBe(201);
  });
  it('mặc định: trần 2 000 tài khoản / 500 MB / 200 đăng ký mỗi giờ', async () => {
    // 200/giờ là trần chặt nhất trong thử nghiệm nhanh: 200 đăng ký rải nhiều IP thành công, cái thứ 201 là 503.
    await srv.close();
    await boot({ registerPerMin: 100000 });
    for (let i = 0; i < 200; i++) expect((await reg('Kem')).status).toBe(201);
    expect((await reg('Kem')).status).toBe(503);
  }, 60_000);
});

describe('ACC-04 · PUT đồng thời (A-4)', () => {
  it('hai PUT song song: bản updatedAt lớn hơn luôn là bản còn lại', async () => {
    const a = (await reg('Kem', { save: { v: 0 }, updatedAt: 1 })).body;
    const [x, y] = await Promise.all([
      put(a.id, a.token, { save: { v: 'new' }, updatedAt: 500 }),
      put(a.id, a.token, { save: { v: 'old' }, updatedAt: 100 }),
    ]);
    expect([x.status, y.status]).toEqual([200, 200]);
    expect((await (await call(`/${a.id}`)).json()).save).toEqual({ v: 'new' });
  });
});

describe('R3 · relay internet không có ACCOUNTS_DIR', () => {
  it('/api/accounts trả 404, không lưu RAM; /healthz vẫn sống', async () => {
    await srv.close();
    const s2 = await startRelayServer({ port: 0, host: '127.0.0.1', allowedOrigins: [ORIGIN] });
    try {
      const b = `http://127.0.0.1:${s2.port}`;
      const h = { Origin: ORIGIN, 'Content-Type': 'application/json' };
      expect((await fetch(`${b}/api/accounts`, { method: 'POST', headers: h, body: '{"name":"Kem"}' })).status).toBe(404);
      expect((await fetch(`${b}/api/accounts/K0001`, { headers: h })).status).toBe(404);
      expect((await fetch(`${b}/healthz`)).status).toBe(200);
    } finally { await s2.close(); }
  });
});
