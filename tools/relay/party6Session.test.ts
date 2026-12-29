// 0.9.2b (K-251229-353) · LanSession (cờ party6) ↔ relay LOCAL thật: phòng 6 bé, đường A (≤ 3 vào ván, còn lại ⏳), cờ tắt = y như 0.9.1.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startLanServer, type LanServer } from '../lan-server.mjs';
import { LanSession } from '../../src/net/session';
import { MAX_MEMBERS, P6_FLAG, ROOM_MAX_P6, type HeroProfile } from '../../src/net/protocol';

let srv: LanServer;
const sessions: LanSession[] = [];
const hero = (i: number): HeroProfile => ({ cls: (['guardian', 'ranger', 'mage'] as const)[i % 3]!, g: 'm', lv: 5 + i });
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
/** Chủ phòng tạo, `n - 1` bé vào; chờ cả phòng thấy đủ hồ sơ. */
async function team(n: number, party6 = true) {
  const host = mk(0, party6);
  host.create();
  await until(() => host.room.phase === 'lobby' && !!host.room.code, 'host tạo phòng');
  const guests: LanSession[] = [];
  for (let i = 1; i < n; i++) {
    const g = mk(i, party6);
    g.join(host.room.code!);
    await until(() => g.room.phase === 'lobby' && g.room.me === i, `bé ${i} vào`);
    guests.push(g);
  }
  await until(() => [host, ...guests].every((s) => s.room.members.length === n && s.room.members.every((m) => m.hero)), 'đủ hồ sơ');
  return { host, guests, all: [host, ...guests] };
}

beforeEach(async () => {
  srv = await startLanServer({ port: 0, host: '127.0.0.1' });
});
afterEach(async () => {
  for (const s of sessions.splice(0)) s.leave();
  await srv.close();
});

describe('LanSession · cờ party6', () => {
  it('cờ TẮT (mặc định): phòng 3, hello không có `p6`, bé thứ 4 không vào được (y như 0.9.1)', async () => {
    const { host, all } = await team(3, false);
    expect(host.party6).toBe(false);
    expect(host.room.max).toBe(MAX_MEMBERS);
    expect((host as unknown as { helloMsg(): { f?: string[] } }).helloMsg().f).not.toContain(P6_FLAG);
    const d = mk(3, false);
    d.join(host.room.code!);
    await until(() => d.room.error === 'full', 'bé 4 bị từ chối');
    expect(all).toHaveLength(3);
  });
  it('cờ BẬT: phòng 6 bé, hello có `p6`, cả 6 thấy 6 bạn; bé thứ 7 bị `full`', async () => {
    const { host, all } = await team(ROOM_MAX_P6);
    expect(host.room.max).toBe(ROOM_MAX_P6);
    expect((host as unknown as { helloMsg(): { f?: string[] } }).helloMsg().f).toContain(P6_FLAG);
    expect(all.every((s) => s.room.members.length === ROOM_MAX_P6)).toBe(true);
    const seven = mk(6, true);
    seven.join(host.room.code!);
    await until(() => seven.room.error === 'full', 'bé 7 bị từ chối');
  });
  it('bé 0.9.1 (cờ tắt) vào phòng 6 khi mới 2 bé: vào được, phòng khoá ở 3 (`max` 3 cho mọi người vào sau)', async () => {
    const { host } = await team(2);
    const old = mk(2, false);
    old.join(host.room.code!);
    await until(() => old.room.phase === 'lobby' && old.room.me === 2, 'bé cũ vào');
    expect(old.room.max).toBe(MAX_MEMBERS);
    const late = mk(3, true);
    late.join(host.room.code!);
    await until(() => late.room.error === 'full', 'bé mới thứ 4 bị `full` vì có máy cũ');
  });
  it('đường A (PD-538): 6 bé cùng bản đồ, đội trưởng bấm vào → đúng 3 bé vào ván, 3 bé còn lại chờ ⏳, không ai kẹt', async () => {
    const { host, guests, all } = await team(ROOM_MAX_P6);
    host.setPick('forest');
    await until(() => guests.every((g) => g.room.picks[g.room.me]?.r === 'forest') && all.every((s) => Object.keys(s.room.picks).length === ROOM_MAX_P6), 'cả phòng cùng bản đồ');
    expect(host.start()).toBe(true);
    await until(() => all.filter((s) => s.room.phase === 'started').length === MAX_MEMBERS, '3 bé vào ván');
    await until(() => all.filter((s) => s.room.waiting).length === ROOM_MAX_P6 - MAX_MEMBERS, '3 bé chờ ⏳');
    expect(host.room.party).toEqual([0, 1, 2]);
    for (const s of all) expect(s.room.party.length).toBeLessThanOrEqual(MAX_MEMBERS);
    const relayRoom = [...srv.rooms.values()][0] as { party: Set<number> };
    expect([...relayRoom.party]).toEqual([0, 1, 2]);
    for (const w of all.slice(MAX_MEMBERS)) {
      expect(w.room.phase).toBe('lobby');
      expect(w.room.playRegion).toBe('forest');
      expect(w.room.error).toBeNull();
    }
  });
  it('đội trưởng chỗ 4 (bé nhỏ chỗ khác chờ): host luôn trong ván, ván vẫn ≤ 3', async () => {
    const { host, all } = await team(ROOM_MAX_P6);
    // Giả lập host chỗ 4: hostGroup chọn host trước rồi 2 bé đầu hàng chờ (PD-541; chỗ 0 chưa từng vào hàng = sau cùng) (kiểm hàm thuần với RoomView thật của host).
    const view = { ...host.room, me: 4, host: 4, picks: Object.fromEntries(all.map((_, i) => [i, { r: 'forest' }])) };
    const { hostGroup } = await import('../../src/net/room');
    expect(hostGroup(view)).toEqual([1, 2, 4]);
  });
});
