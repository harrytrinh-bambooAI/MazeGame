// Chỉ cho bài kiểm: phòng 2 bé đang chơi (tổ, World, phiên thật trên relay giả). Nằm ở lớp party để bài kiểm lớp ui dùng được mà không import sim.
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { parseAsciiLevel } from '@/sim/level';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const LV = 10;
const ARENA = ['#'.repeat(40), ...Array.from({ length: 14 }, (_, i) => (i === 6 ? '#.....P' + '.'.repeat(26) + '#' : '#' + '.'.repeat(38) + '#')), '#'.repeat(40)];

export const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

/** Chủ phòng (Bơ) + một khách (Sữa) đang chơi; `newSession` = máy khác chưa vào phòng. */
export async function playingPair() {
  const content = getContent();
  const net = new FakeNetwork();
  const clock = { now: () => 1000 };
  const sum = SeatSummary.parse({ stats: referenceHeroStats(content, 'mage', LV), weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
  const newSession = (n: string) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'mage', g: 'm', n, lv: LV }, summary: sum, pingMs: 1000, graceMs: 20_000 });
  const host = newSession('Bơ');
  const guest = newSession('Sữa');
  host.create();
  await flush();
  guest.join(host.room.code!);
  await flush();
  guest.setReady(true);
  await flush();
  const seats = [sum, sum].map(baseOf);
  if (!host.start({ level: 'gen:forest:mid1', lv: LV, seed: 's', seats })) throw new Error('không bắt đầu được ván');
  await flush();
  const level = parseAsciiLevel('t', 'forest', LV, ARENA);
  const ctx = new PartyContext(host, partyInfoFromSession(host)!, [sum, sum], clock);
  const world = new World(level, content, { seed: 's', party: [sum, sum].map(seatFromSummary) });
  ctx.host!.attach(world);
  new PartyContext(guest, partyInfoFromSession(guest)!, [sum, sum], clock).client!.attach(new World(level, content, { seed: 's', party: seats.map(seatFromBase) }));
  await flush();
  return { ctx, world, host, guest, newSession };
}
