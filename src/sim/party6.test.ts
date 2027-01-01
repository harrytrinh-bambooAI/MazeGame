// 0.9.2b (K-251229-356) · US-092-11 / PD-521, PD-538: cờ `party6` cho World. Làng chung nhận tới 6 bé; ván chiến đấu vẫn ≤ 3;
// cờ tắt (hoặc ván ≤ 3 bé) = giống từng bit như 0.9.1.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { Grid, TILE } from './grid';
import { MAX_PARTY, MAX_VILLAGE_PARTY, partyScaleRow } from './party';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT, type HeroInput } from './types';
import { World, type PartySeat } from './world';

const content = getContent();
const CLASSES = ['guardian', 'ranger', 'mage', 'guardian', 'ranger', 'mage'] as const;
const seats = (n: number): PartySeat[] => CLASSES.slice(0, n).map((cls) => ({ stats: referenceHeroStats(content, cls, 10), gear: referenceHeroGear(content, cls, 10), petId: null }));
const village = (n: number, party6?: boolean) => new World(resolveLevel(content, 'village', 10, undefined, n).level, content, { seed: 'p6', party: seats(n), ...(party6 === undefined ? {} : { party6 }) });
const forest = (n: number, party6?: boolean) => new World(resolveLevel(content, 'forest_01', 1).level, content, { seed: 'p6', party: seats(n), ...(party6 === undefined ? {} : { party6 }) });

const hash = (w: World) =>
  createHash('sha256')
    .update(JSON.stringify({ r: w.rng.state, t: w.tick, n: w.partyN, h: w.heroes.map((h) => [h.seat, h.pos, h.hp, h.mana, h.state]), e: w.enemies.map((e) => [e.uid, e.pos, e.hp, e.state]), f: w.netFull() }))
    .digest('hex');
function runBots(w: World, ticks: number): string[] {
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  const out: string[] = [];
  for (let i = 1; i <= ticks; i++) {
    w.step(bots.map((b) => b.input()));
    w.drainEvents();
    if (i % 300 === 0) out.push(hash(w));
  }
  return out;
}
const walk = (n: number, tick: number): HeroInput[] => Array.from({ length: n }, (_, i) => ({ ...NO_INPUT, mx: Math.cos((i * Math.PI) / 3 + tick / 90), my: Math.sin((i * Math.PI) / 3 + tick / 90) }));

describe('World cờ party6 (US-092-11)', () => {
  it('làng chung, cờ bật: dựng đủ 6 bé (chỗ 0..5), đi được, thang partyScale hàng "6" (TECH-101 T3; làng không có quái)', () => {
    const w = village(6, true);
    expect(MAX_VILLAGE_PARTY).toBe(6);
    expect(w.heroes.map((h) => h.seat)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(w.partyN).toBe(6);
    expect(w.scale).toBe(partyScaleRow(content.combat, 6));
    const start = w.heroes.map((h) => ({ ...h.pos }));
    for (let i = 0; i < 120; i++) w.step(walk(6, i));
    w.heroes.forEach((h, i) => expect(Math.hypot(h.pos.x - start[i]!.x, h.pos.y - start[i]!.y), `chỗ ${i}`).toBeGreaterThan(0));
    expect(Object.keys(w.netFull().h ?? {})).toHaveLength(6);
  });

  it('làng chung, cờ bật: 6 bé xuất phát ở 6 chỗ khác nhau, chỗ 3..5 mỗi bé một ô riêng, ô đi được (K-367)', () => {
    for (const w of [village(6, true), (() => { const v = village(3, true); for (let s = 3; s < 6; s++) v.addSeat(seats(6)[s]!); return v; })()]) {
      const ps = w.heroes.map((h) => ({ ...h.pos }));
      const tiles = ps.map((p) => `${Grid.tileOf(p.x)},${Grid.tileOf(p.y)}`);
      for (let a = 0; a < 6; a++) {
        expect(w.grid.isSolid(Grid.tileOf(ps[a]!.x), Grid.tileOf(ps[a]!.y)), `chỗ ${a} ô đặc`).toBe(false);
        for (let b = a + 1; b < 6; b++) expect(Math.hypot(ps[a]!.x - ps[b]!.x, ps[a]!.y - ps[b]!.y), `chỗ ${a}-${b}`).toBeGreaterThan(TILE * 0.4);
      }
      expect(new Set(tiles.slice(3)).size).toBe(3);
      for (let s = 3; s < 6; s++) expect(tiles.slice(0, 3)).not.toContain(tiles[s]);
    }
  });

  it('làng chung, cờ bật: addSeat tới 6 chỗ rồi mới ném lỗi', () => {
    const w = village(2, true);
    for (let s = 2; s < 6; s++) expect(w.addSeat(seats(6)[s]!)).toBe(s);
    expect(w.heroes).toHaveLength(6);
    expect(() => w.addSeat(seats(1)[0]!)).toThrow(/đủ 6 chỗ/);
  });

  it('làng chung, cờ TẮT: vẫn cắt 3 bé như 0.9.1 (addSeat ném lỗi ở chỗ thứ 4)', () => {
    const w = village(6);
    expect(w.heroes).toHaveLength(MAX_PARTY);
    expect(() => w.addSeat(seats(1)[0]!)).toThrow(/đủ 3 chỗ/);
  });

  it('vào ván (map chiến đấu), cờ bật: tối đa 3 bé, partyN 3, addSeat không vượt 3', () => {
    const w = forest(6, true);
    expect(w.heroes).toHaveLength(MAX_PARTY);
    expect(w.partyN).toBe(3);
    expect(w.scale).toBe(partyScaleRow(content.combat, 3));
    expect(() => w.addSeat(seats(1)[0]!)).toThrow(/đủ 3 chỗ/);
  });

  it.each([1, 3])('cờ bật mà ≤ 3 bé (rừng %i bé, bot 1800 tick) = giống từng bit cờ tắt', (n) => {
    expect(runBots(forest(n, true), 1800)).toEqual(runBots(forest(n), 1800));
  }, 60_000);

  it('làng 3 bé: cờ bật = giống từng bit cờ tắt', () => {
    const a = village(3, true);
    const b = village(3);
    for (let i = 0; i < 600; i++) {
      a.step(walk(3, i));
      b.step(walk(3, i));
    }
    expect(hash(a)).toBe(hash(b));
  });
});
