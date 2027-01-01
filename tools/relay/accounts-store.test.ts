// Test kho tài khoản (ACC-06/07): lõi chạy trên memoryStore và redisStore (fetch giả mô phỏng Upstash REST).
import { createHash } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createAccountApi } from './accounts.mjs';
import { fileStore, memoryStore, redisEnv, redisStore } from './accounts-store.mjs';

/** Upstash giả: /pipeline nhận mảng lệnh. Hỗ trợ GET SET(NX,XX,PX) INCR INCRBY PEXPIRE(NX) RPUSH LTRIM LRANGE. Mỗi gói lệnh chờ một nhịp bất đồng bộ (mô phỏng mạng) để lộ lỗi đua. Ghi lại lệnh và Authorization. */
function fakeUpstash(now: () => number) {
  const kv = new Map<string, { v: string; exp: number }>();
  const lists = new Map<string, string[]>();
  const log: string[][] = [];
  const auths: string[] = [];
  const live = (k: string) => { const e = kv.get(k); if (e && e.exp <= now()) { kv.delete(k); return undefined; } return e; };
  const run = (c: (string | number)[]): unknown => {
    const op = String(c[0]).toUpperCase();
    const k = String(c[1]);
    log.push(c.map(String));
    switch (op) {
      case 'GET': return live(k)?.v ?? null;
      case 'GETRANGE': { const b = Buffer.from(live(k)?.v ?? ''); return b.subarray(Math.max(0, b.length + Number(c[2]))).toString(); }
      case 'SET': {
        const up = c.map((x) => String(x).toUpperCase());
        if (up.includes('NX') && live(k)) return null;
        if (up.includes('XX') && !live(k)) return null;
        const pxi = up.indexOf('PX');
        kv.set(k, { v: String(c[2]), exp: pxi > 0 ? now() + Number(c[pxi + 1]) : Infinity });
        return 'OK';
      }
      case 'INCR': case 'INCRBY': {
        const e = live(k);
        const n = Number(e?.v ?? 0) + (op === 'INCR' ? 1 : Number(c[2]));
        kv.set(k, { v: String(n), exp: e?.exp ?? Infinity });
        return n;
      }
      case 'PEXPIRE': {
        const e = live(k);
        if (!e) return 0;
        if (String(c[3]).toUpperCase() === 'NX' && e.exp !== Infinity) return 0;
        e.exp = now() + Number(c[2]);
        return 1;
      }
      case 'RPUSH': { const l = lists.get(k) ?? []; l.push(...c.slice(2).map(String)); lists.set(k, l); return l.length; }
      case 'LTRIM': { const l = lists.get(k) ?? []; const a = Number(c[2]); lists.set(k, l.slice(a < 0 ? Math.max(0, l.length + a) : a)); return 'OK'; }
      case 'LRANGE': return [...(lists.get(k) ?? [])];
      // Mô phỏng script "ghi nếu bản đang giữ chưa đổi": EVAL script 2 khoáBản khoáDungLượng sha1 bảnMới chênh
      case 'EVAL': {
        expect(k).toContain('redis.sha1hex');
        const [key, bytes, sum, val, delta] = c.slice(3).map(String) as [string, string, string, string, string];
        const cur = live(key)?.v;
        if (cur === undefined || createHash('sha1').update(cur).digest('hex') !== sum) return 0;
        kv.set(key, { v: val, exp: Infinity });
        kv.set(bytes, { v: String(Number(live(bytes)?.v ?? 0) + Number(delta)), exp: Infinity });
        return 1;
      }
      default: throw new Error('lệnh lạ ' + op);
    }
  };
  /** `gate.hold`: gói lệnh khớp thì đứng chờ ngoài cửa (máy khác ghi xen vào), một lần. */
  const gate: { hold?: (cmds: string) => Promise<void> | undefined; denyEval?: 'error' | 'network' | 'http' } = {};
  const fetch = (async (url: string, init: any) => {
    auths.push(init.headers.Authorization);
    await Promise.resolve();
    await gate.hold?.(String(init.body));
    expect(url.endsWith('/pipeline')).toBe(true);
    const cmds = JSON.parse(init.body) as any[];
    const isEval = cmds.some((c) => c[0] === 'EVAL');
    if (isEval && gate.denyEval === 'network') throw new Error('ECONNRESET');
    if (isEval && gate.denyEval === 'http') return { ok: false, json: async () => ({}) };
    // Nhà cung cấp từ chối lệnh: trả {error} cho riêng lệnh đó; câu lỗi thật có thể lặp lại tham số.
    const out = cmds.map((c) => (c[0] === 'EVAL' && gate.denyEval ? { error: `NOPERM no permission to run 'eval' ${c.slice(2).join(' ')}` } : { result: run(c) }));
    return { ok: true, json: async () => out };
  }) as unknown as typeof globalThis.fetch;
  return { fetch, kv, lists, log, auths, gate };
}

function fakeRes() {
  const r: any = { status: 0, headers: {} as Record<string, string>, body: '' };
  r.writeHead = (s: number, h: Record<string, string>) => { r.status = s; r.headers = h; };
  r.end = (b?: string) => { r.body = b ?? ''; };
  return r;
}
const mkReq = (method: string, ip: string, body?: unknown, extra: Record<string, string> = {}) =>
  ({ method, headers: { origin: 'https://me-cung-anh-sang.vercel.app', 'x-ip': ip, ...extra }, body, readableEnded: true }) as any;
const common = { originAllowed: () => true, clientIp: (req: any) => req.headers['x-ip'], allowedOrigins: [] as string[] };
async function call(api: any, method: string, path: string, ip: string, body?: unknown, extra?: Record<string, string>) {
  const res = fakeRes();
  const req = mkReq(method, ip, body, extra);
  req.url = path; // có thể kèm ?login=1 (đường dẫn truyền vào handle là phần trước dấu ?)
  await api.handle(req, res, path.split('?')[0]);
  return { status: res.status as number, body: res.body ? JSON.parse(res.body) : null };
}

describe.each([
  ['memoryStore', (now: () => number) => ({ store: memoryStore({ now }), extra: null as any })],
  ['redisStore', (now: () => number) => { const f = fakeUpstash(now); return { store: redisStore({ url: 'https://x.upstash.io', token: 'SECRET-TOKEN', fetch: f.fetch }), extra: f }; }],
] as const)('lõi tài khoản trên %s', (_name, make) => {
  const boot = (o: Record<string, unknown> = {}) => {
    let clock = 1_000_000;
    const { store, extra } = make(() => clock);
    const api = createAccountApi({ ...common, store, now: () => clock, ...o });
    return { api, extra, tick: (ms: number) => { clock += ms; } };
  };

  it('đăng ký → GET lấy token mới → PUT lưu, thua bản cũ hơn', async () => {
    const { api } = boot();
    const r = await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'Kem', save: { a: 1 }, updatedAt: 10 });
    expect(r.status).toBe(201);
    expect(r.body.id).toMatch(/^K\d{4}$/);
    const g = await call(api, 'GET', `/api/accounts/${r.body.id}?login=1`, '1.1.1.1');
    expect(g.body.save).toEqual({ a: 1 });
    expect(g.body.token).not.toBe(r.body.token);
    const auth = { authorization: `Bearer ${g.body.token}` };
    expect((await call(api, 'PUT', `/api/accounts/${r.body.id}`, '1.1.1.1', { save: { a: 2 }, updatedAt: 20 }, auth)).body.saved).toBe(true);
    const old = await call(api, 'PUT', `/api/accounts/${r.body.id}`, '1.1.1.1', { save: { a: 3 }, updatedAt: 5 }, auth);
    expect(old.body.saved).toBe(false);
    expect(old.body.save).toEqual({ a: 2 });
  });
  // ---- Sửa theo REVIEW-ACC-VERCEL-01 (R2, R4, muối IP) ----
  it('R2: đăng nhập song song với PUT: không mất save, đúng MỘT token còn sống (một phiên mỗi ID)', async () => {
    const { api } = boot();
    const r = await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'Kem', save: { v: 0 }, updatedAt: 10 });
    const id = r.body.id;
    const auth = { authorization: `Bearer ${r.body.token}` };
    const out = await Promise.all([
      call(api, 'GET', `/api/accounts/${id}?login=1`, '1.1.1.2'),
      call(api, 'PUT', `/api/accounts/${id}`, '1.1.1.1', { save: { v: 1 }, updatedAt: 20 }, auth),
      call(api, 'GET', `/api/accounts/${id}?login=1`, '1.1.1.3'),
      call(api, 'GET', `/api/accounts/${id}?login=1`, '1.1.1.4'),
    ]);
    expect([200, 409]).toContain(out[1].status);
    const tokens = [r.body.token, out[0].body.token, out[2].body.token, out[3].body.token];
    let alive = 0;
    for (const t of tokens) {
      const p = await call(api, 'PUT', `/api/accounts/${id}`, '1.1.1.1', { save: { v: 2 }, updatedAt: 30 }, { authorization: `Bearer ${t}` });
      if (p.status === 200) alive++;
      else expect(p.status).toBe(409);
    }
    expect(alive).toBe(1);
  });
  it('R4: toàn cục bị chặn → ID-only GET và đoán ID bị 429, nhưng PUT/GET có token đúng vẫn qua', async () => {
    const { api } = boot({ globalFailsPerMin: 3 });
    const r = await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'Kem', save: { v: 0 }, updatedAt: 10 });
    const id = r.body.id;
    const auth = { authorization: `Bearer ${r.body.token}` };
    for (let i = 0; i < 3; i++) expect((await call(api, 'GET', '/api/accounts/Z0000', `9.9.9.${i}`)).status).toBe(404);
    expect((await call(api, 'GET', '/api/accounts/Z0000', '9.9.9.50')).status).toBe(429);
    expect((await call(api, 'GET', `/api/accounts/${id}`, '9.9.9.51')).status).toBe(429);
    const p = await call(api, 'PUT', `/api/accounts/${id}`, '1.1.1.1', { save: { v: 1 }, updatedAt: 20 }, auth);
    expect(p.status).toBe(200);
    expect(p.body.saved).toBe(true);
    expect((await call(api, 'GET', `/api/accounts/${id}`, '1.1.1.1', undefined, auth)).status).toBe(200);
  });
  it('R4: GET có Bearer hợp lệ không cấp token mới và không đẩy token cũ ra; PUT token cũ → 409 session_replaced, không tính đoán sai', async () => {
    const { api } = boot({ guessFails: 3 });
    const r = await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'Kem', save: { v: 0 }, updatedAt: 10 });
    const id = r.body.id;
    const auth = { authorization: `Bearer ${r.body.token}` };
    for (let i = 0; i < 8; i++) {
      const g = await call(api, 'GET', `/api/accounts/${id}`, '1.1.1.1', undefined, auth);
      expect(g.body.token).toBe(r.body.token);
    }
    expect((await call(api, 'PUT', `/api/accounts/${id}`, '1.1.1.1', { save: {}, updatedAt: 20 }, auth)).status).toBe(200);
    for (let i = 0; i < 6; i++) {
      expect((await call(api, 'PUT', `/api/accounts/${id}`, '2.2.2.2', { save: {}, updatedAt: 30 }, { authorization: `Bearer ${'a'.repeat(32)}` })).status).toBe(409);
    }
    expect((await call(api, 'GET', `/api/accounts/${id}`, '2.2.2.2')).status).toBe(200);
  });
  it('kẹp updatedAt tương lai và có serverNow', async () => {
    const { api } = boot();
    const r = await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'Bơ', save: {}, updatedAt: 9e15 });
    expect(r.body.updatedAt).toBe(1_000_000 + 5 * 60_000);
    expect(r.body.serverNow).toBe(1_000_000);
  });
  it('một phiên mỗi ID: đăng nhập lần sau thu hồi token trước (409), GET không login không cấp token', async () => {
    const { api } = boot();
    const r = await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'Sữa', save: {}, updatedAt: 1 });
    const first = r.body.token;
    const read = await call(api, 'GET', `/api/accounts/${r.body.id}`, '1.1.1.1');
    expect(read.body.token).toBeUndefined();
    const second = (await call(api, 'GET', `/api/accounts/${r.body.id}?login=1`, '1.1.1.1')).body.token;
    const p = await call(api, 'PUT', `/api/accounts/${r.body.id}`, '1.1.1.1', { save: {}, updatedAt: 2 }, { authorization: `Bearer ${first}` });
    expect(p.status).toBe(409);
    expect(p.body).toEqual({ error: 'session_replaced' });
    expect((await call(api, 'GET', `/api/accounts/${r.body.id}`, '1.1.1.1', undefined, { authorization: `Bearer ${first}` })).status).toBe(409);
    expect((await call(api, 'PUT', `/api/accounts/${r.body.id}`, '1.1.1.1', { save: {}, updatedAt: 2 }, { authorization: `Bearer ${second}` })).status).toBe(200);
  });
  it('khoá IP sau 10 lần sai (gộp /64), mở lại sau thời gian khoá', async () => {
    const { api, tick } = boot();
    for (let i = 0; i < 10; i++) expect((await call(api, 'GET', '/api/accounts/Z0000', `2001:db8:1:2:${i}::1`)).status).toBe(404);
    expect((await call(api, 'GET', '/api/accounts/Z0000', '2001:db8:1:2:ffff::9')).status).toBe(429);
    tick(300_001);
    expect((await call(api, 'GET', '/api/accounts/Z0000', '2001:db8:1:2::1')).status).toBe(404);
  });
  it('toàn cục: ≥100 sai/phút (nhiều IP) thì mọi GET bị 429', async () => {
    const { api } = boot();
    for (let i = 0; i < 100; i++) await call(api, 'GET', '/api/accounts/Z0000', `9.9.${Math.floor(i / 5)}.${i % 5}`);
    expect((await call(api, 'GET', '/api/accounts/Z0000', '8.8.8.8')).status).toBe(429);
  });
  it('10 đăng ký/phút/IP; 200/giờ toàn cục → 503; trần số tài khoản → 503', async () => {
    const a = boot();
    for (let i = 0; i < 10; i++) expect((await call(a.api, 'POST', '/api/accounts', '3.3.3.3', { name: 'A' })).status).toBe(201);
    expect((await call(a.api, 'POST', '/api/accounts', '3.3.3.3', { name: 'A' })).status).toBe(429);
    a.tick(60_001);
    expect((await call(a.api, 'POST', '/api/accounts', '3.3.3.3', { name: 'A' })).status).toBe(201);
    const b = boot({ registerPerHour: 2 });
    await call(b.api, 'POST', '/api/accounts', '4.4.4.4', { name: 'A' });
    await call(b.api, 'POST', '/api/accounts', '4.4.4.5', { name: 'A' });
    expect((await call(b.api, 'POST', '/api/accounts', '4.4.4.6', { name: 'A' })).status).toBe(503);
    const c = boot({ maxAccounts: 1 });
    await call(c.api, 'POST', '/api/accounts', '5.5.5.5', { name: 'A' });
    expect((await call(c.api, 'POST', '/api/accounts', '5.5.5.6', { name: 'A' })).status).toBe(503);
  });
  it('trần dung lượng → 503; thân quá lớn → 413', async () => {
    const a = boot({ maxTotalBytes: 50 });
    await call(a.api, 'POST', '/api/accounts', '6.6.6.6', { name: 'A', save: { x: 'y'.repeat(100) } });
    expect((await call(a.api, 'POST', '/api/accounts', '6.6.6.7', { name: 'A' })).status).toBe(503);
    const b = boot({ maxBytes: 100 });
    expect((await call(b.api, 'POST', '/api/accounts', '6.6.6.8', { name: 'A', save: { x: 'y'.repeat(200) } })).status).toBe(413);
  });
  it('ID đăng ký không trùng qua 300 lần cùng chữ', async () => {
    const { api } = boot({ registerPerMin: 1e6, registerPerHour: 1e6 });
    const ids = new Set<string>();
    for (let i = 0; i < 300; i++) ids.add((await call(api, 'POST', '/api/accounts', '7.7.7.7', { name: 'Kem' })).body.id);
    expect(ids.size).toBe(300);
  });
});

describe('khoá IP băm và trần mặc định (ACC-07)', () => {
  it('Redis không bao giờ thấy IP thô; khoá đếm/khoá có TTL', async () => {
    const f = fakeUpstash(() => 0);
    const api = createAccountApi({ ...common, store: redisStore({ url: 'https://x', token: 'T', fetch: f.fetch }), now: () => 0 });
    await call(api, 'GET', '/api/accounts/Z0000', '203.0.113.77');
    await call(api, 'POST', '/api/accounts', '203.0.113.77', { name: 'A' });
    expect(JSON.stringify(f.log)).not.toContain('203.0.113.77');
    expect(f.log.some((c) => c[0] === 'INCR' && /gf:[0-9a-f]{24}$/.test(c[1]))).toBe(true);
    expect([...f.kv.entries()].filter(([k]) => /:(gf|rm|gl):/.test(k)).every(([, v]) => v.exp !== Infinity)).toBe(true);
  });
  it('trần mặc định tổng dung lượng 200 MB', async () => {
    const api = createAccountApi({ ...common, store: { ...memoryStore(), stats: async () => ({ count: 1, bytes: 200 * 1024 * 1024 }) } });
    expect((await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'A' })).status).toBe(503);
  });
});

describe('muối băm IP', () => {
  it('khoá IP trong kho phụ thuộc muối ACCOUNTS_IP_SALT và không chứa IP thô', async () => {
    const keysFor = async (ipSalt?: string) => {
      const f = fakeUpstash(() => 0);
      const api = createAccountApi({ ...common, store: redisStore({ url: 'https://x', token: 'T', fetch: f.fetch }), now: () => 0, ipSalt });
      await call(api, 'GET', '/api/accounts/Z0000', '5.6.7.8');
      return [...f.kv.keys()].filter((k) => k.includes('gf:'));
    };
    const a = await keysFor(), b = await keysFor('muoi-khac'), c = await keysFor();
    expect(a).toEqual(c);
    expect(a).not.toEqual(b);
    expect(a.join()).not.toContain('5.6.7.8');
  });
});

describe('redisStore riêng', () => {
  it('tạo ID bằng SET NX; trùng thì false và không tăng đếm', async () => {
    const f = fakeUpstash(() => 0);
    const s = redisStore({ url: 'https://x.upstash.io/', token: 'T', fetch: f.fetch });
    const rec = { id: 'K0001', name: 'a', save: null, updatedAt: 0, tokens: [] as string[] };
    expect(await s.createAccount('K0001', rec)).toBe(true);
    expect(await s.createAccount('K0001', rec)).toBe(false);
    expect(f.log.some((c) => c[0] === 'SET' && c.includes('NX'))).toBe(true);
    expect((await s.stats()).count).toBe(1);
  });
  it('incr đặt TTL khi tạo khoá (SET NX PX rồi INCR, không dùng PEXPIRE) và đếm hết hạn', async () => {
    let t = 0;
    const f = fakeUpstash(() => t);
    const s = redisStore({ url: 'https://x', token: 'T', fetch: f.fetch });
    expect(await s.incr('k', 1000)).toBe(1);
    expect(await s.incr('k', 1000)).toBe(2);
    expect(f.log.some((c) => c[0] === 'PEXPIRE')).toBe(false);
    expect(f.log.filter((c) => c[0] === 'SET').every((c) => c.includes('NX') && c.includes('PX'))).toBe(true);
    t = 1001;
    expect(await s.incr('k', 1000)).toBe(1);
    await s.flag('lock', 500);
    expect(await s.peek(['lock'])).toEqual([1]);
    t = 2000;
    expect(await s.peek(['lock'])).toEqual([0]);
  });
  it('lỗi HTTP → ném code=store, không lộ token/URL', async () => {
    const s = redisStore({ url: 'https://secret-host', token: 'TOPSECRET', fetch: (async () => ({ ok: false, json: async () => ({}) })) as any });
    const e: any = await s.stats().catch((x) => x);
    expect(e.code).toBe('store');
    expect(String(e.message) + String(e.stack)).not.toMatch(/TOPSECRET|secret-host/);
  });
  it('lõi trả 503 {error:store} khi kho hỏng', async () => {
    const s = redisStore({ url: 'https://x', token: 'T', fetch: (async () => { throw new Error('net'); }) as any });
    const api = createAccountApi({ ...common, store: s });
    const r = await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'A' });
    expect(r.status).toBe(503);
    expect(r.body).toEqual({ error: 'store' });
  });
  it('redisEnv đọc KV_* rồi UPSTASH_*; thiếu thì null', () => {
    expect(redisEnv({ KV_REST_API_URL: 'u', KV_REST_API_TOKEN: 't' })).toEqual({ url: 'u', token: 't' });
    expect(redisEnv({ UPSTASH_REDIS_REST_URL: 'u2', UPSTASH_REDIS_REST_TOKEN: 't2' })).toEqual({ url: 'u2', token: 't2' });
    expect(redisEnv({ KV_REST_API_URL: 'u' })).toBeNull();
  });
  it('mọi yêu cầu gửi Authorization Bearer, token không xuất hiện trong thân lệnh', async () => {
    const f = fakeUpstash(() => 0);
    const s = redisStore({ url: 'https://x', token: 'SECRET-TOKEN', fetch: f.fetch });
    await s.stats();
    expect(f.auths).toEqual(['Bearer SECRET-TOKEN']);
    expect(JSON.stringify(f.log)).not.toContain('SECRET-TOKEN');
  });
});

describe('K-834 L2 · kiểm và ghi trên Redis là một lệnh: hai máy ghi xen nhau', () => {
  const save = (saveVersion: number, mark: string) => ({ saveVersion, mark });
  /** Máy chậm PUT `slow`: đã qua kiểm, lệnh ghi bị giữ; máy nhanh đăng nhập và PUT `fast`; rồi thả máy chậm. */
  async function race(slow: { v: number; at: number }, fast: { v: number; at: number }) {
    const f = fakeUpstash(() => 0);
    const api = createAccountApi({ ...common, store: redisStore({ url: 'https://x', token: 'T', fetch: f.fetch }), now: () => 1e6 });
    const c = (await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'Kem', save: save(4, 'dau'), updatedAt: 1000 })).body;
    const put = (token: string, v: number, mark: string, at: number) => call(api, 'PUT', `/api/accounts/${c.id}`, '1.1.1.1', { save: save(v, mark), updatedAt: at }, { authorization: `Bearer ${token}` });
    let go = () => {}, reached = () => {};
    const open = new Promise<void>((ok) => (go = ok));
    const held = new Promise<void>((ok) => (reached = ok));
    let once = true;
    f.gate.hold = (body) => {
      if (!once || !body.includes('cham') || body.startsWith('[["GET"')) return undefined;
      once = false;
      reached();
      return open;
    };
    const pending = put(c.token, slow.v, 'cham', slow.at);
    await held;
    const login = (await call(api, 'GET', `/api/accounts/${c.id}?login=1`, '1.1.1.1')).body;
    expect((await put(login.token, fast.v, 'nhanh', fast.at)).body.saved).toBe(true);
    go();
    const late = (await pending).body;
    const kept = (await call(api, 'GET', `/api/accounts/${c.id}`, '1.1.1.1')).body.save;
    return { late, kept: [kept.saveVersion, kept.mark] };
  }

  it('bản cũ tới sau không đè bản mới vừa ghi', async () => {
    const { late, kept } = await race({ v: 4, at: 5000 }, { v: 5, at: 3000 });
    expect(late).toMatchObject({ saved: false, save: { mark: 'nhanh' } });
    expect(kept).toEqual([5, 'nhanh']);
  });

  it('cùng phiên bản, giờ mới hơn: vẫn ghi được (xét lại trên bản vừa đổi)', async () => {
    const { late, kept } = await race({ v: 4, at: 5000 }, { v: 4, at: 3000 });
    expect(late.saved).toBe(true);
    expect(kept).toEqual([4, 'cham']);
  });
});

describe('K-844 · nhà cung cấp từ chối lệnh ghi nguyên tử: lùi về kiểm-rồi-ghi', () => {
  const save = (saveVersion: number, mark: string) => ({ saveVersion, mark });
  async function setup() {
    const f = fakeUpstash(() => 0);
    const api = createAccountApi({ ...common, store: redisStore({ url: 'https://x', token: 'SECRET-TOKEN', fetch: f.fetch }), now: () => 1e6 });
    const c = (await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'Kem', save: save(4, 'dau'), updatedAt: 1000 })).body;
    const put = (v: number, mark: string, at: number, token = c.token) => call(api, 'PUT', `/api/accounts/${c.id}`, '1.1.1.1', { save: save(v, mark), updatedAt: at }, { authorization: `Bearer ${token}` });
    const kept = async () => (await call(api, 'GET', `/api/accounts/${c.id}`, '1.1.1.1')).body.save.mark;
    return { f, api, c, put, kept };
  }

  it('EVAL bị từ chối: vẫn lưu được, đếm dung lượng đúng, bản cũ không đè bản mới, một dòng log không lộ gì', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const { f, c, put, kept } = await setup();
      f.gate.denyEval = 'error';
      expect((await put(5, 'BI-MAT-NOI-DUNG', 2000)).body.saved).toBe(true);
      expect(await kept()).toBe('BI-MAT-NOI-DUNG');
      expect(Number(f.kv.get('mcas_b')!.v)).toBe(Buffer.byteLength(f.kv.get(`mcas_acc:${c.id}`)!.v));
      expect(warn).toHaveBeenCalledTimes(1);
      const line = warn.mock.calls[0]!.join(' ');
      expect(line).toContain('NOPERM');
      for (const secret of [c.id, c.token, 'SECRET-TOKEN', 'BI-MAT', 'mcas_', createHash('sha256').update(c.token).digest('hex')]) expect(line).not.toContain(secret);

      expect((await put(4, 'cu', 9000)).body).toMatchObject({ saved: false, save: { mark: 'BI-MAT-NOI-DUNG' } });
      expect(await kept()).toBe('BI-MAT-NOI-DUNG');
    } finally { warn.mockRestore(); }
  });

  it('EVAL bị từ chối và máy khác ghi bản mới xen giữa: bản cũ tới sau không đè', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const { f, api, c, put, kept } = await setup();
      f.gate.denyEval = 'error';
      let go = () => {}, reached = () => {};
      const open = new Promise<void>((ok) => (go = ok));
      const held = new Promise<void>((ok) => (reached = ok));
      let once = true;
      f.gate.hold = (body) => {
        if (!once || !body.startsWith('[["EVAL"') || !body.includes('cham')) return undefined;
        once = false;
        reached();
        return open;
      };
      const pending = put(4, 'cham', 5000);
      await held;
      const login = (await call(api, 'GET', `/api/accounts/${c.id}?login=1`, '1.1.1.1')).body;
      expect((await put(5, 'nhanh', 3000, login.token)).body.saved).toBe(true);
      go();
      expect((await pending).body).toMatchObject({ saved: false, save: { mark: 'nhanh' } });
      expect(await kept()).toBe('nhanh');
    } finally { warn.mockRestore(); }
  });

  it('đường lùi không dựng lại tài khoản vừa bị xoá / đổi mã giữa lúc kiểm và ghi (M8)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const { f, c, put } = await setup();
      f.gate.denyEval = 'error';
      const key = `mcas_acc:${c.id}`;
      const bytes = f.kv.get('mcas_b')!.v;
      f.gate.hold = (body) => {
        if (body.startsWith('[["SET"') && body.includes('cham')) f.kv.delete(key);
        return undefined;
      };
      expect((await put(5, 'cham', 2000)).status).toBe(404);
      expect(f.kv.has(key)).toBe(false);
      expect(f.kv.get('mcas_b')!.v).toBe(bytes);
    } finally { warn.mockRestore(); }
  });

  it.each(['network', 'http'] as const)('lỗi %s ở lệnh ghi: không lùi, 503 và giữ bản cũ', async (kind) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const { f, put, kept } = await setup();
      f.gate.denyEval = kind;
      const r = await put(5, 'moi', 2000);
      expect([r.status, r.body.error]).toEqual([503, 'store']);
      expect(await kept()).toBe('dau');
      expect(warn).not.toHaveBeenCalled();
    } finally { warn.mockRestore(); }
  });
});

describe('hỏi số phiên bản (K-251231-972)', () => {
  it('?rev=1 trên Redis: trả đúng updatedAt mà không đọc cả bản lưu', async () => {
    const up = fakeUpstash(Date.now);
    const store = redisStore({ url: 'https://u', token: 't', fetch: up.fetch });
    await store.createAccount('K0001', { id: 'K0001', name: 'Kem', save: { p: 'đ'.repeat(5000), updatedAt: 1 }, updatedAt: 1798700000123, tokens: ['h'] });
    up.log.length = 0;
    expect(await store.getRev!('K0001')).toBe(1798700000123);
    expect(up.log.map((c) => c[0])).toEqual(['GETRANGE']);
    expect(await store.getRev!('K0002')).toBeNull();
  });
});

// K-260101-11 · PD-860: app 0.9.7 / 0.9.8 (bản lưu 5) không được đè bản 6 trên máy chủ tài khoản, ở MỌI kho đang có.
describe.each([
  ['memoryStore', () => memoryStore()],
  ['fileStore', () => fileStore(mkdtempSync(join(tmpdir(), 'mca-v6-')))],
  ['redisStore', () => redisStore({ url: 'https://x.upstash.io', token: 'T', fetch: fakeUpstash(() => 1e6).fetch })],
] as const)('PD-860 · bản lưu 5 đè bản 6 trên %s', (_name, store) => {
  it('PUT bị từ chối (saved=false, trả bản 6), bản 6 còn nguyên dù gửi lại nhiều lần; bản 6 mới hơn vẫn ghi được', async () => {
    let clock = 1_000_000;
    const api = createAccountApi({ ...common, store: store(), now: () => clock });
    const v6 = { saveVersion: 6, character: { level: 3 }, mark: 'v6' };
    const v5 = { saveVersion: 5, character: { level: 50 }, mark: 'v5' };
    const r = await call(api, 'POST', '/api/accounts', '1.1.1.1', { name: 'Kem', save: v6, updatedAt: 10 });
    const path = `/api/accounts/${r.body.id}`;
    const auth = { authorization: `Bearer ${r.body.token}` };
    for (let i = 1; i <= 3; i++) {
      clock += 60_000; // app cũ đồng bộ lại mỗi phút, giờ mới hơn bản máy chủ
      const w = await call(api, 'PUT', path, '1.1.1.1', { save: v5, updatedAt: clock }, auth);
      expect([w.status, w.body.saved, w.body.updatedAt]).toEqual([200, false, 10]);
      expect(w.body.save).toEqual(v6);
    }
    expect((await call(api, 'GET', path, '1.1.1.1', undefined, auth)).body).toMatchObject({ save: v6, updatedAt: 10 });
    const ok = await call(api, 'PUT', path, '1.1.1.1', { save: { ...v6, mark: 'v6b' }, updatedAt: clock }, auth);
    expect(ok.body.saved).toBe(true);
  });
});
