// TECH-103 thẻ N2, N3: đội 3 bé chơi Hai Đèn qua máy chuyển tiếp giả (chỉ bài dùng).
import { vi } from 'vitest';
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT } from '@/sim/types';
import type { World, WorldOptions } from '@/sim/world';
import type { SimEvent } from '@/sim/types';
import { PartyContext } from './context';
import { buildPartyWorld, partyCoop, partyHe, partyInfoFromSession } from './link';
import { baseOf, hxForParty, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LEVEL = 'gen:forest:abc12345|s=coop_forest';
export const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

/** `who` = mã nhân vật từng máy (sảnh đặt `session.who`). */
export async function rig(who: readonly (string | undefined)[] = [], levelId = LEVEL, midJoin = false, he: boolean[] = [], hx: boolean[] = []) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const lv = 5;
  const sums = CLASSES.map((c, i) =>
    SeatSummary.parse({ stats: referenceHeroStats(content, c, lv), weapon: WEAPON[c], shield: i === 0, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, lv) }),
  );
  const stores = CLASSES.map(() => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  });
  const page = (i: number) => Object.assign(new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv }, summary: sums[i]!, storage: stores[i]!, pingMs: 1000, graceMs: 150_000, coop: true, he: he[i] === true, hx: hx[i] === true }), { who: who[i] });
  const sessions = sums.map((_, i) => page(i));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1, midJoin ? 2 : 3)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  expect(sessions[0]!.start({ level: levelId, lv, seed: 'hai-den', seats: sums.slice(0, midJoin ? 2 : 3).map(baseOf) })).toBe(true);
  await flush();
  const ctx: PartyContext[] = [];
  /** Tín hiệu thưởng `storyComplete` mỗi máy đưa tới app, như `MazeScene`. */
  const got: string[][] = CLASSES.map(() => []);
  /** Mọi sự kiện tới màn chơi của từng máy (kể cả gửi bù ngoài khung hình), theo thứ tự; `'END'` = màn nhận tin kết ván. */
  const seen: (SimEvent | 'END')[][] = CLASSES.map(() => []);
  /** Như `createPartyContext` + `MazeScene.makeWorld`. */
  const mount = (i: number) => {
    const s = sessions[i]!;
    const info = partyInfoFromSession(s)!;
    const c = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const level = resolveLevel(content, levelId, lv, undefined, seats.length).level;
    const opts: WorldOptions = { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, ...(partyCoop(info, s.room, s.coop) ? { coopQuests: true } : {}), ...(c.isHost && partyHe(info, s.room, s.he) ? { elements: true } : {}), ...(c.isHost && hxForParty(info, s.room, s.hx) ? { reactions: true } : {}) };
    ctx[i] = c;
    buildPartyWorld(level, content, opts, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
    c.onStory((id) => got[i]!.push(id));
    (c as Partial<PartyContext>).onReward?.((e) => seen[i]!.push(e));
    c.onEnd(() => seen[i]!.push('END'));
  };
  for (let i = 0; i < (midJoin ? 2 : 3); i++) mount(i);
  await flush();
  if (midJoin) {
    // Bé ghế 2 xin vào khi ván đang chạy (như `MazeScene` của chủ phòng gọi `addMember`).
    sessions[2]!.join(sessions[0]!.room.code!);
    await flush();
    const sum = sessions[0]!.room.members.find((m) => m.seat === 2)!.sum!;
    expect(ctx[0]!.host!.addMember(2, seatFromSummary(sum), baseOf(sum), sum)).toBe(true);
    await flush();
    mount(2);
    await flush();
  }
  const record = (i: number, evs: { type: string; storyId?: string }[]) => {
    for (const e of evs) {
      seen[i]!.push(e as SimEvent);
      if (e.type === 'storyComplete') got[i]!.push(e.storyId!);
    }
  };
  const out = new Set<number>();
  const world = (i: number): World => ctx[i]!.host?.attached ?? (ctx[i]!.client as unknown as { mirror: { w: World } }).mirror.w;
  const tick = async (count: number) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) {
        if (out.has(i)) continue;
        const h = c.host;
        if (h) {
          if (h.paused) continue;
          const w = world(i);
          for (const hero of w.heroes) hero.iframesUntil = 1e12;
          for (let s = 0; s < 3; s++) {
            w.step(h.inputs(NO_INPUT));
            record(i, w.drainEvents());
            h.afterStep();
          }
        } else if (c.client) {
          record(i, c.client.frame(50));
          c.client.push(NO_INPUT, false);
        }
      }
      await flush();
    }
  };
  const drop = async (i: number) => {
    net.down = true;
    [...net.rooms.values()][0]!.members.get(sessions[i]!.room.me)!.sock!.drop();
    await flush();
    out.add(i);
  };
  /** Máy đã rớt có mạng lại. */
  const back = async () => {
    net.down = false;
    out.clear();
    await vi.advanceTimersByTimeAsync(5000);
    await flush();
    await tick(40);
  };
  /** Tải lại trang: trang cũ chết (socket đứt, không `bye`), trang mới bấm «Về đội» bằng chỗ đã lưu. */
  const reload = async (i: number) => {
    const old = sessions[i]!;
    const ws = (old.conn as unknown as { ws: { drop(): void; onclose: unknown } | null }).ws;
    if (ws) {
      ws.onclose = null;
      ws.drop();
    }
    (old.conn as unknown as { ws: null }).ws = null;
    old.conn.stop();
    await flush();
    net.down = false;
    out.delete(i);
    got[i]!.length = 0;
    seen[i]!.length = 0;
    const s = (sessions[i] = page(i));
    out.add(i);
    if (!s.rejoinSaved()) throw new Error('không còn chỗ đã lưu');
    for (let t = 0; t < 10; t++) {
      await vi.advanceTimersByTimeAsync(500);
      await flush();
    }
    if (s.room.phase !== 'started') return s;
    out.delete(i);
    mount(i);
    await tick(40);
    return s;
  };
  await tick(20);
  /** Mạng của máy `i` chết im: tin không tới nơi mà relay chưa hay (bé vẫn được ghi công). */
  const cut = (i: number) => {
    (sessions[i]!.conn as unknown as { ws: { silent: boolean } }).ws.silent = true;
  };
  return { cut, seen, ctx, sessions, got, tick, drop, back, reload, world, out };
}

/** Bé `seat` đứng cạnh từng vật của nhiệm vụ rồi bấm (chạy thẳng trên World chủ). Trả tiến độ từng bước. */
export function tryAll(w: World, seat: number) {
  const h = w.heroes[seat]!;
  for (const s of w.level.spawns.filter((x) => x.questId && x.kind === 'beacon')) {
    h.pos = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
    h.prev = { ...h.pos };
    w.step(w.heroes.map((_, i) => ({ ...NO_INPUT, interact: i === seat })));
  }
  return w.quests.map((q) => `${q.progress}/${q.target}`);
}

