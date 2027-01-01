// K-260101-99 (Ben K-260101-120): đổi chủ / thay chỗ sau khi có bé rời. L-1 đòn quái, L-2 dấu an toàn, L-3 nhật ký ván.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import { emptyFrame, mergeSnap, NetMirror, promoteMirror, type NetFrame } from './netSnapshot';
import { NO_INPUT } from './types';
import { World, type PartySeat, type WorldOptions } from './world';
import { WorldLogger } from './worldLogger';

const content = getContent();
const SEAT: PartySeat = { stats: baseStats(content.classes.get('guardian')!, content.progression, 40) };
const mk = (n: number, o: Partial<WorldOptions> = {}) => new World(bossArena('forest', 20)!.level, content, { seed: 'h', party: Array<PartySeat>(n).fill(SEAT), partyCap: 6, creepLive: true, partyEase: true, ...o });
const foe = [...content.enemies.values()].find((d) => d.regionId === 'forest')!.id;
const pair = (n: number) => {
  const w = mk(n);
  w.netSnapshot();
  const m = new NetMirror(mk(n));
  let f: NetFrame = emptyFrame();
  const sync = (full = false) => {
    f = mergeSnap(f, JSON.parse(JSON.stringify(full ? w.netFull() : w.netSnapshot())) as Record<string, unknown>);
    m.apply(f, null, 0, f.t);
    return f;
  };
  return { w, m, sync };
};

describe('L-1: đổi chủ giữ đúng đòn và nhịp của quái đang sống', () => {
  it.each(['thay chỗ rồi đổi chủ', 'chủ 🏠 rời', 'chủ mất mạng'])('%s', (ca) => {
    const { w, m, sync } = pair(3);
    w.retireSeat(2);
    const e = w.spawnEnemy(foe, 3, 3);
    const want = [e.maxHp, e.atk, e.cdScale];
    sync();
    if (ca.startsWith('thay')) w.replaceSeat(2, SEAT);
    const f = sync(true);
    const next = promoteMirror(m, f, [SEAT, SEAT, SEAT], 'r', null);
    if (!ca.startsWith('thay')) next.retireSeat(2);
    if (ca.includes('🏠')) next.retireSeat(0);
    next.rebuildCreep(f.eh);
    const got = next.enemies.find((x) => x.uid === e.uid)!;
    expect([got.maxHp, got.atk, got.cdScale]).toEqual(want);
    expect(next.weakened).toBe(true);
  });

  it('chưa ai rời: ảnh không có trường mới', () => {
    const w = mk(3);
    w.spawnEnemy(foe, 3, 3);
    expect('ea' in w.netFull()).toBe(false);
  });
});

describe('L-2: dấu an toàn đã dùng theo đúng danh sách của chủ', () => {
  it.each([false, true])('chủ mới không còn dấu của bé cũ (còn dấu khác: %s)', (other) => {
    const { w, m, sync } = pair(3);
    w.usedSafes.add('s9#1');
    if (other) w.usedSafes.add('s9#2');
    sync(true);
    w.retireSeat(1);
    sync();
    w.replaceSeat(1, SEAT);
    const f = sync();
    const next = promoteMirror(m, f, [SEAT, SEAT, SEAT], 'r', null);
    expect([...next.usedSafes]).toEqual(other ? ['s9#2'] : []);
  });
});

describe('L-3: nhật ký ván không cộng số của bé cũ cho bé mới', () => {
  it('thay chỗ → dòng của ghế đó đếm lại từ đầu', () => {
    const w = mk(3);
    const log = new WorldLogger(w, { event: () => {} });
    const rows = (log as unknown as { seats: { seat: number; downs: number; lost: number }[] }).seats;
    rows[1]!.downs = 2;
    rows[0]!.downs = 1;
    w.retireSeat(1);
    w.replaceSeat(1, SEAT);
    log.afterStep(w.drainEvents(), NO_INPUT);
    expect([rows[0]!.downs, rows[1]!.downs, rows[1]!.lost]).toEqual([1, 0, 0]);
  });
});
