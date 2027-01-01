// K-260101-147 (AC-101-6-10, TC 6-10-17 / 6-10-8): phòng HAI bé, khách chỉ vắng lúc chủ bấm «Đi tiếp» → chủ chơi ngay, phòng và ghế khách vẫn còn.
// `core.mjs` thật + `LanSession` thật, đồng hồ giả.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content';
import { referenceHeroStats } from '../../src/domain/testing/heroes';
import { SeatSummary } from '../../src/net/protocol';
import { IN_GAME_RECONNECT_MS } from '../../src/party/context';
import { buildNextStart, nextState } from '../../src/party/nextRound';
import { baseOf } from '../../src/party/summary';
import { coreNet } from './coreBridge';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);
const pass = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);

const sum = SeatSummary.parse({ stats: referenceHeroStats(getContent(), 'guardian', 10), weapon: 'sword', shield: true, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });

/** Chủ + khách đang chơi ván 1; khách mất mạng; ván xong, chủ ở màn thắng (phòng về sảnh). */
async function wonWhileGuestOffline() {
  const net = coreNet();
  const h = net.make(0);
  const g = net.make(1);
  h.setAutoCount(false);
  h.setHero(h.hero, sum);
  g.setHero(g.hero, sum);
  h.create();
  await tick();
  g.join(h.room.code!);
  await tick();
  h.setPick('forest');
  g.setPick('forest');
  await tick();
  expect(h.start({ level: 'gen:forest:a', lv: 10, seed: 's', seats: [baseOf(sum), baseOf(sum)] })).toBe(true);
  await tick();
  g.conn.setGraceMs(IN_GAME_RECONNECT_MS); // như PartyContext khi vào ván
  g.line.down = true;
  net.drop(g);
  await tick();
  h.unlock();
  await tick();
  expect(h.backToLobby()).toBe(true);
  h.announceElig('forest', true);
  await tick();
  /** «Đi tiếp» / «Mê cung nữa» ở màn thắng. */
  const next = async (seed = 's2') => {
    const info = buildNextStart(h.room, 'gen:forest:b', 10, seed, h);
    const ok = !!info && h.start(info);
    await tick();
    return ok;
  };
  const back = async () => {
    g.line.down = false;
    g.kick();
    await pass(2);
  };
  return { net, h, g, next, back, rooms: net.core.rooms as Map<string, any>, code: h.room.code! };
}

describe('phòng hai bé, khách vắng lúc chủ bấm «Đi tiếp»', () => {
  it('nút là của đội, chủ vào ván ngay một mình, phòng và ghế khách còn', async () => {
    const { h, next, rooms, code } = await wonWhileGuestOffline();
    expect(nextState(h.room, 'forest', false)).toEqual({ kind: 'ready' });
    expect(await next()).toBe(true);
    expect(h.room).toMatchObject({ phase: 'started', party: [0] });
    expect(h.room.startInfo!.seats).toHaveLength(1);
    expect(rooms.get(code).members.size).toBe(2);
  });

  it.each([20, 149])('khách nối lại ở giây %i: thấy ↩, chủ đưa vào đúng phòng', async (s) => {
    const { h, g, next, back } = await wonWhileGuestOffline();
    expect(await next()).toBe(true);
    await pass(s);
    await back();
    expect(g.room).toMatchObject({ phase: 'lobby', waiting: true, code: h.room.code });
    expect(g.canReturn).toBe(true);
    g.returnToTeam();
    await tick();
    expect(h.room.members.find((m) => m.seat === 1)?.ready).toBe(true);
    expect(h.lastParty.has(1)).toBe(true);
    expect(h.addToParty(1, baseOf(sum))).toBe(true);
    await tick();
    expect(g.room).toMatchObject({ phase: 'started', party: [0, 1] });
  });

  it('thắng thêm một ván một mình rồi «Đi tiếp» nữa: khách vẫn là bé của đội, ↩ vẫn nhận', async () => {
    const { h, g, next, back } = await wonWhileGuestOffline();
    expect(await next()).toBe(true);
    h.unlock();
    await tick();
    expect(h.backToLobby()).toBe(true);
    h.announceElig('forest', true);
    await tick();
    expect(await next('s3')).toBe(true);
    await back();
    g.returnToTeam();
    await tick();
    expect(g.room.waiting).toBe(true);
    expect(h.lastParty.has(1)).toBe(true);
  });

  it('khách nối lại trước khi chủ bấm: vào cùng ván, đúng ghế', async () => {
    const { h, g, next, back } = await wonWhileGuestOffline();
    await back();
    expect(await next()).toBe(true);
    expect(h.room.party).toEqual([0, 1]);
    expect(g.room).toMatchObject({ phase: 'started', me: 1 });
  });

  it('151 giây (TC 6-10-8): ghế trả, nút về chơi một mình như cũ, khách không có ↩', async () => {
    const { h, g, back, rooms, code } = await wonWhileGuestOffline();
    await pass(151);
    expect(rooms.get(code).members.size).toBe(1);
    expect(nextState(h.room, 'forest', false)).toEqual({ kind: 'solo' });
    expect(h.start()).toBe(false);
    await back();
    expect(g.canReturn).toBe(false);
    expect(h.room.members).toHaveLength(1);
  });

  it('khách bấm rời phòng hẳn: giữ như cũ (chơi một mình)', async () => {
    const { h, g, back } = await wonWhileGuestOffline();
    await back();
    g.leave();
    await tick();
    expect(nextState(h.room, 'forest', false)).toEqual({ kind: 'solo' });
    expect(h.start()).toBe(false);
  });

  it('sảnh: 🚀 không đổi — một mình chủ nối thì chưa bấm được', async () => {
    const { h } = await wonWhileGuestOffline();
    expect(h.canStart).toBe(false);
  });
});
