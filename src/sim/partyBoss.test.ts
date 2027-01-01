// TECH-101 T6 + PD-951 (K-260101-99): trùm và sàn quái cho đội 4–6. AC-101-2-3 (X-1), 5-7, 6-1, 6-3, 6-5; PD-901, 911, 919.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import type { BossBase } from './boss';
import { PartyExtra } from './boss/partyPatterns';
import { TILE } from './grid';
import { emptyFrame, mergeSnap, NetMirror, promoteMirror } from './netSnapshot';
import { resolveLevel } from './resolveLevel';
import { inShape } from './shapes';
import type { TelegraphShape } from './types';
import { World, type PartySeat, type WorldOptions } from './world';

const content = getContent();
const seat = (lv: number): PartySeat => ({ stats: baseStats(content.classes.get('guardian')!, content.progression, lv) });
const SEAT = seat(20);
const REGIONS = [...content.regionById.values()].filter((r) => r.bossId).map((r) => r.id);
const DIFFS = ['medium', 'hard', 'very_hard'] as const;
const OPTS = { creepLive: true, partyCap: 6, partyEase: true };
const id = (region: string, d: (typeof DIFFS)[number] = 'medium') => (d === 'medium' ? `boss:${region}` : `boss:${region}|d=${d}`);
const mk = (seats: number | PartySeat[], region = 'forest', d: (typeof DIFFS)[number] = 'medium', o: Partial<WorldOptions> = {}) => {
  const party = typeof seats === 'number' ? Array<PartySeat>(seats).fill(SEAT) : seats;
  return new World(resolveLevel(content, id(region, d), 20, undefined, party.length).level, content, { seed: 't6', party, ...OPTS, ...o });
};
const power = (b: BossBase) => ({ hp: b.hp, maxHp: b.maxHp, atk: b.atk, adds: b.partyAdds, rest: b.restMul, extra: !!b.extra, ults: b.ults, P: (b as unknown as { P?: { restMs: number } }).P?.restMs });
const retire = (w: World, to: number) => {
  for (let s = w.heroes.length - 1; s >= to; s--) w.retireSeat(s);
};
const down = (w: World, s: number) => {
  w.heroes[s]!.hp = 1; // đội: một đòn bị trần, không đủ ngã từ đầy máu
  w.damageHero(1e9, { x: w.heroes[s]!.pos.x + 10, y: w.heroes[s]!.pos.y }, 0, w.heroes[s]!);
};
const wake = (b: BossBase, w: World, phase = 1) => {
  b.phase = phase;
  b.set('recover', w.time, 600_000);
  b.hp = Math.round(b.phaseHp() * 0.9);
};
const wipe = (w: World) => (w as unknown as { respawnParty(): void }).respawnParty();

describe.each(REGIONS.flatMap((r) => DIFFS.map((d) => [r, d] as const)))('trùm %s %s', (region, d) => {
  it('còn ngủ: bé rời → dựng lại y trùm của ván chỉ có số bé còn lại', () => {
    const w = mk(6, region, d);
    expect(w.boss!.state).toBe('dormant');
    retire(w, 3);
    expect(power(w.boss!)).toEqual(power(mk(3, region, d).boss!));
  });

  it('đang đánh: giữ nguyên; cả đội ngã → máu tối đa mới rồi về đầu pha', () => {
    const w = mk(6, region, d);
    wake(w.boss!, w, 2);
    const before = power(w.boss!);
    retire(w, 4);
    expect(power(w.boss!)).toEqual(before);
    wipe(w);
    const want = mk(4, region, d).boss!;
    expect([w.boss!.state, w.boss!.maxHp, w.boss!.atk]).toEqual(['dormant', want.maxHp, want.atk]);
    expect(w.boss!.hp).toBe(w.boss!.phaseHp());
    expect(w.boss!.hp).toBeLessThan(w.boss!.maxHp);
  });
});

describe('đếm theo số bé còn lại', () => {
  it.each([[4, 3], [5, 3], [6, 3], [6, 4], [6, 1], [3, 1]])('%i → %i: còn ngủ', (n, m) => {
    const w = mk(n);
    retire(w, m);
    expect(power(w.boss!)).toEqual(power(mk(m).boss!));
  });

  it('vắng dưới 150 giây (`removeSeat`) → giữ', () => {
    const w = mk(4);
    const before = power(w.boss!);
    w.removeSeat(3);
    expect(power(w.boss!)).toEqual(before);
  });

  it('số quái phụ và chiêu cuối theo số bé còn lại, kể cả khi trùm đang đánh', () => {
    const w = mk(6, 'forest', 'very_hard');
    wake(w.boss!, w);
    retire(w, 1);
    const n = w.enemies.length;
    w.boss!.applyDamage(w, w.boss!.hp - Math.round(w.boss!.maxHp * 0.4), 0);
    expect(w.boss!.phase).toBe(2);
    expect(w.enemies.length - n).toBe(2); // Rất khó: sàn 2; hàng 1 bé không thêm (hàng 6: 3)
    expect(w.boss!.ults).toEqual(mk(1, 'forest', 'very_hard').boss!.ults);
  });
});

describe.each(DIFFS)('PD-977 (AC-101-6-1): trùm khi bé vào / rời · %s', (d) => {
  const add = (w: World, k: number) => {
    for (let i = 0; i < k; i++) w.addSeat(SEAT);
  };
  const of = (n: number) => power(mk(n, 'forest', d).boss!);

  it.each([[3, 3], [1, 2], [2, 1], [3, 1]])('%i thêm %i (chưa ai rời) rồi rời 1: trùm ngủ luôn đúng số ghế đang giữ, rời chỉ có giảm', (n, k) => {
    const w = mk(n, 'forest', d);
    add(w, k);
    expect(power(w.boss!)).toEqual(of(n + k));
    w.retireSeat(n + k - 1);
    expect(power(w.boss!)).toEqual(of(n + k - 1));
    expect(w.boss!.maxHp).toBeLessThanOrEqual(of(n + k).maxHp);
    expect(w.boss!.atk).toBeLessThanOrEqual(of(n + k).atk);
  });

  it('trùm đang đánh giữ nguyên khi vào / rời; cả đội ngã thì lượt mới theo số ghế đang giữ', () => {
    const w = mk(3, 'forest', d);
    wake(w.boss!, w);
    const before = [w.boss!.maxHp, w.boss!.atk, w.boss!.hp];
    add(w, 3);
    expect([w.boss!.maxHp, w.boss!.atk, w.boss!.hp]).toEqual(before);
    wipe(w);
    expect([w.boss!.maxHp, w.boss!.atk]).toEqual([of(6).maxHp, of(6).atk]);
    wake(w.boss!, w);
    w.retireSeat(5);
    wipe(w);
    expect([w.boss!.maxHp, w.boss!.atk]).toEqual([of(5).maxHp, of(5).atk]);
  });

  it('cờ tắt: vào giữa ván không đổi trùm', () => {
    const w = mk(3, 'forest', d, { partyEase: false });
    const before = power(w.boss!);
    add(w, 3);
    w.retireSeat(5);
    expect(power(w.boss!)).toEqual(before);
  });
});

describe('PD-951: sàn quái theo bé còn giữ ghế', () => {
  const mob = (w: World) => w.spawnEnemy([...content.enemies.values()].find((e) => e.regionId === 'forest')!.id, 2, 2);
  const p = (e: { maxHp: number; atk: number }) => [e.maxHp, e.atk];
  it.each([[4, 'rời bé mạnh nhất, ngồi ghế đầu'], [6, 'rời bé mạnh nhất, ngồi ghế đầu'], [3, 'ván 3']])('đội %i: %s', (n) => {
    const strong = [seat(60), ...Array<PartySeat>(n - 1).fill(seat(3))];
    const w = mk(strong);
    const old = mob(w);
    const kept = p(old);
    w.removeSeat(0); // còn vắng: vẫn tính
    expect(p(mob(w))).toEqual(kept);
    w.retireSeat(0);
    expect(p(old)).toEqual(kept);
    const want = mk(Array<PartySeat>(n - 1).fill(seat(3)));
    expect(p(mob(w))).toEqual(p(mob(want)));
    expect([w.boss!.maxHp, w.boss!.atk]).toEqual([want.boss!.maxHp, want.boss!.atk]);
    wipe(w);
    expect(p(old)).toEqual(p(mob(want)));
  });

  it('bé mới thay chỗ: sàn tính cả bé mới; cả đội ngã → quái cũ tính lại theo các bé đang ngồi', () => {
    const w = mk(4);
    w.retireSeat(3);
    const old = mob(w);
    w.replaceSeat(3, seat(60));
    const want = mk([SEAT, SEAT, SEAT, seat(60)]);
    expect(p(mob(w))).toEqual(p(mob(want)));
    wipe(w);
    expect(p(old)).toEqual(p(mob(want)));
    expect(w.boss!.maxHp).toBe(want.boss!.maxHp);
  });
});

describe('trùm hồi máu khi bé ngã (AC-101-5-7)', () => {
  const pct = (w: World) => w.boss!.live!.d.healPct;
  /** Bé `s` ngã lúc trùm đã mất gần hết máu; trả số máu hồi. */
  const fall = (w: World, s: number) => {
    const b = w.boss!;
    b.hp = 1;
    b.lastHealAt = -1e9;
    down(w, s);
    const got = b.hp - 1;
    b.hp = 1;
    return got;
  };
  const start = (n: number) => {
    const w = mk(n);
    wake(w.boss!, w);
    return w;
  };

  it.each([[4, 3 / 4], [5, 3 / 5], [6, 3 / 6]])('%i bé: mỗi lần healPct × 3 ÷ n, tổng không quá 3 × healPct', (n, k) => {
    const w = start(n);
    const max = w.boss!.maxHp;
    const got = Array.from({ length: n }, (_, s) => fall(w, s));
    expect(got[0]).toBe(Math.round(max * pct(w) * k));
    const total = got.reduce((a, b) => a + b, 0);
    expect(total).toBeLessThanOrEqual(Math.round(max * pct(w) * 3));
    expect(total).toBeGreaterThanOrEqual(Math.round(max * pct(w) * 3) - n);
  });

  it('6 → 3 giữa trận: lần kế theo n mới, máu tối đa không đổi, tổng vẫn chặn; vắng dưới 150 giây thì n giữ', () => {
    const w = start(6);
    const max = w.boss!.maxHp;
    let total = fall(w, 0) + fall(w, 1);
    w.removeSeat(5);
    const third = fall(w, 2);
    expect(third).toBe(Math.round(max * pct(w) * 0.5));
    w.retireSeat(5);
    w.retireSeat(4);
    w.retireSeat(3);
    expect(w.boss!.maxHp).toBe(max);
    w.replaceSeat(3, SEAT); // ghế dùng lại không đếm lại
    w.retireSeat(3);
    total += third;
    w.boss!.healedMask = 0; // chỉ để đo trần tổng
    for (let s = 0; s < 3; s++) w.heroes[s]!.setState('idle', w.time), (w.heroes[s]!.hp = 1), (w.heroes[s]!.iframesUntil = 0);
    const got = [0, 1, 2].map((s) => fall(w, s));
    expect(got[0]).toBe(Math.round(max * pct(w)));
    expect(total + got.reduce((a, b) => a + b, 0)).toBe(Math.round(max * pct(w) * 3));
  });

  it('đặt lại (cả đội ngã) đếm tổng lại từ 0', () => {
    const w = start(4);
    fall(w, 0);
    expect(w.boss!.healedHp).toBeGreaterThan(0);
    wipe(w);
    expect(w.boss!.healedHp).toBe(0);
  });

  it('3 bé đang đánh, bé thứ 4 vào: phần đã hồi trước đó tính vào tổng', () => {
    const w = start(3);
    const max = w.boss!.maxHp;
    const a = fall(w, 0) + fall(w, 1) + fall(w, 2);
    w.addSeat(SEAT);
    expect(fall(w, 3)).toBe(Math.max(0, Math.round(max * pct(w) * 3) - a));
  });

  it.each([1, 2, 3])('%i bé: như nay (healPct mỗi lần, không cộng dồn)', (n) => {
    const w = start(n);
    expect(fall(w, 0)).toBe(Math.round(w.boss!.maxHp * pct(w)));
    expect(w.boss!.healedHp).toBe(0);
  });
});

describe('đổi chủ và khách (AC-101-6-5)', () => {
  const wire = (x: unknown) => JSON.parse(JSON.stringify(x)) as Record<string, unknown>;
  const link = (n: number) => {
    const host = mk(n);
    const guest = mk(n);
    const mirror = new NetMirror(guest);
    const s = { host, guest, mirror, frame: emptyFrame() };
    host.netSnapshot();
    return s;
  };
  const send = (s: ReturnType<typeof link>) => {
    s.frame = mergeSnap(s.frame, wire(s.host.netSnapshot()));
    s.mirror.apply(s.frame, null, 0, s.frame.t);
  };
  const promote = (s: ReturnType<typeof link>, left: number[]) => {
    const world = promoteMirror(s.mirror, s.frame, s.host.heroes.map(() => SEAT), 'x', null);
    // Như `party/context.ts` promote: gỡ ghế đã rời rồi tính lại quái.
    for (const k of left) world.retireSeat(k);
    world.rebuildCreep(s.frame.eh);
    return world;
  };

  it('khách thấy đúng máu trùm sau khi dựng lại', () => {
    const s = link(6);
    retire(s.host, 3);
    send(s);
    expect([s.guest.boss!.maxHp, s.guest.boss!.hp]).toEqual([s.host.boss!.maxHp, s.host.boss!.hp]);
    expect(s.host.boss!.maxHp).toBe(mk(3).boss!.maxHp);
  });

  it('đổi chủ TRƯỚC khi bé rời: chủ mới tự dựng lại như chủ cũ', () => {
    const s = link(6);
    send(s);
    const w = promote(s, []);
    retire(w, 4);
    expect([w.powerN, w.boss!.maxHp]).toEqual([4, mk(4).boss!.maxHp]);
  });

  it('đổi chủ SAU khi bé rời, giữa trận: giữ powerN, máu tối đa và phần đã hồi', () => {
    const s = link(6);
    wake(s.host.boss!, s.host);
    s.host.boss!.hp = 1;
    down(s.host, 0);
    retire(s.host, 4);
    send(s);
    const healed = s.host.boss!.healedHp;
    expect(healed).toBeGreaterThan(0);
    const w = promote(s, [4, 5]);
    expect([w.powerN, w.boss!.maxHp, w.boss!.healedHp]).toEqual([4, s.host.boss!.maxHp, healed]);
    wipe(w);
    expect(w.boss!.maxHp).toBe(mk(4).boss!.maxHp);
  });
});

describe('B-2: đổi chủ sau khi đã thay chỗ mà không còn quái sống', () => {
  it('bé rời lúc trùm ngủ, bé mới thay lúc đang đánh, đổi chủ, cả đội ngã → trùm y như chủ cũ', () => {
    const host = mk(4);
    const guest = mk(4);
    const mirror = new NetMirror(guest);
    host.netSnapshot();
    host.retireSeat(3);
    wake(host.boss!, host);
    host.replaceSeat(3, SEAT);
    guest.replaceSeat(3, SEAT); // khách nhận tin thay chỗ
    for (const e of host.enemies) {
      e.hp = 0;
      e.setState('dead', host.time);
    }
    const frame = mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(host.netFull(true))) as Record<string, unknown>);
    mirror.apply(frame, null, 0, frame.t);
    const next = promoteMirror(mirror, frame, host.heroes.map(() => SEAT), 'x', null);
    next.rebuildCreep(frame.eh);
    wipe(host);
    wipe(next);
    expect([next.boss!.maxHp, next.boss!.atk]).toEqual([host.boss!.maxHp, host.boss!.atk]);
    expect(host.boss!.maxHp).toBe(mk(4).boss!.maxHp);
  });
});

describe('X-1: đòn phối hợp luôn còn chỗ né', () => {
  const shapesFor = (region: string, n: number) => {
    const w = mk(n, region);
    const b = w.boss!;
    return { w, b, shapes: (b.extra as unknown as { shapes(w: World, b: BossBase, k: number): TelegraphShape[] }).shapes(w, b, n) };
  };
  const safe = (region: string, n: number, tiles: number) => {
    const { w, b, shapes } = shapesFor(region, n);
    let free = 0;
    for (let i = 0; i < 360; i++) {
      const a = (i * Math.PI) / 180;
      const at = { x: b.pos.x + Math.cos(a) * tiles * TILE, y: b.pos.y + Math.sin(a) * tiles * TILE };
      if (!shapes.some((s) => inShape(s, at, w.heroes[0]!.radius * 0.5))) free++;
    }
    return free / 360;
  };
  const byExtra = (kind: string) => REGIONS.filter((r) => (mk(2, r).boss!.extra as PartyExtra).kind === kind);

  it.each(byExtra('star').flatMap((r) => [4, 5, 6].map((n) => [r, n] as const)))('tia %s, %i bé: chỗ né bằng ván 3', (r, n) => {
    for (const t of [2, 3]) {
      expect(safe(r, n, t)).toBe(safe(r, 3, t));
      expect(safe(r, n, t)).toBeGreaterThan(0.15);
    }
  });

  it.each(byExtra('ring').flatMap((r) => [4, 5, 6].map((n) => [r, n] as const)))('vòng %s, %i bé: vẫn đáng né như ván 3', (r, n) => {
    expect(safe(r, n, 4)).toBe(safe(r, 3, 4));
    expect(safe(r, n, 4)).toBeLessThan(0.5);
  });
});

describe('S4: đòn cực mạnh nhắm được mọi bé', () => {
  it.each([4, 5, 6])('%i bé', (n) => {
    const hit = new Set<number>();
    for (let s = 0; s < 40; s++) {
      const w = mk(n, 'forest', 'very_hard', { seed: `u${s}` });
      const b = w.boss!;
      b.set('recover', w.time, 1);
      w.heroes.forEach((h, i) => (h.pos = { x: b.pos.x + (i + 1) * 20, y: b.pos.y + 200 }));
      b.applyDamage(w, b.maxHp - Math.round(b.maxHp * 0.25), 0);
      for (let t = 0; t < 400 && b.state === 'phase_change'; t++) {
        w.time += 20;
        b.update(w, 20);
        for (const u of (b as unknown as { ultSched: { seat: number; c: { x: number; y: number } | null }[] }).ultSched) {
          if (u.seat === 0 || !u.c) continue;
          const k = w.heroes.findIndex((h) => h.pos.x === u.c!.x && h.pos.y === u.c!.y);
          if (k >= 0) hit.add(k);
        }
      }
    }
    expect([...hit].sort()).toEqual(Array.from({ length: n }, (_, i) => i));
  });
});
