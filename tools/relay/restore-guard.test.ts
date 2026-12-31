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
import { readBundle, validateData } from '../../src/storage/saveBundle';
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
beforeEach(() => void (clock = 1_000));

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
    kv,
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
    // PD-806: chỉ nhân vật hỏng được khôi phục → hỏng cả hai để có hai dấu.
    for (const id of ids) d.disk.corrupt('characters', id, { id, name: 123 });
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

const DAY = 86_400_000;
const updatedAt = async (d: ReturnType<typeof machine>, svc: LocalGameService) => (await d.char(svc)).updatedAt;
/** Kho và mọi bản sao đều không qua kiểm (bản đọc được ghi cấp `level`). */
async function breakAll(d: ReturnType<typeof machine>, level = 1) {
  for (const slot of [0, 1]) await d.disk.writeBackup({ slot, at: 1, bundle: {} as never });
  for (const c of await d.disk.listCharacters()) d.disk.corrupt('characters', c.id, { ...c, level, gold: 'hong', updatedAt: c.updatedAt + 1 });
}

/** AC-KP-6: chơi ngoài mạng sau mốc (cùng cấp + EXP), app đã sao lưu, kho hỏng. */
async function aheadBackup(maxLevel: boolean) {
  const d = await played();
  const a = await d.open();
  if (maxLevel) {
    await d.grant(a.svc, { exp: 1_000_000_000 });
    expect(await a.store.sync(d.charId)).toBe('pushed');
    expect((await d.char(a.svc)).exp).toBe(0);
  }
  d.online = false;
  await d.grant(a.svc, { gold: 250 });
  await a.svc.backupNow();
  d.corrupt();
  d.online = true;
  return d;
}

describe('S98-35 · PD-795: bản sao mới hơn mốc và máy chủ chưa đổi thì đẩy', () => {
  it.each([false, true])('AC-KP-6 (cấp tối đa: %s): đẩy lên, xoá dấu', async (max) => {
    const d = await aheadBackup(max);
    const b = await d.open();
    expect(await b.store.sync(d.charId)).toBe('pushed');
    expect((await d.char(b.svc)).gold).toBe(750);
    expect((await d.server()).character.gold).toBe(750);
    expect(await b.svc.isAutoRestored(d.charId)).toBe(false);
  });

  it('AC-KP-7: bản sao đúng bằng mốc, khôi phục rồi chơi tiếp → máy chủ thắng (xét lúc khôi phục)', async () => {
    const d = await played();
    const a = await d.open();
    await a.svc.backupNow(); // đúng bản 500 đã đồng bộ
    d.corrupt();
    d.online = false;
    const b = await d.open();
    await d.grant(b.svc, { gold: 40 });
    d.online = true;
    expect(await b.store.sync(d.charId)).toBe('pulled');
    expect((await d.char(b.svc)).gold).toBe(500);
    expect((await d.server()).character.gold).toBe(500);
  });

  it('máy chủ đã đổi từ mốc (máy khác ghi) → PD-791, không đẩy', async () => {
    const d = await aheadBackup(false);
    const id = (await new LocalAccountStore(d.kv).idOf(d.charId))!;
    const api = new HttpAccountApi(base);
    const token = (JSON.parse(d.kv.get('mca.acc.token')!) as Record<string, string>)[id]!;
    const save = (await api.get(id, { token })).save as { character: { gold: number } };
    save.character.gold = 900;
    await api.put(id, save, Date.now(), token);
    const b = await d.open();
    expect(await b.store.sync(d.charId)).toBe('pulled');
    expect((await d.server()).character.gold).toBe(900);
  });

  it('khôi phục lần hai từ bản sao chụp SAU lần khôi phục đầu (chưa đối chiếu) → vẫn không đè máy chủ', async () => {
    const d = await played();
    d.corrupt();
    d.online = false;
    const b = await d.open(); // lần 1: bản 0 vàng
    await d.grant(b.svc, { gold: 8 });
    await b.svc.backupNow();
    d.corrupt();
    const c = await d.open(); // lần 2: bản 8 vàng, không chứa 500 của máy chủ
    d.online = true;
    expect(await c.store.sync(d.charId)).toBe('pulled');
    expect((await d.server()).character.gold).toBe(500);
  });

  it('AC-KP-8: giờ máy chỉnh lùi 1 ngày → updatedAt vẫn tăng; KP-6 như cũ', async () => {
    clock = Date.now();
    const d = await played();
    const a = await d.open();
    d.online = false;
    clock -= DAY;
    let last = await updatedAt(d, a.svc);
    for (const gold of [100, 150]) {
      await d.grant(a.svc, { gold });
      const now = await updatedAt(d, a.svc);
      expect(now).toBeGreaterThan(last);
      last = now;
    }
    await a.svc.backupNow();
    d.corrupt();
    d.online = true;
    const b = await d.open();
    expect(await b.store.sync(d.charId)).toBe('pushed');
    expect((await d.server()).character.gold).toBe(750);
  });

  it('AC-KP-8: giờ máy chỉnh lùi 1 ngày → KP-7 như cũ (bản sao cũ không trông như mới)', async () => {
    clock = Date.now();
    const d = await played();
    d.corrupt();
    d.online = false;
    clock += DAY; // bản sao cũ, giờ máy nhảy tới rồi lùi
    const b = await d.open();
    clock -= 2 * DAY;
    await d.grant(b.svc, { gold: 3 });
    d.online = true;
    expect(await b.store.sync(d.charId)).toBe('pulled');
    expect((await d.server()).character.gold).toBe(500);
  });

  it('kéo bản có updatedAt thấp hơn (máy khác giờ chậm) không làm số của máy lùi → bản sao trước đó không đè được', async () => {
    clock = Date.now();
    const d = await played();
    const a = await d.open();
    const id = (await new LocalAccountStore(d.kv).idOf(d.charId))!;
    const api = new HttpAccountApi(base);
    const token = (JSON.parse(d.kv.get('mca.acc.token')!) as Record<string, string>)[id]!;
    const save = (await api.get(id, { token })).save as { character: { gold: number; updatedAt: number } };
    const before = await updatedAt(d, a.svc);
    save.character.gold = 900;
    save.character.updatedAt = 10;
    await api.put(id, save, Date.now() + 1000, token);
    expect(await a.store.sync(d.charId)).toBe('pulled');
    expect(await updatedAt(d, a.svc)).toBeGreaterThanOrEqual(before);
    d.corrupt(); // bản sao mới nhất = bản chụp ngay trước khi kéo về (500 vàng)
    const b = await d.open();
    expect(await b.store.sync(d.charId)).toBe('pulled');
    expect((await d.server()).character.gold).toBe(900);
  });

  it('giờ máy nhanh 1 giờ (máy chủ kẹp updatedAt) và mất trả lời PUT → vẫn nhận ra bản mình đã gửi', async () => {
    clock = Date.now() + 3_600_000;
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
    expect(await b.store.sync(d.charId)).toBe('pushed');
    expect((await d.server()).character.gold).toBe(60);
    expect(await b.svc.isAutoRestored(d.charId)).toBe(false);
  });
});

describe('S98-35 · PD-796: nhập ID lấy lại nhân vật máy không còn', () => {
  /** Bơ tạo sau lần sao lưu rồi mất khỏi kho: ID còn trên máy, nhân vật không còn (PD-806: khôi phục không còn tự xoá bé lành). */
  async function lost() {
    const d = await played();
    const a = await d.open();
    const x = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
    const uid = (await a.store.ensure(x, 'Bơ'))!;
    await a.svc.deleteCharacter(x);
    const b = await d.open();
    expect((await b.svc.listCharacters()).map((c) => c.id)).not.toContain(x);
    d.calls.length = 0;
    return { d, b, x, uid };
  }

  it('AC-KP-9: có mạng → tải về, vào được', async () => {
    const { b, x, uid } = await lost();
    expect(await b.store.login(uid)).toEqual({ ok: true, charId: x });
    expect((await b.svc.openCharacter(x)).character.name).toBe('Bơ');
    expect(await b.store.needsLogin(x)).toBe(false);
  });

  it('AC-KP-10: mất mạng → báo chưa được, không ghi gì, không tính là sai; có mạng nhập lại thì về', async () => {
    const { d, b, x, uid } = await lost();
    d.online = false;
    for (let i = 0; i < 8; i++) expect(await b.store.login(uid)).toMatchObject({ ok: false, lockLeftMs: 0 });
    expect(d.calls).toEqual([]);
    d.online = true;
    expect(await b.store.login(uid)).toEqual({ ok: true, charId: x });
    expect(d.calls).not.toContain('PUT');
    expect(d.calls).not.toContain('POST');
  });
});

describe('S98-35 · PD-797: kho và mọi bản sao đều hỏng', () => {
  it.each([1, 99])('AC-KP-11 (bản hỏng ghi cấp %i): không gửi gì từ bản hỏng, tải lại vẫn vậy, có mạng thì nhận bản máy chủ', async (level) => {
    const d = await played();
    await breakAll(d, level);
    d.online = false;
    const b = await d.open();
    expect(b.events).toContain('save.error');
    expect(await b.store.sync(d.charId)).toBe('offline');
    const c = await d.open();
    d.online = true;
    expect(await c.store.push(d.charId)).toBe(false);
    expect(await c.store.sync(d.charId)).toBe('pulled');
    expect(d.calls).not.toContain('PUT');
    expect((await d.char(c.svc)).gold).toBe(500);
    expect((await d.server()).character.gold).toBe(500);
    expect(await c.svc.isAutoRestored(d.charId)).toBe(false);
    const again = await d.open();
    expect(again.events).not.toContain('save.error');
  });

  it('AC-KP-11: hai nhân vật cùng hỏng → cả hai kéo về được', async () => {
    const d = await played();
    const a = await d.open();
    const x = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
    await a.store.ensure(x, 'Bơ');
    await breakAll(d);
    const b = await d.open();
    expect(await b.store.sync(d.charId)).toBe('pulled');
    expect(await b.store.sync(x)).toBe('pulled');
    expect((await d.open()).events).not.toContain('save.error');
  });

  it('AC-KP-11: máy chủ chưa có bản → không cấp ID, không gửi, dữ liệu máy còn nguyên', async () => {
    const d = machine();
    const a = await d.open();
    d.charId = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
    await breakAll(d);
    const b = await d.open();
    const before = await d.disk.exportData();
    expect(await b.store.ensure(d.charId, 'Bơ')).toBeNull();
    expect(d.calls).toEqual([]);
    expect(await d.disk.exportData()).toEqual(before);
    expect(await b.svc.isAutoRestored(d.charId)).toBe(true);
  });
});

describe('S98-35 · PD-798', () => {
  it('AC-KP-12: dấu bị một lần đồng bộ khác xoá đúng lúc đang đọc → bản cũ không đi lên', async () => {
    const d = await played();
    d.corrupt();
    const b = await d.open();
    // chen đúng sau khi dữ liệu đã đọc xong (bản ghi + updatedAt), trước khi cầu nối trả về
    const real = b.svc.listCharacters.bind(b.svc);
    let once = true;
    b.svc.listCharacters = async () => {
      const old = await real();
      if (once) {
        once = false;
        expect(await b.store.sync(d.charId)).toBe('pulled'); // lần đồng bộ khác xong xen giữa
      }
      return old;
    };
    await b.store.sync(d.charId);
    expect(d.calls).not.toContain('PUT');
    expect((await d.server()).character.gold).toBe(500);
  });
});

/** Kem hỏng một trường và máy chủ không có (không kéo về được); Bơ lành, đã có ID; cả hai ô sao lưu đều hỏng. */
async function oneBroken() {
  const d = machine();
  const a = await d.open();
  d.online = false;
  const bad = (await a.svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' })).id;
  d.online = true;
  const good = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
  await a.store.ensure(good, 'Bơ');
  d.charId = good;
  const c = (await d.disk.listCharacters()).find((x) => x.id === bad)!;
  d.disk.corrupt('characters', bad, { ...c, gold: 'hong' });
  for (const slot of [0, 1]) await d.disk.writeBackup({ slot, at: 1, bundle: {} as never });
  return { d, bad, good };
}
/** Bản máy chủ của nhân vật đang chọn bị máy khác ghi `gold`. */
async function serverWrites(d: ReturnType<typeof machine>, gold: number) {
  const id = (await new LocalAccountStore(d.kv).idOf(d.charId))!;
  const api = new HttpAccountApi(base);
  const token = (JSON.parse(d.kv.get('mca.acc.token')!) as Record<string, string>)[id]!;
  const save = (await api.get(id, { token })).save as { character: { gold: number } };
  save.character.gold = gold;
  await api.put(id, save, Date.now() + 1000, token);
}

describe('K-857 · soát của Ben (G1, G2, G3, F1, F2)', () => {
  it('G1: nhân vật khác hỏng không kéo lùi nhân vật lành, mở lại nhiều lần vẫn vậy', async () => {
    const { d, bad, good } = await oneBroken();
    for (let i = 1; i <= 3; i++) {
      const b = await d.open();
      expect(await b.svc.isAutoRestored(good)).toBe(false);
      expect(await b.svc.isAutoRestored(bad)).toBe(true);
      d.online = false;
      await d.grant(b.svc, { exp: 5000, gold: 100 });
      d.online = true;
      const c = await d.open();
      expect(await c.store.sync(good)).toBe('pushed');
      expect((await d.char(c.svc)).gold).toBe(100 * i);
      expect((await d.server()).character.gold).toBe(100 * i);
    }
  });

  it('G1: nhân vật lành vẫn kéo bản máy chủ về được khi bản ghi hỏng khác còn đó', async () => {
    const { d, bad, good } = await oneBroken();
    const b = await d.open();
    await serverWrites(d, 900);
    expect(await b.store.sync(good)).toBe('pulled');
    expect((await d.char(b.svc)).gold).toBe(900);
    expect((await d.disk.listCharacters()).map((c) => c.id)).toContain(bad); // dữ liệu hỏng vẫn giữ nguyên trên máy
  });

  it('G1: chỉ đồ của một nhân vật hỏng → chỉ nhân vật đó bị đánh dấu', async () => {
    const d = machine();
    const a = await d.open();
    const bad = (await a.svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' })).id;
    const good = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
    d.disk.corrupt('stacks', 'hong', { charId: bad, key: 'mat:moss_shard', qty: 'x' });
    for (const slot of [0, 1]) await d.disk.writeBackup({ slot, at: 1, bundle: {} as never });
    const b = await d.open();
    expect(await b.svc.isAutoRestored(bad)).toBe(true);
    expect(await b.svc.isAutoRestored(good)).toBe(false);
  });

  it('G2: dữ liệu đã lành → dấu hỏng hạ thành dấu thường, phần chơi thêm cao hơn được đẩy', async () => {
    const d = await played();
    const fine = (await d.disk.listCharacters())[0]!;
    await breakAll(d);
    await d.open();
    d.disk.corrupt('characters', d.charId, fine);
    const b = await d.open();
    expect(b.events).toEqual([]);
    expect((await b.svc.autoRestored(d.charId))?.broken).toBeUndefined();
    await d.grant(b.svc, { exp: 9000 });
    const level = (await d.char(b.svc)).level;
    expect(await b.store.sync(d.charId)).toBe('pushed');
    expect((await d.server()).character.level).toBe(level);
  });

  it('G3: dữ liệu hỏng giữa phiên → mọi bản sao vẫn qua kiểm; lành lại thì sao lưu như thường', async () => {
    const d = await played();
    const a = await d.open();
    await a.svc.backupNow();
    const fine = (await d.disk.listCharacters())[0]!;
    d.disk.corrupt('characters', d.charId, { ...fine, gold: 'hong' });
    await a.svc.backupNow();
    await a.svc.backupNow();
    for (const b of await d.disk.readBackups()) expect(readBundle(b.bundle).characters[0]!.gold).toBe(500);
  });

  it('G3: một nhân vật hỏng → nhân vật lành vẫn được sao lưu bản mới, khôi phục không kéo lùi', async () => {
    const d = machine();
    d.online = false;
    const a = await d.open();
    const bad = (await a.svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' })).id;
    d.charId = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
    await a.svc.backupNow();
    const fine = (await d.disk.listCharacters()).find((c) => c.id === bad)!;
    d.disk.corrupt('characters', bad, { ...fine, gold: 'hong' });
    await d.grant(a.svc, { gold: 300 });
    await a.svc.backupNow();
    await a.svc.backupNow();
    const b = await d.open();
    expect(b.events).toContain('save.restored');
    expect((await d.char(b.svc)).gold).toBe(300);
    expect((await b.svc.listCharacters()).find((c) => c.id === bad)!.gold).toBe(0);
  });

  it('G3: nhân vật hỏng không có bản tốt nào → không ghi đè bản sao nào', async () => {
    const d = machine();
    const a = await d.open();
    d.charId = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
    await a.svc.backupNow();
    const bad = (await a.svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' })).id; // tạo sau lần sao lưu
    const fine = (await d.disk.listCharacters()).find((c) => c.id === bad)!;
    d.disk.corrupt('characters', bad, { ...fine, gold: 'hong' });
    const before = await d.disk.readBackups();
    await a.svc.backupNow();
    expect(await d.disk.readBackups()).toEqual(before);
  });

  it('F1: giờ máy ở tương lai rồi về đúng → vẫn đẩy đều, không kẹt', async () => {
    const d = await played();
    const a = await d.open();
    const real = clock;
    clock += 400 * DAY;
    await d.grant(a.svc, { gold: 1 });
    const results = [await a.store.sync(d.charId)];
    clock = real + 1000;
    for (let i = 0; i < 4; i++) {
      await d.grant(a.svc, { gold: 1 });
      results.push(await a.store.sync(d.charId));
    }
    expect(results).toEqual(Array(5).fill('pushed'));
    expect((await d.server()).character.gold).toBe(505);
  });

  it('F2: máy từng ở tương lai bị đá, nhập lại ID kéo bản máy khác (push song song như App), chơi tiếp không mất', async () => {
    const d = await played();
    const a = await d.open();
    const real = clock;
    clock += 400 * DAY;
    await d.grant(a.svc, { gold: 1 });
    await a.store.sync(d.charId);
    clock = real + 5000;
    const id = (await new LocalAccountStore(d.kv).idOf(d.charId))!;
    const other = machine();
    const b = await other.open();
    other.charId = d.charId;
    expect((await b.store.login(id)).ok).toBe(true);
    await other.grant(b.svc, { gold: 200 });
    expect(await b.store.sync(d.charId)).toBe('pushed');
    expect(await a.store.sync(d.charId)).toBe('kicked');
    const jobs: Promise<unknown>[] = [];
    (a.store as unknown as { bridge: { refresh(): Promise<void> } }).bridge.refresh = async () => {
      jobs.push(a.store.push(d.charId));
      await a.svc.openCharacter(d.charId);
    };
    expect((await a.store.login(id)).ok).toBe(true);
    await Promise.all(jobs);
    expect((await d.char(a.svc)).gold).toBe(701);
    await d.grant(a.svc, { gold: 7 });
    await a.store.sync(d.charId);
    expect((await d.char(a.svc)).gold).toBe(708);
  });
});

/** S99-15: Bơ và Kem cùng có trong bản sao; sau đó chơi ngoài mạng rồi Kem hỏng. */
async function twoKids(starterKit = false) {
  const d = machine();
  d.online = false;
  const a = await d.open();
  const kem = (await a.svc.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }, { starterKit })).id;
  d.charId = kem;
  await d.grant(a.svc, { gold: 40 });
  d.charId = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
  await a.svc.backupNow();
  await d.grant(a.svc, { gold: 300 }); // chưa có trong bản sao nào
  const fine = (await d.disk.listCharacters()).find((c) => c.id === kem)!;
  d.disk.corrupt('characters', kem, { ...fine, gold: 'hong' });
  const gold = async (svc: LocalGameService, id: string) => (await svc.listCharacters()).find((c) => c.id === id)!.gold;
  return { d, kem, bo: d.charId, gold };
}

describe('S99-15 · PD-806: khôi phục theo từng nhân vật', () => {
  it('Kem hỏng, Bơ lành → Bơ giữ đủ phần chơi ngoài mạng, Kem lấy bản sao; chỉ Kem bị đánh dấu', async () => {
    const { d, kem, bo, gold } = await twoKids();
    const b = await d.open();
    expect(b.events).toContain('save.restored');
    expect(b.events).not.toContain('save.error');
    expect([await gold(b.svc, bo), await gold(b.svc, kem)]).toEqual([300, 40]);
    expect([await b.svc.isAutoRestored(bo), await b.svc.isAutoRestored(kem)]).toEqual([false, true]);
  });

  it('đóng app giữa lúc khôi phục → mở lại vẫn khôi phục đúng Kem, Bơ không mất gì', async () => {
    const { d, kem, bo, gold } = await twoKids();
    const real = d.disk.replaceAll.bind(d.disk);
    d.disk.replaceAll = () => Promise.reject(new Error('đóng app'));
    await d.open();
    d.disk.replaceAll = real;
    const b = await d.open();
    expect([await gold(b.svc, bo), await gold(b.svc, kem)]).toEqual([300, 40]);
    expect(await b.svc.isAutoRestored(kem)).toBe(true);
    expect((await b.svc.autoRestored(kem))?.broken).toBeUndefined();
    expect(await b.svc.isAutoRestored(bo)).toBe(false);
  });

  it('mất hẳn bản ghi Kem (đồ còn lại không chủ) → lấy lại Kem từ bản sao, Bơ giữ nguyên', async () => {
    const { d, kem, bo, gold } = await twoKids(true); // đồ khởi đầu còn lại → kho báo «vật phẩm không có chủ»
    const data = await d.disk.exportData();
    expect(data.items.some((i) => i.charId === kem)).toBe(true);
    await d.disk.replaceAll({ ...data, characters: data.characters.filter((c) => c.id !== kem) });
    const b = await d.open();
    expect([await gold(b.svc, bo), await gold(b.svc, kem)]).toEqual([300, 40]);
  });

  it('rác không thuộc ai (đồ mồ côi, dòng sổ hỏng) → bỏ rác, không kéo lùi ai', async () => {
    const d = machine();
    const a = await d.open();
    d.charId = (await a.svc.createCharacter({ name: 'Bơ', classId: 'guardian', gender: 'male' })).id;
    await a.svc.backupNow();
    await d.grant(a.svc, { gold: 70 });
    d.disk.corrupt('stacks', 'mo-coi', { charId: 'khong-ai', key: 'mat:moss_shard', qty: 1 });
    d.disk.corrupt('ledger', 'hong', { id: 'hong', charId: d.charId });
    const b = await d.open();
    expect((await d.char(b.svc)).gold).toBe(70);
    expect(validateData(await d.disk.exportData())).toEqual([]);
    expect(await b.svc.isAutoRestored(d.charId)).toBe(false);
  });
});
