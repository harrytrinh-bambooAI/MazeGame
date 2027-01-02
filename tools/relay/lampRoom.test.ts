// US-102 «Giữ Đèn» (thẻ Đ4) trong phòng: mã trò lấy theo màn đang chơi. `core.mjs` thật + `LanSession` thật.
// "Máy thiếu Đèn" = máy có cờ `gate` mà không có `lamp` (bản chưa mở Giữ Đèn).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content';
import { holdLevelId } from '../../src/domain/race';
import { referenceHeroStats } from '../../src/domain/testing/heroes';
import { SeatSummary } from '../../src/net/protocol';
import { canJoinMatch } from '../../src/net/room';
import { IN_GAME_RECONNECT_MS, PartyContext } from '../../src/party/context';
import { buildPartyWorld, partyInfoFromSession } from '../../src/party/link';
import { seatFromSummary } from '../../src/party/summary';
import { resolveLevel } from '../../src/sim/resolveLevel';
import { coreNet } from './coreBridge';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);
const pass = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);

const RULES = { story: { min: 2, max: 6 }, free: { min: 2, max: 6 }, gate: { min: 1, max: 3 }, lamp: { min: 1, max: 3 } };
const content = getContent();
const SUM = SeatSummary.parse({ stats: referenceHeroStats(content, 'guardian', 5), weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const base = { stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null };
const LAMP = holdLevelId('forest', 'v1', 'lamp');

type S = ReturnType<ReturnType<typeof coreNet>['make']>;
interface Opts {
  /** Chỗ (theo thứ tự vào) → cờ trò của máy đó; vắng = đủ cả hai trò. */
  modes?: Record<number, string[]>;
  cap?: number;
  mode?: 'gate' | 'lamp';
  region?: string;
}

/** `n` bé ở sảnh, đội trưởng đã chọn trò; mọi máy có hàm dựng ván như sảnh. */
async function lobby(n: number, o: Opts = {}) {
  const net = coreNet();
  const all: S[] = [];
  const add = async (i: number) => {
    const s = net.make(i, { summary: SUM, rules: RULES, modes: o.modes?.[i] ?? ['gate', 'lamp'], ...(o.cap ? { cap: o.cap } : {}) });
    let game = 0;
    s.setStarter((party) => ({ level: 'gen:forest:mid1', lv: 5, seed: `v${++game}`, seats: party.map(() => base) }));
    if (i === 0) s.create();
    else s.join(all[0]!.room.code!);
    await tick();
    all.push(s);
    return s;
  };
  for (let i = 0; i < n; i++) await add(i);
  const h = all[0]!;
  h.setPick(o.region ?? 'forest', undefined, undefined, undefined, o.mode ?? 'lamp');
  await tick();
  const rooms = net.core.rooms as Map<string, any>;
  const code = h.room.code!;
  const room = () => rooms.get(code);
  const go = async (s: S = h) => {
    const pressed = s.go();
    await pass(4);
    for (const x of all) x.conn.setGraceMs(IN_GAME_RECONNECT_MS);
    return pressed;
  };
  const lose = (s: S = h) => {
    s.line.down = true;
    net.drop(s);
    return async () => {
      s.line.down = false;
      s.kick();
      await pass(1);
    };
  };
  return { net, all, h, add, rooms, room, code, go, lose };
}
const level = (s: S) => s.room.startInfo?.level;

describe('mã màn lấy theo trò đang chọn (AC-102D-2-1, 2-2, 2-8)', () => {
  it.each([1, 2, 3])('%i bé bấm 🚀: mọi máy cùng một map Giữ Đèn', async (n) => {
    const m = await lobby(n);
    await m.go();
    for (const s of m.all) expect(level(s)).toBe(LAMP);
    expect(m.room()).toMatchObject({ locked: true, solo: n === 1 });
  });
  it('chọn Giữ Cổng thì vẫn ra map Cổng; đang ở 🏡 làng thì Đèn lấy Rừng', async () => {
    const g = await lobby(2, { mode: 'gate' });
    await g.go();
    expect(level(g.all[1]!)).toBe(holdLevelId('forest', 'v1'));
    const m = await lobby(2, { cap: 6, region: 'village' });
    await m.go();
    for (const s of m.all) expect([level(s), s.room.playRegion]).toEqual([LAMP, 'forest']);
  });
  it.each([4, 6])('phòng %i bé: ván Đèn tối đa 3, bé còn lại chờ', async (n) => {
    const m = await lobby(n, { cap: 6 });
    await m.go();
    expect(m.h.room.party).toHaveLength(3);
    for (const s of m.all) expect(s.room).toMatchObject(m.h.room.party.includes(s.room.me) ? { phase: 'started' } : { phase: 'lobby', waiting: true });
  });
});

describe('máy có Giữ Cổng mà thiếu Giữ Đèn (AC-102D-1-4, 7-8)', () => {
  it('đứng trong nhóm lúc bấm 🚀: không bắt đầu, phòng không khoá; đổi sang Giữ Cổng thì chơi được', async () => {
    const m = await lobby(2, { modes: { 1: ['gate'] } });
    await m.go();
    expect([m.h.room.phase, m.all[1]!.room.phase, m.room().locked]).toEqual(['lobby', 'lobby', false]);
    m.h.setPick('forest', undefined, undefined, undefined, 'gate');
    await tick();
    await m.go();
    expect(level(m.all[1]!)).toMatch(/^hold:gate:forest:/);
  });
  it('máy chỉ có Đèn thì vào được ván Đèn, không vào được ván Cổng', async () => {
    const m = await lobby(2, { modes: { 1: ['lamp'] } });
    await m.go();
    expect(level(m.all[1]!)).toBe(LAMP);
    const g = await lobby(2, { mode: 'gate', modes: { 1: ['lamp'] } });
    await g.go();
    expect(g.h.room.phase).toBe('lobby');
  });
  it('xin vào giữa ván: bị chặn, ván của đội không đổi; máy đủ trò thì được thêm', async () => {
    const m = await lobby(1, { modes: { 1: ['gate'] } });
    await m.go();
    const old = await m.add(1);
    expect(canJoinMatch(m.h.room, 1)).toBe(false);
    expect(m.h.addToParty(1, base)).toBe(false);
    await tick();
    expect([m.h.room.party, level(m.h), [...m.room().party]]).toEqual([[0], LAMP, [0]]);
    expect(old.room).toMatchObject({ phase: 'lobby', waiting: true });
    await m.add(2);
    expect(canJoinMatch(m.h.room, 2)).toBe(true);
    expect(m.h.addToParty(2, base)).toBe(true);
    await tick();
    expect(level(m.all[2]!)).toBe(LAMP);
  });
  it('đang chờ ⏳ rồi được đưa lên chủ: ván của bé cũ kết thúc, không dựng lại ván (PD-944)', async () => {
    const m = await lobby(1, { modes: { 1: ['gate'] } });
    await m.go();
    const info = partyInfoFromSession(m.h)!;
    const ctx = new PartyContext(m.h, info, [SUM], { now: () => Date.now() });
    const ends: string[] = [];
    ctx.onEnd((why) => ends.push(why));
    buildPartyWorld(resolveLevel(content, info.start.level, 5, undefined, 1).level, content, { seed: info.start.seed, party: [seatFromSummary(SUM)] }, info.baseN, (w) => ctx.host!.attach(w));
    const friend = await m.add(1);
    const back = m.lose();
    await pass(16);
    expect(friend.room).toMatchObject({ host: 1, phase: 'lobby', waiting: false });
    await back();
    await pass(5);
    expect(ends).toEqual(['quit']);
    expect(m.room()).toMatchObject({ locked: false, hostSeat: 1 });
    expect(friend.room.phase).toBe('lobby');
  });
});

describe('giữ phòng và chuyển chủ trong ván Đèn (AC-102D-7-6, 7-10)', () => {
  it.each([[149, 'started'], [151, 'closed']])('một bé mất mạng %i giây → %s', async (s, phase) => {
    const m = await lobby(1);
    await m.go();
    const back = m.lose();
    await pass(s);
    await back();
    await pass(10);
    expect(m.h.room.phase).toBe(phase);
  });
  it('chủ rời giữa ván 2 bé: bạn lên chủ, vẫn là ván Đèn, một ghế', async () => {
    const m = await lobby(2);
    await m.go();
    m.h.leave();
    await tick();
    const g = m.all[1]!;
    expect([g.room.host, g.room.phase, level(g), g.solo]).toEqual([1, 'started', LAMP, true]);
  });
});
