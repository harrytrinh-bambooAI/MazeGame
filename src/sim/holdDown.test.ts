// US-102 thẻ C6: nằm, tự dậy, cả đội ngã, vào giữa ván, rời hẳn.
import { describe, expect, it } from 'vitest';
import { HOLD_LAYOUT as L, holdWave } from './holdMap';
import { at, away, content, mk, run, seats, stats } from './holdTestKit';
import { holdOf } from './mechanisms/hold';
import { NO_INPUT } from './types';
import { STEP_MS, type World } from './world';

const SAFE = at(L.safe.tx, L.safe.ty);
const step = (w: World, n = 1) => run(w, n * STEP_MS);
const alive = (w: World) => w.enemies.filter((e) => e.alive);
const killAll = (w: World) => {
  for (const e of alive(w)) w.hitEnemy(e, 1e9, e.pos, 0, 0);
};
const down = (w: World, seat = 0) => {
  const h = w.heroes[seat]!;
  h.iframesUntil = 0;
  h.hp = 0;
  (w as unknown as { downHero(x: typeof h, now: number): void }).downHero(h, w.time);
};
const tough = (w: World) => w.heroes.forEach((h) => (h.iframesUntil = 1e12));
function clearWave(w: World) {
  const h = holdOf(w);
  for (let i = 0; h.ph === 'wave' || h.ph === 'boss'; i++) {
    killAll(w);
    h.hp = 100;
    run(w, 500);
    expect(i).toBeLessThan(200);
  }
}
const waveSize = (w: World, kids: number, wave: number) => holdWave(content, w.level.regionId, kids, wave).flat().length;
/** Hạ hết đợt đang chạy rồi bấm ▶; trả số con của đợt mới khi đã ra đủ. */
function nextWave(w: World) {
  clearWave(w);
  const before = new Set(w.enemies.map((e) => e.uid));
  holdOf(w).go(w);
  tough(w);
  // Đủ tới nhóm cuối của đợt; cổng giữ đầy để ván không thua trong lúc chờ.
  for (let t = 0; t < 62; t++) (run(w, 1000), (holdOf(w).hp = 100));
  return w.enemies.filter((e) => !before.has(e.uid)).length;
}

describe('AC-102-5-7 một bé bị hạ', () => {
  it('nằm 8 giây, dậy cạnh cổng đúng 50 % máu (trạm an toàn không hồi đầy), đợt / quái / cổng giữ nguyên', () => {
    const w = mk(1);
    const h = holdOf(w);
    h.go(w);
    away(w);
    step(w);
    const foes = w.enemies.length;
    down(w);
    run(w, 8000 - 2 * STEP_MS);
    expect(w.hero.state).toBe('down');
    step(w, 3);
    expect([w.hero.state === 'down', w.hero.hp, w.hero.pos]).toEqual([false, Math.round(w.hero.maxHp * 0.5), SAFE]);
    run(w, 1000);
    expect(w.hero.hp).toBe(Math.round(w.hero.maxHp * 0.5));
    expect([h.ph, h.wave, h.round]).toEqual(['wave', 0, 1]);
    expect(w.enemies.length).toBeGreaterThanOrEqual(foes);
  });

  it('bé bước qua chỗ đứng dậy khi đang thiếu máu cũng không được hồi đầy', () => {
    const w = mk(1);
    step(w);
    w.hero.hp = 10;
    w.hero.pos = at(L.safe.tx - 2, L.safe.ty);
    step(w);
    w.hero.pos = { ...SAFE };
    step(w, 2);
    expect(w.hero.hp).toBeLessThan(w.hero.maxHp / 2);
  });
});

describe('AC-102-5-7, 5-9 ngã một lần lúc tệ nhất', () => {
  /** Đợt 3 đã ra đủ và đứng đánh cổng đầy chỗ; cả đội ngã cùng lúc, không ai giữ: cổng lúc bé dậy rồi đi lại thêm 4 giây. */
  function worst(n: number, seed: string, extraMs: number) {
    const w = mk(n, { seed });
    const h = holdOf(w);
    h.wave = 2;
    h.go(w);
    away(w);
    for (let i = 0; h.sent < content.hold.groupsPerWave[2]! || h.slots.includes(0); i++) {
      h.hp = 100;
      run(w, 500, undefined);
      expect(i).toBeLessThan(200);
    }
    run(w, 3000 + extraMs);
    h.hp = 100;
    for (let i = 0; i < n; i++) down(w, i);
    run(w, 8000 + 2 * STEP_MS);
    expect(w.heroes.every((x) => x.state !== 'down')).toBe(true);
    run(w, 4000);
    return { h, w };
  }

  for (const n of [1, 2, 3]) {
    it(`${n} bé: cổng > 0 ở 20 / 20 hạt giống`, () => {
      const left: number[] = [];
      for (let s = 0; s < 20; s++) {
        const { h } = worst(n, `w${s}`, s * 370);
        expect(h.ph).toBe('wave');
        left.push(h.hp);
      }
      console.info(`[K-208] ${n} bé, cổng còn sau một lần ngã (20 hạt giống): ít nhất ${Math.min(...left)}, nhiều nhất ${Math.max(...left)}`);
      expect(Math.min(...left)).toBeGreaterThan(0);
    });
  }

  it('cả đội ngã: không đặt lại màn, quái vẫn đi tới cổng, bé lần lượt tự dậy; thua chỉ khi cổng về 0', () => {
    const w = mk(3);
    const h = holdOf(w);
    h.go(w);
    away(w);
    step(w);
    const uids = w.enemies.map((e) => e.uid);
    const x = w.enemies[0]!.pos.x;
    down(w, 0);
    run(w, 1000);
    down(w, 1);
    down(w, 2);
    run(w, 7000 + 2 * STEP_MS);
    expect(w.heroes.map((k) => k.state === 'down')).toEqual([false, true, true]);
    run(w, 1000);
    expect(w.heroes.map((k) => k.state === 'down')).toEqual([false, false, false]);
    expect(w.enemies.slice(0, uids.length).map((e) => e.uid)).toEqual(uids);
    expect(w.enemies[0]!.pos.x).toBeGreaterThan(x);
    expect([h.ph, h.wave, h.round]).toEqual(['wave', 0, 1]);
    for (let i = 0; i < 3; i++) down(w, i);
    h.hp = 0;
    step(w, 2);
    expect(h.ph).toBe('lost');
  });
});

describe('AC-102-5-8 bạn đỡ', () => {
  it('đứng cạnh đỡ 1,5 giây: dậy tại chỗ, 50 % máu', () => {
    const w = mk(2);
    step(w);
    w.heroes[0]!.pos = at(15, 11);
    w.heroes[1]!.pos = at(15, 11);
    down(w, 0);
    const help = (i: number) => (i === 1 ? { ...NO_INPUT, revive: true } : NO_INPUT);
    run(w, 1500 - STEP_MS, help);
    expect(w.heroes[0]!.state).toBe('down');
    run(w, 2 * STEP_MS, help);
    expect([w.heroes[0]!.state === 'down', w.heroes[0]!.hp, w.heroes[0]!.pos]).toEqual([false, Math.round(w.heroes[0]!.maxHp * 0.5), at(15, 11)]);
  });
});

describe('AC-102-7-7 vào giữa ván', () => {
  it('đứng cạnh cổng, bất tử ngắn; cổng, đợt, quái đang sống giữ nguyên; đợt sau theo cỡ đội mới; trần 3', () => {
    const w = mk(1);
    const h = holdOf(w);
    h.go(w);
    away(w);
    step(w);
    h.hp = 64;
    const maxHp = w.enemies.map((e) => e.maxHp);
    w.addSeat({ stats: stats('guardian', 5) });
    const kid = w.heroes[1]!;
    expect(Math.hypot(kid.pos.x - SAFE.x, kid.pos.y - SAFE.y)).toBeLessThanOrEqual(96);
    expect(kid.iframesUntil).toBeGreaterThan(w.time);
    expect([h.hp, h.wave, h.ph, h.size, w.enemies.map((e) => e.maxHp)]).toEqual([64, 0, 'wave', 1, maxHp]);
    tough(w);
    run(w, 35000);
    expect(w.enemies.length).toBe(waveSize(w, 1, 0));
    expect(nextWave(w)).toBe(waveSize(w, 2, 1));
    w.addSeat({ stats: stats() });
    expect(() => w.addSeat({ stats: stats() })).toThrow();
  });

  it('bé mạnh hơn nhiều vào giữa đợt: máu quái của nhóm chưa ra trong đợt này không đổi, đợt sau mới tính lại', () => {
    const w = mk(1);
    const h = holdOf(w);
    h.go(w);
    tough(w);
    step(w);
    const first = w.enemies[0]!.maxHp;
    w.addSeat({ stats: stats('guardian', 50) });
    tough(w);
    run(w, 20000);
    expect(w.enemies.length).toBeGreaterThan(2);
    expect(w.enemies.map((e) => e.maxHp)).toEqual(w.enemies.map(() => first));
    const n = w.enemies.length;
    nextWave(w);
    expect(w.enemies.at(-1)!.maxHp).toBeGreaterThan(first);
    expect(n).toBeLessThanOrEqual(waveSize(w, 1, 0));
  });
});

describe('AC-102-7-10 rời hẳn', () => {
  it('đội 3 → 2 → 1: quái đang sống giữ nguyên, đợt sau và boss tính theo số bé còn lại', () => {
    const w = mk(3);
    const h = holdOf(w);
    h.go(w);
    tough(w);
    step(w);
    const maxHp = w.enemies[0]!.maxHp;
    w.retireSeat(2);
    run(w, 35000);
    expect([w.enemies.length, w.enemies[0]!.maxHp, h.size]).toEqual([waveSize(w, 3, 0), maxHp, 3]);
    expect(nextWave(w)).toBe(waveSize(w, 2, 1));
    w.retireSeat(1);
    expect(h.size).toBe(2);
    expect(nextWave(w)).toBe(waveSize(w, 1, 2));
    expect(nextWave(w)).toBe(1); // boss nhỏ
    const solo = mk(1);
    holdOf(solo).wave = 3;
    holdOf(solo).go(solo);
    expect(w.enemies.at(-1)!.maxHp).toBe(solo.enemies[0]!.maxHp);
  }, 120000);

  it('mới vắng (chưa rời hẳn) vẫn tính; rời hẳn thì không ô vai nào đòi bé đó, 🔁 dựng theo số bé còn lại', () => {
    const w = mk(3);
    const h = holdOf(w);
    step(w);
    w.removeSeat(2);
    step(w);
    expect(h.size).toBe(3);
    w.retireSeat(2);
    step(w);
    expect(h.size).toBe(2);
    w.heroes[0]!.pos = at(L.zones.shield[0]!.tx, L.zones.shield[0]!.ty);
    w.heroes[1]!.pos = at(L.zones.sword[0]!.tx, L.zones.sword[0]!.ty);
    run(w, content.hold.readyHoldMs + 100);
    expect(h.ph).toBe('wave');
    w.retireSeat(1);
    h.hp = 0;
    step(w, 2);
    expect(h.retry(w)).toBe(true);
    step(w);
    expect(h.size).toBe(1);
  });

  it('đội cùng cấp: bé mới vào đúng ghế bé đã rời (`replaceSeat`), đợt sau đủ lại', () => {
    const w = mk(2, { seats: seats(2) });
    const h = holdOf(w);
    step(w);
    w.retireSeat(1);
    step(w);
    expect(h.size).toBe(1);
    w.replaceSeat(1, seats(1)[0]!);
    step(w);
    expect([h.size, h.counted[1]]).toEqual([2, false]);
  });
});
