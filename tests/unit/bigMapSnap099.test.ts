// K-260101-45: Lâu Đài 73×73 (2 bé) / 78×78 (3 bé), cả màn đã đổi: ảnh đầy đủ thô ~20k ký tự. Chủ phòng, relay (ws thật) và khách đều là mã thật.
// Trên 0.9.6 (chưa chia ảnh, K-251231-915) relay cắt chủ phòng (1009) và khách đứng hình; bài này đỏ ở đó.
import { afterEach, describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { PartyContext } from '@/party/context';
import { partyInfoFromSession } from '@/party/link';
import { baseOf, seatFromBase, seatFromSummary } from '@/party/summary';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';

const content = getContent();
const MAX_WIRE_BYTES = 16 * 1024; // `maxPayload` của relay (ghi số thẳng để bài chạy được trên bản cũ)
const LV = content.regionById.get('sun_moon_castle')!.levelRange![1];
const LEVEL = 'gen:sun_moon_castle:d4|s=SQ-BUON-05';
const idle = { mx: 0, my: 0, attack: false, interact: false };
const sum = SeatSummary.parse({ stats: referenceHeroStats(content, 'mage', LV), weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until(cond: () => boolean, what: string) {
  const end = Date.now() + 5000;
  while (!cond()) {
    if (Date.now() > end) throw new Error(`timeout: ${what}`);
    await sleep(5);
  }
}

let srv: LanServer | null = null;
const sessions: LanSession[] = [];
afterEach(async () => {
  for (const s of sessions.splice(0)) s.leave();
  await srv?.close();
});

describe('K-260101-45 màn to nhất: tin ảnh lọt trần relay, khách không đứng hình', () => {
  it.each([2, 3])('%i bé', { timeout: 120_000 }, async (n) => {
    srv = await startLanServer({ port: 0, host: '127.0.0.1' });
    const sizes: number[] = [];
    let hostCloses = 0;
    class HostSocket extends WebSocket {
      constructor(url: string) {
        super(url);
        this.addEventListener('close', () => hostCloses++);
      }
      override send(data: string) {
        sizes.push(new TextEncoder().encode(data).length);
        super.send(data);
      }
    }
    const names = ['Bơ', 'Sữa', 'Kem'].slice(0, n);
    for (const [i, name] of names.entries()) sessions.push(new LanSession({ url: `ws://127.0.0.1:${srv.port}/lan`, WebSocketCtor: (i ? WebSocket : HostSocket) as never, hero: { cls: 'mage', g: 'm', n: name, lv: LV }, summary: sum, pingMs: 60_000 }));
    const [host, ...guests] = sessions as [LanSession, ...LanSession[]];
    host.create();
    await until(() => !!host.room.code, 'tạo phòng');
    for (const [i, g] of guests.entries()) {
      g.join(host.room.code!);
      await until(() => g.room.me === i + 1, 'vào phòng');
      g.setReady(true);
    }
    await until(() => host.room.members.length === n && host.room.members.every((m, i) => !!m.sum && (i === 0 || m.ready)), 'sẵn sàng');
    const seats = names.map(() => baseOf(sum));
    expect(host.start({ level: LEVEL, lv: LV, seed: 's', seats })).toBe(true);
    await until(() => sessions.every((s) => !!partyInfoFromSession(s)), 'vào ván');
    const now = { t: 1000 };
    const ctx = sessions.map((s) => new PartyContext(s, partyInfoFromSession(s)!, names.map(() => sum), { now: () => now.t }));
    const opts = { seed: 's', creepLive: true, classKit: true, foeRespawn: true };
    const worlds = ctx.map((c) => {
      const w = new World(resolveLevel(content, LEVEL, LV, undefined, n).level, content, { ...opts, party: c.isHost ? names.map(() => seatFromSummary(sum)) : seats.map(seatFromBase) });
      if (c.host) c.host.attach(w);
      else c.client!.attach(w);
      return w;
    });
    const [hw, gw] = worlds as [World, World];
    /** Chủ phòng không bước sim (giữ trạng thái bài đặt), chỉ phát ảnh. */
    const run = async (ms: number) => {
      for (let t = 0; t < ms; t += 50) {
        now.t += 50;
        for (let i = 0; i < 3; i++) ctx[0]!.host!.afterStep();
        await sleep(2);
        for (const c of ctx.slice(1)) c.client!.frame(50);
      }
    };
    await run(500);
    for (let i = 0; i < 120; i++) {
      hw.step(ctx[0]!.host!.inputs(idle)); // bản đồ chạy thật 2 giây: cơ chế, quái có trạng thái riêng như đang chơi
      hw.drainEvents();
    }
    hw.enemies.forEach((e, i) => {
      e.pos.x += 7;
      e.pos.y += 5;
      e.aggro = true;
      e.hp -= 3;
      if (i % 3 === 0) Object.assign(e, { hp: 0, state: 'dead' });
    });
    expect(hw.grid.w).toBeGreaterThanOrEqual(73);
    expect(JSON.stringify(hw.netFull()).length).toBeGreaterThan(MAX_WIRE_BYTES); // đúng ca lỗi
    await run(8500); // qua một ảnh đầy đủ định kỳ
    (ctx[1]!.client as unknown as { requestFull(): void }).requestFull(); // và một ảnh khách xin lại
    await run(1000);
    const view = (w: World) => w.enemies.map((e) => [e.uid, e.state === 'dead', Math.round(e.pos.x), Math.round(e.pos.y), Math.round(e.hp)]).sort((a, b) => Number(a[0]) - Number(b[0]));
    expect(Math.max(...sizes)).toBeLessThanOrEqual(MAX_WIRE_BYTES);
    expect(hostCloses).toBe(0);
    expect(view(gw)).toEqual(view(hw));
  });
});
