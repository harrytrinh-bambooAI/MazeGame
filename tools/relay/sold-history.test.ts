// K-251231-956: gói nhân vật vượt 512 KB bị máy chủ trả 413; mở nhân vật là gọn lại và đồng bộ được.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, it, vi } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore, serviceBridge } from '../../src/app/accountServer';
import { harness } from '../../src/services/local/testkit';
import { MemoryStorage } from '../../src/storage/memoryStorage';
import { createAccountApi, MAX_SAVE_BYTES } from './accounts.mjs';

const mem = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
};

it('máy đang kẹt 413: mở nhân vật rồi đồng bộ là đẩy lên được', async () => {
  const api = createAccountApi({ originAllowed: () => true, clientIp: () => '10.0.0.1', maxBytes: MAX_SAVE_BYTES }); // trần thô 512 KB như máy chủ đang chạy
  const server = createServer((q, s) => void api.handle(q, s, (q.url ?? '').split('?')[0]!));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  vi.stubGlobal('CompressionStream', undefined); // máy không nén được (PD-849): vẫn trần 512 KB
  try {
    const storage = new MemoryStorage();
    const first = await harness(storage);
    const store = new SyncedAccountStore(new LocalAccountStore(mem()), new HttpAccountApi(`http://127.0.0.1:${(server.address() as AddressInfo).port}`), serviceBridge(() => first.svc), mem());
    await store.ensure(first.charId, 'Bé');
    const { itemIds } = await first.ok<{ itemIds: string[] }>('dev.grant', { items: [{ templateId: 'forest_ring', level: 1, rarity: 'common' }] });
    await first.ok('item.sell', { itemIds, confirm: true });
    const data = await storage.exportData();
    const [item, sale] = [data.items[0]!, data.sales[0]!];
    for (let i = 0; i < 1100; i++) {
      data.items.push({ ...item, id: `sold-${i}` });
      data.sales.push({ ...sale, id: `sale-${i}`, itemId: `sold-${i}` });
    }
    data.characters[0]!.updatedAt += 1;
    await storage.replaceAll(data);
    const size = async () => Buffer.byteLength(JSON.stringify(JSON.parse(await first.svc.exportCharacter(first.charId))));
    expect(await size()).toBeGreaterThan(MAX_SAVE_BYTES);
    expect(await store.sync(first.charId)).toBe('offline');
    await first.reopen(); // dịch vụ mới trên cùng kho, mở nhân vật
    expect(await size()).toBeLessThan(100 * 1024);
    expect(await store.sync(first.charId)).toBe('pushed');
  } finally {
    server.close();
    vi.unstubAllGlobals();
  }
}, 60_000);
