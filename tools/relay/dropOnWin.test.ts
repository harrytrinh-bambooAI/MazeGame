// K-260101-199: tin gửi một lần lỡ đúng lúc đứt mạng (soát K-260101-197: L-2, L-3, L-4 và tin thêm chỗ). Phiên thật + lõi relay thật.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { SeatSummary } from '@/net/protocol';
import { LanSession, type SeatStorage } from '@/net/session';
import { coreNet, memory } from './coreBridge';
import { createPartyContext, type PartyContext, type PartyEnd } from '../../src/party/context';
import { baseOf, seatFromBase } from '../../src/party/summary';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';

const content = getContent();
const sum = () => SeatSummary.parse({ stats: referenceHeroStats(content, 'guardian', 20), weapon: 'sword', shield: true, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const adv = async (ms: number) => {
  for (let t = 0; t < ms; t += 50) await vi.advanceTimersByTimeAsync(50);
};
const info = (n: number, level: string) => ({ level, lv: 20, seed: `s${level}`, seats: Array.from({ length: n }, () => baseOf(sum())) });
const MOT = 'gen:forest:mot';
const HAI = 'gen:forest:hai';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
});
afterEach(() => vi.useRealTimers());

type Net = ReturnType<typeof coreNet>;
type S = ReturnType<Net['make']>;

async function room(n: number, cap = 3) {
  const net = coreNet();
  const storages: SeatStorage[] = Array.from({ length: n }, memory);
  const ss = storages.map((storage, i) => net.make(i, { cap, storage }));
  ss.forEach((s) => (s.summary = sum()));
  ss[0]!.create();
  await adv(200);
  for (const s of ss.slice(1)) {
    s.join(ss[0]!.room.code!);
    await adv(200);
  }
  return { net, ss, storages };
}
/** Đường truyền chết âm thầm: máy không gửi, không nghe được gì nhưng chưa ai hay. */
function mute(s: S) {
  const ws = (s.conn as unknown as { ws: { send: () => void; onmessage: () => void } }).ws;
  ws.send = () => {};
  ws.onmessage = () => {};
}
/** Máy và relay nhận ra đứt; `ms` sau mạng có lại. */
async function outage(net: Net, s: S, ms: number) {
  s.line.down = true;
  net.drop(s);
  await adv(ms);
  s.line.down = false;
  await adv(10_000);
}
function enter(s: LanSession, ends: PartyEnd[]): PartyContext {
  const c = createPartyContext(s)!;
  c.onEnd((w) => ends.push(w));
  return c;
}
/** Chủ phòng thắng như App: báo cả đội rồi ngắt dây nối, giữ phòng. */
function win(c: PartyContext) {
  c.host!.end('win');
  c.close(true);
}
/** Ván `level` vừa thắng không còn hiện ra với máy này nữa (vào lại = nhận thưởng lần hai). */
const replaying = (s: LanSession, level: string) => s.room.phase === 'started' && s.room.startInfo?.level === level;

async function match(n = 3) {
  const r = await room(n);
  expect(r.ss[0]!.start(info(n, MOT))).toBe(true);
  await adv(300);
  const ends = r.ss.map(() => [] as PartyEnd[]);
  const ctx = r.ss.map((s, i) => enter(s, ends[i]!));
  // Cảnh chơi như `MazeScene`: có World thì bạn lên làm chủ phòng dựng lại được ván.
  ctx.forEach((c) => {
    const w = new World(resolveLevel(content, MOT, 20, undefined, n).level, content, { seed: `s${MOT}`, party: info(n, MOT).seats.map(seatFromBase) });
    if (c.host) c.host.attach(w);
    else c.client!.attach(w);
  });
  await adv(300);
  return { ...r, ends, ctx };
}

describe('L-3 / L-4: chủ phòng thắng đúng lúc đứt mạng', () => {
  for (const ms of [3000, 20_000]) {
    for (const how of ['âm thầm', 'đứt thấy ngay'] as const) {
      it(`${how}, có lại sau ${ms / 1000} giây: cả đội thắng đúng một lần, không ai kẹt`, async () => {
        const { net, ss, ends, ctx } = await match();
        const [A, B, C] = ss as [S, S, S];
        let seen = 0;
        A.subscribe(() => (seen += replaying(A, MOT) ? 1 : 0));
        if (how === 'âm thầm') {
          mute(A);
          win(ctx[0]!);
          seen = 0;
        } else {
          A.line.down = true;
          net.drop(A);
          await adv(100);
          win(ctx[0]!);
          seen = 0;
        }
        await outage(net, A, ms);
        expect(ends).toEqual([['win'], ['win'], ['win']]);
        expect(seen).toBe(0);
        for (const s of [A, B, C]) {
          expect([s.room.phase, s.room.waiting, s.room.locked, s.connState]).toEqual(['lobby', false, false, 'open']);
          expect(s.room.members).toHaveLength(3);
        }
      });
    }
  }

  it('chủ phòng tải lại trang sau khi thắng lúc đứt: về đội thì bạn vẫn nhận kết quả, mình không chơi lại ván đó', async () => {
    const { net, ss, storages, ends, ctx } = await match();
    const [A, B, C] = ss as [S, S, S];
    mute(A);
    win(ctx[0]!);
    A.line.down = true;
    net.drop(A);
    await adv(20_000);
    const A2 = net.make(0, { cap: 3, storage: storages[0]! });
    A2.summary = sum();
    let seen = 0;
    A2.subscribe(() => (seen += replaying(A2, MOT) ? 1 : 0));
    expect(A2.rejoinSaved()).toBe(true);
    await adv(10_000);
    expect([ends[1], ends[2]]).toEqual([['win'], ['win']]);
    expect(seen).toBe(0);
    for (const s of [A2, B, C]) expect([s.room.phase, s.room.waiting, s.room.locked]).toEqual(['lobby', false, false]);
  });

  for (const ms of [500, 5000]) {
    it(`khách đứt đúng lúc chủ thắng, có lại sau ${ms / 1000} giây: khách vẫn thắng đúng một lần`, async () => {
      const { net, ss, ends, ctx } = await match();
      const [, B] = ss as [S, S, S];
      mute(B);
      win(ctx[0]!);
      await adv(200);
      await outage(net, B, ms);
      expect(ends).toEqual([['win'], ['win'], ['win']]);
      expect([B.room.phase, B.room.waiting]).toEqual(['lobby', false]);
    });
  }
});

describe('L-2: khách nối lại khi cả đội đã sang ván mới', () => {
  /** Relay chưa biết B đứt → B vẫn trong nhóm ván kế. */
  async function nextWhileDead() {
    const r = await match(2);
    const [A, B] = r.ss as [S, S];
    mute(B);
    win(r.ctx[0]!);
    await adv(200);
    expect(A.start(info(2, HAI))).toBe(true);
    await adv(200);
    return { ...r, A, B };
  }

  it('khách còn ở cảnh ván cũ: nhận kết quả ván cũ rồi vào ván mới', async () => {
    const { net, B, ends } = await nextWhileDead();
    await outage(net, B, 500);
    expect(ends[1]).toEqual(['win']);
    expect([B.room.phase, B.room.startInfo?.level]).toEqual(['started', HAI]);
  });

  it('máy chủ phòng không gửi được kết quả bù: khách vẫn bỏ ván cũ, sang ván mới, không bị đưa về sảnh', async () => {
    const { net, A, B, ends } = await nextWhileDead();
    const send = A.sendApp.bind(A);
    A.sendApp = (d, to) => (d.k === 'end' && d.g ? true : send(d, to));
    await outage(net, B, 500);
    expect(ends[1]).toEqual(['next']);
    expect([B.room.phase, B.room.startInfo?.level]).toEqual(['started', HAI]);
    expect(createPartyContext(B)!.info.start.level).toBe(HAI);
  });

  it('khách đã về sảnh, rớt thêm lần nữa đúng lúc chủ bấm ván kế: không lúc nào thấy lại ván cũ', async () => {
    const r = await match(2);
    const [A, B] = r.ss as [S, S];
    r.ctx[0]!.host!.end('win');
    await adv(200);
    r.ctx.forEach((c) => c.close(true));
    await adv(300);
    mute(B);
    expect(A.start(info(2, HAI))).toBe(true);
    await adv(200);
    let old = 0;
    B.subscribe(() => (old += replaying(B, MOT) ? 1 : 0));
    await outage(r.net, B, 500);
    expect(old).toBe(0);
    expect([B.room.phase, B.room.startInfo?.level]).toEqual(['started', HAI]);
  });
});

describe('L-6 (cùng gốc): khách lỡ tin thêm chỗ đúng lúc nối lại', () => {
  it('bé vào giữa ván lúc khách đang đứt: khách nối lại vẫn có đủ chỗ', async () => {
    const { net, ss } = await room(3);
    const [A, B] = ss as [S, S, S];
    ss[2]!.leave();
    await adv(200);
    expect(A.start(info(2, MOT))).toBe(true);
    await adv(300);
    const d = net.make(2, { cap: 3, storage: memory() });
    d.summary = sum();
    mute(B);
    d.join(A.room.code!);
    await adv(300);
    expect(A.addToParty(d.room.me, baseOf(sum()))).toBe(true);
    await adv(300);
    const seats: number[] = [];
    B.onApp((_from, m) => m.k === 'seat' && seats.push(m.i));
    await outage(net, B, 500);
    expect(seats).toContain(2); // chỗ bé mới: cảnh chơi của khách dựng thêm anh hùng từ tin này
    expect(B.room.party).toEqual(A.room.party);
  });
});
