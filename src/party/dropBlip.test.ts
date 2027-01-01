// K-260101-199 L-1 / L-6: chủ phòng nối lại khi có bạn đang vắng (soát K-260101-197). Phiên thật + lõi relay thật.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { SeatSummary } from '@/net/protocol';
import { seatSlot, wideRoom } from '@/net/room';
import { type SeatStorage } from '@/net/session';
import { coreNet, memory } from '../../tools/relay/coreBridge';
import { baseOf } from './summary';

const content = getContent();
const sum = () => SeatSummary.parse({ stats: referenceHeroStats(content, 'guardian', 20), weapon: 'sword', shield: true, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const adv = async (ms: number) => {
  for (let t = 0; t < ms; t += 50) await vi.advanceTimersByTimeAsync(50);
};
const info = (n: number, level: string) => ({ level, lv: 20, seed: `s${level}`, seats: Array.from({ length: n }, () => baseOf(sum())) });
const MOT = 'gen:forest:mot';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
});
afterEach(() => vi.useRealTimers());

type Net = ReturnType<typeof coreNet>;
type S = ReturnType<Net['make']>;

async function room(n: number, cap = 3) {
  const net = coreNet();
  const storages: SeatStorage[] = Array.from({ length: n }, memory);
  const ss = storages.map((storage, i) => net.make(i, { cap, storage }));
  ss.forEach((s) => (s.summary = sum()));
  ss[0]!.create();
  await adv(200);
  for (const s of ss.slice(1)) {
    s.join(ss[0]!.room.code!);
    await adv(200);
  }
  return { net, ss, storages };
}
/** Máy và relay nhận ra đứt; `ms` sau mạng có lại. */
async function outage(net: Net, s: S, ms: number) {
  s.line.down = true;
  net.drop(s);
  await adv(ms);
  s.line.down = false;
  await adv(10_000);
}
describe('L-1 / L-6: chủ phòng nối lại khi có bạn đang vắng', () => {
  it('sảnh 5 bé, một bé vắng, chủ chớp mạng rồi bấm 🚀: vẫn vào 4 bé', async () => {
    const { net, ss } = await room(5, 6);
    const [A] = ss as [S];
    const gone = ss[4]!;
    gone.line.down = true;
    net.drop(gone);
    await adv(500);
    await outage(net, A, 500);
    expect(A.room.members.find((m) => m.seat === 4)?.f).toContain('rseat');
    expect(wideRoom(A.room)).toBe(true);
    expect(A.start(info(4, MOT))).toBe(true);
    expect(A.room.party).toEqual([0, 1, 2, 3]);
  });

  it('giữa ván 4 bé, một bé vắng, chủ chớp mạng: phòng còn chỗ cho bạn mới', async () => {
    const { net, ss } = await room(4, 6);
    const [A] = ss as [S];
    expect(A.start(info(4, MOT))).toBe(true);
    await adv(300);
    ss[3]!.line.down = true;
    net.drop(ss[3]!);
    await adv(500);
    await outage(net, A, 500);
    expect(seatSlot(A.room, A.leftSeats)).toBe(4);
  });
});

