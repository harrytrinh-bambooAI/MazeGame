// TECH-103 N1 · Mọi cửa vào ván nhiệm vụ đội hỏi cùng một bảng cờ (kèm lỗi K-260101-256). `core.mjs` thật + `LanSession` thật.
// Nhiệm vụ `coop_mine` (cờ `qmine`) chỉ là dữ liệu của bài: sản phẩm chưa có.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content';
import { referenceHeroStats } from '../../src/domain/testing/heroes';
import { SeatSummary } from '../../src/net/protocol';
import { canJoinMatch } from '../../src/net/room';
import type { LanSession, SessionOptions } from '../../src/net/session';
import { buildNextStart } from '../../src/party/nextRound';
import { coreNet } from './coreBridge';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);
const pass = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);

const RULES = { free: { min: 2, max: 6 }, coop: { min: 2, max: 3 } };
const QUESTS = [
  { id: 'coop_forest', region: 'forest', peer: 'coop' },
  { id: 'coop_mine', region: 'mine', peer: 'qmine' },
];
const SUM = SeatSummary.parse({ stats: referenceHeroStats(getContent(), 'guardian', 5), weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });

/** Máy bản mới, máy 1.0.2 (có `coop`, thiếu `qmine`), máy cũ / `?coop=0`. */
const NEW: Partial<SessionOptions> = { coop: true, modes: ['qmine'] };
const V102: Partial<SessionOptions> = { coop: true };
const OLD: Partial<SessionOptions> = {};
const ZONES = [
  { region: 'forest', quest: 'coop_forest', lacking: [OLD] },
  { region: 'mine', quest: 'coop_mine', lacking: [OLD, V102] },
] as const;

async function rig(region: 'forest' | 'mine') {
  const net = coreNet();
  const all: LanSession[] = [];
  const quest = QUESTS.find((q) => q.region === region)!.id;
  const add = async (opts: Partial<SessionOptions> = NEW) => {
    const s = net.make(all.length, { summary: SUM, rules: RULES, quests: QUESTS, ...opts });
    let game = 0;
    s.setStarter((party) => ({ level: `gen:${region}:m${++game}|s=${quest}`, lv: 5, seed: `v${game}`, seats: party.map(() => ({ stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null })) }));
    if (all.length === 0) s.create();
    else s.join(all[0]!.room.code!);
    await tick();
    all.push(s);
    return s;
  };
  const h = await add();
  h.setPick(region, undefined, 'f', undefined, 'coop');
  await tick();
  const go = async () => (h.go(), await pass(4));
  const win = async (...guests: LanSession[]) => {
    h.backToLobby();
    await pass(0.2);
    for (const g of guests) g.backToLobby();
    await tick();
  };
  /** Đúng như `victoryParty`: ▶ / 🔁 ở màn thắng. */
  const again = async () => {
    const info = buildNextStart(h.room, `gen:${region}:again|s=${quest}`, 5, 'again', h);
    const ok = !!info && h.start(info);
    await pass(0.2);
    return ok;
  };
  return { net, h, add, go, win, again };
}

describe.each(ZONES)('$quest', ({ region, lacking }) => {
  describe.each(lacking.map((o, i) => [i === 0 ? 'máy cũ' : 'máy 1.0.2', o] as const))('bạn %s', (_n, opts) => {
    it('🚀: không vào ván, không đổi sang mê cung thường', async () => {
      const m = await rig(region);
      const old = await m.add(opts);
      await m.go();
      expect(m.h.room).toMatchObject({ phase: 'lobby', count: null, startInfo: null });
      expect(old.room.phase).toBe('lobby');
    });

    it('lỗi 256 · ▶ / 🔁: bạn thiếu cờ đứng ngoài và ở lại chờ, hai bé đủ cờ vẫn chơi', async () => {
      const m = await rig(region);
      const friend = await m.add();
      await m.go();
      const old = await m.add(opts);
      await m.win(friend);
      expect(await m.again()).toBe(true);
      expect(m.h.room).toMatchObject({ phase: 'started', party: [0, 1] });
      expect(m.h.room.startInfo!.seats).toHaveLength(2);
      expect(old.room).toMatchObject({ phase: 'lobby', waiting: true });
    });

    it('lỗi 256 · ▶ / 🔁 chỉ còn một bé đủ cờ: không bắt đầu', async () => {
      const m = await rig(region);
      const friend = await m.add();
      await m.go();
      await m.win(friend);
      friend.leave();
      await pass(0.2);
      const old = await m.add(opts);
      expect(await m.again()).toBe(false);
      expect(m.h.room.phase).toBe('lobby');
      expect(old.room.phase).toBe('lobby');
    });

    it('lỗi 256 · vào giữa ván (mời, ↩ Về đội): bị chặn, ván không đổi', async () => {
      const m = await rig(region);
      await m.add();
      await m.go();
      const old = await m.add(opts);
      expect(old.room).toMatchObject({ phase: 'lobby', waiting: true });
      expect(canJoinMatch(m.h.room, old.room.me)).toBe(false);
      expect(m.h.addToParty(old.room.me, { stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null })).toBe(false);
      expect(m.h.room.party).toEqual([0, 1]);
      expect(m.h.room.startInfo!.seats).toHaveLength(2);
      expect(old.canReturn).toBe(false);
    });

    it('nối lại lúc đếm 3-2-1: không vào nhóm, lượt đếm không huỷ', async () => {
      const m = await rig(region);
      const old = await m.add(opts);
      await m.add();
      old.line.down = true;
      m.net.drop(old);
      await pass(0.2);
      expect(m.h.go()).toBe(true);
      await pass(1);
      old.line.down = false;
      old.kick();
      await pass(0.5);
      expect(m.h.room.count?.party).toEqual([0, 2]);
      await pass(5);
      expect(m.h.room).toMatchObject({ phase: 'started', party: [0, 2] });
      expect(m.h.room.startInfo!.level.endsWith(`|s=coop_${region}`)).toBe(true);
    });

    it('đội trưởng rời giữa ván: bé trong ván nhận chủ, không phải bé thiếu cờ (AC-103M-3-8)', async () => {
      const m = await rig(region);
      const friend = await m.add();
      const third = await m.add();
      await m.go();
      third.leave();
      await pass(0.2);
      const old = await m.add(opts);
      m.h.leave();
      await pass(0.5);
      expect(friend.room.host).toBe(friend.room.me);
      expect(old.room.host).not.toBe(old.room.me);
    });
  });

  it('đủ cờ: 🚀, vào giữa ván đều được', async () => {
    const m = await rig(region);
    await m.add();
    await m.go();
    expect(m.h.room).toMatchObject({ phase: 'started', party: [0, 1] });
    const late = await m.add();
    expect(canJoinMatch(m.h.room, late.room.me)).toBe(true);
    expect(m.h.addToParty(late.room.me, { stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null })).toBe(true);
  });
});

it('nhiệm vụ đội không có trong bảng: coi là không máy nào chơi được', async () => {
  const m = await rig('forest');
  await m.add();
  await m.go();
  const late = await m.add();
  expect(canJoinMatch({ ...m.h.room, startInfo: { ...m.h.room.startInfo!, level: 'gen:swamp:x|s=coop_swamp' } }, late.room.me)).toBe(false);
});
