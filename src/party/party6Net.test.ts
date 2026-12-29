// 0.9.2b (K-251229-356) · Tổ 6 bé qua relay GIẢ (FakeNetwork hiểu v7, không cần relay thật):
// phòng 6 / khoá 3 khi có máy cũ (AC-092-11-1..4), ván ≤ 3 theo lock.party (AC-092-11-6, PD-538), R7 EST-092: input khách chỉ tới host.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { MAX_MEMBERS, P6_FLAG, ROOM_MAX_P6, SeatSummary, VILLAGE_REGION, type AppMsg } from '@/net/protocol';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { ClientLink, partyInfoFromSession } from './link';
import { baseOf, seatFromBase } from './summary';

const content = getContent();
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const CLASSES = ['guardian', 'ranger', 'mage', 'guardian', 'ranger', 'mage'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LV = 10;
function summaryOf(cls: (typeof CLASSES)[number]): SeatSummary {
  const sk = skillsFor(content, cls, LV);
  const gear = referenceHeroGear(content, cls, LV);
  return SeatSummary.parse({
    stats: referenceHeroStats(content, cls, LV),
    weapon: WEAPON[cls],
    shield: cls === 'guardian',
    pet: null,
    skills: Object.fromEntries(Object.entries(sk).map(([k, s]) => [k, { id: s.id, classId: s.classId, name: s.name, key: s.key, unlock: s.unlock, manaCost: s.manaCost, cooldownMs: s.cooldownMs, castMs: s.castMs, behavior: s.behavior, params: s.params, desc: s.desc }])),
    gear: { rangedDamage: gear.rangedDamage, skillCost: gear.skillCost, cdr: gear.cdr, manaRegen: gear.manaRegen, specials: gear.specials },
    potionPct: 0.35,
  });
}

let net: FakeNetwork;
beforeEach(() => {
  vi.useFakeTimers();
  net = new FakeNetwork();
});
afterEach(() => vi.useRealTimers());

const mk = (i: number, party6: boolean) =>
  new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i % 6]!, g: 'm', lv: LV }, summary: summaryOf(CLASSES[i % 6]!), party6, pingMs: 60_000, graceMs: 20_000 });

/** Chủ phòng (cờ `hostP6`) tạo; các bé theo `guests` (cờ party6 từng bé) vào lần lượt. */
async function team(hostP6: boolean, guests: boolean[]) {
  const host = mk(0, hostP6);
  host.create();
  await flush();
  const all = [host];
  for (const [i, p6] of guests.entries()) {
    const g = mk(i + 1, p6);
    g.join(host.room.code!);
    await flush();
    all.push(g);
  }
  return all;
}

describe('FakeNetwork v7 (giống relay thật core.mjs)', () => {
  it('cờ tắt: phòng 3 như 0.9.1 (v6, max 3, bé thứ 4 bị full)', async () => {
    const all = await team(false, [false, false, false]);
    expect(all[0]!.room.max).toBe(MAX_MEMBERS);
    expect(all.slice(0, 3).every((s) => s.room.phase === 'lobby')).toBe(true);
    expect(all[3]!.room.error).toBe('full');
    expect(net.rooms.values().next().value!.members.size).toBe(3);
  });

  it('cờ bật mọi máy: phòng nhận đủ 6 (ghế 0..5), bé thứ 7 bị full, mọi máy thấy max 6 + cờ p6', async () => {
    const all = await team(true, [true, true, true, true, true, true]);
    const six = all.slice(0, 6);
    expect(six.map((s) => s.room.me)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(six.every((s) => s.room.max === ROOM_MAX_P6 && s.room.members.length === 6)).toBe(true);
    expect(all[6]!.room.error).toBe('full');
    expect(all[0]!.room.members.filter((m) => m.seat !== 0).every((m) => m.f?.includes(P6_FLAG))).toBe(true);
  });

  it('có máy cũ (v6) vào trước ghế 3: phòng khoá 3; máy cũ không vào được khi đã có ghế ≥ 3', async () => {
    const a = await team(true, [false, true]);
    expect(a[1]!.room.phase).toBe('lobby');
    expect(a[2]!.room.phase).toBe('lobby');
    expect(a[2]!.room.max).toBe(MAX_MEMBERS);
    const late = mk(3, true);
    late.join(a[0]!.room.code!);
    await flush();
    expect(late.room.error).toBe('full');
    const b = await team(true, [true, true, true, false]);
    expect(b[3]!.room.me).toBe(3);
    expect(b[4]!.room.error).toBe('full');
  });

  it('danh sách phòng: máy v7 thấy n thật, máy cũ thấy n cắt 3 + đầy', async () => {
    await team(true, [true, true, true]);
    const seen: Record<string, unknown> = {};
    for (const p6 of [true, false]) {
      const s = mk(5, p6);
      s.browse();
      await flush();
      seen[String(p6)] = s.room.rooms[0];
    }
    expect(seen['true']).toMatchObject({ n: 4, max: 6, full: false });
    expect(seen['false']).toMatchObject({ n: 3, max: 3, full: true });
  });
});

describe('Phòng 6 bé: ván ≤ 3 (PD-538) + R7 input khách chỉ tới host', () => {
  it('bắt đầu ván: lock.party = 3 bé (chủ phòng + chỗ nhỏ), bé 3..5 chờ; input/snap không tới ai ngoài đích', async () => {
    const all = await team(true, [true, true, true, true, true]);
    for (const s of all.slice(1)) s.setReady(true);
    await flush();
    const got: { to: number; from: number; k: string }[] = [];
    all.forEach((s, i) => s.onApp((from: number, d: AppMsg) => got.push({ to: i, from, k: d.k })));
    const host = all[0]!;
    const seats = [0, 1, 2].map((i) => baseOf(summaryOf(CLASSES[i]!)));
    expect(host.start({ level: 'gen:forest:p6', lv: LV, seed: 'p6', seats })).toBe(true);
    await flush();
    expect([...net.rooms.values()][0]!.party).toEqual(new Set([0, 1, 2]));
    expect(all.slice(0, 3).map((s) => s.room.phase)).toEqual(['started', 'started', 'started']);
    expect(all.slice(3).every((s) => s.room.phase !== 'started')).toBe(true);
    // Hai khách trong ván đẩy input 30 Hz trong 1 giây.
    const links = [1, 2].map((i) => {
      const info = partyInfoFromSession(all[i]!)!;
      const c = new ClientLink(all[i]!, info, { now: () => Date.now() });
      c.attach(new World(resolveLevel(content, info.start.level, LV).level, content, { seed: info.start.seed, party: info.start.seats.map(seatFromBase) }));
      return c;
    });
    got.length = 0;
    for (let t = 0; t < 30; t++) {
      vi.advanceTimersByTime(34);
      links.forEach((c, i) => c.push({ mx: i ? 1 : -1, my: 0, attack: t % 5 === 0, interact: false }, false));
      await flush();
    }
    const ins = got.filter((g) => g.k === 'in');
    expect(ins.length).toBeGreaterThanOrEqual(40);
    expect(new Set(ins.map((g) => g.to))).toEqual(new Set([0]));
    expect(new Set(ins.map((g) => g.from))).toEqual(new Set([1, 2]));
  });
});

describe('FakeNetwork: máy cũ không thấy ghế ≥ 3 (AC-092-11-4)', () => {
  it('phòng có máy v6: bé v7 thứ 4 bị full, máy v6 chỉ thấy ghế 0..2', async () => {
    const all = await team(true, [false, true, true]);
    expect(all[3]!.room.error).toBe('full');
    expect(all[1]!.room.members.map((m) => m.seat)).toEqual([0, 1, 2]);
  });
});

describe('K-251229-366 · làng chung 6 bé (FakeNetwork giống relay thật)', () => {
  it('chọn làng: cả 6 vào, lock.party = 6, mọi máy ở `started`, không bé nào ⏳', async () => {
    const all = await team(true, [true, true, true, true, true]);
    all[0]!.setPick(VILLAGE_REGION);
    await flush();
    const seats = all.map((_, i) => baseOf(summaryOf(CLASSES[i]!)));
    expect(all[0]!.start({ level: VILLAGE_REGION, lv: LV, seed: 'v6', seats })).toBe(true);
    await flush();
    expect([...net.rooms.values()][0]!.party).toEqual(new Set([0, 1, 2, 3, 4, 5]));
    expect(all.map((s) => s.room.phase)).toEqual(Array(6).fill('started'));
    expect(all.some((s) => s.room.waiting)).toBe(false);
  });
  it('cờ tắt: làng vẫn 3 bé như 0.9.1 (phòng max 3)', async () => {
    const all = await team(false, [false, false]);
    all[0]!.setPick(VILLAGE_REGION);
    await flush();
    expect(all[0]!.start({ level: VILLAGE_REGION, lv: LV, seed: 'v3', seats: all.map((_, i) => baseOf(summaryOf(CLASSES[i]!))) })).toBe(true);
    await flush();
    expect([...net.rooms.values()][0]!.party).toEqual(new Set([0, 1, 2]));
  });
});
