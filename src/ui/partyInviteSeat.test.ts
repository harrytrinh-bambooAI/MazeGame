// K-251231-909 (P1): bé mới trùng số ghế của bé đã rời phải THẤY nút ➕ (cổng `inviteBlock`), bấm mời (`inviteToParty`), ✔ và vào được ván.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { InviteInbox } from '@/party/invite';
import { partyInfoFromSession } from '@/party/link';
import { flush, playingPair } from '@/party/testkit';
import { inviteBlock, inviteToParty } from './partyInvite';

vi.mock('@/ui/icons', () => ({ Icon: () => null })); // atlas cần window

describe('K-909 P1 — mời bé mới trùng số ghế bằng cổng của nút ➕', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('bé 1 rời, bé mới nhận ghế 1 → mời được, ✔ thì vào ván ở chỗ mới', async () => {
    const r = await playingPair();
    const c = r.newSession('Kem');
    r.guest.leave();
    await flush();
    c.join(r.host.room.code!);
    await flush();
    expect(c.room).toMatchObject({ me: 1, waiting: true });

    const app = { party: r.ctx, toast: () => {} } as unknown as App;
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
    expect(r.world.heroes.map((h) => h.removed)).toEqual([false, true, false]);
    expect(inviteBlock(app, 1)).toBe('🚫'); // tổ đủ 3 chỗ (tính cả chỗ bé đã rời)
    inbox.dispose();
  });
});

describe('K-260101-88 — mời giữa ván Giữ Cổng (AC-102-7-8)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('bé mới dùng máy không có trò → 🔄, không gửi lời mời; máy có trò → mời được', async () => {
    const r = await playingPair();
    const c = r.newSession('Kem');
    c.join(r.host.room.code!);
    await flush();
    const app = { party: r.ctx, toast: () => {} } as unknown as App;
    expect(inviteBlock(app, 2)).toBeNull(); // mê cung thường
    r.host.room = { ...r.host.room, startInfo: { ...r.host.room.startInfo!, level: 'hold:gate:forest:s' } };
    expect(inviteBlock(app, 2)).toBe('🔄');
    expect(inviteToParty(app, 2)).toBe(false);
    r.host.room = { ...r.host.room, members: r.host.room.members.map((m) => (m.seat === 2 ? { ...m, f: [...m.f!, 'gate'] } : m)) };
    expect(inviteBlock(app, 2)).toBeNull();
  });
});
