// Màn ngắn của Đợt 2 (ý tưởng D2 · B1 · B3): KHÔNG đụng bộ sinh mê cung cũ (`generate.ts`) — seed/thông số cũ cho đúng màn cũ.
// - "Nhanh" (`quick:<vùng>:<seed>`): mê cung thường nhưng 4×4 ô lớn, 1 cửa khóa, 1 rương, ít quái → ≈ 1–3 phút.
// - Đường Đua Ánh Sáng (`race:<vùng>:<đường>`): hành lang rắn bò rộng 3 ô, cột chắn lẻ, không quái; đường cố định theo
//   (vùng, số đường) để bóng ma lần chạy trước khớp đúng đường.
// - Hành lang bẫy nhịp (`race:<vùng>:<đường>|t=trap`): cùng hành lang, thêm hàng gai chắn hết bề ngang bật theo sóng (canh nhịp mà qua).
import { Rng } from '@/core/rng';
import { Grid, TILE, Tile } from '../grid';
import type { LevelDef, Spawn, SpawnKind } from '../level';
import { validateLevel } from '../validate';
import type { MazeGenParams } from './params';
import type { RaceKind } from '@/domain/race';
import { CART_LANES, CART_ROWS, cartParMs } from '../mechanisms/cartrun';

/** Tốc độ tham chiếu (px/s) để tính thời gian chuẩn của đường (anh hùng cơ bản 200–215). */
const PAR_SPEED = 200;

export { QUICK_GOAL_MS, RACE_TRACKS, raceMedal, type RaceKind } from '@/domain/race';

/** Thông số mê cung "Nhanh" suy ra từ thông số vùng: 4×4 ô lớn, 1 khóa, 1 rương, quái thưa và nhóm nhỏ. */
export function quickMazeParams(base: MazeGenParams): MazeGenParams {
  return {
    ...base,
    size: base.cellSize * 4 + 1,
    locks: 1,
    chests: 1,
    loopChance: Math.min(0.5, base.loopChance + 0.1),
    enemyCellChance: base.enemyCellChance * 0.6,
    groupSize: [1, Math.max(1, base.groupSize[0])],
  };
}

export interface RaceTrack {
  level: LevelDef;
  kind: RaceKind;
  /** Số ô của đường ngắn nhất xuất phát → đích. */
  pathTiles: number;
  /** Thời gian chuẩn (ms) ở tốc độ tham chiếu — dùng chia huy chương. */
  parMs: number;
}

export interface RaceOptions {
  id: string;
  regionId: string;
  /** Số đường (1..RACE_TRACKS) hoặc chuỗi bất kỳ — cùng giá trị cho cùng đường. */
  track: string;
  level: number;
  kind: RaceKind;
}

/**
 * Hành lang rắn bò: `lanes` làn ngang rộng 3 ô, ngăn bởi tường 1 ô, lối rẽ 3 ô xen kẽ hai đầu.
 * Làn chẵn đi trái → phải, làn lẻ phải → trái. Đường đua: 1–3 cột lẻ mỗi làn (luôn chừa ≥ 2 ô).
 * Hành lang bẫy: hàng gai 3 ô mỗi 5–6 ô, lệch pha 400 ms nối nhau thành "sóng"; điểm an toàn ở đầu mỗi làn.
 */
export function generateRaceTrack(opts: RaceOptions): RaceTrack {
  if (opts.kind === 'cart') return generateCartTrack(opts);
  const rng = new Rng(`race:${opts.regionId}:${opts.track}:${opts.kind}`);
  const trap = opts.kind === 'trap';
  const lanes = trap ? rng.int(3, 4) : rng.int(3, 5);
  const laneLen = rng.int(18, 26);
  const W = laneLen + 2;
  const H = lanes * 4 + 1;
  const grid = new Grid(W, H);
  grid.tiles.fill(Tile.Wall);
  const laneY = (i: number) => 1 + i * 4;
  for (let i = 0; i < lanes; i++) {
    for (let y = laneY(i); y < laneY(i) + 3; y++) for (let x = 1; x <= laneLen; x++) grid.set(x, y, Tile.Floor);
    if (i < lanes - 1) {
      // Lối rẽ xuống làn sau: đầu phải khi làn chẵn, đầu trái khi làn lẻ.
      const x0 = i % 2 === 0 ? laneLen - 2 : 1;
      for (let x = x0; x < x0 + 3; x++) grid.set(x, laneY(i) + 3, Tile.Floor);
    }
  }
  const spawns: Spawn[] = [];
  const counters: Record<string, number> = {};
  const add = (kind: SpawnKind, tx: number, ty: number, extra: Partial<Spawn> = {}) => {
    const n = (counters[kind] = (counters[kind] ?? 0) + 1);
    spawns.push({ id: `${kind}${n}`, kind, tx, ty, ...extra });
  };
  add('hero', 2, laneY(0) + 1);
  add('safe', 2, laneY(0) + 1);
  const last = lanes - 1;
  add('exit', last % 2 === 0 ? laneLen - 1 : 2, laneY(last) + 1);

  // Vùng giữa làn (tránh 4 ô mỗi đầu: chỗ rẽ, xuất phát, đích).
  const midX = (i: number) => {
    const xs: number[] = [];
    for (let x = 5; x <= laneLen - 4; x++) xs.push(x);
    return i % 2 === 0 ? xs : xs.reverse(); // theo chiều chạy
  };
  let wave = 0;
  for (let i = 0; i < lanes; i++) {
    if (trap) {
      if (i > 0) add('safe', i % 2 === 0 ? 2 : laneLen - 1, laneY(i) + 1);
      const xs = midX(i);
      for (let k = rng.int(0, 1); k < xs.length; k += rng.int(5, 6)) {
        const x = xs[k]!;
        const phaseMs = (wave++ % 8) * 400; // chu kỳ bẫy 3200 ms → 8 nhịp
        for (let dy = 0; dy < 3; dy++) add('spike', x, laneY(i) + dy, { phaseMs });
      }
    } else {
      const xs = rng.shuffle(midX(i));
      const used = new Set<number>();
      const count = rng.int(1, 3);
      for (const x of xs) {
        if (used.size >= count) break;
        if (used.has(x) || used.has(x - 1) || used.has(x + 1)) continue;
        used.add(x);
        grid.set(x, laneY(i) + rng.int(0, 2), Tile.Wall);
      }
    }
  }

  const level: LevelDef = { id: opts.id, regionId: opts.regionId, level: opts.level, grid, spawns };
  const report = validateLevel(level);
  if (!report.ok) throw new Error(`Đường đua lỗi ${opts.id}: ${report.errors.join('; ')}`);
  return { level, kind: opts.kind, pathTiles: report.pathToExit, parMs: Math.round(((report.pathToExit * TILE) / PAR_SPEED) * 1000) };
}

/**
 * 🛤️ Xe mỏ tốc hành (US-RACE-07): ray thẳng 3 làn (ô y 1·3·5, cách 2 ô), xe xuất phát làn giữa ở ô x 2, đích ở cuối làn giữa.
 * Đá chắn theo cụm cách nhau 5–10 ô, mỗi cụm chắn 1–2 làn (KHÔNG bao giờ cả 3 → luôn có làn trống); pha lê ở một làn trống
 * của khoảng 60 % cụm. Đường sau dài hơn, cụm dày hơn. Cố định theo (vùng, đường) → bóng ma khớp đúng đường.
 */
export function generateCartTrack(opts: RaceOptions): RaceTrack {
  const rng = new Rng(`race:${opts.regionId}:${opts.track}:cart`);
  const n = Math.max(1, Math.min(3, Number(opts.track) || 1));
  const W = [70, 84, 98][n - 1]! + rng.int(0, 6);
  const grid = new Grid(W, CART_ROWS);
  grid.tiles.fill(Tile.Wall);
  for (let y = 1; y < CART_ROWS - 1; y++) for (let x = 1; x < W - 1; x++) grid.set(x, y, Tile.Floor);
  const mid = CART_LANES[1];
  const finish = W - 3;
  const spawns: Spawn[] = [
    { id: 'hero1', kind: 'hero', tx: 2, ty: mid },
    { id: 'safe1', kind: 'safe', tx: 2, ty: mid },
    { id: 'exit1', kind: 'exit', tx: finish, ty: mid },
    { id: 'cartrun1', kind: 'cartrun', tx: 2, ty: mid, data: { finish } },
  ];
  const [gapMin, gapMax] = ([[7, 10], [6, 9], [5, 8]] as const)[n - 1]!;
  let rocks = 0;
  let gems = 0;
  for (let x = 10; x <= finish - 6; x += rng.int(gapMin, gapMax)) {
    const lanes = rng.shuffle([0, 1, 2]);
    const count = n === 1 ? 1 : rng.int(1, 2);
    for (const l of lanes.slice(0, count)) spawns.push({ id: `cartrock${++rocks}`, kind: 'cartrock', tx: x, ty: CART_LANES[l]! });
    if (rng.chance(0.6)) spawns.push({ id: `cartgem${++gems}`, kind: 'cartgem', tx: x, ty: CART_LANES[lanes[count]!]! });
  }
  const level: LevelDef = { id: opts.id, regionId: opts.regionId, level: opts.level, grid, spawns };
  const report = validateLevel(level);
  if (!report.ok) throw new Error(`Đường xe mỏ lỗi ${opts.id}: ${report.errors.join('; ')}`);
  return { level, kind: 'cart', pathTiles: finish - 2, parMs: cartParMs((finish - 2) * TILE) };
}
