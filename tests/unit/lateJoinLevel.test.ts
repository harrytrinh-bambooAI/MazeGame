// K-260101-10: bé vào giữa ván dựng đúng mê cung của chủ phòng (số người LÚC BẮT ĐẦU), giữ đúng sau đổi chủ, rời rồi vào lại, mất mạng rồi nối lại.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { RAW_CONTENT, buildContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession, SAVED_SEAT_KEY } from '@/net/session';
import { PartyContext } from '@/party/context';
import * as link from '@/party/link';
import { splitSnap } from '@/party/snapSplit';
import { baseOf, coopForParty, seatFromBase, seatFromSummary } from '@/party/summary';
import type { HeroInput, SimEvent } from '@/sim/types';
import type { World, WorldOptions } from '@/sim/world';
import { genArgsFor } from '@/game/mazeGen/asyncLevel';
import { resolveArgs } from '@/game/mazeGen/levelWire';

const content = buildContent(RAW_CONTENT);
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LV = 40;
const REGIONS = ['forest', 'sun_moon_castle'];
const SEEDS = Array.from({ length: 10 }, (_, i) => `gen:${REGIONS[i % 2]}:late${i}`);
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

/** Băm màn: tường + mọi vật đặt trên màn (ô quái, rương, khoá, cửa, đích…) + hợp đồng. */
function levelHash(w: World): string {
  const l = w.level;
  const s = JSON.stringify([l.grid.w, l.grid.h, Array.from({ length: l.grid.w * l.grid.h }, (_, i) => (l.grid.isSolid(i % l.grid.w, Math.floor(i / l.grid.w)) ? 1 : 0)).join(''), l.spawns, l.quests]);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return `${l.grid.w}x${l.grid.h} ${l.spawns.length} ${(h >>> 0).toString(16)}`;
}

/** localStorage của một máy; `blocked` = trình duyệt chặn bộ nhớ (mọi lệnh đều ném). */
const memStore = (blocked = false) => {
  const data = new Map<string, string>();
  const deny = () => {
    if (blocked) throw new Error('SecurityError');
  };
  return {
    data,
    getItem: (k: string) => (deny(), data.get(k) ?? null),
    setItem: (k: string, v: string) => (deny(), void data.set(k, v)),
    removeItem: (k: string) => (deny(), void data.delete(k)),
  };
};

async function rig(levelId: string, blocked = false) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.map((c, i) =>
    SeatSummary.parse({ stats: referenceHeroStats(content, c, LV), weapon: WEAPON[c], shield: i === 0, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, LV) }),
  );
  const stores = [0, 1, 2].map(() => memStore(blocked));
  const newSession = (i: number) => new LanSession({ storage: stores[i]!, url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary: sums[i]!, pingMs: 1000, graceMs: 20_000, cls2: true, cls3: true, cls4: true, coop: true });
  const sessions = [0, 1, 2].map(newSession);
  sessions[0]!.create();
  await flush();
  sessions[1]!.join(sessions[0]!.room.code!);
  await flush();
  sessions[1]!.setReady(true);
  await flush();
  expect(sessions[0]!.start({ level: levelId, lv: LV, seed: 'late-seed', seats: sums.slice(0, 2).map(baseOf) })).toBe(true);
  await flush();
  const ctx: PartyContext[] = [];
  const worlds: World[] = [];
  /** Như `createPartyContext` + `MazeScene.makeWorld`; tham số dựng màn lấy từ `genArgsFor` thật. */
  const enter = (i: number) => {
    const s = sessions[i]!;
    const info = link.partyInfoFromSession(s)!;
    const c = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const app = { party: c, service: { view: () => ({ character: { level: LV } }) } } as unknown as App;
    const level = resolveArgs(content, genArgsFor(app, 'x', levelId)!).level;
    // Mã nền chưa có `partyCoop` — giữ lại để chạy được bài đỏ.
    const coopFn = (link as Record<string, unknown>)['partyCoop'] as typeof link.partyCoop | undefined;
    const coop = coopFn ? coopFn(info, s.room, s.coop) : coopForParty(info.party, s.room, s.coop);
    const opts: WorldOptions = { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true, ...(coop ? { coopQuests: true } : {}) };
    ctx[i] = c;
    worlds[i] = link.buildPartyWorld(level, content, opts, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
  };
  enter(0);
  enter(1);
  await flush();
  const out = new Set<number>();
  /** Mã nền: MazeScene tự đưa sự kiện vào Thẻ Đội; mã mới: dây nối tự đếm (giữ nhánh cũ để chạy được bài đỏ). */
  const sceneNote = (c: PartyContext, evs: SimEvent[]) => {
    if (!('tally' in c.link)) for (const ev of evs) c.tally.note(ev);
  };
  const tick = async (count = 1) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) {
        if (!c || out.has(i)) continue;
        const w = worlds[i]!;
        if (c.host) {
          if (c.host.paused) continue;
          for (const hero of w.heroes) hero.iframesUntil = 1e12;
          w.step(c.host.inputs(idle));
          const evs = w.drainEvents();
          c.host.afterStep();
          sceneNote(c, evs);
        } else if (c.client) {
          sceneNote(c, c.client.frame(50));
          c.client.push(idle, false);
        }
      }
      await flush();
    }
  };
  await tick(10);
  const sock = (i: number) => [...net.rooms.values()][0]!.members.get(sessions[i]!.room.me)!.sock!;
  const drop = async (i: number) => {
    net.down = true;
    sock(i).drop();
    await flush();
    out.add(i);
    await vi.advanceTimersByTimeAsync(2100);
    net.down = false;
    await tick(10);
  };
  const back = async () => {
    const gone = [...out];
    out.clear();
    await vi.advanceTimersByTimeAsync(4000);
    await flush();
    await tick(30);
    for (const i of gone) expect(ctx[i]!.session.connState).toBe('open');
  };
  const hostIdx = () => ctx.findIndex((c, i) => c?.isHost && !out.has(i));
  /** Bé ở máy `i` vào giữa ván, đúng đường của `partyInvite`. */
  const midjoin = async (i = 2) => {
    sessions[i]!.join(sessions[hostIdx()]!.room.code!);
    await flush();
    const h = ctx[hostIdx()]!;
    const m = h.session.room.members.find((x) => x.seat === sessions[i]!.room.me)!;
    expect(h.host!.addMember(m.seat, seatFromSummary(m.sum!), baseOf(m.sum!), m.sum)).toBe(true);
    await flush();
    enter(i);
    await tick(30);
  };
  /** Bé ở máy `i` rời hẳn phòng. */
  const quit = async (i: number) => {
    ctx[i]!.close();
    delete ctx[i];
    await flush();
    await tick(10);
  };
  /** Mọi máy đang chơi: cùng màn với chủ phòng đầu, cùng rương / khoá trên bản đồ, cùng cờ hợp đồng đội. */
  const same = (expected: string) => {
    const h = worlds[hostIdx()]!;
    for (const [i, c] of ctx.entries()) {
      if (!c || out.has(i)) continue;
      const w = worlds[i]!;
      expect(levelHash(w), `màn máy ${i}`).toBe(expected);
      expect(w.chests.map((x) => [x.spawn.id, x.spawn.tx, x.spawn.ty]), `rương máy ${i}`).toEqual(h.chests.map((x) => [x.spawn.id, x.spawn.tx, x.spawn.ty]));
      expect(w.coopQuests, `hợp đồng đội máy ${i}`).toBe(h.coopQuests);
      expect(w.partyN, `số ghế máy ${i}`).toBe(h.partyN);
      expect(w.boss?.maxHp, `máu trùm máy ${i}`).toBe(h.boss?.maxHp);
    }
  };
  /** Bé ở máy `i` tải lại trang: mọi thứ trong bộ nhớ trang mất, chỉ còn localStorage; bấm ↩ Về đội. */
  const reload = async (i: number) => {
    const old = sessions[i]!;
    const was = sock(i);
    net.down = true;
    was.drop();
    await flush();
    old.conn.stop();
    ctx[i]!.link.close();
    delete ctx[i];
    net.down = false;
    sessions[i] = newSession(i);
    expect(sessions[i]!.rejoinSaved()).toBe(true);
    await vi.advanceTimersByTimeAsync(200);
    await flush();
    expect(sessions[i]!.room.phase).toBe('started');
    enter(i);
    await tick(30);
  };
  /** Ván thắng, cả ba về sảnh rồi chủ phòng bắt đầu mê cung kế với đủ 3 bé. */
  const nextMaze = async (id: string) => {
    const h = hostIdx();
    ctx[h]!.host!.end('win');
    await flush();
    for (const [i, c] of ctx.entries()) {
      c.close(true);
      delete ctx[i];
    }
    await flush();
    for (const [i, s] of sessions.entries()) if (i !== h) s.setReady(true);
    await flush();
    levelId = id;
    expect(sessions[h]!.start({ level: id, lv: LV, seed: 'next-seed', seats: sums.map(baseOf) })).toBe(true);
    await flush();
    for (const i of [0, 1, 2]) enter(i);
    await tick(30);
  };
  /** K-260101-147: bé 2 mất mạng lúc thắng, chủ chơi ván một ghế (phòng giữ chỗ), bé về thì được đưa vào giữa ván. */
  const holdThenReturn = async (id: string) => {
    net.down = true;
    sock(1).drop();
    await flush();
    ctx[0]!.host!.end('win');
    await flush();
    ctx[0]!.close(true);
    delete ctx[0];
    const old = ctx[1]!; // máy mất mạng còn đứng ở ván cũ tới khi nối lại
    delete ctx[1];
    await flush();
    levelId = id;
    expect(sessions[0]!.start({ level: id, lv: LV, seed: 'alone-seed', seats: [baseOf(sums[0]!)] })).toBe(true);
    await flush();
    enter(0);
    await tick(10);
    expect(worlds[0]!.partyN).toBe(1);
    const h = levelHash(worlds[0]!);
    net.down = false;
    await vi.advanceTimersByTimeAsync(4000);
    await flush();
    await tick(10);
    const back = sessions[1]!;
    old.close(true);
    await flush();
    expect(back.room.waiting).toBe(true);
    const host = ctx[0]!;
    expect(host.session.lastParty.has(back.room.me)).toBe(true);
    expect(host.host!.addMember(back.room.me, seatFromSummary(sums[1]!), baseOf(sums[1]!), sums[1]!)).toBe(true);
    await flush();
    enter(1);
    await tick(30);
    return h;
  };
  /** Chủ phòng phát `n` lượt sự kiện số liệu cho ghế sim `seat` (đi đúng đường World.emit → ảnh mạng). */
  const play = async (seat: number, n = 1) => {
    const w = worlds[hostIdx()]!;
    for (let k = 0; k < n; k++) {
      w.emit({ type: 'chestOpened', spawnId: `c${seat}`, seat } as unknown as SimEvent);
      w.emit({ type: 'enemyDefeated', spawnId: 'e', enemyId: 'x', seat } as unknown as SimEvent);
      w.emit({ type: 'keyTaken', spawnId: 'k', seat });
      w.emit({ type: 'helpOk', from: seat, to: (seat + 1) % 3, heal: 1 });
      w.emit({ type: 'heroRevived', seat: (seat + 1) % 3, by: seat, hp: 1, x: 0, y: 0 });
    }
    await tick(12);
  };
  /** Bảng kết quả của mọi máy đang chơi giống hệt nhau; `n` = số đúng theo từng ghế. */
  const sameCard = (n: number[]) => {
    const live = ctx.filter((c, i) => c && !out.has(i));
    const first = live[0]!.teamCard();
    for (const k of ['chests', 'defeated', 'keys', 'helps', 'revives'] as const) expect(first.heroes.map((x) => x[k]), k).toEqual(n);
    for (const c of live) expect(c.teamCard()).toEqual(first);
  };
  const baseNs = () => ctx.map((c) => c?.info.baseN);
  return { ctx, worlds, sessions, stores, holdThenReturn, midjoin, quit, drop, back, same, reload, nextMaze, play, sameCard, baseNs, hostIdx, tick, hash: () => levelHash(worlds[hostIdx()]!) };
}

describe('K-260101-10: bé vào giữa ván dựng đúng màn của chủ phòng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(SEEDS)('%s: 2 bé lên 3', async (id) => {
    const r = await rig(id);
    const h = r.hash();
    await r.midjoin();
    r.same(h);
  });

  it.each(SEEDS.slice(0, 2))('%s: vào giữa rồi đổi chủ hai lần (bé vào sau lên làm chủ), nối lại', async (id) => {
    const r = await rig(id);
    const h = r.hash();
    await r.midjoin();
    await r.drop(0);
    r.same(h);
    await r.drop(1);
    expect(r.ctx[2]!.isHost).toBe(true);
    r.same(h);
    await r.back();
    r.same(h);
  });

  it.each(SEEDS.slice(0, 2))('%s: rời hẳn rồi vào lại', async (id) => {
    const r = await rig(id);
    const h = r.hash();
    await r.quit(1);
    await r.midjoin(1);
    r.same(h);
  });

  it.each(['forest_01', 'boss:sun_moon_castle'])('%s (màn làm tay / trận trùm): vào giữa, đổi chủ', async (id) => {
    const r = await rig(id);
    const h = r.hash();
    await r.midjoin();
    r.same(h);
    await r.drop(0);
    r.same(h);
  });
});

describe('K-260101-147: chủ chơi một mình trong lúc giữ chỗ cho bạn vắng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each([SEEDS[0]!, SEEDS[1]!, 'forest_01', 'boss:sun_moon_castle'])('%s: bạn về vào giữa, hai máy cùng màn, rồi đổi chủ', async (id) => {
    const r = await rig(SEEDS[0]!);
    const h = await r.holdThenReturn(id);
    r.same(h);
    expect(r.baseNs().slice(0, 2)).toEqual([1, 1]);
    expect(r.worlds[0]!.partyN).toBe(2);
    await r.drop(0);
    expect(r.ctx[1]!.isHost).toBe(true);
    r.same(h);
  });
});

describe('K-260101-16 (a): tải lại trang vẫn biết số ghế lúc bắt đầu', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const ID = SEEDS[0]!;

  it.each([1, 2])('2 bé lên 3, máy %i tải lại hai lần (1 = có mặt từ đầu, 2 = vào sau)', async (i) => {
    const r = await rig(ID);
    const h = r.hash();
    await r.midjoin();
    await r.reload(i);
    r.same(h);
    await r.reload(i);
    r.same(h);
    expect(r.baseNs()).toEqual([2, 2, 2]);
  });

  it('bé vào sau tải lại rồi lên làm chủ', async () => {
    const r = await rig(ID);
    const h = r.hash();
    await r.midjoin();
    await r.reload(2);
    await r.drop(0);
    await r.drop(1);
    expect(r.ctx[2]!.isHost).toBe(true);
    r.same(h);
    await r.back();
    r.same(h);
  });

  it('sang mê cung kế (đủ 3 bé ngay từ đầu) rồi tải lại: không dùng số cũ', async () => {
    const r = await rig(ID);
    await r.midjoin();
    await r.nextMaze(SEEDS[1]!);
    const h = r.hash();
    await r.reload(2);
    r.same(h);
    await r.reload(1);
    r.same(h);
    expect(r.baseNs()).toEqual([3, 3, 3]);
  });

  it.each([undefined, 'rác'])('chỗ đã lưu bản cũ / số hỏng (%s): vẫn về đội như trước, không văng lỗi', async (bad) => {
    const r = await rig(ID);
    await r.midjoin();
    const st = r.stores[1]!;
    const { base: _drop, ...old } = JSON.parse(st.data.get(SAVED_SEAT_KEY)!);
    st.data.set(SAVED_SEAT_KEY, JSON.stringify({ ...old, ...(bad ? { base: bad } : {}) }));
    const write = st.setItem;
    st.setItem = () => {};
    await r.reload(1);
    st.setItem = write;
    expect(r.ctx[1]!.info.baseN).toBe(3);
  });

  it('bộ nhớ máy bị chặn: vào giữa, rớt rồi nối lại đều không văng lỗi', async () => {
    const r = await rig(ID, true);
    const h = r.hash();
    await r.midjoin();
    await r.drop(1);
    await r.back();
    r.same(h);
    expect(r.sessions[1]!.saved()).toBeNull();
    expect(r.sessions[1]!.rejoinSaved()).toBe(false);
  });
});

describe('K-260101-16 (b): Thẻ Đội giống nhau trên mọi máy khi có bé vào giữa', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('số liệu trước và sau khi vào, đổi chủ hai lần, nối lại, tải lại', async () => {
    const r = await rig(SEEDS[0]!);
    await r.play(0, 2);
    await r.play(1);
    await r.midjoin();
    r.sameCard([2, 1, 0]);
    await r.play(2, 3);
    r.sameCard([2, 1, 3]);
    await r.drop(0);
    await r.play(1);
    r.sameCard([2, 2, 3]);
    await r.drop(1);
    expect(r.ctx[2]!.isHost).toBe(true);
    await r.play(2);
    r.sameCard([2, 2, 4]);
    await r.back();
    r.sameCard([2, 2, 4]);
    await r.reload(0);
    r.sameCard([2, 2, 4]);
    await r.play(0);
    r.sameCard([3, 2, 4]);
  });

  it('ảnh quá trần phải chia: phần cuối mang bảng (máy nhận đã đếm hết sự kiện của các phần trước)', () => {
    const ev = Array.from({ length: 190 }, () => ({ type: 'chestOpened', spawnId: 'x'.repeat(90), seat: 0 }));
    const parts = splitSnap({ k: 'snap', n: 7, full: true, d: { tick: 1, t: 1 }, ev, tl: [[1, 0, 0, 0, 0]] }, [{ x: 0, y: 0 }], () => 8);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.map((p) => p.tl !== undefined)).toEqual(parts.map((_, i) => i === parts.length - 1));
  });

  it('máy tải lại nhận lời chào của bạn thứ ba sau lệnh Bắt đầu: tên trên Thẻ Đội vẫn đủ', async () => {
    const r = await rig(SEEDS[0]!);
    await r.midjoin();
    const third = r.sessions[2]!;
    const send = third.sendApp.bind(third);
    const held: Parameters<typeof send>[] = [];
    const spy = vi.spyOn(third, 'sendApp').mockImplementation((...args) => (args[0].k === 'hello' ? void held.push(args) : send(...args)) as never);
    await r.reload(1);
    spy.mockRestore();
    expect(held.length).toBeGreaterThan(0);
    for (const args of held) send(...args);
    await r.tick(2);
    expect(r.ctx[1]!.teamCard()).toEqual(r.ctx[0]!.teamCard());
  });

  it('phòng không ai vào giữa: không tin nào mang bảng', async () => {
    const sent: unknown[] = [];
    const send = LanSession.prototype.sendApp;
    vi.spyOn(LanSession.prototype, 'sendApp').mockImplementation(function (this: LanSession, ...a: Parameters<typeof send>) {
      sent.push(a[0]);
      return send.apply(this, a);
    });
    const r = await rig(SEEDS[1]!);
    await r.play(0);
    await r.drop(1);
    await r.back();
    expect(sent.some((d) => 'tl' in (d as object))).toBe(false);
    vi.restoreAllMocks();
  });
});
