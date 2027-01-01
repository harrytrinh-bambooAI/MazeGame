// K-260101-75 (TECH-101 T1b) · Vá sau soát K-260101-65: A-1 (v6 nối lại vào phòng có ghế 4–6), A-2 (nối lại làm trần đổi phải báo), A-4 (`bn` theo `cap`), A-5 (bài thiếu).
// `core.mjs` thật + `LanSession` thật.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SeatSummary, StartInfo } from '../../src/net/protocol';
import { SAVED_SEAT_KEY } from '../../src/net/session';
import { coreNet, memory } from './coreBridge';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);

const seat = { stats: {}, weapon: 'sword' as const, shield: false, pet: null };
const sum = { ...seat, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 } as SeatSummary;

/** Phòng `cap` 6: chủ + `n - 1` bé, mỗi máy một kho lưu chỗ. */
async function team(n: number) {
  const net = coreNet();
  const stores = Array.from({ length: 8 }, memory);
  const mk = (i: number, cap = 6) => net.make(i, { cap, storage: stores[i]! });
  const h = mk(0);
  h.setAutoCount(false);
  h.create();
  await tick();
  const all = [h];
  for (let i = 1; i < n; i++) {
    const s = mk(i);
    s.join(h.room.code!);
    await tick();
    all.push(s);
  }
  /** Tải lại trang bằng app có trần `cap` (3 = bản 0.9.x / v6). `wipe` = mất số `base` đã lưu. */
  const reload = async (i: number, cap = 6, wipe = false) => {
    const old = all[i]!;
    const saved = JSON.parse(stores[i]!.getItem(SAVED_SEAT_KEY)!);
    if (wipe) delete saved.base;
    stores[i]!.setItem(SAVED_SEAT_KEY, JSON.stringify(saved));
    net.drop(old); // rớt mạng, không `bye`: máy chủ giữ chỗ
    old.conn.stop();
    await tick();
    const again = mk(i, cap);
    expect(again.rejoinSaved()).toBe(true);
    await tick();
    return again;
  };
  const room = () => [...(net.core.rooms as Map<string, any>).values()][0];
  return { net, mk, h, all, reload, room };
}

describe('A-1: app trần 3 (v6) nối lại vào phòng đang có ghế 4–6', () => {
  it('bị «full», không tính đoán sai; chủ khoá lại nhóm thì cả 6 bé vẫn nhận tin ván', async () => {
    const { h, all, reload, room } = await team(6);
    h.conn.send({ t: 'lock', on: true, party: [0, 1, 2, 3, 4, 5], r: 'forest' });
    await tick();
    const got = all.map(() => 0);
    all.forEach((s, i) => s.onApp(() => got[i]!++));
    const old = await reload(1, 3);
    expect(old.room.error).toBe('full');
    expect(room().members.get(1).v).toBe(7);
    h.conn.send({ t: 'lock', on: true, party: [0, 1, 2, 3, 4, 5], r: 'forest' });
    h.sendApp({ k: 'end', why: 'quit' }, '*');
    await tick();
    expect(got.slice(2)).toEqual([1, 1, 1, 1]);
    // Cập nhật lại app (v7) trong hạn giữ chỗ → về đúng ghế.
    old.conn.stop();
    const back = await reload(1, 6);
    expect(back.room).toMatchObject({ phase: 'started', me: 1 });
  });
  it('phòng chỉ có ghế 1–3: v6 nối lại như cũ', async () => {
    const { reload } = await team(3);
    const old = await reload(1, 3);
    expect(old.room).toMatchObject({ phase: 'lobby', me: 1, max: 3 });
  });
});

it('A-2: bản khác nối lại làm trần đổi → mọi máy còn lại biết ngay (6 → 3 → 6)', async () => {
  const { h, all, reload } = await team(3);
  const old = await reload(1, 3);
  expect(h.room.max).toBe(3);
  expect(all[2]!.room.max).toBe(3);
  all[1] = old;
  const saved = await reload(1, 6);
  expect(saved.room.max).toBe(6);
  expect(h.room.max).toBe(6);
  expect(all[2]!.room.max).toBe(6);
});

it('A-4: có máy v6 trong phòng `cap` (max 3) thì bé tải lại mất số lưu vẫn nhận `bn`', async () => {
  const { h, all, mk, reload } = await team(2);
  h.setStarter((party): StartInfo => ({ level: 'gen:forest:t1b', lv: 10, seed: 's', seats: party.map(() => seat) }));
  for (const s of all) s.setHero(s.hero, sum);
  h.setPick('forest');
  await tick();
  expect(h.start()).toBe(true);
  await tick();
  const late = mk(2);
  late.join(h.room.code!);
  await tick();
  expect(h.addToParty(2, seat)).toBe(true);
  await tick();
  const old = mk(3, 3);
  old.join(h.room.code!);
  await tick();
  // Phòng đầy ở 3 ghế → máy cũ không vào được; cho một bé rời rồi máy cũ vào.
  late.leave();
  await tick();
  old.join(h.room.code!);
  await tick();
  expect(h.room.max).toBe(3);
  const again = await reload(1, 6, true);
  expect(again.room.startInfo!.seats.length).toBe(3);
  expect(again.baseN).toBe(2);
});

it('A-5: ghế 2–3 trống, ghế 4 trở lên có bé → máy v6 vào «full»', async () => {
  const { mk, h, all } = await team(5);
  all[1]!.leave();
  all[2]!.leave();
  await tick();
  const old = mk(6, 3);
  old.join(h.room.code!);
  await tick();
  expect(old.room.error).toBe('full');
});

it('dò ngẫu nhiên có hạ bản: không máy v7 nào biết sai trần, không máy v6 ở chung phòng với ghế 4–6', async () => {
  let x = 12345;
  const rnd = (n: number) => (x = (Math.imul(x, 1103515245) + 12345) >>> 0) % n;
  let checks = 0;
  for (let run = 0; run < 60; run++) {
    const { net, h, all, room } = await team(2);
    const live = new Map(all.map((s, i) => [i, s]));
    const kids = new Map<number, { i: number; s: typeof h }>([[1, { i: 1, s: all[1]! }]]);
    let n = 2;
    for (let step = 0; step < 14; step++) {
      const op = rnd(3);
      if (op === 0 || !kids.size) {
        const i = n++;
        const cap = rnd(4) ? 6 : 3;
        const store = memory();
        const s = net.make(i, { cap, storage: store });
        s.join(h.room.code!);
        await tick();
        if (s.room.me >= 0) kids.set(s.room.me, { i, s });
        if (s.room.me >= 0) live.set(s.room.me, s);
        else s.leave();
      } else {
        const [at, k] = [...kids][rnd(kids.size)]!;
        if (op === 1) {
          k.s.leave();
          kids.delete(at);
          live.delete(at);
        } else {
          // Tải lại bằng bản khác.
          const c = (k.s.conn as unknown as { creds: { code: string; seat: number; token: string } }).creds;
          net.drop(k.s);
          k.s.conn.stop();
          await tick();
          const cap = rnd(2) ? 6 : 3;
          const store = memory();
          store.setItem(SAVED_SEAT_KEY, JSON.stringify({ ...c, at: Date.now(), roster: [] }));
          const s = net.make(k.i, { cap, storage: store });
          s.rejoinSaved();
          await tick();
          if (s.room.me >= 0) {
            kids.set(at, { i: k.i, s });
            live.set(at, s);
          } else {
            kids.delete(at);
            live.delete(at);
            s.conn.stop(); // ghế vẫn giữ trên máy chủ, đang mất sóng
          }
        }
      }
      await tick();
      const r = room();
      if (!r) break;
      const members = [...(r.members as Map<number, any>).values()];
      const old = members.some((m) => m.v < 7);
      expect(old && members.some((m) => m.seat >= 3), `run ${run} step ${step}`).toBe(false);
      for (const [at, s] of live)
        if (r.members.get(at)?.ws && r.members.get(at).v >= 7) {
          expect(s.room.max, `run ${run} step ${step} ghế ${at}`).toBe(old ? 3 : 6);
          checks++;
        }
    }
    for (const s of live.values()) s.leave();
    await tick();
  }
  expect(checks).toBeGreaterThan(1000);
});
