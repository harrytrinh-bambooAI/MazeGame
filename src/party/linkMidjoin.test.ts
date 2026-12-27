// Bạn vào giữa ván (K-251227-222, PARTY-VILLAGE-MIDJOIN T7–T9): 2 người bắt đầu, máy 3 vào sau trên relay giả.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { initialRoom, reduceRoom } from '@/net/room';
import { LanSession } from '@/net/session';
import { SeatSummary } from '@/net/protocol';
import { parseAsciiLevel } from '@/sim/level';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { ClientLink, HostLink, partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';
import { tradePortFromSession } from './trade';

const content = getContent();
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const CLASSES = ['guardian', 'ranger', 'mage'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LV = 10;
const ARENA = ['#'.repeat(40), ...Array.from({ length: 14 }, (_, i) => (i === 6 ? '#.....P' + '.'.repeat(26) + '#' : '#' + '.'.repeat(38) + '#')), '#'.repeat(40)];
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const level = () => parseAsciiLevel('t', 'forest', LV, ARENA);

function summaryOf(cls: (typeof CLASSES)[number]): SeatSummary {
  const sk = skillsFor(content, cls, LV);
  const gear = referenceHeroGear(content, cls, LV);
  return SeatSummary.parse({
    stats: referenceHeroStats(content, cls, LV),
    weapon: WEAPON[cls],
    shield: cls === 'guardian',
    pet: null,
    skills: Object.fromEntries(Object.entries(sk).map(([k, s]) => [k, { id: s.id, classId: s.classId, name: s.name, key: s.key, unlock: s.unlock, manaCost: s.manaCost, cooldownMs: s.cooldownMs, castMs: s.castMs, behavior: s.behavior, params: s.params, desc: s.desc }])),
    gear: { rangedDamage: gear.rangedDamage, skillCost: gear.skillCost, cdr: gear.cdr, manaRegen: gear.manaRegen, specials: gear.specials },
    potionPct: 0.35,
  });
}

async function setup() {
  const net = new FakeNetwork();
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.map(summaryOf);
  const sessions = CLASSES.map((_, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary: sums[i], pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  sessions[1]!.join(sessions[0]!.room.code!);
  await flush();
  sessions[1]!.setReady(true);
  await flush();
  const start = { level: 'gen:forest:mid1', lv: LV, seed: 'mid-seed', seats: [sums[0]!, sums[1]!].map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const infos = [0, 1].map((i) => partyInfoFromSession(sessions[i]!)!);
  const hostSums = [sums[0], sums[1]];
  const hostWorld = new World(level(), content, { seed: start.seed, party: hostSums.map((s) => seatFromSummary(s!)) });
  const host = new HostLink(sessions[0]!, infos[0]!, hostSums, clock);
  host.attach(hostWorld);
  const mirror1 = new World(level(), content, { seed: start.seed, party: start.seats.map(seatFromBase) });
  const c1 = new ClientLink(sessions[1]!, infos[1]!, clock);
  c1.attach(mirror1);
  await flush();
  const tick = async () => {
    now.t += 1000 / 60;
    hostWorld.step(host.inputs(idle));
    hostWorld.drainEvents();
    host.afterStep();
    if (hostWorld.tick % 3 === 0) await flush();
    c1.frame(1000 / 60);
    c1.push(idle, false);
    for (const c of extra) {
      c.frame(1000 / 60);
      c.push(idle, false);
    }
  };
  const extra: ClientLink[] = [];
  return { net, sessions, sums, host, hostWorld, mirror1, c1, clock, start, tick, extra };
}

describe('vào giữa ván (v5) trên relay giả', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('T7: máy 3 vào phòng đang chơi → host addMember → cả 3 máy thấy đủ 3 chỗ; người đang chơi không bị đổi trạng thái', async () => {
    const r = await setup();
    for (let i = 0; i < 40; i++) await r.tick();
    expect(r.hostWorld.heroes).toHaveLength(2);
    r.sessions[2]!.join(r.sessions[0]!.room.code!);
    await flush();
    expect(r.sessions[2]!.room.waiting).toBe(true); // ⏳ như hiện nay
    const sum = r.sessions[0]!.room.members.find((m) => m.seat === 2)!.sum!;
    expect(sum).toBeTruthy();
    const before = r.hostWorld.heroes.slice(0, 2).map((h) => ({ hp: h.hp, maxHp: h.maxHp, removed: h.removed }));
    expect(r.host.addMember(2, seatFromSummary(sum), baseOf(sum), sum)).toBe(true);
    await flush();
    expect(r.host.addMember(2, seatFromSummary(sum), baseOf(sum), sum)).toBe(false); // đã trong nhóm
    expect(r.hostWorld.heroes).toHaveLength(3);
    expect(r.hostWorld.partyN).toBe(3);
    expect(r.hostWorld.heroes.slice(0, 2).map((h) => ({ hp: h.hp, maxHp: h.maxHp, removed: h.removed }))).toEqual(before);
    // bạn 3 dựng World từ `start` đủ 3 chỗ rồi vào link
    const info3 = partyInfoFromSession(r.sessions[2]!)!;
    expect(info3).toBeTruthy();
    expect(info3.party).toEqual([0, 1, 2]);
    expect(info3.mySeat).toBe(2);
    expect(info3.start.seats).toHaveLength(3);
    const mirror3 = new World(level(), content, { seed: r.start.seed, party: info3.start.seats.map(seatFromBase) });
    const c3 = new ClientLink(r.sessions[2]!, info3, r.clock);
    c3.attach(mirror3);
    r.extra.push(c3);
    for (let i = 0; i < 120; i++) await r.tick();
    expect(c3.ready).toBe(true);
    expect(r.mirror1.heroes).toHaveLength(3); // bạn cũ nhận `seat`
    expect(r.mirror1.partyN).toBe(3);
    expect(mirror3.heroes).toHaveLength(3);
    for (const m of [r.mirror1, mirror3]) m.heroes.forEach((h, i) => expect(Math.hypot(h.pos.x - r.hostWorld.heroes[i]!.pos.x, h.pos.y - r.hostWorld.heroes[i]!.pos.y), `chỗ ${i}`).toBeLessThan(10));
    expect(r.sessions[0]!.room.party).toEqual([0, 1, 2]);
    expect(r.sessions[1]!.room.party).toEqual([0, 1, 2]);
    expect(r.host.state()).toBe('ok');
  });

  it('T8: máy v4 (không cờ f): tin seat bị bỏ qua không ném lỗi; giao dịch bị chặn khi phòng lẫn v4/v5 và v6', async () => {
    // client v4 giả lập: parse `seat` bằng reducer cũ không biết → room không đổi (default)
    const r = await setup();
    const sess = r.sessions[1]!;
    // phòng có máy không gửi `f` (v4): cổng giao dịch đóng
    let v = initialRoom();
    v = reduceRoom(v, { type: 'server', msg: { t: 'joined', v: 5, code: '1234', seat: 0, token: 't', host: 0, locked: false, max: 3, members: [{ seat: 0, away: false }, { seat: 1, away: false }, { seat: 2, away: false }] } });
    const hello = (seat: number, f?: string[]) => reduceRoom(v, { type: 'server', msg: { t: 'm', from: seat, d: { k: 'hello', hero: { cls: 'guardian', g: 'm', lv: 1 }, ...(f ? { f } : {}) } } });
    v = hello(1, ['mid']);
    v = reduceRoom(v, { type: 'server', msg: { t: 'm', from: 2, d: { k: 'hello', hero: { cls: 'ranger', g: 'm', lv: 1 } } } }); // máy 2 = v4, không f
    const view = { room: { ...v, phase: 'lobby' as const }, sendApp: () => true, onApp: () => () => {}, subscribe: () => () => {}, connState: 'open' as const };
    expect(tradePortFromSession(view as never).canTrade()).toBe(false); // lẫn v4 → chặn
    const v5 = reduceRoom(view.room, { type: 'server', msg: { t: 'm', from: 2, d: { k: 'hello', hero: { cls: 'ranger', g: 'm', lv: 1 }, f: ['mid'] } } });
    expect(tradePortFromSession({ ...view, room: { ...v5, phase: 'lobby' as const } } as never).canTrade()).toBe(false); // máy v5 (có `mid`, chưa có `soc`) → vẫn chặn đổi đồ
    const both = reduceRoom(v5, { type: 'server', msg: { t: 'm', from: 1, d: { k: 'hello', hero: { cls: 'guardian', g: 'm', lv: 1 }, f: ['mid', 'soc'] } } });
    const ok = reduceRoom(both, { type: 'server', msg: { t: 'm', from: 2, d: { k: 'hello', hero: { cls: 'ranger', g: 'm', lv: 1 }, f: ['mid', 'soc'] } } });
    expect(tradePortFromSession({ ...view, room: { ...ok, phase: 'lobby' as const } } as never).canTrade()).toBe(true); // cả phòng v6 (cờ soc) → cho phép
    // máy v4 nhận `seat`: reducer của phiên v5 không đổi nếu không đúng điều kiện (từ không phải host / sai chỗ)
    const started = { ...v, phase: 'started' as const, party: [0, 1] };
    const bad = reduceRoom(started, { type: 'server', msg: { t: 'm', from: 1, d: { k: 'seat', i: 2, ls: 2, base: baseOf(r.sums[2]!) } } });
    expect(bad).toBe(started);
    expect(sess.room.phase).toBe('started');
  });

  it('T9: bạn mới vào rồi host rớt → World phản chiếu của bạn cũ đã đủ 3 chỗ nên dựng lại host mới có đủ 3', async () => {
    const r = await setup();
    for (let i = 0; i < 40; i++) await r.tick();
    r.sessions[2]!.join(r.sessions[0]!.room.code!);
    await flush();
    const sum = r.sessions[0]!.room.members.find((m) => m.seat === 2)!.sum!;
    expect(r.host.addMember(2, seatFromSummary(sum), baseOf(sum), sum)).toBe(true);
    await flush();
    for (let i = 0; i < 90; i++) await r.tick();
    const t = r.c1.takeOver([seatFromSummary(r.sums[0]!), seatFromSummary(r.sums[1]!), seatFromSummary(sum)]);
    expect(t).not.toBeNull();
    expect(t!.world.heroes).toHaveLength(3);
    expect(t!.world.partyN).toBe(3);
  });
});
