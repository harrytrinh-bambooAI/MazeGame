// TECH-103 N5 · US-103-XE-MO (AC-103M-2-1..2-8, FC-103M-1-5) · Xe Mỏ Hộ Tống chạy qua đường thật (resolveLevel → World).
import { referenceHeroStats } from '@/domain/testing/heroes';
import { buildContent, RAW_CONTENT } from '@/content';
import { Tile, TILE } from '../grid';
import { parseAsciiLevel, type Spawn } from '../level';
import { resolveLevel } from '../resolveLevel';
import { buildStoryPlans, seatHasRole } from '../quests';
import { World, type PartySeat } from '../world';
import { content, idle, press } from './coopKit';

/** Trần chia ảnh trên dây (`MAX_SNAP_BYTES` ở party/snapSplit; lớp sim không import party). */
const SNAP_CAP = 15_000;
/** Vai của ghế (chỉ khi đội ≥ 2), cùng luật với dấu trên đầu. */
const roleOf = (n: number, seat: number) => (n < 2 ? null : ['guide', 'guard'].find((r) => seatHasRole(r, ['guide', 'guard'], n, seat)));
const CLS = ['guardian', 'ranger', 'mage'] as const;
const party = (n: number): PartySeat[] => Array.from({ length: n }, (_, i) => ({ stats: referenceHeroStats(content, CLS[i % 3]!, 15) }));
const mk = (n: number, seed = 'abc12345') => new World(resolveLevel(content, `gen:crystal_mine:${seed}|s=coop_mine`, 15, undefined, n).level, content, { seed: 's', party: party(n), coopQuests: true, partyCap: 6 });
const of = (w: World, q: string, kind: Spawn['kind']) => w.level.spawns.filter((s) => s.questId === q && s.kind === kind);
const center = (s: { tx: number; ty: number }) => ({ x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2 });
const put = (w: World, seat: number, p: { x: number; y: number }) => {
  w.heroes[seat]!.pos = { ...p };
  w.heroes[seat]!.prev = { ...p };
};
const safe = (w: World) => w.heroes.forEach((h) => (h.iframesUntil = w.time + 1000));
/** Bé `seat` tới vật và nhấn E; trả về vật đã bật chưa. */
const use = (w: World, seat: number, s: Spawn) => {
  put(w, seat, center(s));
  safe(w);
  w.step(press(w.heroes.length, seat));
  w.step(idle(w.heroes.length));
  return w.questDone.has(s.id);
};
const switches = (w: World) => of(w, 's1', 'beacon');
const watches = (w: World) => of(w, 's2', 'beacon');
const done = (w: World, id: string) => w.quests.find((q) => q.id === id)!;

/** Dắt xe qua các ga: mở mọi cửa, đặt bé đi trước xe 3 ô theo đường thật. */
function escort(w: World) {
  for (let y = 0; y < w.grid.h; y++) for (let x = 0; x < w.grid.w; x++) if (!w.grid.isWall(x, y) && w.grid.get(x, y) !== Tile.Floor) w.grid.set(x, y, Tile.Floor);
  const q = done(w, 's3');
  for (let i = 0; i < 20_000 && q.progress < q.target; i++) {
    const cart = w.cart!.pos;
    const stop = of(w, 's3', 'stop').find((s) => !w.questDone.has(s.id))!;
    const path = route(w, { tx: Math.floor(cart.x / TILE), ty: Math.floor(cart.y / TILE) }, stop);
    // Điểm xa nhất trên đường còn nằm trong khoảng xe chịu đi; cả đội đứng đó (xe theo bé gần nhất).
    const lead = path.slice(0, 7).map(center).reverse().find((p) => { const d = Math.hypot(p.x - cart.x, p.y - cart.y) / TILE; return d > 2.1 && d < 8.5; }) ?? { x: center(stop).x + 2.2 * TILE, y: center(stop).y };
    w.heroes.forEach((_, n) => put(w, n, lead));
    safe(w);
    w.step(idle(w.heroes.length));
  }
  return q.progress;
}
function route(w: World, from: { tx: number; ty: number }, to: { tx: number; ty: number }) {
  const key = (x: number, y: number) => y * w.grid.w + x;
  const prev = new Map<number, number>([[key(from.tx, from.ty), -1]]);
  const queue = [key(from.tx, from.ty)];
  for (let i = 0; i < queue.length; i++) {
    const x = queue[i]! % w.grid.w;
    const y = Math.floor(queue[i]! / w.grid.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const k = key(x + dx, y + dy);
      if (prev.has(k) || w.grid.isWall(x + dx, y + dy)) continue;
      prev.set(k, queue[i]!);
      queue.push(k);
    }
  }
  const path: { tx: number; ty: number }[] = [];
  for (let k = key(to.tx, to.ty); k >= 0; k = prev.get(k) ?? -1) path.unshift({ tx: k % w.grid.w, ty: Math.floor(k / w.grid.w) });
  return path;
}

describe('dữ liệu coop_mine (US mục 3, TECH 3.1)', () => {
  const q = content.coopQuests.find((x) => x.id === 'coop_mine')!;
  it('tên, vùng, cờ máy bạn, hình thẻ, danh hiệu', () => {
    expect([q.title, q.kind, q.region, q.giver, q.flag, q.peer, q.card, q.minLevel]).toEqual(['Xe Mỏ Hộ Tống', 'side', 'crystal_mine', 'lam', 'coopQuests', 'qmine', 'coop_mine_card', 1]);
    expect(q.prereq).toEqual([]);
    expect(q.grants).toMatchObject({ flags: ['title:dan_xe'] });
    expect(q.grants.stacks ?? q.grants.gear ?? q.grants.chest).toBeUndefined();
  });

  it('câu giới thiệu đúng chữ PD-1109 (loa đọc sau tên)', () => {
    expect(q.line).toBe('Bạn mở đường ray, bạn canh đường, rồi cùng đưa xe đi!');
  });

  it('ba bước đúng thứ tự (khớp bảng hình), ga chỉ mở sau hai bước vai', () => {
    expect(q.stages.map((s) => [s.type, s.mark ?? null, s.target, s.label, s.after ?? []])).toEqual([
      ['role', 'guide', 2, 'Chuyển hai ghi đường ray', []],
      ['role', 'guard', 2, 'Canh đường ray', []],
      ['escort', null, 3, 'Hộ tống xe chở gương qua ba ga', [0, 1]],
    ]);
    expect(q.steps).toEqual(q.stages.map((s) => s.label));
  });

  it('phục kích đi qua buildStoryPlans (TECH 2.1)', () => {
    expect(buildStoryPlans(content, 'coop_mine')[2]!.ambush).toBe(2);
    const raw = structuredClone(RAW_CONTENT) as unknown as { coopQuests: { quests: { id: string; stages: { ambush?: number }[] }[] } };
    delete raw.coopQuests.quests.find((x) => x.id === 'coop_mine')!.stages[2]!.ambush;
    expect(buildStoryPlans(buildContent(raw as never), 'coop_mine')[2]).not.toHaveProperty('ambush');
  });

  it('thoại nguyên văn MQ04-02 (mở đầu) và SQ-BUON-02 (kết)', () => {
    const d = content.story.dialogues;
    expect(d['coop_mine']!.intro).toEqual(d['MQ04-02']!.intro.filter((l) => l.who !== 'Tí Tách'));
    expect(d['coop_mine']!.outro).toEqual(d['SQ-BUON-02']!.outro.filter((l) => l.who === 'Cô Bông'));
  });
});

describe('chơi 1–6 bé (AC-103M-2-1, 2-5, 2-6, 2-7)', () => {
  for (const n of [1, 2, 3, 4, 5, 6])
    it(`${n} bé: vai chia theo ghế, sai vai không gạt được, qua đủ ba ga, đúng một tín hiệu xong`, () => {
      const w = mk(n);
      expect([switches(w).length, watches(w).length, of(w, 's3', 'stop').length, of(w, 's3', 'cart').length]).toEqual([2, 2, 3, 1]);
      expect(w.heroes.map((_, i) => roleOf(n, i))).toEqual(n < 2 ? [null] : w.heroes.map((_, i) => (i % 2 === 0 ? 'guide' : 'guard')));
      if (n > 1) {
        expect(use(w, 1, switches(w)[0]!)).toBe(false);
        expect(use(w, 0, watches(w)[0]!)).toBe(false);
      }
      const last = n - 1;
      for (const s of switches(w)) expect(use(w, n > 2 ? 2 : 0, s)).toBe(true);
      // ga còn khoá khi mốc canh chưa xong: xe đứng yên
      const home = { ...w.cart!.pos };
      put(w, 0, { x: home.x + 3 * TILE, y: home.y });
      for (let i = 0; i < 30; i++) (safe(w), w.step(idle(n)));
      expect(w.cart!.pos).toEqual(home);
      for (const s of watches(w)) expect(use(w, n < 2 ? 0 : last % 2 === 1 ? last : 1, s)).toBe(true);
      expect(escort(w)).toBe(3);
      expect(w.quests.every((q) => q.progress >= q.target)).toBe(true);
      w.step(idle(n));
      expect(w.drainEvents().filter((e) => e.type === 'storyComplete')).toHaveLength(1);
    });

  it('màn sinh được ở nhiều hạt giống, mọi số bé: đủ vật, không hai vật trùng ô', () => {
    for (let s = 0; s < 25; s++)
      for (const n of [1, 2, 3, 6]) {
        const lv = resolveLevel(content, `gen:crystal_mine:seed${s}|s=coop_mine`, 15, undefined, n).level;
        const objs = lv.spawns.filter((x) => x.questId && x.kind !== 'enemy');
        expect(objs).toHaveLength(2 + 2 + 3 + 1);
        expect(new Set(objs.map((x) => `${x.tx},${x.ty}`)).size).toBe(objs.length);
      }
  });
});

describe('ga phục quái (AC-103M-2-4) — số chờ Kane', () => {
  it('hai ga đầu, mỗi ga 2 quái thuộc bước (một bé); đội đông không ít hơn', () => {
    const count = (w: World) => w.level.spawns.filter((s) => s.questId === 's3' && s.kind === 'enemy').length;
    const solo = mk(1);
    expect(count(solo)).toBe(4);
    const guards = solo.level.spawns.filter((s) => s.questId === 's3' && s.kind === 'enemy');
    const near = of(solo, 's3', 'stop').map((stop) => guards.filter((g) => Math.abs(g.tx - stop.tx) + Math.abs(g.ty - stop.ty) <= 6).length);
    expect(near.filter((x) => x > 0).length).toBeGreaterThanOrEqual(1);
    for (const n of [2, 3, 6]) expect(count(mk(n))).toBeGreaterThanOrEqual(4);
  });
});

describe('ga phục quái theo đường xe đi, không theo thứ tự sinh (K-318)', () => {
  /** Ga xếp theo đường xe đi: từ chỗ xe tới ga gần nhất theo đường thật, rồi ga gần ga đó nhất. */
  const byRoute = (w: World) => {
    for (let y = 0; y < w.grid.h; y++) for (let x = 0; x < w.grid.w; x++) if (!w.grid.isWall(x, y) && w.grid.get(x, y) !== Tile.Floor) w.grid.set(x, y, Tile.Floor);
    let at: { tx: number; ty: number } = of(w, 's3', 'cart')[0]!;
    const left = [...of(w, 's3', 'stop')];
    const out: { stop: Spawn; lead: number }[] = [];
    while (left.length) {
      const d = left.map((s) => ({ s, n: route(w, at, s).length })).sort((a, b) => a.n - b.n);
      out.push({ stop: d[0]!.s, lead: d[1] ? d[1].n - d[0]!.n : Infinity });
      left.splice(left.indexOf(d[0]!.s), 1);
      at = d[0]!.s;
    }
    return out;
  };

  for (const n of [1, 2, 3, 4, 5, 6])
    it(`${n} bé: quái chờ ở hai ga đầu đường đi, ga cuối trống, kể cả khi thứ tự sinh ngược đường`, () => {
      let reversed = 0;
      let checked = 0;
      for (let seed = 0; seed < 200 && (reversed < 3 || checked < 8); seed++) {
        const w = mk(n, `route${seed}`);
        const order = byRoute(w);
        // Chỉ chấm hạt mà thứ tự theo đường không mập mờ (hai ga cách nhau rõ, đo theo ô).
        if (order.some((o) => o.lead < 8)) continue;
        checked++;
        const spawned = of(w, 's3', 'stop');
        if (spawned.indexOf(order[2]!.stop) < 2) reversed++;
        const guards = of(w, 's3', 'enemy');
        // Mỗi quái tính cho ga gần nó nhất (hai ga ở hai ô kề nhau có thể cùng nằm trong tầm).
        const far = (g: Spawn, s: Spawn) => Math.max(Math.abs(g.tx - s.tx), Math.abs(g.ty - s.ty));
        const home = guards.map((g) => [...spawned].sort((x, y) => far(g, x) - far(g, y))[0]!);
        const counts = order.map((o) => home.filter((h) => h.id === o.stop.id).length);
        expect([counts[0]! > 0, counts[1]! > 0, counts[2]], `hạt route${seed}: ${counts.join('/')}`).toEqual([true, true, 0]);
      }
      expect(checked).toBeGreaterThan(5);
      expect(reversed).toBeGreaterThan(0);
    });
});

describe('xe theo bé trong khoảng 2–9 ô, không máu (AC-103M-2-3)', () => {
  const ROWS = ['##########################', '#........................#', '#.P......................#', '#........................#', '##########################'];
  const flat = () => {
    const lv = parseAsciiLevel('t', 'crystal_mine', 1, ROWS);
    lv.quests = [buildStoryPlans(content, 'coop_mine')[2]!];
    lv.quests[0]!.after = [];
    lv.spawns.push({ id: 'c', kind: 'cart', tx: 3, ty: 2, questId: 's3' }, { id: 'st', kind: 'stop', tx: 23, ty: 2, questId: 's3' });
    return new World(lv, content, { seed: 's', party: party(2), coopQuests: true });
  };
  for (const [tiles, moves] of [[1, false], [2.2, true], [5, true], [8.8, true], [9.2, false], [10, false]] as const)
    it(`bé cách ${tiles} ô → xe ${moves ? 'đi' : 'chờ'}`, () => {
      const w = flat();
      const at = { ...w.cart!.pos };
      for (const i of [0, 1]) put(w, i, { x: at.x + tiles * TILE, y: at.y });
      for (let i = 0; i < 3; i++) (safe(w), w.step(idle(2)));
      expect(w.cart!.pos.x > at.x + 1).toBe(moves);
      expect(w.cart!.hp).toBeUndefined();
    });
});

describe('ngã (AC-103M-2-8)', () => {
  it('một bé rồi cả đội ngã: ghi ray, mốc, ga đã xong và chỗ xe giữ nguyên; không thua', () => {
    const w = mk(2);
    for (const s of switches(w)) use(w, 0, s);
    for (const s of watches(w)) use(w, 1, s);
    escort(w);
    const keep = () => [w.questDone.size, w.quests.map((q) => q.progress), { ...w.cart!.pos }];
    const before = keep();
    for (const who of [[0], [0, 1]]) {
      for (const i of who) {
        const h = w.heroes[i]!;
        h.hp = 0;
        h.setState('down', w.time);
        h.downedUntil = w.time + 100;
      }
      for (let i = 0; i < 60; i++) w.step(idle(2));
      expect(w.heroes.every((h) => w.isUp(h))).toBe(true);
      expect(keep()).toEqual(before);
    }
  });
});

describe('cỡ tin (TECH 3.6)', () => {
  for (const n of [3, 6])
    it(`ảnh đầy đủ ${n} bé dưới trần một tin`, () => {
      const w = mk(n);
      for (const s of switches(w)) use(w, 0, s);
      for (const s of watches(w)) use(w, 1, s);
      escort(w);
      const size = new TextEncoder().encode(JSON.stringify(w.netFull())).length;
      console.log(`[cỡ tin] coop_mine ${n} bé: ${size} byte`);
      expect(size).toBeLessThan(SNAP_CAP);
    });
});
