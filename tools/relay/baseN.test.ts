// K-260101-53 (TECH-101 S1, AC-101-1-2 · PD-872) · Phòng trần trên 3: mọi bé vào sau dựng mê cung bằng đúng số ghế chủ phòng đã dùng (`bn`).
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content';
import { FakeNetwork, type FakeSocket } from '../../src/net/fake';
import type { HeroProfile, SeatSummary, StartInfo } from '../../src/net/protocol';
import { LanSession, SAVED_SEAT_KEY, type SeatStorage } from '../../src/net/session';
import { resolveArgs } from '../../src/game/mazeGen/levelWire';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());

const content = getContent();
const LEVEL = 'gen:forest:bn1';
const seat = { stats: {}, weapon: 'sword' as const, shield: false, pet: null };
const sum = { ...seat, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 } as SeatSummary;
const hero = (i: number): HeroProfile => ({ cls: 'guardian', g: 'm', lv: 5 + i });
const tick = () => vi.advanceTimersByTimeAsync(100);
const memory = (): SeatStorage => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};
/** Bản đồ máy `s` sẽ dựng (như `genArgsFor`): từng ô + đồ vật + quái. */
const maze = (s: LanSession) => JSON.stringify(resolveArgs(content, { levelId: s.room.startInfo!.level, playerLevel: s.room.startInfo!.lv, partyN: s.baseN ?? s.room.startInfo!.seats.length }));

it('chủ dựng màn 2 bé, 4 bé vào sau + tải lại + đổi chủ: baseN luôn 2, bản đồ khác 0 ô', async () => {
  const net = new FakeNetwork();
  const stores = Array.from({ length: 7 }, memory);
  const sessions: LanSession[] = [];
  const make = (i: number) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, now: () => Date.now(), wallNow: () => Date.now(), storage: stores[i], hero: hero(i), summary: sum, party6: true, pingMs: 600_000 });
  const mk = (i: number) => (sessions[i] = make(i));
  const h = mk(0);
  const first = mk(1);
  h.setAutoCount(false);
  h.setStarter((party): StartInfo => ({ level: LEVEL, lv: 10, seed: 's', seats: party.map(() => seat) }));
  h.create();
  await tick();
  first.join(h.room.code!);
  await tick();
  h.setPick('village');
  await tick();
  expect(h.go()).toBe(true);
  await tick();
  const late: LanSession[] = [];
  for (let i = 2; i < 6; i++) { // bốn bé vào sau
    const s = mk(i);
    s.join(h.room.code!);
    await tick();
    expect(h.addToParty(s.room.me, seat)).toBe(true);
    await tick();
    late.push(s);
  }
  const want = maze(h);
  // Đối chứng: số ghế khác thì ra bản đồ khác thật.
  expect(JSON.stringify(resolveArgs(content, { levelId: LEVEL, playerLevel: 10, partyN: 3 }))).not.toBe(want);
  for (const s of [first, ...late]) {
    expect(s.baseN).toBe(2);
    expect(maze(s)).toBe(want);
  }

  // Tải lại trang, chỗ đã lưu không còn `base` → chủ phòng gửi lại `bn`.
  const reload = async (i: number) => {
    const old = sessions[i]!;
    const saved = JSON.parse(stores[i]!.getItem(SAVED_SEAT_KEY)!);
    delete saved.base;
    stores[i]!.setItem(SAVED_SEAT_KEY, JSON.stringify(saved));
    (old.conn as unknown as { ws: FakeSocket }).ws.drop(); // rớt, không `bye`: relay giữ chỗ
    old.conn.stop();
    await tick();
    const again = mk(i);
    expect(again.rejoinSaved()).toBe(true);
    await tick();
    expect(again.room.phase).toBe('started');
    expect(again.baseN).toBe(2);
    expect(maze(again)).toBe(want);
  };
  await reload(5);

  // Đổi chủ: chủ và bé đầu rời → bé vào sau thứ nhất làm chủ; chủ mới cũng gửi đúng `bn`.
  h.leave();
  await tick();
  first.leave();
  await tick();
  const boss = late[0]!;
  expect(boss.room.me).toBe(boss.room.host);
  expect(boss.baseN).toBe(2);
  await reload(3);
});
