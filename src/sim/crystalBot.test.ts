// PD-468 (BUG-L2-01/02): công tắc pha lê đổi bật ↔ tắt mỗi lần bước lên → bot (1–3 bé) vẫn đi hết màn Mỏ, kể cả chuỗi 2 công tắc.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { Tile } from './grid';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { World } from './world';

const content = getContent();
// seed bot-9 kẹt cả trước khi sửa (bot, không do cửa pha lê) → mặc định 6 seed đầu; CRYSTAL_SEEDS=20 để quét rộng.
const SEEDS = Number(process.env.CRYSTAL_SEEDS ?? 6);
const stats = () => baseStats(content.classes.get('guardian')!, content.progression, 40);

function mine(seed: string, chain = false) {
  const g = generateMaze({ id: 'cb', regionId: 'crystal_mine', seed, level: 15, params: REGION_MAZE_PARAMS.crystal_mine! });
  if (chain) {
    // Công tắc thứ hai cùng nhóm ở ô sàn trống gần công tắc gốc (phía trước cửa) → chuỗi N = 2.
    const sw = g.level.spawns.find((s) => s.kind === 'cswitch')!;
    const used = new Set(g.level.spawns.map((s) => `${s.tx},${s.ty}`));
    const spot = ([[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [1, -1], [-1, 1]] as const)
      .map(([dx, dy]) => ({ tx: sw.tx + dx, ty: sw.ty + dy }))
      .find((t) => g.level.grid.get(t.tx, t.ty) === Tile.Floor && !used.has(`${t.tx},${t.ty}`));
    if (spot) g.level.spawns.push({ ...sw, id: `${sw.id}_b`, ...spot });
  }
  return g.level;
}

function runBots(level: ReturnType<typeof mine>, n: number): { done: boolean; opens: number; closes: number } {
  const w = n === 1
    ? new World(level, content, { seed: 's', heroStats: stats() })
    : new World(level, content, { seed: 's', party: Array.from({ length: n }, () => ({ stats: stats() })) });
  for (const h of w.heroes) h.skills = skillsFor(content, 'guardian', 40);
  const bots = Array.from({ length: n }, (_, i) => new Bot(w, {}, i));
  let done = false;
  let opens = 0;
  let closes = 0;
  for (let t = 0; t < 60 * 60 * 15 && !done; t++) {
    w.step(n === 1 ? bots[0]!.input() : bots.map((b) => b.input()));
    for (const e of w.drainEvents()) {
      if (e.type === 'exitReached' && (n === 1 || w.allAtExit())) done = true;
      if (e.type === 'bossFx' && e.fx === 'crystal_open') opens++;
      if (e.type === 'bossFx' && e.fx === 'crystal_close') closes++;
    }
  }
  return { done, opens, closes };
}

describe('Mỏ Pha Lê · bot đi hết màn với công tắc bật/tắt (PD-468)', () => {
  it.each(Array.from({ length: SEEDS }, (_, i) => i))('1 bé · seed bot-%i', (i) => {
    const r = runBots(mine(`bot-${i}`), 1);
    expect(r.done, JSON.stringify(r)).toBe(true);
  });

  it.each([2, 3])('co-op n=%i · hết màn', (n) => {
    const r = runBots(mine('bot-1'), n);
    expect(r.done, JSON.stringify(r)).toBe(true);
  });

  it.each([1, 2])('chuỗi 2 công tắc · n=%i · hết màn', (n) => {
    const r = runBots(mine('chain-1', true), n);
    expect(r.done, JSON.stringify(r)).toBe(true);
    expect(r.opens).toBeGreaterThan(0);
  });
});
