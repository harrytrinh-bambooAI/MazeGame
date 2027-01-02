// K-260101-465 đợt 3 · AC-103ID-2 (409 hai nghĩa, ba cửa), 3 (một lượt đăng nhập), 4 (bé bị lấy chỗ không vào ván đội).
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore, awayKids, serviceBridge } from '../../src/app/accountServer';
import { App } from '../../src/app/App';
import { getContent } from '../../src/content';
import { LocalGameService } from '../../src/services/local/LocalGameService';
import { MemoryStorage } from '../../src/storage/memoryStorage';
import { memoryStore } from './accounts-store.mjs';
import { createAccountApi } from './accounts.mjs';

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

const sleep = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
let clock = Date.now() - 100_000;

async function machine() {
  const disk = new MemoryStorage();
  const svc = new LocalGameService(disk, content, { allowDev: true, now: () => ++clock });
  await svc.init();
  const m = new Map<string, string>();
  const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
  const net: { ms: number; holdLogin: number; ghost: Promise<unknown> | boolean } = { ms: 0, holdLogin: 0, ghost: false };
  const f = (async (url: string, init?: RequestInit) => {
    // `ghost`: app bỏ lượt đăng nhập (mất trả lời) nhưng yêu cầu vẫn tới máy chủ sau đó.
    if (net.ghost === true && String(url).includes('login=1')) {
      net.ghost = sleep(600).then(() => fetch(url, { headers: init?.headers }));
      throw new TypeError('aborted');
    }
    // `holdLogin`: lượt đăng nhập kế tiếp kẹt trên đường TRƯỚC khi tới máy chủ (máy chủ cấp phiên cho nó muộn).
    if (net.holdLogin && String(url).includes('login=1')) {
      const ms = net.holdLogin;
      net.holdLogin = 0;
      await sleep(ms);
    } else if (net.ms) await sleep(net.ms);
    return fetch(url, init);
  }) as typeof fetch;
  const store = new SyncedAccountStore(new LocalAccountStore(kv), new HttpAccountApi(base, f), serviceBridge(() => svc), kv);
  const gold = async (charId: string) => (await disk.listCharacters()).find((c) => c.id === charId)?.gold;
  const earn = async (charId: string, n: number) => {
    await svc.openCharacter(charId);
    expect((await svc.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), gold: n })).ok).toBe(true);
  };
  return { disk, svc, store, net, gold, earn };
}
type M = Awaited<ReturnType<typeof machine>>;
const server = async (id: string) => ((await new HttpAccountApi(base).get(id)).save as { character: { gold: number } }).character.gold;

/** Máy A có bé, máy B nhập ID rồi chơi thêm 1000. A CHƯA biết mình bị lấy chỗ. */
async function taken() {
  const a = await machine();
  const charId = (await a.svc.createCharacter({ name: 'Kha', classId: 'guardian', gender: 'male' })).id;
  await a.earn(charId, 5000);
  const id = (await a.store.ensure(charId, 'Kha'))!;
  await a.store.sync(charId);
  const b = await machine();
  expect((await b.store.login(id)).ok).toBe(true);
  const onB = (await b.svc.listCharacters())[0]!.id;
  await b.earn(onB, 1000);
  await b.store.sync(onB);
  return { a, b, charId, onB, id, latest: (await b.gold(onB))! };
}
/** Chơi thêm rồi về màn chính: máy chủ và máy này đều giữ phần vừa chơi. */
async function playHome(a: M, charId: string, id: string, latest: number) {
  expect(await a.gold(charId)).toBe(latest);
  await a.earn(charId, 50);
  expect(await a.store.sync(charId)).toBe('pushed');
  expect([await a.gold(charId), await server(id)]).toEqual([latest + 50, latest + 50]);
}
function app(a: M) {
  const m = new Map<string, string>();
  vi.stubGlobal('location', new URL('http://localhost/'));
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) });
  const x = new App(a.svc, content, 'idb', false);
  (x as unknown as { accounts: SyncedAccountStore }).accounts = a.store;
  x.store.set({ screen: 'title' });
  return x;
}

describe('K-465 đợt 3 · 409 có gửi phiên là bị lấy chỗ, không phải app cũ (PD-1225)', () => {
  it.each([0, 2500])('AC-103ID-2-1 · cửa gõ ID khi máy chưa biết mình bị đá (chậm %i ms): không vào bản cũ', async (ms) => {
    const { a, charId, id, latest } = await taken();
    const newer = vi.fn();
    (a.store as unknown as { onNewer: () => void }).onNewer = newer;
    a.net.ms = ms;
    let r = await a.store.login(id);
    if (!r.ok) r = await a.store.login(id); // chậm quá thì chưa cho vào; thử lại được
    expect(r.ok).toBe(true);
    expect(newer).not.toHaveBeenCalled();
    await playHome(a, charId, id, latest);
  });

  it('AC-103ID-2-2 · cửa chọn bé trước khi đồng bộ đầu xong: ở lại màn đầu, qua nhập ID', async () => {
    const { a, charId } = await taken();
    const x = app(a);
    await x.enterVillage(charId);
    expect(x.store.get().screen).toBe('title');
    expect(await a.store.needsLogin(charId)).toBe(true);
  });

  it('AC-103ID-2-3 · còn nợ, còn phiên, máy kia lại lấy chỗ: xin phiên mới, nhận bản máy chủ rồi mới vào', async () => {
    const { a, b, charId, onB, id } = await taken();
    expect(await a.store.sync(charId)).toBe('kicked');
    const full = vi.spyOn(a.svc, 'importCharacter').mockRejectedValueOnce(new Error('QuotaExceededError'));
    expect((await a.store.login(id)).ok).toBe(false); // còn nợ, đã có phiên
    full.mockRestore();
    expect((await b.store.login(id)).ok).toBe(true);
    await b.earn(onB, 100);
    await b.store.sync(onB);
    const latest = (await b.gold(onB))!;
    expect((await a.store.login(id)).ok).toBe(true);
    await playHome(a, charId, id, latest);
  });
});

describe('K-465 đợt 3 · mỗi bé một lượt đăng nhập (F-2)', () => {
  it.each([3000, 6000])('AC-103ID-3-1/3-2 · lượt đầu kẹt %i ms, bấm lại: không lượt nào về muộn đè hay thu hồi phiên mới', async (ms) => {
    const { a, charId, id, latest } = await taken();
    expect(await a.store.sync(charId)).toBe('kicked');
    a.net.holdLogin = ms;
    const first = a.store.login(id);
    await sleep(100);
    const second = await a.store.login(id);
    expect(second.ok).toBe(true);
    await a.earn(charId, 50); // đang chơi, chưa về màn chính
    await first;
    await sleep(200);
    expect(await a.gold(charId)).toBe(latest + 50); // lượt đầu về muộn không đè phần đang chơi
    expect(await a.store.sync(charId)).toBe('pushed');
    expect(await server(id)).toBe(latest + 50);
    expect(await a.store.needsLogin(charId)).toBe(false);
  });

  it('AC-103ID-3-2 · lượt đầu đã bỏ chờ mà còn đang bay: lượt sau chờ nó xong, phiên mới không bị thu hồi', async () => {
    const { a, charId, id, latest } = await taken();
    await a.store.sync(charId);
    a.net.ms = 0;
    a.net.holdLogin = 9000; // quá SESSION/OWED chờ thì phải đợi; ở đây ép lượt đầu bỏ chờ bằng đồng hồ của lượt
    const realNow = Date.now.bind(Date);
    let skew = 0;
    const now = vi.spyOn(Date, 'now').mockImplementation(() => realNow() + skew);
    const first = a.store.login(id);
    await sleep(100);
    skew = 30_000; // lượt đầu hết hạn: kết quả tới muộn không được nhập
    const second = await a.store.login(id);
    await first;
    now.mockRestore();
    const r = second.ok ? second : await a.store.login(id);
    expect(r.ok).toBe(true);
    await sleep(300);
    await playHome(a, charId, id, latest);
    expect(await a.store.needsLogin(charId)).toBe(false);
  }, 60_000);
});

describe('K-465 đợt 3 · giới hạn còn lại', () => {
  // CHƯA KÍN (báo Ben / PO): app đã bỏ lượt (quá 8 giây) mà máy chủ xử lý nó SAU lượt mới thì phiên mới bị thu hồi. Đóng được cần máy chủ
  // xếp thứ tự lượt đăng nhập. `it.fails` giữ bài này: đóng được thì nó đỏ và phải đổi thành `it`.
  it.fails('AC-103ID-3-2 · lượt bị app bỏ mà máy chủ vẫn cấp phiên muộn: không thu hồi phiên mới', async () => {
    const { a, charId, id } = await taken();
    await a.store.sync(charId);
    a.net.ghost = true;
    expect((await a.store.login(id)).ok).toBe(false);
    const ghost = a.net.ghost as unknown as Promise<unknown>;
    expect((await a.store.login(id)).ok).toBe(true);
    await ghost;
    await a.earn(charId, 50);
    expect(await a.store.sync(charId)).toBe('pushed');
  });
});

describe('K-465 đợt 3 · đang ở Làng mới biết bị lấy chỗ', () => {
  it.each([
    ['Làng', { screen: 'playing', inVillage: true }, 1],
    ['mê cung', { screen: 'playing', inVillage: false }, 0],
  ] as const)('AC-103ID-2-5 · đang ở %s', async (_, state, times) => {
    const { a, charId } = await taken();
    const x = app(a);
    const quit = vi.spyOn(x, 'quitToTitle').mockResolvedValue(undefined as never);
    x.store.set({ ...state, charId });
    (x as unknown as { onKicked(c: string): void }).onKicked(charId);
    expect(quit).toHaveBeenCalledTimes(times);
  });
});

describe('K-465 đợt 3 · bé bị lấy chỗ chưa nhập lại ID không vào ván đội (PD-1224)', () => {
  it('AC-103ID-4-1 · sảnh bỏ bé bị lấy chỗ (đã biết, chưa biết, còn nợ); bé khác còn nguyên', async () => {
    const { a, charId, id } = await taken();
    const other = (await a.svc.createCharacter({ name: 'Lam', classId: 'ranger', gender: 'female' })).id;
    await a.store.ensure(other, 'Lam');
    expect(await awayKids(a.store, [charId, other], () => true)).toEqual([charId]); // chưa biết → hỏi máy chủ rồi biết
    expect(await awayKids(a.store, [charId, other], () => true)).toEqual([charId]); // đã biết
    const full = vi.spyOn(a.svc, 'importCharacter').mockRejectedValue(new Error('QuotaExceededError'));
    await a.store.login(id);
    expect(await awayKids(a.store, [charId, other], () => true)).toEqual([charId]); // còn nợ
    full.mockRestore();
    expect(await awayKids(a.store, [charId, other], () => true)).toEqual([]); // nhận được rồi thì vào sảnh lại
  });
});

describe('K-465 đợt 4 · F-5: đã biết bị lấy chỗ, máy chủ giữ bản lưu số cao hơn app', () => {
  it('AC-103ID-2-4 · nhập đúng ID: vào bằng bản trên máy, không bị trả về màn nhập ID; bản máy chủ nguyên', async () => {
    const { a, b, charId, onB, id } = await taken();
    expect(await a.store.sync(charId)).toBe('kicked');
    // Máy B lên bản sau: bản lưu số 7 thật trong kho, đẩy bằng phiên của B.
    const save = { ...(JSON.parse(await b.svc.exportCharacter(onB)) as object), saveVersion: 7 };
    const token = (b.store as unknown as { token(id: string): string }).token(id);
    expect((await new HttpAccountApi(base).put(id, save, Date.now() + 1000, token)).saved).toBe(true);
    expect((await a.store.login(id)).ok).toBe(true);
    const x = app(a);
    await x.enterVillage(charId);
    expect(x.store.get().screen).toBe('playing');
    expect(((await new HttpAccountApi(base).get(id)).save as { saveVersion: number }).saveVersion).toBe(7);
  });
});

describe('K-465 đợt 4 · F-6: biết bị lấy chỗ giữa mê cung thì cửa vào mới đều đóng', () => {
  it.each(['Làng', 'căn cứ', 'chơi tiếp', 'mê cung mới'])('đang ở mê cung, mở %s: về màn đầu', async (door) => {
    const { a, charId } = await taken();
    const x = app(a);
    const quit = vi.spyOn(x, 'quitToTitle').mockImplementation(async () => void x.store.set({ screen: 'title', inVillage: false }));
    x.store.set({ screen: 'playing', charId, inVillage: false });
    expect(await a.store.sync(charId)).toBe('kicked'); // lượt đẩy giữa mê cung
    if (door === 'Làng') await x.enterVillage(charId);
    else if (door === 'căn cứ') await x.openBase(charId);
    else if (door === 'chơi tiếp') await x.resumeMaze(charId);
    else await x.play(charId, 'forest_01');
    expect(quit).toHaveBeenCalledTimes(1);
    expect([x.store.get().screen, !!x.store.get().inVillage]).toEqual(['title', false]);
  });

  it('máy không bị đá, mất mạng: mở căn cứ từ Làng như cũ', async () => {
    const { a } = await taken();
    const other = (await a.svc.createCharacter({ name: 'Lam', classId: 'ranger', gender: 'female' })).id;
    const x = app(a);
    x.store.set({ screen: 'playing', charId: other, inVillage: true });
    await x.openBase(other);
    expect(x.store.get().screen).toBe('base');
  });
});

