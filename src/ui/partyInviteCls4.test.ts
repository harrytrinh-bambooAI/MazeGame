// GT-4: hai cửa vào ván sau sảnh (ván kế, mời giữa ván) cũng hỏi cờ `cls4`, cả hai chiều. Khuôn `partyInviteCls.test.ts`.
import { describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { CLS3_FLAG, CLS4_FLAG } from '@/net/protocol';
import { buildNextStart } from '@/party/nextRound';
import { inviteBlock } from './partyInvite';

vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window

type M = { seat: number; cls: string; f?: string[] };
const OK = ['mid', 'soc', CLS3_FLAG, CLS4_FLAG];
const OLD = ['mid', 'soc', CLS3_FLAG];
const hero = (cls: string) => ({ cls, g: 'm' as const, n: cls, lv: 2 });
const sum = { stats: {}, weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] } };
const next = (m: M[], flags: { cls4?: boolean }) => buildNextStart({ me: 0, host: 0, picks: {}, members: m.map((x) => ({ seat: x.seat, hero: hero(x.cls), sum, f: x.f })) } as never, 'village', 3, 's', flags);
const block = (party: M[], guest: M, flags: { cls4?: boolean }, gone: number[] = []) => {
  const members = [...party.filter((x) => !gone.includes(x.seat)), guest].map((x) => ({ seat: x.seat, hero: hero(x.cls), sum, f: x.f }));
  const session = { room: { me: 0, host: 0, members, party: party.map((x) => x.seat) }, ...flags, leftSeats: new Set(gone), sendApp: () => true, onApp: () => () => {} };
  return inviteBlock({ party: { host: {}, session, info: { party: party.map((x) => x.seat), profiles: party.map((x) => hero(x.cls)) } } } as unknown as App, guest.seat);
};

describe('GT-4 · cls4 ở ván kế và lời mời giữa ván', () => {
  const h: M = { seat: 0, cls: 'beastmaster' };
  it('phòng Gọi Thú + khách 0.9.8 → không dựng ván kế, không mời được', () => {
    expect(next([h, { seat: 1, cls: 'mage', f: OLD }], { cls4: true })).toBeNull();
    expect(block([h], { seat: 1, cls: 'mage', f: OLD }, { cls4: true })).toBe('🔄');
  });
  it('khách Gọi Thú, chủ chưa bật cờ → chặn', () => {
    expect(next([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'beastmaster', f: OK }], {})).toBeNull();
    expect(block([{ seat: 0, cls: 'mage' }], { seat: 1, cls: 'beastmaster', f: OK }, {})).toBe('🔄');
  });
  it('Gọi Thú đã rời phòng mà bé còn trong ván → máy 0.9.8 vẫn 🔄', () => {
    expect(block([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'beastmaster', f: OK }], { seat: 2, cls: 'mage', f: OLD }, { cls4: true }, [1])).toBe('🔄');
  });
  it('đủ cờ → như thường', () => {
    expect(next([h, { seat: 1, cls: 'mage', f: OK }], { cls4: true })?.seats).toHaveLength(2);
    expect(block([h], { seat: 1, cls: 'mage', f: OK }, { cls4: true })).toBeNull();
  });
});
