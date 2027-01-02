// K-260101-451: máy không nén được (iOS < 16.4, app 0.9.6) gửi bản lưu thô. Quá 512 KB mà máy chủ từ chối thì máy chủ giữ bản cũ,
// và lần nhập lại ID (sau khi máy khác đăng nhập) bản cũ đó đè mất đồ trên máy.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore, serviceBridge } from '../../src/app/accountServer';
import { getContent } from '../../src/content';
import { craftItemSpec, makeItemRecord } from '../../src/domain/items/items';
import { LocalGameService } from '../../src/services/local/LocalGameService';
import { MemoryStorage } from '../../src/storage/memoryStorage';
import { memoryStore } from './accounts-store.mjs';
import { createAccountApi, MAX_INFLATED_BYTES, MAX_SAVE_BYTES } from './accounts.mjs';

const content = getContent();
let base = '';
let close = () => {};
beforeAll(async () => {
  const api = createAccountApi({ store: memoryStore(), originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 1000 });
  const server = createServer((q, s) => void api.handle(q, s, (q.url ?? '').split('?')[0]!));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => void server.close();
});
afterAll(() => close());
beforeEach(() => void vi.stubGlobal('CompressionStream', undefined)); // iOS < 16.4
afterEach(() => void vi.unstubAllGlobals());

let clock = Date.now() - 100_000;
async function device() {
  const disk = new MemoryStorage();
  const svc = new LocalGameService(disk, content, { allowDev: true, now: () => ++clock });
  await svc.init();
  const m = new Map<string, string>();
  const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
  const local = new LocalAccountStore(kv);
  const store = new SyncedAccountStore(local, new HttpAccountApi(base), serviceBridge(() => svc), kv);
  const items = async () => (await disk.exportData()).items.length;
  return { disk, svc, local, store, items };
}
async function addItems(d: Awaited<ReturnType<typeof device>>, charId: string, n: number) {
  const tpl = [...content.itemTemplates.values()].filter((t) => !t.quest);
  await d.disk.commit(
    Array.from({ length: n }, (_, i) => {
      const spec = craftItemSpec(content, { template: tpl[i % tpl.length]!, level: 1 + (i % 40), rarity: content.rarities[i % content.rarities.length]!.id, forClass: 'guardian', variant: 'defense' as never });
      return { store: 'items' as const, op: 'put' as const, value: makeItemRecord(spec, { id: crypto.randomUUID(), charId, source: 'DROP', now: ++clock }) };
    }),
  );
  await d.svc.openCharacter(charId);
  await d.svc.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), gold: 100 });
}

describe('K-451 · bản lưu thô trên 512 KB', () => {
  it('lưu được; máy khác đăng nhập rồi máy cũ nhập lại ID không mất đồ', async () => {
    const a = await device();
    const charId = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' }, { starterKit: true })).id;
    const id = (await a.store.ensure(charId, 'Bơ'))!;
    await addItems(a, charId, 3000);
    const have = await a.items();
    const size = Buffer.byteLength(await a.svc.exportCharacter(charId));
    expect(size).toBeGreaterThan(MAX_SAVE_BYTES);
    const first = await a.store.sync(charId);

    const b = await device();
    expect((await b.store.login(id)).ok).toBe(true); // máy khác đăng nhập: máy cũ bị đá
    const onB = await b.items();
    const kicked = await a.store.sync(charId);
    expect((await a.store.login(id)).ok).toBe(true); // bé nhập lại ID trên máy cũ
    console.log(`K451 ${Math.round(size / 1024)} KB · lượt đẩy ${first} · máy kia nhận ${onB} món · máy cũ ${kicked} · máy cũ còn ${await a.items()} / ${have}`);
    expect(await a.items()).toBe(have);
    expect(first).toBe('pushed');
    expect(onB).toBe(have);
  });

  it('trần thô vẫn có: đăng ký giữ 512 KB, PUT trên 4 MB vẫn 413', async () => {
    const api = new HttpAccountApi(base);
    await expect(api.create('Na', { saveVersion: 6, p: 'a'.repeat(MAX_SAVE_BYTES) }, 5)).rejects.toMatchObject({ status: 413 });
    const r = await api.create('Na', { saveVersion: 6 }, 5);
    await expect(api.put(r.id, { saveVersion: 6, p: 'a'.repeat(MAX_INFLATED_BYTES) }, 9, r.token)).rejects.toMatchObject({ status: 413 });
  });
});
