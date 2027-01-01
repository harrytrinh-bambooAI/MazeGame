// HP-2 (TECH-100-PAIR-LOAD mục 3): `ensurePair` tải hình cặp khi cần; bé gốc không tốn một yêu cầu mạng nào.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AssetManifest } from '@/assets/types';
import { heroAtlas, kidOf } from '@/domain/character/look';
import type { ClassId } from '@/content';

const entry = (key: string, group: string) => ({
  key,
  group,
  png: { '1': `atlases/${key}.webp`, '2': `atlases/${key}@2x.webp` },
  json: { '1': `atlases/${key}.json`, '2': `atlases/${key}@2x.json` },
});
const SHEET = {
  atlases: [entry('mage_f_sua-0', 'mage_f_sua'), entry('mage_f_sua-1', 'mage_f_sua'), entry('ranger_m_kem', 'ranger_m_kem')],
  clips: [
    { key: 'mage_f_sua.idle.down', atlas: 'mage_f_sua-0', frames: ['idle_down/00'], fps: 12, loop: true },
    { key: 'ranger_m_kem.idle.down', atlas: 'ranger_m_kem', frames: ['idle_down/00'], fps: 12, loop: true },
  ],
  bundles: { hero_pairs: ['mage_f_sua-0', 'mage_f_sua-1', 'ranger_m_kem'] },
};
const FILES = { 'assets/atlases/hero_pairs.json': 'aaaa1111', 'assets/atlases/mage_f_sua-0.webp': 'bbbb2222' };

/** Một phần manifest.json: hình nghề thêm sau (K-260101-168) nằm ở sổ chính. */
const MAIN = {
  atlases: [...['alchemist_f', 'beastmaster_m', 'beasts', 'fx_beastmaster', 'mage_f', 'assassin_m'].map((g) => entry(`${g}-0`, g))],
  clips: [],
  bundles: {},
};

let asked: string[] = [];
let fail: (url: string) => boolean = () => false;
const fetchMock = vi.fn(async (url: string) => {
  asked.push(url);
  if (fail(url)) return new Response('', { status: 404 });
  if (url.startsWith('assets/asset-manifest.json')) return Response.json({ files: FILES });
  if (url.startsWith('assets/atlases/hero_pairs.json')) return Response.json(SHEET);
  if (url === 'assets/manifest.json') return Response.json(MAIN);
  return new Response('x');
});
const load = () => import('@/assets/pairs');
/** Đúng cách main.ts đặt tên cặp đang dùng lúc mở app. */
const inUse = (classId: ClassId, g: 'm' | 'f', flags: Record<string, true>) => heroAtlas(classId, g, kidOf({ classId, flags }));

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal('location', { search: '' });
  vi.stubGlobal('window', { innerWidth: 900, innerHeight: 400, devicePixelRatio: 1, matchMedia: () => ({ matches: true }), addEventListener() {} });
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('PROD', true);
  asked = [];
  fail = () => false;
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('K-260101-168 · nghề thêm sau tải khi có bé cần', () => {
  const pages = () => asked.filter((u) => u.includes('/atlases/')).map((u) => u.replace(/\?.*/, '')).sort();
  const of = (...keys: string[]) => keys.flatMap((k) => [`assets/atlases/${k}@2x.json`, `assets/atlases/${k}@2x.webp`]).sort();

  it('Dược Sĩ: đúng hình của mình; Gọi Thú: thêm hình thú và hiệu ứng', async () => {
    const p = await load();
    p.setPairScale(2);
    expect(p.pairReady('alchemist_f')).toBe(false);
    expect(await p.ensurePair('alchemist_f')).toBe(true);
    expect(pages()).toEqual(of('alchemist_f-0'));
    expect(p.pairReady('alchemist_f')).toBe(true);
    asked = [];
    expect(await p.ensurePair('beastmaster_m')).toBe(true);
    expect(pages()).toEqual(of('beastmaster_m-0', 'beasts-0', 'fx_beastmaster-0'));
  });

  it('cặp của nghề thêm sau kéo theo hình nghề làm đường lùi', async () => {
    const p = await load();
    p.setPairScale(2);
    await p.ensurePair('beastmaster_m_bo');
    await vi.waitFor(() => expect(p.pairReady('beastmaster_m')).toBe(true));
    expect(pages()).toEqual(expect.arrayContaining(of('beastmaster_m-0', 'beasts-0', 'fx_beastmaster-0')));
  });

  it('phần tải trước: không có bé nghề thêm sau thì bỏ hết; có thì chỉ thêm đúng nghề đó', async () => {
    const p = await load();
    const names = (kids: string[]) => p.preloadAtlases(MAIN.atlases, kids).map((a) => a.group);
    expect(names(['mage_f', 'guardian_m_kem'])).toEqual(['mage_f']);
    expect(names(['assassin_m', 'mage_f'])).toEqual(['mage_f', 'assassin_m']);
    expect(names(['beastmaster_m_bo'])).toEqual(['beastmaster_m', 'beasts', 'fx_beastmaster', 'mage_f']);
  });
});

describe('ensurePair', () => {
  it('cặp gốc của ba nghề cũ: không một yêu cầu mạng', async () => {
    const p = await load();
    const names = [inUse('guardian', 'f', {}), inUse('mage', 'm', { 'look:kem': true }), inUse('ranger', 'm', {})];
    for (const name of names) expect(await p.ensurePair(name)).toBe(true);
    expect(asked).toEqual([]);
    expect(p.pairReady('mage_f')).toBe(true);
  });

  it('gọi 5 lần cùng lúc: mỗi tệp tải đúng một lần, một độ nét, đường dẫn kèm ?h= như bộ nạp cảnh', async () => {
    const p = await load();
    expect(p.pairReady('mage_f_sua')).toBe(false);
    expect(await Promise.all(Array.from({ length: 5 }, () => p.ensurePair('mage_f_sua')))).toEqual([true, true, true, true, true]);
    expect(asked).toEqual([
      'assets/asset-manifest.json',
      'assets/atlases/hero_pairs.json?h=aaaa1111',
      'assets/atlases/mage_f_sua-0.webp?h=bbbb2222',
      'assets/atlases/mage_f_sua-0.json',
      'assets/atlases/mage_f_sua-1.webp',
      'assets/atlases/mage_f_sua-1.json',
    ]);
    expect(p.pairReady('mage_f_sua')).toBe(true);
    await p.ensurePair('mage_f_sua');
    expect(asked).toHaveLength(6);
  });

  it('hai cặp khác nhau: sổ tải một lần; ?res ép độ nét thì tải đúng độ nét đó', async () => {
    const p = await load();
    p.setPairScale(2);
    await Promise.all([p.ensurePair(inUse('mage', 'f', { 'look:sua': true })), p.ensurePair(inUse('ranger', 'm', { 'look:kem': true }))]);
    expect(asked.filter((u) => u.includes('hero_pairs.json'))).toHaveLength(1);
    const sheets = asked.filter((u) => u.includes('.webp'));
    expect(sheets).toHaveLength(3);
    expect(sheets.every((u) => u.includes('@2x.webp'))).toBe(true);
  });

  it('cặp chưa xuất: false, không tải tờ nào, không thử lại', async () => {
    const p = await load();
    expect(await p.ensurePair('guardian_m_bo')).toBe(false);
    expect(asked.filter((u) => /\.webp/.test(u))).toEqual([]);
    expect(asked).toHaveLength(2);
  });

  it('chưa xuất cặp nào (sổ không có: 404 hoặc trang HTML của dev server): false ngay, không thử lại, cảnh khỏi chờ', async () => {
    for (const res of [() => new Response('', { status: 404 }), () => new Response('<!doctype html>', { headers: { 'content-type': 'text/html' } })]) {
      vi.resetModules();
      asked = [];
      vi.stubGlobal('fetch', async (url: string) => (url.includes('hero_pairs.json') ? (asked.push(url), res()) : fetchMock(url)));
      const p = await load();
      expect(await p.ensurePair('mage_f_sua')).toBe(false);
      expect(await p.ensurePair('ranger_m_kem')).toBe(false);
      expect(asked.filter((u) => u.includes('hero_pairs.json'))).toHaveLength(1);
    }
  }, 2000);

  it('tải lỗi: thử lại 2 lần cách 3 giây rồi thôi, không ném; lần gọi sau thử lại từ đầu', async () => {
    vi.useFakeTimers();
    const p = await load();
    fail = (u) => u.includes('.webp');
    const first = p.ensurePair('ranger_m_kem');
    const count = () => asked.filter((u) => u.includes('.webp')).length;
    await vi.advanceTimersByTimeAsync(0);
    expect(count()).toBe(1);
    await vi.advanceTimersByTimeAsync(2999);
    expect(count()).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(count()).toBe(2);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await first).toBe(false);
    expect(count()).toBe(3);
    expect(p.pairReady('ranger_m_kem')).toBe(false);
    fail = () => false;
    expect(await p.ensurePair('ranger_m_kem')).toBe(true);
  });

  it('gộp sổ cặp vào sổ đang dùng: chỉ cặp đã sẵn sàng, gộp nhiều lần không nhân đôi', async () => {
    const p = await load();
    const base: AssetManifest = { version: 1, frameSize: { sprite: 128, tile: 64, icon: 64 }, spriteAnchor: { x: 64, y: 112 }, atlases: [entry('mage_f', 'mage_f')], clips: [], bundles: { core: ['mage_f'] } };
    expect(p.withPairs(structuredClone(base))).toEqual(base);
    await p.ensurePair('mage_f_sua');
    const m = p.withPairs(p.withPairs(structuredClone(base)));
    expect(m.atlases.map((a) => a.key)).toEqual(['mage_f', 'mage_f_sua-0', 'mage_f_sua-1']);
    expect(m.clips.map((c) => c.key)).toEqual(['mage_f_sua.idle.down']);
    expect(m.bundles).toEqual({ core: ['mage_f'], hero_pairs: ['mage_f_sua-0', 'mage_f_sua-1'] });
  });
});

describe('phần tải trước cho chơi mất mạng (offline.ts)', () => {
  it('danh sách `warm` giống hệt trước và sau khi tải một cặp', async () => {
    const posted: string[][] = [];
    const sw = { postMessage: (m: { urls: string[] }) => posted.push(m.urls) };
    const manifest = { atlases: [entry('mage_f', 'mage_f')] };
    vi.stubGlobal('fetch', async (url: string) => (url === 'assets/manifest.json' ? Response.json(manifest) : url.includes('splash') ? Response.json({ images: [] }) : fetchMock(url)));
    vi.stubGlobal('navigator', { serviceWorker: { register: async () => ({ addEventListener() {}, active: sw, waiting: null }), ready: Promise.resolve(), addEventListener() {}, controller: sw } });
    vi.stubGlobal('document', { readyState: 'complete', addEventListener() {}, querySelector: () => null });
    const { registerOffline } = await import('@/offline');
    const p = await load();
    registerOffline();
    await vi.waitFor(() => expect(posted).toHaveLength(1));
    expect(await p.ensurePair('mage_f_sua')).toBe(true);
    registerOffline();
    await vi.waitFor(() => expect(posted).toHaveLength(2));
    expect(posted[1]).toEqual(posted[0]);
    expect(posted[0]!.join()).not.toContain('mage_f_sua');
  });
});

describe('K-260101-117 · tờ tải khi cần', () => {
  const lazy = (key: string) => ({ key, png: { '1': `atlases/${key}.png`, '2': `atlases/${key}@2x.png` }, json: { '1': `atlases/${key}.json`, '2': `atlases/${key}@2x.json` } });
  const withLazy = { ...SHEET, atlases: [...SHEET.atlases, lazy('icons_portraits_pairs'), lazy('props_class')], bundles: { ...SHEET.bundles, lazy: ['icons_portraits_pairs', 'props_class'] } };
  beforeEach(() => void fetchMock.mockImplementation(async (url: string) => (asked.push(url), url.startsWith('assets/atlases/hero_pairs.json') ? Response.json(withLazy) : url.startsWith('assets/asset-manifest.json') ? Response.json({ files: FILES }) : new Response('x'))));

  it('cặp đầu tiên kéo theo tờ chân dung cặp, không kéo hình Bệ; tờ nằm đúng bundle `lazy`', async () => {
    const p = await load();
    await p.ensurePair('mage_f_sua');
    await p.ensurePair(p.PAIR_PORTRAITS);
    expect(asked.filter((u) => u.includes('icons_portraits_pairs'))).toHaveLength(2);
    expect(asked.some((u) => u.includes('props_class'))).toBe(false);
    const m = p.withPairs({ atlases: [], clips: [], bundles: {} } as unknown as AssetManifest);
    expect(m.bundles['lazy']).toEqual(['icons_portraits_pairs']);
    expect(m.bundles['hero_pairs']).toEqual(['mage_f_sua-0', 'mage_f_sua-1']);
  });

  it('hình Bệ chỉ tải khi được hỏi', async () => {
    const p = await load();
    expect(p.pairReady(p.CLASS_PROPS)).toBe(false);
    expect(await p.ensurePair(p.CLASS_PROPS)).toBe(true);
    expect(asked.filter((u) => u.includes('props_class'))).toHaveLength(2);
    expect(asked.some((u) => u.includes('portraits'))).toBe(false);
  });
});
