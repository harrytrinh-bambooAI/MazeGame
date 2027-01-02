// K-260101-248 (AC-101-6-10, TC-101-6-10-17): phòng HAI bé, khách mất mạng lúc thắng, chủ bấm «Đi tiếp» → khách nối lại vẫn có đường về.
// `core.mjs` thật + `LanSession` + `PartyContext` thật (như App), đồng hồ giả.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { SeatSummary } from '@/net/protocol';
import { createPartyContext, type PartyContext, type PartyEnd } from '../../src/party/context';
import { buildNextStart, nextState } from '../../src/party/nextRound';
import { baseOf, seatFromBase } from '../../src/party/summary';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { coreNet, memory } from './coreBridge';

const content = getContent();
const sum = () => SeatSummary.parse({ stats: referenceHeroStats(content, 'guardian', 20), weapon: 'sword', shield: true, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const adv = async (ms: number) => {
  for (let t = 0; t < ms; t += 100) await vi.advanceTimersByTimeAsync(100);
};
const MOT = 'gen:forest:mot';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());

async function run(offSec: number, silent: boolean) {
  const net = coreNet();
  const ss = [0, 1].map((i) => net.make(i, { storage: memory() }));
  ss.forEach((s) => (s.summary = sum()));
  const [h, g] = ss as [(typeof ss)[0], (typeof ss)[0]];
  h.create();
  await adv(200);
  g.join(h.room.code!);
  await adv(200);
  const seats = [baseOf(sum()), baseOf(sum())];
  expect(h.start({ level: MOT, lv: 20, seed: 'a', seats })).toBe(true);
  await adv(300);
  const ends: PartyEnd[][] = [[], []];
  const ctx = ss.map((s, i) => {
    const c = createPartyContext(s)!;
    const w = new World(resolveLevel(content, MOT, 20, undefined, 2).level, content, { seed: 'a', party: seats.map(seatFromBase) });
    if (c.host) c.host.attach(w);
    else c.client!.attach(w);
    c.onEnd((why) => {
      ends[i]!.push(why);
      c.close(true); // App: `completeLevel` → `endParty(true)`
    });
    return c;
  }) as PartyContext[];
  await adv(300);
  if (silent) {
    const ws = (g.conn as unknown as { ws: { send: () => void; onmessage: () => void } }).ws;
    ws.send = () => {};
    ws.onmessage = () => {};
  } else {
    g.line.down = true;
    net.drop(g);
    await adv(200);
  }
  ctx[0]!.host!.end('win');
  ctx[0]!.close(true);
  await adv(silent ? 0 : 4000);
  if (silent) {
    g.line.down = true;
    net.drop(g);
    await adv(4000);
  }
  h.announceElig('forest', true);
  await adv(200);
  expect(nextState(h.room, 'forest', false)).toEqual({ kind: 'ready' });
  const info = buildNextStart(h.room, 'gen:forest:hai', 20, 'b', h)!;
  expect(info.seats).toHaveLength(1);
  expect(h.start(info)).toBe(true);
  await adv(300);
  await adv(offSec * 1000 - 4500);
  g.line.down = false;
  g.kick();
  await adv(10_000);
  return { h, g, ends };
}

describe('phòng hai bé, khách mất mạng lúc thắng, chủ «Đi tiếp»', () => {
  for (const silent of [false, true]) {
    for (const s of [20, 140]) {
      it(`${silent ? 'đứt âm thầm' : 'đứt thấy ngay'}, có lại ở giây ${s}: nhận kết quả, thấy ↩, chủ đưa vào được`, async () => {
        const { h, g, ends } = await run(s, silent);
        expect(ends).toEqual([['win'], ['win']]);
        expect(g.room).toMatchObject({ phase: 'lobby', waiting: true, code: h.room.code });
        expect(g.canReturn).toBe(true);
        g.returnToTeam();
        await adv(300);
        const m = h.room.members.find((x) => x.seat === 1);
        expect(m).toMatchObject({ ready: true, away: false });
        expect(m?.sum).toBeTruthy();
        expect(m?.f).toEqual(expect.arrayContaining(['mid', 'soc', 'rseat']));
        expect(h.lastParty.has(1)).toBe(true);
        expect(h.addToParty(1, baseOf(sum()))).toBe(true);
        await adv(300);
        expect(g.room).toMatchObject({ phase: 'started', party: [0, 1] });
      });
    }
  }
});

/** Việc 3: phòng `n` bé đã vào ván 1 (chỉ phiên, không World). */
async function team(n: number) {
  const net = coreNet();
  const ss = Array.from({ length: n }, (_, i) => net.make(i, { cap: 6, storage: memory() }));
  ss.forEach((s) => {
    s.setAutoCount(false);
    s.setHero(s.hero, sum());
  });
  const h = ss[0]!;
  h.create();
  await adv(200);
  for (const s of ss.slice(1)) {
    s.join(h.room.code!);
    await adv(200);
  }
  h.setPick('forest');
  await adv(300);
  let no = 0;
  /** Chủ `host` bấm «Đi tiếp» / «Mê cung nữa» / 🔁 (mỗi ván một hạt mới). */
  const next = async (host = h, region = 'forest') => {
    const info = buildNextStart(host.room, `gen:${region}:a`, 20, `s${++no}`, host)!;
    expect(host.start(info)).toBe(true);
    await adv(500);
  };
  /** Ván xong: mọi bé đang trong ván về sảnh như App. */
  const win = async (host = h) => {
    const playing = ss.filter((s) => !s.line.down && s.room.phase === 'started');
    host.unlock();
    await adv(200);
    playing.forEach((s) => s.backToLobby());
    await adv(300);
    host.announceElig('forest', true);
    await adv(200);
  };
  const lose = async (...i: number[]) => {
    for (const x of i) {
      ss[x]!.conn.setGraceMs(150_000);
      ss[x]!.line.down = true;
      net.drop(ss[x]!);
    }
    await adv(300);
  };
  const back = async (...i: number[]) => {
    for (const x of i) {
      ss[x]!.line.down = false;
      ss[x]!.kick();
    }
    await adv(2000);
  };
  /** «↩ Về đội» rồi chủ đưa vào (cổng của `returnMates`: `ready` + `lastParty`). */
  const rejoin = async (i: number, host = h) => {
    const g = ss[i]!;
    expect(g.room).toMatchObject({ phase: 'lobby', waiting: true, code: host.room.code });
    expect(g.canReturn).toBe(true);
    g.returnToTeam();
    await adv(300);
    const seat = g.room.me;
    expect(host.room.members.find((m) => m.seat === seat)).toMatchObject({ ready: true, away: false });
    expect(host.lastParty.has(seat)).toBe(true);
    expect(host.addToParty(seat, baseOf(sum()))).toBe(true);
    await adv(500);
    expect(g.room.phase).toBe('started');
    expect(g.room.party).toContain(seat);
  };
  await next();
  return { ss, h, next, win, lose, back, rejoin };
}

describe('các đường khác: bé vắng không mất đường về', () => {
  it('chủ về Làng cả đội rồi mở ván từ sảnh: khách nối lại được đưa vào đúng ghế', async () => {
    const t = await team(2);
    await t.lose(1);
    await t.win();
    t.h.homeAll();
    await adv(20_000);
    await t.back(1);
    expect(t.ss[1]!.room).toMatchObject({ phase: 'lobby', code: t.h.room.code, me: 1 });
    expect(t.h.canStart).toBe(true);
    await t.next();
    expect(t.ss[1]!.room).toMatchObject({ phase: 'started', party: [0, 1] });
  });

  it('chủ chọn màn khác: khách nối lại giữa ván có ↩', async () => {
    const t = await team(2);
    await t.lose(1);
    await t.win();
    t.h.setPick('swamp');
    await t.next(t.h, 'swamp');
    await t.back(1);
    await t.rejoin(1);
  });

  it('chủ chọn màn khác, khách nối lại trước khi bấm: đi cùng', async () => {
    const t = await team(2);
    await t.lose(1);
    await t.win();
    t.h.setPick('swamp');
    await t.back(1);
    await t.next(t.h, 'swamp');
    expect(t.ss[1]!.room).toMatchObject({ phase: 'started', party: [0, 1] });
  });

  for (const n of [3, 4, 5, 6]) {
    const guests = Array.from({ length: n - 1 }, (_, i) => i + 1);
    it(`${n} bé, một bé vắng: nối lại giữa ván kế có ↩`, async () => {
      const t = await team(n);
      await t.lose(n - 1);
      await t.win();
      await t.next();
      await t.back(n - 1);
      await t.rejoin(n - 1);
    });

    it(`${n} bé, cả ${n - 1} khách vắng: chủ chơi một mình, từng bé nối lại đều có ↩`, async () => {
      const t = await team(n);
      await t.lose(...guests);
      await t.win();
      await t.next();
      await t.back(...guests);
      for (const i of guests) await t.rejoin(i);
    });

    it(`${n} bé, một bé vắng qua HAI ván (chơi lại rồi đi tiếp): vẫn có ↩`, async () => {
      const t = await team(n);
      await t.lose(n - 1);
      await t.win();
      await t.next();
      await t.win();
      await t.next();
      await t.back(n - 1);
      await t.rejoin(n - 1);
    });
  }

  it('đổi chủ ở màn thắng (chủ rời): chủ mới «Đi tiếp», bé vắng có ↩', async () => {
    const t = await team(3);
    await t.lose(2);
    await t.win();
    t.h.leave();
    await adv(500);
    const h2 = t.ss[1]!;
    expect(h2.room.host).toBe(h2.room.me);
    h2.announceElig('forest', true);
    await adv(200);
    await t.next(h2);
    await t.back(2);
    await t.rejoin(2, h2);
  });

  it('đổi chủ giữa ván kế (chủ rời): bé vắng có ↩ với chủ mới', async () => {
    const t = await team(3);
    await t.lose(2);
    await t.win();
    await t.next();
    t.h.leave();
    await adv(500);
    await t.back(2);
    await t.rejoin(2, t.ss[1]!);
  });
});
