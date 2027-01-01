import { beforeEach, describe, expect, it } from 'vitest';
import { LocalAccountStore } from './accountId';
import { errorLog } from './errors';
import { ApiError, HttpAccountApi, SyncedAccountStore, accountApiBase, resolveAccountBase, type AccountApi } from './accountServer';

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

describe('resolveAccountBase (ACC-06)', () => {
  const relay = 'wss://mca-relay.fly.dev/lan';
  const at = (url: string) => new URL(url);
  it('VITE_ACCOUNT_BASE thắng mọi thứ (bỏ dấu / cuối)', () => {
    expect(resolveAccountBase({ account: 'https://api.x.dev/', relay }, at('https://me-cung.vercel.app/'))).toBe('https://api.x.dev');
  });
  it('https + host công khai → cùng domain', () => {
    expect(resolveAccountBase({ relay }, at('https://me-cung-anh-sang.vercel.app/play'))).toBe('https://me-cung-anh-sang.vercel.app');
  });
  it('dev (localhost, IPv6, .local, http) → suy từ relay như cũ; IP LAN → Vercel (ACC-08)', () => {
    for (const u of ['http://192.168.1.5:5173/', 'https://192.168.1.5/']) expect(resolveAccountBase({ relay }, at(u)), u).toBe('https://me-cung-anh-sang.vercel.app');
    for (const u of ['http://localhost:5199/', 'https://localhost/', 'https://[::1]/', 'https://may-ba.local/', 'http://me-cung.vercel.app/'])
      expect(resolveAccountBase({ relay }, at(u)), u).toBe('https://mca-relay.fly.dev');
    expect(resolveAccountBase({}, at('http://localhost:5199/'))).toBeNull();
    expect(resolveAccountBase({ relay })).toBe('https://mca-relay.fly.dev');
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
const clock = { at: 100 };
const bridge = (imported: string[] = []) => ({
  exportSave: async (c: string) => ({ save: { char: c, gold: 55 }, updatedAt: clock.at }),
  importSave: async (s: object) => (imported.push(JSON.stringify(s)), "new-char"),
});

describe('SyncedAccountStore', () => {
  it('máy chủ trả 413 (bản lưu quá to): ghi đúng một dòng vào nhật ký lỗi, không lặp theo mỗi lần thử', async () => {
    errorLog.clear();
    const api = fake();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(), mem());
    await s.ensure('c1', 'Kem');
    api.put = async () => {
      throw new ApiError(413, 'too_large');
    };
    clock.at = 200;
    expect(await s.sync('c1')).toBe('offline');
    expect(await s.sync('c1')).toBe('offline');
    expect(errorLog.list().map((e) => [e.kind, e.msg])).toEqual([['manual', expect.stringMatching(/^413 bản lưu quá to .*c1.* \d+ KB$/)]]);
  });
  beforeEach(() => void (clock.at = 100));
  it('save cũ: gửi kèm save + updatedAt để nhận ID máy chủ, giữ ID; không gọi lại khi đã có', async () => {
    const api = fake();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge());
    expect(await s.ensure('c1', 'Kem')).toBe('K4821');
    expect(api.posted).toEqual([{ name: 'Kem', save: { char: 'c1', gold: 55 }, updatedAt: 100 }]);
    expect(await s.ensure('c1', 'Kem')).toBe('K4821');
    expect(api.posted.length).toBe(1);
  });
  it('C-1 mất mạng: KHÔNG tạo ID giả (null); có mạng lại thì tự đăng ký; sync lúc chưa có ID không gọi máy chủ', async () => {
    const api = fake();
    api.down = true;
    const local = new LocalAccountStore(mem());
    const s = new SyncedAccountStore(local, api, bridge());
    expect(await s.ensure('c1', 'Kem')).toBeNull();
    expect(await local.idOf('c1')).toBeNull();
    expect(await s.sync('c1')).toBe('offline');
    expect(await s.push('c1')).toBe(false);
    api.down = false;
    expect(await s.ensure('c1', 'Kem')).toBe('K4821');
    expect(await local.idOf('c1')).toBe('K4821');
  });
  it('C-1 máy chủ báo 404 cho ID này thì không thử lặp trong phiên', async () => {
    const api = fake();
    let gets = 0;
    const g = api.get.bind(api);
    api.get = async (id: string) => (gets++, g(id));
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(), mem());
    await s.ensure('c1', 'Kem');
    api.accounts.clear();
    expect(await s.sync('c1')).toBe('offline');
    expect(await s.sync('c1')).toBe('offline');
    expect(await s.push('c1')).toBe(false);
    expect(gets).toBe(1);
  });
  it('429 thì nghỉ, không gọi máy chủ dồn; 503 full lúc đăng ký = như mất mạng (không ID giả)', async () => {
    const api = fake();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(), mem());
    await s.ensure('c1', 'Kem');
    api.limited = true;
    let gets = 0;
    const g = api.get.bind(api);
    api.get = async (id: string) => (gets++, g(id));
    expect(await s.sync('c1')).toBe('offline');
    expect(await s.sync('c1')).toBe('offline');
    expect(gets).toBe(1);
    const api2 = fake();
    api2.create = async () => { throw new ApiError(503, 'full'); };
    const local = new LocalAccountStore(mem());
    const s2 = new SyncedAccountStore(local, api2, bridge());
    expect(await s2.ensure('c9', 'Bo')).toBeNull();
    expect(await local.idOf('c9')).toBeNull();
  });
  it('token thiết bị: lưu từ POST/GET, gửi kèm PUT, không in ra', async () => {
    const api = fake();
    const seen: (string | undefined)[] = [];
    const p = api.put.bind(api);
    api.put = async (id, save, at, tok) => (seen.push(tok), p(id, save, at));
    const c = api.create.bind(api);
    api.create = async (n, sv, at) => ({ ...(await c(n, sv, at)), token: 'tok-1' });
    const kv = mem();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(), kv);
    await s.ensure('c1', 'Kem');
    clock.at = 200;
    expect(await s.sync('c1')).toBe('pushed');
    expect(seen).toEqual(['tok-1']);
    expect(kv.get('mca.acc.token')).toContain('tok-1');
  });
  it('C-2 lệch giờ: máy chậm 1 giờ chơi thêm vẫn thắng (không bị kéo bản cũ về), PUT dùng giờ máy chủ', async () => {
    const api = fake();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(), mem());
    await s.ensure('c1', 'Kem'); // máy 100, máy chủ 100
    api.accounts.get('K4821')!.updatedAt = 10_000_000; // máy chủ ở giờ "thật" xa hơn nhiều (đồng hồ máy này chậm)
    api.accounts.get('K4821')!.save = { gold: 55 };
    await (s as unknown as { setBase(c: string, l: number, s: number): void }).setBase('c1', 100, 10_000_000);
    clock.at = 160; // bé chơi thêm 60 ms theo đồng hồ máy này
    expect(await s.sync('c1')).toBe('pushed');
    expect(api.accounts.get('K4821')!.updatedAt).toBe(10_000_060);
  });
  it('C-2 chỉ máy chủ đổi → kéo về', async () => {
    const api = fake();
    const imported: string[] = [];
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(imported), mem());
    await s.ensure('c1', 'Kem');
    api.accounts.set('K4821', { name: 'Kem', save: { gold: 1 }, updatedAt: 150 }); // máy này không chơi thêm (updatedAt vẫn 100)
    expect(await s.sync('c1')).toBe('pulled');
    expect(imported).toEqual(['{"gold":1}']);
  });
  it('C-3 login: hết 3 giây thì sync chạy nền không nhập đè', async () => {
    const api = fake();
    const imported: string[] = [];
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(imported), mem());
    await s.ensure('c1', 'Kem');
    api.accounts.set('K4821', { name: 'Kem', save: { gold: 9 }, updatedAt: 900 });
    const g = api.get.bind(api);
    api.get = async (id: string) => (await new Promise((r) => setTimeout(r, 3300)), g(id)); // mạng chậm
    expect(await s.login('K4821')).toEqual({ ok: true, charId: 'c1' });
    await new Promise((r) => setTimeout(r, 600));
    expect(imported).toEqual([]);
  }, 10000);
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
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(), mem());
    await s.ensure('c1', 'Kem');
    expect(await s.push('c1')).toBe(false); // chưa chơi thêm gì
    clock.at = 130;
    expect(await s.push('c1')).toBe(true);
    api.accounts.get('K4821')!.updatedAt = 5000; // máy khác đẩy bản mới hơn
    expect(await s.push('c1')).toBe(false); // push không kéo về, không ghi đè
  });
  it('sync: máy chủ mới hơn → ghi đè bản máy này (importSave + refresh)', async () => {
    const api = fake();
    const imported: string[] = [];
    let refreshed = 0;
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, { ...bridge(imported), refresh: async () => void refreshed++ });
    await s.ensure('c1', 'Kem'); // máy chủ updatedAt 100, cục bộ 100
    api.accounts.set('K4821', { name: 'Kem', save: { gold: 999 }, updatedAt: 500 });
    expect(await s.sync('c1')).toBe('pulled');
    expect(imported).toEqual(['{"gold":999}']);
    expect(refreshed).toBe(1);
  });
  it('sync: cục bộ mới hơn → PUT; bằng nhau → không làm gì', async () => {
    const api = fake();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(), mem());
    await s.ensure('c1', 'Kem');
    expect(await s.sync('c1')).toBe('same');
    clock.at = 140;
    expect(await s.sync('c1')).toBe('pushed');
    expect(api.accounts.get('K4821')!.updatedAt).toBe(140);
  });
  it('sync: không ghi đè giữa ván (kể cả khi vào ván trong lúc chờ mạng)', async () => {
    const api = fake();
    const imported: string[] = [];
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(imported));
    await s.ensure('c1', 'Kem');
    api.accounts.set('K4821', { name: 'Kem', save: { gold: 999 }, updatedAt: 500 });
    expect(await s.sync('c1', () => false)).toBe('skipped');
    let n = 0;
    expect(await s.sync('c1', () => ++n < 2)).toBe('skipped'); // lần kiểm 2 (sau GET) đã vào ván
    expect(imported).toEqual([]);
  });
  it('sync: offline / 404 / bị khoá 429 không ném lỗi', async () => {
    const api = fake();
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge());
    await s.ensure('c1', 'Kem');
    api.limited = true;
    expect(await s.sync('c1')).toBe('offline');
    api.limited = false;
    api.accounts.clear();
    expect(await s.sync('c1')).toBe('offline');
    expect(await s.sync('khong-co')).toBe('offline');
  });
  it('login nhân vật đã có trên máy: kéo bản mới hơn của ID đó về trước khi vào', async () => {
    const api = fake();
    const imported: string[] = [];
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, bridge(imported));
    await s.ensure('c1', 'Kem');
    api.accounts.set('K4821', { name: 'Kem', save: { gold: 7 }, updatedAt: 900 });
    expect(await s.login('k4821')).toEqual({ ok: true, charId: 'c1' });
    expect(imported).toEqual(['{"gold":7}']);
  });
});

describe('B-K-251227-241: bản tiến độ thấp không đè bản cao hơn', () => {
  beforeEach(() => void (clock.at = 100));
  const sv = (level: number, exp = 0, flags: string[] = [], gold = 0) => ({ character: { level, exp, gold, flags: Object.fromEntries(flags.map((f) => [f, true])) } });
  // Máy giữ save theo nhân vật; clock.at là updatedAt máy này.
  const setup = (local: Record<string, object>) => {
    const imported: string[] = [];
    const b = { exportSave: async (c: string) => ({ save: local[c]!, updatedAt: clock.at }), importSave: async (x: object) => (imported.push(JSON.stringify(x)), 'new-char') };
    return { imported, b };
  };
  it('máy A cấp 11 đang mở, máy chủ cấp 20 (updatedAt cũ hơn) → kéo cấp 20, không đẩy bản 11', async () => {
    const api = fake();
    const { imported, b } = setup({ c1: sv(11) });
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, b, mem());
    await s.ensure('c1', 'Kem'); // cả hai 100
    clock.at = 900; // máy A chơi tiếp, mới sửa hơn
    api.accounts.set('K4821', { name: 'Kem', save: sv(20), updatedAt: 500 }); // máy chủ đổi sau mốc nhưng cũ hơn bản máy A
    expect(await s.sync('c1')).toBe('pulled');
    expect(imported).toEqual([JSON.stringify(sv(20))]);
    expect(api.accounts.get('K4821')!.save).toEqual(sv(20));
    expect(api.accounts.get('K4821')!.updatedAt).toBe(500);
  });
  it('push() (không kéo) cũng không ghi đè bản máy chủ cao hơn', async () => {
    const api = fake();
    const { b } = setup({ c1: sv(11) });
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, b, mem());
    await s.ensure('c1', 'Kem');
    clock.at = 900;
    api.accounts.set('K4821', { name: 'Kem', save: sv(20), updatedAt: 500 });
    expect(await s.push('c1')).toBe(false);
    expect(api.accounts.get('K4821')!.save).toEqual(sv(20));
  });
  it('ca bình thường: máy chơi tiến lên (cấp 12 > máy chủ 11) dù máy chủ có đổi → vẫn đẩy lên', async () => {
    const api = fake();
    const { b } = setup({ c1: sv(12) });
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, b, mem());
    await s.ensure('c1', 'Kem');
    clock.at = 900;
    api.accounts.set('K4821', { name: 'Kem', save: sv(11), updatedAt: 950 }); // máy chủ mới hơn về giờ nhưng tiến độ thấp
    expect(await s.sync('c1')).toBe('pushed');
    expect(api.accounts.get('K4821')!.save).toEqual(sv(12));
  });
  it('cấp bằng nhau: so EXP; bằng cả cấp lẫn EXP thì bản lưu sau (updatedAt)', async () => {
    for (const [loc, srv, want] of [
      [sv(15, 300), sv(15, 100), 'pushed'],
      [sv(15, 100), sv(15, 300), 'pulled'],
      [sv(15, 100, ['story:q1']), sv(15, 100, ['story:q1', 'story:q2']), 'pushed'], // cờ nhiệm vụ không còn là bậc so sánh: bằng cấp + EXP → bản lưu sau
      [sv(15, 100, ['story:q1']), sv(15, 100, ['story:q1']), 'pushed'], // bằng tiến độ: local mới hơn (900 > 500)
    ] as const) {
      const api = fake();
      const { b } = setup({ c1: loc });
      const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, b, mem());
      clock.at = 100;
      await s.ensure('c1', 'Kem');
      clock.at = 900;
      api.accounts.set('K4821', { name: 'Kem', save: srv, updatedAt: 500 });
      expect(await s.sync('c1'), JSON.stringify([loc, srv])).toBe(want);
    }
  });
  it('Ben Thấp-2: bản đã xong nhiệm vụ (xoá cờ tạm, ít cờ hơn) vẫn hơn bản đang dở nhiều cờ', async () => {
    const api = fake();
    const done = sv(50, 0, ['story:q1']); // xong: 2 cờ tạm bị xoá, thêm 1 cờ xong
    const { imported, b } = setup({ c1: done });
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, b, mem());
    await s.ensure('c1', 'Kem');
    clock.at = 900;
    api.accounts.set('K4821', { name: 'Kem', save: sv(50, 0, ['qlast:a', 'tmp1', 'tmp2']), updatedAt: 500 });
    expect(await s.sync('c1')).toBe('pushed');
    expect(imported).toEqual([]);
    expect(api.accounts.get('K4821')!.save).toEqual(done);
  });
  it('nhiều nhân vật lệch khác chiều: mỗi nhân vật so riêng (Kem kéo về, Bơ đẩy lên)', async () => {
    const api = fake();
    const { b } = setup({ kem: sv(11), bo: sv(20) });
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, b, mem());
    clock.at = 100;
    await s.ensure('kem', 'Kem'); // ID K4821
    await s.ensure('bo', 'Bơ'); // ID B4821
    clock.at = 900;
    api.accounts.set('K4821', { name: 'Kem', save: sv(20), updatedAt: 500 });
    api.accounts.set('B4821', { name: 'Bơ', save: sv(15), updatedAt: 950 });
    expect(await s.sync('kem')).toBe('pulled');
    expect(await s.sync('bo')).toBe('pushed');
    expect(api.accounts.get('B4821')!.save).toEqual(sv(20));
    expect(api.accounts.get('K4821')!.save).toEqual(sv(20));
  });
  it('cùng nhân vật hai bên đổi khác nhau: giữ bản tiến độ cao hơn, bản kia (vàng/đồ mới nhặt) bị bỏ — hành vi có chủ đích', async () => {
    const api = fake();
    const { imported, b } = setup({ c1: sv(11, 0, [], 900) }); // máy: cấp 11 + vàng 900 mới nhặt
    const s = new SyncedAccountStore(new LocalAccountStore(mem()), api, b, mem());
    await s.ensure('c1', 'Kem');
    clock.at = 900;
    api.accounts.set('K4821', { name: 'Kem', save: sv(20, 0, [], 10), updatedAt: 500 });
    expect(await s.sync('c1')).toBe('pulled');
    expect(imported).toEqual([JSON.stringify(sv(20, 0, [], 10))]); // vàng 10 của máy chủ, không gộp vàng 900
  });
});

describe('ACC-08: trang LAN dùng tài khoản Vercel', () => {
  it('IP nội bộ → máy chủ Vercel; localhost/dev vẫn theo relay; Vercel cùng domain', async () => {
    const { resolveAccountBase, isPrivateLanIp, CLOUD_ACCOUNT_BASE } = await import('./accountServer');
    for (const h of ['192.168.1.113', '10.0.0.5', '172.20.1.2', '100.77.36.118']) expect(isPrivateLanIp(h)).toBe(true);
    for (const h of ['8.8.8.8', '172.32.0.1', '100.128.0.1', 'localhost', 'me-cung-anh-sang.vercel.app']) expect(isPrivateLanIp(h)).toBe(false);
    expect(resolveAccountBase({ relay: 'wss://mca-relay.fly.dev/lan' }, { protocol: 'http:', hostname: '192.168.1.113', origin: 'http://192.168.1.113:4174' })).toBe(CLOUD_ACCOUNT_BASE);
    expect(resolveAccountBase({ relay: 'ws://127.0.0.1:4174/lan' }, { protocol: 'http:', hostname: '127.0.0.1', origin: 'http://127.0.0.1:4174' })).toBe('http://127.0.0.1:4174');
    expect(resolveAccountBase({}, { protocol: 'https:', hostname: 'me-cung-anh-sang.vercel.app', origin: 'https://me-cung-anh-sang.vercel.app' })).toBe('https://me-cung-anh-sang.vercel.app');
  });
});

describe('K-251229-383 · một phiên mỗi ID', () => {
  const sv = (level: number, exp = 0) => ({ character: { level, exp, gold: 0, flags: {} } });
  /** Máy chủ giả đúng hợp đồng: MỘT token mỗi ID; đăng nhập (login) thay token; token cũ → 409 session_replaced. */
  function server() {
    const o = {
      cur: 't0',
      n: 0,
      save: sv(11) as object,
      updatedAt: 500,
      writes: [] as string[],
      async create(name: string, save?: object, at?: number) {
        o.save = save ?? o.save;
        o.updatedAt = at ?? o.updatedAt;
        return { id: 'S4821', name, updatedAt: o.updatedAt, token: o.cur };
      },
      async get(_id: string, x?: { token?: string; login?: boolean }) {
        if (x?.token && x.token !== o.cur) throw new ApiError(409, 'session_replaced');
        if (x?.login && x.token !== o.cur) o.cur = `t${++o.n}`;
        return { id: 'S4821', name: 'Sữa', save: o.save, updatedAt: o.updatedAt, ...(x?.login || x?.token ? { token: o.cur } : {}) };
      },
      async put(_id: string, save: object, at: number, tok?: string) {
        if (tok !== o.cur) throw new ApiError(409, 'session_replaced');
        if (at > o.updatedAt) return o.writes.push(JSON.stringify(save)), Object.assign(o, { save, updatedAt: at }), { saved: true, updatedAt: at };
        return { saved: false, save: o.save, updatedAt: o.updatedAt, name: 'Sữa' };
      },
    };
    return o;
  }
  /** Một máy: save cục bộ + kho nhỏ riêng (token/mốc riêng từng máy). */
  function device(api: AccountApi, local: { save: object }, kicked: string[] = []) {
    const imported: object[] = [];
    const b = {
      exportSave: async () => ({ save: local.save, updatedAt: clock.at }),
      importSave: async (x: object) => (imported.push(x), (local.save = x), 'new-char'),
    };
    const loc = new LocalAccountStore(mem());
    const s = new SyncedAccountStore(loc, api, b, mem(), (c) => kicked.push(c));
    return { s, imported, loc };
  }
  beforeEach(() => void (clock.at = 100));

  it('2 máy cùng ID: máy 2 đăng nhập → máy 1 bị đá (kicked), không ghi được nữa, phải nhập lại ID', async () => {
    const api = server();
    const kicked: string[] = [];
    const m1 = device(api, { save: sv(11) }, kicked);
    await m1.s.ensure('c1', 'Sữa'); // máy 1 giữ phiên t0
    expect(await m1.s.sync('c1')).toBe('same');
    const l2 = { save: sv(11) };
    const m2 = device(api, l2);
    await m2.loc.adopt('c1', 'S4821'); // máy 2 có sẵn bản cục bộ cùng ID, chưa có token
    expect(await m2.s.login('S4821')).toEqual({ ok: true, charId: 'c1' }); // đăng nhập thật: thay token
    expect(api.cur).not.toBe('t0');
    clock.at = 300;
    expect(await m1.s.sync('c1')).toBe('kicked');
    expect(kicked).toEqual(['c1']);
    expect(await m1.s.needsLogin('c1')).toBe(true);
    const before = api.writes.length;
    clock.at = 400;
    expect(await m1.s.push('c1')).toBe(false);
    expect(await m1.s.sync('c1')).toBe('kicked'); // không gọi lại máy chủ
    expect(api.writes.length).toBe(before); // máy 1 không ghi đè được
    expect(await m1.s.login('S4821')).toEqual({ ok: true, charId: 'c1' }); // nhập lại ID → vào lại (và đá máy 2)
    expect(await m1.s.needsLogin('c1')).toBe(false);
    expect(await m2.s.sync('c1')).toBe('kicked');
  });

  it('PUT bị 409: không ghi đè dù máy chủ có bản cũ hơn', async () => {
    const api = server();
    const kicked: string[] = [];
    const m1 = device(api, { save: sv(12) }, kicked);
    await m1.s.ensure('c1', 'Sữa');
    api.cur = 'khác'; // máy khác đã đăng nhập
    clock.at = 900;
    expect(await m1.s.push('c1')).toBe(false);
    expect(api.writes).toEqual([]);
    expect(kicked).toEqual(['c1']);
  });

  it('gộp 2 bản lệch lúc đăng nhập: cấp cao hơn → EXP cao hơn → bản lưu sau', async () => {
    for (const [loc, srv, srvAt, want] of [
      [sv(10, 999), sv(12, 0), 500, 'pulled'], // máy chủ cấp cao hơn dù EXP thấp
      [sv(12, 0), sv(10, 999), 500, 'pushed'], // máy này cấp cao hơn
      [sv(12, 50), sv(12, 400), 500, 'pulled'], // bằng cấp: EXP cao hơn
      [sv(12, 400), sv(12, 50), 500, 'pushed'],
      [sv(12, 50), sv(12, 50), 500, 'pushed'], // bằng cả hai: bản lưu sau (máy này 900 > 500)
      [sv(12, 50), sv(12, 50), 2000, 'pulled'], // bằng cả hai: máy chủ lưu sau
    ] as const) {
      const api = server();
      api.save = srv;
      api.updatedAt = srvAt;
      const l = { save: loc as object };
      const m = device(api, l);
      clock.at = 100;
      await m.s.ensure('c1', 'Sữa');
      api.save = srv;
      api.updatedAt = srvAt;
      clock.at = 900;
      expect(await m.s.login('S4821'), JSON.stringify([loc, srv, srvAt])).toEqual({ ok: true, charId: 'c1' });
      const winner = want === 'pulled' ? srv : loc;
      expect(api.save, JSON.stringify([loc, srv, srvAt])).toEqual(winner);
      expect(l.save).toEqual(winner);
    }
  });

  it('1 máy bình thường: sync/push dùng token cũ, không đổi token, không bị đá', async () => {
    const api = server();
    const kicked: string[] = [];
    const m = device(api, { save: sv(11) }, kicked);
    await m.s.ensure('c1', 'Sữa');
    for (let i = 0; i < 3; i++) {
      clock.at += 100;
      expect(['same', 'pushed']).toContain(await m.s.sync('c1'));
    }
    expect(api.cur).toBe('t0');
    expect(kicked).toEqual([]);
    expect(await m.s.needsLogin('c1')).toBe(false);
  });
  it('K-389 hai máy lệch sẵn (A cấp 12, B cấp 10): đăng nhập lần lượt → cả hai cấp 12, máy chủ chỉ 1 bản; máy bị đá nhập lại NHẬN bản máy chủ', async () => {
    const api = server();
    api.save = sv(10); // máy chủ đang giữ bản B
    api.updatedAt = 500;
    const lA = { save: sv(12) };
    const lB = { save: sv(10) };
    const A = device(api, lA);
    const B = device(api, lB);
    await A.loc.adopt('c1', 'S4821'); // cả hai đã có ID, chưa có token (lần đầu sau phát hành)
    await B.loc.adopt('c1', 'S4821');
    clock.at = 600;
    expect(await A.s.login('S4821')).toEqual({ ok: true, charId: 'c1' }); // A mạnh hơn → đẩy lên
    expect(api.save).toEqual(sv(12));
    clock.at = 700;
    expect(await B.s.login('S4821')).toEqual({ ok: true, charId: 'c1' }); // B yếu hơn → nhận bản máy chủ, đá A
    expect(lB.save).toEqual(sv(12));
    expect(api.save).toEqual(sv(12));
    clock.at = 800;
    expect(await A.s.sync('c1')).toBe('kicked');
    lA.save = sv(11); // bản cục bộ cũ của A (thấp hơn/khác) không được đè lên
    clock.at = 900;
    const before = api.writes.length;
    expect(await A.s.login('S4821')).toEqual({ ok: true, charId: 'c1' });
    expect(lA.save).toEqual(sv(12)); // A nhận bản máy chủ
    expect(api.writes.length).toBe(before);
    expect(api.save).toEqual(sv(12));
    expect(await B.s.sync('c1')).toBe('kicked');
  });

  it('K-389 máy bị đá có bản cục bộ CAO hơn máy chủ vẫn nhận bản máy chủ khi nhập lại ID (không đẩy bản cũ lên)', async () => {
    const api = server();
    const lA = { save: sv(11) };
    const A = device(api, lA);
    await A.s.ensure('c1', 'Sữa');
    const B = device(api, { save: sv(11) });
    await B.loc.adopt('c1', 'S4821');
    await B.s.login('S4821'); // đá A
    expect(await A.s.sync('c1')).toBe('kicked');
    lA.save = sv(40); // bản cục bộ cũ cao hơn
    clock.at = 900;
    const before = api.writes.length;
    await A.s.login('S4821');
    expect(lA.save).toEqual(sv(11));
    expect(api.writes.length).toBe(before);
  });

  it('K-389 gỡ khỏi máy này (✖): bản cục bộ + token mất, bản máy chủ còn; nhập ID lấy lại được', async () => {
    const api = server();
    const m = device(api, { save: sv(12) });
    await m.s.ensure('c1', 'Sữa');
    const before = JSON.stringify(api.save);
    await m.s.clear('c1');
    expect(await m.s.idOf('c1')).toBeNull();
    expect(await m.s.needsLogin('c1')).toBe(false);
    expect(JSON.stringify(api.save)).toBe(before); // không đụng máy chủ
    expect(api.writes).toEqual([]);
    expect(await m.s.login('S4821')).toEqual({ ok: true, charId: 'new-char' }); // lấy lại từ máy chủ
    expect(m.imported).toEqual([api.save]);
    expect(await m.s.idOf('new-char')).toBe('S4821');
  });
});
