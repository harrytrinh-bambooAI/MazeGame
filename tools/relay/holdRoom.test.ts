// K-260101-88 (TECH-102 C8) · Giữ Cổng trong phòng: một bé bấm 🚀, trần 3 bé, mời giữa ván, máy thiếu trò, một ghế (PD-938, PD-944).
// `core.mjs` thật + `LanSession` thật trong cùng tiến trình. "Máy cũ" = phiên không gửi cờ `gate` (như 0.9.6 / bản chưa mở trò).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content';
import { holdLevelId } from '../../src/domain/race';
import { referenceHeroStats } from '../../src/domain/testing/heroes';
import { SeatSummary, parseAppMsg } from '../../src/net/protocol';
import { SAVED_SEAT_KEY, type LanSession } from '../../src/net/session';
import { IN_GAME_RECONNECT_MS, PartyContext } from '../../src/party/context';
import { buildPartyWorld, partyInfoFromSession } from '../../src/party/link';
import { seatFromSummary } from '../../src/party/summary';
import { resolveLevel } from '../../src/sim/resolveLevel';
import { coreNet, memory } from './coreBridge';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);
const pass = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);

const RULES = { story: { min: 2, max: 6 }, free: { min: 2, max: 6 }, gate: { min: 1, max: 3 } };
const content = getContent();
const SUM = SeatSummary.parse({ stats: referenceHeroStats(content, 'guardian', 5), weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });

type S = ReturnType<ReturnType<typeof coreNet>['make']>;
interface Opts {
  /** Chỗ (theo thứ tự vào) dùng máy không có trò. */
  old?: number[];
  cap?: number;
  mode?: string | undefined;
  region?: string;
}

/** `n` bé ở sảnh, đội trưởng đã chọn trò; mọi máy có hàm dựng ván như sảnh. */
async function lobby(n: number, o: Opts = {}) {
  const net = coreNet();
  const store = memory();
  const all: S[] = [];
  const mode = 'mode' in o ? o.mode : 'gate';
  const add = async (i: number) => {
    const old = o.old?.includes(i);
    const s = net.make(i, { summary: SUM, rules: RULES, ...(old ? {} : { modes: ['gate'] }), ...(o.cap ? { cap: o.cap } : {}), ...(i === 0 ? { storage: store } : {}) });
    let game = 0;
    s.setStarter((party) => ({ level: 'gen:forest:mid1', lv: 5, seed: `v${++game}`, seats: party.map(() => ({ stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null })) }));
    if (i === 0) s.create();
    else s.join(all[0]!.room.code!);
    await tick();
    all.push(s);
    return s;
  };
  for (let i = 0; i < n; i++) await add(i);
  const h = all[0]!;
  h.setPick(o.region ?? 'forest', undefined, undefined, undefined, mode);
  await tick();
  const rooms = net.core.rooms as Map<string, any>;
  const code = h.room.code!;
  const room = () => rooms.get(code);
  /** Đội trưởng bấm 🚀, chờ hết 3-2-1. */
  const go = async (s: S = h) => {
    const pressed = s.go();
    await pass(4);
    for (const x of all) x.conn.setGraceMs(IN_GAME_RECONNECT_MS); // như PartyContext khi vào ván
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
  return { net, all, h, add, rooms, room, code, go, lose, store };
}

const level = (s: LanSession) => s.room.startInfo?.level;
/** Khoá máy / chuyển app khi socket còn sống. */
const lockPhone = (s: S) => {
  s.setPaused(true);
  return async () => {
    s.setPaused(false);
    await pass(1);
  };
};

describe('một bé bấm 🚀 (AC-102-2-1, 102A-4-4)', () => {
  it('🏰: đếm 3-2-1 rồi vào được ván Giữ Cổng, ván một ghế đúng ghế chủ', async () => {
    const m = await lobby(1);
    expect(await m.go()).toBe(true);
    expect(m.h.room).toMatchObject({ phase: 'started', party: [0] });
    expect(level(m.h)).toBe(holdLevelId('forest', 'v1'));
    expect(m.room()).toMatchObject({ locked: true, solo: true });
    expect([...m.room().party]).toEqual([0]);
  });
  it.each(['story', undefined])('trò %s một mình: 🚀 vẫn mờ, không khoá phòng', async (mode) => {
    const m = await lobby(1, { mode });
    expect(await m.go()).toBe(false);
    expect(m.h.room.phase).toBe('lobby');
    expect(m.room().locked).toBe(false);
  });
  it('đội trưởng mới (ghế 1, chủ cũ đã rời) một mình: khoá đúng ghế 1, mất mạng 149 giây vẫn còn ván', async () => {
    const m = await lobby(2);
    const g = m.all[1]!;
    m.h.leave();
    await tick();
    expect(g.room.host).toBe(1);
    expect(await m.go(g)).toBe(true);
    expect([...m.room().party]).toEqual([1]);
    const back = m.lose(g);
    await pass(149);
    await back();
    expect(g.room).toMatchObject({ phase: 'started', me: 1, host: 1 });
  });
  it('bạn rời giữa lúc đếm: đội trưởng vẫn vào một mình', async () => {
    const m = await lobby(2);
    m.h.go();
    await pass(1);
    m.all[1]!.leave();
    await pass(4);
    expect(m.h.room).toMatchObject({ phase: 'started', party: [0] });
  });
});

describe('2, 3 bé và phòng đông (AC-102-1-5, 2-2, 2-8, 102A-4-5)', () => {
  it.each([2, 3])('%i bé: mọi máy cùng một map Giữ Cổng', async (n) => {
    const m = await lobby(n);
    await m.go();
    for (const s of m.all) expect(level(s)).toBe(holdLevelId('forest', 'v1'));
  });
  it('đang chọn 🏡 làng mà đổi sang 🏰: vẫn vào map Giữ Cổng, không vào làng', async () => {
    const m = await lobby(2, { cap: 6, region: 'village' });
    await m.go();
    for (const s of m.all) {
      expect(level(s)).toBe(holdLevelId('forest', 'v1'));
      expect(s.room.playRegion).toBe('forest');
    }
  });
  it.each([4, 6])('phòng %i bé: ván tối đa 3, bé còn lại chờ và được vào ván sau (PD-541)', async (n) => {
    const m = await lobby(n, { cap: 6 });
    await m.go();
    const first = [...m.h.room.party];
    expect(first).toHaveLength(3);
    for (const s of m.all) expect(s.room).toMatchObject(first.includes(s.room.me) ? { phase: 'started' } : { phase: 'lobby', waiting: true });
    m.h.unlock();
    m.h.sendApp({ k: 'end', why: 'win' }, 'all');
    for (const s of m.all) s.backToLobby();
    await tick();
    await m.go();
    const waited = m.all.map((s) => s.room.me).filter((s) => !first.includes(s));
    const second = m.h.room.party;
    expect(second).toHaveLength(3);
    for (const s of waited.slice(0, 2)) expect(second).toContain(s);
  });
});

describe('mời giữa ván (AC-102-7-7, 7-8)', () => {
  const base = { stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null };
  it('đội < 3: bé mới được thêm, phòng khoá lại hai ghế; bé thứ tư không được (kể cả phòng 6)', async () => {
    const m = await lobby(1, { cap: 6 });
    await m.go();
    for (let i = 1; i <= 2; i++) {
      await m.add(i);
      expect(m.h.addToParty(i, base)).toBe(true);
      await tick();
    }
    expect(m.room()).toMatchObject({ solo: false });
    expect(level(m.all[1]!)).toBe(holdLevelId('forest', 'v1'));
    await m.add(3);
    expect(m.h.addToParty(3, base)).toBe(false);
  });
  it('máy không có trò: không vào ván, ván của đội không đổi', async () => {
    const m = await lobby(1);
    await m.go();
    const before = level(m.h);
    const net = m.net;
    const old = net.make(1, { summary: SUM });
    old.join(m.code);
    await tick();
    expect(m.h.addToParty(1, base)).toBe(false);
    await tick();
    expect(m.h.room.party).toEqual([0]);
    expect(level(m.h)).toBe(before);
    expect(old.room).toMatchObject({ phase: 'lobby', waiting: true });
    expect([...m.room().party]).toEqual([0]);
  });
  it('máy không có trò đứng trong nhóm lúc bấm 🚀: không bắt đầu, phòng không khoá, không lỗi', async () => {
    const m = await lobby(2, { old: [1] });
    await m.go();
    expect(m.h.room.phase).toBe('lobby');
    expect(m.all[1]!.room.phase).toBe('lobby');
    expect(m.room().locked).toBe(false);
  });
});

describe('2 bé còn một bé thì tính là một mình (PD-938, R-4)', () => {
  async function playing(n = 2, o: Opts = {}) {
    const m = await lobby(n, o);
    await m.go();
    expect(m.h.room.phase).toBe('started');
    return m;
  }
  it('bạn rời hẳn: chủ khoá lại một ghế; mất mạng 149 giây vẫn nối lại được', async () => {
    const m = await playing();
    m.all[1]!.leave();
    await tick();
    expect([...m.room().party]).toEqual([0]);
    expect(m.room().solo).toBe(true);
    expect(m.h.solo).toBe(true);
    const back = m.lose();
    await pass(149);
    await back();
    expect(m.h.room).toMatchObject({ phase: 'started', me: 0 });
  });
  it('bạn rời hẳn: không lưu chỗ «↩ Về đội» (AC-102-8-4)', async () => {
    const m = await playing();
    expect(m.store.getItem(SAVED_SEAT_KEY)).not.toBeNull();
    m.all[1]!.leave();
    await tick();
    expect(m.store.getItem(SAVED_SEAT_KEY)).toBeNull();
  });
  it('quá 150 giây: phòng đóng, vẫn là ván một mình (câu «Ván nghỉ rồi»)', async () => {
    const m = await playing();
    m.all[1]!.leave();
    await tick();
    const back = m.lose();
    await pass(151);
    await back();
    await pass(10);
    expect(m.h.room.phase).toBe('closed');
    expect(m.h.solo).toBe(true);
  });
  it('chủ rời, bạn lên chủ và còn một mình: cũng một ghế', async () => {
    const m = await playing();
    const g = m.all[1]!;
    m.h.leave();
    await tick();
    expect(g.room.host).toBe(1);
    expect([...m.room().party]).toEqual([1]);
    expect(m.room().solo).toBe(true);
    expect(g.solo).toBe(true);
  });
  it('bạn chỉ vắng (chưa rời) thì chưa phải một mình', async () => {
    const m = await playing();
    m.lose(m.all[1]!);
    await pass(5);
    expect(m.room().solo).toBe(false);
    expect(m.h.solo).toBe(false);
  });
  it('3 bé một bạn rời: còn hai, không đổi', async () => {
    const m = await playing(3);
    m.all[2]!.leave();
    await tick();
    expect(m.room().solo).toBe(false);
    expect(m.h.solo).toBe(false);
  });
  it('trò khác giữ như nay: bạn rời rồi mất mạng 16 giây thì phòng đóng', async () => {
    const m = await playing(2, { mode: undefined });
    m.all[1]!.leave();
    await tick();
    expect(m.room().solo).toBe(false);
    m.lose();
    await pass(16);
    expect(m.rooms.has(m.code)).toBe(false);
  });
});

describe('ván một ghế có bạn đang chờ (AC-102-7-6, 8-1; PD-944)', () => {
  async function waiting(o: Opts = {}) {
    const m = await lobby(1, o);
    await m.go();
    const friend = await m.add(1);
    expect(friend.room.waiting).toBe(true);
    return { ...m, friend };
  }
  /** Màn chơi của chủ phòng như `MazeScene` dựng; trả các lần dây nối báo hết ván. */
  function playScreen(s: S) {
    const info = partyInfoFromSession(s)!;
    const ctx = new PartyContext(s, info, [SUM], { now: () => Date.now() });
    const ends: string[] = [];
    ctx.onEnd((why) => ends.push(why));
    const lv = resolveLevel(content, info.start.level, 5, undefined, 1).level;
    buildPartyWorld(lv, content, { seed: info.start.seed, party: [seatFromSummary(SUM)] }, info.baseN, (w) => ctx.host!.attach(w));
    return ends;
  }
  it.each([
    ['mất mạng', (m: Awaited<ReturnType<typeof waiting>>) => m.lose()],
    ['khoá máy lúc ⏸ (còn socket)', (m: Awaited<ReturnType<typeof waiting>>) => lockPhone(m.h)],
    ['khoá máy rồi đứt mạng', (m: Awaited<ReturnType<typeof waiting>>) => (m.h.setPaused(true), m.lose())],
  ])('%s: 14 giây còn nguyên, 16 giây bạn lên chủ, ván của bé kết thúc', async (_name, away) => {
    const m = await waiting();
    const ends = playScreen(m.h);
    const back = away(m);
    await pass(14);
    expect(m.room().hostSeat).toBe(0);
    await pass(2);
    expect(m.friend.room).toMatchObject({ host: 1, phase: 'lobby', waiting: false });
    await back();
    await pass(5);
    expect(ends).toEqual(['quit']); // màn chơi của bé kết thúc: về Làng, không thắng / thua
    expect(m.h.solo).toBe(true); // câu «Ván nghỉ rồi»
    expect(m.room()).toMatchObject({ locked: false, hostSeat: 1 });
  });
  it('khoá máy, bạn rời trong 15 giây: còn một mình, giữ phòng đủ 150 giây', async () => {
    const m = await waiting();
    const back = lockPhone(m.h);
    await pass(5);
    m.friend.leave();
    await pass(140);
    expect(m.rooms.has(m.code)).toBe(true);
    await back();
    expect(m.h.room).toMatchObject({ phase: 'started', me: 0 });
  });
  it('khoá máy quá 150 giây một mình: phòng đóng', async () => {
    const m = await lobby(1);
    await m.go();
    lockPhone(m.h);
    await pass(151);
    expect(m.rooms.has(m.code)).toBe(false);
  });
  it('khoá máy rồi mở lại trước 15 giây: ván vẫn của bé', async () => {
    const m = await waiting();
    const back = lockPhone(m.h);
    await pass(10);
    await back();
    await pass(30);
    expect(m.room()).toMatchObject({ locked: true, hostSeat: 0 });
  });
});

describe('không còn bạn nào đang nối lúc hết 15 giây: giữ đủ 150 giây, dù ván mấy ghế (PD-1041, AC-102-7-6)', () => {
  type M = Awaited<ReturnType<typeof lobby>>;
  const playing = async (n = 2, o: Opts = {}) => {
    const m = await lobby(n, o);
    await m.go();
    return m;
  };
  /** Chủ mất mạng lúc 0; ở giây 5 bạn làm `gone` (rời / rớt). */
  const ways: [string, (m: M) => unknown][] = [
    ['bạn rời hẳn', (m) => m.all[1]!.leave()],
    ['bạn rớt mạng', (m) => m.lose(m.all[1]!)],
  ];
  for (const [name, gone] of ways) {
    it.each([14, 16, 149])(`${name}: chủ có mạng lại ở giây %i → chạy tiếp đúng chỗ`, async (s) => {
      const m = await playing();
      const back = m.lose();
      await pass(5);
      gone(m);
      await pass(s - 5);
      expect(m.rooms.has(m.code)).toBe(true);
      await back();
      expect(m.h.room).toMatchObject({ phase: 'started', me: 0, code: m.code });
      expect(m.room()).toMatchObject({ hostSeat: 0, locked: true });
    });
    it(`${name}: 151 giây → phòng đóng`, async () => {
      const m = await playing();
      m.lose();
      await pass(5);
      gone(m);
      await pass(146);
      expect(m.rooms.has(m.code)).toBe(false);
    });
  }
  it('bạn rớt trước, chủ rớt sau; 3 bé cùng mất mạng cũng giữ', async () => {
    const m = await playing(3);
    m.lose(m.all[1]!);
    m.lose(m.all[2]!);
    await pass(2);
    const back = m.lose();
    await pass(140);
    await back();
    expect(m.h.room).toMatchObject({ phase: 'started', me: 0 });
  });
  it('bạn đã lên chủ rồi cũng mất mạng: phòng giữ đủ 150 giây của chủ mới, chủ cũ vẫn về được', async () => {
    const m = await playing();
    const back = m.lose();
    await pass(20);
    expect(m.room().hostSeat).toBe(1);
    m.lose(m.all[1]!);
    await pass(20);
    expect(m.rooms.has(m.code)).toBe(true);
    await pass(100);
    await back();
    expect(m.h.room).toMatchObject({ phase: 'started', me: 0, host: 1 });
    await pass(45); // quá 150 giây của chủ mới: bé đang nối lên chủ
    expect(m.room()).toMatchObject({ hostSeat: 0 });
  });
  it('trò khác giữ như nay: 2 ghế, bạn rời rồi hết 15 giây → đóng', async () => {
    const m = await playing(2, { mode: undefined });
    m.lose();
    await pass(5);
    m.all[1]!.leave();
    await pass(11);
    expect(m.rooms.has(m.code)).toBe(false);
  });
});

describe('dây', () => {
  it('ván trò khác không có gì mới trong tin khoá phòng', async () => {
    const m = await lobby(2, { mode: undefined });
    const sent: string[] = [];
    const send = m.h.conn.send.bind(m.h.conn);
    m.h.conn.send = (x) => (sent.push(JSON.stringify(x)), send(x));
    await m.go();
    expect(sent.find((x) => x.includes('"t":"lock"'))).toBe('{"t":"lock","on":true,"party":[0,1],"r":"forest"}');
  });
  it('tin đếm một ghế đọc được', () => {
    expect(parseAppMsg({ k: 'count', r: 'forest', party: [0], at: 5 })).not.toBeNull();
  });
});
