// K-260101-470: chủ phòng kết ván LÀNG CHUNG (`quit`) → cả đội về sảnh của CHÍNH phòng đó, rồi vào lại làng được (2 và 3 máy).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary, VILLAGE_REGION } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf } from './summary';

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

async function village(n: number) {
  const net = new FakeNetwork();
  const sums = CLASSES.slice(0, n).map(summaryOf);
  const all = sums.map((sum, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary: sum, pingMs: 1000, graceMs: 20_000 }));
  all[0]!.create();
  await flush();
  for (const s of all.slice(1)) {
    s.join(all[0]!.room.code!);
    await flush();
  }
  for (const s of all) s.setPick(VILLAGE_REGION);
  for (const s of all.slice(1)) s.setReady(true);
  await flush();
  const start = (seed: string) => all[0]!.start({ level: VILLAGE_REGION, lv: LV, seed, seats: sums.map(baseOf) });
  expect(start('v1')).toBe(true);
  await flush();
  const ctx = all.map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum));
  });
  return { all, ctx, start };
}

describe.each([2, 3])('làng chung %i máy → sảnh của phòng', (n) => {
  it('mọi khách nhận «quit», giữ phòng (cùng mã, đủ người), đội trưởng vào lại làng được', async () => {
    const r = await village(n);
    const code = r.all[0]!.room.code;
    const ends = r.ctx.map((c) => {
      const got: string[] = [];
      c.onEnd((w) => got.push(w));
      return got;
    });
    r.ctx[0]!.host!.end('quit');
    await flush();
    expect(ends).toEqual(r.ctx.map(() => ['quit']));
    expect(r.ctx.map((c) => c.returned)).toEqual(r.ctx.map(() => true));
    for (const s of r.all) expect([s.room.phase, s.room.code, s.room.members.length, s.room.locked]).toEqual(['lobby', code, n, false]);
    for (const c of r.ctx) c.close(true);
    for (const s of r.all.slice(1)) s.setReady(true);
    await flush();
    expect(r.start('v2')).toBe(true);
    await flush();
    for (const s of r.all) expect([s.room.phase, s.room.startInfo?.level]).toEqual(['started', VILLAGE_REGION]);
  });
});
