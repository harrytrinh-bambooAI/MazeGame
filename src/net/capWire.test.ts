// K-260101-53 (TECH-101 T2, S1) · Khoá TỪNG BYTE mọi tin app ↔ relay giả ở trần phòng 3 (mặc định).
// Tệp snapshot sinh trên mã TRƯỚC khi sửa (e5265a96); đỏ = phòng 1–3 bé đã đổi dây.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeNetwork, FakeSocket } from './fake';
import { LanSession } from './session';
import type { HeroProfile, SeatSummary, StartInfo } from './protocol';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const base = { stats: {}, weapon: 'sword' as const, shield: false, pet: null };
const sum = { ...base, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 } as SeatSummary;
const hero = (i: number): HeroProfile => ({ cls: 'guardian', g: 'm', lv: 5 + i });
const tick = () => vi.advanceTimersByTimeAsync(100);

describe('trần 3: dây không đổi', () => {
  it('tạo → vào → bắt đầu 2 bé → bé 3 vào giữa ván → rớt, nối lại → bé 4 bị từ chối → hết ván', async () => {
    const net = new FakeNetwork();
    const log: string[] = [];
    const who = (s: unknown) => net.all.indexOf(s as FakeSocket);
    const onClient = net.onClient.bind(net);
    vi.spyOn(net, 'onClient').mockImplementation((s, text, sent) => {
      log.push(`${who(s)} > ${text}`);
      onClient(s, text, sent);
    });
    const deliver = FakeSocket.prototype.deliver;
    vi.spyOn(FakeSocket.prototype, 'deliver').mockImplementation(function (this: FakeSocket, m: unknown) {
      log.push(`${who(this)} < ${JSON.stringify(m)}`);
      deliver.call(this, m);
    });
    const mk = (i: number) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, now: () => Date.now(), hero: hero(i), summary: sum, pingMs: 600_000 });
    const [h, a, b, d] = [mk(0), mk(1), mk(2), mk(3)];
    h.setAutoCount(false);
    h.setStarter((party): StartInfo => ({ level: 'gen:forest:1', lv: 5, seed: 's', seats: party.map(() => base) }));
    h.create();
    await tick();
    a.join(h.room.code!);
    await tick();
    h.setPick('forest');
    await tick();
    expect(h.go()).toBe(true);
    await tick();
    b.join(h.room.code!);
    await tick();
    expect(h.addToParty(2, base)).toBe(true);
    await tick();
    expect(b.room.phase).toBe('started');
    expect(b.baseN).toBe(2);
    net.all.at(-1)!.drop();
    await vi.advanceTimersByTimeAsync(5_000);
    d.join(h.room.code!);
    await tick();
    expect(d.room.error).toBe('full');
    h.unlock();
    await tick();
    for (const s of [d, b, a, h]) s.leave();
    await tick();
    await expect(log.join('\n')).toMatchFileSnapshot('./__wire__/cap3.txt');
  });
});
