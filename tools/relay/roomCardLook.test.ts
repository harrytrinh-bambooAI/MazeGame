// K-260101-384 lỗi 2 (G-8-3): thẻ phòng trong danh sách vẽ đúng bé chủ phòng đang mang nghề (`hero.lk`). Relay thật, cổng ngẫu nhiên.
// @ts-ignore: không có @types/ws
import WS from 'ws';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RoomCard } from '../../src/net/protocol';
import { startRelayServer, type RelayServer } from './relay-server.mjs';

const ORIGIN = 'https://me-cung-anh-sang.vercel.app';
let srv: RelayServer;
const open: any[] = [];
beforeEach(async () => {
  srv = await startRelayServer({ port: 0, host: '127.0.0.1', allowedOrigins: [ORIGIN] });
});
afterEach(async () => {
  for (const w of open.splice(0)) w.terminate();
  await srv.close();
});

async function connect(ip: string) {
  const ws = new WS(`ws://127.0.0.1:${srv.port}/lan`, { headers: { Origin: ORIGIN, 'Fly-Client-IP': ip } });
  open.push(ws);
  const inbox: { t: string; raw: string; rooms?: unknown[] }[] = [];
  ws.on('message', (d: Buffer) => inbox.push({ ...JSON.parse(d.toString()), raw: d.toString() }));
  await new Promise((ok, fail) => (ws.once('open', ok), ws.once('error', fail)));
  return {
    send: (m: object) => ws.send(JSON.stringify(m)),
    async got(t: string) {
      for (let i = 0; i < 200; i++) {
        const m = inbox.find((x) => x.t === t);
        if (m) return m;
        await new Promise((r) => setTimeout(r, 10));
      }
      throw new Error(`không nhận được ${t}: ${JSON.stringify(inbox)}`);
    },
  };
}
async function roomWith(hero: object, ip: string) {
  const host = await connect(ip);
  host.send({ t: 'create', v: 4 });
  await host.got('created');
  host.send({ t: 'm', d: { k: 'hello', hero } });
  await new Promise((r) => setTimeout(r, 30));
}
const list = async () => {
  const w = await connect('9.9.9.9');
  w.send({ t: 'list' });
  return w.got('rooms');
};
const HERO = { cls: 'guardian', g: 'f', n: 'Sữa', lv: 3 };

describe('K-384 · thẻ phòng mang bé đang mang nghề', () => {
  it('chủ phòng báo `lk` thì thẻ có `lk`, máy đọc được', async () => {
    await roomWith({ ...HERO, lk: 'kem' }, '2.2.2.2');
    const card = RoomCard.parse((await list()).rooms![0]);
    expect(card.host).toEqual({ ...HERO, lk: 'kem' });
  });
  it('bản cũ không gửi `lk`, hoặc gửi giá trị lạ: thẻ như trước, không có khoá `lk`', async () => {
    await roomWith(HERO, '2.2.2.2');
    await roomWith({ ...HERO, lk: 'x'.repeat(5000) }, '2.2.2.3');
    const rooms = (await list()).rooms as { host: object }[];
    expect(rooms.map((r) => r.host)).toEqual([HERO, HERO]);
  });
  it('20 thẻ đủ trường vẫn dưới trần 16 KB của tin', async () => {
    for (let i = 0; i < 20; i++) await roomWith({ cls: 'c'.repeat(24), g: 'f', n: 'Ữ'.repeat(12), lv: 999, lk: 'kem' }, `10.0.0.${i}`);
    const m = await list();
    expect(m.rooms).toHaveLength(20);
    expect(Buffer.byteLength(m.raw)).toBeLessThan(16 * 1024);
  });
});
