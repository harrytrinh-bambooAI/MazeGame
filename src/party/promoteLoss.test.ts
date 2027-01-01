// K-251231-739 / 780 (S98-18): chủ phòng mới phải giữ sàn máu quái, buff Dược Sĩ đang chạy, trần khiên đồ như chủ phòng cũ.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildContent, RAW_CONTENT, type Content } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { engineLoadoutOf } from '@/sim/engines/lanes';
import { Enemy } from '@/sim/enemy';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf, enginesForParty, seatFromBase, seatFromSummary } from './summary';

const mk = (t4Live: boolean) => buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live } });
const LV = 10;
const LEVEL = 'gen:forest:promo1';
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

/** `withEng` false = máy cũ (tóm tắt không có `eng` → không có cờ ở hello). */
const summaryOf = (content: Content, i: number, withEng: boolean): SeatSummary =>
  SeatSummary.parse({
    // Hộ vệ đánh mạnh nhất đội: sàn máu quái tính theo đòn × `basicMul` của nghề (ảnh khách không có).
    stats: { ...referenceHeroStats(content, CLASSES[i]!, LV), ...(i === 0 ? { atk: 200 } : {}) },
    weapon: WEAPON[CLASSES[i]!],
    shield: i === 0,
    pet: null,
    skills: {},
    gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [{ id: 'periodic_shield', value: 0.5, cooldownMs: 8000 }] },
    potionPct: 0.35,
    ...(withEng ? { eng: engineLoadoutOf(content, CLASSES[i]!, {}) } : {}),
    kit: kitCombat(content, CLASSES[i]!, LV),
  });

/** Phòng `n` máy như MazeScene: host dựng World bằng `enginesForParty`, khách là World phản chiếu. */
async function rig(content: Content, n: number, old: number[] = []) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.slice(0, n).map((_, i) => summaryOf(content, i, !old.includes(i)));
  const sessions = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary, pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const start = { level: LEVEL, lv: LV, seed: 'promo-seed', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const ctx = sessions.map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
  });
  const worlds = ctx.map((c) => {
    const engines = c.isHost ? enginesForParty(content, c.sums, c.info.party, c.session.room) : null;
    const w = new World(resolveLevel(content, LEVEL, LV).level, content, { seed: start.seed, creepLive: true, classKit: true, buffDrops: true, party: start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b))), ...(engines ? { engines } : {}) });
    if (c.host) c.host.attach(w);
    else c.client!.attach(w);
    return w;
  });
  await flush();
  const tick = async () => {
    now.t += 1000 / 60;
    ctx.forEach((c, i) => {
      const h = c.host;
      if (h) {
        if (h.paused) return;
        worlds[i]!.step(h.inputs(idle));
        worlds[i]!.drainEvents();
        h.afterStep();
      } else if (c.client) {
        c.client.frame(1000 / 60);
        c.client.push(idle, false);
      }
    });
    await flush();
  };
  for (let i = 0; i < 40; i++) await tick();
  /** Chủ phòng rớt quá ân hạn → relay chọn chỗ 1. */
  const dropHost = async () => {
    net.down = true;
    net.all[0]!.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(ctx[1]!.isHost).toBe(true);
  };
  return { sessions, ctx, worlds, sums, tick, dropHost, net };
}

/** Máu / đòn của một quái MỚI sinh trong World `w` (mọi loại quái, thường + tinh anh). */
const spawned = (w: World) =>
  [...w.content.enemies.values()].flatMap((def) =>
    [false, true].map((elite) => {
      const e = new Enemy(9000, 'x', def, 1, { x: 0, y: 0 }, elite);
      e.applyParty(w.scale, w.creep);
      return `${def.id}:${elite}:${e.maxHp}:${e.atk}`;
    }),
  );

describe('S98-18 đổi chủ phòng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each([2, 3])('%i bé · quái sinh sau đổi chủ có máu và đòn như chủ cũ (K-739)', async (n) => {
    const r = await rig(mk(false), n);
    const before = spawned(r.worlds[0]!);
    await r.dropHost();
    expect(spawned(r.worlds[1]!)).toEqual(before);
    expect(r.worlds[1]!.creep).toEqual(r.worlds[0]!.creep);
  });

  it('buff Dược Sĩ đang chạy còn nguyên mức; ném lại cùng chiêu không cộng đôi (K-739)', async () => {
    const r = await rig(mk(false), 2);
    const w0 = r.worlds[0]!;
    const h = w0.heroes[1]!;
    h.addAlchBuff('0:bless', 'damage', 0.2, w0.time + 60_000, w0.time);
    h.addAlchBuff('0:bless', 'speed', 0.15, w0.time + 60_000, w0.time);
    h.addAlchBuff('0:bless', 'def', 0.25, w0.time + 60_000, w0.time);
    for (let i = 0; i < 20; i++) await r.tick();
    await r.dropHost();
    const w = r.worlds[1]!;
    const g = w.heroes[1]!;
    const read = () => (['damage', 'speed', 'def'] as const).map((k) => g.alchAmt(k, w.time));
    expect(read()).toEqual([0.2, 0.15, 0.25]);
    g.addAlchBuff('0:bless', 'damage', 0.2, w.time + 60_000, w.time);
    expect(g.alchAmt('damage', w.time)).toBe(0.2);
  });

  it('trần khiên đồ 30 % giữ sau đổi chủ dù tóm tắt gửi 50 % (K-780)', async () => {
    const content = mk(false);
    const r = await rig(content, 2);
    await r.dropHost();
    for (const h of r.worlds[1]!.heroes) expect(h.gearShieldPct).toBe(content.combat.liveRules.gearShieldMax);
  });


  it('H1: vật bổ trợ rơi sau đổi chủ không trùng số với vật còn trên đất (K-892)', async () => {
    const r = await rig(mk(false), 2);
    const w0 = r.worlds[0]! as unknown as { buffSeq: number; buffDrops: { id: number; kind: string; x: number; y: number }[] };
    w0.buffSeq = 2;
    w0.buffDrops.push({ id: 1, kind: 'speed', x: 16, y: 16 }, { id: 2, kind: 'regen', x: 48, y: 16 });
    for (let i = 0; i < 20; i++) await r.tick();
    await r.dropHost();
    const w = r.worlds[1]! as unknown as { buffDrops: { id: number }[]; buffRng: { chance(p: number): boolean }; maybeDropBuff(e: unknown): void; enemies: unknown[] };
    expect(w.buffDrops.map((d) => d.id)).toEqual([1, 2]);
    w.buffRng.chance = () => true;
    w.maybeDropBuff(w.enemies[0]);
    expect(w.buffDrops.map((d) => d.id)).toEqual([1, 2, 3]);
  });

  it('H2: quái có sẵn giữ máu tối đa của chủ cũ; chưa bị đánh thì đầy máu, đã bị đánh giữ đúng máu (K-892)', async () => {
    const r = await rig(mk(false), 2);
    const dump = (w: World) => w.enemies.map((e) => [e.uid, e.hp, e.maxHp, e.atk]);
    r.worlds[0]!.enemies[1]!.hp -= 50;
    for (let i = 0; i < 20; i++) await r.tick();
    const before = dump(r.worlds[0]!);
    await r.dropHost();
    expect(dump(r.worlds[1]!)).toEqual(before);
  });

  const maxes = (w: World) => w.enemies.map((e) => [e.uid, e.hp, e.maxHp]);
  /** Đánh một con, cho chủ phòng chạy thêm, đổi chủ: máu / máu tối đa của mọi quái phải y nguyên. */
  const keepsAcrossPromote = async (r: Awaited<ReturnType<typeof rig>>) => {
    r.worlds[0]!.enemies[1]!.hp -= 50;
    for (let i = 0; i < 20; i++) await r.tick();
    const before = maxes(r.worlds[0]!);
    await r.dropHost();
    expect(maxes(r.worlds[1]!)).toEqual(before);
  };

  it('K-909: chủ cũ là máy chưa gửi máu tối đa → vẫn tính theo sàn như K-892', async () => {
    const orig = World.prototype.rebuildCreep;
    const spy = vi.spyOn(World.prototype, 'rebuildCreep').mockImplementation(function (this: World) {
      orig.call(this);
    });
    await keepsAcrossPromote(await rig(mk(false), 2));
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it('P2: đòn mạnh nhất tăng giữa ván (200 → 260) rồi đổi chủ → quái có sẵn giữ máu tối đa', async () => {
    const r = await rig(mk(false), 2);
    const s = r.sums[0]!;
    r.sessions[0]!.setHero({ cls: 'guardian', g: 'm', n: 'Bơ', lv: LV }, { ...s, stats: { ...s.stats, atk: 260 } });
    r.worlds[0]!.heroes[0]!.atk = 260;
    await flush();
    await keepsAcrossPromote(r);
  });

  it('P2: bé thứ ba mạnh hơn (đòn 260) vào giữa ván rồi đổi chủ → quái có sẵn giữ máu tối đa', async () => {
    const content = mk(false);
    const r = await rig(content, 2);
    const b = summaryOf(content, 0, true);
    const sum = { ...b, stats: { ...b.stats, atk: 260 } };
    const s = new LanSession({ url: 'ws://x/lan', WebSocketCtor: r.net.WebSocketCtor, hero: { cls: 'guardian', g: 'm', n: 'Kem', lv: LV }, summary: sum, pingMs: 1000, graceMs: 20_000 });
    s.join(r.sessions[0]!.room.code!);
    await flush();
    await r.tick();
    expect(r.ctx[0]!.host!.addMember(s.room.me, seatFromSummary(sum), baseOf(sum), sum)).toBe(true);
    await flush();
    await keepsAcrossPromote(r);
  });

  it('H7: mốc khiên bong bóng còn sau đổi chủ nên khiên đồ không đè (K-892)', async () => {
    const r = await rig(mk(false), 2);
    const w0 = r.worlds[0]!;
    const h = w0.heroes[1]!;
    h.gearShield = 120;
    h.gearShieldUntil = h.itemShieldUntil = w0.time + 60_000;
    for (let i = 0; i < 20; i++) await r.tick();
    const until = h.itemShieldUntil;
    await r.dropHost();
    expect(r.worlds[1]!.heroes[1]!.itemShieldUntil).toBeCloseTo(until, 0);
  });
});
