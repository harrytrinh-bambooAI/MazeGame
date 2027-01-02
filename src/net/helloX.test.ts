// K-251231-843 (S98-24, KT-1): danh sách cờ thứ hai `hello.x`. `hello.f` đã đủ 8/8; cờ thứ 9 trong `f` làm máy cũ bỏ cả tin.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { FakeNetwork } from './fake';
import { CLS4_FLAG, HeroProfile, PROTOCOL_VERSION, SeatSummary, type AppMsg } from './protocol';
import { LanSession, type SessionOptions } from './session';

/** Tin `hello` đúng như máy 0.9.6 / 0.9.7 kiểm (chép từ tag v0.9.6): `f` tối đa 8, khoá lạ bị bỏ. */
const OldHello = z.object({ k: z.literal('hello'), hero: HeroProfile, sum: SeatSummary.optional(), f: z.array(z.string().min(1).max(8)).max(8).optional() });

const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const hero = (n: string) => ({ cls: 'guardian', g: 'm' as const, n, lv: 10 });

/** Máy chủ phòng + một máy vào với `opts`; trả tin `hello` máy đó gửi và thành viên như chủ phòng thấy. */
async function join(opts: Partial<SessionOptions>) {
  const net = new FakeNetwork();
  const make = (n: string, o: Partial<SessionOptions> = {}) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: hero(n), pingMs: 1000, graceMs: 20_000, ...o });
  const host = make('Bơ');
  // Ghi đúng những gì máy vào gửi lên dây (relay chuyển nguyên `d`).
  const sent: AppMsg[] = [];
  class Tap extends (net.WebSocketCtor as unknown as new (url: string) => { send(s: string): void }) {
    override send(s: string) {
      const m = JSON.parse(s) as { t: string; d?: AppMsg };
      if (m.t === 'm' && m.d) sent.push(m.d);
      super.send(s);
    }
  }
  host.create();
  await flush();
  const guest = make('Sữa', { ...opts, WebSocketCtor: Tap as never });
  guest.join(host.room.code!);
  await flush();
  const msg = sent.filter((d) => d.k === 'hello').at(-1)!;
  const member = host.room.members.find((m) => m.hero?.n === 'Sữa')!;
  return { msg: msg as Extract<AppMsg, { k: 'hello' }>, member };
}
/** Mọi cờ đang có: `f` đủ 8 chỗ (`eng` đi theo tóm tắt ghế). */
const summary = SeatSummary.parse({
  stats: { hp: 100, mana: 50, atk: 10, def: 2, speed: 100 },
  weapon: 'sword',
  shield: true,
  pet: null,
  skills: {},
  gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] },
  potionPct: 0.35,
  eng: null,
});
const all = { coop: true, cls2: true, cls3: true, party6: true, summary };

describe('hello.x', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('bật cls4 cùng mọi cờ khác: f ≤ 8, cls4 đi ở x, máy 0.9.6 vẫn nhận được hello', async () => {
    const { msg } = await join({ ...all, cls4: true });
    expect(msg.f).toHaveLength(8);
    expect(msg.f).not.toContain(CLS4_FLAG);
    expect(msg.x).toEqual([CLS4_FLAG, 'rseat']);
    const old = OldHello.safeParse(msg);
    expect(old.success).toBe(true);
    expect(old.data).not.toHaveProperty('x');
  });

  it('máy mới gộp x vào cờ của thành viên', async () => {
    const { member } = await join({ cls3: true, cls4: true });
    expect(member.f).toEqual(expect.arrayContaining(['mid', 'vlg', 'soc', 'cls3', CLS4_FLAG]));
  });

  it('không bật cls4: `x` chỉ có `rseat` (G2, mọi trần); PROTOCOL_VERSION giữ 6', async () => {
    const { msg, member } = await join({ cls3: true });
    expect(msg.x).toEqual(['rseat']);
    expect(member.f).toEqual(['mid', 'vlg', 'soc', 'cls3', 'rseat']);
    expect(PROTOCOL_VERSION).toBe(6);
  });
});

// K-260101-448 (cổng C11 / G11): bật HẾT công tắc mạng một lúc, đếm cờ.
describe('C11 · bật hết công tắc thì `hello.f` vẫn ≤ 8', () => {
  it('máy 0.9.6 vẫn nhận tin hello', async () => {
    const { msg } = await join({ ...all, cls4: true, he: true, hx: true, cap: 6, modes: ['gate', 'lamp', 'quiz', 'c-forest', 'c-mine', 'c-swamp', 'c-citdl', 'c-castl'] } as never);
    console.log(`C11 f=${msg.f!.length} [${msg.f!.join(' ')}] x=${msg.x!.length} [${msg.x!.join(' ')}]`);
    expect(msg.f!.length).toBeLessThanOrEqual(8);
    expect(msg.x!.length).toBeLessThanOrEqual(16);
    expect(OldHello.safeParse(msg).success).toBe(true);
  });
});
