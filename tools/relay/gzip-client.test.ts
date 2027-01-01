// K-251231-967 (PD-849): app nén gzip gói nhân vật lớn khi gửi; máy không nén được và máy chủ cũ vẫn lưu được.
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gunzipSync } from 'node:zlib';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { RUN_GRANTS_KEPT } from '../../src/domain/loot/runGrants';
import { HttpAccountApi, SyncedAccountStore, serviceBridge } from '../../src/app/accountServer';
import { LocalGameService } from '../../src/services/local/LocalGameService';
import { content, harness, now } from '../../src/services/local/testkit';
import { MemoryStorage } from '../../src/storage/memoryStorage';
import { createAccountApi, MAX_SAVE_BYTES } from './accounts.mjs';

const mem = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
};

let base = '';
let close = () => {};
beforeAll(async () => {
  const api = createAccountApi({ originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 1000 });
  const server = createServer((q, s) => void api.handle(q, s, (q.url ?? '').split('?')[0]!));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => void server.close();
});
afterAll(() => close());
afterEach(() => vi.unstubAllGlobals());

type Sent = { method: string; type: string; body: string | ArrayBuffer | undefined };
const spy = () => {
  const sent: Sent[] = [];
  const f: typeof fetch = (url, init) => {
    sent.push({ method: init!.method!, type: (init!.headers as Record<string, string>)['Content-Type']!, body: init!.body as Sent['body'] });
    return fetch(url, init);
  };
  return { sent, f };
};
const big = { pad: 'x'.repeat(80_000) }; // trên ngưỡng nén 64 KB, dưới trần đăng ký 512 KB (K-251231-989)

describe('3.000 món chưa bán', () => {
  it('lên máy chủ và về máy khác đủ từng món, từng trường; thân nén ≤ 358 KB', async () => {
    const a = await harness(new MemoryStorage());
    const templates = [...content.itemTemplates.keys()];
    const rarities = [...content.rarityById.keys()];
    await a.ok('dev.grant', { items: Array.from({ length: 3000 }, (_, i) => ({ templateId: templates[i % templates.length]!, level: 1 + (i % 30), rarity: rarities[i % rarities.length]! })) });
    const save = JSON.parse(await a.svc.exportCharacter(a.charId)) as { items: unknown[] };
    const plain = Buffer.byteLength(JSON.stringify(save));
    expect(plain).toBeGreaterThan(MAX_SAVE_BYTES);

    const { sent, f } = spy();
    const store = new SyncedAccountStore(new LocalAccountStore(mem()), new HttpAccountApi(base, f), serviceBridge(() => a.svc), mem());
    const id = await store.ensure(a.charId, 'Bé');
    expect(id).toMatch(/^B\d{4}$/);
    const wire = (sent[0]!.body as ArrayBuffer).byteLength;
    console.log(`3000 món: gọn ${plain} B, nén ${wire} B`);
    expect(wire).toBeLessThanOrEqual(358 * 1024);

    const got = await new HttpAccountApi(base).get(id!);
    const { exportedAt: _a, ...want } = save as Record<string, unknown>;
    const { exportedAt: _b, ...have } = got.save as Record<string, unknown>;
    expect(have).toEqual(want);

    const b = new LocalGameService(new MemoryStorage(), content, { allowDev: false, now }); // máy mới, chưa có nhân vật nào
    await b.init();
    const other = new SyncedAccountStore(new LocalAccountStore(mem()), new HttpAccountApi(base), serviceBridge(() => b), mem());
    const r = await other.login(id!);
    expect(r.ok).toBe(true);
    const back = JSON.parse(await b.exportCharacter((r as { charId: string }).charId)) as { items: unknown[] };
    expect(back.items).toEqual(save.items);
  }, 300_000);
});

describe('ca nặng nhất của sổ phần thưởng (K-251231-982)', () => {
  // Ván 3 bé ở Lâu Đài: 189 nguồn thưởng + tối đa 180 quái hồi; giữ 5 lượt gần nhất + lượt đang chơi.
  const KEYS_PER_RUN = 366;
  const RUNS = RUN_GRANTS_KEPT + 1;

  it('cả gói trên 512 KB khi chưa nén: bé chưa có ID vẫn được cấp, máy khác tải về đủ sổ và đồ', async () => {
    const storage = new MemoryStorage();
    const a = await harness(storage);
    const give = async (n: number) =>
      (await a.ok<{ itemIds: string[] }>('dev.grant', { items: Array.from({ length: n }, () => ({ templateId: 'forest_ring', level: 10, rarity: 'legendary' })) })).itemIds;
    await a.ok('item.sell', { itemIds: await give(100), confirm: true });
    await give(300);
    const runIds = Array.from({ length: RUNS }, () => randomUUID());
    await a.ok('maze.save', { mazeKey: 'active', levelId: 'gen:sun_moon_castle:1', seed: 'x', runId: runIds[0]!, state: { pad: 'x'.repeat(4200) } }); // lượt đang chơi dở
    const grants = runIds.map((run, r) => {
      return Array.from({ length: KEYS_PER_RUN }, (_, s) => ({ charId: a.charId, key: `run:${run}:e${s}`, requestId: randomUUID(), at: 1_800_000_000_000 + r }));
    }).flat();
    await a.storage.commit(grants.map((value) => ({ store: 'grants' as const, op: 'put' as const, value })));
    const h = await a.reopen();
    const save = JSON.parse(await h.svc.exportCharacter(h.charId)) as { items: unknown[]; grants: unknown[] };
    const plain = Buffer.byteLength(JSON.stringify(save));
    expect(save.grants).toHaveLength(RUNS * KEYS_PER_RUN);
    expect(plain).toBeGreaterThan(MAX_SAVE_BYTES);

    const { sent, f } = spy();
    const store = new SyncedAccountStore(new LocalAccountStore(mem()), new HttpAccountApi(base, f), serviceBridge(() => h.svc), mem());
    const id = await store.ensure(h.charId, 'Bé');
    expect(id).toMatch(/^B\d{4}$/);
    const wire = (sent.at(-1)!.body as ArrayBuffer).byteLength;
    console.log(`[982] ${save.grants.length} khoá: gọn ${plain} B, nén ${wire} B`);
    expect(wire).toBeLessThanOrEqual(MAX_SAVE_BYTES);
    const got = (await new HttpAccountApi(base).get(id!)).save as typeof save;
    expect(got.grants).toEqual(save.grants);
    expect(got.items).toEqual(save.items);
  }, 300_000);
});

describe('phía app', () => {
  it('gói nhỏ gửi như cũ (JSON thường)', async () => {
    const { sent, f } = spy();
    await new HttpAccountApi(base, f).create('Kem', { a: 1 }, 5);
    expect(sent).toEqual([{ method: 'POST', type: 'application/json', body: JSON.stringify({ name: 'Kem', save: { a: 1 }, updatedAt: 5 }) }]);
  });

  it('máy không có CompressionStream (iOS cũ) gửi thường', async () => {
    vi.stubGlobal('CompressionStream', undefined);
    const { sent, f } = spy();
    await new HttpAccountApi(base, f).create('Kem', big, 5);
    expect(sent.map((s) => [s.type, typeof s.body])).toEqual([['application/json', 'string']]);
  });

  it('gói lớn gửi nén, giải ra đúng thân', async () => {
    const { sent, f } = spy();
    await new HttpAccountApi(base, f).create('Kem', big, 5);
    expect(sent.map((s) => s.type)).toEqual(['application/octet-stream']);
    expect(JSON.parse(gunzipSync(Buffer.from(sent[0]!.body as ArrayBuffer)).toString())).toEqual({ name: 'Kem', save: big, updatedAt: 5 });
  });

  // Máy chủ cũ: đọc thân thành chuỗi rồi JSON.parse → 400; qua Vercel chuỗi rác có thể phình quá trần → 413.
  for (const status of [400, 413]) {
    it(`máy chủ cũ trả ${status} cho thân nén: gửi lại dạng thường đúng một lần`, async () => {
      const types: string[] = [];
      const old = (async (_u: string, init: RequestInit) => {
        types.push(typeof init.body);
        return typeof init.body === 'string' ? new Response('{"saved":true,"updatedAt":9}') : new Response('{"error":"bad_request"}', { status });
      }) as unknown as typeof fetch;
      expect((await new HttpAccountApi('https://r', old).put('K0001', big, 9, 't')).saved).toBe(true);
      expect(types).toEqual(['object', 'string']);
    });
  }

  it('cả hai dạng đều bị từ chối: báo lỗi, không lặp', async () => {
    let n = 0;
    const no = (async () => (n++, new Response('{"error":"too_large"}', { status: 413 }))) as unknown as typeof fetch;
    await expect(new HttpAccountApi('https://r', no).put('K0001', big, 9, 't')).rejects.toMatchObject({ status: 413 });
    expect(n).toBe(2);
  });

  it('lỗi khác (409 phiên bị thay) không gửi lại', async () => {
    let n = 0;
    const no = (async () => (n++, new Response('{"error":"session_replaced"}', { status: 409 }))) as unknown as typeof fetch;
    await expect(new HttpAccountApi('https://r', no).put('K0001', big, 9, 't')).rejects.toMatchObject({ status: 409 });
    expect(n).toBe(1);
  });
});

