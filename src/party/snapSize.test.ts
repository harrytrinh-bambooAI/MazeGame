// K-251231-915: màn nhiều quái, ảnh đầy đủ từng vượt trần 16 KB của relay → chủ phòng bị cắt mạng. Mọi tin phải dưới trần, khách không thiếu quái,
// không thấy quái chết sống lại.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { MAX_WIRE_BYTES, wireBytes } from '@/net/connection';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { emptyFrame, mergeSnap } from '@/sim/netSnapshot';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { splitSnap } from './snapSplit';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const LV = content.regionById.get('sun_moon_castle')!.levelRange![1];
const LEVEL = 'gen:sun_moon_castle:sz0'; // màn nhiều quái nhất Ben đo được (180 quái với 3 bé)
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const sum = SeatSummary.parse({ stats: referenceHeroStats(content, 'mage', LV), weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });

async function rig() {
  const net = new FakeNetwork();
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const ss = ['Bơ', 'Sữa', 'Kem'].map((n) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'mage', g: 'm', n, lv: LV }, summary: sum, pingMs: 1000, graceMs: 20_000 }));
  ss[0]!.create();
  await flush();
  for (const s of ss.slice(1)) {
    s.join(ss[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const seats = [sum, sum, sum].map(baseOf);
  expect(ss[0]!.start({ level: LEVEL, lv: LV, seed: 's', seats })).toBe(true);
  await flush();
  /** Byte thật của mọi tin chủ phòng gửi (kèm phong bì relay). */
  const sizes: number[] = [];
  const orig = ss[0]!.sendApp.bind(ss[0]);
  ss[0]!.sendApp = (d, to) => (sizes.push(wireBytes(JSON.stringify({ t: 'm', d, to, v: 7 }))), orig(d, to));
  const level = resolveLevel(content, LEVEL, LV, undefined, 3).level;
  const ctx = ss.slice(0, 2).map((s) => new PartyContext(s, partyInfoFromSession(s)!, [sum, sum, sum], clock));
  const opts = { seed: 's', creepLive: true, classKit: true, foeRespawn: true };
  const host = new World(level, content, { ...opts, party: [sum, sum, sum].map(seatFromSummary) });
  const guest = new World(level, content, { ...opts, party: seats.map(seatFromBase) });
  ctx[0]!.host!.attach(host);
  ctx[1]!.client!.attach(guest);
  await flush();
  /** Chủ phòng không bước sim (giữ nguyên trạng thái bài đặt ra), chỉ phát ảnh. */
  const run = async (ms: number) => {
    for (let t = 0; t < ms; t += 50) {
      now.t += 50;
      for (let i = 0; i < 3; i++) ctx[0]!.host!.afterStep();
      await flush();
      ctx[1]!.client!.frame(50);
    }
  };
  await run(500);
  return { host, guest, ctx, sizes, run };
}

const stir = (w: World) =>
  w.enemies.forEach((e, i) => {
    e.pos.x += 7;
    e.pos.y += 5;
    e.aggro = true;
    e.hp -= 3;
    if (i % 3 === 0) Object.assign(e, { hp: 0, state: 'dead' });
  });
const view = (w: World) => w.enemies.map((e) => [e.uid, e.state === 'dead', Math.round(e.pos.x), Math.round(e.pos.y), Math.round(e.hp), e.aggro]).sort((a, b) => Number(a[0]) - Number(b[0]));
const check = (r: Awaited<ReturnType<typeof rig>>) => {
  expect(Math.max(...r.sizes)).toBeLessThanOrEqual(MAX_WIRE_BYTES);
  expect(view(r.guest)).toEqual(view(r.host));
};

describe('K-915 — ảnh chụp luôn dưới trần relay', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('màn đông nhất, mọi quái đã đổi: ảnh định kỳ 8 giây và ảnh khách xin lại đều lọt, khách khớp chủ', async () => {
    const r = await rig();
    stir(r.host);
    expect(wireBytes(JSON.stringify(r.host.netFull()))).toBeGreaterThan(MAX_WIRE_BYTES); // đúng ca lỗi
    await r.run(8500);
    check(r);
    r.ctx[1]!.client!.requestFull();
    await r.run(1000);
    check(r);
  });

  it('thêm hàng trăm quái sinh giữa màn (không nén được): ảnh xin lại chia nhiều tin, khách vẫn đủ và quái chết vẫn chết', async () => {
    const r = await rig();
    const id = r.host.enemies[0]!.def.id;
    // Mỗi đợt nhỏ đi theo delta như quái sinh thật.
    for (let k = 0; k < 20; k++) {
      for (let i = 0; i < 15; i++) r.host.spawnEnemy(id, 2, 2);
      await r.run(100);
    }
    stir(r.host);
    await r.run(500);
    r.sizes.length = 0;
    r.ctx[1]!.client!.requestFull();
    await r.run(1000);
    expect(r.ctx[0]!.host!.stats.oversize).toBeGreaterThan(0);
    check(r);
  });

  it('màn nén vẫn quá trần: ảnh định kỳ đi thành các phần chỉ trộn thêm, khách vá lại được phần bị lệch', async () => {
    const r = await rig();
    const id = r.host.enemies[0]!.def.id;
    for (let i = 0; i < 300; i++) r.host.spawnEnemy(id, 2, 2);
    await r.run(500);
    stir(r.host);
    await r.run(500);
    r.guest.enemies[1]!.hp = 1; // như mất một phần trước đó
    r.ctx[1]!.client!.stats.resyncs = 0;
    await r.run(8500);
    expect(r.ctx[1]!.client!.stats.resyncs).toBe(0); // không cần xin lại
    check(r);
  });

  it('chia rồi trộn lại ra đúng khung của ảnh nguyên; phần đầu mang quái đã chết', async () => {
    const r = await rig();
    const id = r.host.enemies[0]!.def.id;
    for (let i = 0; i < 300; i++) r.host.spawnEnemy(id, 2, 2);
    stir(r.host);
    const d = r.host.netFull() as unknown as Record<string, unknown>;
    const parts = splitSnap({ k: 'snap', n: 5, full: true, d }, [r.host.heroes[0]!.pos], () => 99);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((p) => p.n === 5 && p.full)).toBe(true);
    const merged = parts.reduce((f, p) => mergeSnap(f, p.d), emptyFrame());
    const whole = mergeSnap(emptyFrame(), d);
    expect(merged.e).toEqual(whole.e);
    expect(merged.eh).toEqual(whole.eh);
    const deadAtBuild = r.host.enemies.slice(0, -300).filter((e) => e.state === 'dead');
    const first = mergeSnap(emptyFrame(), parts[0]!.d).e;
    for (const e of deadAtBuild) expect(first[e.uid]?.['s']).toBe(6);
  });
});
