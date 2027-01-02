// K-260101-480 · TC-103-NHAP-ID v1.00 (docs/tc-093 5dfd22a0), US-103-NHAP-ID v1.00 (PD-1223). Kỳ vọng lấy từ TC / AC, không lấy từ mã.
// «Còn nợ» được dựng bằng hành vi thật: máy A có bé cấp 1, máy B nhập ID rồi chơi lên cấp 9 (A bị đá). Không đọc khoá nội bộ nào.
// Máy chủ tài khoản thật (bộ nhớ) trên 127.0.0.1; trễ và lỗi dựng ở `fetch` của từng máy. Đồng hồ thật.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore, serviceBridge, type SaveBridge } from '../../src/app/accountServer';
import { errorLog } from '../../src/app/errors';
import { getContent } from '../../src/content';
import { LocalGameService } from '../../src/services/local/LocalGameService';
import { MemoryStorage } from '../../src/storage/memoryStorage';
import { memoryStore } from './accounts-store.mjs';
import { createAccountApi, MAX_SAVE_BYTES } from './accounts.mjs';

const content = getContent();
const store = memoryStore();
let base = '';
let close = () => {};
beforeAll(async () => {
  const api = createAccountApi({ store, originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 1000 });
  const server = createServer((q, s) => void api.handle(q, s, (q.url ?? '').split('?')[0]!));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => void server.close();
});
afterAll(() => close());
afterEach(() => void vi.unstubAllGlobals());

const sleep = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
type Net = { delay: number; off: boolean; fail: null | ((method: string, url: string) => number | null) };
type Rec = { saveVersion: number; character: { level: number; gold: number; name: string } };
let clock = Date.now() - 100_000;

async function machine() {
  const disk = new MemoryStorage();
  const svc = new LocalGameService(disk, content, { allowDev: true, now: () => ++clock });
  await svc.init();
  const m = new Map<string, string>();
  const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
  const net: Net = { delay: 0, off: false, fail: null };
  const log: { method: string; url: string }[] = [];
  let flying = 0;
  const f: typeof fetch = async (input, init) => {
    const method = init?.method ?? 'GET';
    const url = String(input);
    log.push({ method, url });
    flying++;
    try {
      if (net.delay) await sleep(net.delay);
      if (net.off) throw new TypeError('Failed to fetch');
      const code = net.fail?.(method, url);
      if (code) return new Response(JSON.stringify({ error: 'server' }), { status: code });
      return await fetch(input, init);
    } finally {
      flying--;
    }
  };
  let importFails: null | Error = null;
  const real = serviceBridge(() => svc);
  const bridge: SaveBridge = { ...real, importSave: async (s, u) => (importFails ? Promise.reject(importFails) : real.importSave(s, u)) };
  /** App mở lại: đối tượng mới, cùng dữ liệu và localStorage. */
  const open = () => new SyncedAccountStore(new LocalAccountStore(kv), new HttpAccountApi(base, f), bridge, kv);
  const me = async (charId: string) => (await disk.listCharacters()).find((c) => c.id === charId)!;
  const grant = async (charId: string, g: { exp?: number; gold?: number }) => {
    await svc.openCharacter(charId);
    expect((await svc.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), ...g } as never)).ok).toBe(true);
  };
  /** Chờ mọi lượt gọi đang bay (kể cả đồng bộ chạy nền) xong hẳn. */
  const settle = async () => {
    for (let quiet = 0; quiet < 3; ) {
      await sleep(100);
      quiet = flying ? 0 : quiet + 1;
    }
  };
  return { disk, svc, kv, net, log, open, app: open(), me, grant, settle, breakImport: (e: Error | null) => void (importFails = e) };
}
type M = Awaited<ReturnType<typeof machine>>;

const server = async (id: string) => (await store.getAccount(id)) as { save: Rec | null };
/** Máy A còn nợ: máy chủ giữ bản cấp 9, máy A giữ bản cấp 1. */
async function owed() {
  const a = await machine();
  const charId = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
  const id = (await a.app.ensure(charId, 'Bơ'))!;
  const b = await machine();
  expect((await b.app.login(id)).ok).toBe(true);
  for (let i = 0; i < 40 && (await b.me(charId)).level < 9; i++) await b.grant(charId, { exp: 500 });
  await b.grant(charId, { gold: 4321 });
  expect(await b.app.sync(charId)).toBe('pushed');
  expect(await a.app.sync(charId)).toBe('kicked');
  const want = (await server(id)).save!.character;
  expect([(await a.me(charId)).level, want.level >= 9]).toEqual([1, true]);
  a.log.length = 0;
  return { a, b, charId, id, want };
}
const puts = (m: M) => m.log.filter((r) => r.method === 'PUT');

/** Một lượt nhập ID đúng: hoặc vào bằng ĐÚNG bản máy chủ, hoặc chưa vào và báo «chưa có mạng»; không bao giờ đẩy bản cũ. */
async function enterNeverOld(s: Awaited<ReturnType<typeof owed>>) {
  const r = await s.a.app.login(s.id);
  const levelAtReturn = (await s.a.me(s.charId)).level;
  const putsAtReturn = puts(s.a).length;
  await s.a.settle();
  expect(putsAtReturn, 'không PUT trước khi nhận bản máy chủ').toBe(0);
  expect((await server(s.id)).save!.character.level, 'máy chủ còn nguyên').toBe(s.want.level);
  if (r.ok) expect(levelAtReturn, 'vào chơi thì phải là bản máy chủ').toBe(s.want.level);
  else {
    expect(r.offline, 'bỏ chờ thì câu «📶 Chưa có mạng»').toBe(true);
    expect(await s.a.app.needsLogin(s.charId), 'màn chọn bé: vẫn phải nhập ID').toBe(true);
  }
  return r;
}

describe('K-480 · nhập lại ID khi còn nợ', () => {
  it.each([1700, 2500])('TC-103I-1-1-1: mỗi lượt hỏi %i ms → không vào chơi bằng bản cũ', async (ms) => {
    const s = await owed();
    s.a.net.delay = ms;
    await enterNeverOld(s);
  });

  it('TC-103I-1-1-2: 1300 ms → nhận bản máy chủ rồi mới vào, cấp máy chủ', async () => {
    const s = await owed();
    s.a.net.delay = 1300;
    expect((await enterNeverOld(s)).ok).toBe(true);
  });
  it('TC-103I-1-1-2: 3500 ms (quá hạn 3 giây) → không vào chơi bằng bản cũ', async () => {
    const s = await owed();
    s.a.net.delay = 3500;
    await enterNeverOld(s);
  });

  it.each([
    ['(a) lượt đăng nhập trả 500', (u: string) => u.includes('login=1'), 500],
    ['(a) lượt đăng nhập trả 503', (u: string) => u.includes('login=1'), 503],
    ['(b) lượt đọc bản lưu trả 503', (u: string) => !u.includes('login=1'), 503],
  ])('TC-103I-1-1-4 %s → không vào; máy chủ khỏi thì nhập lại được bản máy chủ', async (_n, hit, code) => {
    const s = await owed();
    s.a.net.fail = (method, url) => (method === 'GET' && hit(url) ? code : null);
    const r = await enterNeverOld(s);
    expect(r.ok).toBe(false);
    s.a.net.fail = null;
    expect((await s.a.app.login(s.id)).ok).toBe(true);
    expect((await s.a.me(s.charId)).level).toBe(s.want.level);
  });

  it.each([0, 2500])('TC-103I-1-2-1: bản máy chủ về được (trễ %i ms ở lượt thử lại) → chỉ vào khi đã nhập xong, đúng cấp / vàng / đồ, không PUT trước đó', async (ms) => {
    const s = await owed();
    if (ms) {
      s.a.net.off = true; // lượt đầu hỏng
      expect((await s.a.app.login(s.id)).ok).toBe(false);
      s.a.net.off = false;
      s.a.net.delay = ms;
    }
    let r = await s.a.app.login(s.id);
    if (!r.ok) {
      await s.a.settle();
      r = await s.a.app.login(s.id); // thử lại thêm một lần (AC-103N-1-3)
    }
    const atEntry = await s.a.me(s.charId);
    const before = puts(s.a).length;
    expect(r.ok).toBe(true);
    expect([atEntry.level, atEntry.gold, before]).toEqual([s.want.level, s.want.gold, 0]);
    const things = async (m: M) => [...(await m.disk.exportData()).items.map((i) => i.id), ...(await m.disk.exportData()).stacks.map((x) => `${x.key}:${x.qty}`)].sort();
    expect(await things(s.a)).toEqual(await things(s.b));
  });

  it('TC-103I-1-3-1: mạng chậm đều 2,5 giây mỗi lượt → vào được, cùng lắm sau một lần thử lại', async () => {
    const s = await owed();
    s.a.net.delay = 2500;
    let r = await s.a.app.login(s.id);
    if (!r.ok) {
      await s.a.settle();
      r = await s.a.app.login(s.id);
    }
    expect(r).toMatchObject({ ok: true });
    expect((await s.a.me(s.charId)).level).toBe(s.want.level);
  });

  it('TC-103I-1-6-1: máy không bị đá, mất mạng → chọn bé, chơi, đóng mở; có mạng thì phần vừa chơi được đẩy lên', async () => {
    const a = await machine();
    const charId = (await a.svc.createCharacter({ name: 'Na', classId: 'ranger', gender: 'female' })).id;
    const id = (await a.app.ensure(charId, 'Na'))!;
    a.net.off = true;
    expect(await a.app.needsLogin(charId), 'không hỏi ID').toBe(false);
    expect(await a.app.sync(charId)).toBe('offline');
    await a.grant(charId, { gold: 55 });
    const again = a.open();
    expect(await again.needsLogin(charId)).toBe(false);
    a.net.off = false;
    expect(await again.sync(charId)).toBe('pushed');
    expect((await server(id)).save!.character.gold).toBe((await a.me(charId)).gold);
  });

  it('TC-103I-1-7-1: máy bị đá, máy chủ chưa có bản lưu nào → vào ngay; bản trên máy được đẩy lên', async () => {
    const s = await owed();
    const rec = (await server(s.id)) as Record<string, unknown>;
    await (store as unknown as { putAccount(id: string, rec: unknown): Promise<unknown> }).putAccount(s.id, { ...rec, save: null });
    const t = Date.now();
    const r = await s.a.app.login(s.id);
    expect(r.ok).toBe(true);
    expect(Date.now() - t, 'không chờ thêm').toBeLessThan(2000);
    await s.a.settle();
    await s.a.app.sync(s.charId);
    expect((await server(s.id)).save?.character.level).toBe(1);
  });

  it.each([
    ['(a) máy đầy', async (s: Awaited<ReturnType<typeof owed>>) => s.a.breakImport(new DOMException('đầy', 'QuotaExceededError'))],
    [
      '(b) tên trùng bé khác',
      async (s: Awaited<ReturnType<typeof owed>>) => {
        const rec = (await server(s.id)) as { save: Rec };
        rec.save.character.name = 'Trùng';
        await (store as unknown as { putAccount(id: string, rec: unknown): Promise<unknown> }).putAccount(s.id, rec);
        await s.a.svc.createCharacter({ name: 'Trùng', classId: 'ranger', gender: 'female' });
      },
    ],
  ])('TC-103I-1-8-1 %s: thử 3 lần không vào, không đẩy, máy chủ nguyên, đúng một dòng nhật ký lỗi', async (_n, breakIt) => {
    const s = await owed();
    await breakIt(s);
    const was = JSON.stringify((await server(s.id)).save);
    errorLog.clear();
    const got: boolean[] = [];
    for (let i = 0; i < 3; i++) {
      got.push((await s.a.app.login(s.id)).ok);
      await s.a.settle();
    }
    expect(got).toEqual([false, false, false]);
    expect(puts(s.a)).toEqual([]);
    expect(JSON.stringify((await server(s.id)).save)).toBe(was);
    expect((await s.a.me(s.charId)).level).toBe(1);
    expect(await s.a.app.needsLogin(s.charId)).toBe(true);
    expect(errorLog.list()).toHaveLength(1);
  });
});

describe('K-480 · gói lớn gửi thô', () => {
  it('TC-103I-2-1-3: trên 512 KB, token sai / đã bị đá → 409 session_replaced; không token → 404; máy chủ nguyên', async () => {
    vi.stubGlobal('CompressionStream', undefined);
    const api = new HttpAccountApi(base);
    const made = await api.create('Kem', { saveVersion: 6, v: 1 }, 5);
    await api.get(made.id, { login: true }); // máy khác đăng nhập: token của lần tạo bị đá
    const was = JSON.stringify((await server(made.id)).save);
    const big = { saveVersion: 6, p: 'a'.repeat(MAX_SAVE_BYTES + 1024) };
    for (const token of [made.token, [...made.token!].reverse().join('')]) await expect(api.put(made.id, big, 9, token), String(token === made.token)).rejects.toMatchObject({ status: 409, code: 'session_replaced' });
    await expect(api.put(made.id, big, 9)).rejects.toMatchObject({ status: 404 });
    expect(JSON.stringify((await server(made.id)).save)).toBe(was);
  });
});
