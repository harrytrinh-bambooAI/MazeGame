// TECH-101 T4 (K-260101-64): ván mê cung nhận ghế 4–6 khi `WorldOptions.partyCap` mở. AC-101-2-1..2-5, 4-1, 6-1.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { Grid, TILE } from './grid';
import { parseAsciiLevel, type LevelDef } from './level';
import { REGION_MAZE_PARAMS } from './maze/params';
import { partyScaleRow } from './party';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT } from './types';
import { World, type PartySeat, type WorldOptions } from './world';

const content = getContent();
const CLASSES = ['guardian', 'ranger', 'mage', 'guardian', 'ranger', 'mage'] as const;
const LV: Record<string, number> = { forest: 10, crystal_mine: 20, mist_swamp: 30, gear_citadel: 40, sun_moon_castle: 50 };
const seats = (n: number, lv = 10): PartySeat[] => CLASSES.slice(0, n).map((cls) => ({ stats: referenceHeroStats(content, cls, lv), gear: referenceHeroGear(content, cls, lv), petId: null }));
const mk = (level: LevelDef, n: number, opts: Partial<WorldOptions> = {}) => new World(level, content, { seed: 'six', party: seats(n, level.level), partyCap: 6, creepLive: true, classKit: true, foeRespawn: true, ...opts });
const tileKey = (p: { x: number; y: number }) => `${Grid.tileOf(p.x)},${Grid.tileOf(p.y)}`;
/** Ô nền đi tới được từ ô `p` (4 hướng, cửa đang đóng tính là chắn). */
function reach(w: World, p: { x: number; y: number }): Set<string> {
  const seen = new Set([tileKey(p)]);
  const q = [[Grid.tileOf(p.x), Grid.tileOf(p.y)]];
  for (let i = 0; i < q.length; i++)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [x, y] = [q[i]![0]! + dx!, q[i]![1]! + dy!];
      if (w.grid.isSolid(x, y) || seen.has(`${x},${y}`)) continue;
      seen.add(`${x},${y}`);
      q.push([x, y]);
    }
  return seen;
}
/** Quái đứng nhìn thấy `p` và `p` trong tầm đánh của nó. */
const threats = (w: World, p: { x: number; y: number }) => w.enemies.filter((e) => e.alive && Math.hypot(p.x - e.pos.x, p.y - e.pos.y) <= e.def.attack.triggerTiles * TILE && w.grid.lineOfSight(p.x, p.y, e.pos.x, e.pos.y)).map((e) => e.uid);
/** Chỗ hỏng của một màn: ô đặc, đè nhau, khác vùng nền với chỗ 0, chỗ 3..5 bị quái đánh tới mà chỗ 0 thì không. */
function spotProblems(w: World): string[] {
  const out: string[] = [];
  const room = reach(w, w.heroes[0]!.pos);
  const atStart = new Set(threats(w, w.heroes[0]!.checkpoint));
  w.heroes.forEach((h, i) => {
    if (w.grid.isSolid(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y))) out.push(`chỗ ${i} trong tường`);
    if (!room.has(tileKey(h.pos))) out.push(`chỗ ${i} không đi tới chỗ 0`);
    for (let b = i + 1; b < w.heroes.length; b++) if (Math.hypot(h.pos.x - w.heroes[b]!.pos.x, h.pos.y - w.heroes[b]!.pos.y) <= TILE * 0.4) out.push(`chỗ ${i}-${b} đè nhau`);
    if (i >= 3) for (const uid of threats(w, h.pos)) if (!atStart.has(uid)) out.push(`chỗ ${i} trong tầm quái ${uid} mà chỗ 0 thì không`);
  });
  return out;
}

describe('ghế 4–6 trong mê cung (T4)', () => {
  it.each(Object.keys(REGION_MAZE_PARAMS))('%s × 20 hạt giống × 4, 5, 6 bé: đủ ghế, không trong tường, không đè nhau, không thêm quái trong tầm, cùng vùng nền', (region) => {
    for (const n of [4, 5, 6])
      for (let s = 0; s < 20; s++) {
        const w = mk(resolveLevel(content, `gen:${region}:six-${s}`, LV[region]!, undefined, n).level, n);
        expect(w.heroes.map((h) => h.seat), `${n}/${s}`).toEqual([...Array(n).keys()]);
        expect(w.partyN).toBe(n);
        expect(w.scale).toBe(partyScaleRow(content.combat, n));
        expect(spotProblems(w), `${region} n=${n} seed=${s}`).toEqual([]);
      }
  }, 400_000);

  it('lối một ô: 6 bé vẫn mỗi người một chỗ, đi tới được', () => {
    const w = mk(parseAsciiLevel('t', 'forest', 1, ['###########', '#....P....#', '###########']), 6);
    expect(spotProblems(w)).toEqual([]);
  });

  it('trần theo tuỳ chọn: 4 / 5 cắt đúng, addSeat ném lỗi khi đầy; kẹp 3..6; vắng cờ vẫn 3', () => {
    const level = resolveLevel(content, 'gen:forest:cap', 10, undefined, 6).level;
    for (const cap of [4, 5]) {
      const w = mk(level, 6, { partyCap: cap });
      expect(w.heroes).toHaveLength(cap);
      expect(() => w.addSeat(seats(1)[0]!)).toThrow(new RegExp(`đủ ${cap} chỗ`));
    }
    expect(mk(level, 6, { partyCap: 9 }).heroes).toHaveLength(6);
    expect(mk(level, 6, { partyCap: 1 }).heroes).toHaveLength(3);
    expect(mk(level, 6, { partyCap: undefined, party6: true }).heroes).toHaveLength(3);
  });

  it('bé vào giữa ván thành 4, 5, 6: quái đang sống giữ số, quái sinh sau theo hàng mới, bé đang chơi không đổi, chỗ mới hợp lệ', () => {
    const w = mk(resolveLevel(content, 'gen:forest:mid', 10, undefined, 3).level, 3);
    const alive = w.enemies.map((e) => `${e.uid}:${e.maxHp}:${e.atk}`);
    const before = w.heroes.map((h) => `${h.pos.x},${h.pos.y},${h.hp}`);
    for (let i = 3; i < 6; i++) {
      expect(w.addSeat(seats(6)[i]!)).toBe(i);
      expect(w.scale).toBe(partyScaleRow(content.combat, i + 1));
    }
    expect(w.enemies.map((e) => `${e.uid}:${e.maxHp}:${e.atk}`)).toEqual(alive);
    expect(w.heroes.slice(0, 3).map((h) => `${h.pos.x},${h.pos.y},${h.hp}`)).toEqual(before);
    expect(spotProblems(w)).toEqual([]);
  });

  it('một bé ghế 6 nhặt chìa: cả đội được tính đúng một chìa', () => {
    const w = mk(parseAsciiLevel('t', 'forest', 1, ['##########', '#.P....K.#', '#........#', '##########']), 6);
    const key = w.keysOnGround[0]!;
    w.heroes[5]!.pos = { x: Grid.center(key.tx), y: Grid.center(key.ty) };
    w.step(w.heroes.map(() => NO_INPUT));
    expect(w.keysOnGround).toHaveLength(0);
    expect(w.heroes.reduce((s, h) => s + h.keys, 0)).toBe(1);
  });

  it('6 bé, hai bạn cùng đỡ một bé ngã: dậy đúng một lần, đúng giờ và máu của hàng 6', () => {
    const w = mk(parseAsciiLevel('t', 'forest', 1, ['##########', '#...P....#', '##########']), 6);
    const row = partyScaleRow(content.combat, 6);
    const h = w.heroes[5]!;
    h.hp = 0;
    h.setState('down', w.time);
    h.downedUntil = w.time + row.downedMs;
    for (const i of [3, 4]) w.heroes[i]!.pos = { ...h.pos };
    let ups = 0;
    let ticks = 0;
    while (h.state === 'down' && ticks < 600) {
      w.step(w.heroes.map((_, i) => (i === 3 || i === 4 ? { ...NO_INPUT, revive: true } : NO_INPUT)));
      ups += w.drainEvents().filter((e) => e.type === 'heroRevived').length;
      ticks++;
    }
    expect(ups).toBe(1);
    expect(h.hp).toBe(Math.round(h.maxHp * row.reviveHpPct));
    expect(ticks * (1000 / 60)).toBeGreaterThanOrEqual(row.reviveChannelMs - 20);
    expect(ticks * (1000 / 60)).toBeLessThan(row.reviveChannelMs + 100);
  });

  it('ván 1–3 bé: mở trần 6 hay không vẫn giống từng bit', () => {
    const run = (n: number, partyCap: number | undefined) => {
      const w = mk(resolveLevel(content, 'gen:crystal_mine:same', 20, undefined, n).level, n, { partyCap });
      const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
      const h = createHash('sha256');
      for (let t = 1; t <= 1200; t++) {
        w.step(bots.map((b) => b.input()));
        w.drainEvents();
        if (t % 120 === 0) h.update(JSON.stringify([w.rng.state, w.heroes.map((x) => [x.pos, x.hp]), w.netFull()]));
      }
      return h.digest('hex');
    };
    for (const n of [1, 2, 3]) expect(run(n, 6), `n=${n}`).toBe(run(n, undefined));
  }, 400_000);
});

// PD-917 / PD-921: không nới hành lang cửa khoá, không đổi bộ sinh; đạt khi bot đi hết đường và không bé nào kẹt quá 10 giây.
describe('bot đi hết đường (AC-101-2-3)', () => {
  const STUCK_TICKS = 600; // 10 s
  // Bé đã tới lối thoát thì đứng chờ đội (bot đẩy nhẹ vào tâm ô): không tính là kẹt. Đầm 13,3 s trước đây là chỗ này (K-260101-92).
  // Thành Cổ chưa đưa vào: một bé đã mất 13 phút, đội đông quá hạn 15 phút của bài; đo riêng ở K-260101-92.
  it.each(['forest', 'crystal_mine', 'mist_swamp'])('%s: 4, 5, 6 bé cùng tới lối thoát, không bé nào đẩy cần quá 10 giây mà đứng yên', (region) => {
    for (const n of [4, 5, 6]) {
      const w = mk(resolveLevel(content, `gen:${region}:six-bot`, LV[region]!, undefined, n).level, n, { seed: 'six-bot', castRefund: true });
      const bots = w.heroes.map((_, i) => new Bot(w, { chests: false }, i));
      const anchor = w.heroes.map((h) => ({ x: h.pos.x, y: h.pos.y, t: 0 }));
      let worst = 0;
      let exit = false;
      let t = 0;
      for (; t < 54_000 && !exit; t++) {
        const inputs = bots.map((b) => b.input());
        w.step(inputs);
        exit = w.drainEvents().some((e) => e.type === 'exitReached') && w.allAtExit();
        w.heroes.forEach((h, i) => {
          const a = anchor[i]!;
          const waiting = w.exits.some((e) => Math.hypot((e.tx + 0.5) * TILE - h.pos.x, (e.ty + 0.5) * TILE - h.pos.y) <= TILE * 0.95 + h.radius); // cùng tầm với allAtExit
          const pushing = w.isUp(h) && !waiting && (inputs[i]!.mx !== 0 || inputs[i]!.my !== 0);
          if (!pushing || Math.hypot(h.pos.x - a.x, h.pos.y - a.y) > TILE / 2) anchor[i] = { x: h.pos.x, y: h.pos.y, t };
          else worst = Math.max(worst, t - a.t);
        });
      }
      if (process.env['SIX_LOG']) console.log(`ROAD ${region} n=${n} exit=${exit} phút=${(t / 3600).toFixed(1)} đứng yên lâu nhất=${(worst / 60).toFixed(1)}s`);
      expect(exit, `${region} n=${n}`).toBe(true);
      expect(worst, `${region} n=${n}`).toBeLessThanOrEqual(STUCK_TICKS);
    }
  }, 2_700_000); // Đầm 4–6 bé mất khoảng 20 phút khi máy tải
});
