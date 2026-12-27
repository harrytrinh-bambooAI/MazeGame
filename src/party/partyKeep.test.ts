// HOTFIX 0.7.3 (IN-54): đội bền qua nhiều màn — Chơi tiếp chỉ đội trưởng, khách vào cùng ván, không tự rẽ chơi lẻ.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { createPartyContext, type PartyContext } from './context';
import { buildNextStart, nextState } from './nextRound';

const content = getContent();
const flush = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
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

export async function team(n: 2 | 3 = 3) {
  const net = new FakeNetwork();
  const sums = CLASSES.map(summaryOf);
  const mk = (i: number) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary: sums[i], pingMs: 1000, graceMs: 20_000 });
  const ss = [mk(0), mk(1), mk(2)] as [LanSession, LanSession, LanSession];
  ss[0].create();
  await flush();
  for (let i = 1; i < n; i++) {
    ss[i]!.join(ss[0].room.code!);
    await flush();
  }
  for (let i = 0; i < n; i++) ss[i]!.setPick('forest');
  await flush();
  return { net, ss, sums };
}

/** Đội trưởng bắt đầu ván; mọi máy đã `started` dựng PartyContext (như App.playParty). */
async function begin(ss: LanSession[], level: string, seed: string): Promise<(PartyContext | null)[]> {
  const info = buildNextStart(ss[0]!.room, level, LV, seed)!;
  expect(info).toBeTruthy();
  expect(ss[0]!.start(info)).toBe(true);
  await flush();
  return ss.map((s) => (s.room.phase === 'started' ? createPartyContext(s) : null));
}

describe('đội bền qua nhiều màn (IN-54)', () => {
  it('3 bé qua 3 màn liền: mỗi màn cả đội cùng vào, về sảnh vẫn một phòng, không ai rời', async () => {
    const t = await team(3);
    let level = 'gen:forest:r1';
    for (let round = 1; round <= 3; round++) {
      const ctx = await begin(t.ss, level, `seed${round}`);
      expect(ctx.every((c) => c !== null), `màn ${round}: mọi máy vào ván`).toBe(true);
      expect(ctx.map((c) => c!.info.start.level)).toEqual([level, level, level]);
      ctx[0]!.host!.end('win');
      await flush();
      for (const c of ctx) c!.close(true);
      await flush();
      for (const s of t.ss) {
        expect(s.room.phase).toBe('lobby');
        expect(s.room.members.length).toBe(3);
        expect(s.connState).toBe('open');
        s.announceElig('forest', true);
      }
      await flush();
      expect(nextState(t.ss[0].room, 'forest', false).kind).toBe('ready');
      expect(nextState(t.ss[1].room, 'forest', false).kind).toBe('guest');
      expect(nextState(t.ss[2].room, 'forest', false).kind).toBe('guest');
      level = `gen:forest:r${round + 1}`;
    }
  });
});

describe('kick / rời đội / chọn map (HOTFIX 0.7.3)', () => {
  it('đội trưởng kick: bạn bị kick đóng phòng (kicked), cả đội còn lại thấy rời; khách không kick được', async () => {
    const t = await team(3);
    expect(t.ss[1]!.kickMember(2)).toBe(false);
    expect(t.ss[0]!.kickMember(0)).toBe(false);
    expect(t.ss[0]!.kickMember(2)).toBe(true);
    await flush();
    expect(t.ss[2]!.room.phase).toBe('closed');
    expect(t.ss[2]!.room.closeReason).toBe('kicked');
    for (const s of [t.ss[0]!, t.ss[1]!]) expect(s.room.members.map((m) => m.seat)).toEqual([0, 1]);
    // bạn bị kick có thể vào lại phòng như người mới, đội vẫn còn
    expect(t.ss[0]!.room.phase).toBe('lobby');
  });
  it('thành viên rời đội: đội còn, đội trưởng giữ quyền', async () => {
    const t = await team(3);
    t.ss[2]!.leave();
    await flush();
    expect(t.ss[2]!.room.phase).toBe('idle');
    expect(t.ss[0]!.room.members.map((m) => m.seat)).toEqual([0, 1]);
    expect(t.ss[0]!.room.host).toBe(0);
  });
  it('đội trưởng chọn map: khách thấy map đó; khách không tự đổi được', async () => {
    const t = await team(3);
    t.ss[0]!.setPick('crystal_mine');
    await flush();
    for (const s of t.ss) expect(s.room.picks[0]?.r).toBe('crystal_mine');
    t.ss[1]!.setPick('forest');
    await flush();
    expect(t.ss[1]!.room.picks[1]?.r).toBe('crystal_mine'); // khách vẫn theo đội trưởng
  });
});
