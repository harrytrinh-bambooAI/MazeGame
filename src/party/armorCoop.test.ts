// K-251231-719 · S97-19 C6: Giáp Cỗ Máy khi chơi chung n = 2, 3, 6 (US-097G-9, TC-097G-9-1..9-5, 9-7; PD-677, PD-683, PD-686).
import { buildContent, RAW_CONTENT } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { parseAppMsg } from '@/net/protocol';
import type { BossBase } from '@/sim/boss/base';
import { damageShare } from '@/sim/boss/base';
import { emptyFrame, mergeSnap, NetMirror, promoteMirror } from '@/sim/netSnapshot';
import { resolveLevel } from '@/sim/resolveLevel';
import type { EnginesOptions } from '@/sim/engines/types';
import { MAX_PARTY } from '@/sim/party';
import { World } from '@/sim/world';
import { foldEngEvents } from './eng';
import { enginesForParty } from './summary';

const mk = (t4Live: boolean) => buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live } });
const on = mk(true);
const off = mk(false);
const CFG = on.combat.engineArmor;
const LOADOUT = { id: 'set_nhay', t: 4, s: 0 };
/** `enginesForParty` như host gọi: ghế 0 là máy này, các ghế còn lại có cờ `eng`. */
const hostOptions = (c: typeof on, n: number): EnginesOptions => {
  const sums = Array.from({ length: n }, () => ({ eng: LOADOUT }) as never);
  const members = Array.from({ length: n }, (_, seat) => ({ seat, f: ['eng'] }) as never);
  return enginesForParty(c, sums, sums.map((_, i) => i), { me: 0, members })!;
};

/** Ván boss rừng n bé (máu boss đã nhân `partyScale`), boss thức, bé đứng sau lưng. */
function bossWorld(n: number, engines?: EnginesOptions) {
  const level = resolveLevel(on, 'boss:forest', 10, undefined, n).level;
  const stats = referenceHeroStats(on, 'guardian', 10, undefined, undefined, true);
  const make = () => new World(level, on, { seed: 'c6', party: Array.from({ length: n }, () => ({ stats, petId: null })), ...(engines ? { engines } : {}) });
  const w = make();
  const b = w.boss!;
  b.set('idle', 0, 1e9);
  w.enemies.length = 0;
  w.tick = 600;
  expect(w.heroes.length).toBe(Math.min(n, MAX_PARTY)); // trận boss tối đa MAX_PARTY chỗ; `party6` chỉ ở làng chung
  return { w, b, make };
}
const capOf = (b: BossBase) => Math.floor(b.maxHp * CFG.capPctBoss * CFG.diff[b.difficulty]!);
/** Mọi ghế 0..n−1 đổ cỗ máy vào boss, `each` mỗi ghế (n = 6: kiểm luật trần theo MỤC TIÊU với 6 số ghế). */
const flood = (w: World, each: number, n = w.heroes.length) => {
  for (let seat = 0; seat < n; seat++) w.engines!.damage(w, w.boss!, each, seat, w.boss!.pos);
};

describe('9-4 · t4Live do host quyết', () => {
  it('host tắt: không có khoá `armor`, khách gửi t = 4 bị kẹp như T3; host bật: gắn armor', () => {
    const o = hostOptions(off, 3);
    expect('armor' in o).toBe(false);
    expect(o.lanes).toEqual(enginesForParty(off, Array.from({ length: 3 }, () => ({ eng: { ...LOADOUT, t: 3 } }) as never), [0, 1, 2], { me: 0, members: [1, 2].map((seat) => ({ seat, f: ['eng'] }) as never) })!.lanes);
    const t = hostOptions(on, 3);
    expect(t.armor).toBe(on.combat.engineArmor);
    expect(t.lanes).not.toEqual(o.lanes);
  });
});

describe.each([2, 3, 6])('chơi chung n = %i', (n) => {
  it('9-1 / 9-3 · một trần cho cả đội (theo maxHp đã nhân partyScale), không cap × số bé', () => {
    const { w, b } = bossWorld(n, hostOptions(on, n));
    const hp = b.hp;
    flood(w, capOf(b), n);
    flood(w, capOf(b), n);
    expect(hp - b.hp).toBe(capOf(b));
  });

  it('9-5 · vỡ giáp đúng 1 sự kiện (id, tick) trong tin snap; 9-7 · không bé nào mất máu', () => {
    const { w, b } = bossWorld(n, hostOptions(on, n));
    w.netTap = true;
    const hp = w.heroes.map((h) => h.hp);
    const need = CFG.breakMul * capOf(b);
    for (let i = 0; i < 4; i++) flood(w, need, n);
    const ev = foldEngEvents(w.takeNetEvents(), () => 'spread');
    expect(ev.filter((e) => e['type'] === 'armorBreak')).toEqual([{ type: 'armorBreak', uid: -1, tick: 600 }]);
    expect(parseAppMsg({ k: 'snap', n: 1, d: {}, ev })).not.toBeNull();
    expect(w.heroes.map((h) => h.hp)).toEqual(hp);
  });

  it('9-5 · thanh dư không vào ảnh mạng', () => {
    const { w, b } = bossWorld(n, hostOptions(on, n));
    flood(w, capOf(b), 2); // 2 cap: 1 trừ máu, 1 vào thanh (chưa tới ngưỡng vỡ)
    expect(w.engines!.armor!.barOf(-1)).toBeGreaterThan(0);
    const withBar = JSON.stringify(w.netFull());
    w.engines!.armor!.reset();
    expect(JSON.stringify(w.netFull())).toBe(withBar);
  });

  it('9-2 · bossDefeated.dmgShare: theo ghế, tổng 100, ghế có đòn ≥ 1; đòn không ghế không tính; t4Live tắt thì vắng', () => {
    const run = (engines: EnginesOptions) => {
      const { w, b } = bossWorld(n, engines);
      b.hp = 1000;
      b.applyDamage(w, 200, -1);
      for (let s = 1; s < w.heroes.length; s++) b.applyDamage(w, 1, s);
      b.applyDamage(w, 100_000, 0); // chỉ phần trừ thực được tính
      return w.drainEvents().find((e) => e.type === 'bossDefeated') as { dmgShare?: number[]; credit?: number[] };
    };
    const share = run(hostOptions(on, n)).dmgShare!;
    const seats = Math.min(n, MAX_PARTY);
    expect(share).toEqual([101 - seats, ...Array(seats - 1).fill(1)]);
    expect('dmgShare' in run(hostOptions(off, n))).toBe(false);
  });
});

describe('9-2 · luật chia (PD-686), ca TC-097G-9-2', () => {
  it.each([
    [[100, 100, 100], [34, 33, 33]],
    [[600, 399, 1], [60, 39, 1]],
    [[505, 485, 5, 5], [50, 48, 1, 1]],
    [[500, 498, 1, 1], [49, 49, 1, 1]],
    [[995, 1, 1, 1, 1, 1], [95, 1, 1, 1, 1, 1]],
    [[496, 496, 2, 2, 2, 2], [48, 48, 1, 1, 1, 1]],
    [[500, 494, 2, 2, 2], [48, 49, 1, 1, 1]],
    [[494, 494, 4, 4, 4], [49, 48, 1, 1, 1]],
    [[0, 7, 0], [0, 100, 0]],
  ])('%j → %j', (d, out) => {
    expect(damageShare(d)).toEqual(out);
  });
});

describe('đổi chủ phòng giữa lúc thanh đang tích', () => {
  it('máy từng làm chủ (World còn Giáp cũ) làm chủ lại: thanh về 0, đòn kế không vỡ dồn', () => {
    const { w, b, make } = bossWorld(2, hostOptions(on, 2));
    const need = CFG.breakMul * capOf(b);
    flood(w, (need + capOf(b) - 2) / 2); // trần 1 cap, thanh = need − 2 (làm tròn xuống ≤ 2)
    expect(w.engines!.armor!.barOf(-1)).toBeGreaterThanOrEqual(need - 3);
    const host = make(); // chủ phòng mới ở giữa: ảnh của họ
    const mirror = new NetMirror(w);
    const frame = mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(host.netFull())) as never);
    const promoted = promoteMirror(mirror, frame, [], 'c6:host:2', hostOptions(on, 2));
    expect(promoted.engines!.armor!.size()).toBe(0);
    promoted.boss!.set('idle', promoted.time, 1e9);
    promoted.drainEvents();
    flood(promoted, capOf(promoted.boss!));
    expect(promoted.drainEvents().some((e) => e.type === 'armorBreak')).toBe(false);
  });

  it('chủ mới không đủ điều kiện cỗ máy (máy cũ / cờ tắt): không tự bật Giáp', () => {
    const { w } = bossWorld(2);
    const promoted = promoteMirror(new NetMirror(w), mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(bossWorld(2).w.netFull())) as never), [], 'c6:host:1', null);
    expect(promoted.engines).toBeNull();
  });

  it('công đã đánh đi theo ảnh mạng (kể cả khi ghế 0 chưa đánh): dmgShare giữ qua đổi chủ', () => {
    const { w, b, make } = bossWorld(2, hostOptions(on, 2));
    const mirror = new NetMirror(make());
    b.hp = b.maxHp = 1e5; // trần 150: hai đòn dưới đây không bị kẹp
    w.engines!.damage(w, b, 30, 1, b.pos); // chỉ ghế 1 đánh trước khi đổi chủ
    const frame = mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(w.netFull())) as never);
    const promoted = promoteMirror(mirror, frame, [], 'c6:host:3', hostOptions(on, 2));
    const boss = promoted.boss!;
    boss.set('idle', promoted.time, 1e9);
    boss.maxHp = 1e5;
    boss.hp = 10;
    promoted.drainEvents();
    promoted.engines!.damage(promoted, boss, 50, 0, boss.pos);
    const dead = promoted.drainEvents().find((e) => e.type === 'bossDefeated') as { dmgShare?: number[] } | undefined;
    expect(dead?.dmgShare).toEqual([25, 75]);
  });
});
