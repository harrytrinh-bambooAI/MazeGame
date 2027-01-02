// K-260101-171: mở Balo lần đầu không chờ nối tiếp manifest → json → json → png; bé đang chơi thì hình được nạp sẵn.
import { afterAll, describe, expect, it, vi } from 'vitest';
import { createStore } from '@/app/store';

const asked: string[] = [];
const images: string[] = [];
const held: (() => void)[] = [];
const manifest = { atlases: ['guardian_m', 'ranger_f'].flatMap((g) => [1, 2].map((n) => ({ key: `${g}-${n}`, group: g, json: { '1': `${g}-${n}.json`, '2': `${g}-${n}.json` }, png: { '1': `${g}-${n}.png`, '2': `${g}-${n}.png` } }))), clips: [], bundles: {} };

vi.stubGlobal('Image', class {
  onload = () => {};
  set src(url: string) {
    images.push(url);
    queueMicrotask(() => this.onload());
  }
});
vi.stubGlobal('fetch', (url: string) => {
  asked.push(url);
  if (url === 'assets/manifest.json') return Promise.resolve({ json: () => Promise.resolve(manifest) });
  const json = { frames: {}, meta: { size: { w: 1, h: 1 } } };
  return new Promise((ok) => held.push(() => ok({ json: () => Promise.resolve(json) })));
});
afterAll(() => vi.unstubAllGlobals());
const flush = () => new Promise((ok) => setTimeout(ok, 0));

const { loadGroup, warmPlayingHero } = await import('./atlasSprite');

describe('hình bé ở Balo', () => {
  it('hai tờ json và ảnh được xin cùng lúc, không đợi nhau', async () => {
    const done = loadGroup('guardian_m');
    await flush();
    expect(asked).toEqual(['assets/manifest.json', 'assets/guardian_m-1.json', 'assets/guardian_m-2.json']);
    expect(images).toEqual(['assets/guardian_m-1.png', 'assets/guardian_m-2.png']);
    held.splice(0).forEach((f) => f());
    await done;
  });
  it('vào chơi thì nạp sẵn hình bé đang chơi, một lần', async () => {
    const store = createStore({ screen: 'title', charId: 'a' as string | null });
    warmPlayingHero({ store, character: { classId: 'ranger', gender: 'female', flags: {} } } as never);
    asked.length = 0;
    await flush();
    expect(asked).toEqual([]);
    store.set({ screen: 'playing' });
    await flush();
    expect(asked).toEqual(['assets/ranger_f-1.json', 'assets/ranger_f-2.json']);
    held.splice(0).forEach((f) => f());
    await flush();
    store.set({ screen: 'bag' });
    store.set({ screen: 'playing' });
    await flush();
    expect(asked).toHaveLength(2);
  });
});
