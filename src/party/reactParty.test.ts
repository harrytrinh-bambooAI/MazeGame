// TECH-103-HE 3.3, 3.5, 3.6 (thẻ P3): cờ `hx` của phòng, ảnh mang `he: 2`, chủ mới xoá hệ nhớ; tin 6 bé đi qua `splitSnap` rồi ghép lại ở máy khách.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { kitSkillsOf } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { MAX_WIRE_BYTES, wireBytes } from '@/net/connection';
import { FakeNetwork } from '@/net/fake';
import { AppMsg, SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { emptyFrame, mergeSnap } from '@/sim/netSnapshot';
import { resolveLevel } from '@/sim/resolveLevel';
import type { SimEvent } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { flush, rig } from './coopTestKit';
import { partyInfoFromSession } from './link';
import { peerCodes } from './modes';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
type R = Awaited<ReturnType<typeof rig>>;
const ALL = [true, true, true];
const party = (he = ALL, hx = ALL, midJoin = false) => rig([], undefined, midJoin, he, hx);
const flags = (r: R, key: 'elements' | 'reactions') => [0, 1, 2].map((i) => r.world(i)[key]);
const reacts = (r: R, i: number) => r.seen[i]!.filter((e) => e !== 'END' && e.type === 'react');
async function hostLeaves(r: R, old: number) {
  await r.drop(old);
  await vi.advanceTimersByTimeAsync(2100);
  await flush();
  await r.tick(40);
  return r.ctx.findIndex((c, i) => c.isHost && !r.out.has(i));
}
/** Đặt hệ `a` rồi đánh hệ `b` (hai bé) lên một quái sống của World chủ. */
function combo(w: World, a = 'lua', b = 'bang') {
  const e = w.enemies.find((x) => x.targetable)!;
  e.hp = e.maxHp = 1e9;
  w.hitEnemy(e, 10, e.pos, 0, 0, { seat: 1, element: a });
  w.hitEnemy(e, 10, e.pos, 0, 0, { seat: 0, element: b });
  return e;
}
/** Máy mã cũ: World không bao giờ bật hệ / phản ứng. */
const oldBuild = (w: World) => {
  for (const k of ['elements', 'reactions']) Object.defineProperty(w, k, { get: () => false, set: () => {}, configurable: true });
};

describe('P3: cờ phản ứng giữa các máy', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('AC-103R-3-1: mọi máy có `hx` → hai bé khác hệ đánh một quái, mọi máy thấy đúng một phản ứng', async () => {
    const r = await party();
    expect(flags(r, 'reactions')).toEqual(ALL);
    combo(r.world(0));
    await r.tick(20);
    for (const i of [0, 1, 2]) expect(reacts(r, i), `máy ${i}`).toMatchObject([{ id: 'R1', seat: 0, by: 1 }]);
  });

  it.each([
    ['một khách thiếu', [true, false, true]],
    ['chủ phòng thiếu', [false, true, true]],
  ])('AC-103R-3-2: %s `hx` → cả ván tắt phản ứng, hệ vẫn bật', async (_, hx) => {
    const r = await party(ALL, hx);
    expect(flags(r, 'elements')).toEqual(ALL);
    expect(flags(r, 'reactions')).toEqual([false, false, false]);
    combo(r.world(0));
    await r.tick(20);
    expect(reacts(r, 1)).toEqual([]);
  });

  it('một máy thiếu `he` → tắt cả hệ lẫn phản ứng, dù có `hx`', async () => {
    const r = await party([true, false, true]);
    expect([flags(r, 'elements'), flags(r, 'reactions').map((x, i) => x && r.world(i).elements)]).toEqual([[false, false, false], [false, false, false]]);
  });

  it('AC-103R-3-3: đổi chủ → chủ mới giữ phản ứng, xoá hệ nhớ còn sót nên không nổ lại', async () => {
    const r = await party();
    combo(r.world(0), 'lua', 'lua');
    await r.tick(20);
    // Máy 1 từng làm chủ còn hệ nhớ trên World của nó (ảnh không mang, không ai xoá).
    for (const e of r.world(1).enemies) Object.assign(e, { reactEl: 'lua', reactAt: 1e12, reactLockUntil: 1e12, splashLockUntil: 1e12, poisonNoKit: true });
    expect(await hostLeaves(r, 0)).toBe(1);
    const w = r.world(1);
    expect([w.elements, w.reactions, r.world(2).reactions]).toEqual([true, true, true]);
    for (const e of w.enemies) expect([e.reactEl, e.reactAt, e.reactLockUntil, e.splashLockUntil, e.poisonNoKit]).toEqual([undefined, 0, 0, 0, false]);
    const before = reacts(r, 2).length;
    const e = w.enemies.find((x) => x.targetable)!;
    e.hp = e.maxHp = 1e9;
    w.hitEnemy(e, 10, e.pos, 0, 0, { seat: 1, element: 'bang' });
    await r.tick(20);
    expect(reacts(r, 2)).toHaveLength(before);
  });

  it('AC-103R-3-3: vào lại giữa ván → ảnh đầy đủ đầu đã mang phản ứng, không nhận lại phản ứng cũ', async () => {
    const r = await party();
    combo(r.world(0));
    await r.tick(20);
    await r.reload(2);
    expect(r.world(2).reactions).toBe(true);
    expect(reacts(r, 2)).toEqual([]);
  });

  it('chủ mới là máy cũ → mọi máy tắt; đổi chủ lần nữa vẫn tắt', async () => {
    const r = await party();
    oldBuild(r.world(1));
    expect(await hostLeaves(r, 0)).toBe(1);
    await r.back();
    expect(flags(r, 'reactions')).toEqual([false, false, false]);
    await hostLeaves(r, 1);
    await r.back();
    expect(flags(r, 'reactions')).toEqual([false, false, false]);
  });

  it('máy cũ (không `he`, không `hx`) vào giữa ván đang phản ứng: vào được, nhận sự kiện lạ vẫn chạy', async () => {
    const r = await party([true, true, false], [true, true, false], true);
    oldBuild(r.world(2));
    expect([r.world(0).reactions, r.world(1).reactions]).toEqual([true, true]);
    const e = combo(r.world(0));
    await r.tick(40);
    expect(r.world(2).time).toBeGreaterThan(0);
    expect(r.world(2).enemies.find((x) => x.uid === e.uid)!.hp).toBe(e.hp);
    expect((r.ctx[2]!.client as unknown as { stats: { applyErrors: number } }).stats.applyErrors).toBe(0);
  });

  it('ảnh: `he: 2` = hệ và phản ứng, 1 = chỉ hệ; phần chia thiếu `he` giữ giá trị cũ, ảnh đầy đủ thiếu `he` là tắt', () => {
    const on = mergeSnap(emptyFrame(), { tick: 1, t: 1, full: 1, he: 2 });
    expect([on.he, on.hx]).toEqual([true, true]);
    const part = mergeSnap(on, { tick: 2, t: 2 });
    expect([part.he, part.hx]).toEqual([true, true]);
    for (const [snap, want] of [[{ full: 1, he: 1 }, [true, false]], [{ he: 1 }, [true, false]], [{ full: 1 }, [false, false]]] as const) {
      const f = mergeSnap(on, { tick: 3, t: 3, ...snap });
      expect([f.he, f.hx]).toEqual(want);
    }
  });

  it('`hello.x` với mọi công tắc bật: không quá 16 cờ, không trùng, tin hợp lệ', async () => {
    const net = new FakeNetwork();
    const modes = peerCodes(content.modes, { coop: true, gate: true, lamp: true, quiz: true }, content.coopQuests);
    const ss = [0, 1].map(() => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'mage', g: 'm', n: 'Bơ', lv: 10 }, pingMs: 1000, coop: true, he: true, hx: true, cap: 6, party6: true, cls2: true, cls3: true, cls4: true, modes }));
    const sent: AppMsg[] = [];
    const orig = ss[1]!.sendApp.bind(ss[1]);
    ss[1]!.sendApp = (d, to) => (d.k === 'hello' && sent.push(d), orig(d, to));
    ss[0]!.create();
    await flush();
    ss[1]!.join(ss[0]!.room.code!);
    await flush();
    const hello = sent[0] as Extract<AppMsg, { k: 'hello' }>;
    expect(hello.x).toEqual(expect.arrayContaining(['he', 'hx']));
    expect(new Set(hello.x).size).toBe(hello.x!.length);
    console.log('hello.x', hello.x!.length, JSON.stringify(hello.x));
    expect(hello.x!.length).toBeLessThanOrEqual(16);
    expect(AppMsg.safeParse(hello).success).toBe(true);
  });
});

// --- Tin 6 bé đi qua `splitSnap` rồi ghép lại ở máy khách ---
const CLASSES = ['guardian', 'mage', 'ranger', 'guardian', 'mage', 'ranger'] as const;
const LV = content.regionById.get('sun_moon_castle')!.levelRange![1];
const LEVEL = 'gen:sun_moon_castle:sz0';

describe('P3: 6 bé + 40 quái cùng nổ, ảnh bị chia', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(['đủ', 'mất một nửa', 'đảo thứ tự', 'mất nửa và đảo'] as const)('phần chia tới %s → máy khách ra đúng trạng thái của chủ phòng', async (fault) => {
    const sums = CLASSES.map((cls) => {
      const skills = Object.fromEntries(kitSkillsOf(content, cls).slice(0, 3).map((x, i) => [['K', 'L', 'SPACE'][i]!, { id: x.id, classId: x.classId, name: x.name.slice(0, 60), key: ['K', 'L', 'SPACE'][i]!, unlock: x.unlock, manaCost: x.manaCost, cooldownMs: x.cooldownMs, castMs: x.castMs, behavior: x.behavior, params: x.params, desc: x.desc.slice(0, 240) }]));
      return SeatSummary.parse({ stats: referenceHeroStats(content, cls, LV), weapon: cls === 'mage' ? 'wand' : cls === 'ranger' ? 'bow' : 'sword', shield: false, pet: null, skills, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
    });
    const net = new FakeNetwork();
    const now = { t: 1000 };
    const ss = sums.map((s, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: `Bé ${i}`, lv: LV }, summary: s, pingMs: 1000, graceMs: 20_000, cap: 6, he: true, hx: true }));
    ss[0]!.create();
    await flush();
    for (const s of ss.slice(1)) {
      s.join(ss[0]!.room.code!);
      await flush();
      s.setReady(true);
      await flush();
    }
    const seats = sums.map(baseOf);
    expect(ss[0]!.start({ level: LEVEL, lv: LV, seed: 's', seats })).toBe(true);
    await flush();
    /** Đang bật: giữ lại các tin `snap` của lượt này để làm hỏng đường truyền. */
    const orig = ss[0]!.sendApp.bind(ss[0]);
    let held: Parameters<typeof orig>[] | null = null;
    const sizes: number[] = [];
    ss[0]!.sendApp = ((...args: Parameters<typeof orig>) => {
      sizes.push(wireBytes(JSON.stringify({ t: 'm', d: args[0], to: args[1], v: 7 })));
      if (held && args[0].k === 'snap') return void held.push(args);
      return orig(...args);
    }) as typeof orig;
    const level = resolveLevel(content, LEVEL, LV, undefined, 6).level;
    const ctx = ss.slice(0, 2).map((s) => new PartyContext(s, partyInfoFromSession(s)!, sums, { now: () => now.t }));
    const opts = { seed: 's', creepLive: true, classKit: true, foeRespawn: true, party6: true, partyCap: 6 };
    const host = new World(level, content, { ...opts, elements: true, reactions: true, party: sums.map(seatFromSummary) });
    const guest = new World(level, content, { ...opts, party: seats.map(seatFromBase) });
    ctx[0]!.host!.attach(host);
    ctx[1]!.client!.attach(guest);
    const got: SimEvent[] = [];
    const run = async (ms: number) => {
      for (let t = 0; t < ms; t += 50) {
        now.t += 50;
        for (let i = 0; i < 3; i++) ctx[0]!.host!.afterStep();
        await flush();
        got.push(...ctx[1]!.client!.frame(50));
      }
    };
    await run(1000);
    expect([guest.elements, guest.reactions]).toEqual([true, true]);
    const emit = (e: SimEvent) => host.emit(e);
    host.heroes.forEach((h) => {
      h.addAlchBuff('5:alchemist_speed_buff_long_name', 'damage', 0.2, host.time + 60_000, host.time);
      h.addAlchBuff('react', 'speed', 0.2, host.time + 60_000, host.time);
    });
    const hit = host.enemies.slice(0, 40);
    expect(hit).toHaveLength(40);
    host.enemies.forEach((e, i) => {
      e.pos.x += 7;
      e.aggro = true;
      e.hp -= 3 + i;
      if (i < 60) emit({ type: 'enemyHit', uid: e.uid, damage: 120, x: e.pos.x, y: e.pos.y, killed: false, seat: i % 6, el: 'hoa' });
    });
    hit.forEach((e, i) => {
      host.reactionPoison(e, 60_000, i % 6);
      emit({ type: 'react', id: 'R5', uid: e.uid, x: e.pos.x, y: e.pos.y, seat: i % 6, by: (i + 1) % 6, ext: true });
      for (let k = 0; k < 2; k++) emit({ type: 'enemyHit', uid: e.uid, damage: 60, x: e.pos.x, y: e.pos.y, killed: false, seat: i % 6, rx: true });
    });
    held = [];
    now.t += 50;
    for (let i = 0; i < 3; i++) ctx[0]!.host!.afterStep();
    const parts = held as Parameters<typeof orig>[];
    held = null;
    expect(parts.length, 'ảnh phải bị chia').toBeGreaterThan(1);
    let deliver = parts;
    if (fault === 'mất một nửa') deliver = parts.filter((_, i) => i % 2 === 1); // mất cả phần đầu
    if (fault === 'đảo thứ tự') deliver = [...parts].reverse();
    if (fault === 'mất nửa và đảo') deliver = parts.filter((_, i) => i % 2 === 0).reverse();
    for (const args of deliver) orig(...args);
    await flush();
    await run(10_000); // đủ một ảnh đầy đủ định kỳ
    expect(Math.max(...sizes)).toBeLessThanOrEqual(MAX_WIRE_BYTES);
    expect([guest.elements, guest.reactions]).toEqual([true, true]);
    const state = (w: World) => ({
      e: w.enemies.filter((e) => e.alive).map((e) => [e.uid, e.hp, Math.round(e.pos.x), Math.round(e.pos.y), e.poisonStacks]),
      // Máy khách chỉ phản chiếu % tốc độ; bùa sát thương có hạn (biểu tượng), không có mức.
      h: w.heroes.map((h) => [h.hp, h.buffAmt('speed', w.time), h.alchBuff.some((b) => b.kind === 'damage' && b.until > w.time)]),
    });
    expect(state(guest)).toEqual(state(host));
    if (fault === 'đủ') expect(got.filter((e) => e.type === 'react')).toHaveLength(40);
    expect((ctx[1]!.client as unknown as { stats: { applyErrors: number } }).stats.applyErrors).toBe(0);
  });
});
