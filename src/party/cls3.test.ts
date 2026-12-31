// S97-18 (C11, R2 của Ben): ghế Dược Sĩ cần cờ `cls3` của host và mọi khách trong tổ; khách 0.9.6 (không cờ) bị chặn bắt đầu; khoá theo host. Relay giả cục bộ (FakeNetwork). Không đổi PROTOCOL_VERSION.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { CLS2_FLAG, CLS3_FLAG, PROTOCOL_VERSION } from '@/net/protocol';
import { cls2ForParty, cls3ForParty, cls3HostLock } from '@/party/summary';
import { buildNextStart } from '@/party/nextRound';
import type { App } from '@/app/App';
import { inviteBlock, inviteToParty } from '@/ui/partyInvite';

vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
const hero = (cls: string, n = 'x') => ({ cls, g: 'm' as const, n, lv: 2 });
const members = (m: { seat: number; cls: string; f?: string[] }[]) => m.map((x) => ({ seat: x.seat, hero: hero(x.cls), ...(x.f ? { f: x.f } : {}) }));
const room = (me: number, m: { seat: number; cls: string; f?: string[] }[]) => ({ me, members: members(m) }) as never;

describe('S97-18 cls3ForParty', () => {
  it('đủ cờ: bắt đầu được', () => {
    expect(cls3ForParty(room(0, [{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'alchemist', f: [CLS3_FLAG] }]), true)).toBe(true);
  });
  it('khách 0.9.6 (không cờ) cùng phòng có Dược Sĩ: chặn', () => {
    expect(cls3ForParty(room(0, [{ seat: 0, cls: 'alchemist' }, { seat: 1, cls: 'mage', f: ['mid'] }]), true)).toBe(false);
  });
  it('host thiếu cờ: chặn', () => {
    expect(cls3ForParty(room(0, [{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'alchemist', f: [CLS3_FLAG] }]), false)).toBe(false);
  });
  it('không có Dược Sĩ: máy cũ chơi như 0.9.6', () => {
    expect(cls3ForParty(room(0, [{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'mage' }]), false)).toBe(true);
  });
  it('hai cờ độc lập (AC-097-10-9): A cls2+cls3, B chỉ cls2, C chỉ cls3', () => {
    const r = room(0, [{ seat: 0, cls: 'assassin' }, { seat: 1, cls: 'alchemist', f: [CLS2_FLAG] }, { seat: 2, cls: 'mage', f: [CLS3_FLAG] }]);
    expect(cls2ForParty(r, true)).toBe(false); // C thiếu cls2
    expect(cls3ForParty(r, true)).toBe(false); // B thiếu cls3
    const only3 = room(0, [{ seat: 0, cls: 'alchemist' }, { seat: 1, cls: 'mage', f: [CLS3_FLAG] }]);
    expect(cls3ForParty(only3, true)).toBe(true);
    expect(cls2ForParty(only3, false)).toBe(true); // không Sát Thủ: không cần cls2
  });
});

describe('S97-18 cls3HostLock (khoá Dược Sĩ khi host thiếu cờ)', () => {
  let net: FakeNetwork;
  beforeEach(() => {
    vi.useFakeTimers();
    net = new FakeNetwork();
  });
  afterEach(() => vi.useRealTimers());
  const mk = (h: ReturnType<typeof hero>, cls3: boolean) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: h, pingMs: 1000, graceMs: 20_000, ...(cls3 ? { cls3 } : {}) });
  async function mkRoom(hostCls3: boolean) {
    const host = mk(hero('guardian', 'Chu'), hostCls3);
    host.browse();
    await flush();
    host.create();
    await flush();
    const guest = mk(hero('alchemist', 'Bong'), true);
    guest.browse();
    await flush();
    guest.join(host.room.code!);
    await flush();
    return { host, guest };
  }
  it('host thiếu cờ: khách thấy khoá; host không tự khoá; bắt đầu cùng Dược Sĩ vẫn bị chặn', async () => {
    const { host, guest } = await mkRoom(false);
    expect(guest.room.members).toHaveLength(2);
    expect(cls3HostLock(guest.room)).toBe(true);
    expect(cls3HostLock(host.room)).toBe(false);
    expect(cls3ForParty({ me: guest.room.me, members: guest.room.members }, true)).toBe(false);
  });
  it('host đủ cờ cls3: không khoá', async () => {
    const { guest } = await mkRoom(true);
    expect(cls3HostLock(guest.room)).toBe(false);
  });
  it('hello.f mang cls3 khi bật; PROTOCOL_VERSION giữ 6', async () => {
    const { guest } = await mkRoom(true);
    expect(guest.room.members.find((m) => m.seat === guest.room.host)?.f).toContain(CLS3_FLAG);
    expect(PROTOCOL_VERSION).toBe(6);
  });
});

// K-251231-707 P2 (REVIEW-DUOC-SI-C3C11): hai cửa vào ván sau sảnh (Chơi tiếp / Chơi lại / Về làng, mời giữa ván) cũng phải hỏi cờ nghề mới, cả hai chiều.
type M = { seat: number; cls: string; f?: string[] };
const OK = ['mid', 'soc', CLS3_FLAG];
const OLD = ['mid', 'soc'];
const sum = { stats: {}, weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] } };
const nextRoom = (m: M[]) => ({ me: 0, host: 0, picks: {}, members: m.map((x) => ({ seat: x.seat, hero: hero(x.cls), sum, f: x.f })) }) as never;
const next = (m: M[], flags: { cls2?: boolean; cls3?: boolean }) => buildNextStart(nextRoom(m), 'village', 3, 's', flags);
/** Tổ đang chơi = mọi bé trong `party`; `guest` là bạn đang chờ được mời. */
function partyApp(party: M[], guest: M, flags: { cls2?: boolean; cls3?: boolean }, gone: number[] = []) {
  let onApp: (from: number, d: unknown) => void = () => {};
  const added: number[] = [];
  const members = [...party.filter((x) => !gone.includes(x.seat)), guest].map((x) => ({ seat: x.seat, hero: hero(x.cls), sum, f: x.f }));
  const session = { room: { me: 0, host: 0, members }, cls2: !!flags.cls2, cls3: !!flags.cls3, sendApp: () => true, onApp: (fn: typeof onApp) => ((onApp = fn), () => {}) };
  const app = { toast: () => {}, party: { host: { addMember: (ls: number) => (added.push(ls), true) }, session, info: { party: party.map((x) => x.seat), profiles: party.map((x) => hero(x.cls)) } } } as unknown as App;
  return { app, added, members, answer: (from: number) => onApp(from, { k: 'invAns', ok: true }) };
}

describe('K-707 P2 · cls3 ở ván kế (buildNextStart)', () => {
  const host: M = { seat: 0, cls: 'alchemist' };
  it('phòng Dược Sĩ + khách 0.9.6 → không dựng ván', () => {
    expect(next([host, { seat: 1, cls: 'mage', f: OLD }], { cls3: true })).toBeNull();
  });
  it('khách Dược Sĩ, host chưa bật cờ → không dựng ván', () => {
    expect(next([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'alchemist', f: OK }], {})).toBeNull();
  });
  it('đủ cờ, hoặc không có Dược Sĩ → như cũ', () => {
    expect(next([host, { seat: 1, cls: 'mage', f: OK }], { cls3: true })?.seats).toHaveLength(2);
    expect(next([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'guardian', f: OLD }], {})?.seats).toHaveLength(2);
  });
});

describe('K-707 P2 · cls3 ở lời mời giữa ván (inviteBlock)', () => {
  const h: M = { seat: 0, cls: 'alchemist' };
  it('khách 0.9.6 vào tổ có Dược Sĩ → 🔄', () => {
    expect(inviteBlock(partyApp([h], { seat: 1, cls: 'mage', f: OLD }, { cls3: true }).app, 1)).toBe('🔄');
  });
  it('Dược Sĩ vào tổ có máy 0.9.6 → 🔄; host chưa bật cờ cũng 🔄', () => {
    expect(inviteBlock(partyApp([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'guardian', f: OLD }], { seat: 2, cls: 'alchemist', f: OK }, { cls3: true }).app, 2)).toBe('🔄');
    expect(inviteBlock(partyApp([{ seat: 0, cls: 'mage' }], { seat: 1, cls: 'alchemist', f: OK }, {}).app, 1)).toBe('🔄');
  });
  it('Dược Sĩ đã rời phòng nhưng bé còn trong ván → khách 0.9.6 vẫn 🔄', () => {
    expect(inviteBlock(partyApp([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'alchemist', f: OK }], { seat: 2, cls: 'mage', f: OLD }, { cls3: true }, [1]).app, 2)).toBe('🔄');
  });
  it('đủ cờ, hoặc không có Dược Sĩ → mời được', () => {
    expect(inviteBlock(partyApp([h], { seat: 1, cls: 'mage', f: OK }, { cls3: true }).app, 1)).toBeNull();
    expect(inviteBlock(partyApp([{ seat: 0, cls: 'mage' }], { seat: 1, cls: 'guardian', f: OLD }, {}).app, 1)).toBeNull();
  });
  it('mời hai bạn cùng lúc: bạn 0.9.6 ✔ sau khi Dược Sĩ đã vào tổ → không đưa vào ván', async () => {
    const r = partyApp([{ seat: 0, cls: 'mage' }], { seat: 1, cls: 'mage', f: OLD }, { cls3: true });
    expect(inviteToParty(r.app, 1)).toBe(true);
    r.app.party!.info.party.push(2); // Dược Sĩ vừa vào
    r.app.party!.info.profiles.push(hero('alchemist'));
    r.answer(1);
    await flush();
    await new Promise((res) => setTimeout(res, 50));
    expect(r.added).toEqual([]);
  });
});

describe('K-707 P2 · cls2 (Sát Thủ) ở hai cửa đó (cùng lỗ từ 0.9.6)', () => {
  const h: M = { seat: 0, cls: 'assassin' };
  const C2 = [...OLD, CLS2_FLAG];
  it('ván kế: khách thiếu cls2, hoặc host chưa bật → không dựng; đủ cờ thì dựng', () => {
    expect(next([h, { seat: 1, cls: 'mage', f: OLD }], { cls2: true })).toBeNull();
    expect(next([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'assassin', f: C2 }], {})).toBeNull();
    expect(next([h, { seat: 1, cls: 'mage', f: C2 }], { cls2: true })?.seats).toHaveLength(2);
  });
  it('mời giữa ván: cả hai chiều → 🔄; đủ cờ thì mời được', () => {
    expect(inviteBlock(partyApp([h], { seat: 1, cls: 'mage', f: OLD }, { cls2: true }).app, 1)).toBe('🔄');
    expect(inviteBlock(partyApp([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'guardian', f: OLD }], { seat: 2, cls: 'assassin', f: C2 }, { cls2: true }).app, 2)).toBe('🔄');
    expect(inviteBlock(partyApp([h], { seat: 1, cls: 'mage', f: C2 }, { cls2: true }).app, 1)).toBeNull();
  });
});
