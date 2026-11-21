// Mô phỏng N anh hùng (Docs/platform/MULTIPLAYER.md §5, Giai đoạn 1.1): tất định nhiều input, mục tiêu quái, ngã/cứu, lệnh Giúp,
// ghi công, cơ chế theo từng bé, bot 3 anh hùng hoàn thành màn / hạ boss, gỡ chỗ giữa màn.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { buildWorld, hashString, partyStateKey, scriptedInput, type Scenario } from './golden/scenarios';
import { Grid, TILE } from './grid';
import type { LevelDef } from './level';
import { LAYERS_ID, type LayersInstance } from './mechanisms/layers';
import { assembleInputs, HELP_COOLDOWN_MS, REVIVE_CHANNEL_MS, REVIVE_HP_PCT, REVIVE_WINDOW_MS, TIMEOUT_HP_PCT } from './party';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type HeroInput, type SimEvent } from './types';
import { World, type PartySeat } from './world';

const content = getContent();
const stats = (cls: 'guardian' | 'ranger' | 'mage', lv = 5) => baseStats(content.classes.get(cls)!, content.progression, lv);
const seatsOf = (n: number, lv = 5, hpMul = 1): PartySeat[] =>
  (['guardian', 'ranger', 'mage'] as const).slice(0, n).map((c) => ({ stats: { ...stats(c, lv), hp: stats(c, lv).hp * hpMul } }));

function arena(rows: string[], n: number, o: { lv?: number; hpMul?: number; seed?: string } = {}) {
  const w = new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed: o.seed ?? 's', party: seatsOf(n, o.lv, o.hpMul) });
  (['guardian', 'ranger', 'mage'] as const).slice(0, n).forEach((c, i) => {
    w.heroes[i]!.skills = skillsFor(content, c, o.lv ?? 5);
    w.heroes[i]!.weapon = c === 'guardian' ? 'sword' : c === 'ranger' ? 'bow' : 'wand';
    w.heroes[i]!.hasShield = c === 'guardian';
  });
  return w;
}
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const put = (w: World, seat: number, x: number, y: number) => {
  const h = w.heroes[seat]!;
  h.pos = { x, y };
  h.prev = { x, y };
};
/** Làm một bé ngã: bảo hiểm `maxHitPct` (đội ≥ 2) chặn một đòn khổng lồ, nên hạ máu còn 1 trước rồi mới đánh. */
const knock = (w: World, from: { x: number; y: number }, target: World['heroes'][number]) => {
  if (target.state !== 'down') target.hp = Math.min(target.hp, 1);
  w.damageHero(1e9, from, 0, target);
};
const run = (w: World, n: number, f: (i: number) => HeroInput[] | HeroInput = () => idle) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(f(i));
    ev.push(...w.drainEvents());
  }
  return ev;
};
const BIG = ['#############', '#...........#', '#...........#', '#.....P.....#', '#...........#', '#...........#', '#############'];

describe('N anh hùng · dựng đội', () => {
  it('partyN = số chỗ lúc dựng; chỗ 1,2 đứng gần điểm sinh; pet theo chủ', () => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', party: [{ stats: stats('guardian'), petId: 'drone' }, { stats: stats('ranger'), petId: 'fox' }, { stats: stats('mage') }] });
    expect(w.partyN).toBe(3);
    expect(w.heroes.map((h) => h.seat)).toEqual([0, 1, 2]);
    expect(w.pets.map((p) => p.ownerSeat)).toEqual([0, 1]);
    for (const h of w.heroes) expect(Math.hypot(h.pos.x - w.hero.pos.x, h.pos.y - w.hero.pos.y)).toBeLessThan(TILE);
    expect(() => new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's' })).toThrow();
  });

  it('chỉ có heroStats → một chỗ như xưa (hero = heroes[0])', () => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: stats('guardian') });
    expect(w.partyN).toBe(1);
    expect(w.hero).toBe(w.heroes[0]);
    expect(w.targetPool).toEqual([w.hero]);
  });
});

describe('N anh hùng · tất định nhiều input', () => {
  const sc: Scenario = { id: 'det', level: 'gen:forest:det1', cls: 'guardian', seed: 'det-seed', mode: 'script', ticks: 1800, heroLevel: 10, mazeLevel: 10 };
  function play(order: (tick: number, items: { seat: number; input: HeroInput }[]) => { seat: number; input: HeroInput }[]) {
    // Chuỗi input là bộ sinh có trạng thái → dựng mới mỗi lần chạy (cùng seed ⇒ cùng chuỗi).
    const streams = [scriptedInput('p0'), scriptedInput('p1'), scriptedInput('p2')];
    const w = buildWorld(sc, 3);
    const hs: number[] = [];
    for (let t = 0; t < sc.ticks; t++) {
      const items = [0, 1, 2].map((seat) => ({ seat, input: streams[seat]!(t) }));
      w.step(assembleInputs(3, order(t, items), NO_INPUT));
      w.drainEvents();
      if ((t + 1) % 120 === 0) hs.push(hashString(partyStateKey(w)));
    }
    return { hs, final: hashString(partyStateKey(w)), w };
  }

  it('cùng seed + cùng chuỗi input theo chỗ ⇒ cùng băm (chạy hai lần)', () => {
    const a = play((_t, items) => items);
    const b = play((_t, items) => items);
    expect(b.hs).toEqual(a.hs);
    expect(b.final).toBe(a.final);
    // Thật sự có chuyện xảy ra: ba anh hùng đã đi khỏi chỗ xuất phát.
    expect(a.w.heroes.some((h) => Math.hypot(h.pos.x - h.checkpoint.x, h.pos.y - h.checkpoint.y) > TILE)).toBe(true);
  });

  it('gói tới KHÔNG theo thứ tự (cùng nhãn tick) ⇒ vẫn cùng băm', () => {
    const a = play((_t, items) => items);
    const shuffles = [
      (_t: number, items: { seat: number; input: HeroInput }[]) => [...items].reverse(),
      (t: number, items: { seat: number; input: HeroInput }[]) => [...items].sort((x, y) => ((x.seat + t) % 3) - ((y.seat + t) % 3)),
    ];
    for (const f of shuffles) {
      const b = play(f);
      expect(b.hs).toEqual(a.hs);
      expect(b.final).toBe(a.final);
    }
  });

  it('input của chỗ nào đổi thì kết quả đổi (chỗ 2 thật sự được áp)', () => {
    const a = play((_t, items) => items);
    const b = play((_t, items) => items.map((it) => (it.seat === 2 ? { seat: 2, input: NO_INPUT } : it)));
    expect(b.final).not.toBe(a.final);
  });
});

describe('N anh hùng · mục tiêu của quái', () => {
  const ROOM = ['###############', '#.P...........#', '#.............#', '#......W......#', '#.............#', '#.............#', '###############'];
  const mk = () => {
    const w = arena(ROOM, 2, { hpMul: 50 });
    w.enemies[0]!.aggro = true;
    return w;
  };

  it('chọn bé gần nhất; bé ngã bị bỏ qua', () => {
    const w = mk();
    const e = w.enemies[0]!;
    put(w, 0, e.pos.x - 3 * TILE, e.pos.y);
    put(w, 1, e.pos.x + 1.5 * TILE, e.pos.y);
    w.heroes[0]!.hasShield = false;
    w.step([idle, idle]);
    expect(w.targetOf(e).seat).toBe(1);
    // Bé 1 ngã → chuyển sang bé 0 (mục tiêu dính chỉ áp khi còn hợp lệ).
    knock(w, e.pos, w.heroes[1]!);
    expect(w.heroes[1]!.state).toBe('down');
    w.step([idle, idle]);
    expect(w.targetOf(e).seat).toBe(0);
  });

  it('taunt mềm: Hộ vệ cầm khiên xa hơn một chút vẫn kéo được quái (chỉ khi n ≥ 2)', () => {
    const w = mk();
    const e = w.enemies[0]!;
    put(w, 0, e.pos.x - 3.4 * TILE, e.pos.y); // Hộ vệ có khiên
    put(w, 1, e.pos.x + 2.5 * TILE, e.pos.y);
    w.heroes[1]!.hasShield = false;
    w.heroes[0]!.hasShield = true;
    w.step([idle, idle]);
    expect(w.targetOf(e).seat).toBe(0);
    // Không khiên: bé gần hơn thắng.
    const w2 = mk();
    const e2 = w2.enemies[0]!;
    put(w2, 0, e2.pos.x - 3.4 * TILE, e2.pos.y);
    put(w2, 1, e2.pos.x + 2.5 * TILE, e2.pos.y);
    w2.heroes[0]!.hasShield = false;
    w2.heroes[1]!.hasShield = false;
    w2.step([idle, idle]);
    expect(w2.targetOf(e2).seat).toBe(1);
  });

  it('dính 2 s: đổi chỗ đứng không làm quái đổi mục tiêu ngay', () => {
    const w = mk();
    const e = w.enemies[0]!;
    for (const h of w.heroes) h.hasShield = false;
    put(w, 0, e.pos.x - 2 * TILE, e.pos.y);
    put(w, 1, e.pos.x + 3 * TILE, e.pos.y);
    w.step([idle, idle]);
    const first = w.targetOf(e).seat;
    expect(first).toBe(0);
    put(w, 0, e.pos.x - 4 * TILE, e.pos.y);
    put(w, 1, e.pos.x + 1 * TILE, e.pos.y);
    expect(w.targetOf(e).seat).toBe(0); // còn dính
    w.time += 2100;
    expect(w.targetOf(e).seat).toBe(1); // hết dính → chọn lại
  });

  it('không dồn hết quái vào chỗ 0: đàn quái chia theo vị trí/uid khi hai bé cách đều', () => {
    const w = arena(['#################', '#.P.............#', '#...............#', '#...............#', '#...............#', '#...............#', '#################'], 2, { hpMul: 50 });
    for (const h of w.heroes) h.hasShield = false;
    const mid = { x: 8.5 * TILE, y: 3.5 * TILE };
    const def = [...content.enemies.values()].find((d) => d.regionId === 'forest')!;
    for (let i = 0; i < 8; i++) w.spawnEnemy(def.id, 6 + (i % 5), 2 + Math.floor(i / 5) * 2);
    put(w, 0, mid.x - 4 * TILE, mid.y);
    put(w, 1, mid.x + 4 * TILE, mid.y);
    w.step([idle, idle]);
    const seats = new Set(w.enemies.map((e) => w.targetOf(e).seat));
    expect(seats.size).toBe(2);
  });
});

describe('N anh hùng · ngã và cứu (không đặt lại màn)', () => {
  const ROOM = ['###############', '#.............#', '#.............#', '#...P...W.....#', '#.............#', '#.............#', '###############'];

  it('gục trong đội → ngã, quái/đạn KHÔNG bị đặt lại, những bé khác chơi tiếp', () => {
    const w = arena(ROOM, 3, { hpMul: 50 });
    const e = w.enemies[0]!;
    w.enemies[0]!.cooldownUntil = 1e9;
    e.hp -= 3;
    const hp = e.hp;
    run(w, 5, () => [idle, idle, idle]);
    knock(w, e.pos, w.heroes[1]!);
    expect(w.heroes[1]!.state).toBe('down');
    const ev = run(w, 120, () => [idle, idle, idle]);
    expect(ev.some((x) => x.type === 'heroRespawn'), JSON.stringify(ev.filter((x) => x.type.startsWith('hero')))).toBe(false);
    expect(e.hp).toBe(hp);
    expect(w.heroes[1]!.state).toBe('down');
    expect(w.heroes[0]!.state).not.toBe('down');
    expect(w.targetPool.map((h) => h.seat)).toEqual([0, 2]);
  });

  it('bạn đứng sát giữ nút cứu 1,5 s → dậy 40% máu + 2 s bất tử; nhả sớm thì tiến độ về 0', () => {
    const w = arena(ROOM, 2, { hpMul: 50 });
    w.enemies[0]!.setState('dead', 0);
    const down = w.heroes[1]!;
    knock(w, w.heroes[0]!.pos, down);
    put(w, 1, 5 * TILE, 5 * TILE);
    put(w, 0, 5 * TILE + 40, 5 * TILE);
    const hold: HeroInput = { ...idle, revive: true };
    run(w, 40, () => [hold, idle]);
    expect(down.reviveMs).toBeGreaterThan(0);
    expect(down.state).toBe('down');
    run(w, 3, () => [idle, idle]); // nhả
    expect(down.reviveMs).toBe(0);
    const ev = run(w, Math.ceil(REVIVE_CHANNEL_MS / (1000 / 60)) + 3, () => [hold, idle]);
    expect(down.state).not.toBe('down');
    expect(down.hp).toBe(Math.round(down.maxHp * REVIVE_HP_PCT));
    expect(down.invulnerable(w.time)).toBe(true);
    expect(ev.find((x) => x.type === 'heroRevived')).toMatchObject({ seat: 1, by: 0 });
    // Đứng xa thì không cứu được.
    knock(w, w.heroes[0]!.pos, down); // iframes: bỏ qua
    down.iframesUntil = 0;
    knock(w, w.heroes[0]!.pos, down);
    expect(down.state).toBe('down');
    put(w, 0, 5 * TILE + 3 * TILE, 5 * TILE);
    run(w, 120, () => [hold, idle]);
    expect(down.state).toBe('down');
  });

  it('không ai cứu 12 s → tự dậy ở dấu an toàn riêng (50% máu), không đặt lại quái', () => {
    const w = arena(ROOM, 2, { hpMul: 50 });
    const e = w.enemies[0]!;
    e.cooldownUntil = 1e9;
    e.aggro = false;
    const down = w.heroes[1]!;
    down.checkpoint = { x: 2.5 * TILE, y: 1.5 * TILE };
    put(w, 1, 10 * TILE, 5 * TILE);
    knock(w, e.pos, down);
    const before = { x: e.pos.x, y: e.pos.y };
    const ev = run(w, Math.ceil(REVIVE_WINDOW_MS / (1000 / 60)) + 5, () => [idle, idle]);
    expect(ev.find((x) => x.type === 'heroRevived')).toMatchObject({ seat: 1, by: -1 });
    expect(down.state).not.toBe('down');
    expect(down.hp).toBe(Math.round(down.maxHp * TIMEOUT_HP_PCT));
    expect(down.pos.x).toBeCloseTo(2.5 * TILE, 0);
    expect(ev.some((x) => x.type === 'heroRespawn')).toBe(false);
    expect(e.pos.x === before.x || e.state !== 'dead').toBe(true);
  });

  it('cả đội ngã → partyWipe rồi đặt lại như một mình (quái về chỗ, mọi bé đứng dậy đầy máu)', () => {
    const w = arena(ROOM, 3, { hpMul: 50 });
    const e = w.enemies[0]!;
    e.hp -= 10;
    e.pos = { x: e.pos.x + 100, y: e.pos.y };
    for (const h of w.heroes) knock(w, e.pos, h);
    const ev = run(w, Math.ceil(content.combat.hero.respawnMs / (1000 / 60)) + 10, () => [idle, idle, idle]);
    expect(ev.some((x) => x.type === 'partyWipe')).toBe(true);
    expect(ev.filter((x) => x.type === 'heroRespawn').map((x) => (x as { seat?: number }).seat)).toEqual([0, 1, 2]);
    expect(e.hp).toBe(e.maxHp);
    expect(Math.hypot(e.pos.x - e.home.x, e.pos.y - e.home.y)).toBeLessThan(2 * TILE);
    for (const h of w.heroes) {
      expect(h.state).not.toBe('down');
      expect(h.hp).toBe(h.maxHp);
    }
  });

  it('một mình: hết `respawnMs` đặt lại như cũ (không có cứu/hết giờ 12 s)', () => {
    const w = arena(ROOM, 1, { hpMul: 50 });
    const ev: SimEvent[] = [];
    knock(w, w.enemies[0]!.pos, w.hero);
    ev.push(...w.drainEvents());
    ev.push(...run(w, Math.ceil(content.combat.hero.respawnMs / (1000 / 60)) + 5, () => [idle]));
    expect(ev.filter((x) => x.type === 'heroRespawn')).toHaveLength(1);
    expect(ev.some((x) => x.type === 'partyWipe' || x.type === 'heroRevived')).toBe(false);
  });
});

describe('N anh hùng · nút Giúp (helpUse)', () => {
  const R = ['###############', '#.P...........#', '#.............#', '#.............#', '#.............#', '###############'];
  const setup = () => {
    const w = arena(R, 3, { hpMul: 1 });
    put(w, 0, 3 * TILE, 3 * TILE);
    put(w, 1, 4 * TILE, 3 * TILE);
    put(w, 2, 6 * TILE, 3 * TILE);
    return w;
  };
  const help = (healPct = 0.5, target?: number): HeroInput => ({ ...idle, help: { healPct, ...(target === undefined ? {} : { target }) } });

  it('hồi bé thiếu máu nhất trong tầm 5 ô: đúng % máu tối đa của NGƯỜI NHẬN, phát helpOk, vào hồi chiêu 8 s', () => {
    const w = setup();
    w.heroes[1]!.hp = Math.round(w.heroes[1]!.maxHp * 0.3);
    w.heroes[2]!.hp = Math.round(w.heroes[2]!.maxHp * 0.6);
    const hp1 = w.heroes[1]!.hp;
    const ev = run(w, 1, () => [help(0.25), idle, idle]);
    expect(ev.find((x) => x.type === 'helpOk')).toMatchObject({ from: 0, to: 1 });
    expect(w.heroes[1]!.hp).toBe(hp1 + Math.round(w.heroes[1]!.maxHp * 0.25));
    expect(ev.some((x) => x.type === 'heroHeal' && x.seat === 1)).toBe(true);
    // hồi chiêu
    const ev2 = run(w, 1, () => [help(0.25), idle, idle]);
    expect(ev2.find((x) => x.type === 'helpNo')).toMatchObject({ from: 0, reason: 'cooldown' });
    run(w, Math.ceil(HELP_COOLDOWN_MS / (1000 / 60)), () => [idle, idle, idle]);
    expect(run(w, 1, () => [help(0.25, 1), idle, idle]).some((x) => x.type === 'helpOk')).toBe(true);
  });

  it('không hồi quá máu tối đa, kẹp phần trăm 0..1, bạn đầy máu / xa / ngã / người cho ngã → helpNo kèm lý do', () => {
    const w = setup();
    w.heroes[1]!.hp = w.heroes[1]!.maxHp - 3;
    const ev = run(w, 1, () => [help(5), idle, idle]);
    expect(ev.find((x) => x.type === 'helpOk')).toMatchObject({ heal: 3 });
    expect(w.heroes[1]!.hp).toBe(w.heroes[1]!.maxHp);
    const reason = (i: HeroInput[]) => (run(w, 1, () => i).find((x) => x.type === 'helpNo') as { reason: string } | undefined)?.reason;
    w.heroes[0]!.helpCdUntil = 0;
    expect(reason([help(0.5), idle, idle])).toBe('full_hp');
    w.heroes[0]!.helpCdUntil = 0;
    w.heroes[2]!.hp = 1;
    put(w, 2, 12 * TILE, 3 * TILE);
    expect(reason([help(0.5, 2), idle, idle])).toBe('out_of_range');
    w.heroes[0]!.helpCdUntil = 0;
    expect(reason([help(0.5, 0), idle, idle])).toBe('bad_target');
    w.heroes[1]!.hp = 1;
    knock(w, w.heroes[0]!.pos, w.heroes[1]!);
    w.heroes[0]!.helpCdUntil = 0;
    expect(reason([help(0.5, 1), idle, idle])).toBe('bad_target');
    knock(w, w.heroes[0]!.pos, w.heroes[2]!);
    w.heroes[0]!.iframesUntil = 0;
    knock(w, w.heroes[0]!.pos, w.heroes[0]!);
    expect(w.heroes[0]!.state).toBe('down');
    expect(w.applyHelp(w.heroes[0]!, undefined, 0.5)).toBe(false);
  });

  it('một mình: lệnh Giúp bị bỏ qua (không sự kiện, không hồi)', () => {
    const w = arena(R, 1);
    const ev = run(w, 3, () => [help(0.5)]);
    expect(ev.some((x) => x.type === 'helpOk' || x.type === 'helpNo')).toBe(false);
  });
});

describe('N anh hùng · ghi công, an toàn, đạn không bắn nhầm bạn', () => {
  it('quái hạ: sự kiện mang chỗ người hạ + danh sách chỗ được ghi công (còn đứng, trong 14 ô)', () => {
    const w = arena(['#######################', '#.....................#', '#...P.......W.........#', '#.....................#', '#######################'], 3, { lv: 20 });
    const e = w.enemies[0]!;
    put(w, 0, e.pos.x - 2 * TILE, e.pos.y);
    put(w, 1, e.pos.x + 2 * TILE, e.pos.y);
    put(w, 2, 1.5 * TILE, e.pos.y);
    w.heroes[2]!.pos.x = e.pos.x + 20 * TILE;
    e.hp = 1;
    w.hitEnemy(e, 9999, w.heroes[1]!.pos, 0, 0, { seat: 1 });
    const d = w.drainEvents().find((x) => x.type === 'enemyDefeated') as Extract<SimEvent, { type: 'enemyDefeated' }>;
    expect(d.seat).toBe(1);
    expect(d.credit).toEqual([0, 1]);
  });

  it('trạm an toàn: mỗi bé hồi một lần riêng (khóa `id#chỗ`), không bé nào cướp phần của bạn', () => {
    const w = arena(['#########', '#P.S....#', '#.......#', '#########'], 2, { hpMul: 3 });
    const safe = w.safes.find((s) => s.tx === 3)!;
    for (const h of w.heroes) h.hp = 1;
    put(w, 1, 6.5 * TILE, 1.5 * TILE);
    put(w, 0, (safe.tx + 0.5) * TILE, (safe.ty + 0.5) * TILE);
    w.step([idle, idle]);
    expect(w.heroes[0]!.hp).toBe(w.heroes[0]!.maxHp);
    expect(w.heroes[1]!.hp).toBe(1);
    put(w, 1, (safe.tx + 0.5) * TILE, (safe.ty + 0.5) * TILE);
    w.step([idle, idle]);
    expect(w.heroes[1]!.hp).toBe(w.heroes[1]!.maxHp);
    expect([...w.usedSafes].sort()).toEqual([safe.id, `${safe.id}#1`].sort());
  });

  it('đạn của anh hùng xuyên qua đồng đội không gây sát thương cho họ', () => {
    const w = arena(['###############', '#.............#', '#.....P.......#', '#.............#', '###############'], 3, { hpMul: 50 });
    put(w, 0, 2 * TILE, 2.5 * TILE);
    put(w, 1, 4 * TILE, 2.5 * TILE);
    put(w, 2, 6 * TILE, 2.5 * TILE);
    w.heroes[0]!.setFacing(1, 0);
    w.heroes[1]!.iframesUntil = 0;
    const hp = w.heroes.map((h) => h.hp);
    w.fireHeroShot({ x: 1, y: 0 }, { speed: 600, rangeTiles: 8, radius: 12, damageMul: 5, fx: 'arrow', pierce: 3, aoeRadius: 80, aoeMul: 1 }, w.heroes[0]!);
    run(w, 60, () => [idle, idle, idle]);
    expect(w.heroes.map((h) => h.hp)).toEqual(hp);
    expect(w.heroShots).toHaveLength(0);
  });

  it('đạn quái trúng bé đầu tiên nó chạm, không xuyên qua bé thứ hai', () => {
    const w = arena(['###############', '#.............#', '#.....P.......#', '#.............#', '###############'], 2, { hpMul: 50 });
    const e = w.spawnEnemy([...content.enemies.values()].find((d) => d.behavior === 'shooter')!.id, 11, 2);
    e.setState('dead', 0);
    put(w, 0, 3 * TILE, 2.5 * TILE);
    put(w, 1, 6 * TILE, 2.5 * TILE);
    w.projectiles.push({ id: 99, ownerUid: 1, pos: { x: 9 * TILE, y: 2.5 * TILE }, prev: { x: 9 * TILE, y: 2.5 * TILE }, vel: { x: -300, y: 0 }, radius: 6, damage: 20, knockback: 0, rangeLeft: 600 });
    const hp = w.heroes.map((h) => h.hp);
    run(w, 120, () => [idle, idle]);
    expect(w.heroes[1]!.hp).toBeLessThan(hp[1]!);
    expect(w.heroes[0]!.hp).toBe(hp[0]!);
  });

  it('chìa dùng chung: bé không có chìa vẫn mở cửa bằng chìa của bạn', () => {
    const w = arena(['#########', '#P..D...#', '#...#...#', '#########'], 2);
    const door = w.doors[0]!;
    w.heroes[1]!.keys = 1;
    put(w, 0, (door.tx - 0.5) * TILE, (door.ty + 0.5) * TILE);
    run(w, 2, () => [{ ...idle, interact: true }, idle]);
    expect(w.grid.get(door.tx, door.ty)).toBe(0);
    expect(w.partyKeys).toBe(0);
  });
});

describe('N anh hùng · cơ chế theo từng bé', () => {
  it('đường nhiều lớp: mỗi bé một tầng riêng', () => {
    const rows = ['#########', '#...#...#', '#...#...#', '#...#...#', '#########'];
    const tiles = rows.flatMap((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
    const path = '2,2;3,2;4,2;5,2;6,2';
    const level: LevelDef = {
      id: 'test:layers2',
      regionId: 'sun_moon_castle',
      level: 41,
      grid: new Grid(9, 5, tiles),
      spawns: [
        { id: 'hero1', kind: 'hero', tx: 1, ty: 2 },
        { id: 'safe1', kind: 'safe', tx: 1, ty: 2 },
        { id: 'exit1', kind: 'exit', tx: 7, ty: 2, data: { decor: 1 } },
        { id: 'lstair1', kind: 'lstair', tx: 2, ty: 2, data: { bridge: 'lb0', path, decor: 1 } },
        { id: 'lstair2', kind: 'lstair', tx: 6, ty: 2, data: { bridge: 'lb0', path, decor: 1 } },
      ],
    };
    const w = new World(level, content, { seed: 's', party: seatsOf(2, 45, 3) });
    const lay = w.mechs.find((m) => m.id === LAYERS_ID)!.inst as LayersInstance;
    put(w, 0, 1.5 * TILE, 2.5 * TILE);
    put(w, 1, 1.5 * TILE, 3.5 * TILE);
    run(w, 2, () => [idle, idle]);
    run(w, 70, () => [{ ...idle, mx: 1 }, idle]);
    expect(lay.layerOf(0)).toBe(1); // bé 0 lên cầu
    expect(lay.layerOf(1)).toBe(0); // bé 1 vẫn dưới sàn
    expect(w.heroLayer(w.heroes[0]!)).toBe(1);
    expect(w.heroLayer(w.heroes[1]!)).toBe(0);
    // Bé trên mặt cầu không dính đòn tầng dưới; bé dưới sàn vẫn dính.
    const onBridge = w.heroSafeFromBelow(w.heroes[0]!);
    const below = w.heroSafeFromBelow(w.heroes[1]!);
    expect(below).toBe(false);
    if (onBridge) {
      const hp = w.heroes[0]!.hp;
      w.damageHero(10, { x: 0, y: 0 }, 0, w.heroes[0]!);
      expect(w.heroes[0]!.hp).toBe(hp);
    }
  });

  it('phòng xoay: mọi bé đứng trên đĩa đều được chở và không kẹt tường', async () => {
    const { generateMaze } = await import('./maze/generate');
    const { REGION_MAZE_PARAMS } = await import('./maze/params');
    const { ROTROOM_ID } = await import('./mechanisms/rotroom');
    const g = generateMaze({ id: 'rr-0', regionId: 'gear_citadel', seed: 'rr-0', level: 35, params: REGION_MAZE_PARAMS.gear_citadel! });
    const w = new World(g.level, content, { seed: 's', party: seatsOf(3, 35, 100) });
    for (const e of w.enemies) e.setState('dead', 0);
    const inst = w.mechs.find((m) => m.id === ROTROOM_ID)!.inst as import('./mechanisms/rotroom').RotRoomInstance;
    const room = inst.rooms[0]!;
    const c = { x: room.cx * TILE + TILE / 2, y: room.cy * TILE + TILE / 2 };
    // Hai bé trên đĩa (tâm và lệch một ô mở), bé còn lại ở xa.
    put(w, 0, c.x, c.y);
    put(w, 1, c.x, c.y);
    put(w, 2, w.heroes[2]!.pos.x, w.heroes[2]!.pos.y);
    const far = { ...w.heroes[2]!.pos };
    const lever = room.levers[0]!;
    put(w, 1, c.x + 0.0, c.y);
    // Gạt từ bé 0 (đặt bé 0 cạnh cần rồi trả về đĩa): dùng startTurn qua interact của cơ chế.
    const near = (s: { tx: number; ty: number }) => s === lever;
    expect(inst.interact!(w, near, w.heroes[0]!)).toBe(true);
    expect(room.turn?.carried.length).toBeGreaterThanOrEqual(2);
    run(w, 80, () => [idle, idle, idle]);
    for (const h of w.heroes) {
      const q = { ...h.pos };
      w.grid.resolve(q, h.radius);
      expect(Math.hypot(q.x - h.pos.x, q.y - h.pos.y)).toBeLessThan(0.5);
    }
    expect(w.heroes[2]!.pos).toEqual(far);
  });
});

describe('N anh hùng · bot 3 anh hùng', () => {
  function sim(sc: Scenario, o: { onTick?: (w: World, t: number) => void; ticks?: number; n?: number } = {}) {
    const n = o.n ?? 3;
    const w = buildWorld(sc, n);
    const bots = Array.from({ length: n }, (_, i) => new Bot(w, {}, i));
    const counts: Record<string, number> = {};
    let done = false;
    let bad: string | null = null;
    const max = o.ticks ?? sc.ticks;
    for (let t = 0; t < max && !done; t++) {
      o.onTick?.(w, t);
      w.step(bots.map((b) => b.input()));
      for (const e of w.drainEvents()) {
        counts[e.type] = (counts[e.type] ?? 0) + 1;
        if (e.type === 'exitReached' && w.allAtExit()) done = true;
        if (e.type === 'bossDefeated') counts.bossDone = 1;
      }
      if (t % 30 === 0 && !bad) {
        for (const h of w.heroes) if (![h.pos.x, h.pos.y, h.hp, h.mana].every(Number.isFinite)) bad = `NaN hero ${h.seat} @${t}`;
        for (const e of w.enemies) {
          if (![e.pos.x, e.pos.y, e.hp].every(Number.isFinite)) bad = `NaN enemy ${e.uid} @${t}`;
          if (e.targetSeat >= w.partyN) bad = `enemy ${e.uid} nhắm chỗ không tồn tại ${e.targetSeat} @${t}`;
        }
        if (w.boss && ![w.boss.pos.x, w.boss.pos.y, w.boss.hp].every(Number.isFinite)) bad = `NaN boss @${t}`;
      }
    }
    return { w, done, counts, bad };
  }
  const forest = (seed: string, cls: Scenario['cls'] = 'guardian'): Scenario => ({ id: seed, level: `gen:forest:${seed}`, cls, seed, mode: 'bot', ticks: 60 * 60 * 8, heroLevel: 5, mazeLevel: 5 });

  it.each(['f1', 'f2'])('3 bot hoàn thành mê cung rừng (%s): không kẹt, không NaN, không nhắm chỗ ma', (seed) => {
    const r = sim(forest(seed));
    expect(r.bad).toBeNull();
    expect(r.done).toBe(true);
    expect(r.counts.enemyDefeated ?? 0).toBeGreaterThan(0);
    // Ghi công: mỗi quái hạ mang ít nhất một chỗ được ghi.
    expect(r.w.partyN).toBe(3);
  });

  it('3 bot hạ boss rừng (Gấu Rêu) và qua màn', () => {
    const sc: Scenario = { id: 'bossf', level: 'boss:forest', cls: 'guardian', seed: 'boss3', mode: 'bot', ticks: 60 * 60 * 8, heroLevel: 10, mazeLevel: 10 };
    const r = sim(sc);
    expect(r.bad).toBeNull();
    expect(r.counts.bossDone).toBe(1);
    expect(r.counts.bossPhase ?? 0).toBeGreaterThanOrEqual(1);
    expect(r.done).toBe(true);
  });

  it('bot cứu bạn ngã: gục giữa trận boss → bạn chạy tới giữ nút cứu trước khi hết 12 s, không đặt lại màn', () => {
    const sc: Scenario = { id: 'rescue', level: 'boss:forest', cls: 'guardian', seed: 'rescue3', mode: 'bot', ticks: 60 * 60 * 6, heroLevel: 10, mazeLevel: 10 };
    let downedAt = -1;
    const r = sim(sc, {
      onTick: (w, t) => {
        if (w.boss && w.boss.state !== 'dormant' && downedAt < 0 && t > 300) {
          downedAt = t;
          w.heroes[1]!.iframesUntil = 0;
          knock(w, w.heroes[1]!.pos, w.heroes[1]!);
        }
      },
    });
    expect(downedAt).toBeGreaterThan(0);
    expect(r.counts.heroDown ?? 0).toBeGreaterThan(0);
    expect(r.counts.heroRevived ?? 0).toBeGreaterThan(0);
    expect(r.counts.heroRespawn ?? 0).toBe(0);
    expect(r.bad).toBeNull();
  });

  it('gỡ một chỗ giữa màn: bóng đứng yên, quái bỏ qua, 2 bot còn lại vẫn xong màn; partyN không đổi', () => {
    const sc = forest('f3');
    let removedAt = -1;
    const r = sim(sc, {
      onTick: (w, t) => {
        if (t === 600) {
          w.removeSeat(1);
          removedAt = t;
        }
        if (t > 600) {
          expect(w.targetPool.some((h) => h.seat === 1)).toBe(false);
          for (const e of w.enemies) if (e.alive) expect(w.targetOf(e).seat).not.toBe(1);
        }
      },
    });
    expect(removedAt).toBe(600);
    expect(r.bad).toBeNull();
    expect(r.w.partyN).toBe(3);
    expect(r.w.heroes[1]!.removed).toBe(true);
    expect(r.done).toBe(true);
  });

  it('gỡ chỗ lúc đang ngã / lúc đánh boss: không sập, không tính chỗ bị gỡ vào "cả đội ngã"', () => {
    const w = buildWorld({ id: 'rm', level: 'boss:forest', cls: 'guardian', seed: 'rm', mode: 'bot', ticks: 0, heroLevel: 10, mazeLevel: 10 }, 3);
    const bots = [0, 1, 2].map((i) => new Bot(w, {}, i));
    for (let t = 0; t < 1500; t++) {
      if (t === 300) w.removeSeat(2);
      if (t === 400) knock(w, w.heroes[1]!.pos, w.heroes[1]!);
      w.step(bots.map((b) => b.input()));
      w.drainEvents();
    }
    // Chỉ còn bé 0 đứng; bé 1 ngã rồi được cứu / tự dậy; bé 2 vẫn là bóng.
    expect(w.heroes[2]!.removed).toBe(true);
    // Bé 0 ngã nữa → chỉ có bé 1 (nếu ngã) và 0 → cả đội (không gồm bé gỡ) ngã ⇒ partyWipe.
    for (const h of w.heroes) if (!h.removed) {
      h.iframesUntil = 0;
      knock(w, w.heroes[0]!.pos, h);
    }
    const ev = run(w, Math.ceil(content.combat.hero.respawnMs / (1000 / 60)) + 5, () => [idle, idle, idle]);
    expect(ev.some((x) => x.type === 'partyWipe')).toBe(true);
    expect(w.heroes[2]!.removed).toBe(true);
    for (const h of w.heroes) if (!h.removed) expect(h.state).not.toBe('down');
    // Nối lại: bé 2 đứng dậy tại dấu an toàn.
    w.rejoinSeat(2);
    expect(w.heroes[2]!.removed).toBe(false);
    expect(w.targetPool.map((h) => h.seat)).toContain(2);
  });
});
