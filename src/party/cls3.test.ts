// S97-18 (C11, R2 của Ben): ghế Dược Sĩ cần cờ `cls3` của host và mọi khách trong tổ; khách 0.9.6 (không cờ) bị chặn bắt đầu; khoá theo host. Relay giả cục bộ (FakeNetwork). Không đổi PROTOCOL_VERSION.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { CLS2_FLAG, CLS3_FLAG, PROTOCOL_VERSION } from '@/net/protocol';
import { cls2ForParty, cls3ForParty, cls3HostLock } from '@/party/summary';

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
