// US-102 «Giữ Đèn» (thẻ Đ4): đổi chủ phòng giữa ván Đèn (giao thức thật qua máy chuyển tiếp giả), về đội, phía quái, cỡ tin.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { holdLevelId } from '@/domain/race';
import { wireBytes } from '@/net/connection';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { LAMP_LAYOUT as L } from '@/sim/holdLampMap';
import { holdNumbers } from '@/sim/holdMap';
import { at } from '@/sim/holdTestKit';
import { holdOf } from '@/sim/mechanisms/hold';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import type { World, WorldOptions } from '@/sim/world';
import { PartyContext } from './context';
import { buildPartyWorld, partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const lamp = holdNumbers(content, 'lamp');
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const WIRE_LIMIT = 15_100;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

async function rig(n: 2 | 3, region = 'forest', lv = 5) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const levelId = holdLevelId(region, 'thu', 'lamp');
  const sums = CLASSES.map((c, i) =>
    SeatSummary.parse({ stats: referenceHeroStats(content, c, lv), weapon: WEAPON[c], shield: i === 0, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, lv) }),
  );
  const sessions = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv }, summary, pingMs: 1000, graceMs: 20_000, cls2: true, cls3: true, cls4: true }));
  /** Byte thật của mọi tin mọi máy gửi (kèm phong bì). */
  const sizes: number[] = [];
  for (const s of sessions) {
    const orig = s.sendApp.bind(s);
    s.sendApp = (d, to) => (sizes.push(wireBytes(JSON.stringify({ t: 'm', d, to, v: 7 }))), orig(d, to));
  }
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1, n)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  expect(sessions[0]!.start({ level: levelId, lv, seed: 'giu-den', seats: sums.slice(0, n).map(baseOf) })).toBe(true);
  await flush();
  const ctx: PartyContext[] = [];
  const worlds: World[] = [];
  /** Như `createPartyContext` + `MazeScene.makeWorld`. */
  for (let i = 0; i < n; i++) {
    const s = sessions[i]!;
    const info = partyInfoFromSession(s)!;
    const c = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const level = resolveLevel(content, levelId, lv, undefined, n).level;
    const opts: WorldOptions = { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true };
    ctx[i] = c;
    worlds[i] = buildPartyWorld(level, content, opts, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
  }
  await flush();
  const out = new Set<number>();
  /** World đang chạy của máy `i` (khách: World phản chiếu). */
  const now_ = (i: number): World => ctx[i]!.host?.attached ?? (ctx[i]!.client as unknown as { mirror: { w: World } }).mirror.w;
  const tick = async (count = 1) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) {
        if (out.has(i)) continue;
        const h = c.host;
        if (h) {
          if (h.paused) continue;
          const w = now_(i);
          for (const hero of w.heroes) hero.iframesUntil = 1e12;
          w.step(h.inputs(idle));
          w.drainEvents();
          h.afterStep();
        } else if (c.client) {
          c.client.frame(50);
          c.client.push(idle, false);
        }
      }
      await flush();
    }
  };
  /** Chủ phòng đứng yên, chỉ phát nốt ảnh: khách bắt kịp đúng trạng thái trước khi đổi chủ. */
  const settle = async () => {
    for (let t = 0; t < 12; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) if (!out.has(i)) c.host ? c.host.afterStep() : c.client?.frame(50);
      await flush();
    }
  };
  await tick(20);
  const sock = (i: number) => [...net.rooms.values()][0]!.members.get(sessions[i]!.room.me)!.sock!;
  const hostIdx = () => ctx.findIndex((c, i) => c.isHost && !out.has(i));
  const host = () => now_(hostIdx());
  const drop = async (i: number) => {
    net.down = true;
    sock(i).drop();
    await flush();
    out.add(i);
  };
  /** Máy `i` mất mạng quá ân hạn chủ phòng. */
  const leave = async (i: number) => {
    await drop(i);
    await vi.advanceTimersByTimeAsync(2100);
    net.down = false;
    // Đổi vai xong mới đọc: không bước sim nào trong lúc chờ.
    for (let t = 0; t < 20 && hostIdx() < 0; t++) {
      await vi.advanceTimersByTimeAsync(100);
      await flush();
    }
    expect(hostIdx()).toBeGreaterThanOrEqual(0);
  };
  const back = async () => {
    net.down = false;
    const gone = [...out];
    out.clear();
    await vi.advanceTimersByTimeAsync(4000);
    await flush();
    await tick(40);
    for (const i of gone) expect(ctx[i]!.session.connState).toBe('open');
  };
  return { net, ctx, sizes, tick, settle, leave, drop, back, host, hostIdx, world: now_ };
}
type Rig = Awaited<ReturnType<typeof rig>>;

const alive = (w: World) => w.enemies.filter((e) => e.alive).sort((a, b) => a.uid - b.uid);
/** Mọi thứ phải y nguyên qua đổi chủ. */
const state = (w: World) => {
  const h = holdOf(w);
  return {
    ph: h.ph, wave: h.wave, hp: h.hp, sent: h.sent, t0: Math.round(h.t0), sentAt: Math.round(h.sentAt), clearAt: Math.round(h.clearAt), size: h.size, round: h.round, uid: h.uid, slots: [...h.slots], crew: [...h.crew],
    foes: alive(w).map((e) => [e.uid, e.def.id, e.elite, Math.round(e.hp), e.maxHp, e.rusher]),
  };
};
const killAll = (w: World) => {
  for (const e of alive(w)) w.hitEnemy(e, 1e9, e.pos, 0, 0);
};
async function clearWave(r: Rig) {
  for (let i = 0; ['wave', 'boss'].includes(holdOf(r.host()).ph); i++) {
    killAll(r.host());
    holdOf(r.host()).hp = 100;
    await r.tick(10);
    expect(i).toBeLessThan(600);
  }
}

const MOMENTS: Record<string, (r: Rig) => Promise<void>> = {
  'đang chuẩn bị, một bé đứng ô dở chừng': async (r) => {
    r.host().heroes[0]!.pos = at(L.zones['ring']![0]!.tx, L.zones['ring']![0]!.ty);
    await r.tick(8);
    expect(holdOf(r.host()).ph).toBe('prep');
  },
  'đợt đang ra dở': async (r) => {
    holdOf(r.host()).go(r.host());
    await r.tick(20);
    expect(holdOf(r.host()).sent).toBe(1);
  },
  'Đèn đang bị đánh đủ 6 chỗ': async (r) => {
    const h = holdOf(r.host());
    // Bé vào ván đứng ngay trên đường (cạnh Đèn) nên quái rẽ sang đánh: đưa cả đội ra khỏi map để đủ 6 con tới Đèn.
    for (const k of r.host().heroes) k.pos = at(200, 200);
    h.wave = 2;
    h.go(r.host());
    for (let i = 0; h.hp >= 90 || h.slots.includes(0); i++) {
      await r.tick(20);
      expect(i).toBeLessThan(100);
    }
  },
  'giữa hai đợt': async (r) => {
    holdOf(r.host()).go(r.host());
    await clearWave(r);
    expect([holdOf(r.host()).ph, holdOf(r.host()).wave]).toEqual(['prep', 1]);
  },
  'đang đánh boss nhỏ': async (r) => {
    holdOf(r.host()).wave = 3;
    holdOf(r.host()).go(r.host());
    await r.tick(20);
    expect([holdOf(r.host()).ph, alive(r.host()).length]).toEqual(['boss', 1]);
    alive(r.host())[0]!.hp -= 40;
  },
  'vừa thắng': async (r) => {
    holdOf(r.host()).wave = 3;
    holdOf(r.host()).go(r.host());
    await r.tick(10);
    killAll(r.host());
    await r.tick(4);
    expect(holdOf(r.host()).ph).toBe('won');
  },
};

describe('PD-1041 relay giả giữ phòng như relay thật', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  it('2 bé cùng mất mạng: quá hạn chủ phòng vẫn còn phòng', async () => {
    const r = await rig(2);
    await r.drop(0);
    await r.drop(1);
    await vi.advanceTimersByTimeAsync(2100);
    expect(r.net.rooms.size).toBe(1);
  });
});

describe('AC-102-7-4, 7-5 đổi chủ phòng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  for (const n of [2, 3] as const) {
    for (const [name, setup] of Object.entries(MOMENTS)) {
      it(`${n} bé · ${name}: đổi chủ hai lần, y nguyên, thắng đúng một lần`, async () => {
        const r = await rig(n);
        await setup(r);
        await r.settle();
        const won = holdOf(r.host()).ph === 'won';
        for (const turn of [1, 2]) {
          const old = r.hostIdx();
          const want = state(r.host());
          await r.leave(old);
          expect(r.hostIdx(), `đổi ${turn}`).not.toBe(-1);
          expect(r.hostIdx()).not.toBe(old);
          expect(state(r.host()), `đổi ${turn}`).toEqual(want);
          await r.back();
          await r.settle();
          expect(state(r.world(old)), `máy cũ thành khách, đổi ${turn}`).toEqual(state(r.host()));
        }
        // Chơi nốt trên chủ mới: công quái đặt lại đúng phần nghìn, thắng đúng một lần, không quái nào sống lại.
        let wins = won ? 1 : 0;
        let ph: string = holdOf(r.host()).ph;
        const permille = Object.values(lamp.hitPermille);
        for (let i = 0; ph !== 'won'; i++) {
          const h = holdOf(r.host());
          if (h.ph === 'prep') h.go(r.host());
          await r.tick(4);
          for (const e of alive(r.host())) expect(permille).toContain(e.atk);
          if (h.ph === 'wave' || h.ph === 'boss') killAll(r.host());
          h.hp = 100;
          await r.tick(16);
          if (h.ph === 'won' && ph !== 'won') wins++;
          ph = h.ph;
          expect(i).toBeLessThan(600);
        }
        await r.tick(100);
        await r.settle();
        expect([wins, holdOf(r.host()).ph, alive(r.host()).length]).toEqual([1, 'won', 0]);
        for (let i = 0; i < n; i++) expect([holdOf(r.world(i)).ph, alive(r.world(i)).length], `máy ${i}`).toEqual(['won', 0]);
        expect(Math.max(...r.sizes)).toBeLessThanOrEqual(WIRE_LIMIT);
      }, 120000);
    }
  }

  it('đội cấp 1: máu quái trên khách và trên chủ mới đúng như chủ cũ', async () => {
    const r = await rig(2, 'forest', 1);
    holdOf(r.host()).go(r.host());
    await r.tick(20);
    await r.settle();
    const want = state(r.host());
    expect(want.foes.length).toBeGreaterThan(0);
    expect(state(r.world(1)).foes).toEqual(want.foes);
    await r.leave(0);
    expect(state(r.host()).foes).toEqual(want.foes);
  });
});

describe('AC-102-7-2 về đội', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('khách rớt giữa đợt: bé đứng yên, đợt và Đèn chạy tiếp; nối lại thì cạnh Đèn, đúng đợt và máu Đèn; quái đã dọn không sống lại', async () => {
    const r = await rig(2);
    holdOf(r.host()).go(r.host());
    await r.tick(20);
    await r.drop(1);
    await r.tick(2);
    expect(r.host().heroes[1]!.removed).toBe(true);
    // Trong lúc vắng: hạ hết đợt 1, sang đợt 2 và dọn quái cũ.
    await clearWave(r);
    await r.tick(220);
    holdOf(r.host()).go(r.host());
    holdOf(r.host()).hp = 77;
    await r.tick(20);
    await r.back();
    await r.settle();
    const w = r.world(1);
    expect(r.host().heroes[1]!.removed).toBe(false);
    expect([holdOf(w).ph, holdOf(w).wave, holdOf(w).hp]).toEqual(['wave', 1, 77]);
    expect(Math.hypot(w.heroes[1]!.pos.x - at(L.safe.tx, L.safe.ty).x, w.heroes[1]!.pos.y - at(L.safe.tx, L.safe.ty).y)).toBeLessThanOrEqual(96);
    expect(state(w).foes).toEqual(state(r.host()).foes);
    // Khách này lên làm chủ: không con nào của đợt cũ sống lại.
    const want = state(r.host());
    await r.leave(0);
    expect(state(r.host())).toEqual(want);
  });
});

describe('cỡ tin', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('3 bé Lâu Đài, đợt 3 đủ quái, thua rồi thử lại 5 lần, đổi chủ: mọi tin ≤ 15.100 byte', async () => {
    const r = await rig(3, 'sun_moon_castle', 45);
    for (let round = 0; round < 5; round++) {
      for (let wave = 0; wave < 3; wave++) {
        const h = holdOf(r.host());
        h.go(r.host());
        // Một tick = một bước sim: chờ đủ tới nhóm cuối của đợt, giữ cổng còn máu trong lúc chờ.
        const last = lamp.groupIntervalMs * (lamp.groupsPerWave[wave]! - 1);
        for (let t = 0; t < last + 2000; t += 10000) (await r.tick(600), (h.hp = 100));
        if (wave < 2) (killAll(r.host()), await r.tick(4));
      }
      expect(alive(r.host()).length).toBe(lamp.waves['3']![2]!.reduce((a, b) => a + b));
      holdOf(r.host()).hp = 0;
      await r.tick(4);
      expect(holdOf(r.host()).retry(r.host())).toBe(true);
      await r.tick(4);
    }
    holdOf(r.host()).wave = 2;
    holdOf(r.host()).go(r.host());
    await r.tick(1600);
    await r.settle();
    await r.leave(0);
    await r.back();
    await r.settle();
    expect(state(r.world(0))).toEqual(state(r.host()));
    process.stdout.write(`\n[gói tin] Giữ Đèn 3 bé Lâu Đài: ${r.sizes.length} tin, lớn nhất ${Math.max(...r.sizes)} B; quái trong danh sách của chủ ${r.host().enemies.length}\n`);
    expect(Math.max(...r.sizes)).toBeLessThanOrEqual(WIRE_LIMIT);
  }, 300000);
});

describe('phía quái giữ đúng qua đổi chủ (AC-102D-4-3)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  /** Cửa của các con vừa ra: nửa trái = A, nửa phải = B. */
  const sides = (w: World, seen: Set<number>) => new Set(w.enemies.filter((e) => !seen.has(e.uid)).map((e) => (e.pos.x < at(15, 0).x - 16 ? 'A' : 'B')));

  it('đợt 2 của đội: nhóm đầu từ B, đổi chủ, nhóm kế từ A rồi lại B; boss từ B', async () => {
    const r = await rig(2);
    let seen = new Set<number>();
    holdOf(r.host()).wave = 1;
    holdOf(r.host()).go(r.host());
    await r.tick(2);
    expect([...sides(r.host(), seen)]).toEqual(['B']);
    await r.settle();
    await r.leave(0);
    const got: string[] = [];
    for (let i = 1; i < lamp.groupsPerWave[1]!; i++) {
      seen = new Set(r.host().enemies.map((e) => e.uid));
      killAll(r.host());
      for (let t = 0; t < 200 && holdOf(r.host()).sent === i; t++) await r.tick(1);
      got.push(...sides(r.host(), seen));
    }
    expect(got).toEqual(['A', 'B', 'A'].slice(0, got.length));
    expect(got.length).toBe(lamp.groupsPerWave[1]! - 1);
    await clearWave(r);
    holdOf(r.host()).wave = 3;
    seen = new Set(r.host().enemies.map((e) => e.uid));
    holdOf(r.host()).go(r.host());
    await r.tick(2);
    expect([holdOf(r.host()).ph, ...sides(r.host(), seen)]).toEqual(['boss', 'B']);
  });
});

describe('cỡ tin từng vùng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel'])('%s: 3 bé, đợt 3 đủ quái, đổi chủ: mọi tin ≤ 15.100 byte', async (region) => {
    const r = await rig(3, region, 45);
    const h = holdOf(r.host());
    h.wave = 2;
    h.go(r.host());
    for (let t = 0; t < lamp.groupIntervalMs * (lamp.groupsPerWave[2]! - 1) + 2000; t += 10000) (await r.tick(600), (h.hp = 100));
    expect(alive(r.host()).length).toBe(lamp.waves['3']![2]!.reduce((a, b) => a + b));
    await r.settle();
    await r.leave(0);
    await r.back();
    await r.settle();
    process.stdout.write(`\n[gói tin] Giữ Đèn 3 bé ${region}: ${r.sizes.length} tin, lớn nhất ${Math.max(...r.sizes)} B\n`);
    expect(Math.max(...r.sizes)).toBeLessThanOrEqual(WIRE_LIMIT);
  }, 300000);
});
