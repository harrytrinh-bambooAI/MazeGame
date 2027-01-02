// K-260101-347 (soát K-328): bé về lại phòng sau khi đổi chủ vẫn đủ chiêu / đồ / nghề; số ảnh đầy đủ; đèn bật sai.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { kitCombat, kitSkillsOf } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary, type AppMsg } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { engineLoadoutOf } from '@/sim/engines/lanes';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT } from '@/sim/types';
import type { World } from '@/sim/world';
import { PartyContext } from './context';
import { buildPartyWorld, partyCoop, partyInfoFromSession, partyWorldCap } from './link';
import { baseOf, enginesForParty, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LEVEL = 'gen:forest:abc12345';
const LV = 5;
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

/** Đội `n` bé: ghế 0 là đội trưởng, ghế 1 là «B» (bé sẽ tải lại). `oldSeat` = máy không có cờ `coop`. */
async function team(n: number, oldSeat = -1, levelId = LEVEL, first = n) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const sums = [...Array(n).keys()].map((i) => {
    const c = CLASSES[i % 3]!;
    const sum = SeatSummary.parse({ stats: referenceHeroStats(content, c, LV), weapon: WEAPON[c], shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, LV) });
    if (i !== oldSeat) sum.eng = engineLoadoutOf(content, c, {}) as never;
    sum.skills = Object.fromEntries(kitSkillsOf(content, c).slice(0, 3).map((k, j) => [['K', 'L', 'SPACE'][j]!, { ...k, key: ['K', 'L', 'SPACE'][j]! }])) as never;
    return sum;
  });
  const stores = sums.map(() => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  });
  const page = (i: number) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i % 3]!, g: 'm', n: `B${i}`, lv: LV }, summary: sums[i]!, storage: stores[i]!, pingMs: 1000, graceMs: 150_000, coop: i !== oldSeat, ...(n > 3 ? { cap: n } : {}) });
  const ss = sums.map((_, i) => page(i));
  /** Số tin kết ván mỗi máy nhận. */
  const ends = sums.map(() => 0);
  ss[0]!.create();
  await flush();
  for (const s of ss.slice(1, first)) {
    s.join(ss[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  expect(ss[0]!.start({ level: levelId, lv: LV, seed: 'hai-den', seats: sums.slice(0, first).map(baseOf) })).toBe(true);
  await flush();
  const ctx: PartyContext[] = [];
  const out = new Set<number>();
  /** Như `createPartyContext` + `MazeScene.makeWorld`. */
  const mount = (i: number) => {
    const s = ss[i]!;
    const info = partyInfoFromSession(s)!;
    const c = (ctx[i] = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), { now: () => now.t }));
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const level = resolveLevel(content, levelId, LV, undefined, seats.length).level;
    const engines = c.isHost ? enginesForParty(content, c.sums, info.party, s.room) : null;
    buildPartyWorld(level, content, { ...(engines ? { engines } : {}), seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, partyCap: partyWorldCap(s.room), ...(s.party6 ? { party6: true } : {}), ...(partyCoop(info, s.room, s.coop) ? { coopQuests: true } : {}) }, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
  };
  for (let i = 0; i < first; i++) mount(i);
  await flush();
  const world = (i: number): World => ctx[i]!.host?.attached ?? (ctx[i]!.client as unknown as { mirror: { w: World } }).mirror.w;
  const tick = async (count = 20) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) {
        if (out.has(i)) continue;
        if (c.host) {
          if (c.host.paused) continue;
          const w = world(i);
          for (const h of w.heroes) h.iframesUntil = 1e12;
          w.step(c.host.inputs(NO_INPUT));
          w.drainEvents();
          c.host.afterStep();
        } else if (c.client) {
          c.client.frame(50);
          c.client.push(NO_INPUT, false);
        }
      }
      await flush();
    }
  };
  await tick();
  const hostAt = () => ctx.findIndex((c, i) => c.isHost && !out.has(i));
  const drop = async (i: number) => {
    net.down = true;
    [...net.rooms.values()][0]!.members.get(ss[i]!.room.me)!.sock!.drop();
    await flush();
    out.add(i);
  };
  /** Chủ phòng nhận bé `i` vào giữa ván. */
  const join = async (i: number) => {
    const h = hostAt();
    net.down = false;
    ss[i]!.join(ss[h]!.room.code!);
    await flush();
    expect(ctx[h]!.host!.addMember(ss[i]!.room.me, seatFromSummary(sums[i]!), baseOf(sums[i]!), sums[i]!)).toBe(true);
    await flush();
    mount(i);
    out.delete(i);
    await tick(10);
  };
  /** Mất sóng mà trang còn mở: sau `ms` tự nối lại. */
  const blip = async (i: number, ms: number) => {
    ss[i]!.conn.rest(ms);
    await flush();
    await tick(3);
  };
  const time = async (ms: number) => {
    await vi.advanceTimersByTimeAsync(ms);
    await flush();
    await tick(20);
  };
  /** Bé `i` (anh hùng `seat`) tự lái 4 giây: quãng xa nhất anh hùng đi được trên World chủ. */
  const walk = async (i: number, seat: number) => {
    const h = hostAt();
    const w = world(h);
    const from = { ...w.heroes[seat]!.pos };
    let far = 0;
    for (let k = 0; k < 80; k++) {
      now.t += 50;
      const a = (k / 20) | 0;
      ctx[i]!.client?.frame(50);
      ctx[i]!.client?.push({ ...NO_INPUT, mx: [1, -1, 0, 0][a]!, my: [0, 0, 1, -1][a]! }, false);
      await flush();
      for (let j = 0; j < 3; j++) {
        w.step(ctx[h]!.host!.inputs(NO_INPUT));
        ctx[h]!.host!.afterStep();
      }
      far = Math.max(far, Math.hypot(w.heroes[seat]!.pos.x - from.x, w.heroes[seat]!.pos.y - from.y));
    }
    return far;
  };
  const ops = {
    join,
    blip,
    time,
    walk,
    net,
    /** Mất mạng hẳn (trang không tự nối lại), như điện thoại tắt màn hình. */
    off: async (i: number) => {
      await drop(i);
      ss[i]!.conn.stop();
      await vi.advanceTimersByTimeAsync(2100);
      await flush();
      await tick(3);
    },
    drop: async (...is: number[]) => {
      for (const i of is) await drop(i);
      await tick(3);
    },
    leave: async (...is: number[]) => {
      for (const i of is) {
        out.add(i);
        ctx[i]!.close();
        ss[i]!.leave();
        await flush();
      }
      await tick(3);
    },
    /** Trang cũ chết (không `bye`), trang mới bấm «Về đội» bằng chỗ đã lưu. */
    reload: async (i: number) => {
      const old = ss[i]!;
      const ws = (old.conn as unknown as { ws: { drop(): void; onclose: unknown } | null }).ws;
      if (ws) {
        ws.onclose = null;
        ws.drop();
      }
      (old.conn as unknown as { ws: null }).ws = null;
      old.conn.stop();
      await flush();
      net.down = false;
      const s = (ss[i] = page(i));
      s.onApp((_, d) => void (d.k === 'end' && ends[i]!++));
      out.add(i);
      expect(s.rejoinSaved()).toBe(true);
      // Đang là chủ phòng mà tải lại thì phải vắng mặt ~17 s cho relay chuyển quyền rồi mới vào lại.
      for (let t = 0; t < 60 && !(t >= 10 && s.room.startInfo); t++) {
        await vi.advanceTimersByTimeAsync(500);
        await flush();
      }
      out.delete(i);
      if (s.room.phase !== 'started') return void (await tick(5));
      mount(i);
      await tick(40);
    },
    /** Đội trưởng đương nhiệm rớt (hay rời): quá hạn thì relay chuyển quyền. */
    dropHost: async () => {
      await drop(hostAt());
      await vi.advanceTimersByTimeAsync(2100);
      await flush();
      await tick(10);
    },
    leaveHost: async () => {
      await ops.leave(hostAt());
      await tick(10);
    },
    /** Mọi máy đang rớt có mạng lại. */
    back: async () => {
      net.down = false;
      for (const i of [...out]) if (ss[i]!.room.phase === 'started') out.delete(i);
      await vi.advanceTimersByTimeAsync(5000);
      await flush();
      await tick(40);
    },
  };
  return { ...ops, tick, hostAt, world, ctx, ss, ends, sums };
}

const look = (w: World) => ({
  chieu: w.heroes.map((h) => Object.values(h.skills ?? {}).map((s) => s?.id ?? '?')),
  may: w.engines ? w.engines.lanes.map((l) => l?.kind ?? '-') : 'TAT',
  chiso: w.heroes.map((h) => [h.atk, h.def, h.maxHp, h.maxMana, h.basicMul, h.weapon, h.hasShield]),
  quai: w.creep ? [w.creep.heroHit, w.creep.heroHp, w.creep.heroDef] : null,
});
/** Bé ghế `i` bấm chiêu K trên World chủ. */
function cast(w: World, i: number) {
  const h = w.heroes[i]!;
  h.mana = h.maxMana;
  h.cooldownUntil = { K: 0, L: 0, SPACE: 0 } as never;
  w.drainEvents();
  w.step(w.heroes.map((_, k) => ({ ...NO_INPUT, skill: k === i ? 'K' : null }) as never));
  return w.drainEvents().some((e) => e.type === 'skillCast');
}

describe('K-347', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it.each([3, 6])('C-1: đội %i bé, C mất mạng → B tải lại → chủ rớt → C về: C đủ chiêu, đồ, nghề; cỗ máy cả đội còn', async (n) => {
    const t = await team(n);
    const dau = look(t.world(0));
    await t.off(2);
    await t.reload(1);
    await t.dropHost();
    await t.reload(2);
    await t.tick(20);
    const w = t.world(t.hostAt());
    expect(look(w)).toEqual(dau);
    expect(cast(w, 2)).toBe(true);
  });

  it('C-1: B lên chủ, C về rồi chủ cũ cũng tải lại về: đủ cả ba', async () => {
    const t = await team(3);
    const dau = look(t.world(0));
    await t.off(2);
    await t.reload(1);
    await t.off(0);
    await t.reload(2);
    await t.reload(0);
    await t.tick(20);
    expect(look(t.world(t.hostAt()))).toEqual(dau);
  });

  it('C-1: C rời hẳn → B tải lại → chủ rớt: cỗ máy của các bé còn lại vẫn chạy', async () => {
    const t = await team(3);
    await t.leave(2);
    await t.reload(1);
    await t.dropHost();
    const w = t.world(t.hostAt());
    expect(w.engines?.lanes[1]?.kind).toBe('spread');
  });

  it('phòng có máy không có cỗ máy: vắng nó rồi đổi chủ, cỗ máy vẫn tắt như lúc Bắt đầu', async () => {
    const t = await team(3, 2);
    expect(t.world(0).engines).toBeNull();
    await t.off(2);
    await t.reload(1);
    await t.dropHost();
    expect(t.world(t.hostAt()).engines).toBeNull();
    await t.reload(2);
    await t.tick(20);
    expect(t.world(t.hostAt()).engines).toBeNull();
    expect(cast(t.world(t.hostAt()), 2)).toBe(true);
  });

  it('chủ mới chưa biết máy bạn vắng: bạn chào lại thì vẫn được gửi kết quả ván đã xong', async () => {
    const t = await team(3);
    await t.off(2);
    await t.reload(1);
    await t.dropHost();
    t.ctx[t.hostAt()]!.host!.end('win');
    await flush();
    await t.reload(2);
    await t.tick(5);
    expect(t.ends[2]).toBeGreaterThan(0);
  });

  it('V-1: ảnh thay đổi bị chia đúng lúc tới hạn ảnh đầy đủ: phần đầy đủ mang số mới nhất', async () => {
    const t = await team(2);
    const host = t.ctx[0]!.host!;
    const w = t.world(0);
    const e = Object.fromEntries(Array.from({ length: 220 }, (_, i) => [i, { x: 100 + i, y: 200, hp: 12345, mh: 12345, note: 'x'.repeat(60) }]));
    Object.assign(w, { netSnapshot: () => ({ tick: w.tick, t: w.time, e }), netFull: () => ({ tick: w.tick, t: w.time, full: 1, e }) });
    const sent: Extract<AppMsg, { k: 'snap' }>[] = [];
    t.ss[0]!.sendApp = (d) => (d.k === 'snap' && sent.push(d), true);
    (host as unknown as { lastFullAt: number; ticks: number }).lastFullAt = -1e9;
    for (let i = 0; i < 6; i++) host.afterStep();
    const ns = sent.map((d) => d.n);
    expect(sent.filter((d) => !d.full).length).toBeGreaterThan(2); // ảnh thay đổi thật sự bị chia
    expect(ns).toEqual([...ns].sort((a, b) => a - b)); // không tin nào mang số lùi
  });

  it('V-3: bật đèn sai thứ tự thì máy khách cũng tắt đèn', async () => {
    const id = 'MQ05-04';
    const region = content.storyById.get(id)!.region;
    const t = await team(2, -1, `gen:${region}:k328|s=${id}`);
    const w = t.world(0);
    const nodes = w.level.spawns.filter((s) => s.kind === 'node').sort((a, b) => Number(a.data!['order']) - Number(b.data!['order']));
    const q = w.quests.find((x) => x.id === nodes[0]!.questId)!;
    for (const other of w.quests) {
      if (other === q) break;
      other.progress = other.target;
      (other as { done: boolean }).done = true;
    }
    const press = async (node: string) => {
      const s = w.level.spawns.find((x) => x.id === node)!;
      const h = w.heroes[0]!;
      h.pos = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
      h.prev = { ...h.pos };
      h.iframesUntil = 1e12;
      w.step(w.heroes.map(() => NO_INPUT));
      w.step(w.heroes.map((_, i) => ({ ...NO_INPUT, interact: i === 0 })));
      await t.tick(20);
    };
    const lit = (x: World) => nodes.filter((s) => x.questDone.has(s.id)).length;
    await press(nodes[0]!.id);
    expect([lit(w), lit(t.world(1))]).toEqual([1, 1]);
    await press(nodes[2]!.id);
    expect([lit(w), lit(t.world(1))]).toEqual([0, 0]);
  });

  // K-260101-369 (soát K-357)
  it('C-2: C mất sóng (trang còn mở), B vào giữa ván rồi lên chủ: C về thấy B và đi được', async () => {
    const t = await team(3, -1, LEVEL, 2);
    await t.blip(1, 20_000);
    await t.join(2);
    await t.off(0);
    await t.time(2100);
    t.net.down = false;
    await t.time(25_000);
    expect(t.world(1).heroes.length).toBe(3);
    expect(t.ctx[1]!.info.party).toEqual(t.ctx[2]!.info.party);
    expect(await t.walk(1, 1)).toBeGreaterThan(60);
  });

  it('V-5: đội 4 bé, D vào lúc C mất sóng, B tải lại rồi lên chủ: C về thấy D', async () => {
    const t = await team(4, -1, LEVEL, 3);
    await t.blip(2, 90_000);
    await t.join(3);
    await t.reload(1);
    await t.off(0);
    await t.time(2100);
    t.net.down = false;
    await t.time(95_000);
    expect(t.world(2).heroes.length).toBe(4);
    expect(t.ctx[2]!.info.party).toEqual(t.ctx[1]!.info.party);
    expect(await t.walk(2, 2)).toBeGreaterThan(60);
  });

  it.each(['bé vào giữa ván', 'quái bị thương'])('V-4: %s, đổi chủ, bạn vắng về: quái đang sống giữ nguyên máu và sức đánh', async (mode) => {
    const late = mode === 'bé vào giữa ván';
    const t = await team(3, -1, LEVEL, late ? 2 : 3);
    const than = (x: World) => x.enemies.filter((e) => e.alive).map((e) => [e.uid, Math.round(e.hp), e.maxHp, e.atk]);
    if (late) await t.join(2);
    else t.world(0).enemies.forEach((e, i) => i % 2 && (e.hp = Math.round(e.maxHp * 0.4)));
    await t.tick(5);
    const vang = late ? 1 : 2;
    const taiLai = late ? 2 : 1;
    await t.off(vang);
    await t.reload(taiLai);
    await t.dropHost();
    const w = t.world(t.hostAt());
    const truoc = than(w);
    expect(truoc.length).toBeGreaterThan(0);
    await t.reload(vang);
    await t.tick(20);
    expect(than(w)).toEqual(truoc);
  });

  it('Th-5: chủ mới vừa tải lại tô màu theo ghế phòng như máy khác, cả khi bạn còn vắng', async () => {
    const t = await team(3);
    const mau = [...t.ctx[0]!.lookParty];
    await t.off(2);
    await t.reload(1);
    await t.dropHost();
    expect(t.ctx[t.hostAt()]!.lookParty).toEqual(mau);
  });
});
