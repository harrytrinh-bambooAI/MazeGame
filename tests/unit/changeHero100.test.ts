// K-260101-01: lỗi A2, A3, A4 của Ben (K-251231-984) — TC-100-6-16, 6-17, 6-18. Cờ vẫn tắt trong app; bài tự bật cổng lệnh.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { FakeNetwork } from '@/net/fake';
import type { AppMsg } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { App } from '@/app/App';

const LOCKED = [...HERO_GATE.locked];
const flush = async () => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};
beforeAll(() => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
  vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
});
afterAll(() => vi.unstubAllGlobals());
afterEach(() => {
  HERO_GATE.live = false;
  for (const c of LOCKED) HERO_GATE.locked.add(c);
});

async function setup() {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const a = await service.createCharacter({ name: 'Na', classId: 'guardian', gender: 'female' }, { starterKit: true });
  const b = await service.createCharacter({ name: 'Bi', classId: 'guardian', gender: 'male' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  await app.refreshCharacters();
  await app.enterVillage(a.id);
  HERO_GATE.live = true;
  const levels: string[] = [];
  app.bus.on('startLevel', (e) => levels.push(e.levelId));
  return { app, service, a: a.id, b: b.id, levels, cls: (id = a.id) => service.view(id)!.character.classId };
}

/** Phiên khách trong phòng của bạn, App giữ lại sau ván. */
async function keptRoom(app: App, name: string | undefined) {
  const net = new FakeNetwork();
  const mk = (n: string | undefined, cls: string) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls, g: 'f', ...(n === undefined ? {} : { n }), lv: 1 }, pingMs: 1000, graceMs: 20_000 });
  const host = mk('Chủ', 'mage');
  host.create();
  await flush();
  const guest = mk(name, 'guardian');
  guest.join(host.room.code!);
  await flush();
  (app as unknown as { lobbySess: LanSession }).lobbySess = guest;
  const sent: Extract<AppMsg, { k: 'hello' }>[] = [];
  const send = guest.sendApp.bind(guest);
  guest.sendApp = (d, to) => (d.k === 'hello' && sent.push(d), send(d, to));
  const seen = () => host.room.members.find((m) => m.seat === guest.room.me)!;
  return { guest, sent, seen, close: () => (host.leave(), guest.leave()) };
}

describe('A2 · TC-100-6-16 sảnh đang mở', () => {
  it('phòng đang đếm 3-2-1 sau khi sảnh đã nhận phiên: khoá, 0 lệnh', async () => {
    const t = await setup();
    const room = { phase: 'lobby', waiting: false, count: null as unknown };
    (t.app as unknown as { lobbySess: unknown }).lobbySess = { kind: 'internet', room, leave() {} };
    expect(t.app.takeLobbySession('internet')).not.toBeNull();
    expect(t.app.changeLock()).toBeNull(); // sảnh chưa bắt đầu thì đổi được (AC-100-7-3)
    room.count = { r: 'forest', at: 1, party: [0] };
    const dispatch = vi.spyOn(t.service, 'dispatch');
    expect(t.app.changeLock()).toBe('friends');
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    expect(dispatch).not.toHaveBeenCalled();
    expect(t.cls()).toBe('guardian');
  });

  it('cửa sổ đổi đồ đang mở ở sảnh: khoá đổi đồ', async () => {
    const t = await setup();
    (t.app as unknown as { tradeOpen: boolean }).tradeOpen = true;
    expect(t.app.changeLock()).toBe('trade');
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    expect(t.cls()).toBe('guardian');
  });
});

describe('A3 · TC-100-6-17 vào ván chung trong lúc lệnh đang ghi', () => {
  it.each(['party', 'waitSess'] as const)('%s: không đóng ván, không dựng lại Làng', async (key) => {
    const t = await setup();
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const real = t.service.dispatch.bind(t.service);
    let sent!: () => void;
    const writing = new Promise<void>((r) => (sent = r));
    vi.spyOn(t.service, 'dispatch').mockImplementation(async (cmd) => {
      if (cmd.type === 'character.change') {
        sent();
        await gate;
      }
      return real(cmd);
    });
    const done = t.app.changeHero({ classId: 'ranger' });
    await writing; // lệnh đổi đã gửi và đang ghi: lúc này bé mới vào ván chung
    const close = vi.fn();
    (t.app as unknown as Record<string, unknown>)[key] = key === 'party' ? { close, info: { party: [0] }, session: {}, returned: false } : { room: { phase: 'lobby' }, leave: close };
    t.app.store.set({ inVillage: true });
    release();
    expect(await done).toBe(true);
    expect(close).not.toHaveBeenCalled();
    expect((t.app as unknown as Record<string, unknown>)[key]).toBeTruthy();
    expect(t.levels).toEqual([]);
  });
});

describe('A4 · TC-100-6-18 phòng giữ lại, đổi sang bé khác rồi đổi nghề', () => {
  it.each([
    ['hiện tên', 'Na', 'Bi'],
    ['đang ẩn tên', undefined, undefined],
  ])('%s: tin hello mang tên bé đang chơi', async (_n, before, want) => {
    const t = await setup();
    const r = await keptRoom(t.app, before);
    await t.app.enterVillage(t.b);
    (t.app as unknown as { lobbySess: LanSession }).lobbySess = r.guest; // vào làng giữ phòng
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(true);
    await flush();
    expect(r.sent).toHaveLength(1);
    expect(r.sent[0]!.hero.cls).toBe('ranger');
    expect(r.sent[0]!.hero.n).toBe(want);
    expect(r.seen().hero!.n).toBe(want);
    r.close();
  });
});
