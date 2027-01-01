// K-260101-60 · Chủ chọn chế độ, khách nhận; máy thiếu thì biết; tải lại giữ nguyên.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeNetwork } from './fake';
import { LanSession, SAVED_SEAT_KEY, type SessionOptions } from './session';
import { lackingSeats } from './room';
import { parseAppMsg, type HeroProfile } from './protocol';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);
const hero: HeroProfile = { cls: 'guardian', g: 'm', lv: 5 };
const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const setup = () => {
  const net = new FakeNetwork();
  const mk = (o: Partial<SessionOptions> = {}) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, now: () => Date.now(), hero, pingMs: 600_000, ...o });
  return { net, mk };
};
const join = async (h: LanSession, ...gs: LanSession[]) => {
  h.create();
  await tick();
  for (const g of gs) {
    g.join(h.room.code!);
    await tick();
  }
};

describe('chế độ qua mạng', () => {
  it('chủ chọn, khách nhận và đi theo; đổi chế độ thì bỏ sẵn sàng; chế độ đi ở md, không thêm giá trị vào m', async () => {
    const { mk } = setup();
    const [h, g] = [mk(), mk()];
    await join(h, g);
    h.setPick('forest', undefined, 'f', undefined, 'coop');
    await tick();
    expect(g.room.picks[g.room.host]).toEqual({ r: 'forest', m: 'f', md: 'coop' });
    expect(g.room.picks[g.room.me]?.md).toBe('coop');
    g.setReady(true);
    await tick();
    h.setPick('forest', undefined, 'f');
    await tick();
    expect(g.room.picks[g.room.host]?.md).toBeUndefined();
    expect(h.room.members.find((m) => m.seat === g.room.me)?.ready).toBe(false);
  });
  it('mã chế độ lạ: giữ nguyên cả tin, không bỏ (AC-5-8)', () => {
    expect(parseAppMsg({ k: 'pick', r: 'forest', m: 'f', md: 'moimoi' })).toMatchObject({ r: 'forest', md: 'moimoi' });
  });
  it('máy thiếu chế độ thì biết là thiếu: mã mới đi trong hello.x', async () => {
    const { mk } = setup();
    const [h, a, old] = [mk({ modes: ['gate'] }), mk({ modes: ['gate'] }), mk()];
    await join(h, a, old);
    expect(lackingSeats(h.room, 'gate')).toEqual([old.room.me]);
    expect(lackingSeats(h.room, null)).toEqual([]);
    expect(lackingSeats(a.room, 'gate')).toEqual([old.room.me]);
  });
  it('đội trưởng tải lại ở sảnh rồi Về đội: lựa chọn còn nguyên, khách không đổi', async () => {
    const { net, mk } = setup();
    const storage = mem();
    const [h, g] = [mk({ storage }), mk()];
    await join(h, g);
    h.setPick('forest', undefined, 's', 'hard');
    await tick();
    const chosen = g.room.picks[g.room.host];
    net.all[0]!.drop();
    (h as unknown as { conn: { stop(): void } }).conn.stop();
    const h2 = mk({ storage });
    h2.setPick('forest', undefined, 'f'); // sảnh mới mở: mặc định 🌀
    expect(h2.rejoinSaved()).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    expect(h2.takeRestoredPick()).toEqual(chosen);
    expect(h2.takeRestoredPick()).toBeNull();
    expect(h2.room.picks[h2.room.me]).toEqual(chosen);
    expect(g.room.picks[g.room.host]).toEqual(chosen);
  });
  it('chỗ lưu của bản trước (không có pick): Về đội giữ lựa chọn sảnh đang có, 🚀 sáng (M-1)', async () => {
    const { net, mk } = setup();
    const storage = mem();
    const [h, g] = [mk({ storage }), mk()];
    await join(h, g);
    h.setPick('forest', undefined, 'f');
    g.setPick('forest', undefined, 'f');
    await tick();
    expect(h.canStart).toBe(true);
    net.all[0]!.drop();
    (h as unknown as { conn: { stop(): void } }).conn.stop();
    const saved = JSON.parse(storage.getItem(SAVED_SEAT_KEY)!);
    delete saved.pick;
    storage.setItem(SAVED_SEAT_KEY, JSON.stringify(saved));
    const h2 = mk({ storage });
    h2.setPick('forest', undefined, 'f'); // sảnh mới mở: effect chạy một lần
    h2.rejoinSaved();
    await vi.advanceTimersByTimeAsync(1000);
    expect(h2.room.picks[h2.room.me]).toEqual({ r: 'forest', m: 'f' });
    expect(h2.canStart).toBe(true);
  });
  it.each(['create', 'browse'] as const)('Về đội hỏng rồi tạo phòng mới (%s): phòng mới 🌀, không sót lựa chọn cũ (M-2)', async (how) => {
    const { mk } = setup();
    const storage = mem();
    const h = mk({ storage });
    h.create();
    await tick();
    h.setPick('forest', undefined, 's', 'very_hard');
    await tick();
    const raw = storage.getItem(SAVED_SEAT_KEY)!;
    h.leave();
    await tick();
    storage.setItem(SAVED_SEAT_KEY, raw);
    const h2 = mk({ storage });
    h2.setPick('forest', undefined, 'f');
    h2.rejoinSaved();
    await vi.advanceTimersByTimeAsync(1000);
    expect(h2.room.error).toBe('nocode');
    if (how === 'browse') h2.browse();
    await tick();
    h2.create();
    await tick();
    expect(h2.room.picks[h2.room.me]).toEqual({ r: 'forest', m: 'f' });
    expect(h2.takeRestoredPick()).toBeNull();
  });
  it.each([
    ['📜 mức Khó', ['s', 'hard', undefined] as const],
    ['🔦 Hai Đèn', ['f', undefined, 'coop'] as const],
  ])('khách theo %s rồi rời và tự tạo phòng: phòng mới 🌀 (M-3)', async (_n, [m, d, md]) => {
    const { mk } = setup();
    const [h, g] = [mk(), mk()];
    await join(h, g);
    h.setPick('forest', undefined, m, d, md);
    await tick();
    expect(g.room.picks[g.room.me]).toEqual(g.room.picks[g.room.host]);
    g.leave(true);
    await tick();
    g.create();
    await tick();
    expect(g.room.picks[g.room.me]).toEqual({ r: 'forest', m: 'f' });
  });
});
