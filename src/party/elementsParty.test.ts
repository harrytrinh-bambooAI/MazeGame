// TECH-103-HE 3.3 (thẻ E2): cả phòng cùng bật hoặc cùng tắt hệ; khách, người vào lại và chủ mới theo ảnh của chủ phòng.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyFrame, mergeSnap } from '@/sim/netSnapshot';
import type { World } from '@/sim/world';
import { flush, rig } from './coopTestKit';

type R = Awaited<ReturnType<typeof rig>>;
const ALL = [true, true, true];
const flags = (r: R) => [0, 1, 2].map((i) => r.world(i).elements);
/** Đội trưởng rớt, máy kế nhận chủ; trả về chỉ số máy chủ mới. */
async function hostLeaves(r: R, old: number) {
  await r.drop(old);
  await vi.advanceTimersByTimeAsync(2100);
  await flush();
  await r.tick(40);
  return r.ctx.findIndex((c, i) => c.isHost && !r.out.has(i));
}
/** Máy mã cũ: không biết `he` nên World của nó không bao giờ bật (đóng vai khách lẫn chủ mới). */
const oldBuild = (w: World) => Object.defineProperty(w, 'elements', { get: () => false, set: () => {}, configurable: true });

describe('E2: cờ hệ giữa các máy', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('AC-103E-3-1: mọi máy khai `he` → ván bật hệ, khách bật theo ảnh ngay từ giây đầu', async () => {
    const r = await rig([], undefined, false, ALL);
    expect(r.sessions[0]!.room.members.filter((m) => m.seat !== r.sessions[0]!.room.me).every((m) => m.f?.includes('he'))).toBe(true);
    expect(flags(r)).toEqual(ALL);
  });

  it('AC-103E-3-2: một máy thiếu cờ → cả ván tắt, mọi bé vẫn chơi', async () => {
    const r = await rig([], undefined, false, [true, false, true]);
    expect(flags(r)).toEqual([false, false, false]);
    const t = r.world(1).time;
    await r.tick(20);
    expect(r.world(1).time).toBeGreaterThan(t);
  });

  it('chủ phòng thiếu cờ → cả ván tắt', async () => {
    const r = await rig([], undefined, false, [false, true, true]);
    expect(flags(r)).toEqual([false, false, false]);
  });

  it('AC-103E-3-3: máy cũ vào lại giữa ván đang bật → ván giữ luật', async () => {
    const r = await rig([], undefined, false, ALL);
    const s = await r.reload(1);
    // Trang mới bỏ cờ (máy cũ): chủ phòng không tính lại.
    Object.defineProperty(s, 'he', { value: false });
    await r.tick(40);
    expect(r.world(0).elements).toBe(true);
    expect(r.world(2).elements).toBe(true);
  });

  it('khách tải lại trang: ảnh đầy đủ đầu tiên đã mang hệ', async () => {
    const r = await rig([], undefined, false, ALL);
    await r.reload(2);
    expect(flags(r)).toEqual(ALL);
  });

  it('chủ phòng tải lại trang: chủ mới giữ hệ, chủ cũ về làm khách thấy hệ', async () => {
    const r = await rig([], undefined, false, ALL);
    const next = await hostLeaves(r, 0); // trang chủ phòng đóng → máy kế nhận chủ
    expect(next).toBeGreaterThan(0);
    await r.reload(0); // trang mới bấm «Về đội»
    expect(r.ctx[0]!.isHost).toBe(false);
    expect(flags(r)).toEqual(ALL);
  });

  it('AC-103E-3-4/3-5: đổi chủ sang máy bản mới (kể cả mở ?he=0) → giữ hệ theo ảnh cuối, hai lần liền', async () => {
    const r = await rig([], undefined, false, ALL);
    for (const s of r.sessions) Object.defineProperty(s, 'he', { value: false }); // ?he=0 chỉ xét lúc mở ván
    const next = await hostLeaves(r, 0);
    expect(next).toBeGreaterThan(0);
    const other = next === 1 ? 2 : 1;
    expect([r.world(next).elements, r.world(other).elements]).toEqual([true, true]);
    await r.back();
    expect(flags(r)).toEqual(ALL);
    expect(await hostLeaves(r, next)).not.toBe(next);
    await r.back();
    expect(flags(r)).toEqual(ALL);
  });

  it('PD-1107: chủ mới là máy cũ → mọi máy tắt; chủ đổi lại sang máy mới vẫn tắt', async () => {
    const r = await rig([], undefined, false, ALL);
    oldBuild(r.world(1));
    expect(await hostLeaves(r, 0)).toBe(1);
    expect(r.world(2).elements).toBe(false);
    await r.back();
    expect(flags(r)).toEqual([false, false, false]);
    const third = await hostLeaves(r, 1);
    expect(third).not.toBe(1);
    await r.back();
    expect(flags(r)).toEqual([false, false, false]);
  });

  it('TC-103E-1-1-1: mặc định (không máy nào khai `he`) → phòng tắt hệ; đổi chủ hai lần vẫn tắt', async () => {
    const r = await rig();
    expect(flags(r)).toEqual([false, false, false]);
    const next = await hostLeaves(r, 0);
    expect(next).toBeGreaterThan(0);
    await r.back();
    expect(flags(r)).toEqual([false, false, false]);
    await hostLeaves(r, next);
    await r.back();
    expect(flags(r)).toEqual([false, false, false]);
  });

  it('ảnh chia phần (không đầy đủ) thiếu `he` giữ giá trị cũ; chỉ ảnh đầy đủ thiếu `he` mới là tắt', () => {
    const on = mergeSnap(emptyFrame(), { tick: 1, t: 1, full: 1, he: 1 });
    expect(on.he).toBe(true);
    expect(mergeSnap(on, { tick: 2, t: 2 }).he).toBe(true);
    expect(mergeSnap(on, { tick: 3, t: 3, full: 1 }).he).toBe(false);
  });
});
