// K-260101-172: «Đã tải xong» chỉ hiện khi vừa tải xong một BẢN MỚI (phiên bản service worker đổi).
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/game/config', () => ({ RES: 2 }));
vi.mock('@/ui/splashArt', () => ({ splashCastJson: () => 'assets/splash/splash_cast@2x.json' }));

const atlas = (key: string) => ({ key, png: { '2': `${key}.png` }, json: { '2': `${key}.json` } });
const saved = new Map<string, string>();

/** Một lần mở app: trả về số lần báo «Đã tải xong». `sw` = phiên bản SW đang điều khiển (undefined = SW đời cũ). */
async function open(sw: string | undefined, kids: string[] = [], opts: { cast?: boolean; failed?: number } = {}) {
  vi.resetModules();
  let listen: ((e: unknown) => void) | undefined;
  const worker = { postMessage: () => listen!({ data: { type: 'warmed', failed: opts.failed ?? 0, ...(sw ? { version: sw } : {}) } }) };
  const reg = { active: worker, waiting: null, installing: null, addEventListener() {}, update: async () => {} };
  vi.stubEnv('PROD', true);
  vi.stubGlobal('location', { search: '' });
  vi.stubGlobal('window', { addEventListener() {} });
  vi.stubGlobal('document', { readyState: 'complete', addEventListener() {}, querySelector: () => ({ getAttribute: () => 'build/index-a.js' }) });
  vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v) });
  vi.stubGlobal('navigator', { serviceWorker: { register: async () => reg, ready: Promise.resolve(), controller: worker, addEventListener: (t: string, f: (e: unknown) => void) => t === 'message' && (listen = f) } });
  vi.stubGlobal('fetch', async (u: string) => {
    if (u.startsWith('assets/splash/')) {
      if (opts.cast === false) throw new Error('mất mạng');
      return Response.json({ images: ['a.webp'] });
    }
    return Response.json({ atlases: [atlas('guardian_m'), atlas('assassin_f')] });
  });
  const onReady = vi.fn();
  (await import('@/offline')).registerOffline(onReady, () => kids);
  await new Promise((r) => setTimeout(r, 20));
  return onReady.mock.calls.length;
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('«Đã tải xong»', () => {
  it('lần đầu báo; mở lại, đổi nghề bé, thiếu tờ màn chào: không báo lại', async () => {
    saved.clear();
    expect(await open('v1')).toBe(1);
    expect(await open('v1')).toBe(0);
    expect(await open('v1', ['assassin_f'])).toBe(0);
    expect(await open('v1', [], { cast: false })).toBe(0);
  });
  it('bản mới tải xong thì báo một lần; tải thiếu thì chưa báo; SW đời cũ không báo', async () => {
    saved.clear();
    await open('v1');
    expect(await open(undefined)).toBe(0);
    expect(await open('v2', [], { failed: 1 })).toBe(0);
    expect(await open('v2')).toBe(1);
    expect(await open('v2')).toBe(0);
  });
  it('service worker gửi kèm phiên bản của nó', () => {
    expect(readFileSync('tools/sw.template.js', 'utf8')).toMatch(/type: 'warmed',[^}]*version: VERSION/);
  });
});
