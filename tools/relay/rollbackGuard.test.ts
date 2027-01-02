// K-260101-474: bản lùi 1.0.0-safe (app + máy chủ của chính nhánh này) sau khi 1.0.3 đã ghi bản lưu lên máy chủ.
// Dữ liệu: do MÃ 1.0.3 tạo (save-v103-rollback.json, b212b94e), đóng gói thành bản lưu một bé rồi đẩy lên.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore, serviceBridge } from '../../src/app/accountServer';
import { getContent } from '../../src/content';
import { SAVE_VERSION } from '../../src/domain/records';
import { LocalGameService } from '../../src/services/local/LocalGameService';
import fixture from '../../src/services/local/fixtures/save-v103-rollback.json';
import { MemoryStorage } from '../../src/storage/memoryStorage';
import type { SaveData } from '../../src/storage/types';
import { memoryStore } from './accounts-store.mjs';
import { createAccountApi } from './accounts.mjs';

const content = getContent();
const data = fixture.data as unknown as SaveData;
const kid = data.characters[0]!;
const urls: string[] = [];
let base = '';
let close = () => {};
beforeAll(async () => {
  const api = createAccountApi({ store: memoryStore(), originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 1000 });
  const server = createServer((q, s) => (urls.push(`${q.method} ${q.url}`), void api.handle(q, s, (q.url ?? '').split('?')[0]!)));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => void server.close();
});
afterAll(() => close());

let clock = Date.now();
async function device(seed?: SaveData) {
  const disk = new MemoryStorage();
  if (seed) await disk.replaceAll(structuredClone(seed));
  const svc = new LocalGameService(disk, content, { allowDev: true, now: () => ++clock });
  await svc.init();
  const m = new Map<string, string>();
  const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
  const store = new SyncedAccountStore(new LocalAccountStore(kv), new HttpAccountApi(base), serviceBridge(() => svc), kv);
  const me = async () => (await disk.exportData()).characters.find((c) => c.id === kid.id)!;
  return { disk, svc, store, me, kv };
}
/** Bản lưu một bé của 1.0.3 đã nằm trên máy chủ, ghi với số bản lưu `version`. */
async function onServer(version: number) {
  const src = await device(data);
  const save = { ...(JSON.parse(await src.svc.exportCharacter(kid.id)) as object), saveVersion: version };
  const r = await new HttpAccountApi(base).create(kid.name, save, ++clock);
  return r.id;
}
const server = async (id: string) => (await new HttpAccountApi(base).get(id)).save as { saveVersion: number; character: { gold: number } };

describe('K-474 · bản lùi đọc bản lưu trên máy chủ do 1.0.3 ghi', () => {
  it('bản lùi ghi và đọc bản lưu số 6, cùng số với 1.0.3', () => expect(SAVE_VERSION).toBe(6));

  it.each([5, 6])('bản lưu số %i: đăng nhập vào được, đủ đồ, chơi rồi lưu lại được; app gửi đúng sv', async (version) => {
    const id = await onServer(version);
    const a = await device();
    urls.length = 0;
    expect(await a.store.login(id)).toEqual({ ok: true, charId: kid.id });
    expect(urls.filter((u) => u.includes('login=1'))).toEqual([expect.stringContaining(`?login=1&sv=${SAVE_VERSION}`)]);
    expect(await a.me()).toMatchObject({ gold: kid.gold, level: kid.level, equipment: kid.equipment, flags: kid.flags });
    const got = await a.disk.exportData();
    for (const i of data.items.filter((x) => x.charId === kid.id)) expect(got.items).toContainEqual(i);
    await a.svc.openCharacter(kid.id);
    await a.svc.dispatch({ type: 'dev.grant', charId: kid.id, requestId: crypto.randomUUID(), gold: 7 });
    expect(await a.store.sync(kid.id)).toBe('pushed');
    expect((await server(id)).character.gold).toBe(kid.gold + 7);
  });

  it('giới hạn: app không khai sv bị 409 với bản số 6 (vì sao máy chủ và dòng sv phải đi cùng); bản số 7 thì bản lùi cũng 409', async () => {
    const six = await onServer(6);
    expect((await fetch(`${base}/api/accounts/${six}?login=1`)).status).toBe(409);
    expect((await fetch(`${base}/api/accounts/${six}?login=1&sv=${SAVE_VERSION}`)).status).toBe(200);
    const seven = await onServer(7);
    const a = await device();
    expect((await a.store.login(seven)).ok).toBe(false);
    expect((await fetch(`${base}/api/accounts/${seven}?login=1&sv=${SAVE_VERSION}`)).status).toBe(409);
    expect((await server(seven)).saveVersion).toBe(7);
  });
});

describe('K-474 · máy còn nợ bản máy chủ khi lùi bản', () => {
  it('sổ nợ do 1.0.3 để lại (cùng khoá mca.acc.owed): bản lùi chưa nhận được thì chưa cho vào, nhận được thì dùng bản máy chủ', async () => {
    const id = await onServer(6);
    const a = await device();
    expect((await a.store.login(id)).ok).toBe(true);
    await a.svc.openCharacter(kid.id);
    await a.svc.dispatch({ type: 'dev.grant', charId: kid.id, requestId: crypto.randomUUID(), gold: 99 }); // bản cũ trên máy
    a.kv.set('mca.acc.owed', JSON.stringify({ [id]: true }));
    a.kv.set('mca.acc.kicked', JSON.stringify({ [id]: true }));
    const full = vi.spyOn(a.svc, 'importCharacter').mockRejectedValue(new Error('QuotaExceededError'));
    expect((await a.store.login(id)).ok).toBe(false);
    expect(await a.store.needsLogin(kid.id)).toBe(true);
    full.mockRestore();
    expect((await a.store.login(id)).ok).toBe(true);
    expect((await a.me()).gold).toBe(kid.gold);
    expect((await server(id)).character.gold).toBe(kid.gold);
  });
});

