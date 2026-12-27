// Ván xong / host thoát → cả phòng (nhóm cũ + bé đang chờ ⏳) về sảnh cùng bản đồ, giữ kết nối, vào được ván kế (K-251226-20).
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

describe('xong ván → về sảnh (K-251226-20)', () => {
  it('host kết thúc (thắng): nhóm cũ và bé chờ cùng về sảnh, giữ phòng + bản đồ, hết chờ', async () => {
    const r = await rig();
    const ends: string[] = [];
    r.ctx[1].onEnd((w) => ends.push(w));
    r.ctx[0].host!.end('win');
    await flush();
    expect(ends).toEqual(['win']);
    for (const s of [r.a, r.b, r.c]) {
      expect(s.room.phase).toBe('lobby');
      expect(s.room.waiting).toBe(false);
      expect(s.room.locked).toBe(false);
      expect(s.room.party).toEqual([]);
      expect(s.room.members).toHaveLength(3);
      expect(s.room.members.every((m) => !m.ready)).toBe(true);
      expect(s.connState).toBe('open');
    }
    expect(r.ctx[0].returned && r.ctx[1].returned).toBe(true);
    // App chỉ ngắt dây nối, không rời phòng.
    r.ctx[0].close(true);
    r.ctx[1].close(true);
    await flush();
    expect(r.a.room.phase).toBe('lobby');
    expect(r.b.room.phase).toBe('lobby');
    expect(r.c.room.members).toHaveLength(3);
  });

  it('host thoát giữa ván (quit): bé chờ về sảnh, không "Đội nghỉ"; cả ba cùng map vào ván kế (đếm 3-2-1)', async () => {
    const r = await rig();
    r.ctx[0].host!.end('quit');
    await flush();
    expect(r.c.room.phase).toBe('lobby');
    expect(r.c.room.closeReason).toBeNull();
    r.ctx[0].close(true);
    r.ctx[1].close(true);
    // Chế độ đội trưởng: không còn ✅; host bấm 🚀 → đếm cho các bé cùng map.
    r.a.go();
    await flush();
    // Mỗi bé còn nhớ bản đồ của nhau → host đủ nhóm 3 bé cùng map.
    expect(r.a.room.count?.party.sort()).toEqual([0, 1, 2]);
  });

  it('phòng đã đóng (cả đội rời): không giữ phiên — close(true) vẫn rời hẳn', async () => {
    const r = await rig();
    r.a.leave();
    r.b.leave();
    r.c.leave();
    await flush();
    expect(r.ctx[1].returned).toBe(false);
    r.ctx[1].close(true);
    expect(r.b.room.phase).toBe('idle');
  });
});
