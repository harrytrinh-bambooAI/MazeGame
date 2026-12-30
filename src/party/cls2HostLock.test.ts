// K-251231-591 (M7, 0.9.6) · khách mới vào phòng mà host thiếu cờ `cls2` (host 0.9.5): cờ biết qua hello.f → khoá Sát Thủ trong phòng đó. Relay giả cục bộ (FakeNetwork), không đụng server thật.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { cls2ForParty, cls2HostLock } from '@/party/summary';

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
const hero = (cls: string, n: string) => ({ cls, g: 'm' as const, n, lv: 2 });

describe('K-591 khoá Sát Thủ khi host thiếu cờ cls2', () => {
  let net: FakeNetwork;
  beforeEach(() => {
    vi.useFakeTimers();
    net = new FakeNetwork();
  });
  afterEach(() => vi.useRealTimers());
  const mk = (h: ReturnType<typeof hero>, cls2: boolean) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: h, pingMs: 1000, graceMs: 20_000, ...(cls2 ? { cls2 } : {}) });
  async function room(hostCls2: boolean) {
    const host = mk(hero('guardian', 'Chu'), hostCls2);
    host.browse();
    await flush();
    host.create();
    await flush();
    const guest = mk(hero('assassin', 'Bong'), true);
    guest.browse();
    await flush();
    guest.join(host.room.code!);
    await flush();
    return { host, guest };
  }

  it('host thiếu cờ: khách thấy khoá; host không tự khoá; bắt đầu cùng Sát Thủ vẫn bị chặn', async () => {
    const { host, guest } = await room(false);
    expect(guest.room.members).toHaveLength(2);
    expect(cls2HostLock(guest.room)).toBe(true);
    expect(cls2HostLock(host.room)).toBe(false);
    expect(cls2ForParty({ me: guest.room.me, members: guest.room.members }, true)).toBe(false);
  });
  it('khách đổi sang nghề khác: vẫn khoá Sát Thủ (khoá theo host), nhưng cls2ForParty hết chặn', async () => {
    const { guest } = await room(false);
    guest.setHero(hero('mage', 'Bong'));
    await flush();
    expect(cls2HostLock(guest.room)).toBe(true);
    expect(cls2ForParty({ me: guest.room.me, members: guest.room.members }, true)).toBe(true);
  });
  it('host đủ cờ cls2: không khoá', async () => {
    const { guest } = await room(true);
    expect(cls2HostLock(guest.room)).toBe(false);
  });
  it('chưa nhận hello của host (chưa biết cờ) hoặc chưa vào phòng: không khoá', () => {
    expect(cls2HostLock({ me: -1, host: 0, members: [] })).toBe(false);
    expect(cls2HostLock({ me: 1, host: 0, members: [{ seat: 0, ready: false, away: false }] } as never)).toBe(false);
  });
});
