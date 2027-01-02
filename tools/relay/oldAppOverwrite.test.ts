// K-260101-465: máy hai còn 0.9.6 nhập lại ID, không đọc được bản lưu số 6 nhưng vẫn lấy phiên, rồi bản cũ đè máy chủ.
// `__wire__/app096/` là `accountServer.ts` và `accountId.ts` chép nguyên từ tag v0.9.6: máy cũ chạy đúng mã đang ở máy bé.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore, serviceBridge } from '../../src/app/accountServer';
import { getContent } from '../../src/content';
import { LocalGameService } from '../../src/services/local/LocalGameService';
import { MemoryStorage } from '../../src/storage/memoryStorage';
import { LocalAccountStore as Local096 } from './__wire__/app096/accountId';
import { HttpAccountApi as Api096, SyncedAccountStore as Store096 } from './__wire__/app096/accountServer';
import { memoryStore } from './accounts-store.mjs';
import { createAccountApi } from './accounts.mjs';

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

let clock = Date.now() - 100_000;
type Save = { saveVersion: number; character: { gold: number } };

/** Một máy: dữ liệu và localStorage giữ nguyên khi «lên bản mới»; app 0.9.6 ghi bản số 4 và không đọc được bản số lớn hơn. */
async function machine() {
  const disk = new MemoryStorage();
  const svc = new LocalGameService(disk, content, { allowDev: true, now: () => ++clock });
  await svc.init();
  const m = new Map<string, string>();
  const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
  const bridge = serviceBridge(() => svc);
  const old = new Store096(new Local096(kv), new Api096(base), {
    exportSave: async (c) => {
      const s = await bridge.exportSave(c);
      return { ...s!, save: { ...(s!.save as object), saveVersion: 4 } };
    },
    importSave: async (save) => {
      if ((save as Save).saveVersion > 4) throw new Error('File từ phiên bản game mới hơn — hãy cập nhật game.');
      return (await svc.importCharacter(JSON.stringify(save))).id;
    },
  }, kv);
  const now = new SyncedAccountStore(new LocalAccountStore(kv), new HttpAccountApi(base), bridge, kv);
  const gold = async () => (await disk.listCharacters())[0]?.gold;
  const earn = async (charId: string, n: number) => {
    await svc.openCharacter(charId);
    expect((await svc.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), gold: n })).ok).toBe(true);
  };
  return { svc, old, now, gold, earn };
}
const server = async (id: string) => {
  const r = (await store.getAccount(id)) as { save: Save };
  return { so: r.save.saveVersion, vang: r.save.character.gold };
};
/** Máy một 0.9.6 có bé Kha 123456 vàng, đã lên máy chủ (bản số 4). */
async function kha() {
  const a = await machine();
  const charId = (await a.svc.createCharacter({ name: 'Kha', classId: 'guardian', gender: 'male' })).id;
  await a.earn(charId, 123456);
  const id = (await a.old.ensure(charId, 'Kha'))!;
  return { a, charId, id };
}

describe('K-465 · app 0.9.6 không được lấy phiên của bản lưu nó không đọc được', () => {
  it('chuỗi 1–6: phần +1000 vàng trên bản mới còn nguyên ở máy chủ và máy một', async () => {
    const { a, charId, id } = await kha();
    const b = await machine();
    expect((await b.old.login(id)).ok).toBe(true); // 1. máy hai 0.9.6 nhập ID
    expect(await a.old.sync(charId)).toBe('kicked');
    expect((await a.now.login(id)).ok).toBe(true); // 2. máy một lên bản mới, nhập lại ID, chơi thêm
    await a.earn(charId, 1000);
    expect(await a.now.sync(charId)).toBe('pushed');
    expect(await server(id)).toEqual({ so: 6, vang: 124456 });

    expect(await b.old.sync(charId)).toBe('kicked'); // 3. máy hai báo 🔒 📱, nhập lại ID
    await b.old.login(id).catch(() => {}); // máy chủ chưa chặn: 0.9.6 ném lỗi («game gặp trục trặc») SAU khi đã lấy phiên
    const flagged = await b.old.needsLogin(charId);
    await b.earn(charId, 6); // 4. bé chơi tiếp trên máy hai
    await b.old.sync(charId);
    await b.now.sync(charId); // 5. máy hai lên bản mới
    expect(await server(id)).toEqual({ so: 6, vang: 124456 });
    await a.now.login(id); // 6. máy một nhập lại ID
    expect(await a.gold()).toBe(124456);
    expect(flagged).toBe(true); // cờ «bị đá» còn trên máy hai

    // Máy hai nhập lại ID trên bản mới: nhận bản máy chủ; 6 vàng chơi riêng lúc đã bị đá thì bỏ (luật K-389).
    expect((await b.now.login(id)).ok).toBe(true);
    expect(await b.gold()).toBe(124456);
  });

  it('máy 0.9.6 lạ (chưa có bé) nhập ID bản số 6: không lấy được phiên, máy đang chơi không bị đá', async () => {
    const { a, charId, id } = await kha();
    await a.now.login(id);
    await a.earn(charId, 1000);
    await a.now.sync(charId);
    const c = await machine();
    expect((await c.old.login(id)).ok).toBe(false);
    await a.earn(charId, 1);
    expect(await a.now.sync(charId)).toBe('pushed');
  });

  it('đối chứng 1: máy 0.9.6 đơn độc (máy chủ bản số 4) vẫn lấy phiên, lưu, nhập lại được', async () => {
    const { a, charId, id } = await kha();
    const b = await machine();
    expect((await b.old.login(id)).ok).toBe(true);
    const onB = (await b.svc.listCharacters())[0]!.id;
    await b.earn(onB, 10);
    expect(await b.old.sync(onB)).toBe('pushed');
    expect(await server(id)).toEqual({ so: 4, vang: 123466 });
    expect(await a.old.sync(charId)).toBe('kicked');
    await a.old.login(id);
    expect(await a.gold()).toBe(123466);
  });

  it('đối chứng 2: máy hai chạy bản mới thì không mất', async () => {
    const { a, charId, id } = await kha();
    const b = await machine();
    await b.now.login(id);
    await a.now.sync(charId);
    await a.now.login(id);
    await a.earn(charId, 1000);
    await a.now.sync(charId);
    expect(await b.now.sync(charId)).toBe('kicked');
    await b.now.login(id);
    expect(await b.gold()).toBe(124456);
    expect(await server(id)).toEqual({ so: 6, vang: 124456 });
  });
});

// Cùng mẫu (rà rule 14) ở chính app mới: đã lấy phiên và bỏ cờ «bị đá» nhưng CHƯA nhận được bản máy chủ thì lượt sau đẩy bản cũ đè lên.
describe('K-465 · app mới: chưa nhận được bản máy chủ thì không được đẩy', () => {
  /** Máy một bị đá trong lúc máy hai chơi thêm 1000 vàng. */
  async function kicked() {
    const { a, charId, id } = await kha();
    await a.now.sync(charId);
    const b = await machine();
    await b.now.login(id);
    const onB = (await b.svc.listCharacters())[0]!.id;
    await b.earn(onB, 1000);
    await b.now.sync(onB);
    expect(await a.now.sync(charId)).toBe('kicked');
    await a.earn(charId, 6);
    return { a, charId, id };
  }
  const later = async (a: Awaited<ReturnType<typeof machine>>, charId: string, id: string) => {
    await a.now.sync(charId);
    expect(await server(id)).toEqual({ so: 6, vang: 124456 });
    expect(await a.gold()).toBe(124456);
    await a.earn(charId, 2); // nhận xong rồi thì đồng bộ lại bình thường
    expect(await a.now.sync(charId)).toBe('pushed');
    expect(await server(id)).toEqual({ so: 6, vang: 124458 });
  };

  it('nhập bản máy chủ lỗi một lần (máy đầy)', async () => {
    const { a, charId, id } = await kicked();
    const real = a.svc.importCharacter.bind(a.svc);
    a.svc.importCharacter = async () => {
      a.svc.importCharacter = real;
      throw new Error('đầy bộ nhớ');
    };
    await a.now.login(id);
    await later(a, charId, id);
  });

  it('mạng chậm quá 3 giây: lượt đăng nhập không được ghi đè, lượt nền sau mới kéo', async () => {
    const { a, charId, id } = await kicked();
    let asked = 0; // `login` hết 3 giây: lúc vào thì được, tới lúc ghi thì không
    expect(await a.now.sync(charId, () => asked++ === 0, true, true)).toBe('skipped');
    await later(a, charId, id);
  });
});
