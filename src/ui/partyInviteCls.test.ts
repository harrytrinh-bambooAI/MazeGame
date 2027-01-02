// Tách khỏi `party/cls3.test.ts` vì test lớp party không được import ui / app (check-boundaries).
import { describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { CLS2_FLAG, CLS3_FLAG } from '@/net/protocol';
import { buildNextStart } from '@/party/nextRound';
import { inviteBlock, inviteToParty } from './partyInvite';

vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
const hero = (cls: string, n = 'x') => ({ cls, g: 'm' as const, n, lv: 2 });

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
  const session = { room: { me: 0, host: 0, members, party: party.map((x) => x.seat) }, cls2: !!flags.cls2, cls3: !!flags.cls3, leftSeats: new Set(gone), sendApp: () => true, onApp: (fn: typeof onApp) => ((onApp = fn), () => {}) };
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

describe('K-879 / K-909 · bé rời, bé mới nhận lại đúng số ghế', () => {
  it('ghế đó đã rời → hiện ➕ và gửi được lời mời', () => {
    const r = partyApp([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'mage', f: OK }], { seat: 1, cls: 'mage', f: OK }, {}, [1]);
    r.app.party!.info.party[1] = -1; // ghế sim của bé đã rời (link.ts)
    expect(inviteBlock(r.app, 1)).toBeNull();
    expect(inviteToParty(r.app, 1)).toBe(true);
  });
  it('số ghế còn của bé đang trong tổ (chưa rời) → 🚫', () => {
    expect(inviteBlock(partyApp([{ seat: 0, cls: 'mage' }, { seat: 1, cls: 'mage', f: OK }], { seat: 1, cls: 'mage', f: OK }, {}).app, 1)).toBe('🚫');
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

describe('G2 · tổ đủ trần, có bé đã rời hẳn', () => {
  const R = ['mid', 'soc', 'rseat'];
  const three: M[] = [0, 1, 2].map((seat) => ({ seat, cls: 'mage', f: R }));
  const guest: M = { seat: 3, cls: 'mage', f: R };
  it('mọi máy có `rseat` → ➕ sáng; tổ đủ mà không ai rời → 🚫', () => {
    expect(inviteBlock(partyApp(three, guest, {}, [1]).app, 3)).toBeNull();
    expect(inviteBlock(partyApp(three, guest, {}).app, 3)).toBe('🚫');
  });
  it('một máy trong phòng là bản cũ → 🚫 như trước', () => {
    expect(inviteBlock(partyApp([three[0]!, three[1]!, { seat: 2, cls: 'mage', f: OLD }], guest, {}, [1]).app, 3)).toBe('🚫');
    expect(inviteBlock(partyApp(three, { ...guest, f: OLD }, {}, [1]).app, 3)).toBe('🚫');
  });
});
