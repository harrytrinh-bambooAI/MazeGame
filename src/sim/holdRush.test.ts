// US-102 K-220: quái phá cổng (AC-102-4-18) và nhóm kế ra sớm khi sân sạch (AC-102-4-16).
import { describe, expect, it } from 'vitest';
import { TILE } from './grid';
import { holdRushGroups, holdWave } from './holdMap';
import { at, away, content, mk, run } from './holdTestKit';
import { holdOf } from './mechanisms/hold';
import { emptyFrame, mergeSnap, NetMirror } from './netSnapshot';
import { STEP_MS, type World } from './world';
import type { Enemy } from './enemy';

const [MELEE] = content.hold.enemyByRegion['forest']!;
const alive = (w: World) => w.enemies.filter((e) => e.alive);
const killAll = (w: World) => {
  for (const e of alive(w)) w.hitEnemy(e, 1e9, e.pos, 0, 0);
};
const tough = (w: World) => w.heroes.forEach((h) => (h.iframesUntil = 1e12));

/** Chạy hết đợt `wave` (giữ mọi quái sống, cổng đầy) rồi trả quái theo thứ tự ra. */
function spawned(n: number, wave: number): Enemy[] {
  const w = mk(n);
  away(w);
  const h = holdOf(w);
  h.wave = wave;
  h.go(w);
  for (let i = 0; h.sent < content.hold.groupsPerWave[wave]!; i++) {
    h.hp = 100;
    run(w, 1000);
    expect(i).toBeLessThan(100);
  }
  return [...w.enemies];
}

describe('AC-102-4-18 quái phá cổng', () => {
  it('đúng số con mỗi đợt ở 1, 2, 3 bé, đều là cận chiến thường, không thêm quái', () => {
    const want = [1, 2, 3].map((n) => content.hold.rushers[String(n)]!);
    for (const n of [1, 2, 3])
      for (const wave of [0, 1, 2]) {
        const es = spawned(n, wave);
        expect(es.map((e) => e.def.id), `${n} bé đợt ${wave + 1}`).toEqual(holdWave(content, 'forest', n, wave).flat());
        const rush = es.filter((e) => e.rusher);
        expect(rush.length, `${n} bé đợt ${wave + 1}`).toBe(want[n - 1]![wave]);
        expect(rush.every((e) => e.def.id === MELEE && !e.elite)).toBe(true);
      }
  });

  it('chia từ nhóm cuối ngược lên, mỗi vòng mỗi nhóm một con; trong nhóm là con cận chiến cuối', () => {
    // Bảng cố định (số khởi điểm BALANCE 2.9) để bài không đổi theo các vòng chỉnh số.
    const fixed = {
      ...content,
      hold: {
        ...content.hold,
        waves: { '1': [[4, 0, 0], [5, 1, 0], [4, 2, 2]], '3': [[8, 0, 0], [9, 3, 0], [8, 4, 4]] } as typeof content.hold.waves,
        rushers: { '1': [1, 2, 2], '3': [3, 4, 5] },
      },
    };
    const groups = (n: number, wave: number) => holdRushGroups(fixed, 'forest', n, wave);
    expect(groups(1, 0)).toEqual([0, 0, 1]);
    expect(groups(3, 0)).toEqual([1, 1, 1]);
    // Cận chiến chỉ ở hai nhóm đầu: các nhóm sau bị bỏ qua.
    expect(groups(1, 2)).toEqual([1, 1, 0, 0, 0]);
    // Nhiều hơn số nhóm: vòng hai lại từ nhóm cuối.
    expect(groups(3, 2)).toEqual([2, 2, 1, 0, 0]);
    // Trong nhóm là các con cận chiến cuối.
    const es = spawned(1, 2);
    let at = 0;
    holdWave(content, 'forest', 1, 2).forEach((g, i) => {
      const mine = es.slice(at, (at += g.length));
      const melee = mine.filter((e) => e.def.id === MELEE);
      const k = holdRushGroups(content, 'forest', 1, 2)[i]!;
      expect(mine.filter((e) => e.rusher)).toEqual(melee.slice(melee.length - k));
    });
  });

  it('boss nhỏ không phải quái phá cổng', () => {
    const w = mk(3);
    const h = holdOf(w);
    h.wave = 3;
    h.go(w);
    expect([alive(w).length, alive(w)[0]!.rusher]).toEqual([1, false]);
  });

  it('đứng sát, chặn đường, đánh: vẫn đi tới cổng và đánh cổng, bé đủ máu; con thường thì rẽ', () => {
    const w = mk(1);
    away(w);
    const h = holdOf(w);
    const e = h.spawnFoe(w, MELEE!, 12, 8);
    e.rusher = true;
    const plain = h.spawnFoe(w, MELEE!, 12, 7);
    e.hp = e.maxHp = 1e6;
    const hero = w.heroes[0]!;
    hero.pos = { x: e.pos.x + 70, y: e.pos.y };
    w.hitEnemy(e, 1, hero.pos, 0, 0);
    w.hitEnemy(plain, 1, hero.pos, 0, 0);
    const hp = hero.hp;
    run(w, STEP_MS * 2);
    expect([h.modeOf(plain.uid), h.modeOf(e.uid)]).toEqual(['fight', 'road']);
    w.hitEnemy(plain, 1e9, plain.pos, 0, 0);
    // Bé đứng chắn ngay trước mặt nó.
    for (let i = 0; i < 100; i++) {
      hero.pos = { x: e.pos.x + e.radius + hero.radius, y: e.pos.y };
      run(w, STEP_MS);
      expect(h.modeOf(e.uid)).not.toBe('fight');
    }
    expect(hero.hp).toBe(hp);
    hero.pos = at(200, 200);
    run(w, 10000);
    expect(h.modeOf(e.uid)).toBe('slot');
    const gate = h.hp;
    run(w, 4100);
    // Đánh cổng theo `rusherDamageMul` (BALANCE 2.9).
    expect(gate - h.hp).toBe(2 * content.hold.rusherDamageMul);
    expect(hero.hp).toBe(hp);
  });

  it('vẫn bị choáng, đẩy lùi, hạ được', () => {
    const w = mk(1);
    away(w);
    const e = holdOf(w).spawnFoe(w, MELEE!, 3, 3);
    e.rusher = true;
    e.freezeUntil = w.time + 1000;
    const x = e.pos.x;
    run(w, 900);
    expect(e.pos.x).toBe(x);
    run(w, 200);
    const back = e.pos.x;
    w.hitEnemy(e, 1, { x: e.pos.x + 40, y: e.pos.y }, 300, 0);
    run(w, 100);
    expect(e.pos.x).toBeLessThan(back - TILE / 8);
    w.hitEnemy(e, 1e9, e.pos, 0, 0);
    expect(e.alive).toBe(false);
  });

  it('cờ đi trong ảnh chụp tới máy khách, cả máy xin ảnh đầy đủ giữa chừng', () => {
    const w = mk(3);
    const h = holdOf(w);
    tough(w);
    const guest = mk(3);
    const mirror = new NetMirror(guest);
    let frame = emptyFrame();
    const send = (snap: object) => {
      frame = mergeSnap(frame, JSON.parse(JSON.stringify(snap)));
      mirror.apply(frame, null, 0, frame.t);
    };
    const flags = (x: World) => alive(x).map((e) => [e.uid, e.rusher]);
    send(w.netFull());
    h.go(w);
    send(w.netSnapshot());
    for (let i = 0; i < 5; i++) (run(w, 200), send(w.netSnapshot()));
    expect(flags(w).filter((f) => f[1]).length).toBeGreaterThan(0);
    expect(flags(guest)).toEqual(flags(w));
    const late = mk(3);
    new NetMirror(late).apply(mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(w.netFull()))), null, 0, w.time);
    expect(flags(late)).toEqual(flags(w));
  });
});

describe('AC-102-4-16 nhóm kế ra sớm khi sân sạch', () => {
  const start = (n = 1) => {
    const w = mk(n);
    tough(w);
    const h = holdOf(w);
    h.go(w);
    return { w, h, t0: w.time };
  };
  /** Chạy tới khi nhóm thứ `k` ra; trả số giây kể từ đầu đợt. */
  const until = (w: World, t0: number, k: number) => {
    for (let i = 0; holdOf(w).sent < k; i++) {
      run(w, STEP_MS);
      expect(i).toBeLessThan(5000);
    }
    return (w.time - t0) / 1000;
  };

  it('hạ sạch ở giây 6 thì nhóm kế ra ở giây 9', () => {
    const { w, t0 } = start();
    run(w, 6000);
    killAll(w);
    expect(until(w, t0, 2)).toBeCloseTo(9, 1);
  });

  it('còn 1 con sống thì ra ở giây 15; mốc 15 giây tính từ nhóm trước', () => {
    const { w, h, t0 } = start();
    run(w, 6000);
    alive(w).slice(1).forEach((e) => w.hitEnemy(e, 1e9, e.pos, 0, 0));
    expect(until(w, t0, 2)).toBeCloseTo(15, 1);
    killAll(w);
    // Nhóm 3 ra sớm ở 18 giây; còn sống thì đợt chưa xong.
    expect(until(w, t0, 3)).toBeCloseTo(18, 1);
    expect(h.ph).toBe('wave');
    killAll(w);
    run(w, STEP_MS * 2);
    expect([h.ph, h.wave]).toEqual(['prep', 1]);
  });

  it('nhóm ra sớm rồi thì mốc muộn nhất tính lại từ nó', () => {
    const { w, t0 } = start();
    run(w, 1000);
    killAll(w);
    expect(until(w, t0, 2)).toBeCloseTo(4, 1);
    expect(until(w, t0, 3)).toBeCloseTo(19, 1);
  });

  it('sân sạch thì đợt sau vẫn ra nhóm đầu ngay', () => {
    const { w, h } = start();
    while (h.ph === 'wave') (killAll(w), run(w, 500));
    h.go(w);
    expect([h.sent, alive(w).length > 0]).toEqual([1, true]);
  });
});
