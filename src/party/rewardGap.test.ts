// TECH-103 K-260101-283: đứt mạng đúng lúc đội được thưởng rồi nối lại, mỗi thưởng tới đúng một lần.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SimEvent } from '@/sim/types';
import type { World } from '@/sim/world';
import { wireBytes } from '@/net/connection';
import { flush, rig } from './coopTestKit';
import { RewardLog } from './rewardLog';
import { MAX_SNAP_BYTES } from './snapSplit';

type Rig = Awaited<ReturnType<typeof rig>>;
const at = (w: World) => ({ x: w.heroes[0]!.pos.x, y: w.heroes[0]!.pos.y });
/** Mỗi thưởng: sự kiện đúng khuôn lõi phát, ghi công lấy từ luật thật của World. */
const REWARDS: Record<string, (w: World) => SimEvent> = {
  'quà trùm + mở cổng': (w) => ({ type: 'bossDefeated', bossId: 'moss_bear', spawnId: 'boss', level: 5, ...at(w), credit: w.creditSeats(at(w)) }),
  'hợp đồng / bước Lời Nhắn': (w) => ({ type: 'questComplete', questId: 'q1', templateId: 't', difficulty: 'medium', name: 'Hợp đồng', credit: w.creditSeats(at(w)) }),
  rương: (w) => ({ type: 'chestOpened', spawnId: 'c1', treasure: false, ...at(w) }),
  'EXP quái': (w) => ({ type: 'enemyDefeated', uid: 999, enemyId: 'x', spawnId: 'm1:r2', level: 5, elite: false, ...at(w), credit: w.creditSeats(at(w)) }),
};
const NAMES = Object.keys(REWARDS);
const TYPES = ['bossDefeated', 'questComplete', 'chestOpened', 'enemyDefeated'];
/** Thưởng máy `i` đưa tới màn chơi, theo loại. */
const paid = (r: Rig, i: number) => r.seen[i]!.flatMap((e) => (e !== 'END' && TYPES.includes(e.type) ? [e.type] : []));
const give = (r: Rig, name: string, h = 0) => {
  const w = r.world(h);
  const ev = REWARDS[name]!(w);
  w.emit(ev);
  return ev.type;
};
/** Bé B đứt ngay trước thưởng, đội chơi tiếp, relay hay tin, B nối lại. */
async function gap(r: Rig, name: string) {
  r.cut(1);
  const t = give(r, name);
  await r.tick(10);
  await r.drop(1);
  await r.tick(10);
  await r.back();
  return t;
}

describe('thưởng rơi đúng khe đứt mạng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(NAMES)('%s: nối lại (hai lần) nhận đúng một lần', async (name) => {
    const r = await rig();
    const t = await gap(r, name);
    expect(paid(r, 1)).toEqual([t]);
    await r.drop(1);
    await r.back();
    for (const i of [0, 1, 2]) expect(paid(r, i)).toEqual([t]);
  });

  it.each(NAMES)('%s: ván đóng trước khi nối lại, thưởng tới TRƯỚC tin kết ván', async (name) => {
    const r = await rig();
    r.cut(1);
    const t = give(r, name);
    await r.tick(10);
    await r.drop(1);
    r.ctx[0]!.host!.end('win');
    await flush();
    await r.back();
    await vi.advanceTimersByTimeAsync(10_000);
    await flush();
    const seen = r.seen[1]!.filter((e) => e === 'END' || e.type === t);
    expect(seen.map((e) => (e === 'END' ? e : e.type))).toEqual([t, 'END']);
  });

  it('đổi đội trưởng giữa chừng: đội trưởng mới gửi bù, không ai nhận hai lần', async () => {
    const r = await rig();
    r.cut(1);
    const types = NAMES.map((n) => give(r, n));
    await r.tick(10);
    await r.drop(1);
    await r.drop(0); // chủ rớt quá 15 s: ghế 2 lên chủ
    await vi.advanceTimersByTimeAsync(20_000);
    await flush();
    expect(r.ctx[2]!.host).toBeTruthy();
    await r.back();
    for (const i of [0, 1, 2]) expect(paid(r, i).sort()).toEqual([...types].sort());
  });

  it('tải lại trang khi ván còn chạy: nhận', async () => {
    const r = await rig();
    r.cut(1);
    const t = give(r, 'rương');
    await r.tick(10);
    await r.drop(1);
    await r.reload(1);
    expect(paid(r, 1)).toEqual([t]);
  });

  it('relay đã biết B vắng lúc thưởng: đúng luật ghi công, không bù quà trùm; rương chung vẫn tới', async () => {
    const r = await rig();
    await r.drop(1);
    give(r, 'quà trùm + mở cổng');
    give(r, 'rương');
    await r.tick(10);
    await r.back();
    const boss = r.seen[1]!.find((e) => e !== 'END' && e.type === 'bossDefeated') as Extract<SimEvent, { type: 'bossDefeated' }> | undefined;
    expect(boss?.credit ?? []).not.toContain(1);
    expect(paid(r, 1)).toContain('chestOpened');
  });
});

describe('sổ thưởng', () => {
  const kill = (k: number): SimEvent => ({ type: 'enemyDefeated', uid: k, enemyId: 'slime_green_forest', spawnId: `forest_m${k}:r12`, level: 12, x: 1234, y: 5678, elite: false, seat: 2, credit: [0, 1, 2, 3, 4, 5], rewardPct: 35, noLoot: true });

  it('có trần và vừa một tin; đầy thì bỏ quái cũ trước, quà trùm và rương còn nguyên', () => {
    const log = new RewardLog();
    log.note([{ type: 'chestOpened', spawnId: 'c1', x: 0, y: 0, treasure: false }], 6);
    for (let k = 0; k < 300; k++) log.note([kill(k)], 6);
    const out = log.dump();
    expect(out[0]!.e['type']).toBe('chestOpened');
    expect(out.length).toBeLessThanOrEqual(80);
    expect(out.at(-1)!.e['uid']).toBe(299);
    expect(wireBytes(JSON.stringify({ t: 'm', d: { k: 'end', why: 'win', rw: out }, to: 'all' }))).toBeLessThanOrEqual(MAX_SNAP_BYTES);
  });

  it('bé vào sau (ghế chưa có lúc thưởng) không nhận bù', () => {
    const log = new RewardLog();
    log.later([{ n: 2, e: kill(1) as unknown as Record<string, unknown> }], 2);
    expect(log.take()).toEqual([]);
    log.later([{ n: 3, e: kill(1) as unknown as Record<string, unknown> }], 2);
    expect(log.take()).toHaveLength(1);
  });
});
