// K-260101-14: chủ phòng tải lại trang giữa ván chung — bạn chơi tiếp, chủ cũ «Về đội» vào đúng ván (relay giả, đồng hồ giả).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { HOST_HANDOVER_MS, LanSession } from '@/net/session';
import { parseAsciiLevel } from '@/sim/level';
import { World } from '@/sim/world';
import { PartyContext, createPartyContext } from './context';
import { watchPageLifecycle } from './lifecycle';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const ARENA = ['#'.repeat(40), ...Array.from({ length: 14 }, (_, i) => (i === 6 ? '#.....P' + '.'.repeat(26) + '#' : '#' + '.'.repeat(38) + '#')), '#'.repeat(40)];
const sum = SeatSummary.parse({ stats: referenceHeroStats(content, 'mage', 10), weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const store = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const idle = { mx: 0, my: 0, attack: false, interact: false };
const advance = (ms: number) => vi.advanceTimersByTimeAsync(ms);

let net: FakeNetwork;
beforeEach(() => {
  vi.useFakeTimers();
  net = new FakeNetwork();
});
afterEach(() => {
  vi.useRealTimers();
});

/** Một "trang" của một bé: phiên + vòng đời + (khi đã vào ván) ngữ cảnh + World. Lưu trữ sống qua lần tải lại. */
function page(storage: ReturnType<typeof store>, name: string) {
  const s = new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'mage', g: 'm', n: name, lv: 10 }, summary: sum, storage, now: () => Date.now(), pingMs: 1000 });
  const doc = new EventTarget();
  const win = new EventTarget();
  const st = { hidden: false };
  const off = watchPageLifecycle(s, doc as never, win as never, () => st.hidden);
  const hide = () => {
    st.hidden = true;
    doc.dispatchEvent(new Event('visibilitychange'));
  };
  const pagehide = (persisted: boolean) => win.dispatchEvent(Object.assign(new Event('pagehide'), { persisted }));
  /** Trang đóng hẳn (tải lại / đóng tab), đúng thứ tự của Chrome: pagehide rồi visibilitychange, socket đứt không `bye`. */
  const unload = async () => {
    pagehide(false);
    hide();
    await advance(0);
    const ws = (s.conn as unknown as { ws: { drop(): void; onclose: unknown } | null }).ws; // null = đang chờ nối lại
    if (ws) {
      ws.onclose = null;
      ws.drop();
    }
    off();
    (s.conn as unknown as { ws: null }).ws = null;
    s.conn.stop(); // trang chết: không còn hẹn giờ nào
  };
  return { s, st, doc, hide, pagehide, unload };
}

function world(ctx: PartyContext) {
  const level = parseAsciiLevel('t', 'forest', 10, ARENA);
  const seats = ctx.info.start.seats;
  const w = new World(level, content, { seed: ctx.info.start.seed, party: ctx.isHost ? ctx.sums.map((x) => seatFromSummary(x!)) : seats.map(seatFromBase) });
  if (ctx.host) ctx.host.attach(w);
  else ctx.client!.attach(w);
  return w;
}

async function playing(level = 'gen:forest:mid1', n = 2) {
  const stores = Array.from({ length: n }, store);
  const pages = stores.map((st, i) => page(st, ['Bơ', 'Sữa', 'Kem'][i]!));
  pages[0]!.s.create();
  await advance(10);
  for (const p of pages.slice(1)) {
    p.s.join(pages[0]!.s.room.code!);
    await advance(10);
  }
  expect(pages[0]!.s.start({ level, lv: 10, seed: 'reload-seed', seats: pages.map(() => baseOf(sum)) })).toBe(true);
  await advance(10);
  const ctx = pages.map((p) => createPartyContext(p.s)!);
  const worlds = ctx.map(world);
  await advance(10);
  return { stores, pages, ctx, worlds };
}

/** Khách đã lên làm chủ thì bước sim vài nhịp: ván chạy tiếp (không đứng hình). */
async function stepsOn(ctx: PartyContext) {
  expect(ctx.isHost).toBe(true);
  expect(ctx.host!.paused).toBe(false);
  const w = ctx.host!.attached!;
  const t = w.tick;
  w.step(ctx.host!.inputs(idle));
  ctx.host!.afterStep();
  expect(w.tick).toBe(t + 1);
}

async function comeBack(storage: ReturnType<typeof store>) {
  const p = page(storage, 'Bơ');
  expect(p.s.rejoinSaved()).toBe(true);
  await advance(10);
  return p;
}

/** Chủ cũ đã vào đúng ván, đúng chỗ, làm khách: cùng màn + hạt giống (nên khoá thưởng y cũ), nhận được ảnh. */
async function expectBackAsGuest(p: ReturnType<typeof page>, level: string, host: PartyContext) {
  expect(p.s.room.phase).toBe('started');
  expect(p.s.room.me).toBe(0);
  expect(p.s.room.host).toBe(1);
  const ctx = createPartyContext(p.s)!;
  expect(ctx).not.toBeNull();
  expect(ctx.isHost).toBe(false);
  expect(ctx.mySeat).toBe(0);
  expect(ctx.info.start).toMatchObject({ level, seed: 'reload-seed' });
  world(ctx);
  await advance(10);
  await stepsOn(host);
  await advance(10);
  expect(ctx.client!.state()).toBe('ok');
}

describe('chủ phòng tải lại giữa ván', () => {
  for (const [ten, level] of [
    ['trong mê cung', 'gen:forest:mid1'],
    ['làng chung', 'village'],
    ['trận trùm', 'boss:forest'],
  ] as const) {
    it(`${ten}: «Về đội» ngay (trong hạn 15 s) — bạn làm chủ, chủ cũ vào lại làm khách`, async () => {
      const r = await playing(level);
      await r.pages[0]!.unload();
      await advance(3000);
      const back = await comeBack(r.stores[0]!);
      await advance(HOST_HANDOVER_MS + 100);
      await expectBackAsGuest(back, level, r.ctx[1]!);
    });
  }

  it('chưa bấm «Về đội»: sau 15 s bạn làm chủ và chơi tiếp; bấm sau đó vẫn vào đúng ván', async () => {
    const r = await playing();
    await r.pages[0]!.unload();
    await advance(15_100);
    await stepsOn(r.ctx[1]!);
    await advance(30_000);
    const back = await comeBack(r.stores[0]!);
    await expectBackAsGuest(back, 'gen:forest:mid1', r.ctx[1]!);
  });

  it('tải lại hai lần liền (lần hai trong lúc đang chờ chuyển chủ)', async () => {
    const r = await playing();
    await r.pages[0]!.unload();
    await advance(2000);
    const mid = await comeBack(r.stores[0]!);
    await advance(3000);
    await mid.unload();
    await advance(2000);
    const back = await comeBack(r.stores[0]!);
    await advance(HOST_HANDOVER_MS + 100);
    await expectBackAsGuest(back, 'gen:forest:mid1', r.ctx[1]!);
  });

  it('đóng hẳn tab: bạn chơi tiếp sau 15 s, hết ân hạn thì chỗ chủ cũ được bỏ', async () => {
    const r = await playing('gen:forest:mid1', 3);
    await r.pages[0]!.unload();
    await advance(15_100);
    await stepsOn(r.ctx[1]!);
    await advance(150_000);
    expect(r.pages[1]!.s.room.phase).toBe('started');
    expect(r.pages[1]!.s.room.members.map((m) => m.seat)).toEqual([1, 2]);
  });

  it('iPhone ẩn app (không đóng, kể cả `pagehide` vào bfcache): vẫn là tạm nghỉ, không đổi chủ', async () => {
    const r = await playing();
    r.pages[0]!.hide();
    r.pages[0]!.pagehide(true);
    await advance(10);
    net.down = true; // iOS đóng băng: socket bị cắt, chưa nối lại được
    (r.pages[0]!.s.conn as unknown as { ws: { drop(): void } }).ws.drop();
    await advance(60_000);
    expect(r.pages[1]!.s.room.host).toBe(0);
    expect(r.ctx[1]!.isHost).toBe(false);
    expect([...net.rooms.values()][0]!.members.get(0)!.paused).toBe(true);
  });

  it('vừa xong ván / ở sảnh: tải lại rồi «Về đội» về sảnh làm chủ như cũ, không bị cho rớt', async () => {
    const r = await playing();
    r.pages[0]!.s.backToLobby();
    r.pages[0]!.s.unlock();
    r.pages[1]!.s.backToLobby();
    await advance(10);
    await r.pages[0]!.unload();
    await advance(20_000);
    const back = await comeBack(r.stores[0]!);
    await advance(HOST_HANDOVER_MS + 100);
    expect(back.s.room).toMatchObject({ phase: 'lobby', me: 0, host: 0 });
    expect(back.s.connState).toBe('open');
  });

  it('bạn đã rời hết: chủ về sảnh, không kẹt', async () => {
    const r = await playing();
    await r.pages[0]!.unload();
    await advance(1000);
    r.pages[1]!.s.leave();
    await advance(10);
    // Không còn ai nối lúc bạn rời: chủ cũ đang mất sóng nên phòng còn một mình chủ.
    const back = await comeBack(r.stores[0]!);
    expect(back.s.room.phase).not.toBe('started');
  });
});
