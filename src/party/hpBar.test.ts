// K-251231-976 · thanh máu quái và trùm ở máy khách phải đúng như máy chủ phòng.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RAW_CONTENT, buildContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = buildContent(RAW_CONTENT);
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
type Cls = (typeof CLASSES)[number] | 'beastmaster';
const NAMES = ['Bơ', 'Sữa', 'Kem'];
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand', beastmaster: 'whistle' } as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

async function rig(level: string, lv: number, n: number, classes: readonly Cls[] = CLASSES) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = classes.slice(0, n).map((c, i) =>
    SeatSummary.parse({
      stats: referenceHeroStats(content, c, lv),
      weapon: WEAPON[c],
      shield: i === 0,
      pet: null,
      skills: {},
      gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] },
      potionPct: 0.35,
      kit: kitCombat(content, c, lv),
    }),
  );
  const sessions = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: classes[i]!, g: 'm', n: NAMES[i]!, lv }, summary, pingMs: 1000, graceMs: 20_000, cls2: true, cls3: true, cls4: true }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const start = { level, lv, seed: 'rehost-seed', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const ctx = sessions.map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
  });
  // Đúng tuỳ chọn như `MazeScene.makeWorld` ở ván chơi chung.
  const worlds = ctx.map((c) => {
    const party = start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const w = new World(resolveLevel(content, level, lv, undefined, n).level, content, { seed: start.seed, party, foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true });
    if (c.host) c.host.attach(w);
    else c.client!.attach(w);
    return w;
  });
  await flush();
  const out = new Set<number>();
  const tick = async (count = 1) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      ctx.forEach((c, i) => {
        if (out.has(i)) return;
        const h = c.host;
        if (h) {
          if (h.paused) return;
          worlds[i]!.step(h.inputs(idle));
          worlds[i]!.drainEvents();
          h.afterStep();
        } else if (c.client) {
          c.client.frame(50);
          c.client.push(idle, false);
        }
      });
      await flush();
    }
  };
  await tick(20);
  const sock = (i: number) => [...net.rooms.values()][0]!.members.get(sessions[i]!.room.me)!.sock!;
  /** Máy `i` mất mạng quá ân hạn chủ phòng, chưa nối lại. */
  const leave = async (i: number) => {
    net.down = true;
    sock(i).drop();
    await flush();
    out.add(i);
    await vi.advanceTimersByTimeAsync(2100);
    await tick(10);
  };
  const back = async () => {
    net.down = false;
    const gone = [...out];
    out.clear();
    await vi.advanceTimersByTimeAsync(4000);
    await flush();
    await tick(30);
    for (const i of gone) expect(ctx[i]!.session.connState).toBe('open');
  };
  const blip = async (i: number) => {
    await leave(i);
    await back();
  };
  const hostIdx = () => ctx.findIndex((c, i) => c.isHost && !out.has(i));
  return { ctx, worlds, sessions, tick, blip, leave, back, hostIdx };
}


const lvOf = (r: string) => content.regionById.get(r)!.levelRange![1];
/** Mọi quái sống + trùm trên máy khách lệch gì so với máy chủ phòng. `bar` = lệch lớn nhất của tỉ lệ thanh máu (điểm %). */
function diff(h: World, c: World) {
  const mine = new Map(c.enemies.map((e) => [e.uid, e]));
  const out = { n: 0, elite: 0, missing: 0, maxOff: 0, eliteMaxOff: 0, hpOff: 0, over: 0, bar: 0, maxGap: 0, boss: '-' };
  for (const e of h.enemies) {
    if (!e.alive) continue;
    out.n++;
    if (e.elite) out.elite++;
    const m = mine.get(e.uid);
    if (!m) { out.missing++; continue; }
    if (m.maxHp !== e.maxHp) { out.maxOff++; if (e.elite) out.eliteMaxOff++; out.maxGap = Math.max(out.maxGap, Math.abs(m.maxHp - e.maxHp)); }
    if (Math.round(m.hp) !== Math.round(e.hp)) out.hpOff++;
    if (m.hp > m.maxHp) out.over++;
    out.bar = Math.max(out.bar, Math.round(1000 * Math.abs(Math.min(1, m.hp / m.maxHp) - e.hp / e.maxHp)) / 10);
  }
  if (h.boss) out.boss = `${Math.round(h.boss.hp)}/${h.boss.maxHp} vs ${Math.round(c.boss!.hp)}/${c.boss!.maxHp}`;
  return out;
}
// Màn thường, màn có quái tinh anh (theo nhiệm vụ), phòng trùm.
const LEVELS = ['gen:forest:sz0', 'gen:sun_moon_castle:sz0', 'gen:forest:sz0|s=SQ-BUON-01', 'gen:mist_swamp:sz0|s=MQ05-04', 'gen:sun_moon_castle:sz0|s=MQ10-02', 'boss:forest', 'boss:sun_moon_castle'];
// Tổ hai bé có và không có Cung (Cung không đổi theo nghề + chiêu mốc nên che mất chênh).
const TEAMS: Cls[][] = [['guardian', 'mage'], ['guardian', 'mage', 'ranger'], ['guardian', 'mage', 'mage']];

describe('K-251231-976 thanh máu quái ở máy khách', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(LEVELS.flatMap((l) => TEAMS.map((t) => [l, t.length, t] as const)))('%s · tổ %i bé %j: máu / máu tối đa của mọi quái và trùm giống chủ phòng', async (level, n, team) => {
    const region = level.split(':')[1]!.split('|')[0]!;
    const r = await rig(level, lvOf(region), n, team);
    const h = r.worlds[0]!;
    // Đánh dở một nửa số quái (và trùm) còn 60 %, nửa kia để nguyên (chủ phòng không gửi `hp` cho con chưa bị đụng).
    for (const e of h.enemies) if (e.alive && e.uid % 2) e.hp = Math.round(e.maxHp * 0.6);
    if (h.boss) h.boss.hp = Math.round(h.boss.maxHp * 0.6);
    await r.tick(30);
    const got = r.worlds.slice(1).map((c) => diff(h, c));
    process.stdout.write(`MEASURE ${level} n=${n} ${JSON.stringify(got)}\n`);
    for (const d of got) {
      expect([d.missing, d.maxOff, d.hpOff]).toEqual([0, 0, 0]);
      if (h.boss) expect(d.boss.split(' vs ')[1]).toBe(d.boss.split(' vs ')[0]);
    }
  });
});

// K-260101-01 (lỗi B4 của Ben): chủ phòng mới là máy 0.9.6 (không gửi `eh`) thì máy khách không giữ máu tối đa của chủ cũ.
describe('K-260101-01 chủ phòng mới không gửi máu tối đa', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('máu tối đa và thanh máu quái còn nguyên trở về số lúc dựng màn', async () => {
    const r = await rig('gen:sun_moon_castle:sz0', lvOf('sun_moon_castle'), 3, ['guardian', 'mage', 'mage']);
    const guest = r.worlds[2]!;
    const built = new Map(new World(resolveLevel(content, 'gen:sun_moon_castle:sz0', lvOf('sun_moon_castle'), undefined, 3).level, content, { seed: 'rehost-seed', party: r.worlds[1]!.heroes.map((_, k) => seatFromBase(baseOf(r.ctx[0]!.sums[k]!))), foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true }).enemies.map((e) => [e.uid, e.maxHp]));
    // Phải có chênh thật thì bài mới có nghĩa.
    expect(guest.enemies.some((e) => built.has(e.uid) && e.maxHp !== built.get(e.uid))).toBe(true);
    const old = r.sessions[1]!;
    const send = old.sendApp.bind(old);
    old.sendApp = (d, to) => {
      if (d.k === 'snap') delete (d.d as { eh?: unknown }).eh; // như 0.9.6
      return send(d, to);
    };
    await r.leave(0);
    expect(r.hostIdx()).toBe(1);
    await r.tick(40);
    const off = guest.enemies.filter((e) => e.alive && built.has(e.uid) && e.maxHp !== built.get(e.uid));
    expect(off.map((e) => e.uid)).toEqual([]);
    expect(guest.enemies.filter((e) => e.alive && e.hp < e.maxHp).length).toBe(0); // quái còn nguyên hiện đầy máu
  });

  it('ảnh đầy đủ của chủ phòng mang cả máu tối đa của quái đang chờ hồi sinh', async () => {
    const r = await rig('gen:sun_moon_castle:sz0', lvOf('sun_moon_castle'), 2, ['guardian', 'mage']);
    const h = r.worlds[0]!;
    const e = h.enemies.find((x) => x.alive)!;
    e.state = 'dead';
    const eh = h.netFull().eh!;
    expect(Object.values(eh).flat()).toContain(e.uid);
  });
});
