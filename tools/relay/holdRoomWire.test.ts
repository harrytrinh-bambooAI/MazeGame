// K-260101-88 · Giữ Cổng một bé qua cổng thật: relay trong tiến trình (cổng ngẫu nhiên) + `LanSession` thật qua WebSocket.
import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-ignore: không có @types/ws
import WebSocket from 'ws';
import { SeatSummary } from '../../src/net/protocol';
import { LanSession } from '../../src/net/session';
import { startRelayServer, type RelayServer } from './relay-server.mjs';

const ORIGIN = 'http://localhost:5173';
const SUM = SeatSummary.parse({ stats: { hp: 1 }, weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
class Sock extends WebSocket {
  constructor(url: string) {
    super(url, { origin: ORIGIN });
  }
}

let srv: RelayServer;
const all: LanSession[] = [];
afterEach(async () => {
  for (const s of all.splice(0)) s.leave();
  await srv.close();
});

describe('qua cổng thật', () => {
  it('một bé bấm 🚀 vào Giữ Cổng; bạn vào phòng chờ; chủ khoá máy thì bạn lên chủ', async () => {
    srv = await startRelayServer({ port: 0, host: '127.0.0.1', allowedOrigins: [ORIGIN], hostGraceMs: 700, machineId: 'm-test' });
    const make = () => {
      const s = new LanSession({ url: `ws://127.0.0.1:${srv.port}/lan`, kind: 'internet', WebSocketCtor: Sock as never, hero: { cls: 'guardian', g: 'm', lv: 5 }, summary: SUM, modes: ['gate'], rules: { gate: { min: 1, max: 3 } } });
      all.push(s);
      return s;
    };
    const until = (f: () => boolean, step: string) => vi.waitFor(() => expect(f(), `${step}: ${all.map((s) => `${s.room.phase}/${s.room.error}/${s.connState}`).join(' ')}`).toBe(true), { timeout: 15_000 });
    const h = make();
    h.setStarter(() => ({ level: 'gen:forest:x', lv: 5, seed: 'wire', seats: [{ stats: { hp: 1 }, weapon: 'sword', shield: false, pet: null }] }));
    h.create();
    await until(() => h.room.phase === 'lobby', 'tạo');
    h.setPick('forest', undefined, undefined, undefined, 'gate');
    expect(h.go()).toBe(true);
    await until(() => h.room.phase === 'started', 'vào ván');
    expect(h.room.startInfo?.level).toBe('hold:gate:forest:wire');
    const f = make();
    f.join(h.room.code!);
    await until(() => f.room.waiting, 'bạn chờ');
    h.setPaused(true);
    await until(() => f.room.host === f.room.me && f.room.phase === 'lobby', 'nhường chủ');
  }, 60_000);
});
