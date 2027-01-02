// K-260101-232 · PD-1047 (AC-102-7-2, 7-4) · Giữ Cổng: chủ mất mạng, bạn tải lại trang, được chọn làm chủ rồi từ chối.
// `core.mjs` thật + `LanSession` thật trong cùng tiến trình, đồng hồ giả.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content';
import { referenceHeroStats } from '../../src/domain/testing/heroes';
import { SeatSummary } from '../../src/net/protocol';
import type { LanSession } from '../../src/net/session';
import { IN_GAME_RECONNECT_MS, PartyContext } from '../../src/party/context';
import { buildPartyWorld, partyInfoFromSession } from '../../src/party/link';
import { seatFromSummary } from '../../src/party/summary';
import { holdOf } from '../../src/sim/mechanisms/hold';
import { resolveLevel } from '../../src/sim/resolveLevel';
import type { World } from '../../src/sim/world';
import { coreNet, memory } from './coreBridge';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);
const pass = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);

const content = getContent();
const SUM = SeatSummary.parse({ stats: referenceHeroStats(content, 'guardian', 5), weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });

/** `n` bé ở sảnh, chủ bấm 🚀. Bạn nào cũng lưu chỗ để tải lại trang được. */
async function playing(n = 2, mode: string | undefined = 'gate') {
  const net = coreNet();
  const stores = Array.from({ length: n }, () => memory());
  const make = (i: number) => {
    const s = net.make(i, { summary: SUM, rules: { story: { min: 2, max: 6 }, gate: { min: 1, max: 3 } }, modes: ['gate'], storage: stores[i] });
    s.setStarter((party) => ({ level: 'gen:forest:mid1', lv: 5, seed: 'v1', seats: party.map(() => ({ stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null })) }));
    return s;
  };
  const all = Array.from({ length: n }, (_, i) => make(i));
  const h = all[0]!;
  h.create();
  await tick();
  for (const g of all.slice(1)) {
    g.join(h.room.code!);
    await tick();
  }
  h.setPick('forest', undefined, undefined, undefined, mode);
  await tick();
  h.go();
  await pass(4);
  for (const s of all) s.conn.setGraceMs(IN_GAME_RECONNECT_MS);
  const code = h.room.code!;
  const room = () => (net.core.rooms as Map<string, any>).get(code);
  const lose = (s: LanSession & { line: { down: boolean } }) => {
    s.line.down = true;
    net.drop(s);
    return async () => {
      s.line.down = false;
      s.kick();
      await pass(1);
    };
  };
  /** Tải lại trang: máy cũ tắt hẳn, máy mới bấm «↩ Về đội» (không còn ván trong máy). */
  const reload = async (i: number) => {
    lose(all[i]!);
    const s = make(i);
    expect(s.rejoinSaved()).toBe(true);
    await tick();
    all[i] = s;
    return s;
  };
  return { h, all, room, code, lose, reload };
}
type M = Awaited<ReturnType<typeof playing>>;

/** Màn chơi của chủ như `MazeScene` dựng, chạy tới khi đang trong đợt quái. */
function playScreen(s: LanSession) {
  const info = partyInfoFromSession(s)!;
  const ctx = new PartyContext(s, info, info.party.map(() => SUM), { now: () => Date.now() });
  const ends: string[] = [];
  ctx.onEnd((why) => ends.push(why));
  const lv = resolveLevel(content, info.start.level, 5, undefined, 1).level;
  let w!: World;
  buildPartyWorld(lv, content, { seed: info.start.seed, party: info.party.map(() => seatFromSummary(SUM)) }, info.baseN, (world) => ctx.host!.attach((w = world)));
  holdOf(w).go(w);
  return { ends, at: () => [holdOf(w).ph, holdOf(w).wave, holdOf(w).hp] };
}

/** Chủ rớt ở giây 0, bạn tải lại ở giây 5, giây 15 máy chủ chọn bạn, bạn từ chối. */
async function declineAt(m: M, who = [1]) {
  const back = m.lose(m.all[0]!);
  await pass(5);
  for (const i of who) await m.reload(i);
  await pass(15);
  return back;
}

describe('PD-1047 b: bạn được chọn làm chủ rồi từ chối, không còn ai khác', () => {
  it('giây 149: phòng còn; chủ cũ về làm chủ, chơi tiếp đúng đợt; bạn nhận lại lệnh Bắt đầu', async () => {
    const m = await playing();
    const screen = playScreen(m.h);
    const before = screen.at();
    const back = await declineAt(m);
    expect(m.room()).toMatchObject({ hostSeat: 0, locked: true });
    await pass(149 - 20.1);
    expect(m.room()).toBeDefined();
    await back();
    await pass(5);
    expect(m.h.room).toMatchObject({ phase: 'started', me: 0, host: 0, code: m.code });
    expect(screen.ends).toEqual([]);
    expect(screen.at()).toEqual(before);
    expect(m.all[1]!.room).toMatchObject({ phase: 'started', host: 0 });
    expect(m.all[1]!.room.startInfo).toEqual(m.h.room.startInfo);
    await pass(200);
    expect(m.room()).toMatchObject({ hostSeat: 0, locked: true });
  });
  it('giây 151: phòng đóng', async () => {
    const m = await playing();
    await declineAt(m);
    await pass(149 - 20.1);
    expect(m.room()).toBeDefined();
    await pass(2);
    expect(m.room()).toBeUndefined();
  });
  it('3 bé, hai bạn cùng tải lại rồi lần lượt từ chối: quyền về chủ cũ', async () => {
    const m = await playing(3);
    const back = await declineAt(m, [1, 2]);
    await pass(100);
    expect(m.room()).toMatchObject({ hostSeat: 0, locked: true });
    await back();
    expect(m.h.room).toMatchObject({ phase: 'started', me: 0, host: 0 });
  });
  it('trò khác giữ như cũ: bạn từ chối thì phòng đóng', async () => {
    const m = await playing(2, 'story');
    await declineAt(m);
    expect(m.room()).toBeUndefined();
  });
});

describe('PD-1047 a (chấp nhận): chủ bấm rời khi không còn bạn nào đang nối', () => {
  it('phòng đóng ngay', async () => {
    const m = await playing();
    m.lose(m.all[1]!);
    await tick();
    m.h.leave();
    await tick();
    expect(m.room()).toBeUndefined();
  });
});
