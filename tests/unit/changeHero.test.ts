// K-251231-978 DN-6: `App.changeHero` + `changeLock` (TECH-100 4, PD-787) + hồ sơ phòng + đẩy lên máy chủ.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ClassId } from '@/content';
import { CLASS_OPEN, HERO_GATE } from '@/domain/commands/heroCommands';
import { kidOf } from '@/domain/character/look';
import { FakeNetwork } from '@/net/fake';
import type { AppMsg } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { buildSummary } from '@/party/summary';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalAccountStore } from '@/app/accountId';
import { serviceBridge, SyncedAccountStore, type AccountApi } from '@/app/accountServer';
import { App } from '@/app/App';
import { changeLock, type ChangeLockState } from '@/app/changeLock';

const kv = () => {
  const m = new Map<string, string>();
  return { get: (k: string) => m.get(k) ?? null, set: (k: string, v: string) => void m.set(k, v) };
};
const flush = async () => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};
const LOCKED = [...HERO_GATE.locked];
beforeAll(() => {
  const m = kv();
  vi.stubGlobal('localStorage', { getItem: m.get, setItem: m.set, removeItem: () => {} });
  vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
});
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => vi.useRealTimers());
afterEach(() => {
  HERO_GATE.live = false;
  for (const c of LOCKED) HERO_GATE.locked.add(c);
});

/** Máy chủ tài khoản giả trong bộ nhớ: một bản lưu cho mỗi ID. */
function server() {
  const rows = new Map<string, { save: object | null; updatedAt: number; token: string }>();
  const puts: string[] = [];
  let seq = 0;
  const api: AccountApi = {
    create: async (name, save, updatedAt) => {
      const id = 'ABCD1';
      rows.set(id, { save: save ?? null, updatedAt: updatedAt ?? 1, token: 't0' });
      return { id, name, updatedAt: updatedAt ?? 1, token: 't0' };
    },
    get: async (id, o) => {
      const r = rows.get(id)!;
      if (o?.login) r.token = `t${++seq}`;
      return { id, name: 'Bé', save: r.save, updatedAt: r.updatedAt, token: r.token };
    },
    put: async (id, save, updatedAt) => {
      puts.push(id);
      rows.set(id, { ...rows.get(id)!, save, updatedAt });
      return { saved: true, updatedAt };
    },
  };
  return { api, puts, rows };
}

async function setup(classId: ClassId = 'guardian') {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const char = await service.createCharacter({ name: 'Bé', classId, gender: 'female' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  await app.refreshCharacters();
  const levels: string[] = [];
  app.bus.on('startLevel', (e) => levels.push(e.levelId));
  await app.enterVillage(char.id);
  levels.length = 0;
  const me = () => service.view(char.id)!.character;
  return { app, service, charId: char.id, levels, me };
}

/** Bạn làm chủ phòng, bé này là khách; phiên của bé được App giữ lại sau ván (`keptLobby`). */
async function keptRoom(app: App, cls: ClassId, sum: ReturnType<typeof buildSummary>) {
  const net = new FakeNetwork();
  const mk = (n: string, c: string, s?: ReturnType<typeof buildSummary>) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: c, g: 'f', n, lv: 1 }, ...(s ? { summary: s } : {}), pingMs: 1000, graceMs: 20_000 });
  const host = mk('Chủ', 'mage');
  host.create();
  await flush();
  const guest = mk('Bé', cls, sum);
  guest.join(host.room.code!);
  await flush();
  (app as unknown as { lobbySess: LanSession }).lobbySess = guest;
  const sent: Extract<AppMsg, { k: 'hello' }>[] = [];
  const send = guest.sendApp.bind(guest);
  guest.sendApp = (d, to) => (d.k === 'hello' && sent.push(d), send(d, to));
  const seen = () => host.room.members.find((m) => m.seat === guest.room.me)!;
  return { host, guest, sent, seen, close: () => (host.leave(), guest.leave()) };
}

describe('changeLock (PD-787)', () => {
  const open: ChangeLockState = { inParty: false, waiting: false, activeRun: false, holding: false };
  const room = { phase: 'lobby' as const, waiting: false, count: null };
  it.each<[string, Partial<ChangeLockState>, string | null]>([
    ['một mình ở Làng', {}, null],
    ['sảnh chưa bắt đầu (AC 7-3)', { room }, null],
    ['trong tổ / làng chung', { inParty: true }, 'friends'],
    ['đang chờ ⏳', { waiting: true }, 'friends'],
    ['phòng giữ lại đã vào ván', { room: { ...room, phase: 'started' } }, 'friends'],
    ['phòng giữ lại đang chờ lượt', { room: { ...room, waiting: true } }, 'friends'],
    ['đếm 3-2-1', { room: { ...room, count: { r: 'forest', at: 1, party: [0] } } }, 'friends'],
    ['còn mê cung dở', { activeRun: true }, 'maze'],
    ['đổi đồ dở', { holding: true }, 'trade'],
    ['vừa tổ vừa mê cung dở', { inParty: true, activeRun: true }, 'friends'],
  ])('%s → %s', (_n, patch, want) => {
    expect(changeLock({ ...open, ...patch })).toBe(want);
  });
});

describe('App.changeHero', () => {
  it('cờ tắt: không gửi lệnh, không đụng phòng, bản lưu y nguyên, không dựng lại cảnh', async () => {
    const t = await setup();
    expect(HERO_GATE.live).toBe(true); // 1.0.0 bật mặc định (HERO_PICK_LIVE)
    HERO_GATE.live = false;
    const r = await keptRoom(t.app, 'guardian', buildSummary(content, t.me(), t.service.view(t.charId)!.items));
    const dispatch = vi.spyOn(t.service, 'dispatch');
    const before = structuredClone(t.me());
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    expect(await t.app.cmd('character.change', { classId: 'ranger', levelId: 'village' })).toBeNull();
    await flush();
    expect(dispatch.mock.calls.filter((c) => c[0].type === 'character.change')).toHaveLength(1); // chỉ lần gọi thẳng, bị lệnh từ chối
    expect(t.me()).toEqual(before);
    expect(r.sent).toEqual([]);
    expect(t.levels).toEqual([]);
    r.close();
  });

  it('App đặt cờ nghề của lệnh theo cls2/3/4 (tắt hết → 3 nghề mới bị khoá)', async () => {
    Object.assign(CLASS_OPEN, { cls2: false, cls3: false, cls4: false });
    const t = await setup();
    Object.assign(CLASS_OPEN, { cls2: true, cls3: true, cls4: true });
    expect([...HERO_GATE.locked]).toEqual(['assassin', 'alchemist', 'beastmaster']);
    expect(await t.app.changeHero({ classId: 'assassin' })).toBe(false);
    expect(t.me().classId).toBe('guardian');
  });

  it('giữ phòng: tin hello ĐẦU TIÊN có nghề mới kèm tóm tắt của cùng nghề mới, giữ tên; dựng lại Làng; store cập nhật', async () => {
    const t = await setup();
    const r = await keptRoom(t.app, 'guardian', buildSummary(content, t.me(), t.service.view(t.charId)!.items));
    HERO_GATE.live = true;
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(true);
    await flush();
    const want = buildSummary(content, t.me(), t.service.view(t.charId)!.items);
    expect(want.weapon).toBe('bow');
    expect(r.sent).toHaveLength(1);
    expect(r.sent[0]!.hero).toMatchObject({ cls: 'ranger', g: 'f', n: 'Bé' });
    expect(r.sent[0]!.sum).toEqual(want);
    expect(r.seen().hero!.cls).toBe('ranger');
    expect(r.seen().sum).toEqual(want);
    expect(t.levels).toEqual(['village']);
    expect(t.app.store.get()).toMatchObject({ screen: 'playing', inVillage: true, levelId: 'village' });
    expect(t.app.store.get().characters[0]!.classId).toBe('ranger');
    expect(t.app.keptLobby).toBe(r.guest); // dựng lại Làng không bỏ phòng
    r.close();
  });

  it('đang trong tổ / làng chung: gọi thẳng đường app vẫn bị chặn, không gửi lệnh', async () => {
    const t = await setup();
    HERO_GATE.live = true;
    const dispatch = vi.spyOn(t.service, 'dispatch');
    t.app.party = { info: { party: [0, 1] } } as never;
    expect(t.app.changeLock()).toBe('friends');
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    expect(await t.app.changeHero({ gender: 'male' })).toBe(false);
    expect(dispatch).not.toHaveBeenCalled();
    expect(t.me()).toMatchObject({ classId: 'guardian', gender: 'female' });
  });

  it('đang chờ ⏳ và phòng đang đếm 3-2-1: bị chặn', async () => {
    const t = await setup();
    HERO_GATE.live = true;
    const x = t.app as unknown as { waitSess: unknown; lobbySess: unknown };
    x.waitSess = { room: { phase: 'lobby' } };
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    x.waitSess = null;
    x.lobbySess = { room: { phase: 'lobby', waiting: false, count: { at: 1, party: [0] } } };
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    expect(t.me().classId).toBe('guardian');
  });

  it('còn mê cung dở và đổi đồ dở: bị chặn', async () => {
    const t = await setup();
    HERO_GATE.live = true;
    await t.app.saveMaze('forest_01', 'run1', {});
    t.app.store.set({ levelId: 'village' });
    expect(t.app.changeLock()).toBe('maze');
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    await t.app.endMaze();
    (t.me() as { trades: unknown }).trades = { x: { state: 'prep', give: { itemIds: [t.me().equipment.weapon!] } } } as never;
    expect(t.app.changeLock()).toBe('trade');
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    expect(t.me().classId).toBe('guardian');
  });

  it('lỗi của lệnh (không ở Làng, nghề mới chưa chọn bé, ghi hỏng): nghề cũ còn nguyên, không đẩy, không dựng lại', async () => {
    const t = await setup();
    HERO_GATE.live = true;
    const s = server();
    const store = new SyncedAccountStore(new LocalAccountStore(kv()), s.api, serviceBridge(() => t.service), kv());
    const push = vi.spyOn(store, 'push');
    (t.app as unknown as { accounts: unknown }).accounts = store;
    t.app.store.set({ levelId: 'forest_01' });
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    t.app.store.set({ levelId: 'village' });
    vi.spyOn(t.service, 'dispatch').mockResolvedValueOnce({ ok: false, error: { code: 'SAVE_FAILED', message: 'Chưa lưu được.' } } as never);
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    expect(t.me().classId).toBe('guardian');
    expect(push).not.toHaveBeenCalled();
    expect(t.levels).toEqual([]);
  });

  it('đổi xong đẩy đúng một lần (bấm hai lần liền cũng một); máy khác đăng nhập ID thấy đúng nghề, bé, bộ đồ cũ (AC 8-5)', async () => {
    const t = await setup();
    HERO_GATE.live = true;
    const s = server();
    const store = new SyncedAccountStore(new LocalAccountStore(kv()), s.api, serviceBridge(() => t.service), kv());
    await store.ensure(t.charId, 'Bé');
    (t.app as unknown as { accounts: unknown }).accounts = store;
    const push = vi.spyOn(store, 'push');
    const oldGear = { ...t.me().equipment };
    await Promise.all([t.app.changeHero({ classId: 'ranger' }), t.app.changeHero({ classId: 'ranger' })]);
    await vi.waitFor(() => expect(s.puts).toHaveLength(1));
    expect(push).toHaveBeenCalledTimes(1);

    const other = new LocalGameService(new MemoryStorage(), content, { allowDev: false, now });
    await other.init();
    const b = new SyncedAccountStore(new LocalAccountStore(kv()), s.api, serviceBridge(() => other), kv());
    const login = await b.login('ABCD1');
    expect(login.ok).toBe(true);
    const got = (await other.openCharacter((login as { charId: string }).charId)).character;
    expect(got.classId).toBe('ranger');
    expect(kidOf(got)).toBe(kidOf(t.me()));
    expect(got.outfits).toEqual({ guardian: oldGear });
  });

  it('máy khác đã đăng nhập cùng ID (AC 8-4): đổi rồi đẩy nhận 409, máy chủ không bị ghi', async () => {
    const t = await setup();
    HERO_GATE.live = true;
    const s = server();
    const kicked: string[] = [];
    const store = new SyncedAccountStore(new LocalAccountStore(kv()), s.api, serviceBridge(() => t.service), kv(), (id) => kicked.push(id));
    await store.ensure(t.charId, 'Bé');
    (t.app as unknown as { accounts: unknown }).accounts = store;
    const { ApiError } = await import('@/app/accountServer');
    s.api.get = async () => {
      throw new ApiError(409, 'session_replaced');
    };
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(true);
    await vi.waitFor(() => expect(kicked).toEqual([t.charId]));
    expect(s.puts).toEqual([]);
  });
});
