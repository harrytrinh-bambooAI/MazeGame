// US-102 thẻ C3 (TECH-102 3.2): quái đi đường, rẽ sang bé rồi quay về, 6 chỗ đánh cổng, trừ máu cổng, chống kẹt.
import { describe, expect, it } from 'vitest';
import { TILE } from './grid';
import { HOLD_LAYOUT as L, holdWave } from './holdMap';
import { at, away, content, mk, REGIONS, run } from './holdTestKit';
import { holdOf, RANGED_STANDS } from './mechanisms/hold';
import type { Enemy } from './enemy';
import { STEP_MS, type World } from './world';

const ids = content.hold.enemyByRegion['forest']!;
const [MELEE, RANGED, SHIELD] = ids;
const add = (w: World, id: string, tx: number, ty: number, boss = false) => holdOf(w).spawnFoe(w, id, tx, ty, boss);
const tile = (e: Enemy) => `${Math.floor(e.pos.x / TILE)},${Math.floor(e.pos.y / TILE)}`;
const mode = (w: World, e: Enemy) => holdOf(w).modeOf(e.uid);
const hitters = (w: World, ms: number) => new Set(run(w, ms).flatMap((x) => (x.type === 'enemyAttack' ? [x.uid] : [])));
/** Bé đứng ở (x, y) px tuyệt đối. */
const put = (w: World, x: number, y: number, seat = 0) => (w.heroes[seat]!.pos = { x, y });
/** Giữ bé bất tử để đo khoảng cách mà không ngã. */
const tough = (w: World) => w.heroes.forEach((h) => (h.iframesUntil = 1e9));

function solo() {
  const w = mk(1);
  away(w);
  return w;
}

describe('màn Giữ Cổng', () => {
  it('mã màn hold: dựng ra module, cổng 100, trần 3 bé', () => {
    const w = solo();
    expect(holdOf(w).hp).toBe(100);
    expect(w.rules.maxSeats).toBe(3);
    expect(w.vision.isVisible(1, 2)).toBe(true);
  });
});

describe('AC-102-4-4 quái đi theo đường', () => {
  it('ba loại quái từ cửa tới cổng trong 20 giây (±3), không đi vào tường', () => {
    for (const id of ids) {
      const w = solo();
      const e = add(w, id, 1, 3);
      let ms = 0;
      while (!['slot'].includes(mode(w, e)) || holdOf(w).arrivedAt(e.uid) === undefined) {
        run(w, STEP_MS);
        expect(w.grid.isSolid(Math.floor(e.pos.x / TILE), Math.floor(e.pos.y / TILE)), tile(e)).toBe(false);
        expect((ms += STEP_MS), id).toBeLessThan(25000);
      }
      expect(ms / 1000, id).toBeGreaterThan(id === RANGED ? 15.5 : 17);
      expect(ms / 1000, id).toBeLessThan(23);
    }
  });
});

describe('AC-102-3-2, 3-7, 3-8 sáu chỗ đánh', () => {
  it('3-7: 4 đánh gần + 3 bắn xa → đúng 6 con giữ chỗ, không hai con một chỗ; bắn xa đứng lùi 2 ô', () => {
    const w = solo();
    const es = [15, 15, 15, 15].map((tx, i) => add(w, MELEE!, tx, 6 + i)).concat([14, 14, 14].map((tx, i) => add(w, RANGED!, tx, 7 + i)));
    run(w, 8000);
    const h = holdOf(w);
    expect(h.slots.filter(Boolean)).toHaveLength(6);
    expect(new Set(h.slots).size).toBe(6);
    h.slots.forEach((uid, i) => {
      const e = es.find((x) => x.uid === uid)!;
      const c = e.def.role === 'ranged' ? RANGED_STANDS[i]! : L.stands[i]!;
      expect(Math.hypot(e.pos.x - at(c.tx, c.ty).x, e.pos.y - at(c.tx, c.ty).y), `chỗ ${i + 1}`).toBeLessThan(TILE * 0.6);
    });
    expect(es.filter((e) => mode(w, e) === 'wait')).toHaveLength(1);
  });

  it('3-2, 3-8: 16 con không ai giữ → 6 đánh, 10 chờ, chờ không trừ máu; hạ 1 con đang đánh → 1 con chờ vào', () => {
    const w = solo();
    const es = Array.from({ length: 16 }, (_, i) => add(w, i % 4 === 3 ? RANGED! : MELEE!, 7 + (i % 6), 7 + (i % 3)));
    run(w, 15000);
    const h = holdOf(w);
    expect(es.filter((e) => mode(w, e) === 'slot')).toHaveLength(6);
    expect(es.filter((e) => mode(w, e) === 'wait')).toHaveLength(10);
    const hp = h.hp;
    const who = hitters(w, 4000);
    expect(who.size).toBe(6);
    expect(hp - h.hp).toBe(12);
    const dead = es.find((e) => e.uid === h.slots[0])!;
    const waiting = es.filter((e) => mode(w, e) === 'wait');
    w.hitEnemy(dead, 100000, w.hero.pos, 0, 0);
    run(w, STEP_MS * 2);
    expect(waiting.map((e) => e.uid)).toContain(h.slots[0]);
    run(w, 5000);
    expect(hitters(w, 2000).size).toBe(6);
  });
});

describe('AC-102-3-9 nhịp trừ máu cổng', () => {
  const arrive = (id: string, boss = false) => {
    const w = solo();
    const e = add(w, id, 17, 7, boss);
    run(w, STEP_MS);
    expect(holdOf(w).arrivedAt(e.uid)).toBeDefined();
    return { w, e, h: holdOf(w) };
  };
  it('1 con thường 10 giây trừ đúng 5; bắn xa như vậy; lần đầu sau 2000 ms', () => {
    const { w, h } = arrive(MELEE!);
    run(w, 1900);
    expect(h.hp).toBe(100);
    run(w, 8100);
    expect(h.hp).toBe(95);
    const r = solo();
    add(r, RANGED!, 15, 7);
    run(r, STEP_MS);
    run(r, 10000);
    expect(holdOf(r).hp).toBe(95);
  });

  it('giáp 2 điểm mỗi 2 giây; boss 9 giây trừ đúng 18, lần đầu sau 3000 ms', () => {
    const a = arrive(SHIELD!);
    run(a.w, 10000);
    expect(a.h.hp).toBe(90);
    const b = arrive(MELEE!, true);
    run(b.w, 2900);
    expect(b.h.hp).toBe(100);
    run(b.w, 6100);
    expect(b.h.hp).toBe(82);
  });

  it('choáng / trói thì đồng hồ đứng; rời chỗ đánh bé rồi về thì đếm lại từ đầu', () => {
    const { w, e, h } = arrive(MELEE!);
    run(w, 1500);
    w.stunEnemy(e, 3000);
    run(w, 3000);
    expect(h.hp).toBe(100);
    run(w, 600);
    expect(h.hp).toBe(99);
    run(w, 1500);
    tough(w);
    put(w, e.pos.x - 90, e.pos.y);
    run(w, STEP_MS);
    expect(mode(w, e)).toBe('fight');
    expect(h.slots).not.toContain(e.uid);
    away(w);
    const before = h.arrivedAt(e.uid)!;
    for (let t = 0; h.arrivedAt(e.uid) === before; t += STEP_MS) run(w, STEP_MS), expect(t).toBeLessThan(8000);
    expect(mode(w, e)).toBe('slot');
    const hp = h.hp;
    run(w, 1900);
    expect(h.hp).toBe(hp);
    run(w, 200);
    expect(h.hp).toBe(hp - 1);
  });

  it('cổng không xuống dưới 0', () => {
    const { w, h } = arrive(MELEE!, true);
    h.hp = 3;
    run(w, 3100);
    expect(h.hp).toBe(0);
  });
});

describe('AC-102-3-5 bé không làm cổng mất máu', () => {
  it('đứng sát cổng đánh, ném chiêu vào cổng 5 giây: cổng còn 100', () => {
    const w = solo();
    put(w, at(17, 7).x, at(17, 7).y);
    const h = w.hero;
    h.facing = { x: 1, y: 0 };
    h.skills = { K: content.skills.get('guardian_star_shield') ?? [...content.skills.values()].find((s) => s.classId === 'guardian')! };
    run(w, 5000, () => ({ mx: 0, my: 0, attack: true, interact: false, skill: 'K' }));
    expect(holdOf(w).hp).toBe(100);
  });
});

describe('AC-102-4-5, 4-11 rẽ sang bé', () => {
  /** Quái ở giữa đoạn đường dưới, bé đứng cách `d` px về phía đông. */
  function near(d: number, id = MELEE!) {
    const w = solo();
    const e = add(w, id, 10, 8);
    tough(w);
    put(w, e.pos.x + d, e.pos.y);
    run(w, STEP_MS);
    return { w, e };
  }
  it('128 px rẽ, 129 px không', () => {
    const a = near(128);
    expect(mode(a.w, a.e)).toBe('fight');
    const b = near(129 + 2);
    expect(mode(b.w, b.e)).toBe('road');
  });

  it('có tường chắn giữa thì không rẽ', () => {
    const w = solo();
    const e = add(w, MELEE!, 5, 4);
    e.pos = at(5, 4);
    w.grid.set(5, 5, 1);
    put(w, at(5, 5).x, at(5, 5).y + TILE * 0.6);
    run(w, STEP_MS);
    expect(mode(w, e)).toBe('road');
  });

  it('bắn từ 7 ô thì rẽ đánh trả (cận chiến lẫn bắn xa); chỉ còn nhịp độc thì không rẽ', () => {
    for (const id of [MELEE!, RANGED!]) {
      const { w, e } = near(7 * TILE, id);
      w.hitEnemy(e, 1, w.hero.pos, 0, 0);
      run(w, 400);
      expect(mode(w, e), id).toBe('fight');
    }
    const { w, e } = near(7 * TILE);
    w.hitEnemy(e, 1, w.hero.pos, 0, 0, { dot: true });
    run(w, 400);
    expect(mode(w, e)).toBe('road');
    expect(e.hp).toBeLessThan(e.maxHp);
  });

  it('bé tàng hình hoặc đang ngã thì không rẽ', () => {
    const w = solo();
    const e = add(w, MELEE!, 10, 8);
    put(w, e.pos.x + 80, e.pos.y);
    w.hero.stealthUntil = 1e9;
    run(w, 200);
    expect(mode(w, e)).toBe('road');
    w.hero.stealthUntil = 0;
    w.damageHero(1000, e.pos, 0, w.hero);
    expect(w.hero.state).toBe('down');
    put(w, e.pos.x + 80, e.pos.y);
    run(w, 200);
    expect(mode(w, e)).toBe('road');
  });

  it('đội: rẽ về bé ở gần, không chọn bé đứng xa', () => {
    const w = mk(2);
    away(w);
    const e = add(w, MELEE!, 10, 8);
    tough(w);
    put(w, e.pos.x + 100, e.pos.y, 1);
    run(w, STEP_MS);
    expect(w.targetOf(e).seat).toBe(1);
  });
});

describe('AC-102-4-12 quay về đường', () => {
  /** Vào giao chiến rồi dời bé ra cách `d` px. */
  function chased(d: number, id = MELEE!, viaHit = false) {
    const w = solo();
    const e = add(w, id, 10, 8);
    tough(w);
    put(w, e.pos.x + 100, e.pos.y);
    if (viaHit) w.hitEnemy(e, 1, w.hero.pos, 0, 0);
    run(w, STEP_MS);
    e.freezeUntil = 1e9; // đứng yên để đo đúng khoảng cách
    e.setState('chase', w.time);
    put(w, e.pos.x + d, e.pos.y);
    run(w, STEP_MS);
    return { w, e };
  }
  it('cận chiến: 192 px còn đuổi, 193 px bỏ; bắn xa: 448 còn, 449 bỏ', () => {
    for (const [id, d] of [[MELEE!, 192], [SHIELD!, 192], [RANGED!, 448]] as const) {
      const a = chased(d, id);
      a.e.freezeUntil = 0;
      expect(mode(a.w, a.e), `${id} ${d}`).toBe('fight');
      const b = chased(d + 1.5, id);
      expect(mode(b.w, b.e), `${id} ${d + 1}`).toBe('road');
    }
  });

  it('bắn từ 6 ô rồi ngừng: đuổi đủ 3 giây rồi về, máu giữ nguyên', () => {
    const w = solo();
    const e = add(w, MELEE!, 7, 8);
    tough(w);
    put(w, e.pos.x + 6 * TILE, e.pos.y);
    w.hitEnemy(e, 5, w.hero.pos, 0, 0);
    const hp = e.hp;
    const keep = () => (w.hero.pos = { x: Math.min(17 * TILE, e.pos.x + 6 * TILE), y: at(0, 8).y });
    let ms = 0;
    run(w, STEP_MS);
    while (mode(w, e) === 'fight' && ms < 6000) keep(), run(w, STEP_MS), (ms += STEP_MS);
    expect(ms).toBeGreaterThanOrEqual(2900);
    expect(ms).toBeLessThan(4200);
    expect(e.hp).toBe(hp);
  });

  it('mọi bé ngã: bỏ ngay, không đợi 3 giây; đi tiếp về cổng từ chỗ đang đứng', () => {
    const w = solo();
    const e = add(w, MELEE!, 10, 8);
    put(w, e.pos.x + 100, e.pos.y);
    w.hitEnemy(e, 1, w.hero.pos, 0, 0);
    run(w, 400);
    expect(mode(w, e)).toBe('fight');
    w.hero.iframesUntil = 0;
    w.damageHero(1000, e.pos, 0, w.hero);
    e.setState('chase', w.time);
    const from = { ...e.pos };
    run(w, STEP_MS);
    expect(mode(w, e)).toBe('road');
    expect(Math.hypot(e.pos.x - from.x, e.pos.y - from.y)).toBeLessThan(8);
    run(w, 2000);
    expect(e.pos.x).toBeGreaterThan(from.x);
  });

  it('đang báo trước thì làm xong đòn rồi mới bỏ', () => {
    const w = solo();
    const e = add(w, MELEE!, 10, 8);
    tough(w);
    put(w, e.pos.x + 100, e.pos.y);
    let t = 0;
    while (e.state !== 'telegraph') run(w, STEP_MS), expect((t += STEP_MS)).toBeLessThan(4000);
    away(w);
    run(w, STEP_MS);
    expect(mode(w, e)).toBe('fight');
    run(w, 3000);
    expect(mode(w, e)).not.toBe('fight');
  });

  it('không đổi qua lại ở 2–3 ô', () => {
    // Bé đứng yên cạnh đường ở 2,1..2,9 ô: không rẽ lần nào. Vào giao chiến rồi bé nhấp nhả 2..3 ô: vẫn một mạch.
    for (const d of [2.1, 2.5, 2.9]) {
      const w = solo();
      const e = add(w, MELEE!, 4, 8);
      e.pos = at(8, 7);
      tough(w);
      put(w, at(12, 7).x, at(8, 7).y + d * TILE);
      let flips = 0;
      let last = mode(w, e) === 'fight';
      for (let i = 0; i < 600; i++) {
        run(w, STEP_MS);
        if ((mode(w, e) === 'fight') !== last) flips++, (last = !last);
      }
      expect(flips, `${d} ô`).toBeLessThanOrEqual(1);
    }
    const w = solo();
    const e = add(w, MELEE!, 10, 8);
    tough(w);
    put(w, e.pos.x + 100, e.pos.y);
    let flips = 0;
    let last = true;
    run(w, STEP_MS);
    for (let i = 0; i < 900; i++) {
      put(w, e.pos.x + (i % 20 < 10 ? 2 : 2.95) * TILE, e.pos.y);
      run(w, STEP_MS);
      if ((mode(w, e) === 'fight') !== last) flips++, (last = !last);
    }
    expect(flips).toBe(0);
  });
});

describe('AC-102-4-13 nhả chỗ khi đuổi bé', () => {
  it('kéo 1 con khỏi chỗ → con chờ vào; con cũ về thì chờ', () => {
    const w = solo();
    const es = Array.from({ length: 7 }, (_, i) => add(w, MELEE!, 12 + (i % 4), 7 + (i % 3)));
    run(w, 12000);
    const waiter = es.find((e) => mode(w, e) === 'wait')!;
    const pulled = es.find((e) => e.uid === holdOf(w).slots[0])!;
    w.hitEnemy(pulled, 1, w.hero.pos, 0, 0);
    tough(w);
    put(w, pulled.pos.x, pulled.pos.y - 200);
    run(w, 400);
    expect(mode(w, pulled)).toBe('fight');
    expect(holdOf(w).slots).toContain(waiter.uid);
    away(w);
    run(w, 10000);
    expect(mode(w, pulled)).toBe('wait');
    expect(holdOf(w).slots.filter(Boolean)).toHaveLength(6);
  });
});

describe('AC-102-4-10, 4-14 không kẹt', () => {
  it('30 hạt giống, đủ ba đợt đội 3 bé, bị đánh bật lệch: 0 con đứng yên quá 5 giây, 0 lần cứu, ≤ 6 con trừ máu cổng', () => {
    let total = 0;
    const worst = { still: 0, rescued: 0, hitters: 0 };
    for (let seed = 0; seed < 30; seed++) {
      const region = REGIONS[seed % 5]!;
      const w = mk(3, { region, seed: `di${seed}` });
      away(w);
      const h = holdOf(w);
      const anchor = new Map<number, { x: number; y: number; t: number }>();
      const seen: { uid: number; t: number }[] = [];
      let sent = 0;
      let wave = 0;
      let waveAt = 0;
      let groups = holdWave(content, region, 3, 0);
      const doors = L.doors[0]!;
      for (let i = 0; i < 12000 && wave < 3; i++) {
        h.hp = 100;
        if (sent < groups.length && w.time >= waveAt + sent * 8000) {
          groups[sent]!.forEach((id, k) => add(w, id, doors[k % 3]!.tx + Math.floor(k / 3), doors[k % 3]!.ty));
          total += groups[sent]!.length;
          sent++;
        }
        for (const ev of run(w, STEP_MS)) if (ev.type === 'enemyAttack') seen.push({ uid: ev.uid, t: w.time });
        while (seen.length && seen[0]!.t <= w.time - 2000) seen.shift();
        worst.hitters = Math.max(worst.hitters, new Set(seen.map((s) => s.uid)).size);
        if (w.tick % 120 === 60) {
          const live = w.enemies.filter((e) => e.alive && mode(w, e) === 'road');
          const e = live[(seed + w.tick) % (live.length || 1)];
          if (e) w.hitEnemy(e, 1, { x: e.pos.x - 5, y: e.pos.y + ((seed + w.tick) % 7) - 3 }, 240, 120);
        }
        for (const e of w.enemies) {
          if (!e.alive || mode(w, e) !== 'road') {
            anchor.delete(e.uid);
            continue;
          }
          const a = anchor.get(e.uid);
          if (!a || Math.hypot(e.pos.x - a.x, e.pos.y - a.y) > TILE / 2) anchor.set(e.uid, { x: e.pos.x, y: e.pos.y, t: w.time });
          else if (w.time - a.t > 5000 && w.time >= e.freezeUntil) {
            worst.still++;
            anchor.set(e.uid, { ...a, t: Infinity });
          }
        }
        // Đợt đã ra đủ và 20 giây sau nhóm cuối: dọn để sang đợt kế.
        if (sent === groups.length && w.time >= waveAt + (sent - 1) * 8000 + 30000) {
          for (const e of w.enemies) if (e.alive) w.hitEnemy(e, 100000, e.pos, 0, 0);
          w.drainEvents();
          if (++wave < 3) (groups = holdWave(content, region, 3, wave)), (sent = 0), (waveAt = w.time);
        }
      }
      worst.rescued += h.rescued;
      expect(wave).toBe(3);
    }
    process.stdout.write(`\n[30 hạt giống] quái ${total} · đứng yên > 5 s: ${worst.still} · lần cứu: ${worst.rescued} · tối đa trừ máu cùng lúc: ${worst.hitters}\n`);
    expect(total).toBe(30 * content.hold.waves['3']!.flat().reduce((a, b) => a + b));
    expect(worst).toEqual({ still: 0, rescued: 0, hitters: 6 });
  });

  it('4-14: quái bị giữ một chỗ 3 giây liền thì được đưa về giữa ô đường', () => {
    const w = solo();
    const e = add(w, MELEE!, 7, 5);
    const pin = { ...at(7, 5) };
    for (let i = 0; i < 200; i++) {
      e.pos = { ...pin };
      run(w, STEP_MS);
    }
    expect(holdOf(w).rescued).toBe(1);
  });
});

describe('tất định', () => {
  it('hai lần chạy cùng hạt giống cho cùng trạng thái', () => {
    const play = () => {
      const w = mk(2, { seed: 'bam' });
      tough(w);
      const es = Array.from({ length: 10 }, (_, i) => add(w, ids[i % 3]!, 1 + (i % 2), 2 + (i % 3)));
      run(w, 25000, (s) => ({ mx: s ? -1 : 0, my: 0, attack: true, interact: false, skill: null }));
      return JSON.stringify([holdOf(w).hp, holdOf(w).slots, es.map((e) => [e.pos, e.hp, e.state]), w.heroes.map((h) => [h.pos, h.hp])]);
    };
    expect(play()).toBe(play());
  });
});
