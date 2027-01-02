// TECH-101 G2 (K-260101-119): LanSession ↔ relay LOCAL thật — thay chỗ bé đã rời hẳn, bé cũ quay lại, tin dưới trần 16 KB.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startLanServer, type LanServer } from '../lan-server.mjs';
import { LanSession, SAVED_SEAT_KEY } from '../../src/net/session';
import { seatSlot } from '../../src/net/room';
import { RSEAT_FLAG, type HeroProfile } from '../../src/net/protocol';

let srv: LanServer;
const sessions: LanSession[] = [];
const memStore = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};
const hero = (i: number): HeroProfile => ({ cls: (['guardian', 'ranger', 'mage'] as const)[i % 3]!, g: 'm', n: `B${i}`, lv: 5 });
const mk = (i: number, storage = memStore()) => {
  const s = new LanSession({ url: `ws://127.0.0.1:${srv.port}/lan`, WebSocketCtor: WebSocket as never, hero: hero(i), storage, pingMs: 60_000 });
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
const base = { stats: {}, weapon: 'sword' as const, shield: false, pet: null };

beforeEach(async () => {
  srv = await startLanServer({ port: 0, host: '127.0.0.1' });
});
afterEach(async () => {
  for (const s of sessions.splice(0)) s.leave();
  await srv.close();
});

describe('LanSession · thay chỗ qua relay thật', () => {
  it('bé rời hẳn → bé mới vào bằng mã, thay đúng chỗ; bé cũ quay lại không đòi được chỗ', async () => {
    const host = mk(0);
    host.create();
    await until(() => !!host.room.code, 'tạo phòng');
    const code = host.room.code!;
    const oldStore = memStore();
    const a = mk(1, oldStore);
    const b = mk(2);
    for (const [g, n] of [[a, 2], [b, 3]] as const) {
      g.join(code);
      await until(() => host.room.members.length === n && host.room.members.every((m) => m.hero), 'vào phòng');
    }
    expect(host.room.members.every((m) => m.seat === 0 || m.f?.includes(RSEAT_FLAG))).toBe(true);
    expect(host.start({ level: 'gen:forest:a', lv: 5, seed: 's', seats: [base, base, base] })).toBe(true);
    await until(() => a.room.phase === 'started' && b.room.phase === 'started', 'vào ván');
    const saved = oldStore.getItem(SAVED_SEAT_KEY)!;
    a.leave();
    await until(() => host.leftSeats.has(1), 'bé rời');

    const kid = mk(3);
    kid.join(code);
    await until(() => kid.room.waiting && !!host.room.members.find((m) => m.seat === 1)?.hero, 'bé mới chờ ⏳');
    expect(seatSlot(host.room, host.leftSeats, 1)).toBe(1);
    expect(host.addToParty(1, { ...base, weapon: 'bow' as const })).toBe(true);
    await until(() => kid.room.phase === 'started' && b.room.startInfo?.seats[1]?.weapon === 'bow', 'bé mới vào ván');
    for (const s of [host, b, kid]) {
      expect(s.room.party).toEqual([0, 1, 2]);
      expect(s.room.startInfo!.seats.map((x) => x.weapon)).toEqual(['sword', 'bow', 'sword']);
      expect(s.room.swaps).toEqual({ 1: 1 });
    }
    expect(kid.baseN).toBe(3);

    oldStore.setItem(SAVED_SEAT_KEY, saved);
    const back = mk(1, oldStore);
    expect(back.rejoinSaved()).toBe(true);
    await until(() => back.room.phase !== 'connecting', 'nối lại bị từ chối');
    expect(back.room.phase).not.toBe('started');
    back.join(code);
    await until(() => back.room.error === 'full', 'phòng đầy');
    expect(host.room.members.find((m) => m.seat === 1)?.hero?.n).toBe('B3');
  });
});
