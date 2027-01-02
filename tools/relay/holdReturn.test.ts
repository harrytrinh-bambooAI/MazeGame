// K-260101-258 · bé đang chờ ⏳ mà máy thiếu trò của ván đang chạy: không có «↩ Về đội» (bấm cũng không vào được). `core.mjs` thật + `LanSession` thật.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content';
import { referenceHeroStats } from '../../src/domain/testing/heroes';
import { SeatSummary } from '../../src/net/protocol';
import { coreNet } from './coreBridge';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);
const pass = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);

const RULES = { free: { min: 2, max: 6 }, gate: { min: 1, max: 3 }, lamp: { min: 1, max: 3 } };
const SUM = SeatSummary.parse({ stats: referenceHeroStats(getContent(), 'guardian', 5), weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const STAGES = getContent().regions.flatMap((r) => (r.levelRange ? [{ id: r.id, from: r.levelRange[0], to: r.levelRange[1] }] : []));

/** Chủ phòng + một bạn cùng chơi xong một ván 🌀; bạn mất sóng, chủ mở ván `mode` không có bạn, rồi bạn nối lại. */
async function lateBack(mode: 'gate' | 'lamp', friendModes: ('gate' | 'lamp')[]) {
  const net = coreNet();
  const add = async (i: number, modes: ('gate' | 'lamp')[]) => {
    const s = net.make(i, { summary: SUM, rules: RULES, modes, holdStages: STAGES });
    s.setStarter((party, r) => ({ level: `gen:${r}:mid1`, lv: 5, seed: 'v', seats: party.map(() => ({ stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null })) }));
    if (i === 0) s.create();
    return s;
  };
  const h = await add(0, ['gate', 'lamp']);
  await tick();
  h.setPick('forest');
  const friend = await add(1, friendModes);
  friend.join(h.room.code!);
  await tick();
  h.go();
  await pass(4);
  expect(friend.room.phase).toBe('started');
  h.backToLobby();
  await tick();
  friend.backToLobby();
  await tick();
  friend.line.down = true;
  net.drop(friend);
  await tick();
  h.setPick('forest', undefined, undefined, undefined, mode);
  await tick();
  h.go();
  await pass(4);
  expect(h.room.phase).toBe('started');
  friend.line.down = false;
  await pass(20);
  return { h, friend, net, add };
}

describe.each(['gate', 'lamp'] as const)('«↩ Về đội» · %s', (mode) => {
  it('máy thiếu trò đang chờ: không có nút', async () => {
    const { friend } = await lateBack(mode, mode === 'lamp' ? ['gate'] : []);
    expect(friend.room).toMatchObject({ phase: 'lobby', waiting: true });
    expect(friend.canReturn).toBe(false);
  });
  it('máy đủ trò đang chờ: vẫn có nút', async () => {
    const { friend } = await lateBack(mode, ['gate', 'lamp']);
    expect(friend.room).toMatchObject({ phase: 'lobby', waiting: true });
    expect(friend.canReturn).toBe(true);
  });
});

/** K-260101-271 lỗi 1: đội trưởng mới là bé vào giữa ván (chưa hề gửi trò đang chơi). */
describe.each(['gate', 'lamp'] as const)('«↩ Về đội» khi đội trưởng mới vào giữa ván · %s', (mode) => {
  async function newLeader(friendModes: ('gate' | 'lamp')[]) {
    const { h, friend, net, add } = await lateBack(mode, friendModes);
    const late = await add(2, ['gate', 'lamp']);
    late.join(h.room.code!);
    await tick();
    expect(late.room.waiting).toBe(true);
    expect(h.addToParty(late.room.me, { stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null })).toBe(true);
    await tick();
    expect(late.room.phase).toBe('started');
    h.line.down = true;
    net.drop(h);
    await pass(20);
    expect(late.room.host).toBe(late.room.me);
    expect(late.room.phase).toBe('started');
    expect(friend.room).toMatchObject({ host: late.room.me, waiting: true });
    return { late, friend };
  }
  it('máy thiếu trò: không có nút', async () => {
    const { friend } = await newLeader(mode === 'lamp' ? ['gate'] : []);
    expect(friend.canReturn).toBe(false);
  });
  it('máy đủ trò: vẫn có nút', async () => {
    const { friend } = await newLeader(['gate', 'lamp']);
    expect(friend.canReturn).toBe(true);
  });
});
