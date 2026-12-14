// TC-M4MINE-14-3 / TC-M4SWAMP-14-3 · AC-*-14-2: điểm an toàn gần cổng — đường đi ngắn nhất (ô) từ ô exit
// tới trạm an toàn gần nhất phải ≤ ngưỡng. Chỉ đọc bản đồ do bộ sinh tạo, không đổi sim/golden.
import { getContent } from '@/content';
import type { LevelDef } from '../level';
import { Tile } from '../grid';
import { resolveLevel } from '../resolveLevel';

/** Ngưỡng bước (ô) theo PD-457 CHỐT phương án B (≤ 30): h1–h3 cả hai vùng + hạt giống thêm của Mỏ. */
const SAFE_NEAR_EXIT_MAX_STEPS = 30;
/** PD-461 (Mia chốt 14/12): hạt giống thêm của Đầm ≤ 40 bước (max đo được z3m8 = 40), không sửa game/golden. */
const SAFE_NEAR_EXIT_MAX_STEPS_EXTRA_SWAMP = 40;

/** h1–h3 là hạt giống trong TC (số nền June, P6B-HoVe §4); phần sau là hạt giống cố định thêm để phủ rộng. */
const SEEDS = ['h1', 'h2', 'h3', 'q7f2', 'k19a', 'z3m8', 'b42x', 'w0p5', 'n6c1', 'r88d', 'v5t0'] as const;

const EXTRA_COUNT = SEEDS.length - 3;
const content = getContent();

/** BFS 4 hướng trên ô nền (Tile.Floor): không xuyên tường, cửa đóng, cổng cơ chế, nước/hố. -1 = không tới được. */
function stepsExitToSafe(level: LevelDef): number {
  const g = level.grid;
  const exit = level.spawns.find((s) => s.kind === 'exit');
  if (!exit) return -1;
  const safes = new Set(level.spawns.filter((s) => s.kind === 'safe').map((s) => s.ty * g.w + s.tx));
  const dist = new Int32Array(g.w * g.h).fill(-1);
  const start = exit.ty * g.w + exit.tx;
  const queue = [start];
  dist[start] = 0;
  for (let i = 0; i < queue.length; i++) {
    const c = queue[i]!;
    if (safes.has(c)) return dist[c]!;
    const x = c % g.w;
    const y = (c - x) / g.w;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue;
      const n = ny * g.w + nx;
      if (dist[n]! >= 0 || g.get(nx, ny) !== Tile.Floor) continue;
      dist[n] = dist[c]! + 1;
      queue.push(n);
    }
  }
  return -1;
}

describe.each([
  ['TC-M4MINE-14-3', 'crystal_mine'],
  ['TC-M4SWAMP-14-3', 'mist_swamp'],
] as const)('%s · điểm an toàn gần cổng (%s)', (tc, region) => {
  const lvl = content.regionById.get(region)!.levelRange![0];
  const rows = SEEDS.map((seed) => ({ seed, steps: stepsExitToSafe(resolveLevel(content, `gen:${region}:${seed}`, lvl).level) }));

  const check = (subset: typeof rows, max: number) => {
    for (const r of subset) {
      expect(r.steps, `${region} ${r.seed}: không tới được trạm an toàn`).toBeGreaterThanOrEqual(0);
      expect(r.steps, `${region} ${r.seed}: ${r.steps} bước > ${max}`).toBeLessThanOrEqual(max);
    }
  };

  it(`h1–h3: BFS ô exit → trạm an toàn gần nhất ≤ ${SAFE_NEAR_EXIT_MAX_STEPS} bước (PD-457 TẠM, phương án B)`, () => {
    console.log(`${tc} ${region} · ngưỡng ${SAFE_NEAR_EXIT_MAX_STEPS}\n` + rows.map((r) => `  ${r.seed.padEnd(5)} ${r.steps}`).join('\n'));
    check(rows.slice(0, 3), SAFE_NEAR_EXIT_MAX_STEPS);
  });

  // Hạt giống thêm: Mỏ ≤ 30; Đầm ≤ 40 (PD-461 — z3m8 = 40, r88d = 34 đo 14/12). Hạt giống mới > 40 → mở BUG mới.
  const extraMax = region === 'mist_swamp' ? SAFE_NEAR_EXIT_MAX_STEPS_EXTRA_SWAMP : SAFE_NEAR_EXIT_MAX_STEPS;
  it(`${EXTRA_COUNT} hạt giống thêm: ${region === 'mist_swamp' ? `ngưỡng ≤ ${extraMax} bước (PD-461)` : `cùng ngưỡng ≤ ${extraMax} bước`}`, () => {
    check(rows.slice(3), extraMax);
  });

  it('số nền h1–h3 khớp đo tay của QA (P6B-HoVe §4) — cùng định nghĩa đo', () => {
    const base = region === 'crystal_mine' ? [16, 22, 14] : [26, 24, 14];
    expect(rows.slice(0, 3).map((r) => r.steps)).toEqual(base);
  });
});
