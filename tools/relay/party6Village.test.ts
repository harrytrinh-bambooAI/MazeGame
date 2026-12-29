// 0.9.2b (K-251229-366) · Hai đường bắt đầu riêng trên relay LOCAL thật: "Vào làng chung" (tới 6 bé, snap tới cả 6) và "Vào ván chiến đấu" (≤ 3, còn lại ⏳).
// AC-092-11-5 (6 bé cùng thấy làng), AC-092-11-6/11 (đường A, xoay vòng), AC-092-11-1/3 (cờ tắt / máy v6 giống 0.9.1).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startLanServer, type LanServer } from '../lan-server.mjs';
import { LanSession } from '../../src/net/session';
import { MAX_MEMBERS, ROOM_MAX_P6, VILLAGE_REGION, type AppMsg, type HeroProfile, type SeatBase } from '../../src/net/protocol';

let srv: LanServer;
const sessions: LanSession[] = [];
const hero = (i: number): HeroProfile => ({ cls: (['guardian', 'ranger', 'mage'] as const)[i % 3]!, g: 'm', lv: 5 + i });
const base: SeatBase = { stats: { hp: 100 }, weapon: 'sword', shield: false, pet: null };
const mk = (i: number, party6: boolean) => {
  const s = new LanSession({ url: `ws://127.0.0.1:${srv.port}/lan`, WebSocketCtor: WebSocket as never, hero: hero(i), party6, pingMs: 60_000 });
  sessions.push(s);
  return s;
};
async function until(cond: () => boolean, what: string, ms = 3000) {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error(`timeout: ${what}`);
    await new Promise((r) => setTimeout(r, 15));
  }
}
/** Chủ phòng tạo, bé `i` vào theo cờ `flags[i]` (mặc định bật party6); chờ cả phòng thấy đủ hồ sơ. */
async function team(n: number, flags: boolean[] = []) {
  const host = mk(0, flags[0] ?? true);
  host.create();
  await until(() => host.room.phase === 'lobby' && !!host.room.code, 'host tạo phòng');
  const guests: LanSession[] = [];
  for (let i = 1; i < n; i++) {
    const g = mk(i, flags[i] ?? true);
    g.join(host.room.code!);
    await until(() => g.room.phase === 'lobby' && g.room.me === i, `bé ${i} vào`);
    guests.push(g);
  }
  await until(() => [host, ...guests].every((s) => s.room.members.length === n && s.room.members.every((m) => m.hero)), 'đủ hồ sơ');
  const all = [host, ...guests];
  return { host, guests, all };
}
const allPick = async (all: LanSession[], r: string) => {
  all[0]!.setPick(r);
  await until(() => all.every((s) => Object.keys(s.room.picks).length === all.length && all.every((x) => s.room.picks[x.room.me]?.r === r || s.room.picks[0]?.r === r)), `cả phòng cùng bản đồ ${r}`);
};
const relayRoom = () => [...srv.rooms.values()][0] as { party: Set<number>; queue: number[] };

beforeEach(async () => {
  srv = await startLanServer({ port: 0, host: '127.0.0.1' });
});
afterEach(async () => {
  for (const s of sessions.splice(0)) s.leave();
  await srv.close();
});

describe('Đường 1 · Vào làng chung (≤ 6 bé)', () => {
  it('6 bé cùng chọn làng → cả 6 vào, relay giữ party 6, snap `*` của host tới đủ 5 bé còn lại, StartInfo 6 chỗ', async () => {
    const { host, guests, all } = await team(ROOM_MAX_P6);
    await allPick(all, VILLAGE_REGION);
    const got = new Map<number, string[]>();
    all.forEach((s, i) => s.onApp((_from: number, d: AppMsg) => got.set(i, [...(got.get(i) ?? []), d.k])));
    expect(host.start({ level: VILLAGE_REGION, lv: 5, seed: 'v6', seats: all.map(() => base) })).toBe(true);
    await until(() => all.every((s) => s.room.phase === 'started'), 'cả 6 vào làng');
    expect(host.room.party).toEqual([0, 1, 2, 3, 4, 5]);
    expect(guests.every((g) => g.room.party.length === ROOM_MAX_P6 && g.room.startInfo?.seats.length === ROOM_MAX_P6)).toBe(true);
    expect(all.some((s) => s.room.waiting)).toBe(false);
    expect([...relayRoom().party]).toEqual([0, 1, 2, 3, 4, 5]);
    got.clear();
    host.sendApp({ k: 'need' }, '*'); // đường snap: `*` khi phòng khoá chỉ tới party (onApp chỉ nghe tin ván: dùng `need` làm tín hiệu)
    await until(() => guests.every((_g, i) => got.get(i + 1)?.includes('need')), 'snap làng tới cả 5 bé');
    // Ván làng không xoay hàng chờ (chỉ ván chiến đấu xoay).
    expect(relayRoom().queue).toEqual([1, 2, 3, 4, 5]);
  });

  it('bé vào muộn (ván làng đã khoá, 5 bé) → ⏳, host `addToParty` được bé thứ 6 (không bị chặn ở 3)', async () => {
    const { host, all } = await team(5);
    await allPick(all, VILLAGE_REGION);
    expect(host.start({ level: VILLAGE_REGION, lv: 5, seed: 'v5', seats: all.map(() => base) })).toBe(true);
    await until(() => all.every((s) => s.room.phase === 'started'), '5 bé vào làng');
    const late = mk(5, true);
    late.join(host.room.code!);
    await until(() => late.room.waiting && late.room.me === 5, 'bé 6 chờ ⏳');
    expect(host.addToParty(5, base)).toBe(true);
    await until(() => late.room.phase === 'started' && late.room.party.length === ROOM_MAX_P6, 'bé 6 vào làng');
    expect([...relayRoom().party]).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('có một máy v6 (cờ tắt) trong phòng: phòng khoá 3, làng chỉ 3 bé như 0.9.1', async () => {
    const { host, all } = await team(3, [true, true, false]);
    expect(all[2]!.room.max).toBe(MAX_MEMBERS);
    await allPick(all, VILLAGE_REGION);
    expect(host.start({ level: VILLAGE_REGION, lv: 5, seed: 'v3', seats: all.map(() => base) })).toBe(true);
    await until(() => all.every((s) => s.room.phase === 'started'), '3 bé vào làng');
    expect([...relayRoom().party]).toEqual([0, 1, 2]);
  });

  it('cờ TẮT: làng 3 bé, bé thứ 4 bị `full`, party đúng như 0.9.1', async () => {
    const { host, all } = await team(3, [false, false, false]);
    await allPick(all, VILLAGE_REGION);
    expect(host.start({ level: VILLAGE_REGION, lv: 5, seed: 'off', seats: all.map(() => base) })).toBe(true);
    await until(() => all.every((s) => s.room.phase === 'started'), '3 bé vào làng');
    expect([...relayRoom().party]).toEqual([0, 1, 2]);
    const d = mk(3, false);
    d.join(host.room.code!);
    await until(() => d.room.error !== null, 'bé 4 bị từ chối');
  });
});

describe('Đường 2 · Vào ván chiến đấu (≤ 3, bé còn lại ⏳ vẫn trong phòng)', () => {
  it('6 bé ở phòng, bấm vào Rừng: 3 bé vào ván, 3 bé ⏳ vẫn nhận tin `all` của host, KHÔNG nhận snap `*`; ván kế xoay {0,3,4}', async () => {
    const { host, all } = await team(ROOM_MAX_P6);
    await allPick(all, 'forest');
    expect(host.start({ level: 'gen:forest:a', lv: 5, seed: 'a', seats: [base, base, base] })).toBe(true);
    await until(() => all.slice(0, 3).every((s) => s.room.phase === 'started') && all.slice(3).every((s) => s.room.waiting), '3 vào + 3 ⏳');
    expect([...relayRoom().party]).toEqual([0, 1, 2]);
    const got = new Map<number, string[]>();
    all.forEach((s, i) => s.onApp((_f: number, d: AppMsg) => got.set(i, [...(got.get(i) ?? []), `${d.k}`])));
    host.sendApp({ k: 'need' }, '*');
    host.sendApp({ k: 'need' }, 'all');
    await until(() => [1, 2, 3, 4, 5].every((i) => (got.get(i)?.length ?? 0) >= (i < 3 ? 2 : 1)), 'tin all tới cả 5 bé');
    await new Promise((r) => setTimeout(r, 150));
    for (const i of [3, 4, 5]) expect(got.get(i)).toHaveLength(1); // chỉ tin `all`, KHÔNG có snap `*`
    for (const i of [1, 2]) expect(got.get(i)).toHaveLength(2);
    // Ván xong → mở khoá → cả 6 về sảnh; ván chiến đấu kế = chủ phòng + 2 đầu hàng ({0,3,4}).
    host.sendApp({ k: 'end', why: 'quit' }, 'all');
    host.unlock();
    await until(() => all.every((s) => !s.room.locked || s.room.waiting === false), 'về sảnh');
    for (const s of all) s.backToLobby();
    await until(() => all.every((s) => s.room.phase === 'lobby' && !s.room.locked && !s.room.waiting), 'cả 6 ở sảnh');
    await allPick(all, 'forest');
    expect(host.start({ level: 'gen:forest:b', lv: 5, seed: 'b', seats: [base, base, base] })).toBe(true);
    await until(() => all.filter((s) => s.room.phase === 'started').length === 3, 'ván 2 có 3 bé');
    expect([...relayRoom().party]).toEqual([0, 3, 4]);
  });
});
