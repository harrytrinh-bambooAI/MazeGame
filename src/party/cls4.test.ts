// GT-4 (TECH-099 §3.3): bảng `nghề → cờ` của phòng. Phòng có bé Người Gọi Thú chỉ bắt đầu được khi MỌI máy có cờ `cls4`; máy 0.9.6 / 0.9.8 không có.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeNetwork } from '@/net/fake';
import { CLS2_FLAG, CLS3_FLAG, CLS4_FLAG, PROTOCOL_VERSION } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { classesForParty, classHostLock, cls2ForParty, cls3ForParty } from './summary';

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
const hero = (cls: string, n = 'x') => ({ cls, g: 'm' as const, n, lv: 2 });
const room = (me: number, m: { seat: number; cls: string; f?: string[] }[]) => ({ me, members: m.map((x) => ({ seat: x.seat, hero: hero(x.cls), ...(x.f ? { f: x.f } : {}) })) }) as never;
const ALL = { cls2: true, cls3: true, cls4: true };
const OLD098 = [CLS2_FLAG, CLS3_FLAG];

describe('classesForParty', () => {
  it('đủ cờ: bắt đầu được', () => {
    expect(classesForParty(room(0, [{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'beastmaster', f: [CLS4_FLAG] }]), ALL)).toBe(true);
  });
  it('khách 0.9.8 / 0.9.6 trong phòng có Gọi Thú: chặn', () => {
    expect(classesForParty(room(0, [{ seat: 0, cls: 'beastmaster' }, { seat: 1, cls: 'mage', f: OLD098 }]), ALL)).toBe(false);
    expect(classesForParty(room(0, [{ seat: 0, cls: 'beastmaster' }, { seat: 1, cls: 'mage' }]), ALL)).toBe(false);
  });
  it('chủ phòng thiếu cờ: chặn', () => {
    expect(classesForParty(room(0, [{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'beastmaster', f: [CLS4_FLAG] }]), { cls2: true, cls3: true })).toBe(false);
  });
  it('không có Gọi Thú: không đòi cls4; mỗi nghề đòi đúng cờ của mình', () => {
    expect(classesForParty(room(0, [{ seat: 0, cls: 'guardian' }, { seat: 1, cls: 'mage' }]), {})).toBe(true);
    const r = room(0, [{ seat: 0, cls: 'assassin' }, { seat: 1, cls: 'alchemist', f: OLD098 }]);
    expect(classesForParty(r, { cls2: true, cls3: true })).toBe(true);
    expect(classesForParty(r, { cls2: true })).toBe(false);
    expect(cls2ForParty(r, true)).toBe(true);
    expect(cls3ForParty(r, false)).toBe(false);
  });
});

describe('khoá Gọi Thú theo chủ phòng (cờ đi ở hello.x)', () => {
  let net: FakeNetwork;
  beforeEach(() => {
    vi.useFakeTimers();
    net = new FakeNetwork();
  });
  afterEach(() => vi.useRealTimers());
  const mk = (cls: string, cls4: boolean) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: hero(cls), pingMs: 1000, graceMs: 20_000, cls2: true, cls3: true, ...(cls4 ? { cls4 } : {}) });
  async function mkRoom(hostCls4: boolean) {
    const host = mk('guardian', hostCls4);
    host.create();
    await flush();
    const guest = mk('beastmaster', true);
    guest.join(host.room.code!);
    await flush();
    return { host, guest };
  }
  it('chủ thiếu cờ: khách bị khoá Gọi Thú (không khoá nghề khác), ván không bắt đầu', async () => {
    const { host, guest } = await mkRoom(false);
    expect(classHostLock(guest.room, 'beastmaster')).toBe(true);
    expect(classHostLock(guest.room, 'alchemist')).toBe(false);
    expect(classHostLock(guest.room, 'mage')).toBe(false);
    expect(classHostLock(host.room, 'beastmaster')).toBe(false);
    expect(classesForParty(guest.room, guest)).toBe(false);
  });
  it('cả phòng có cờ: không khoá, bắt đầu được; PROTOCOL_VERSION giữ 6', async () => {
    const { host, guest } = await mkRoom(true);
    expect(classHostLock(guest.room, 'beastmaster')).toBe(false);
    expect(classesForParty(host.room, host)).toBe(true);
    expect(classesForParty(guest.room, guest)).toBe(true);
    expect(PROTOCOL_VERSION).toBe(6);
  });
});
