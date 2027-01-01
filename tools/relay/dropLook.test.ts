// K-260101-199 L-5 / L-7 / L-8 / L-9: màu, số theo ghế phòng suốt ván (Jarvis 02/01); bé chờ không số; ↩ còn một chỗ. Phiên thật + lõi relay thật.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { lookSeat } from '@/game/view/seatLook';
import { SeatSummary } from '@/net/protocol';
import { lobbyNo } from '@/net/room';
import { partyWorldCap } from '../../src/party/link';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { returnMates } from '@/ui/partyInvite';
import { createPartyContext } from '../../src/party/context';
import { baseOf, seatFromBase, seatFromSummary } from '../../src/party/summary';
import { coreNet, memory } from './coreBridge';

vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window

const content = getContent();
const sum = () => SeatSummary.parse({ stats: referenceHeroStats(content, 'guardian', 20), weapon: 'sword', shield: true, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const adv = async (ms: number) => {
  for (let t = 0; t < ms; t += 50) await vi.advanceTimersByTimeAsync(50);
};
const MOT = 'gen:forest:mot';
const info = (n: number) => ({ level: MOT, lv: 20, seed: 's', seats: Array.from({ length: n }, () => baseOf(sum())) });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
});
afterEach(() => vi.useRealTimers());

async function room(n: number, cap: number) {
  const net = coreNet();
  const ss = Array.from({ length: n }, (_, i) => net.make(i, { cap, storage: memory() }));
  ss.forEach((s) => (s.summary = sum()));
  ss[0]!.create();
  await adv(200);
  for (const s of ss.slice(1)) {
    s.join(ss[0]!.room.code!);
    await adv(200);
  }
  return { net, ss };
}
function enter(s: ReturnType<ReturnType<typeof coreNet>['make']>, n: number) {
  const c = createPartyContext(s)!;
  const seats = info(n).seats.map(seatFromBase);
  const w = new World(resolveLevel(content, MOT, 20, undefined, n).level, content, { seed: 's', partyCap: partyWorldCap(s.room), party: c.isHost ? seats.map(() => seatFromSummary(sum())) : seats });
  if (c.host) c.host.attach(w);
  else c.client!.attach(w);
  return c;
}
const colors = (look: readonly number[], n: number) => Array.from({ length: n }, (_, i) => lookSeat(look, i));

describe('L-5 / L-7: màu và số theo ghế phòng suốt ván', () => {
  it('ván bắt đầu khi ghế 1 vắng: Thẻ Đội cùng màu, số với trong ván', async () => {
    const { ss } = await room(3, 3);
    const [A, B, C] = [ss[0]!, ss[1]!, ss[2]!];
    B.leave();
    await adv(200);
    expect(A.start(info(2))).toBe(true);
    await adv(300);
    const a = enter(A, 2);
    enter(C, 2);
    await adv(300);
    expect(colors(a.lookParty, 2)).toEqual([0, 2]);
    expect(a.teamCard().heroes.map((h) => h.no)).toEqual([0, 2]);
  });

  it('đội 3 thành 4 rồi một bé rời: không ai đổi màu, số; mọi máy giống nhau', async () => {
    const { net, ss } = await room(4, 6);
    const [A, B, C, D] = [ss[0]!, ss[1]!, ss[2]!, ss[3]!];
    D.leave();
    await adv(200);
    B.leave();
    await adv(200);
    const e = net.make(1, { cap: 6, storage: memory() }); // relay cấp lại ghế 1
    e.summary = sum();
    e.join(A.room.code!);
    await adv(200);
    expect(A.start(info(3))).toBe(true);
    await adv(300);
    const a = enter(A, 3);
    const c = enter(C, 3);
    enter(e, 3);
    await adv(300);
    const before = colors(a.lookParty, 3);
    expect(before).toEqual([0, 1, 2]);
    const f = net.make(3, { cap: 6, storage: memory() });
    f.summary = sum();
    f.join(A.room.code!);
    await adv(300);
    expect(a.host!.addMember(f.room.me, seatFromSummary(sum()), baseOf(sum()), sum())).toBe(true);
    await adv(300);
    expect(colors(a.lookParty, 4)).toEqual([0, 1, 2, 3]);
    expect(colors(c.lookParty, 4)).toEqual([0, 1, 2, 3]);
    e.leave();
    await adv(300);
    expect(colors(a.lookParty, 4)).toEqual([0, 1, 2, 3]);
    expect(colors(c.lookParty, 4)).toEqual([0, 1, 2, 3]);
    expect(a.teamCard().heroes.map((h) => h.no)).toEqual([0, 1, 2, 3]);
  });

  it('ghế phòng không liền (0, 2, 3, 4): số giữ theo ghế, không theo chỗ sim', async () => {
    const { ss } = await room(5, 6);
    const [A, B] = [ss[0]!, ss[1]!];
    B.leave();
    await adv(200);
    expect(A.start(info(4))).toBe(true);
    await adv(300);
    const a = enter(A, 4);
    expect(colors(a.lookParty, 4)).toEqual([0, 2, 3, 4]);
  });

  it('phòng có máy bản cũ: giữ cách tô hiện nay (theo chỗ sim)', async () => {
    const { ss } = await room(3, 3);
    const [A, B] = [ss[0]!, ss[1]!];
    B.leave();
    await adv(200);
    expect(A.start(info(2))).toBe(true);
    await adv(300);
    const a = enter(A, 2);
    A.room.members.find((m) => m.seat === 2)!.f = ['mid'];
    expect(colors(a.lookParty, 2)).toEqual([0, 1]);
  });
});

describe('L-8: sảnh đội đông', () => {
  it('bé đang chờ ⏳ không có số; bé trong ván mang số ghế', async () => {
    const { net, ss } = await room(4, 6);
    const A = ss[0]!;
    expect(A.start(info(4))).toBe(true);
    await adv(300);
    const late = net.make(4, { cap: 6, storage: memory() });
    late.summary = sum();
    late.join(A.room.code!);
    await adv(300);
    expect(late.room.waiting).toBe(true);
    expect(lobbyNo(late.room, late.leftSeats, late.room.me, 4)).toBeNull();
    expect(lobbyNo(late.room, late.leftSeats, 2, 2)).toBe(2);
  });
});

describe('L-9: hai bé cùng ↩ khi còn một chỗ', () => {
  it('bé trượt được đưa vào khi có chỗ trống lại', async () => {
    const tried: number[] = [];
    const mate = (seat: number) => ({ seat, away: false, ready: seat > 0, hero: { cls: 'guardian', g: 'm', lv: 5 }, sum: sum(), f: ['mid', 'soc', 'rseat'] });
    const view = { phase: 'started', me: 0, host: 0, max: 3, playRegion: 'forest', party: [0, 3], members: [mate(0), mate(1), mate(2), { ...mate(3), ready: false }] };
    const addMember = (seat: number) => {
      tried.push(seat);
      if (view.party.length >= 3) return false;
      view.party.push(seat);
      return true;
    };
    const party = { host: { addMember }, info: { party: view.party, profiles: [] }, session: { room: view, leftSeats: new Set<number>(), lastParty: new Set([1, 2]), cls2: false, cls3: false, cls4: false, onApp: () => () => {}, subscribe: () => () => {} } };
    const app = { party, toast: () => {} } as unknown as App;
    const run = async () => {
      returnMates(app, party as never);
      for (let i = 0; i < 4; i++) {
        await vi.dynamicImportSettled();
        await adv(50);
      }
    };
    await run();
    expect(tried).toEqual([1, 2]);
    await run(); // còn đầy: không thử lại
    expect(tried).toEqual([1, 2]);
    view.party.splice(2, 1); // một chỗ trống lại
    await run();
    expect(tried).toEqual([1, 2, 2]);
    expect(view.party).toEqual([0, 3, 2]);
  });
});
