// K-251231-846 (S98-31, PD-791): bản do app TỰ khôi phục không được đè bản tốt hơn trên máy chủ.
// Máy chủ thật (accounts.mjs, kho bộ nhớ); máy khách thật (LocalGameService + SyncedAccountStore + cầu nối của App).
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, serviceBridge, SyncedAccountStore } from '../../src/app/accountServer';
import { getContent } from '../../src/content';
import { SAVE_VERSION } from '../../src/domain/records';
import { LocalGameService } from '../../src/services/local/LocalGameService';
import { MemoryStorage } from '../../src/storage/memoryStorage';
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

const content = getContent();
let clock = 1_000;
let n = 0;

/** Một máy: ổ đĩa và localStorage giữ qua các lần mở app. */
function machine() {
  const disk = new MemoryStorage();
  const m = new Map<string, string>();
  const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
  const d = {
    disk,
    /** Máy chủ nhận PUT nhưng trả lời không về tới máy. */
    dropPut: false,
    online: true,
    calls: [] as string[],
    charId: '',
    async open() {
      const svc = new LocalGameService(disk, content, { allowDev: true, now: () => ++clock });
      const events: string[] = [];
      svc.onEvent((e) => events.push(e.type));
      await svc.init();
      const api = new HttpAccountApi(base, (url, init) => {
        if (!d.online) return Promise.reject(new TypeError('offline'));
        d.calls.push(init?.method ?? 'GET');
        const sent = fetch(url, init);
        if (d.dropPut && init?.method === 'PUT') return sent.then(() => Promise.reject(new TypeError('mất trả lời')));
        return sent;
      });
      const store = new SyncedAccountStore(new LocalAccountStore(kv), api, serviceBridge(() => svc), kv);
      return { svc, store, events };
    },
    async grant(svc: LocalGameService, p: { gold?: number; exp?: number }) {
      await svc.openCharacter(d.charId);
      const r = await svc.dispatch({ type: 'dev.grant', charId: d.charId, requestId: `g${++n}`, ...p });
      expect(r.ok).toBe(true);
    },
    char: async (svc: LocalGameService) => (await svc.listCharacters()).find((c) => c.id === d.charId)!,
    /** Bản máy chủ đang giữ (GET chỉ đọc: không token, không login). */
    async server() {
      const id = await new LocalAccountStore(kv).idOf(d.charId);
      return (await new HttpAccountApi(base).get(id!)).save as { character: { level: number; gold: number } };
    },
    corrupt: () => disk.corrupt('characters', d.charId, { id: d.charId, name: 123 }),
  };
  return d;
}

/** Bản sao lưu 0 vàng cấp 1; máy chủ giữ bản 500 vàng đã đồng bộ. */
async function played() {
  const d = machine();
  const a = await d.open();
  d.charId = (await a.svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' })).id;
  await a.svc.backupNow();
  await d.grant(a.svc, { gold: 500 });
  expect(await a.store.ensure(d.charId, 'Kem')).not.toBeNull();
  expect(await a.store.sync(d.charId)).toBe('same');
  d.calls.length = 0;
  return d;
}

describe('S98-31 · bản app tự khôi phục', () => {
  it('AC-KP-1: máy chủ tiến độ bằng hoặc hơn → máy nhận bản máy chủ, máy chủ không đổi, bản khôi phục được sao lưu trước', async () => {
    const d = await played();
    d.corrupt();
    const b = await d.open();
    expect(b.events).toContain('save.restored');
    expect((await d.char(b.svc)).gold).toBe(0);
    expect(await b.store.sync(d.charId)).toBe('pulled');
    expect((await d.char(b.svc)).gold).toBe(500);
    expect((await d.server()).character.gold).toBe(500);
    expect(d.calls).not.toContain('PUT');
    const newest = (await d.disk.readBackups()).sort((x, y) => y.at - x.at)[0]!;
    expect(newest.bundle.data.characters[0]!.gold).toBe(0);
    expect(await b.svc.isAutoRestored(d.charId)).toBe(false);
  });

  it('AC-KP-2: mất mạng lúc khôi phục rồi tải lại app → dấu còn, có mạng thì như KP-1; chơi thêm cùng cấp vẫn không đè', async () => {
    const d = await played();
    d.corrupt();
    d.online = false;
    const b = await d.open();
    expect(await b.store.sync(d.charId)).toBe('offline');
    await d.grant(b.svc, { gold: 3 });
    expect(await b.store.push(d.charId)).toBe(false);
    const c = await d.open();
    expect(c.events).not.toContain('save.restored');
    expect(await c.svc.isAutoRestored(d.charId)).toBe(true);
    d.online = true;
    // Đẩy sau ván (không kéo về): không được PUT, dấu còn.
    expect(await c.store.push(d.charId)).toBe(false);
    expect(await c.store.sync(d.charId, () => false)).toBe('skipped');
    expect(d.calls).not.toContain('PUT');
    expect(await c.svc.isAutoRestored(d.charId)).toBe(true);
    expect(await c.store.sync(d.charId)).toBe('pulled');
    expect((await d.char(c.svc)).gold).toBe(500);
    expect((await d.server()).character.gold).toBe(500);
  });

  it('AC-KP-3: chơi ngoài mạng vượt cấp máy chủ → máy này thắng, đẩy lên, xoá dấu', async () => {
    const d = await played();
    d.corrupt();
    d.online = false;
    const b = await d.open();
    await d.grant(b.svc, { exp: 100_000, gold: 1 });
    const level = (await d.char(b.svc)).level;
    expect(level).toBeGreaterThan(1);
    d.online = true;
    expect(await b.store.sync(d.charId)).toBe('pushed');
    expect((await d.server()).character).toMatchObject({ level, gold: 1 });
    expect(await b.svc.isAutoRestored(d.charId)).toBe(false);
  });

  it('AC-KP-4: phụ huynh nhập tệp cũ (đang có dấu) → tệp thắng như hiện nay, xoá dấu', async () => {
    const d = await played();
    const a = await d.open();
    const file = JSON.parse(await a.svc.exportCharacter(d.charId)) as { character: { gold: number; updatedAt: number } };
    file.character.gold = 7;
    file.character.updatedAt = 1;
    d.corrupt();
    const b = await d.open();
    expect(await b.svc.isAutoRestored(d.charId)).toBe(true);
    await b.svc.importCharacter(JSON.stringify(file));
    expect(await b.svc.isAutoRestored(d.charId)).toBe(false);
    expect(await b.store.sync(d.charId)).toBe('pushed');
    expect((await d.server()).character.gold).toBe(7);
  });

  it('AC-KP-4: nhập cả bản lưu (.json toàn máy) cũng xoá dấu', async () => {
    const d = await played();
    const file = await (await d.open()).svc.exportSave();
    d.corrupt();
    const b = await d.open();
    await b.svc.importSave(file);
    expect(await b.svc.isAutoRestored(d.charId)).toBe(false);
  });

  it('đóng app ngay sau khi ghi dấu, trước khi khôi phục xong → mở lại vẫn khôi phục và vẫn có dấu', async () => {
    const d = await played();
    d.corrupt();
    const real = d.disk.replaceAll.bind(d.disk);
    d.disk.replaceAll = () => Promise.reject(new Error('đóng app'));
    await d.open();
    d.disk.replaceAll = real;
    const b = await d.open();
    expect(await b.svc.isAutoRestored(d.charId)).toBe(true);
    expect(await b.store.sync(d.charId)).toBe('pulled');
    expect((await d.server()).character.gold).toBe(500);
  });

  it('đóng app giữa lúc kéo bản máy chủ về → máy chủ không đổi, dấu còn, lần sau làm tiếp', async () => {
    const d = await played();
    d.corrupt();
    const b = await d.open();
    const real = d.disk.replaceAll.bind(d.disk);
    d.disk.replaceAll = () => Promise.reject(new Error('đóng app'));
    expect(await b.store.sync(d.charId)).toBe('offline');
    d.disk.replaceAll = real;
    const c = await d.open();
    expect(await c.svc.isAutoRestored(d.charId)).toBe(true);
    expect(await c.store.sync(d.charId)).toBe('pulled');
    expect((await d.server()).character.gold).toBe(500);
  });

  it('chưa có ID lúc khôi phục: tạo ID xong thì dấu được xoá, chơi thêm vẫn đẩy lên', async () => {
    const d = machine();
    const a = await d.open();
    d.charId = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
    await a.svc.backupNow();
    d.corrupt();
    const b = await d.open();
    expect(await b.store.ensure(d.charId, 'Bơ')).not.toBeNull();
    expect(await b.svc.isAutoRestored(d.charId)).toBe(false);
    await d.grant(b.svc, { gold: 9 });
    expect(await b.store.sync(d.charId)).toBe('pushed');
    expect((await d.server()).character.gold).toBe(9);
  });

  it('AC-KP-5: không khôi phục gì → không có dấu, chơi ngoài mạng cùng cấp vẫn đẩy lên như trước', async () => {
    const d = await played();
    d.online = false;
    const a = await d.open();
    await d.grant(a.svc, { gold: 20 });
    expect(await a.store.sync(d.charId)).toBe('offline');
    d.online = true;
    const b = await d.open();
    expect(b.events).not.toContain('save.restored');
    expect(await b.svc.isAutoRestored(d.charId)).toBe(false);
    expect(await b.store.sync(d.charId)).toBe('pushed');
    expect((await d.server()).character.gold).toBe(520);
  });
});

describe('K-852 · soát của Ben (M1, M2, M6)', () => {
  it('M1: hai nhân vật xong đồng bộ cùng lúc → không sót dấu nào', async () => {
    const d = machine();
    const a = await d.open();
    const ids: string[] = [];
    for (const name of ['Kem', 'Bơ']) ids.push((await a.svc.createCharacter({ name, classId: 'guardian', gender: 'male' })).id);
    d.charId = ids[0]!;
    await a.svc.backupNow();
    for (const [i, id] of ids.entries()) await a.store.ensure(id, ['Kem', 'Bơ'][i]!);
    d.corrupt();
    d.online = false;
    const b = await d.open();
    for (const id of ids) {
      d.charId = id;
      await d.grant(b.svc, { exp: 5000 });
    }
    d.online = true;
    // ép hai lời xoá dấu trùng nhịp
    const real = b.svc.clearAutoRestored.bind(b.svc);
    let waiting = 0;
    let go = () => {};
    const gate = new Promise<void>((ok) => (go = ok));
    b.svc.clearAutoRestored = async (id) => {
      if (++waiting === 2) go();
      await gate;
      return real(id);
    };
    expect(await Promise.all(ids.map((id) => b.store.push(id)))).toEqual([true, true]);
    for (const id of ids) expect(await b.svc.isAutoRestored(id)).toBe(false);
  });

  it('M1: dấu ghi kiểu cũ (một mảng) vẫn đọc và xoá được', async () => {
    const d = await played();
    await d.disk.setMeta('autoRestored', [d.charId]);
    const a = await d.open();
    expect(await a.svc.isAutoRestored(d.charId)).toBe(true);
    await a.svc.clearAutoRestored(d.charId);
    expect(await (await d.open()).svc.isAutoRestored(d.charId)).toBe(false);
  });

  it('M2: máy chủ nhận PUT mà mất trả lời → chơi tiếp cùng cấp không bị bản máy chủ thay', async () => {
    const d = await played();
    d.corrupt();
    d.online = false;
    const b = await d.open();
    await d.grant(b.svc, { exp: 5000 });
    d.online = true;
    d.dropPut = true;
    expect(await b.store.sync(d.charId)).toBe('offline');
    d.dropPut = false;
    await d.grant(b.svc, { gold: 60 });
    const c = await d.open();
    expect(await c.store.sync(d.charId)).toBe('pushed');
    expect((await d.char(c.svc)).gold).toBe(60);
    expect((await d.server()).character.gold).toBe(60);
    expect(await c.svc.isAutoRestored(d.charId)).toBe(false);
  });

  it('M2: lần gửi cũ không mở cửa cho một lần khôi phục MỚI đè máy chủ', async () => {
    const d = await played();
    d.corrupt();
    d.online = false;
    const b = await d.open();
    await d.grant(b.svc, { exp: 5000, gold: 800 });
    d.online = true;
    d.dropPut = true;
    expect(await b.store.sync(d.charId)).toBe('offline');
    d.dropPut = false;
    d.corrupt(); // hỏng lần nữa: lại lấy bản sao 0 vàng cấp 1
    const c = await d.open();
    expect(c.events).toContain('save.restored');
    expect(await c.store.sync(d.charId)).toBe('pulled');
    expect((await d.server()).character.gold).toBe(800);
  });

  it('M6: tab khác nâng dữ liệu đúng lúc đồng bộ → không PUT bản đọc bằng mã cũ', async () => {
    const d = await played();
    const a = await d.open();
    await d.grant(a.svc, { gold: 11 });
    await d.disk.setMeta('saveVersion', SAVE_VERSION + 1);
    expect(await a.store.sync(d.charId)).toBe('newer');
    expect(d.calls).not.toContain('PUT');
    expect((await d.server()).character.gold).toBe(500);
  });

  it('M6: cấp ID đúng lúc tab khác nâng dữ liệu → không gửi bản đọc bằng mã cũ', async () => {
    const d = machine();
    const a = await d.open();
    d.charId = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
    await d.disk.setMeta('saveVersion', SAVE_VERSION + 1);
    expect(await a.store.ensure(d.charId, 'Bơ')).toBeNull();
    expect(d.calls).not.toContain('POST');
  });
});
