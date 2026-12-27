// (mẫu) Ván xong / host thoát → cả phòng (nhóm cũ + bé đang chờ ⏳) về sảnh cùng bản đồ, giữ kết nối, vào được ván kế (K-251226-20).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf } from './summary';
import { ELIG_WAIT_MS, buildNextStart, eligibleFor, nextState } from './nextRound';

const content = getContent();
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const CLASSES = ['guardian', 'ranger', 'mage'] as const;
const LV = 10;

function summaryOf(cls: (typeof CLASSES)[number]): SeatSummary {
  const sk = skillsFor(content, cls, LV);
  const gear = referenceHeroGear(content, cls, LV);
  return SeatSummary.parse({
    stats: referenceHeroStats(content, cls, LV),
    weapon: cls === 'guardian' ? 'sword' : cls === 'ranger' ? 'bow' : 'wand',
    shield: cls === 'guardian',
    pet: null,
    skills: Object.fromEntries(Object.entries(sk).map(([k, s]) => [k, { id: s.id, classId: s.classId, name: s.name, key: s.key, unlock: s.unlock, manaCost: s.manaCost, cooldownMs: s.cooldownMs, castMs: s.castMs, behavior: s.behavior, params: s.params, desc: s.desc }])),
    gear: { rangedDamage: gear.rangedDamage, skillCost: gear.skillCost, cdr: gear.cdr, manaRegen: gear.manaRegen, specials: gear.specials },
    potionPct: 0.35,
  });
}

/** Bơ (host) + Sữa vào ván bản đồ `forest`; Kem vào muộn → ⏳ chờ. */
async function rig() {
  const net = new FakeNetwork();
  const sums = CLASSES.map(summaryOf);
  const mk = (i: number) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary: sums[i], pingMs: 1000, graceMs: 20_000 });
  const [a, b, c] = [mk(0), mk(1), mk(2)] as [LanSession, LanSession, LanSession];
  a.create();
  await flush();
  b.join(a.room.code!);
  await flush();
  for (const s of [a, b]) s.setPick('forest');
  b.setReady(true);
  await flush();
  expect(a.start({ level: 'gen:forest:lr1', lv: LV, seed: 'lr', seats: sums.slice(0, 2).map(baseOf) })).toBe(true);
  await flush();
  c.join(a.room.code!);
  await flush();
  c.setPick('forest');
  await flush();
  expect(c.room.waiting).toBe(true);
  const ctx = [a, b].map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum));
  }) as [PartyContext, PartyContext];
  return { net, a, b, c, ctx };
}


describe('Chơi tiếp cả đội (PARTY-NEXT-01)', () => {
  const won = async () => {
    const r = await rig();
    r.ctx[0].host!.end('win');
    await flush();
    r.ctx[0].close(true);
    r.ctx[1].close(true);
    return r;
  };

  it('eligibleFor: Rừng luôn mở; vùng chưa mở hoặc thiếu cấp → không', () => {
    expect(eligibleFor(content, 'forest', [], 1)).toBe(true);
    expect(eligibleFor(content, 'crystal_mine', [], 30)).toBe(false);
    expect(eligibleFor(content, 'crystal_mine', ['crystal_mine'], 5)).toBe(false);
    expect(eligibleFor(content, 'crystal_mine', ['crystal_mine'], 11)).toBe(true);
    expect(eligibleFor(content, 'nope', ['nope'], 99)).toBe(false);
  });

  it('cả đội đủ điều kiện: đội trưởng ready, khách guest; một lệnh → mọi máy cùng vào màn mới', async () => {
    const r = await won();
    expect(nextState(r.a.room, 'forest', false).kind).toBe('wait');
    for (const s of [r.a, r.b, r.c]) s.announceElig('forest', true);
    await flush();
    expect(nextState(r.a.room, 'forest', false).kind).toBe('ready');
    expect(nextState(r.b.room, 'forest', false).kind).toBe('guest');
    const info = buildNextStart(r.a.room, 'gen:forest:next1', LV, 'seedseed1234')!;
    expect(info.seats).toHaveLength(3);
    expect(r.a.start(info)).toBe(true);
    await flush();
    for (const s of [r.a, r.b, r.c]) {
      expect(s.room.phase).toBe('started');
      expect(s.room.startInfo?.level).toBe('gen:forest:next1');
      expect(s.room.party).toEqual([0, 1, 2]);
    }
  });

  it('một bé chưa đủ điều kiện: đội trưởng blocked (🔒 đúng bé đó), khách cũng thấy; Chơi lại vẫn bắt đầu được', async () => {
    const r = await won();
    r.a.announceElig('forest', true);
    r.b.announceElig('forest', true);
    r.c.announceElig('forest', false);
    await flush();
    expect(nextState(r.a.room, 'forest', false)).toEqual({ kind: 'blocked', blocked: [2] });
    expect(nextState(r.b.room, 'forest', false)).toEqual({ kind: 'guest', blocked: [2] });
    // Chơi lại đúng màn vừa chơi vẫn dùng được cho cả đội.
    const info = buildNextStart(r.a.room, 'gen:forest:lr1', LV, 'seedseed1234')!;
    expect(r.a.start(info)).toBe(true);
    await flush();
    expect(r.b.room.phase).toBe('started');
  });

  it('máy cũ không báo elig: chờ rồi đội trưởng vẫn dẫn cả đội (ready), không rời phòng chơi lẻ', async () => {
    const r = await won();
    r.a.announceElig('forest', true);
    r.b.announceElig('forest', true); // c = máy cũ
    await flush();
    expect(nextState(r.a.room, 'forest', false).kind).toBe('wait');
    expect(nextState(r.a.room, 'forest', true).kind).toBe('ready');
    expect(ELIG_WAIT_MS).toBeGreaterThan(0);
  });

  it('bản đồ khác tin elig cũ: không tính; mình đứng một mình trong phòng = solo', async () => {
    const r = await won();
    for (const s of [r.a, r.b, r.c]) s.announceElig('crystal_mine', true);
    await flush();
    expect(nextState(r.a.room, 'forest', false).kind).toBe('wait');
    const solo = await rig();
    solo.b.leave();
    solo.c.leave();
    await flush();
    expect(nextState(solo.a.room, 'forest', true).kind).toBe('solo');
  });

  it('thiếu tóm tắt nhân vật của ai đó → không dựng được ván (null); host báo `home` cả đội, khách tăng homeCall', async () => {
    const r = await won();
    const m = r.a.room.members.map((x) => (x.seat === 1 ? { ...x, sum: undefined } : x));
    expect(buildNextStart({ ...r.a.room, members: m }, 'gen:forest:x', LV, 's')).toBeNull();
    expect(r.b.homeAll()).toBe(false);
    expect(r.a.homeAll()).toBe(true);
    await flush();
    expect(r.b.room.homeCall).toBe(1);
    expect(r.c.room.homeCall).toBe(1);
    expect(r.a.room.homeCall).toBe(0);
  });

  it('bạn rời phòng: bỏ báo elig của bạn đó', async () => {
    const r = await won();
    for (const s of [r.a, r.b, r.c]) s.announceElig('forest', true);
    await flush();
    r.c.leave();
    await flush();
    expect(r.a.room.elig[2]).toBeUndefined();
    expect(nextState(r.a.room, 'forest', false).kind).toBe('ready');
  });
});
