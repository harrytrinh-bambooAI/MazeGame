// K-260101-465: máy hai còn 0.9.6 nhập lại ID, không đọc được bản lưu số 6 nhưng vẫn lấy phiên, rồi bản cũ đè máy chủ.
// `__wire__/app096/` là `accountServer.ts` và `accountId.ts` chép nguyên từ tag v0.9.6: máy cũ chạy đúng mã đang ở máy bé.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore, serviceBridge } from '../../src/app/accountServer';
import { errorLog } from '../../src/app/errors';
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
  /** Cùng máy, app mới, đường mạng riêng. */
  const via = (f: typeof fetch) => new SyncedAccountStore(new LocalAccountStore(kv), new HttpAccountApi(base, f), bridge, kv);
  return { svc, old, now, gold, earn, via };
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
    expect(await a.now.login(id)).toMatchObject({ ok: false }); // chưa nhận được: chưa cho vào
    await later(a, charId, id);
  });

  it('mạng chậm quá 3 giây: lượt đăng nhập không được ghi đè, lượt nền sau mới kéo', async () => {
    const { a, charId, id } = await kicked();
    let asked = 0; // `login` hết 3 giây: lúc vào thì được, tới lúc ghi thì không
    expect(await a.now.sync(charId, () => asked++ === 0, true, true)).toBe('skipped');
    await later(a, charId, id);
  });
});

/** Mạng của máy một: chậm `ms` mỗi lượt, hoặc trả mã lỗi, hoặc mất hẳn. */
const net = (mode: { ms?: number; status?: number; down?: boolean }) =>
  (async (url: string, init?: RequestInit) => {
    if (mode.down) throw new TypeError('offline');
    if (mode.ms) await new Promise((r) => setTimeout(r, mode.ms));
    if (mode.status) return new Response(JSON.stringify({ error: mode.status === 409 ? 'session_replaced' : 'x' }), { status: mode.status });
    return fetch(url, init);
  }) as typeof fetch;

describe('K-465 B-1 · máy vừa nhập lại ID chỉ vào chơi khi đã nhận bản máy chủ', () => {
  async function kickedPlayed() {
    const { a, charId, id } = await kha();
    await a.now.sync(charId);
    const b = await machine();
    await b.now.login(id);
    const onB = (await b.svc.listCharacters())[0]!.id;
    await b.earn(onB, 1000);
    await b.now.sync(onB);
    expect(await a.now.sync(charId)).toBe('kicked');
    return { a, charId, id };
  }
  /** Đúng trình tự App: `login` được thì vào chơi, rồi về màn chính thì đồng bộ. */
  async function enterPlayHome(a: Awaited<ReturnType<typeof machine>>, store: SyncedAccountStore, charId: string, id: string) {
    const r = await store.login(id);
    expect(r.ok).toBe(true);
    expect(await a.gold()).toBe(124456); // vào với bản máy chủ
    await a.earn(charId, 50);
    await store.sync(charId);
    expect(await a.gold()).toBe(124506); // về màn chính không mất phần vừa chơi
    expect(await server(id)).toEqual({ so: 6, vang: 124506 });
  }

  it.each([1300, 1700, 2500, 3200])('mạng chậm %i ms mỗi lượt', async (ms) => {
    const { a, charId, id } = await kickedPlayed();
    await enterPlayHome(a, a.via(net({ ms })), charId, id);
  });

  it.each([
    ['máy chủ lỗi 503', { status: 503 }],
    ['mất mạng hẳn', { down: true }],
  ])('%s: chưa cho vào, có lại thì thử tiếp được', async (_, bad) => {
    const { a, charId, id } = await kickedPlayed();
    const mode: { status?: number; down?: boolean } = { ...bad };
    const store = a.via(net(mode));
    expect(await store.login(id)).toMatchObject({ ok: false, offline: true, lockLeftMs: 0 });
    expect(await store.needsLogin(charId)).toBe(true); // chọn bé này vẫn phải qua màn nhập ID
    expect(await store.login(id)).toMatchObject({ ok: false }); // thử lại lúc vẫn hỏng: vẫn chưa, không tính là nhập sai
    delete mode.status;
    delete mode.down;
    await enterPlayHome(a, store, charId, id);
    expect(await store.owes(charId)).toBe(false);
  });

  it('chưa nhận được thì bé khác trên máy vẫn vào được; bé đang nợ không có trong sảnh đội', async () => {
    const { a, charId, id } = await kickedPlayed();
    const other = (await a.svc.createCharacter({ name: 'Lam', classId: 'ranger', gender: 'female' })).id;
    const mode = { down: false };
    const store = a.via(net(mode));
    await store.ensure(other, 'Lam');
    mode.down = true;
    await store.login(id);
    expect([await store.owes(charId), await store.owes(other), await store.needsLogin(other)]).toEqual([true, false, false]);
  });

  it('429: báo chờ; máy chủ không còn ID (404): vào với bản trên máy, không kẹt mãi', async () => {
    const wait = await kickedPlayed();
    const limited = await wait.a.via(net({ status: 429 })).login(wait.id);
    expect(limited.ok).toBe(false);
    expect(!limited.ok && limited.lockLeftMs).toBeGreaterThan(0);
    const gone = await kickedPlayed();
    const store = gone.a.via(net({ status: 404 }));
    expect((await store.login(gone.id)).ok).toBe(true);
    expect(await store.owes(gone.charId)).toBe(false);
  });

  it('máy KHÔNG bị đá, mất mạng: vào chơi như cũ', async () => {
    const { a, charId, id } = await kha();
    await a.now.sync(charId);
    const store = a.via(net({ down: true }));
    expect((await store.login(id)).ok).toBe(true);
    expect(await store.needsLogin(charId)).toBe(false);
  });

  it('AC-103ID-1-4 · còn nợ, mở lại app khi mất mạng: chọn bé đó trong danh sách vẫn phải qua nhập ID', async () => {
    const { a, charId, id } = await kickedPlayed();
    await a.via(net({ down: true })).login(id);
    const reopened = a.via(net({ down: true }));
    expect([await reopened.needsLogin(charId), await reopened.owes(charId)]).toEqual([true, true]);
    await reopened.sync(charId); // đồng bộ nền không gỡ nợ, không đẩy bản cũ
    expect(await server(id)).toEqual({ so: 6, vang: 124456 });
  });

  it('AC-103ID-1-8 · nhập bản máy chủ lỗi mãi: không vào, không đẩy, một dòng nhật ký, bé khác vẫn vào được', async () => {
    const { a, charId, id } = await kickedPlayed();
    const other = (await a.svc.createCharacter({ name: 'Lam', classId: 'ranger', gender: 'female' })).id;
    await a.now.ensure(other, 'Lam');
    const full = vi.spyOn(a.svc, 'importCharacter').mockRejectedValue(new Error('QuotaExceededError'));
    const add = vi.spyOn(errorLog, 'add');
    for (let i = 0; i < 3; i++) expect(await a.now.login(id)).toMatchObject({ ok: false, offline: true });
    expect(add).toHaveBeenCalledTimes(1);
    expect(await server(id)).toEqual({ so: 6, vang: 124456 });
    expect(await a.now.needsLogin(other)).toBe(false);
    full.mockRestore();
    add.mockRestore();
    expect((await a.now.login(id)).ok).toBe(true); // hết nguyên nhân thì vào được
    expect(await a.now.needsLogin(charId)).toBe(false);
  });

  it('AC-103ID-1-7 · máy chủ trả 409 khi đăng nhập (bản app mới hơn): «🔄», vào bằng bản trên máy', async () => {
    const { a, charId, id } = await kickedPlayed();
    const store = a.via(net({ status: 409 }));
    const newer = vi.fn();
    (store as unknown as { onNewer: () => void }).onNewer = newer;
    expect((await store.login(id)).ok).toBe(true);
    expect(await store.needsLogin(charId)).toBe(true);
    expect(newer).toHaveBeenCalled();
  });

  it('AC-103ID-1-7 · máy chủ chưa có bản nào: vào ngay', async () => {
    const { a, charId, id } = await kickedPlayed();
    const empty = (async (url: string, init?: RequestInit) =>
      init?.method && init.method !== 'GET' ? fetch(url, init) : new Response(JSON.stringify({ id, save: null, updatedAt: 1, token: 't' }))) as typeof fetch;
    const store = a.via(empty);
    expect((await store.login(id)).ok).toBe(true);
    expect([await store.needsLogin(charId), await store.owes(charId)]).toEqual([false, false]);
  });
});
