// #66 Đố Vui chơi chung (US-103Q-3 + AC 1-3, 1-4, 1-6, 2-8) qua giao thức thật và máy chuyển tiếp giả.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary, type StartInfo } from '@/net/protocol';
import { lacks, pickNeed } from '@/net/room';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import type { World, WorldOptions } from '@/sim/world';
import { PartyContext } from './context';
import { buildPartyWorld, partyInfoFromSession } from './link';
import { peerCodes, trialModes } from './modes';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const trial = trialModes(content.modes, ['quiz']);
const rules = Object.fromEntries(trial.map((m) => [m.id, { min: m.min, max: m.max }]));
const LV = 5;

/** `flags[i]` = máy bé `i` bật `?quiz`. */
async function lobby(n: number, flags: boolean[] = []) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const sums = Array.from({ length: n }, (_, i) => {
    const c = CLASSES[i % 3]!;
    return SeatSummary.parse({ stats: referenceHeroStats(content, c, LV), weapon: WEAPON[c], shield: i === 0, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, LV) });
  });
  const sessions = sums.map((summary, i) => {
    const on = flags[i] ?? true;
    const s = new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i % 3]!, g: 'm', n: `Be${i}`, lv: LV }, summary, pingMs: 1000, graceMs: 20_000, cap: 6, cls2: true, cls3: true, cls4: true, rules, quests: content.coopQuests, modes: on ? peerCodes(trial, { coop: false, quiz: true }) : [] });
    s.setStarter((party): StartInfo => ({ level: 'gen:forest:aaaa1111', lv: LV, seed: 'do-vui', seats: party.map((seat) => baseOf(sums[sessions.findIndex((x) => x.room.me === seat)]!)) }));
    s.setAutoCount(false);
    return s;
  });
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  sessions[0]!.setPick('forest', undefined, 'f', undefined, 'quiz');
  await flush();
  return { net, sessions };
}

async function match(n: number) {
  const { net, sessions } = await lobby(n);
  expect(sessions[0]!.go()).toBe(true);
  await flush();
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const ctx: PartyContext[] = [];
  const out = new Set<number>();
  const ends: string[][] = sessions.map(() => []);
  const mount = (i: number) => {
    const s = sessions[i]!;
    const info = partyInfoFromSession(s)!;
    const c = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const level = resolveLevel(content, info.start.level, LV, undefined, seats.length).level;
    const opts: WorldOptions = { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, partyCap: 6 };
    ctx[i] = c;
    buildPartyWorld(level, content, opts, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
    c.onEnd((why) => ends[i]!.push(why));
  };
  for (let i = 0; i < n; i++) mount(i);
  await flush();
  const world = (i: number): World => ctx[i]!.host?.attached ?? (ctx[i]!.client as unknown as { mirror: { w: World } }).mirror.w;
  /** `press` = bé (chỉ số máy) giữ nút tương tác trong nhịp đầu. */
  const tick = async (count = 1, press: number[] = []) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) {
        if (out.has(i)) continue;
        const input = t === 0 && press.includes(i) ? { ...idle, interact: true } : idle;
        const h = c.host;
        if (h) {
          if (h.paused) continue;
          const w = world(i);
          w.step(h.inputs(input));
          w.drainEvents();
          h.afterStep();
        } else if (c.client) {
          c.client.frame(50);
          c.client.push(input, false);
        }
      }
      await flush();
    }
  };
  const host = () => ctx.findIndex((c, i) => !out.has(i) && !!c.host);
  /** Đặt anh hùng của máy `i` lên vật `id` (trên World của chủ phòng). */
  const put = (i: number, id: string) => {
    const w = world(host());
    const s = w.level.spawns.find((x) => x.id === id)!;
    const p = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
    const h = w.heroes[ctx[i]!.mySeat]!;
    h.pos = { ...p };
    h.prev = { ...p };
  };
  /** Bé `i` đứng cạnh vật rồi bấm tương tác, qua đúng đường mạng. */
  const use = async (i: number, id: string) => {
    put(i, id);
    await tick(6, [i]);
    await tick(6);
  };
  const state = (i: number) => {
    const w = world(i);
    return { done: [...w.questDone].sort(), q: w.quests.map((q) => q.progress), vals: w.quests.find((q) => q.id === 'mirror')!.vals };
  };
  return { net, sessions, ctx, out, ends, world, tick, use, put, state, host, mount };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe('AC-103Q-1 · chọn Đố Vui ở sảnh', () => {
  it('bé một mình bấm 🚀 vào được (AC-1-6); tin chọn chỉ thêm md, m vẫn là f', async () => {
    const { sessions } = await lobby(1);
    const s = sessions[0]!;
    expect(s.room.picks[s.room.me]).toMatchObject({ md: 'quiz', m: 'f' });
    expect([s.canStart, s.go()]).toEqual([true, true]);
    await flush();
    expect(s.room.startInfo!.level).toBe('quiz:crystal_mine:do-vui');
    expect(s.room.startInfo!.seats).toHaveLength(1);
  });
  it('một bạn không có mã `quiz` (bản cũ / cờ tắt): đội trưởng không bắt đầu được (AC-1-4)', async () => {
    const { sessions } = await lobby(3, [true, true, false]);
    const room = sessions[0]!.room;
    expect(pickNeed(room)).toBe('quiz');
    expect(room.members.filter((m) => lacks(room, m, 'quiz'))).toHaveLength(1);
    expect(sessions[0]!.go()).toBe(false);
    expect(sessions[0]!.room.phase).toBe('lobby');
  });
});

describe('AC-103Q-3 · đội 2–6 bé', () => {
  it.each([2, 6])('%i bé: cùng một phòng; bé nào bấm cũng được; mọi máy giống nhau trong ≤ 1 s (AC-3-1, 3-2)', async (n) => {
    const m = await match(n);
    expect(m.sessions.map((s) => s.room.startInfo!.level)).toEqual(Array(n).fill('quiz:crystal_mine:do-vui'));
    expect(m.world(0).heroes).toHaveLength(n);
    await m.use(n - 1, 'rotor1');
    await m.use(n - 1, 'rotor1');
    await m.use(1, 'node1');
    expect(m.state(0)).toMatchObject({ done: ['node1', 'rotor1'], q: [1, 1] });
    for (let i = 1; i < n; i++) expect(m.state(i), `máy ${i}`).toEqual(m.state(0));
    // Bấm sai: đèn tắt trên MỌI máy.
    await m.use(0, 'node3');
    for (let i = 0; i < n; i++) expect(m.state(i), `máy ${i}`).toMatchObject({ done: ['rotor1'], q: [1, 0] });
  });

  it('bạn rớt mạng: tiến độ giữ, cổng không chờ, đội vẫn thắng (AC-3-3)', async () => {
    const m = await match(3);
    await m.use(0, 'rotor1');
    await m.use(0, 'rotor1');
    m.net.down = true;
    [...m.net.rooms.values()][0]!.members.get(m.sessions[2]!.room.me)!.sock!.drop();
    m.out.add(2);
    await flush();
    await m.tick(10);
    expect(m.state(0).q).toEqual([1, 0]);
    for (const id of ['rotor2', 'rotor2', 'rotor2', 'node1', 'node2', 'node3']) await m.use(1, id);
    m.put(0, 'exit1');
    m.put(1, 'exit1');
    await m.tick(2);
    expect(m.world(0).exitSealed).toBe(false);
    expect(m.world(0).allAtExit()).toBe(true);
  });

  it('bé nối lại / vào muộn thấy đúng gương đã khoá và đèn đang bật (AC-3-4)', async () => {
    const m = await match(2);
    m.net.down = true;
    [...m.net.rooms.values()][0]!.members.get(m.sessions[1]!.room.me)!.sock!.drop();
    m.out.add(1);
    await flush();
    await m.use(0, 'rotor1');
    await m.use(0, 'rotor1');
    await m.use(0, 'node1');
    m.net.down = false;
    m.out.clear();
    await vi.advanceTimersByTimeAsync(5000);
    await flush();
    await m.tick(40);
    expect(m.state(1)).toMatchObject({ done: ['node1', 'rotor1'], q: [1, 1] });
    expect(m.state(1)).toEqual(m.state(0));
  });

  it('chủ phòng rời giữa ván: chuyển chủ, chủ mới giữ câu đố và giải tiếp được, không «đội nghỉ» (AC-3-5)', async () => {
    const m = await match(3);
    await m.use(1, 'rotor1');
    await m.use(1, 'rotor1');
    await m.use(1, 'node1');
    m.sessions[0]!.leave(true);
    m.out.add(0);
    await flush();
    await m.tick(40);
    const h = m.host();
    expect(h).toBeGreaterThan(0);
    expect(m.state(h)).toMatchObject({ done: ['node1', 'rotor1'], q: [1, 1] });
    await m.use(h, 'node2');
    await m.use(h, 'node3');
    for (const i of [1, 2]) expect(m.state(i)).toMatchObject({ q: [1, 3] });
    expect([m.ends[1], m.ends[2]]).toEqual([[], []]);
  });

  it('hai máy cùng bấm một đèn đúng: ghi một lần trên mọi máy, đèn không tắt', async () => {
    const m = await match(2);
    m.put(0, 'node1');
    m.put(1, 'node1');
    await m.tick(6, [0, 1]);
    await m.tick(6);
    for (const i of [0, 1]) expect(m.state(i), `máy ${i}`).toMatchObject({ done: ['node1'], q: [0, 1] });
  });

  it('chủ phòng rớt mạng giữa ván: chuyển chủ, ván tiếp tục, không «đội nghỉ»', async () => {
    const m = await match(3);
    await m.use(1, 'node1');
    m.net.down = true;
    [...m.net.rooms.values()][0]!.members.get(m.sessions[0]!.room.me)!.sock!.drop();
    m.out.add(0);
    await flush();
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    await m.tick(40);
    const h = m.host();
    expect(h).toBeGreaterThan(0);
    expect([m.ends[1], m.ends[2]]).toEqual([[], []]);
    await m.use(h, 'node2');
    for (const i of [1, 2]) expect(m.state(i)).toMatchObject({ done: ['node1', 'node2'], q: [0, 2] });
  });

  it('thắng: cả đội nhận tin kết ván; 🔁 mở lại phòng ở trạng thái đầu (AC-2-7, 2-8)', async () => {
    const m = await match(2);
    for (const id of ['rotor1', 'rotor1', 'rotor2', 'rotor2', 'rotor2', 'node1', 'node2', 'node3']) await m.use(0, id);
    m.ctx[0]!.host!.end('win');
    await flush();
    expect(m.ends[1]).toEqual(['win']);
    await flush();
    expect(m.sessions[0]!.room.phase).toBe('lobby');
    expect(m.sessions[0]!.replayHold('quiz')).toBe(true);
    await flush();
    for (const s of m.sessions) expect(s.room.startInfo!.level).toMatch(/^quiz:crystal_mine:/);
    m.mount(0);
    expect([m.world(0).questDone.size, m.world(0).exitSealed]).toEqual([0, true]);
  });
});
