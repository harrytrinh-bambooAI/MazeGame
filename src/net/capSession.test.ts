// K-260101-53 (TECH-101 T2) · App: trần phòng `PARTY_CAP` (3..6), `create.cap`, cờ `g6`, nút Giúp ghế 4–6, không ⏳ khi trần trên 3.
// AC-101-1-1, 1-3, 2-1, 2-5, 6-8, 6-9, 7-4, 7-5, 7-6. Relay giả (cùng luật với core.mjs, xem tools/relay/capRoom.test.ts).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeNetwork } from './fake';
import { AppMsg, ClientMsg, G6_FLAG, type HeroProfile, type SeatSummary, type StartInfo } from './protocol';
import { LanSession } from './session';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());

const seat = { stats: {}, weapon: 'sword' as const, shield: false, pet: null };
const sum = { ...seat, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 } as SeatSummary;
const hero: HeroProfile = { cls: 'guardian', g: 'm', lv: 5 };
const tick = () => vi.advanceTimersByTimeAsync(100);

function world() {
  const net = new FakeNetwork();
  const mk = (opts: { cap?: number; party6?: boolean; cls4?: boolean } = {}) =>
    new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, now: () => Date.now(), hero, summary: sum, pingMs: 600_000, cls2: true, cls3: true, coop: true, ...opts });
  /** Chủ phòng + `n - 1` bé (tuỳ chọn `others`); chủ chọn bản đồ `r`. */
  const team = async (n: number, opts: { cap?: number }, r = 'forest', others: Parameters<typeof mk>[0] = opts) => {
    const h = mk(opts);
    h.setAutoCount(false);
    h.setStarter((party): StartInfo => ({ level: 'gen:forest:1', lv: 5, seed: 's', seats: party.map(() => seat) }));
    h.create();
    await tick();
    const guests: LanSession[] = [];
    for (let i = 1; i < n; i++) {
      const g = mk(others);
      g.join(h.room.code!);
      await tick();
      guests.push(g);
    }
    h.setPick(r);
    await tick();
    return { h, guests, all: [h, ...guests] };
  };
  return { net, mk, team };
}
const helloOf = (s: LanSession) => (s as unknown as { helloMsg(): { f: string[]; x?: string[] } }).helloMsg();

describe('hợp đồng trần phòng', () => {
  it('hợp đồng: `create.cap` 3..6; `helpUse.t` tới ghế 5', () => {
    for (const cap of [3, 4, 5, 6]) expect(ClientMsg.safeParse({ t: 'create', v: 7, cap }).success).toBe(true);
    for (const cap of [2, 7, 4.5]) expect(ClientMsg.safeParse({ t: 'create', v: 7, cap }).success).toBe(false);
    for (const t of [3, 4, 5]) expect(AppMsg.safeParse({ k: 'helpUse', t }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'helpUse', t: 6 }).success).toBe(false);
  });
  it('cờ `g6` đi ở `x` (danh sách `f` đã đủ 8 chỗ: máy cũ sẽ bỏ cả tin), chỉ khi trần trên 3 (`rseat` của G2 thì mọi trần)', () => {
    const { mk } = world();
    const big = helloOf(mk({ cap: 5, cls4: true }));
    expect(big.x).toContain(G6_FLAG);
    expect(big.f.length).toBeLessThanOrEqual(8);
    expect(helloOf(mk()).x).toEqual(['rseat']);
  });
});

describe.each([4, 5, 6])('trần %i', (cap) => {
  it('số ô sảnh = trần phòng, bé N + 1 «full»; 🚀 ở mê cung: cả N cùng vào, không bé nào ⏳', async () => {
    const { team, mk } = world();
    const { h, all } = await team(cap, { cap });
    expect(all.map((s) => [s.room.max, s.room.cap, s.room.members.length])).toEqual(all.map(() => [cap, cap, cap]));
    const extra = mk({ cap });
    extra.join(h.room.code!);
    await tick();
    expect(extra.room.error).toBe('full');
    expect(h.go()).toBe(true);
    await tick();
    expect(all.map((s) => [s.room.phase, s.room.waiting, s.room.party.length])).toEqual(all.map(() => ['started', false, cap]));
    for (const s of all) s.leave();
  });
});

it('vào giữa ván mê cung tới đúng trần phòng (AC-101-2-5, 6-9)', async () => {
  const { team, mk } = world();
  const { h } = await team(2, { cap: 5 });
  expect(h.go()).toBe(true);
  await tick();
  for (let i = 2; i < 5; i++) {
    const s = mk({ cap: 5 });
    s.join(h.room.code!);
    await tick();
    expect(h.addToParty(s.room.me, seat)).toBe(true);
    await tick();
    expect(s.room.phase).toBe('started');
  }
  expect(h.room.party).toHaveLength(5);
});

it('phòng trần 6 có máy v7 bản cũ (`?party6`, không `g6`): mê cung giữ 3, làng vẫn đủ', async () => {
  for (const [r, n] of [['forest', 3], ['village', 5]] as const) {
    const { team } = world();
    const { h } = await team(5, { cap: 6 }, r, { party6: true });
    expect(h.go()).toBe(true);
    await tick();
    expect(h.room.party).toHaveLength(n);
  }
});

describe.each([
  ['relay bản cũ bỏ qua `cap` (AC-101-7-6)', (n: FakeNetwork) => void (n.noCap = true)],
  ['relay đặt ROOM_CAP_MAX=3', (n: FakeNetwork) => void (n.capMax = 3)],
])('%s', (_, setup) => {
  it('app trần 6: phòng 3 (3 ô), bé thứ 4 «full», vào ván và rời bình thường, không lỗi', async () => {
    const { net, team, mk } = world();
    setup(net);
    const { h, all } = await team(3, { cap: 6 });
    expect(all.map((s) => s.room.max)).toEqual([3, 3, 3]);
    const d = mk({ cap: 6 });
    d.join(h.room.code!);
    await tick();
    expect(d.room.error).toBe('full');
    expect(h.go()).toBe(true);
    await tick();
    expect(all.map((s) => [s.room.phase, s.room.error])).toEqual(all.map(() => ['started', null]));
    for (const s of [...all].reverse()) s.leave();
    await tick();
    expect(net.rooms.size).toBe(0);
  });
});

describe('app 0.9.6 (v6) với phòng trần trên 3', () => {
  it('phòng đã có bé ghế 4 → «full» ngay (không treo), phòng không đổi', async () => {
    const { team, mk } = world();
    const { h } = await team(4, { cap: 6 });
    const old = mk();
    old.join(h.room.code!);
    await tick();
    expect([old.room.phase, old.room.error]).toEqual(['browsing', 'full']);
    expect([h.room.max, h.room.members.length]).toEqual([6, 4]);
  });
  it('phòng mới 2 bé → vào được, chơi 3 bé, rời; bé mới thứ 4 «full» (AC-101-7-4)', async () => {
    const { team, mk } = world();
    const { h } = await team(2, { cap: 6 });
    const old = mk();
    old.join(h.room.code!);
    await tick();
    old.setPick('forest');
    await tick();
    expect(h.go()).toBe(true);
    await tick();
    expect([old.room.phase, old.room.party.length]).toEqual(['started', 3]);
    const late = mk({ cap: 6 });
    late.join(h.room.code!);
    await tick();
    expect(late.room.error).toBe('full');
    old.leave();
    await tick();
    expect(h.room.members).toHaveLength(2);
  });
});

it('số ô sảnh theo trần của CHÍNH phòng: máy cũ vào thì mọi máy thấy 3, máy cũ rời thì về lại 6', async () => {
  const { team, mk } = world();
  const { all } = await team(2, { cap: 6 });
  const old = mk();
  old.join(all[0]!.room.code!);
  await tick();
  expect([...all, old].map((s) => s.room.max)).toEqual([3, 3, 3]);
  old.leave();
  await tick();
  expect(all.map((s) => s.room.max)).toEqual([6, 6]);
});
