// K-260101-406 (cổng C26): máy chủ tài khoản đi cùng gói deploy, nên lùi web là lùi cả nó.
// Cùng một tệp chạy ở HAI cây mã (1.0.3 và bản lùi), mỗi pha một tiến trình, dùng chung kho máy chủ (tệp) và «máy» (tệp) trong K406_DIR.
// Chạy cả chuỗi: sh tests/rollback/run-k406.sh. Không có K406_DIR thì bỏ qua. Chỉ máy chủ cục bộ, ID thử, dữ liệu mẫu.
import { IDBFactory } from 'fake-indexeddb';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { App } from '@/app/App';
import { LocalAccountStore } from '@/app/accountId';
import { HttpAccountApi, SyncedAccountStore, serviceBridge } from '@/app/accountServer';
import { LocalGameService } from '@/services/local/LocalGameService';
import { IdbStorage } from '@/storage/idbStorage';
import type { SaveData } from '@/storage/types';
import { createAccountApi } from '../../tools/relay/accounts.mjs';

const DIR = process.env['K406_DIR'];
const PHASE = process.env['K406_PHASE'];
const content = getContent();

const read = <T>(f: string): T => JSON.parse(readFileSync(join(DIR!, f), 'utf8')) as T;
const write = (f: string, v: unknown) => writeFileSync(join(DIR!, f), JSON.stringify(v, null, 1));

let base = '';
let close = () => {};
beforeAll(async () => {
  if (!DIR) return;
  vi.stubGlobal('location', new URL('http://localhost/'));
  const ls = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => ls.get(k) ?? null, setItem: (k: string, v: string) => void ls.set(k, v), removeItem: (k: string) => void ls.delete(k) });
  const api = createAccountApi({ dir: join(DIR, 'server'), clientIp: () => '1.1.1.1', originAllowed: () => true, registerPerMin: 100, registerPerHour: 1000 });
  const srv = createServer((req, res) => void api.handle(req, res, new URL(req.url!, 'http://x').pathname));
  await new Promise<void>((ok) => srv.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  close = () => (srv.closeAllConnections(), void srv.close());
});
afterAll(() => close());

type Dev = { data: SaveData; kv: Record<string, string> };
const empty: SaveData = { characters: [], items: [], stacks: [], ledger: [], grants: [], sales: [], shops: [], mazes: [] };

/** Mở một «máy»: kho IndexedDB giả + kv như localStorage, đúng lớp đồng bộ của app. */
async function device(name: string, seed?: Dev) {
  const file = `may-${name}.json`;
  const state: Dev = seed ?? (existsSync(join(DIR!, file)) ? read<Dev>(file) : { data: structuredClone(empty), kv: {} });
  const storage = await IdbStorage.open(`d-${name}`, new IDBFactory());
  await storage.replaceAll(structuredClone(state.data));
  await storage.setMeta('saveVersion', 6);
  const service = new LocalGameService(storage, content, { allowDev: true }); // dev: chỉ để cấp món thử cho có cái mà bán
  await service.init();
  const kvm = new Map(Object.entries(state.kv));
  const kv = { get: (k: string) => kvm.get(k) ?? null, set: (k: string, v: string) => void kvm.set(k, v) };
  const local = new LocalAccountStore(kv);
  const newer: string[] = [];
  const api = new HttpAccountApi(base);
  const store = new SyncedAccountStore(local, api, serviceBridge(() => service), kv, () => {}, () => void newer.push('newer'));
  return {
    service,
    storage,
    store,
    api,
    newer,
    token: (id: string) => (JSON.parse(kv.get('mca.acc.token') ?? '{}') as Record<string, string>)[id],
    save: async () => write(file, { data: await storage.exportData(), kv: Object.fromEntries(kvm) }),
  };
}
type Device = Awaited<ReturnType<typeof device>>;

/** Mọi thứ đi theo một bé trên dây (không kể sổ lệnh `ledger`), xếp ổn định để so. */
async function bundle(d: Device, charId: string) {
  const b = JSON.parse(await d.service.exportCharacter(charId)) as Record<string, unknown>;
  // `updatedAt` là đồng hồ của từng máy (nhập bản cũ hơn thì vẫn đi tới, PD-795) nên không đem so.
  const { exportedAt: _at, ...rest } = b;
  const { updatedAt: _clock, ...character } = rest['character'] as Record<string, unknown>;
  rest['character'] = character;
  for (const k of ['items', 'stacks', 'grants', 'sales', 'shops', 'mazes']) rest[k] = (rest[k] as unknown[]).map((x) => JSON.stringify(x)).sort();
  return rest as { saveVersion: number; character: { name: string; gold: number; level: number; trades?: object; flags: Record<string, true> }; items: string[]; stacks: string[]; sales: string[]; mazes: string[] };
}
const kids = () => read<{ charId: string; id: string; name: string }[]>('ids.json');
const all = async (d: Device) => Object.fromEntries(await Promise.all(kids().map(async (k) => [k.name, await bundle(d, k.charId)])));
const serverSave = async (d: Device, id: string) => (await d.api.get(id)).save as Awaited<ReturnType<typeof bundle>>;
let n = 0;
const cmd = async (d: Device, charId: string, type: string, extra: object) => {
  const r = await d.service.dispatch({ type, charId, requestId: `k406-${PHASE}-${Date.now()}-${n++}`, ...extra } as never);
  if (!r.ok) throw new Error(`${type}: ${r.error.code}`);
  return r.value as never;
};
/** Bán một món đang không mặc: tạo thay đổi thật (vàng, món, lịch sử bán). */
async function sellOne(d: Device, charId: string) {
  await d.service.openCharacter(charId);
  const v = d.service.view(charId)!;
  const worn = new Set(Object.values(v.character.equipment));
  const it = [...v.items.values()].find((i) => i.state === 'OWNED' && !worn.has(i.id) && !i.locked)!;
  await cmd(d, charId, 'item.sell', { itemIds: [it.id], confirm: true });
}

/** Như ngoài đời: đồng bộ thấy mình bị thay phiên, rồi người lớn nhập lại ID. */
async function retake(d: Device) {
  for (const k of kids()) if ((await d.store.sync(k.charId)) === 'kicked') expect(await d.store.login(k.id), k.name).toMatchObject({ ok: true });
}

const phase = (name: string, title: string, fn: () => Promise<void>) => it.skipIf(!DIR || PHASE !== name)(title, fn, 60_000);

describe('K-406', () => {
  phase('p1', 'P1 [1.0.3] máy A: 5 bé, có đổi đồ + lịch sử bán + lượt dở, đăng ký lên máy chủ', async () => {
    // Bản lưu mẫu do MÃ 1.0.3 tạo (K-396); tệp nằm ở nhánh bản lùi, run-k406.sh chép vào K406_DIR.
    const a = await device('A', { data: read<{ data: SaveData }>('fixture.json').data, kv: {} });
    const chars = await a.service.listCharacters();
    const first = chars[0]!.id;
    await a.service.openCharacter(first);
    const templateId = [...a.service.view(first)!.items.values()][0]!.templateId;
    await cmd(a, first, 'dev.grant', { items: Array.from({ length: 10 }, () => ({ templateId, level: 1, rarity: 'common' })) });
    await sellOne(a, first);
    // Đổi đồ: giữ chỗ (prep) ở bé đầu, để `trades` + `escrowGold` có trong bản lưu.
    await cmd(a, first, 'trade.prepare', { tradeId: 'K406TRADE01', requestId: 'trade:K406TRADE01:prep', peer: 'ban', give: { itemIds: [], gold: 7 }, get: { items: [], gold: 0 } });
    const ids: { charId: string; id: string; name: string }[] = [];
    for (const c of chars) ids.push({ charId: c.id, name: c.name, id: (await a.store.ensure(c.id, c.name))! });
    expect(ids.every((k) => /^[A-Z]/.test(k.id))).toBe(true);
    write('ids.json', ids);
    const s = await serverSave(a, ids[0]!.id);
    expect(s.saveVersion).toBe(6);
    expect(s.character.trades).toHaveProperty('K406TRADE01');
    write('p1-A.json', await all(a));
    await a.save();
  });

  phase('p2', 'P2 [bản lùi] máy B trống: đăng nhập bằng ID, đọc đủ, chơi, ghi', async () => {
    const b = await device('B');
    for (const k of kids()) expect(await b.store.login(k.id), k.name).toMatchObject({ ok: true, charId: k.charId });
    expect((await b.service.listCharacters()).length).toBe(5);
    expect(await all(b), 'kéo về đủ từng bản ghi').toEqual(read('p1-A.json'));
    expect(b.newer).toEqual([]);
    const app = new App(b.service, content, 'idb', false);
    const ids = kids();
    await sellOne(b, ids[0]!.charId);
    // Bé đang dở nhiệm vụ đội MỚI: bản lùi bỏ lượt, vào màn mới, lưu lượt mới.
    const ids0 = ids[0]!.charId;
    const coop = (await b.storage.exportData()).mazes.find((m) => m.levelId.includes('|s=coop_') && m.charId !== ids0)!;
    const owner = ids.find((k) => k.charId === coop.charId)!;
    write('coop.json', { name: owner.name, mazeKey: coop.mazeKey, levelId: coop.levelId, runId: coop.runId });
    const started: { levelId: string; resume?: unknown }[] = [];
    app.bus.on('startLevel', (e) => void started.push(e as never));
    await app.resumeMaze(coop.charId);
    expect(started).toHaveLength(1);
    await app.saveMaze(started[0]!.levelId, 'k406-run', { tick: 1 } as never);
    const before = read<Record<string, Awaited<ReturnType<typeof bundle>>>>('p1-A.json');
    // Ca Ben (K-391) bước 1: CHỈ bỏ lượt rồi đồng bộ. `updatedAt` của bé không đổi (lượt dở không tính) nên không đẩy gì:
    // máy chủ và máy còn 1.0.3 vẫn giữ nguyên lượt đội.
    expect(await b.store.sync(owner.charId)).toBe('same');
    expect(JSON.stringify((await serverSave(b, owner.id)).mazes), 'máy chủ còn lượt đội').toContain(coop.runId);
    // Bước 2: bé chơi tiếp có thưởng (cấp một món rồi bán) → đẩy lên; lúc này lượt đội mới rời bản lưu.
    await b.service.openCharacter(owner.charId);
    const templateId = [...b.service.view(owner.charId)!.items.values()][0]!.templateId;
    await cmd(b, owner.charId, 'dev.grant', { items: [{ templateId, level: 1, rarity: 'common' }] });
    await sellOne(b, owner.charId);
    const pushed: Record<string, string> = { [owner.name]: await b.store.sync(owner.charId) };
    for (const k of ids) if (k.charId !== owner.charId) pushed[k.name] = await b.store.sync(k.charId);
    write('p2-sync.json', pushed);
    expect([pushed[ids[0]!.name], pushed[owner.name]]).toEqual(['pushed', 'pushed']);
    const s = await serverSave(b, ids[0]!.id);
    expect(s.saveVersion).toBe(6);
    expect(s.character.trades).toHaveProperty('K406TRADE01');
    const now = await all(b);
    for (const k of ids) {
      expect(now[k.name]!.character.flags, k.name).toMatchObject(before[k.name]!.character.flags);
      for (const s of before[k.name]!.stacks) expect(now[k.name]!.stacks).toContain(s);
    }
    // Đồ, vàng, thưởng không bị kéo lùi: vàng chỉ tăng, món cũ còn đủ, cấp / cờ / ô đang mặc y nguyên.
    const [was, is] = [before[owner.name]!, now[owner.name]!];
    expect(is.character.gold).toBeGreaterThan(was.character.gold);
    expect(is.character).toEqual({ ...was.character, gold: is.character.gold });
    for (const item of was.items) expect(is.items).toContain(item);
    expect(JSON.stringify((await serverSave(b, owner.id)).mazes), 'máy chủ không còn lượt đội').not.toContain(coop.runId);
    write('p2-B.json', now);
    await b.save();
  });

  phase('p3', 'P3 [1.0.3] máy A còn bản đệm: không đè được bản B; nhập lại ID thì nhận bản B, đủ khoá', async () => {
    const a = await device('A');
    const ids = kids();
    await sellOne(a, ids[0]!.charId); // A chơi tiếp trên dữ liệu cũ
    const before = await serverSave(await device('probe'), ids[0]!.id);
    const got: Record<string, string> = {};
    for (const k of ids) got[k.name] = await a.store.sync(k.charId);
    write('p3-sync.json', got);
    expect(Object.values(got), 'B đã đăng nhập nên A bị thay phiên').toEqual(ids.map(() => 'kicked'));
    expect(await serverSave(await device('probe2'), ids[0]!.id)).toEqual(before);
    for (const k of ids) expect(await a.store.login(k.id), k.name).toMatchObject({ ok: true });
    expect(await all(a), 'A nhận đúng bản B').toEqual(read('p2-B.json'));
    // Ca Ben: máy 1.0.3 nhận bản B thì lượt đội dở của bé đó cũng mất ở máy này.
    const c = read<{ name: string; runId: string }>('coop.json');
    expect(JSON.stringify((await all(a))[c.name]!.mazes)).not.toContain(c.runId);
    expect(JSON.stringify(read<Record<string, { mazes: string[] }>>('p1-A.json')[c.name]!.mazes), 'trước đó có').toContain(c.runId);
    await a.save();
  });

  phase('p4', 'P4 [bản lùi] máy B (đã bị A lấy phiên): chơi tiếp cũng không đè; nhập lại ID thì nhận bản máy chủ', async () => {
    const b = await device('B');
    const ids = kids();
    await sellOne(b, ids[0]!.charId);
    expect(await b.store.sync(ids[0]!.charId)).toBe('kicked');
    expect(await b.store.login(ids[0]!.id)).toMatchObject({ ok: true });
    expect(await bundle(b, ids[0]!.charId)).toEqual(read<Record<string, unknown>>('p2-B.json')[ids[0]!.name]);
    await b.save();
  });

  phase('p5', 'P5 [bản lùi] chính máy A bị lùi (cùng kho, cùng phiên): đọc, chơi, ghi', async () => {
    const a = await device('A');
    const ids = kids();
    await retake(a); // P4 đã chuyển phiên sang B
    await sellOne(a, ids[0]!.charId);
    expect(await a.store.sync(ids[0]!.charId)).toBe('pushed');
    expect((await serverSave(a, ids[0]!.id)).character.trades).toHaveProperty('K406TRADE01');
    write('p5-A.json', await all(a));
    await a.save();
  });

  phase('p6', 'P6 [1.0.3] lên lại: máy A thấy đúng bản bản lùi đã ghi, đủ khoá', async () => {
    const a = await device('A');
    const ids = kids();
    for (const k of ids) expect(await a.store.sync(k.charId), k.name).toBe('same');
    expect(await all(a)).toEqual(read('p5-A.json'));
    const c = await device('C'); // máy mới hoàn toàn trên 1.0.3
    expect(await c.store.login(ids[0]!.id)).toMatchObject({ ok: true });
    expect(await bundle(c, ids[0]!.charId)).toEqual(read<Record<string, unknown>>('p5-A.json')[ids[0]!.name]);
    await a.save();
  });

  phase('p7', 'P7 [bản lùi] ghi cũ bị máy chủ từ chối; bản lưu số mới hơn thì không kéo, không đè', async () => {
    const a = await device('A');
    const k = kids()[0]!;
    await retake(a);
    const now = await a.api.get(k.id, { token: a.token(k.id) });
    const old = await a.api.put(k.id, { ...(now.save as object), character: { ...(now.save as { character: object }).character, gold: 0 } }, now.updatedAt - 1000, a.token(k.id));
    expect(old.saved).toBe(false);
    expect((await a.api.get(k.id, { token: a.token(k.id) })).save).toEqual(now.save);
    const future = { ...(now.save as object), saveVersion: 7 };
    expect((await a.api.put(k.id, future, now.updatedAt + 1, a.token(k.id))).saved).toBe(true);
    await sellOne(a, k.charId);
    expect(await a.store.sync(k.charId)).toBe('newer');
    expect((await a.api.get(k.id, { token: a.token(k.id) })).save).toEqual(future);
  });
});
