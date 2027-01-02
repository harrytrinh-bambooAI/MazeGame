// K-260101-122 (AC-101-6-10, PD-954): khách về Làng riêng mà còn giữ phòng thì đi cùng ván kế.
// V1a nghe phiên đang giữ · V1b nối lại lúc đếm 3-2-1 · V1c «↩ Về đội» khi ván đã chạy.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeNetwork, type FakeSocket } from '@/net/fake';
import { LanSession } from '@/net/session';
import { RSEAT_FLAG, type SeatSummary } from '@/net/protocol';
import { buildSummary, baseOf } from '@/party/summary';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { App } from '@/app/App';
import { returnMates } from '@/ui/partyInvite';
import { createPartyContext, type PartyContext } from '@/party/context';

beforeAll(() => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
  vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
});
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
const open: LanSession[] = [];
const apps: App[] = [];
afterEach(() => {
  for (const a of apps.splice(0)) a.endParty();
  for (const s of open.splice(0)) s.leave();
  vi.useRealTimers();
  HERO_GATE.live = false;
});
const tick = async (ms = 100) => {
  for (let i = 0; i < 5; i++) await vi.advanceTimersByTimeAsync(ms / 5);
};
const until = async (f: () => boolean) => {
  for (let i = 0; i < 100 && !f(); i++) await tick();
};

const sum = { stats: {}, weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 } as unknown as SeatSummary;
const LEVEL = 'gen:forest:pull1';
void createPartyContext; // nạp sẵn: App nạp động, đồng hồ giả không chờ được

async function makeApp() {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const char = await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  apps.push(app);
  await app.refreshCharacters();
  const levels: string[] = [];
  app.bus.on('startLevel', (e) => levels.push(e.levelId));
  await app.enterVillage(char.id);
  levels.length = 0;
  return { app, service, charId: char.id, levels, view: () => service.view(char.id)! };
}

function world(net = new FakeNetwork()) {
  const mk = (n: string, s: SeatSummary = sum) => {
    const x = new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, now: () => Date.now(), hero: { cls: 'guardian', g: 'f', n, lv: 1 }, summary: s, pingMs: 600_000 });
    open.push(x);
    return x;
  };
  return { net, mk };
}

async function room(n: number) {
  const w = world();
  const host = w.mk('Chủ');
  host.setAutoCount(false);
  host.setStarter((party) => ({ level: LEVEL, lv: 1, seed: 's', seats: party.map(() => baseOf(sum)) }));
  host.create();
  await tick();
  const guests: LanSession[] = [];
  for (let i = 1; i < n; i++) {
    const g = w.mk('Bé' + i);
    g.join(host.room.code!);
    await tick();
    guests.push(g);
  }
  host.setPick('forest');
  await tick();
  return { ...w, host, guests };
}
const sockOf = (s: LanSession) => (s.conn as unknown as { ws: FakeSocket }).ws;
const begin = async (host: LanSession, seed = 's') => {
  expect(host.start({ level: LEVEL, lv: 1, seed, seats: host.room.members.filter((m) => !m.away).map(() => baseOf(sum)) })).toBe(true);
  await tick();
};
/** Ván chung vừa xong đúng như App làm: `endParty(true)` cất phiên vào phòng giữ lại. */
const keep = (app: App, s: LanSession) => {
  app.party = { returned: true, session: s, close: () => {} } as unknown as PartyContext;
  app.endParty(true);
};

describe('V1a · tự đi cùng', () => {
  it.each(['playing', 'bag', 'base', 'station', 'paused', 'journeys'] as const)('khách ở Làng (màn %s), chủ bắt đầu → vào đúng ván, đúng một lần, không mất đồ, vàng, cấp', async (screen) => {
    const t = await makeApp();
    const r = await room(2);
    keep(t.app, r.guests[0]!);
    t.app.store.set({ screen });
    const before = structuredClone(t.view().character);
    const items = t.view().items.size;
    await begin(r.host);
    await until(() => !!t.app.party);
    await tick(500);
    expect(t.app.party?.session).toBe(r.guests[0]);
    expect(t.app.party?.mySeat).toBe(1);
    expect(t.levels).toEqual([LEVEL]);
    expect(t.app.store.get().screen).toBe('playing');
    expect(t.app.keptLobby).toBeNull();
    const after = t.view().character;
    expect([after.gold, after.level, after.exp, after.equipment, t.view().items.size]).toEqual([before.gold, before.level, before.exp, before.equipment, items]);
  });

  it('thoại, thẻ, góc phụ huynh đang mở thì đóng; không bấm «Nhận» thay bé', async () => {
    const t = await makeApp();
    const r = await room(2);
    keep(t.app, r.guests[0]!);
    const done = vi.fn();
    t.app.openDialogue({ title: 'Bác Lâm', lines: [{ who: 'Bác Lâm', text: 'x' }] }, done);
    t.app.store.set({ parentOpen: true, tutorial: 'loot' as never });
    await begin(r.host);
    await until(() => !!t.app.party);
    expect(t.app.party).toBeTruthy();
    const s = t.app.store.get();
    expect([s.dialogue, s.parentOpen, s.tutorial, s.bossPick]).toEqual([null, false, null, null]);
    expect(done).not.toHaveBeenCalled();
  });

  it('còn ở màn thắng thì đứng yên (màn thắng tự lo); bấm về Làng sau khi tin đã tới → vào ngay', async () => {
    const t = await makeApp();
    const r = await room(2);
    keep(t.app, r.guests[0]!);
    t.app.store.set({ screen: 'victory', levelId: LEVEL });
    await begin(r.host);
    await tick(500);
    expect(t.app.party).toBeNull();
    await t.app.enterVillage(t.charId);
    await until(() => !!t.app.party);
    expect(t.app.party?.session).toBe(r.guests[0]);
    expect(t.levels.at(-1)).toBe(LEVEL);
  });

  it.each([
    ['đã tự rời phòng', async (t: Awaited<ReturnType<typeof makeApp>>) => { t.app.keptLobby!.leave(); }],
    ['vào mê cung riêng', async (t: Awaited<ReturnType<typeof makeApp>>) => { await t.app.play(t.charId, 'forest_01'); }],
    ['về màn chọn người chơi', async (t: Awaited<ReturnType<typeof makeApp>>) => { await t.app.quitToTitle(); }],
  ])('%s → không kéo', async (_n, act) => {
    const t = await makeApp();
    const r = await room(3);
    keep(t.app, r.guests[0]!);
    await act(t);
    await tick();
    r.host.start({ level: LEVEL, lv: 1, seed: 's', seats: r.host.room.members.map(() => baseOf(sum)) });
    await tick(1000);
    expect(t.app.party).toBeNull();
    expect(t.levels).not.toContain(LEVEL);
  });

  it('đang đổi nghề thì chờ đổi xong rồi mới vào; không bị Làng dựng lại đè lên ván', async () => {
    HERO_GATE.live = true;
    const t = await makeApp();
    const r = await room(2);
    keep(t.app, r.guests[0]!);
    const changing = t.app.changeHero({ classId: 'ranger' });
    const ok = r.host.start({ level: LEVEL, lv: 1, seed: 's', seats: r.host.room.members.map(() => baseOf(sum)) });
    expect(ok).toBe(true);
    await changing;
    await until(() => !!t.app.party);
    await tick(500);
    expect(t.levels.at(-1)).toBe(LEVEL);
    expect(t.app.party).toBeTruthy();
    expect(r.host.room.members.find((m) => m.seat === 1)?.hero?.cls).toBe(t.view().character.classId);
  });

  it('gửi lại tóm tắt nhân vật trước khi vào: đồ vừa đổi ở Làng tới chủ phòng', async () => {
    const t = await makeApp();
    const r = await room(2);
    keep(t.app, r.guests[0]!);
    await begin(r.host);
    await until(() => !!t.app.party);
    await tick();
    expect(r.host.room.members.find((m) => m.seat === 1)?.sum?.stats).toEqual(buildSummary(content, t.view().character, t.view().items).stats);
  });
});

describe('V1b · nối lại giữa lúc đếm 3-2-1', () => {
  async function counting() {
    const r = await room(3);
    const [b, c] = r.guests as [LanSession, LanSession];
    r.net.down = true;
    sockOf(c).drop();
    await tick(300);
    r.host.setAutoCount(true);
    expect(r.host.go()).toBe(true);
    await tick(200);
    expect(r.host.room.count?.party).toEqual([0, 1]);
    return { ...r, b, c, at: r.host.room.count!.at };
  }
  it('bé đang giữ ghế nối lại → được thêm vào nhóm, giữ nguyên giờ `at`; chủ không chờ thêm', async () => {
    const r = await counting();
    r.net.down = false;
    r.c.kick();
    await until(() => (r.host.room.count?.party.length ?? 0) === 3);
    expect(r.host.room.count).toMatchObject({ party: [0, 1, 2], at: r.at });
    expect(r.c.room.count).toMatchObject({ party: [0, 1, 2], at: r.at });
    await vi.advanceTimersByTimeAsync(r.at - Date.now() + 100);
    await tick();
    expect(r.c.room.phase).toBe('started');
    expect(r.c.room.party).toEqual([0, 1, 2]);
    expect(r.b.room.party).toEqual([0, 1, 2]);
  });
  it('bé MỚI vào phòng lần đầu giữa lúc đếm: theo luật cũ (không thêm)', async () => {
    const r = await room(2);
    r.host.setAutoCount(true);
    r.host.go();
    await tick(200);
    const late = r.mk('Mới');
    late.join(r.host.room.code!);
    await tick(500);
    expect(r.host.room.count?.party).toEqual([0, 1]);
  });
});

describe('V1c · «↩ Về đội» khi ván đã chạy', () => {
  async function missed() {
    const t = await makeApp();
    const r = await room(3);
    const [b, c] = r.guests as [LanSession, LanSession];
    await begin(r.host, 'g1');
    r.host.backToLobby();
    r.host.unlock();
    b.backToLobby();
    c.backToLobby();
    await tick();
    keep(t.app, c);
    r.net.down = true;
    sockOf(c).drop();
    await tick(300);
    await begin(r.host, 'g2');
    expect(r.host.room.party).toEqual([0, 1]);
    r.net.down = false;
    c.kick();
    await until(() => c.room.waiting);
    await tick(500);
    return { t, ...r, b, c };
  }
  it('bé vắng lúc bấm: không tự kéo; có ↩; chủ nhận ra bé của ván liền trước', async () => {
    const r = await missed();
    expect(r.t.app.party).toBeNull();
    expect(r.c.canReturn).toBe(true);
    expect(r.host.lastParty.has(2)).toBe(true);
    r.c.returnToTeam();
    await tick();
    expect(r.host.room.members.find((m) => m.seat === 2)?.ready).toBe(true);
    // chủ phòng thêm bé như khi bé bấm ✔ lời mời → V1a đưa bé vào
    expect(r.host.addToParty(2, baseOf(sum))).toBe(true);
    await until(() => !!r.t.app.party);
    expect(r.t.app.party?.mySeat).toBe(2);
    expect(r.t.levels.at(-1)).toBe(LEVEL);
    expect(r.c.canReturn).toBe(false);
  });
  it('chủ phòng: bé bấm ↩ được đưa vào một lần; bé không ở ván liền trước hoặc chưa bấm thì không', async () => {
    const r = await missed();
    const addMember = vi.fn(() => true);
    const party = { session: r.host, host: { addMember }, info: { party: [...r.host.room.party], profiles: [] } } as unknown as PartyContext;
    const app = { party, toast: vi.fn() } as unknown as App;
    returnMates(app, party);
    expect(addMember).not.toHaveBeenCalled();
    r.c.returnToTeam();
    await tick();
    returnMates(app, party);
    returnMates(app, party);
    await tick(1000);
    expect(addMember).toHaveBeenCalledTimes(1);
    expect(addMember.mock.calls[0]![0 as never]).toBe(2);
    r.host.lastParty.has(2) && (r.host as unknown as { lastGroup: Set<number> }).lastGroup.delete(2);
    const other = { ...party, session: r.host } as PartyContext;
    returnMates(app, other);
    await tick(500);
    expect(addMember).toHaveBeenCalledTimes(1);
  });
  it('chủ phòng bản cũ (không có cờ `rseat`) → ẩn ↩', async () => {
    const r = await missed();
    const h = r.c.room.members.find((m) => m.seat === r.c.room.host)!;
    expect(h.f).toContain(RSEAT_FLAG);
    h.f = h.f!.filter((x) => x !== RSEAT_FLAG);
    expect(r.c.canReturn).toBe(false);
  });
  it('bé mới vào giữa ván (chưa chơi ván nào) → không có ↩, chủ không coi là bé ván trước', async () => {
    const r = await missed();
    const late = r.mk('Mới');
    r.c.leave();
    await tick();
    late.join(r.host.room.code!);
    await tick(500);
    expect(late.canReturn).toBe(false);
    expect(r.host.lastParty.has(late.room.me)).toBe(false);
  });
});
