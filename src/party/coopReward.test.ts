// TECH-103 thẻ N3: đứt mạng đúng lúc nhiệm vụ xong rồi nối lại, thưởng tới đúng một lần (AC-103M-4, 103N-4).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import type { LanSession } from '@/net/session';
import { flush, rig, tryAll } from './coopTestKit';
import { StoryOnce } from './storyOnce';

type Rig = Awaited<ReturnType<typeof rig>>;
const Q = ['coop_forest'];
const missed = (s: LanSession) => s.takeMissed();

/** Đội trưởng `h` làm xong cả nhiệm vụ (mọi ghế thử mọi vật). */
function finish(r: Rig, h = 0) {
  const w = r.world(h);
  for (const seat of [0, 1, 2]) tryAll(w, seat);
  expect(w.quests.every((q) => q.progress >= q.target)).toBe(true);
}
const winAll = async (r: Rig, h = 0) => {
  r.ctx[h]!.host!.end('win');
  await flush();
};

describe('N3: thưởng một lần khi nối lại', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('không đứt gì: mỗi máy nhận đúng một lần, cả khi ván đóng sau đó', async () => {
    const r = await rig();
    finish(r);
    await r.tick(20);
    await winAll(r);
    expect(r.got).toEqual([Q, Q, Q]);
  });

  it('đứt đúng lúc xong, nối lại (hai lần): một lần', async () => {
    const r = await rig();
    finish(r);
    await r.drop(1); // đứt trước khi ảnh + sự kiện kịp tới
    await r.tick(20);
    await r.back();
    expect(r.got[1]).toEqual(Q);
    await r.drop(1);
    await r.back();
    await winAll(r);
    await r.tick(5);
    expect(r.got).toEqual([Q, Q, Q]);
  });

  it('ván đóng trước khi nối lại (màn vẫn mở): tin end mang dấu, một lần', async () => {
    const r = await rig();
    finish(r);
    await r.drop(1); // đứt trước khi ảnh + sự kiện kịp tới
    await r.tick(20);
    await winAll(r);
    await r.back();
    await vi.advanceTimersByTimeAsync(10_000);
    await flush();
    expect(r.got[1]).toEqual(Q);
  });

  it('thắng ván mà chưa xong nhiệm vụ: không có thưởng nhiệm vụ', async () => {
    const r = await rig();
    await r.drop(1);
    await winAll(r);
    await r.back();
    expect(r.got).toEqual([[], [], []]);
  });

  it('tải lại trang khi ván còn chạy: nhận', async () => {
    const r = await rig();
    finish(r);
    await r.drop(1); // đứt trước khi ảnh + sự kiện kịp tới
    await r.tick(20);
    await r.reload(1);
    expect(r.got[1]).toEqual(Q);
  });

  it('tải lại trang sau khi ván đã đóng: phiên giữ dấu cho sảnh, lấy một lần', async () => {
    const r = await rig();
    finish(r);
    await r.drop(1); // đứt trước khi ảnh + sự kiện kịp tới
    await r.tick(20);
    await winAll(r);
    const s = await r.reload(1);
    expect(s.room.phase).toBe('lobby');
    expect(missed(s)).toEqual(Q);
    expect(missed(s)).toEqual([]);
  });

  it('đội trưởng đổi khi bạn đang vắng: chủ mới không làm mất thưởng, một lần', async () => {
    const r = await rig();
    finish(r);
    await r.drop(1); // đứt trước khi ảnh + sự kiện kịp tới
    await r.tick(20);
    await r.drop(0);
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    await r.tick(5);
    expect(r.ctx[2]!.isHost).toBe(true);
    await r.back();
    expect(r.got[1]).toEqual(Q);
    expect(r.got[2]).toEqual(Q);
    await winAll(r, 2);
    await r.tick(5);
    expect(r.got).toEqual([Q, Q, Q]);
  });

  it('bạn sắp lên chủ chưa kịp hiện sự kiện xong: vẫn nhận một lần', async () => {
    const r = await rig();
    finish(r);
    await r.tick(1); // ảnh đã tới khách, sự kiện còn chờ độ trễ nội suy
    expect(r.got[1]).toEqual([]);
    await r.drop(0);
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    await r.tick(20);
    expect(r.got[1]).toEqual(Q);
    expect(r.got[2]).toEqual(Q);
  });

  it('chủ phòng bản cũ (tin end không có dấu): sự kiện còn trong bộ đệm không mất', async () => {
    const r = await rig();
    const host = r.sessions[0]!;
    const send = host.sendApp.bind(host);
    host.sendApp = (d, to) => {
      const { q: _q, ...old } = d as { q?: unknown };
      return send(old as typeof d, to);
    };
    finish(r);
    r.ctx[0]!.host!.afterStep();
    r.ctx[0]!.host!.afterStep();
    r.ctx[0]!.host!.afterStep();
    await winAll(r);
    expect(r.got[1]).toEqual(Q);
  });
});

// AC 4-4 + app bản cũ.
describe('N3: ai không được trao, máy cũ', () => {
  const quest = (progress: number) => [{ storyId: 'coop_forest', progress, target: 1 }] as never;
  it('bé vào sau khi đã xong (không ngồi từ lúc dựng màn) không nhận; thấy còn dở thì nhận đúng một lần', () => {
    const late = new StoryOnce();
    expect(late.see(quest(1), false)).toEqual([]);
    late.later(Q, false);
    expect(late.take()).toEqual([]);
    const saw = new StoryOnce();
    saw.see(quest(0), false);
    expect(saw.see(quest(1), false)).toEqual(Q);
    expect(saw.see(quest(1), false)).toEqual([]);
  });
  it('lược đồ tin `end` của app 0.9.6 nhận tin mang `q`', () => {
    const v096 = z.object({ k: z.literal('end'), why: z.enum(['win', 'quit']) });
    expect(v096.parse({ k: 'end', why: 'win', g: 'x', q: Q })).toEqual({ k: 'end', why: 'win' });
  });
});
