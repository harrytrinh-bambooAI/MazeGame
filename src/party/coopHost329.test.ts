// K-260101-329: trang tải lại lúc bạn đang vắng / đã rời rồi lên làm chủ phòng, nhiệm vụ đội vẫn làm được (đội 2–6 bé).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { isComplete } from '@/sim/quests';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT } from '@/sim/types';
import type { World } from '@/sim/world';
import { PartyContext } from './context';
import { buildPartyWorld, partyCoop, partyInfoFromSession, partyWorldCap } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LEVEL = 'gen:forest:abc12345|s=coop_forest';
const LV = 5;
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

/** Đội `n` bé: ghế 0 là đội trưởng, ghế 1 là «B» (bé sẽ tải lại). `oldSeat` = máy không có cờ `coop`. */
async function team(n: number, oldSeat = -1) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const sums = [...Array(n).keys()].map((i) => {
    const c = CLASSES[i % 3]!;
    return SeatSummary.parse({ stats: referenceHeroStats(content, c, LV), weapon: WEAPON[c], shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, LV) });
  });
  const stores = sums.map(() => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  });
  const page = (i: number) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i % 3]!, g: 'm', n: `B${i}`, lv: LV }, summary: sums[i]!, storage: stores[i]!, pingMs: 1000, graceMs: 150_000, coop: i !== oldSeat, ...(n > 3 ? { cap: n } : {}) });
  const ss = sums.map((_, i) => page(i));
  ss[0]!.create();
  await flush();
  for (const s of ss.slice(1)) {
    s.join(ss[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  expect(ss[0]!.start({ level: LEVEL, lv: LV, seed: 'hai-den', seats: sums.map(baseOf) })).toBe(true);
  await flush();
  const ctx: PartyContext[] = [];
  const out = new Set<number>();
  const away = new Set<number>();
  /** Như `createPartyContext` + `MazeScene.makeWorld`. */
  const mount = (i: number) => {
    const s = ss[i]!;
    const info = partyInfoFromSession(s)!;
    const c = (ctx[i] = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), { now: () => now.t }));
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const level = resolveLevel(content, LEVEL, LV, undefined, seats.length).level;
    buildPartyWorld(level, content, { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, partyCap: partyWorldCap(s.room), ...(s.party6 ? { party6: true } : {}), ...(partyCoop(info, s.room, s.coop) ? { coopQuests: true } : {}) }, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
  };
  ss.forEach((_, i) => mount(i));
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
    ss[i]!.conn.stop(); // rớt thật: không tự nối lại khi `reload` của máy khác bật lại mạng chung (K-328 V-2)
    out.add(i);
    away.add(i);
  };
  const ops = {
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
      out.add(i);
      expect(s.rejoinSaved()).toBe(true);
      // Đang là chủ phòng mà tải lại thì phải vắng mặt ~17 s cho relay chuyển quyền rồi mới vào lại.
      for (let t = 0; t < 60 && !(t >= 10 && s.room.startInfo); t++) {
        await vi.advanceTimersByTimeAsync(500);
        await flush();
      }
      expect(s.room.phase).toBe('started');
      out.delete(i);
      away.delete(i);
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
    /** Mọi máy đang rớt mở lại trang và về đội. */
    back: async () => {
      for (const i of [...away]) await ops.reload(i);
    },
  };
  /** Đội đang chơi làm nhiệm vụ trên World chủ; trả về chuyện đã được lõi báo xong. */
  const finish = () => {
    const w = world(hostAt());
    const done: string[] = [];
    for (let k = 0; k < w.heroes.length * 3; k++) {
      const seat = k % w.heroes.length;
      const h = w.heroes[seat]!;
      for (const s of w.level.spawns.filter((x) => x.questId && x.kind === 'beacon')) {
        h.pos = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
        h.prev = { ...h.pos };
        h.iframesUntil = 1e12;
        w.step(w.heroes.map(() => NO_INPUT)); // nhả nút: lõi chỉ nhận lúc vừa bấm
        w.step(w.heroes.map((_, i) => ({ ...NO_INPUT, interact: i === seat })));
        for (const e of w.drainEvents()) if (e.type === 'storyComplete') done.push(e.storyId);
      }
    }
    return { coop: w.coopQuests, all: w.quests.every(isComplete), done };
  };
  return { ...ops, tick, finish, hostAt, world, ctx };
}

type Team = Awaited<ReturnType<typeof team>>;
/** `o` = các bạn ngoài đội trưởng và B (ghế 2 trở đi). */
const CHAINS: [string, (t: Team, o: number[]) => Promise<void>][] = [
  ['bạn rời → chủ rớt (B không tải lại)', async (t, o) => (await t.leave(...o), await t.dropHost())],
  ['bạn rớt → B tải lại → chủ rớt', async (t, o) => (await t.drop(...o), await t.reload(1), await t.dropHost())],
  ['bạn rời → B tải lại → chủ rớt', async (t, o) => (await t.leave(...o), await t.reload(1), await t.dropHost())],
  ['bạn nửa rời nửa rớt → B tải lại → chủ rớt', async (t, o) => (await t.leave(...o.slice(0, 1)), await t.drop(...o.slice(1)), await t.reload(1), await t.dropHost())],
  ['B tải lại → bạn rời → chủ rớt', async (t, o) => (await t.reload(1), await t.leave(...o), await t.dropHost())],
  ['B tải lại → bạn rớt → chủ rớt → bạn về', async (t, o) => (await t.reload(1), await t.drop(...o), await t.dropHost(), await t.back())],
  ['bạn rớt → B tải lại → chủ rời hẳn', async (t, o) => (await t.drop(...o), await t.reload(1), await t.leaveHost())],
  ['bạn rời → B tải lại → chủ rớt → chủ cũ về → B tải lại → chủ mới rớt', async (t, o) => (await t.leave(...o), await t.reload(1), await t.dropHost(), await t.back(), await t.reload(1), await t.dropHost())],
];

describe('K-329: luật nhiệm vụ đội giữ nguyên qua rớt / tải lại / đổi chủ', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  describe.each([2, 3, 4, 5, 6])('đội %i bé', (n) => {
    it.each(CHAINS)('%s: chủ mới làm xong nhiệm vụ', async (_, chain) => {
      const t = await team(n);
      await chain(t, [...Array(n).keys()].slice(2));
      await t.tick(900); // quá `COOP_AWAY_MS` (giờ World): ghế vắng không còn tính, bước vai của nó ai cũng làm được
      expect(t.hostAt()).toBeGreaterThanOrEqual(0);
      expect(t.finish()).toEqual({ coop: true, all: true, done: ['coop_forest'] });
    });
  });

  it.each([3, 6])('đội %i bé có một máy không hiểu nhiệm vụ đội: vắng nó rồi đổi chủ, luật đội vẫn tắt như lúc Bắt đầu', async (n) => {
    const t = await team(n, n - 1);
    await t.drop(n - 1);
    await t.reload(1);
    expect(t.world(1).coopQuests).toBe(false);
    await t.dropHost();
    expect(t.world(t.hostAt()).coopQuests).toBe(false);
  });

  it('chủ phòng bản cũ không gửi luật trong lệnh Bắt đầu: máy khách tự tính như trước', () => {
    const info = { party: [0, 1], start: { seats: [{}, {}] } } as never;
    const room = { me: 0, members: [{ seat: 0 }, { seat: 1, f: ['coop'] }] } as never;
    expect(partyCoop(info, room, true)).toBe(true);
  });
});
