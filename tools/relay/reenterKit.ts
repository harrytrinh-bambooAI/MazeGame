// K-260101-484 · dựng chung cho bài nhập lại ID: máy chủ tài khoản thật (bộ nhớ) trên 127.0.0.1, mỗi «máy» có kho và localStorage riêng.
// Trễ dựng ở `fetch` của từng máy: `hold(ms, 'gửi' | 'về')` chỉ giữ ĐÚNG lượt gọi kế tiếp (lượt đăng nhập cũ về muộn).
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { LocalAccountStore } from '../../src/app/accountId';
import { HttpAccountApi, SyncedAccountStore, serviceBridge, type SaveBridge } from '../../src/app/accountServer';
import { getContent } from '../../src/content';
import { LocalGameService } from '../../src/services/local/LocalGameService';
import { MemoryStorage } from '../../src/storage/memoryStorage';
import { memoryStore } from './accounts-store.mjs';
import { createAccountApi } from './accounts.mjs';

export const content = getContent();
export const store = memoryStore();
export let base = '';
let close = () => {};
export async function startServer() {
  const api = createAccountApi({ store, originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 1000 });
  const server = createServer((q, s) => void api.handle(q, s, (q.url ?? '').split('?')[0]!));
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => void server.close();
}
export const stopServer = () => close();

export const sleep = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
export type Save = { saveVersion: number; character: { level: number; gold: number } };
export const onServer = async (id: string) => ((await store.getAccount(id)) as { save: Save }).save.character;
let clock = Date.now() - 100_000;

export async function machine() {
  const disk = new MemoryStorage();
  const svc = new LocalGameService(disk, content, { allowDev: true, now: () => ++clock });
  await svc.init();
  const m = new Map<string, string>();
  const kv = { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
  const calls: { method: string; url: string; status: number }[] = [];
  let next: { ms: number; at: 'gửi' | 'về' } | null = null;
  let flying = 0;
  const f: typeof fetch = async (input, init) => {
    const held = next;
    next = null;
    flying++;
    try {
      // Lượt bị giữ không dùng hạn giờ 8 s của app: đồng hồ hạn tính từ lúc gọi.
      if (held?.at === 'gửi') await sleep(held.ms);
      const r = await fetch(input, held ? { ...init, signal: null } : init);
      if (held?.at === 'về') await sleep(held.ms);
      calls.push({ method: init?.method ?? 'GET', url: String(input), status: r.status });
      return r;
    } finally {
      flying--;
    }
  };
  const imports: number[] = [];
  let importFails = false;
  const real = serviceBridge(() => svc);
  const bridge: SaveBridge = {
    ...real,
    importSave: async (s, u) => {
      if (importFails) throw new Error('đầy bộ nhớ');
      imports.push(Date.now());
      return real.importSave(s, u);
    },
  };
  const kicked: string[] = [];
  const newer: number[] = [];
  const local = new LocalAccountStore(kv);
  const app = new SyncedAccountStore(local, new HttpAccountApi(base, f), bridge, kv, (c) => void kicked.push(c), () => void newer.push(1));
  const me = async (charId: string) => (await disk.listCharacters()).find((c) => c.id === charId)!;
  const grant = async (charId: string, g: { exp?: number; gold?: number }) => {
    await svc.openCharacter(charId);
    const r = await svc.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), ...g } as never);
    if (!r.ok) throw new Error('dev.grant hỏng');
  };
  const settle = async () => {
    for (let quiet = 0; quiet < 3; ) {
      await sleep(100);
      quiet = flying ? 0 : quiet + 1;
    }
  };
  return {
    disk, svc, kv, app, calls, imports, kicked, newer, me, grant, settle,
    hold: (ms: number, at: 'gửi' | 'về') => void (next = { ms, at }),
    breakImport: (on: boolean) => void (importFails = on),
  };
}
export type M = Awaited<ReturnType<typeof machine>>;

/** Máy A có bé cấp 1; máy B nhập ID, chơi lên cấp ≥ 9. A CHƯA biết mình bị lấy chỗ. */
export async function taken(name = 'Bơ') {
  const a = await machine();
  const charId = (await a.svc.createCharacter({ name, classId: 'guardian', gender: 'male' })).id;
  const id = (await a.app.ensure(charId, name))!;
  const b = await machine();
  if (!(await b.app.login(id)).ok) throw new Error('máy B không nhập được ID');
  for (let i = 0; i < 40 && (await b.me(charId)).level < 9; i++) await b.grant(charId, { exp: 500 });
  await b.grant(charId, { gold: 4321 });
  if ((await b.app.sync(charId)) !== 'pushed') throw new Error('máy B không đẩy được');
  const want = await onServer(id);
  a.calls.length = 0;
  return { a, b, charId, id, want };
}
