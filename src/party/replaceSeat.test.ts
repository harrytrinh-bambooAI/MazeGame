// TECH-101 G1 (K-260101-105): phần lớp phòng cần khi thay chỗ — thứ tự `info.party[i]` rồi `onRoom`, và Thẻ Đội.
import { describe, expect, it } from 'vitest';
import { TeamTally } from './teamCard';
import { flush, playingPair } from './testkit';

describe('thay chỗ bé đã rời hẳn', () => {
  it('bỏ `leftSeats` và đặt `info.party[i]` trước `onRoom` kế: bé mới ở lại; còn -1 thì bị gỡ lại', async () => {
    const { ctx, world, host, guest, newSession } = await playingPair();
    const kid = { stats: { ...world.heroes[1]!, hp: 100, mana: 50, atk: 10, def: 2, speed: 150 } as never };
    const seat = ctx.info.party[1]!;
    guest.leave();
    await flush();
    expect([ctx.info.party[1], world.heroes[1]!.removed]).toEqual([-1, true]);
    // Bé mới vào phòng, relay cấp lại số ghế vừa trống (còn thành viên thì `forgetLeft` không đánh -1 nữa).
    const late = newSession('Kem');
    late.join(host.room.code!);
    await flush();
    expect(late.room.me).toBe(seat);
    // `session.leftSeats` còn giữ số ghế tới khi tin xếp ghế (G2) tới; G2 phải bỏ nó, không thì `forgetLeft` đánh -1 lại.
    (host as unknown as { left: Set<number> }).left.delete(seat);
    const onRoom = () => (ctx.host as unknown as { onRoom(): void }).onRoom();
    world.replaceSeat(1, kid);
    ctx.info.party[1] = seat;
    onRoom();
    expect(world.heroes[1]!.removed).toBe(false);
    ctx.info.party[1] = -1;
    onRoom();
    expect(world.heroes[1]!.removed).toBe(true);
  });

  it('Thẻ Đội: số của chỗ được thay về 0, chỗ khác giữ', () => {
    const t = new TeamTally();
    for (const seat of [0, 1, 1]) t.note({ type: 'keyTaken', seat } as never);
    t.note({ type: 'seatReplaced', seat: 1 });
    t.note({ type: 'seatReplaced', seat: 5 });
    expect([t.stats(0).keys, t.stats(1).keys, t.dump().length]).toEqual([1, 0, 2]);
  });
});
