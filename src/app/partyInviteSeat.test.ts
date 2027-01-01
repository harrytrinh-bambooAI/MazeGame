// K-251231-909 (P1): bé mới trùng số ghế của bé đã rời phải THẤY nút ➕ (cổng `inviteBlock`), bấm mời (`inviteToParty`), ✔ và vào được ván.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { PartyContext } from '@/party/context';
import { InviteInbox } from '@/party/invite';
import { partyInfoFromSession } from '@/party/link';
import { baseOf, seatFromBase, seatFromSummary } from '@/party/summary';
import { parseAsciiLevel } from '@/sim/level';
import { World } from '@/sim/world';
import { inviteBlock, inviteToParty } from '@/ui/partyInvite';

vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window

const content = getContent();
const LV = 10;
const ARENA = ['#'.repeat(40), ...Array.from({ length: 14 }, (_, i) => (i === 6 ? '#.....P' + '.'.repeat(26) + '#' : '#' + '.'.repeat(38) + '#')), '#'.repeat(40)];
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const sum = SeatSummary.parse({ stats: referenceHeroStats(content, 'mage', LV), weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });

describe('K-909 P1 — mời bé mới trùng số ghế bằng cổng của nút ➕', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('bé 1 rời, bé mới nhận ghế 1 → mời được, ✔ thì vào ván ở chỗ mới', async () => {
    const net = new FakeNetwork();
    const clock = { now: () => 1000 };
    const mkSession = (n: string) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'mage', g: 'm', n, lv: LV }, summary: sum, pingMs: 1000, graceMs: 20_000 });
    const [a, b, c] = [mkSession('Bơ'), mkSession('Sữa'), mkSession('Kem')];
    a.create();
    await flush();
    b.join(a.room.code!);
    await flush();
    b.setReady(true);
    await flush();
    const seats = [sum, sum].map(baseOf);
    expect(a.start({ level: 'gen:forest:mid1', lv: LV, seed: 's', seats })).toBe(true);
    await flush();
    const ctx = new PartyContext(a, partyInfoFromSession(a)!, [sum, sum], clock);
    const level = parseAsciiLevel('t', 'forest', LV, ARENA);
    const world = new World(level, content, { seed: 's', party: [sum, sum].map(seatFromSummary) });
    ctx.host!.attach(world);
    const guest = new PartyContext(b, partyInfoFromSession(b)!, [sum, sum], clock);
    guest.client!.attach(new World(level, content, { seed: 's', party: seats.map(seatFromBase) }));
    await flush();
    b.leave();
    await flush();
    c.join(a.room.code!);
    await flush();
    expect(c.room).toMatchObject({ me: 1, waiting: true });

    const app = { party: ctx, toast: () => {} } as unknown as App;
    const inbox = new InviteInbox(c, () => c.room.host);
    expect(inviteBlock(app, 1)).toBeNull();
    expect(inviteToParty(app, 1)).toBe(true);
    await flush();
    inbox.answer(true);
    await flush();
    await vi.dynamicImportSettled();
    await flush();
    expect(c.room.phase).toBe('started');
    expect(partyInfoFromSession(c)!.mySeat).toBe(2);
    expect(world.heroes.map((h) => h.removed)).toEqual([false, true, false]);
    expect(inviteBlock(app, 1)).toBe('🚫'); // tổ đủ 3 chỗ (tính cả chỗ bé đã rời)
    inbox.dispose();
  });
});
