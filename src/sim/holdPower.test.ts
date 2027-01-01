// US-102 thẻ C5 (AC-102-2-4, 2-6, 2-9..2-13, 4-7, 4-17): máu quái theo sức đánh của đội, công theo % máu, giáp / khiên, boss nhỏ.
import { describe, expect, it } from 'vitest';
import { TILE } from './grid';
import type { Enemy } from './enemy';
import { at, away, content, mk, REGIONS, run, seats } from './holdTestKit';
import { MELEE_WEAPONS, RANGED_WEAPONS, type HeroWeapon } from './hero';
import { holdOf } from './mechanisms/hold';
import { basicDps } from './holdPower';
import { mergeSnap, emptyFrame, NetMirror, promoteMirror } from './netSnapshot';
import { NO_INPUT } from './types';
import type { World } from './world';

const idsOf = (region: string) => content.hold.enemyByRegion[region]!;
const [MELEE, RANGED, SHIELD] = idsOf('forest');
const add = (w: World, id: string, tx = 10, ty = 8, boss = false) => holdOf(w).spawnFoe(w, id, tx, ty, boss);
const HIT = { mx: 0, my: 0, attack: true, interact: false, skill: null };

/** Đánh bia 20 giây: quái đứng yên, bất động, không hạ được; trả sát thương mỗi giây đo được và số tính. */
function dummy(weapon: HeroWeapon, level: number, tune?: (w: World) => void) {
  const w = mk(1, { level, seed: weapon, opts: { classKit: true } });
  const h = w.hero;
  h.weapon = weapon;
  tune?.(w);
  h.pos = at(8, 8);
  const ranged = (RANGED_WEAPONS as readonly string[]).includes(weapon);
  const pin = { x: h.pos.x + (ranged ? 2.5 * TILE : 50), y: h.pos.y };
  const e = add(w, MELEE!);
  const want = basicDps(w, h, e.defense);
  let total = 0;
  for (let i = 0; i < 1200; i++) {
    e.pos = { ...pin };
    e.facing = { x: -1, y: 0 };
    e.hp = e.maxHp = 1e9;
    e.freezeUntil = 1e12;
    h.pos = at(8, 8);
    h.facing = { x: 1, y: 0 };
    h.whistleHits = 0; // thú gọi ra không tính
    w.step([HIT]);
    for (const ev of w.drainEvents()) if (ev.type === 'enemyHit' && ev.uid === e.uid) total += ev.damage;
  }
  return { real: total / 20, want };
}

describe('AC-102-2-12 sát thương đánh thường mỗi giây', () => {
  const all = [...MELEE_WEAPONS, ...RANGED_WEAPONS];
  it('17 vũ khí: số tính lệch ≤ 10 % so với đánh bia 20 giây', () => {
    expect(new Set(all).size).toBe(17);
    const rows = all.map((weapon) => ({ weapon, ...dummy(weapon, 20) }));
    const off = rows.map((r) => ({ ...r, pct: Math.round((Math.abs(r.want - r.real) / r.real) * 1000) / 10 }));
    process.stdout.write(`\n[bia 20 s] ${off.map((r) => `${r.weapon} ${r.pct}%`).join(' · ')}\n`);
    expect(off.filter((r) => !(r.pct <= 10))).toEqual([]);
  });

  it('bản sắc nghề, chí mạng, đánh nhanh: vẫn lệch ≤ 10 %', () => {
    for (const weapon of ['sword', 'bow', 'dagger', 'claw'] as const) {
      const r = dummy(weapon, 35, (w) => Object.assign(w.hero, { critRate: 0.3, critMul: 2, kitAtkSpeed: 1.25, kitDmgMul: 1.1, basicMul: 1.15, rangedMul: 1.1 }));
      expect(Math.abs(r.want - r.real) / r.real, weapon).toBeLessThanOrEqual(0.1);
    }
  });
});

describe('AC-102-2-4, 2-9, 2-12 máu quái', () => {
  const expected = (w: World, e: Enemy, s: number) => {
    const kids = w.heroes.filter((h) => !h.removed);
    return Math.max(1, Math.round((s * kids.reduce((a, h) => a + basicDps(w, h, e.defense), 0)) / kids.length));
  };
  it('S = 2,5 thường và bắn xa, 4 giáp, boss 30 / 50 / 70 theo cỡ đội', () => {
    for (const [n, boss] of [[1, 30], [2, 50], [3, 70]] as const) {
      const w = mk(n, { level: 20 });
      for (const [id, s, elite] of [[MELEE!, 2.5, false], [RANGED!, 2.5, false], [SHIELD!, 4, false], [MELEE!, boss, true]] as const) {
        const e = add(w, id, 10, 8, elite);
        expect(e.maxHp, `${n} bé ${id} ${s}`).toBe(expected(w, e, s));
        expect(e.hp).toBe(e.maxHp);
      }
    }
  });

  it('cấp 1, 20, 50: một bé hạ quái thường bằng đánh thường trong khoảng 2,5 giây', () => {
    const secs = [1, 20, 50].map((level) => {
      const w = mk(1, { level, seats: seats(1, 'guardian', level) });
      const e = add(w, MELEE!);
      return e.maxHp / basicDps(w, w.hero, e.defense);
    });
    for (const s of secs) expect(Math.abs(s - 2.5)).toBeLessThan(0.3);
  });

  it('đội lệch cấp: trung bình các bé; bé ngã vẫn tính, bé vắng không; máu không đổi sau khi ra', () => {
    const w = mk(2, { level: 5, seats: [...seats(1, 'guardian', 1), ...seats(1, 'guardian', 50)] });
    const both = add(w, MELEE!);
    const [a, b] = w.heroes.map((h) => basicDps(w, h, both.defense)) as [number, number];
    expect(both.maxHp).toBe(Math.round((2.5 * (a + b)) / 2));
    w.heroes[1]!.hp = 1;
    w.damageHero(1000, w.heroes[1]!.pos, 0, w.heroes[1]!);
    expect(w.heroes[1]!.state).toBe('down');
    expect(add(w, MELEE!).maxHp).toBe(both.maxHp);
    const before = both.maxHp;
    w.removeSeat(1);
    expect(add(w, MELEE!).maxHp).toBe(Math.round(2.5 * a));
    expect(both.maxHp).toBe(before);
  });
});

describe('AC-102-2-10, 2-11 đòn lên bé', () => {
  const CLASSES = [['guardian', 386, [[12, 6], [15, 8], [23, 12]]], ['ranger', 285, [[17, 9], [23, 11], [34, 17]]], ['mage', 256, [[15, 8], [20, 10], [31, 15]]]] as const;
  /** Máu mất khi `e` đánh trúng từ trước mặt. */
  function hurt(w: World, e: Enemy) {
    const h = w.hero;
    h.hp = h.maxHp;
    h.iframesUntil = 0;
    h.gearShield = 0;
    h.setState('idle', w.time);
    h.facing = { x: 1, y: 0 };
    w.damageHero(e.atk, { x: h.pos.x + 20, y: h.pos.y }, 0, h);
    return h.maxHp - h.hp;
  }
  function kid(cls: 'guardian' | 'ranger' | 'mage') {
    const w = mk(1, { level: 20, seats: seats(1, cls, 20), opts: { classKit: true } });
    away(w);
    // Bản sắc nghề Hộ vệ (nhận 50 %) đi theo bộ nghề của ghế.
    w.hero.kitDmgTaken = cls === 'guardian' ? 0.5 : 1;
    return w;
  }

  it('đủ 12 ô hàng ví dụ: không khiên / có khiên × quái thường, giáp, boss', () => {
    for (const [cls, hp, rows] of CLASSES) {
      const w = kid(cls);
      expect(w.hero.maxHp).toBe(hp);
      const foes = [add(w, MELEE!), add(w, SHIELD!), add(w, MELEE!, 10, 8, true)];
      foes.forEach((e, i) => {
        w.hero.hasShield = false;
        expect(hurt(w, e), `${cls} ${i} không khiên`).toBe(rows[i]![0]);
        w.hero.hasShield = true;
        expect(hurt(w, e), `${cls} ${i} có khiên`).toBe(rows[i]![1]);
      });
    }
  });

  it('Phòng thủ 0 và 500 mất như nhau', () => {
    const w = kid('ranger');
    const e = add(w, MELEE!);
    w.hero.def = 0;
    const low = hurt(w, e);
    w.hero.def = 500;
    expect(hurt(w, e)).toBe(low);
  });

  it('2-11: Khiên Sao trước mặt mất 0; bong bóng 77 đỡ 5 đòn 15, đòn thứ 6 mất 13', () => {
    const w = kid('mage');
    const e = add(w, MELEE!);
    const h = w.hero;
    h.starShieldUntil = 1e12;
    h.starShieldArcDeg = 120;
    expect(hurt(w, e)).toBe(0);
    h.starShieldUntil = 0;
    h.hp = h.maxHp;
    h.setState('idle', w.time);
    expect(w.useShield(h)).toBe(true);
    expect(h.gearShield).toBe(77);
    const lost = Array.from({ length: 6 }, () => {
      const before = h.hp;
      h.iframesUntil = 0;
      h.setState('idle', w.time);
      w.damageHero(e.atk, { x: h.pos.x + 20, y: h.pos.y }, 0, h);
      return before - h.hp;
    });
    expect(lost).toEqual([0, 0, 0, 0, 0, 13]);
  });
});

describe('AC-102-2-13 mọi đòn dùng % của loại', () => {
  /** Mọi lần mất máu khi một con đánh một bé đứng yên 25 giây. */
  function losses(w: World, e: Enemy) {
    const h = w.hero;
    const out = new Set<number>();
    const post = { ...e.pos };
    for (let i = 0; i < 1500; i++) {
      h.pos = { x: post.x + 1.5 * TILE, y: post.y };
      h.hp = h.maxHp;
      if (h.state === 'down') h.setState('idle', w.time);
      w.step([NO_INPUT]);
      for (const ev of w.drainEvents()) if (ev.type === 'heroHurt' && !ev.lethal) out.add(ev.damage);
    }
    return [...out];
  }
  const allowed = (M: number, permille: number) => [1, 0.55, 0.3].map((mul) => Math.max(1, Math.round((M * Math.max(1, Math.round(permille * mul))) / 1000)));

  it('5 vùng × 3 loại + boss nhỏ, cờ quái khoẻ của ván thật bật: chỉ mất đúng % (đạn nhiều viên × 0,55)', () => {
    const silent: string[] = [];
    for (const region of REGIONS) {
      const cases = [...idsOf(region).map((id) => [id, false] as const), [idsOf(region)[0]!, true] as const];
      for (const [id, boss] of cases) {
        const w = mk(1, { region, level: 45, opts: { creepLive: true, classKit: true } });
        const e = add(w, id, 8, 8, boss);
        const permille = boss ? 120 : e.def.role === 'shield' ? 80 : 60;
        const got = losses(w, e);
        if (!got.length) silent.push(`${region}:${id}`);
        for (const d of got) expect(allowed(w.hero.maxHp, permille), `${region} ${id} boss=${boss} mất ${d}/${w.hero.maxHp}`).toContain(d);
        expect(e.atk).toBe(permille);
      }
    }
    expect(silent).toEqual([]);
  });

  it('đổi chủ phòng: chủ mới đặt lại công và báo trước cho quái nhận từ ảnh', () => {
    const w = mk(2, { level: 20 });
    away(w);
    w.netFull(); // như ván thật: bộ mã hoá dựng lúc chưa có quái
    const es = [add(w, MELEE!, 2, 3), add(w, SHIELD!, 3, 3), add(w, MELEE!, 2, 2, true)];
    const frame = mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(w.netFull())));
    const guest = mk(2, { level: 20 });
    const mirror = new NetMirror(guest);
    mirror.apply(frame, null, 0, frame.t);
    guest.netRefresh();
    const host = promoteMirror(mirror, frame, seats(2, 'guardian', 20), 'moi', null);
    away(host);
    run(host, 100);
    expect(es.map((e) => host.enemies.find((x) => x.uid === e.uid)!.atk)).toEqual([60, 80, 120]);
    expect(host.enemies.find((x) => x.uid === es[2]!.uid)!.teleMs).toBeGreaterThanOrEqual(1000);
    expect(holdOf(host).spawnFoe(host, MELEE!, 2, 4).uid).toBeGreaterThan(es[2]!.uid);
  });
});

describe('AC-102-4-7, 4-17 boss nhỏ', () => {
  it('con cận chiến của vùng dạng tinh anh: báo trước ≥ 1000 ms, không khiên bất tử, không đòn chí tử, không gọi thêm quái', () => {
    for (const region of REGIONS) {
      const w = mk(1, { region, level: 45, opts: { creepLive: true } });
      const e = add(w, idsOf(region)[0]!, 8, 8, true);
      expect(e.elite).toBe(true);
      expect(e.def.role).not.toBe('ranged');
      expect(e.teleMs).toBeGreaterThanOrEqual(1000);
      const tele: number[] = [];
      let bad = '';
      const h = w.hero;
      const post = { ...e.pos };
      for (let i = 0; i < 1800; i++) {
        h.pos = { x: post.x + 1.2 * TILE, y: post.y };
        h.hp = h.maxHp;
        if (h.state === 'down') h.setState('idle', w.time);
        e.hp = Math.min(e.hp, e.maxHp * 0.2);
        w.step([NO_INPUT]);
        if (e.state === 'transform' || e.invulUntil > w.time || e.lethalAt > 0) bad = `${e.state}`;
        for (const ev of w.drainEvents()) {
          if (ev.type === 'telegraph') tele.push(ev.durationMs);
          if (ev.type === 'heroHurt' && ev.lethal) bad = 'chí tử';
        }
      }
      expect(bad, region).toBe('');
      expect(tele.length, region).toBeGreaterThan(0);
      expect(Math.min(...tele), region).toBeGreaterThanOrEqual(1000);
      expect(w.enemies, region).toHaveLength(1);
    }
  });

  it('boss nhỏ giữ 1 trong 6 chỗ, rẽ ở 2 ô và bỏ quá 3 ô như cận chiến; choáng được', () => {
    const w = mk(1);
    away(w);
    const e = add(w, MELEE!, 15, 8, true);
    run(w, 5000);
    expect(holdOf(w).slots.filter((x) => x === e.uid)).toHaveLength(1);
    expect(holdOf(w).modeOf(e.uid)).toBe('slot');
    w.hero.iframesUntil = 1e12;
    w.hero.pos = { x: e.pos.x - 2 * TILE, y: e.pos.y };
    run(w, 50);
    expect(holdOf(w).modeOf(e.uid)).toBe('fight');
    w.stunEnemy(e, 1000);
    expect(e.freezeUntil).toBeGreaterThan(w.time);
    away(w);
    run(w, 5000);
    expect(holdOf(w).modeOf(e.uid)).not.toBe('fight');
  });
});

describe('AC-102-2-6 đúng nghề, đồ, chiêu của bé', () => {
  it('ván Giữ Cổng không đổi chỉ số, vũ khí, chiêu, pet của ghế', () => {
    const seat = { ...seats(1, 'mage', 20)[0]!, weapon: 'scepter' as const, petId: [...content.petById.keys()][0]! };
    const w = mk(1, { seats: [seat] });
    const h = w.hero;
    expect([h.weapon, h.atk, h.maxHp, w.pets.length]).toEqual(['scepter', seat.stats.atk, seat.stats.hp, 1]);
  });
});
