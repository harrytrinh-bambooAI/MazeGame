// K-251231-805: máy còn bản cũ không được ghi đè bản lưu định dạng mới trên máy chủ (cùng một tài khoản).
// Máy chủ thật (lõi accounts.mjs, kho bộ nhớ) chạy trong tiến trình; máy khách thật (SyncedAccountStore).
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore } from '../../src/app/accountServer';
import { SAVE_VERSION } from '../../src/domain/records';
import { createAccountApi } from './accounts.mjs';

let server: Server;
let base = '';
beforeEach(async () => {
  const api = createAccountApi({ originAllowed: () => true, clientIp: () => '10.0.0.1' });
  server = createServer((req, res) => void api.handle(req, res, (req.url ?? '').split('?')[0]!));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterEach(() => new Promise((ok) => server.close(ok)));

const save = (saveVersion: unknown, mark: string, level = 1) => ({
  ...(saveVersion === undefined ? {} : { saveVersion }),
  character: { level, exp: 0 },
  mark,
});

/** Đăng ký với `first`, rồi PUT `next` (mốc giờ mới hơn). Trả kết quả PUT và bản máy chủ còn giữ. */
async function putOver(first: object, next: object) {
  const api = new HttpAccountApi(base);
  const c = await api.create('Kem', first, 1000);
  const w = await api.put(c.id, next, 2000, c.token);
  const kept = (await api.get(c.id, { token: c.token })).save as { mark: string };
  return { w, kept: kept.mark };
}

describe('máy chủ: phiên bản bản lưu', () => {
  it('cũ đè mới bị từ chối: saved=false, kèm bản đang giữ', async () => {
    const { w, kept } = await putOver(save(5, 'moi'), save(4, 'cu', 99));
    expect(w).toMatchObject({ saved: false, updatedAt: 1000, name: 'Kem', save: { mark: 'moi' } });
    expect(kept).toBe('moi');
  });

  it.each([
    ['bằng nhau', 4, 4],
    ['mới đè cũ', 4, 5],
    ['cả hai thiếu trường', undefined, undefined],
    ['bản đang giữ thiếu trường', undefined, 4],
    ['bản đang giữ có giá trị lạ', 'x', 4],
  ])('%s: vẫn ghi', async (_n, a, b) => {
    const { w, kept } = await putOver(save(a, 'truoc'), save(b, 'sau'));
    expect(w.saved).toBe(true);
    expect(kept).toBe('sau');
  });

  it.each([undefined, '9', 4.5, -1, null, 1e300])('đang giữ số 5, gửi lên %s: từ chối', async (v) => {
    const { w, kept } = await putOver(save(5, 'moi'), save(v, 'la'));
    expect(w.saved).toBe(false);
    expect(kept).toBe('moi');
  });
});

const NEW = SAVE_VERSION + 1;

/** Một máy: bản cục bộ + SyncedAccountStore thật. `writes` = định dạng máy này ghi; đọc bản cao hơn app thì ném như characterBundle. */
function device(writes: number, mod: { SyncedAccountStore: typeof SyncedAccountStore; HttpAccountApi: typeof HttpAccountApi } = { SyncedAccountStore, HttpAccountApi }, from?: { kv: { get(k: string): string | null; set(k: string, v: string): void }; data: Map<string, { save: object; updatedAt: number }> }) {
  const m = new Map<string, string>();
  const kv = from?.kv ?? { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
  const local = new LocalAccountStore(kv);
  const calls: string[] = [];
  const api = new mod.HttpAccountApi(base, (url, init) => {
    calls.push(`${init?.method ?? 'GET'}${String(url).includes('login=1') ? ' login' : ''}`);
    return fetch(url, init);
  });
  const d = {
    local,
    calls,
    kv,
    newer: 0,
    frozen: false,
    exported: 0,
    imported: 0,
    // `from` = cùng máy sau khi cập nhật app: giữ kho, bản lưu (lên định dạng mới).
    data: new Map<string, { save: object; updatedAt: number }>([...(from?.data ?? [])].map(([k, v]) => [k, { ...v, save: { ...v.save, saveVersion: writes } }])),
    play(mark: string, level: number, charId = 'c1') {
      d.data.set(charId, { save: save(writes, mark, level), updatedAt: (d.data.get(charId)?.updatedAt ?? 0) + Date.now() });
    },
    mark: (charId = 'c1') => (d.data.get(charId)!.save as { mark: string }).mark,
    store: null as unknown as SyncedAccountStore,
  };
  d.store = new mod.SyncedAccountStore(
    local,
    api,
    {
      exportSave: async (charId) => ((d.exported += 1), structuredClone(d.data.get(charId) ?? null)),
      frozen: () => d.frozen,
      importSave: async (s) => {
        const x = s as ReturnType<typeof save>;
        if ((x.saveVersion as number) > writes) throw new Error('File từ phiên bản game mới hơn');
        d.imported += 1;
        d.data.set('c1', { save: structuredClone(x), updatedAt: 1 });
        return 'c1';
      },
    },
    kv,
    () => {},
    () => void (d.newer += 1),
  );
  return d;
}

/** Máy A (bản mới hơn) đẩy bản lưu lên cho đúng ID này và đang giữ phiên. */
async function newerAccount(id?: string) {
  const a = device(NEW);
  a.play('nghe-moi', 10);
  if (id) {
    await a.local.adopt('c1', id, true);
    await a.store.login(id);
    await a.store.push('c1');
    return { a, id };
  }
  return { a, id: (await a.store.ensure('c1', 'Kem'))! };
}

describe('máy chủ giữ bản định dạng mới hơn app (S98-26)', () => {
  it('AC-BL-1 · chọn nhân vật: không lỗi, không đè hai phía, báo cần bản mới', async () => {
    const b = device(SAVE_VERSION);
    b.play('cu', 3);
    const id = (await b.store.ensure('c1', 'Kem'))!;
    // Máy chủ giữ bản mới hơn mà phiên vẫn là của B (B bị đá thì đi đường nhập ID, ca AC-BL-2 / L1).
    const token = (JSON.parse(b.kv.get('mca.acc.token')!) as Record<string, string>)[id]!;
    expect((await new HttpAccountApi(base).put(id, save(NEW, 'nghe-moi', 10), Date.now() + 1000, token)).saved).toBe(true);
    b.calls.length = 0;
    b.newer = 0;
    expect(await b.store.sync('c1')).toBe('newer');
    b.play('cu-vuot-cap', 20);
    expect(await b.store.sync('c1')).toBe('newer');
    expect(await b.store.push('c1')).toBe(false);
    expect(b.calls).toEqual(['GET', 'GET', 'GET', 'GET']); // không PUT; bản mới chỉ tải một lần (K-251231-972), các lượt sau chỉ hỏi số
    expect(b.newer).toBe(3);
    expect(b.imported).toBe(0);
    expect(b.mark()).toBe('cu-vuot-cap');
    expect(((await new HttpAccountApi(base).get(id)).save as { mark: string }).mark).toBe('nghe-moi');
  });

  it('AC-BL-2 · nhập ID trên bàn phím: vào được bằng bản trên máy (kể cả máy từng bị đá)', async () => {
    const b = device(SAVE_VERSION);
    b.play('cu', 3);
    const id = (await b.store.ensure('c1', 'Kem'))!;
    await newerAccount(id);
    await b.store.login(id);
    expect(await b.store.needsLogin('c1')).toBe(true);
    expect(await b.store.login(id)).toEqual({ ok: true, charId: 'c1' });
    expect(await b.store.needsLogin('c1')).toBe(true); // giữ cờ «bị đá»: cập nhật xong nhập ID thì NHẬN bản máy chủ (K-389)
    expect(b.mark()).toBe('cu');
  });

  it('AC-BL-2 · đọc bản tải về lỗi bất kỳ: sync không ném', async () => {
    const a = device(SAVE_VERSION);
    a.play('may-a', 10);
    const id = (await a.store.ensure('c1', 'Kem'))!;
    const b = device(0); // importSave luôn ném, bản máy chủ không mới hơn app
    b.play('may-b', 1);
    await b.local.adopt('c1', id, true);
    expect(await b.store.sync('c1')).toBe('offline');
    expect((await b.store.login(id)).ok).toBe(true);
  });

  it('AC-BL-3 · nhân vật đầu gặp bản mới hơn, nhân vật sau vẫn đồng bộ', async () => {
    const { id } = await newerAccount();
    const b = device(SAVE_VERSION);
    b.play('mot', 1);
    b.play('hai', 2, 'c2');
    await b.local.adopt('c1', id, true);
    await b.store.ensure('c2', 'Bo');
    b.play('hai-moi', 4, 'c2');
    const results = [];
    for (const c of ['c1', 'c2']) results.push(await b.store.sync(c));
    expect(results).toEqual(['newer', 'pushed']);
  });

  it('AC-BL-4 · máy chưa có nhân vật: báo cần bản mới, không tính lần sai, không tạo nhân vật, máy kia không bị đá', async () => {
    const { a, id } = await newerAccount();
    const b = device(SAVE_VERSION);
    for (let i = 0; i < 6; i++) expect(await b.store.login(id)).toEqual({ ok: false, newer: true, lockLeftMs: 0, triesLeft: expect.any(Number) });
    expect(b.calls).toEqual(Array(6).fill('GET')); // chỉ đọc, không nhận phiên
    expect(await b.local.lockLeftMs()).toBe(0);
    expect(await b.local.charOf(id)).toBeNull();
    expect(b.newer).toBe(6);
    expect(b.imported).toBe(0);
    // A vẫn giữ phiên: bị đá thì sync trả 'kicked'. Số phiên bản máy chủ chưa đổi từ lần A gửi nên không tải lại: 'same' (K-251231-972).
    expect(await a.store.sync('c1')).toBe('same');
    expect(await a.store.needsLogin('c1')).toBe(false);
  });

  it('bản máy chủ đọc được: máy mới vẫn đăng nhập và nhận phiên như trước', async () => {
    const a = device(SAVE_VERSION);
    a.play('may-a', 10);
    const id = (await a.store.ensure('c1', 'Kem'))!;
    const b = device(SAVE_VERSION);
    expect(await b.store.login(id)).toEqual({ ok: true, charId: 'c1' });
    expect(b.calls).toEqual(['GET', 'GET login']);
    expect(b.mark()).toBe('may-a');
    expect(await a.store.sync('c1')).toBe('kicked');
  });
});

describe('dữ liệu trên máy mới hơn app (K-251231-825): không gửi, không nhận', () => {
  it('sync, push, cấp ID, nhập ID: không gọi máy chủ, không đọc / ghi bản lưu', async () => {
    const a = device(SAVE_VERSION);
    a.play('may-a', 10);
    const other = (await a.store.ensure('c1', 'Kem'))!;
    const b = device(SAVE_VERSION);
    b.play('cu', 3);
    b.play('chua-co-id', 1, 'c2');
    const id = (await b.store.ensure('c1', 'Kem'))!;
    b.frozen = true;
    b.calls.length = 0;
    b.exported = 0;
    expect(await b.store.sync('c1')).toBe('newer');
    expect(await b.store.push('c1')).toBe(false);
    expect(await b.store.ensure('c2', 'Bo')).toBeNull();
    expect(await b.store.ensure('c1', 'Kem')).toBe(id);
    expect(await b.store.login(id)).toEqual({ ok: true, charId: 'c1' });
    expect(await b.store.login(other)).toMatchObject({ ok: false, newer: true });
    expect(b.calls).toEqual([]);
    expect([b.exported, b.imported]).toEqual([0, 0]);
  });
});

describe('K-834 L1 · máy bản cũ từng bị đá nhập lại ID', () => {
  it('không đá máy đang chơi; cập nhật xong nhận bản máy chủ, không đẩy bản cũ đè', async () => {
    vi.resetModules();
    vi.doMock('@/domain/records', async (o) => ({ ...(await o<object>()), SAVE_VERSION: NEW }));
    const next = await import('../../src/app/accountServer'); // cùng mã, app bản kế tiếp
    vi.doUnmock('@/domain/records');
    const old = device(SAVE_VERSION);
    old.play('cu', 3);
    const id = (await old.store.ensure('c1', 'Kem'))!;
    const nw = device(NEW, next);
    expect((await nw.store.login(id)).ok).toBe(true);
    nw.play('nghe-moi', 10);
    expect(await nw.store.sync('c1')).toBe('pushed');
    old.play('cu-choi-ngoai-mang', 11);
    expect(await old.store.sync('c1')).toBe('kicked');
    expect(await old.store.login(id)).toEqual({ ok: true, charId: 'c1' });
    expect(await nw.store.sync('c1')).toBe('same'); // máy đang chơi còn nguyên phiên
    const up = device(NEW, next, old);
    expect(await up.store.sync('c1')).toBe('kicked');
    expect((await up.store.login(id)).ok).toBe(true);
    expect(up.mark()).toBe('nghe-moi');
    expect(((await new HttpAccountApi(base).get(id)).save as { mark: string }).mark).toBe('nghe-moi');
  });
});
