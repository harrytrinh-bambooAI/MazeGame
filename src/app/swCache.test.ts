// UPD-R2/R3: logic cache của tools/sw.template.js, chạy với CacheStorage giả (e2e offline không ổn định nên kiểm ở đây).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Req = { url: string; method?: string; mode?: string };
const key = (r: Req | string) => (typeof r === 'string' ? r : r.url);

class FakeCache {
  m = new Map<string, { url: string; ok: boolean }>();
  async match(r: Req | string) {
    const hit = this.m.get(key(r));
    return hit ? { ...hit } : undefined;
  }
  async put(r: Req | string, res: { ok: boolean }) {
    this.m.set(key(r), { url: key(r), ok: res.ok });
  }
  async addAll(urls: string[]) {
    for (const u of urls) this.m.set(u, { url: u, ok: true });
  }
  async keys() {
    return [...this.m.keys()].map((url) => ({ url }));
  }
}

function boot(version: string, store: Map<string, FakeCache>, fetchImpl: (r: Req) => Promise<{ ok: boolean }>, hashes: Record<string, string> = {}) {
  const open = async (n: string) => {
    if (!store.has(n)) store.set(n, new FakeCache());
    return store.get(n)!;
  };
  const cachesApi = {
    open,
    keys: async () => [...store.keys()],
    delete: async (n: string) => store.delete(n),
    match: async (r: Req | string) => {
      for (const c of store.values()) {
        const h = await c.match(r);
        if (h) return h;
      }
      return undefined;
    },
  };
  const handlers: Record<string, (e: unknown) => void> = {};
  const self = {
    addEventListener: (t: string, fn: (e: unknown) => void) => (handlers[t] = fn),
    registration: { scope: 'http://x/' },
    location: { origin: 'http://x' },
    clients: { claim: async () => undefined },
    skipWaiting: () => undefined,
  };
  const src = readFileSync('tools/sw.template.js', 'utf8').replace("'__VERSION__'", JSON.stringify(version)).replace('__SHELL__', '["http://x/index.html"]').replace('__HASHES__', JSON.stringify(hashes));
  new Function('self', 'caches', 'fetch', 'URL', src)(self, cachesApi, fetchImpl, URL);
  const run = async (t: string, ev: Record<string, unknown>) => {
    let p: Promise<unknown> = Promise.resolve();
    handlers[t]!({ ...ev, waitUntil: (x: Promise<unknown>) => (p = x), respondWith: (x: Promise<unknown>) => (p = x) });
    return p;
  };
  return { run };
}

const HASH = createHash('sha1').update('atlas').digest('hex').slice(0, 8);

describe('sw.template cache', () => {
  it('R3: kích hoạt bản mới giữ atlas/giọng đã tải, xoá phần còn lại của cache cũ', async () => {
    const store = new Map<string, FakeCache>();
    const old = new FakeCache();
    await old.put('http://x/assets/atlases/a.png?h=aaaaaaaa', { ok: true });
    await old.put('http://x/audio/voice/v.mp3', { ok: true });
    await old.put('http://x/assets/index-old.js', { ok: true });
    store.set('mca-old', old);
    const sw = boot('new', store, async () => ({ ok: true }), { 'assets/atlases/a.png': 'aaaaaaaa' });
    await sw.run('install', {});
    await sw.run('activate', {});
    expect([...store.keys()]).toEqual(['mca-new-r4']);
    const urls = [...store.get('mca-new-r4')!.m.keys()];
    expect(urls).toContain('http://x/assets/atlases/a.png?h=aaaaaaaa');
    expect(urls).toContain('http://x/audio/voice/v.mp3');
    expect(urls).not.toContain('http://x/assets/index-old.js');
  });

  it('B-281: atlas cũ không mã băm (bản ≤0.8.1) hoặc mã đã đổi bị bỏ khi kích hoạt; atlas đổi nội dung tải lại từ mạng', async () => {
    const store = new Map<string, FakeCache>();
    const old = new FakeCache();
    await old.put('http://x/assets/atlases/icons_items.png', { ok: true }); // bản cũ không mã băm
    await old.put('http://x/assets/atlases/fx_skills.png?h=11111111', { ok: true }); // mã cũ
    await old.put('http://x/audio/voice/v.mp3', { ok: true }); // giọng: tên đã băm → giữ
    store.set('mca-old', old);
    let fetched = 0;
    const sw = boot('new', store, async () => (fetched++, { ok: true, clone() { return this; }, arrayBuffer: async () => new TextEncoder().encode('atlas').buffer } as never), { 'assets/atlases/icons_items.png': HASH, 'assets/atlases/fx_skills.png': '22222222' });
    await sw.run('install', {});
    await sw.run('activate', {});
    const urls = [...store.get('mca-new-r4')!.m.keys()];
    expect(urls).toEqual(expect.arrayContaining(['http://x/audio/voice/v.mp3']));
    expect(urls.filter((u) => u.includes('atlases'))).toEqual([]);
    fetched = 0; // đếm từ đây: lần tải của bước cài shell không tính
    // trang xin atlas không mã băm → không được trả bản cũ, phải ra mạng và lưu dưới URL có mã
    await sw.run('fetch', { request: { url: 'http://x/assets/atlases/icons_items.png', method: 'GET', mode: 'cors' } });
    expect(fetched).toBe(1);
    expect([...store.get('mca-new-r4')!.m.keys()]).toContain(`http://x/assets/atlases/icons_items.png?h=${HASH}`);
    await sw.run('fetch', { request: { url: 'http://x/assets/atlases/icons_items.png', method: 'GET', mode: 'cors' } });
    expect(fetched).toBe(1); // lần 2: trúng cache
  });

  it('B-293: tải về lệch mã băm thì trả cho trang nhưng không lưu cache', async () => {
    const store = new Map<string, FakeCache>();
    const sw = boot('cur', store, async () => ({ ok: true, clone() { return this; }, arrayBuffer: async () => new TextEncoder().encode('khac').buffer } as never), { 'assets/atlases/icons_items.png': HASH });
    const res = (await sw.run('fetch', { request: { url: 'http://x/assets/atlases/icons_items.png', method: 'GET', mode: 'cors' } })) as { ok: boolean };
    expect(res.ok).toBe(true);
    expect([...(store.get('mca-cur-r4')?.m.keys() ?? [])].filter((u) => u.includes('icons_items'))).toEqual([]);
  });

  it('R2: trượt cache của mình thì lấy từ cache mca-* khác, không ra mạng', async () => {
    const store = new Map<string, FakeCache>();
    const other = new FakeCache();
    await other.put('http://x/assets/lobby-new.js', { ok: true });
    store.set('mca-other', other);
    let fetched = 0;
    const sw = boot('cur', store, async () => (fetched++, { ok: true }));
    const res = (await sw.run('fetch', { request: { url: 'http://x/assets/lobby-new.js', method: 'GET', mode: 'cors' } })) as { url: string };
    expect(res.url).toBe('http://x/assets/lobby-new.js');
    expect(fetched).toBe(0);
  });

  it('ACCV-R1: /api/ không bị SW chặn (không respondWith) và không vào cache', async () => {
    const store = new Map<string, FakeCache>();
    let fetched = 0;
    const sw = boot('cur', store, async () => (fetched++, { ok: true }));
    for (let i = 0; i < 2; i++) {
      const res = await sw.run('fetch', { request: { url: 'http://x/api/accounts/abc', method: 'GET', mode: 'cors' } });
      expect(res).toBeUndefined(); // không gọi respondWith → trình duyệt tự đi mạng ở cả lần 1 và lần 2
    }
    expect([...store.values()].some((c) => [...c.m.keys()].some((k) => k.includes('/api/')))).toBe(false);
    expect(fetched).toBe(0);
  });

  it('ACCV-R1: tên cache đổi (-r4) để SW cũ bị xoá khi kích hoạt', async () => {
    const store = new Map<string, FakeCache>();
    store.set('mca-cur', new FakeCache());
    const sw = boot('cur', store, async () => ({ ok: true }));
    await sw.run('install', {});
    await sw.run('activate', {});
    expect([...store.keys()]).toEqual(['mca-cur-r4']);
  });
});
