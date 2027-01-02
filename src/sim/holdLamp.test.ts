// US-102 «Giữ Đèn» (thẻ Đ3, TECH-102-GIU-DEN 5.2): luật trong ván trên map hai phía, quái đuổi vòng quanh Đèn.
import { describe, expect, it } from 'vitest';
import { holdLevelId } from '@/domain/race';
import { LAMP_LAYOUT as L } from './holdLampMap';
import { holdNumbers, holdWave } from './holdMap';
import { at, away, content, REGIONS, run, seats, stats } from './holdTestKit';
import type { Enemy } from './enemy';
import { TILE, type Vec } from './grid';
import { holdOf, type HoldInstance } from './mechanisms/hold';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT, type HeroInput } from './types';
import { STEP_MS, World, type PartySeat } from './world';

const lamp = holdNumbers(content, 'lamp');
const LAMP_MID: Vec = { x: 15 * TILE, y: 10 * TILE };
const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

function mk(n: number, o: { region?: string; level?: number; seed?: string; seats?: PartySeat[] } = {}): World {
  const level = resolveLevel(content, holdLevelId(o.region ?? 'forest', 'thu', 'lamp'), o.level ?? 5).level;
  return new World(level, content, { seed: o.seed ?? 's', party: o.seats ?? seats(n) });
}
const alive = (w: World) => w.enemies.filter((e) => e.alive);
const killAll = (w: World) => {
  for (const e of alive(w)) w.hitEnemy(e, 1e9, e.pos, 0, 0);
};
const tough = (w: World) => w.heroes.forEach((h) => (h.iframesUntil = 1e12));
const down = (w: World, seat = 0) => {
  const h = w.heroes[seat]!;
  h.iframesUntil = 0;
  h.hp = 0;
  (w as unknown as { downHero(x: typeof h, now: number): void }).downHero(h, w.time);
};
const step = (w: World, n = 1) => run(w, n * STEP_MS);

/** Con quái không đi đâu mà được phép: đang ra đòn, bị khống chế, đứng ở Đèn hoặc chờ chỗ, hay đang giao chiến thật. */
function busy(w: World, h: HoldInstance, e: Enemy): boolean {
  if (e.state === 'telegraph' || e.state === 'attack' || e.state === 'recover' || e.state === 'hurt' || e.state === 'transform') return true;
  if (e.hidden || w.time < e.freezeUntil || w.time < e.knock.until) return true;
  const mode = h.modeOf(e.uid);
  if (mode === 'slot' || mode === 'wait') return true;
  if (mode !== 'fight') return false;
  // Giao chiến = có bé đứng trong tầm ra đòn và không bị Đèn hay tường che.
  const reach = e.def.attack.triggerTiles * TILE + e.radius;
  return w.heroes.some((k) => w.isUp(k) && dist(e.pos, k.pos) <= reach && w.grid.lineOfSight(e.pos.x, e.pos.y, k.pos.x, k.pos.y));
}

/** Đo đứng yên: mỗi con giữ một điểm neo; đi quá 8 px hoặc đang bận thì tính lại. Trả các con đứng quá 5 giây. */
function watcher(w: World, h: HoldInstance) {
  const seen = new Map<number, { at: Vec; still: number }>();
  const stuck = new Map<number, string>();
  return {
    stuck,
    tick() {
      for (const e of alive(w)) {
        const m = seen.get(e.uid);
        if (!m || dist(m.at, e.pos) > 8 || busy(w, h, e)) seen.set(e.uid, { at: { ...e.pos }, still: 0 });
        else if ((m.still += STEP_MS) > 5000)
          stuck.set(e.uid, `${e.def.id} ${h.modeOf(e.uid)} ${e.state} ô ${(e.pos.x / TILE).toFixed(1)},${(e.pos.y / TILE).toFixed(1)}`);
      }
    },
  };
}

/** Các chỗ bé hay đứng quanh Đèn: đi vòng theo thứ tự này là vòng quanh Đèn; đứng ở một chỗ là nấp sau Đèn so với phía đối diện. */
const ORBIT: Vec[] = [at(12, 9), at(12, 7), at(14, 7), at(17, 7), at(17, 10), at(17, 12), at(15, 12), at(12, 12)];
/** Bốn chỗ xa: giữa hai đường và hai cửa. */
const FAR: Vec[] = [at(2, 2), at(27, 17), at(5, 10), at(24, 9)];

/** Bé giả theo hạt giống: đi vòng quanh Đèn hai chiều, đứng sát sau Đèn mà bắn, chạy ra xa; đổi việc sau vài giây. */
function kid(w: World, seat: number, rand: () => number) {
  let until = 0;
  let kind = 0;
  let spot = 0;
  let dir = 1;
  let shoot = false;
  return (): HeroInput => {
    const me = w.heroes[seat]!;
    if (w.time >= until) {
      until = w.time + 2000 + rand() * 7000;
      kind = Math.floor(rand() * 3);
      spot = Math.floor(rand() * ORBIT.length);
      dir = rand() < 0.5 ? -1 : 1;
      shoot = rand() < 0.6;
    }
    const goal = kind === 2 ? FAR[spot % FAR.length]! : ORBIT[spot]!;
    const d = dist(me.pos, goal);
    if (kind === 0 && d < 24) spot = (spot + dir + ORBIT.length) % ORBIT.length;
    const move = d > 10 ? { mx: (goal.x - me.pos.x) / d, my: (goal.y - me.pos.y) / d } : { mx: 0, my: 0 };
    return { ...NO_INPUT, ...move, attack: shoot && rand() < 0.1 };
  };
}
const prng = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const CLASSES = ['guardian', 'ranger', 'mage'];

describe('AC-102D-4-9 không quái nào đứng yên quá 5 giây', () => {
  for (const n of [1, 2, 3]) {
    it(`${n} bé, 30 hạt giống, mọi đợt và boss: bé đi vòng quanh Đèn, bắn từ sau Đèn, chạy xa; 0 con đứng, 0 lần cứu`, () => {
      const bad: string[] = [];
      let foes = 0;
      for (let seed = 0; seed < 30; seed++) {
        const region = REGIONS[seed % REGIONS.length]!;
        const w = mk(n, { region, seed: `k${seed}`, seats: Array.from({ length: n }, (_, i) => ({ stats: stats(CLASSES[(seed + i) % 3]!, 5) })) });
        const h = holdOf(w);
        const watch = watcher(w, h);
        const inputs = w.heroes.map((_, i) => kid(w, i, prng(seed * 31 + n * 7 + i + 1)));
        const born = new Map<number, number>();
        for (let t = 0; h.ph !== 'won'; t++) {
          expect(t, `${region} hạt ${seed}: ván không tới hồi kết (đợt ${h.wave}, ${h.ph})`).toBeLessThan(60 * 900);
          if (h.ph === 'prep') h.go(w);
          tough(w);
          h.hp = 100;
          w.step(inputs.map((f) => f()));
          w.drainEvents();
          watch.tick();
          // Bé giả không đủ sức hạ hết: con sống quá 40 giây thì hạ để ván đi tiếp.
          for (const e of alive(w)) {
            if (!born.has(e.uid)) born.set(e.uid, w.time);
            else if (w.time - born.get(e.uid)! > 40_000) w.hitEnemy(e, 1e9, e.pos, 0, 0);
          }
        }
        foes += born.size;
        for (const s of watch.stuck.values()) bad.push(`${region} hạt ${seed}: ${s}`);
        if (h.rescued) bad.push(`${region} hạt ${seed}: ${h.rescued} lần cứu`);
      }
      console.info(`[K-240] Giữ Đèn ${n} bé: ${bad.length} lỗi / ${foes} con / 30 ván`);
      expect(bad).toEqual([]);
    });
  }

  it('bé nấp sau Đèn, ở mọi phía: quái bị đánh đi vòng tới và ra đòn, không đứng nhìn cột Đèn', () => {
    const bad: string[] = [];
    for (const region of REGIONS)
      for (const id of content.hold.enemyByRegion[region]!)
        for (let i = 0; i < ORBIT.length; i++) {
          const w = mk(1, { region });
          const h = holdOf(w);
          h.ph = 'wave';
          h.sent = 99;
          const me = w.heroes[0]!;
          me.pos = { ...ORBIT[i]! };
          const from = ORBIT[(i + ORBIT.length / 2) % ORBIT.length]!;
          const e = h.spawnFoe(w, id, Math.floor(from.x / TILE), Math.floor(from.y / TILE));
          e.hp = e.maxHp = 1e9;
          e.struckBy = 0;
          let hit = false;
          for (let t = 0; t < 600 && !hit; t++) {
            me.iframesUntil = 1e12;
            me.pos = { ...ORBIT[i]! };
            // Bé vẫn trúng nó đều (thú, độc, đạn vòng): nó không được bỏ cuộc, phải tự đi vòng qua Đèn.
            e.struckAt = w.time;
            w.step([NO_INPUT]);
            w.drainEvents();
            hit = e.state === 'telegraph' || e.state === 'attack';
          }
          if (!hit) bad.push(`${region} ${id} bé ở ${i}: ${h.modeOf(e.uid)} ${e.state} ô ${(e.pos.x / TILE).toFixed(1)},${(e.pos.y / TILE).toFixed(1)}`);
        }
    expect(bad).toEqual([]);
  });

  it('Đèn che đạn của bé: bắn từ bên kia Đèn không trúng con đang đứng đánh, Đèn không mất máu vì bé', () => {
    const w = mk(1, { seats: [{ stats: stats('ranger', 20) }] });
    const h = holdOf(w);
    h.ph = 'wave';
    h.sent = 99;
    away(w);
    const e = h.spawnFoe(w, content.hold.enemyByRegion['forest']![0], 13, 9);
    e.hp = e.maxHp = 1e9;
    e.rusher = true;
    run(w, 1000);
    expect(h.modeOf(e.uid)).toBe('slot');
    const before = h.hp;
    const me = w.heroes[0]!;
    // Bé đứng bên phải Đèn, quay sang trái (về phía con quái) và bắn liên tục.
    me.pos = at(17, 9);
    run(w, STEP_MS, () => ({ ...NO_INPUT, mx: -1 }));
    run(w, 1500, (i) => ({ ...NO_INPUT, attack: i === 0 }));
    expect(e.hp).toBe(e.maxHp);
    // Chỉ con quái làm Đèn mất máu, đúng nhịp của nó (quái phá Đèn: đòn gấp đôi).
    const [points, every] = lamp.gate.damage.normal;
    const ticks = (before - h.hp) / (points * lamp.rusherDamageMul);
    expect(Number.isInteger(ticks) && ticks <= Math.ceil(1600 / every)).toBe(true);
  });
});

describe('AC-102D-3 Đèn có máu', () => {
  it('3-2: 3 con từ cửa A và 4 con từ cửa B, có cả bắn xa: tối đa 6 con trừ máu mỗi nhịp, Đèn tối dần', () => {
    const w = mk(1);
    const h = holdOf(w);
    h.ph = 'wave';
    h.sent = 99;
    away(w);
    const [melee, ranged] = content.hold.enemyByRegion['forest']!;
    const ids = [melee, melee, ranged, melee, melee, ranged, melee];
    ids.forEach((id, i) => {
      const door = L.doors[i < 3 ? 0 : 1]![i % 3]!;
      const e = h.spawnFoe(w, id, door.tx, door.ty);
      e.hp = e.maxHp = 1e9;
    });
    const strikers = new Set<number>();
    for (let t = 0; t < 60 * 60; t++) {
      h.hp = 100;
      w.step([NO_INPUT]);
      const hits = w.drainEvents().flatMap((ev) => (ev.type === 'enemyAttack' ? [ev.uid] : []));
      hits.forEach((uid) => strikers.add(uid));
      expect(alive(w).filter((e) => h.modeOf(e.uid) === 'slot').length).toBeLessThanOrEqual(6);
    }
    expect(strikers.size).toBe(6);
  });

  it('3-4, 4-5: hết đợt Đèn giữ nguyên máu; nhóm kế ra sau khi sân sạch, đợt kế chỉ sau khi hạ hết', () => {
    const w = mk(1);
    const h = holdOf(w);
    h.go(w);
    tough(w);
    step(w);
    h.hp = 70;
    const first = alive(w).length;
    expect(first).toBeLessThan(holdWave(content, 'forest', 1, 0, 'lamp').flat().length);
    killAll(w);
    run(w, lamp.groupClearDelayMs - 100);
    expect(alive(w).length).toBe(0);
    run(w, 200);
    expect(alive(w).length).toBeGreaterThan(0);
    for (let i = 0; h.ph === 'wave'; i++) {
      killAll(w);
      run(w, 500);
      expect(i).toBeLessThan(100);
    }
    away(w);
    run(w, 5000);
    expect([h.ph, h.wave, h.hp, alive(w).length]).toEqual(['prep', 1, 70, 0]);
  });

  it('3-5: bé mọi nghề đánh và ra chiêu sát Đèn 20 giây, không có quái: Đèn đầy', () => {
    for (const cls of content.classes.keys()) {
      const w = mk(1, { seats: [{ stats: stats(cls, 40) }] });
      const h = holdOf(w);
      h.ph = 'wave';
      h.sent = 99;
      h.spawnFoe(w, content.hold.enemyByRegion['forest']![0], 1, 1).hp = 1e9;
      const me = w.heroes[0]!;
      for (let t = 0; t < 1200; t++) {
        me.pos = at(13, 9);
        me.iframesUntil = 1e12;
        w.step([{ ...NO_INPUT, mx: t % 60 ? 0 : 1, attack: t % 20 === 0, skill: t % 90 === 0 ? 'K' : t % 90 === 30 ? 'L' : t % 90 === 60 ? 'SPACE' : null }]);
        w.drainEvents();
        for (const e of alive(w)) (e.pos = at(1, 1)), (e.struckAt = -Infinity);
      }
      expect(h.hp, cls).toBe(100);
    }
  });
});

describe('AC-102D-2 sức quái', () => {
  it('2-5: máu quái theo cấp bé; đòn là phần nghìn máu nên cấp nào cũng như nhau; 2-6: giáp không đổi đòn', () => {
    const foe = (level: number) => {
      const w = mk(1, { level, seats: seats(1, 'guardian', level) });
      return holdOf(w).spawnFoe(w, content.hold.enemyByRegion['forest']![0], 1, 2);
    };
    const [low, high] = [foe(5), foe(40)];
    expect(high.maxHp).toBeGreaterThan(low.maxHp * 2);
    expect([low.atk, high.atk]).toEqual([lamp.hitPermille.normal, lamp.hitPermille.normal]);
    const lost = (def: number) => {
      const w = mk(1, { seats: [{ stats: { ...stats('guardian', 40), def } }] });
      const me = w.heroes[0]!;
      me.iframesUntil = 0;
      const hp = me.hp;
      w.damageHero(lamp.hitPermille.normal, me.pos, 0, me);
      return hp - me.hp;
    };
    expect(lost(0)).toBeGreaterThan(0);
    expect(lost(5000)).toBe(lost(0));
  });
});

describe('AC-102D-4 đường tới Đèn', () => {
  it('4-2: đi ngang vòng sáng không tính; bước vào rồi đứng đủ 1 giây mới bắt đầu', () => {
    const w = mk(1);
    const h = holdOf(w);
    const me = w.heroes[0]!;
    run(w, 5000);
    expect(h.ph).toBe('prep');
    for (let tx = 10; tx <= 18; tx++) ((me.pos = at(tx, 8)), run(w, 200));
    expect(h.ph).toBe('prep');
    me.pos = at(11, 8);
    step(w);
    me.pos = at(12, 8);
    run(w, lamp.readyHoldMs - 100);
    expect(h.ph).toBe('prep');
    run(w, 200);
    expect(h.ph).toBe('wave');
  });

  it('4-2: ngã trong vòng rồi dậy đứng yên chưa được tính', () => {
    const w = mk(1);
    const h = holdOf(w);
    step(w);
    w.heroes[0]!.pos = at(12, 9);
    down(w);
    run(w, lamp.readyHoldMs + 8000 + 2000);
    expect(w.heroes[0]!.state).not.toBe('down');
    expect(h.ph).toBe('prep');
  });

  it('4-4: bé gần hoặc đánh thì quái rẽ sang, bé đi khỏi thì đi tiếp tới Đèn; quái phá Đèn không rẽ', () => {
    for (const rusher of [false, true]) {
      const w = mk(1);
      const h = holdOf(w);
      h.ph = 'wave';
      h.sent = 99;
      away(w);
      const e = h.spawnFoe(w, content.hold.enemyByRegion['forest']![0], 2, 2);
      e.hp = e.maxHp = 1e9;
      e.rusher = rusher;
      const me = w.heroes[0]!;
      for (let t = 0; t < 120; t++) ((me.pos = { x: e.pos.x + TILE, y: e.pos.y }), (me.iframesUntil = 1e12), step(w));
      expect(h.modeOf(e.uid)).toBe(rusher ? 'road' : 'fight');
      away(w);
      run(w, 30_000);
      expect(h.modeOf(e.uid)).toBe('slot');
    }
  });
});

describe('AC-102D-5 thắng, thua, ngã', () => {
  it('5-3: boss ngã và Đèn về 0 cùng một nhịp thì thắng', () => {
    const w = mk(1);
    const h = holdOf(w);
    h.wave = lamp.waves['1']!.length;
    h.go(w);
    tough(w);
    step(w);
    expect(h.ph).toBe('boss');
    killAll(w);
    h.hp = 0;
    step(w);
    expect(h.ph).toBe('won');
  });

  it('5-6: một bé ngã: dậy ngay ngoài vòng sáng sau 8 giây với 50 % máu, đợt và Đèn giữ nguyên', () => {
    const w = mk(1);
    const h = holdOf(w);
    h.go(w);
    away(w);
    step(w);
    h.hp = 100;
    w.heroes[0]!.pos = at(5, 2);
    down(w);
    run(w, 8000 - 2 * STEP_MS);
    expect(w.hero.state).toBe('down');
    step(w, 3);
    expect([w.hero.state === 'down', w.hero.hp, w.hero.pos]).toEqual([false, Math.round(w.hero.maxHp * 0.5), at(L.safe.tx, L.safe.ty)]);
    expect([h.ph, h.wave, h.round]).toEqual(['wave', 0, 1]);
  });

  it('5-7: bạn đỡ 1,5 giây thì dậy tại chỗ, đỡ dở rồi bỏ thì không', () => {
    const w = mk(2);
    step(w);
    for (const k of w.heroes) k.pos = at(12, 9);
    down(w, 0);
    const help = (i: number) => (i === 1 ? { ...NO_INPUT, revive: true } : NO_INPUT);
    run(w, 700, help);
    run(w, 100);
    run(w, 1500 - 2 * STEP_MS, help);
    expect(w.heroes[0]!.state).toBe('down');
    run(w, 3 * STEP_MS, help);
    expect([w.heroes[0]!.state === 'down', w.heroes[0]!.pos]).toEqual([false, at(12, 9)]);
  });

  for (const n of [1, 2, 3])
    it(`5-6, 5-8: ${n} bé cùng ngã lúc đông nhất của đợt 3: Đèn còn máu khi dậy ở 20 / 20 hạt giống, ván không đặt lại`, () => {
      const left: number[] = [];
      for (let s = 0; s < 20; s++) {
        const w = mk(n, { seed: `w${s}` });
        const h = holdOf(w);
        h.wave = 2;
        h.go(w);
        away(w);
        for (let i = 0; h.sent < lamp.groupsPerWave[2]! || h.slots.includes(0); i++) {
          h.hp = 100;
          run(w, 500);
          expect(i).toBeLessThan(200);
        }
        run(w, 3000 + s * 370);
        h.hp = 100;
        for (let i = 0; i < n; i++) down(w, i);
        run(w, 8000 + 2 * STEP_MS);
        expect(w.heroes.every((k) => k.state !== 'down')).toBe(true);
        run(w, 4000);
        expect([h.ph, h.wave, h.round]).toEqual(['wave', 2, 1]);
        left.push(h.hp);
      }
      console.info(`[K-240] ${n} bé, Đèn còn sau một lần ngã (20 hạt giống): ít nhất ${Math.min(...left)}, nhiều nhất ${Math.max(...left)}`);
      expect(Math.min(...left)).toBeGreaterThan(0);
    });
});

describe('AC-102D-7-10 rời hẳn, vào giữa', () => {
  it('3 → 1 bé: quái đang sống giữ nguyên, đợt sau theo số bé còn lại; vào giữa thì đứng ngoài vòng, Đèn giữ máu', () => {
    const w = mk(3);
    const h = holdOf(w);
    h.go(w);
    tough(w);
    step(w);
    expect(h.size).toBe(3);
    const uids = alive(w).map((e) => e.uid);
    w.retireSeat(2);
    w.retireSeat(1);
    step(w);
    expect(alive(w).map((e) => e.uid)).toEqual(uids);
    for (let i = 0; h.ph === 'wave'; i++) {
      killAll(w);
      run(w, 500);
      expect(i).toBeLessThan(100);
    }
    h.go(w);
    expect(h.size).toBe(1);
    h.hp = 64;
    w.replaceSeat(2, { stats: stats() });
    const kidNew = w.heroes[2]!;
    expect(kidNew.iframesUntil).toBeGreaterThan(w.time);
    const ringDist = Math.min(...L.zones['ring']!.map((c) => dist(kidNew.pos, at(c.tx, c.ty))));
    expect(ringDist).toBeGreaterThan(0);
    expect(dist(kidNew.pos, LAMP_MID)).toBeLessThan(6 * TILE);
    expect(h.hp).toBe(64);
  });
});
