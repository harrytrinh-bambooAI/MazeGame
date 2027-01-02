// K-260101-354 (QC, chỉ bài dùng): đội 1–6 bé chơi nhiệm vụ đội qua máy chuyển tiếp giả, rớt / nối lại / vào giữa ván / rời hẳn theo TỪNG ghế.
import { expect, vi } from 'vitest';
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { PartyContext } from '@/party/context';
import { buildPartyWorld, partyCoop, partyInfoFromSession, partyWorldCap } from '@/party/link';
import { baseOf, seatFromBase, seatFromSummary } from '@/party/summary';
import { Tile, TILE } from '@/sim/grid';
import { isComplete } from '@/sim/quests';
import { act, objs, present, safe, use } from '@/sim/quests/coopZoneKit';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT, type SimEvent } from '@/sim/types';
import type { World } from '@/sim/world';

export const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
export const LV: Record<string, number> = { coop_forest: 5, coop_mine: 15, coop_swamp: 25, coop_citadel: 35, coop_castle: 45 };
export const levelOf = (quest: string, seed = 'abc12345') => `gen:${content.coopQuests.find((q) => q.id === quest)!.region}:${seed}|s=${quest}`;
export const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

export async function team(n: number, quest: string, { cap = n, seed = 'abc12345', who = [] as (string | undefined)[] } = {}) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const levelId = levelOf(quest, seed);
  const lv = LV[quest]!;
  const absent = new Set<number>();
  const stores: { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }[] = [];
  const sums: SeatSummary[] = [];
  const sessions: LanSession[] = [];
  const ctx: (PartyContext | undefined)[] = [];
  const got: string[][] = [];
  const page = (i: number) => {
    const cls = CLASSES[i % 3]!;
    sums[i] ??= SeatSummary.parse({ stats: referenceHeroStats(content, cls, lv), weapon: WEAPON[cls], shield: i === 0, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, cls, lv) });
    if (!stores[i]) {
      const m = new Map<string, string>();
      stores[i] = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
    }
    got[i] ??= [];
    /** Ghế đang vắng: lần tự nối lại nào cũng hỏng (các ghế khác vẫn có mạng). */
    const Ctor = function (url: string) {
      const s = new net.WebSocketCtor(url) as unknown as { readyState: number; onerror?: (e: unknown) => void; onclose?: (e: unknown) => void };
      if (absent.has(i)) {
        s.readyState = 3;
        queueMicrotask(() => (s.onerror?.({}), s.onclose?.({})));
      }
      return s;
    } as unknown as typeof net.WebSocketCtor;
    return Object.assign(new LanSession({ url: 'ws://x/lan', WebSocketCtor: Ctor, hero: { cls, g: 'm', n: `B${i}`, lv }, summary: sums[i]!, storage: stores[i]!, pingMs: 1000, graceMs: 150_000, coop: true, modes: content.coopQuests.map((q) => q.peer).filter((p) => p !== 'coop'), quests: content.coopQuests, ...(cap > 3 ? { cap: 6 } : {}) }), { who: who[i] });
  };
  for (let i = 0; i < n; i++) sessions[i] = page(i);
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  expect(sessions[0]!.start({ level: levelId, lv, seed: 'k354', seats: sums.slice(0, n).map(baseOf) })).toBe(true);
  await flush();

  const mount = (i: number) => {
    const s = sessions[i]!;
    const info = partyInfoFromSession(s)!;
    const c = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), { now: () => now.t });
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const level = resolveLevel(content, info.start.level, info.start.lv, undefined, info.baseN).level;
    ctx[i] = c;
    buildPartyWorld(level, content, { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, partyCap: partyWorldCap(s.room), ...(s.party6 ? { party6: true } : {}), ...(partyCoop(info, s.room, s.coop) ? { coopQuests: true } : {}) }, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
    c.onStory((id) => got[i]!.push(id));
  };
  for (let i = 0; i < n; i++) mount(i);
  await flush();

  const hostIdx = () => ctx.findIndex((c, i) => !!c && !absent.has(i) && c.isHost);
  const worldOf = (i: number): World => ctx[i]!.host?.attached ?? (ctx[i]!.client as unknown as { mirror: { w: World } }).mirror.w;
  const world = () => worldOf(hostIdx());
  /** Một nhịp = 50 ms: đồng hồ giả và sim cùng đi. */
  const tick = async (count: number) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      await vi.advanceTimersByTimeAsync(50);
      for (const [i, c] of ctx.entries()) {
        if (!c || absent.has(i)) continue;
        if (c.host) {
          if (c.host.paused || !c.host.attached) continue;
          const w = c.host.attached;
          safe(w);
          for (let k = 0; k < 3; k++) {
            w.step(c.host.inputs(NO_INPUT));
            record(i, w.drainEvents());
            c.host.afterStep();
          }
        } else if (c.client) {
          record(i, c.client.frame(50));
          c.client.push(NO_INPUT, false);
        }
      }
      await flush();
    }
  };
  const record = (i: number, evs: readonly SimEvent[]) => {
    for (const e of evs) if (e.type === 'storyComplete') got[i]!.push(e.storyId);
  };
  const secs = (s: number) => tick(Math.round(s * 20));
  /** Rớt mạng một ghế; ghế đó không nối lại được cho tới `back`. */
  const drop = async (i: number) => {
    absent.add(i);
    (sessions[i]!.conn as unknown as { ws: { drop(): void } | null }).ws?.drop();
    await flush();
  };
  /** Mạng chết im: tin không đi không tới mà relay chưa hay (bé vẫn được tính có mặt). */
  const cut = (i: number) => {
    (sessions[i]!.conn as unknown as { ws: { silent: boolean } }).ws.silent = true;
  };
  /** Có mạng lại và nối lại ngay (như trang hiện lại), rồi chơi tiếp `after` giây. */
  const back = async (i: number, after = 6) => {
    absent.delete(i);
    sessions[i]!.conn.kick();
    await secs(after);
  };
  /** Bé bấm rời hẳn. */
  const leave = async (i: number) => {
    sessions[i]!.leave();
    await flush();
    ctx[i] = undefined;
    await secs(0.5);
  };
  /** Bé mới xin vào giữa ván (chủ phòng gọi `addMember` như `MazeScene`). Trả chỉ số máy. */
  const joinMid = async () => {
    const i = sessions.length;
    sessions[i] = page(i);
    sessions[i]!.join(sessions[hostIdx()]!.room.code!);
    await flush();
    sessions[i]!.setReady(true);
    await flush();
    const h = hostIdx();
    const me = sessions[i]!.room.me;
    const sum = sessions[h]!.room.members.find((m) => m.seat === me)!.sum!;
    expect(ctx[h]!.host!.addMember(me, seatFromSummary(sum), baseOf(sum), sum), `vào giữa ván: máy ${i}`).toBe(true);
    await flush();
    mount(i);
    await secs(2);
    return i;
  };
  /** Ghế (chỗ trong ván) của máy `i`. */
  const seatOf = (i: number) => ctx[i]!.mySeat;
  await secs(1);
  return { net, sessions, ctx, got, tick, secs, cut, drop, back, leave, joinMid, world, worldOf, hostIdx, seatOf, absent };
}
export type Team = Awaited<ReturnType<typeof team>>;

/** Số việc đã làm: dùng để kiểm «không mất tiến độ». */
export const progress = (w: World) => w.questDone.size;
export const done = (w: World) => w.quests.every(isComplete);

function route(w: World, from: { tx: number; ty: number }, to: { tx: number; ty: number }) {
  const key = (x: number, y: number) => y * w.grid.w + x;
  const prev = new Map<number, number>([[key(from.tx, from.ty), -1]]);
  const queue = [key(from.tx, from.ty)];
  for (let i = 0; i < queue.length; i++) {
    const x = queue[i]! % w.grid.w;
    const y = Math.floor(queue[i]! / w.grid.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const k = key(x + dx, y + dy);
      if (prev.has(k) || w.grid.isWall(x + dx, y + dy)) continue;
      prev.set(k, queue[i]!);
      queue.push(k);
    }
  }
  const path: { tx: number; ty: number }[] = [];
  for (let k = key(to.tx, to.ty); k >= 0; k = prev.get(k) ?? -1) path.unshift({ tx: k % w.grid.w, ty: Math.floor(k / w.grid.w) });
  return path;
}
const center = (s: { tx: number; ty: number }) => ({ x: (s.tx + 0.5) * TILE, y: (s.ty + 0.5) * TILE });
/** Dắt Xe Mỏ: mở cửa, các bé có mặt đứng trước xe theo đường thật. Dừng khi bước hộ tống đạt `until`. */
export function escort(w: World, until = 3, steps = 20_000) {
  for (let y = 0; y < w.grid.h; y++) for (let x = 0; x < w.grid.w; x++) if (!w.grid.isWall(x, y) && w.grid.get(x, y) !== Tile.Floor) w.grid.set(x, y, Tile.Floor);
  const q = w.quests.find((x) => x.id === 's3')!;
  for (let i = 0; i < steps && q.progress < Math.min(until, q.target); i++) {
    const cart = w.cart!.pos;
    const stop = objs(w, 's3').find((s) => s.kind === 'stop' && !w.questDone.has(s.id))!;
    const path = route(w, { tx: Math.floor(cart.x / TILE), ty: Math.floor(cart.y / TILE) }, stop);
    const lead = path.slice(0, 7).map(center).reverse().find((p) => { const d = Math.hypot(p.x - cart.x, p.y - cart.y) / TILE; return d > 2.1 && d < 8.5; }) ?? { x: center(stop).x + 2.2 * TILE, y: center(stop).y };
    for (const s of present(w)) {
      w.heroes[s]!.pos = { ...lead };
      w.heroes[s]!.prev = { ...lead };
    }
    safe(w);
    w.step(w.heroes.map(() => NO_INPUT));
  }
  return q.progress;
}
/** Làm hết nhiệm vụ bằng các bé đang có mặt (mọi vùng; Xe Mỏ dắt xe sau hai bước vai). */
export function finish(w: World) {
  if (!w.cart) {
    for (let i = 0; i < 80 && act(w); i++);
  } else {
    for (const q of ['s1', 's2']) for (const s of objs(w, q)) for (const seat of present(w)) if (!w.questDone.has(s.id)) use(w, seat, s);
    if (w.quests.filter((q) => q.id !== 's3').every(isComplete)) escort(w);
  }
  return done(w);
}
