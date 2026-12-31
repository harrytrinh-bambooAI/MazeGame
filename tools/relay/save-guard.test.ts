// K-251231-805: máy còn bản cũ không được ghi đè bản lưu định dạng mới trên máy chủ (cùng một tài khoản).
// Máy chủ thật (lõi accounts.mjs, kho bộ nhớ) chạy trong tiến trình; máy khách thật (SyncedAccountStore).
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore } from '../../src/app/accountServer';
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

/** Một máy: bản cục bộ + SyncedAccountStore thật. `reads` = phiên bản cao nhất máy này đọc được (như characterBundle). */
function device(reads: number) {
  const m = new Map<string, string>();
  const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
  const local = new LocalAccountStore(kv);
  const calls: string[] = [];
  const api = new HttpAccountApi(base, (url, init) => (calls.push(init?.method ?? 'GET'), fetch(url, init)));
  const d = {
    local,
    calls,
    data: { save: save(reads, 'trong'), updatedAt: 0 },
    play(mark: string, level: number) {
      d.data = { save: save(reads, mark, level), updatedAt: d.data.updatedAt + Date.now() };
    },
    store: null as unknown as SyncedAccountStore,
  };
  d.store = new SyncedAccountStore(
    local,
    api,
    {
      exportSave: async () => structuredClone(d.data),
      importSave: async (s) => {
        const x = s as ReturnType<typeof save>;
        if ((x.saveVersion as number) > reads) throw new Error('File từ phiên bản game mới hơn');
        d.data = { save: structuredClone(x), updatedAt: d.data.updatedAt + 1 };
        return 'c1';
      },
    },
    kv,
  );
  return d;
}

describe('hai máy cùng ID (kịch bản K-805)', () => {
  it('máy B còn 0.9.6 đăng nhập rồi chơi vượt cấp: máy chủ vẫn giữ bản của máy A', async () => {
    // B từng dùng ID này từ trước (có bản lưu 0.9.6 cũ); A đã lên bản mới.
    const b = device(4);
    b.play('cu', 3);
    const id = (await b.store.ensure('c1', 'Kem'))!;
    const a = device(5);
    a.play('nghe-moi', 10);
    await a.local.adopt('c1', id, true);
    expect((await a.store.login(id)).ok).toBe(true);
    await a.store.push('c1');

    // B còn token cũ: lần nhập ID đầu bị máy chủ đá (409), bé nhập lại thì B nhận phiên dù không đọc được bản mới.
    await b.store.login(id);
    expect(await b.store.needsLogin('c1')).toBe(true);
    // Hành vi mã 0.9.6 (y hệt hiện tại): máy chủ đang hơn → sync NÉM lỗi đọc bản mới (`return pullFrom` không await),
    // nhưng phiên đã về B. Không PUT, không đè.
    b.calls.length = 0;
    await expect(b.store.login(id)).rejects.toThrow('mới hơn');
    expect(await b.store.needsLogin('c1')).toBe(false);
    await expect(b.store.sync('c1')).rejects.toThrow('mới hơn');
    expect(b.calls).toEqual(['GET', 'GET']);
    expect((b.data.save as { mark: string }).mark).toBe('cu');
    b.play('cu-vuot-cap', 20);
    b.calls.length = 0;
    expect(await b.store.push('c1')).toBe(false);
    expect(await b.store.sync('c1')).toBe('same'); // saved=false: không lỗi, không treo
    expect(b.calls).toEqual(['GET', 'PUT', 'GET', 'PUT']); // mỗi lần đồng bộ một GET + một PUT, không gọi lại dồn dập
    expect((b.data.save as { mark: string }).mark).toBe('cu-vuot-cap'); // bản trên máy B không bị đụng

    // A nhập lại ID: nhận đúng bản của mình.
    expect((await a.store.login(id)).ok).toBe(true);
    expect(a.data.save).toMatchObject({ mark: 'nghe-moi', saveVersion: 5 });
  });

  it('máy 0.9.6 chưa từng có nhân vật: báo sai ID, không tạo gì, không đụng bản trên máy chủ', async () => {
    const a = device(5);
    a.play('nghe-moi', 10);
    const id = (await a.store.ensure('c1', 'Kem'))!;
    const b = device(4);
    expect((await b.store.login(id)).ok).toBe(false);
    expect(b.calls).toEqual(['GET']);
    // A đã bị đá phiên (GET ?login=1 của B): nhập lại ID là vào được, đúng bản của mình.
    await a.store.login(id);
    expect((await a.store.login(id)).ok).toBe(true);
    expect((a.data.save as { mark: string }).mark).toBe('nghe-moi');
  });
});
