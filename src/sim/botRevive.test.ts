// K-260101-113: bạn ngã đúng ranh 12 ô (đường chim bay) mà đường đi vòng ra xa hơn → bot từng đi qua đi lại, không bao giờ tới.
import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { TILE, Tile } from './grid';
import { REVIVE_RANGE } from './party';
import { resolveLevel } from './resolveLevel';
import type { HeroInput } from './types';
import { World } from './world';

const content = buildContent(RAW_CONTENT);
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
type T = { tx: number; ty: number };
const px = (t: T) => ({ x: t.tx * TILE + TILE / 2, y: t.ty * TILE + TILE / 2 });
const far = (a: T, b: T) => Math.hypot(a.tx - b.tx, a.ty - b.ty);

function build(region: string, seed: string) {
  const w = new World(resolveLevel(content, `gen:${region}:${seed}`, 10, undefined, 2).level, content, { seed: 's', party: Array.from({ length: 5 }, () => ({ stats: referenceHeroStats(content, 'guardian', 10) })) });
  for (const e of w.enemies) (e.hp = 0), (e.state = 'dead');
  w.step(w.heroes.map(() => idle)); // cửa nhật / nguyệt đóng từ bước đầu: tìm đường sau đó
  w.drainEvents();
  return w;
}

/** Cặp ô (bot, bạn ngã): cách nhau 11–11,9 ô chim bay nhưng đường đi ngắn nhất vòng ra ngoài 14 ô. */
function detours(w: World, want: number): { a: T; b: T; len: number }[] {
  const g = w.grid;
  const out: { a: T; b: T; len: number }[] = [];
  for (let i = 0; i < g.w * g.h && out.length < want; i += 97) {
    const a = { tx: i % g.w, ty: Math.floor(i / g.w) };
    if (g.get(a.tx, a.ty) !== Tile.Floor) continue;
    // BFS từ ô bạn ngã giả định là ngược lại: đi từ `a`, nhớ ô trước.
    const prev = new Map<number, number>([[i, -1]]);
    const q = [i];
    for (let h = 0; h < q.length; h++) {
      const x = q[h]! % g.w;
      const y = Math.floor(q[h]! / g.w);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const n = (y + dy) * g.w + x + dx;
        if (!prev.has(n) && g.get(x + dx, y + dy) === Tile.Floor) prev.set(n, q[h]!), q.push(n);
      }
    }
    for (const n of q) {
      const b = { tx: n % g.w, ty: Math.floor(n / g.w) };
      if (far(a, b) < 11 || far(a, b) > 11.9) continue;
      let len = 0;
      let out14 = false;
      for (let c = n; c !== -1; c = prev.get(c)!, len++) out14 ||= far({ tx: c % g.w, ty: Math.floor(c / g.w) }, b) > 14;
      if (out14) {
        out.push({ a, b, len });
        break;
      }
    }
  }
  return out;
}

/** Số giây bot chỗ 0 mất để tới tầm cứu; Infinity = không tới trong hạn (gấp 3 lần đi thẳng đường ngắn nhất). */
function rescue(region: string, seed: string, c: { a: T; b: T; len: number }): number {
  const w = build(region, seed);
  const [me, friend] = [w.heroes[0]!, w.heroes[1]!];
  me.pos = px(c.a);
  friend.pos = px(c.b);
  const bot = new Bot(w, { chests: false }, 0);
  const limit = Math.ceil(((c.len * TILE) / me.speed) * 3 * 60) + 300;
  for (let t = 0; t < limit; t++) {
    friend.hp = 0;
    friend.state = 'down';
    friend.downAt = w.time;
    friend.downedUntil = 1e12; // không tự đứng dậy trong lúc đo
    me.iframesUntil = 1e12;
    w.step(w.heroes.map((_, i) => (i === 0 ? bot.input() : idle)));
    w.drainEvents();
    if (Math.hypot(me.pos.x - friend.pos.x, me.pos.y - friend.pos.y) <= REVIVE_RANGE) return t / 60;
  }
  return Infinity;
}

describe('K-260101-113 bot tới cứu bạn ở ranh 12 ô', () => {
  it.each(['gear_citadel', 'sun_moon_castle'].flatMap((r) => ['next1', 'a', 'b', 'c'].map((s) => [r, s] as const)))('%s %s', { timeout: 300_000 }, (region, seed) => {
    const cases = detours(build(region, seed), 4);
    expect(cases.length).toBeGreaterThan(0);
    const got = cases.map((c) => `(${c.a.tx},${c.a.ty})→(${c.b.tx},${c.b.ty}) ${c.len} ô: ${rescue(region, seed, c).toFixed(1)} s`);
    process.stdout.write(`REV ${region} ${seed} ${got.join(' · ')}\n`);
    expect(got.filter((x) => x.includes('Infinity'))).toEqual([]);
  });
});
