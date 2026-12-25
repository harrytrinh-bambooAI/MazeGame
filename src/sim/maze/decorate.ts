// Móc mở rộng bộ sinh mê cung theo vùng: module vùng nhận bối cảnh đã sinh (ô lớn, chặng, cửa khóa, lối nối)
// để đổi cửa khóa thành khóa cơ chế (công tắc, cầu, gương…) và rải địa hình/bẫy riêng. Validator vẫn kiểm cuối.
import type { Rng } from '@/core/rng';
import type { Grid } from '../grid';
import type { Spawn, SpawnKind } from '../level';

type Cell = number;

export interface MazeCtx {
  rng: Rng;
  grid: Grid;
  cellSize: number;
  /** Cạnh phần nền của ô lớn (cellSize − 1). */
  inner: number;
  cols: number;
  rows: number;
  start: Cell;
  exit: Cell;
  /** Góc trên-trái phần nền của ô lớn. */
  ox(c: Cell): number;
  oy(c: Cell): number;
  center(c: Cell): [number, number];
  adj: Set<Cell>[];
  /** Chặng của ô lớn (tăng 1 sau mỗi cửa khóa). */
  zone: Int32Array;
  mainPath: Cell[];
  onMain: Set<Cell>;
  /** Cửa khóa trên tuyến chính theo thứ tự + chìa của nó (ở chặng trước). */
  locks: { edge: [Cell, Cell]; door: Spawn; key: Spawn }[];
  /** Lối nối thường (không phải cửa, không phải phòng gộp) giữa hai ô lớn. */
  openings: { a: Cell; b: Cell; tiles: [number, number][] }[];
  spawns: Spawn[];
  /** Ô (tx,ty) đã có vật. */
  used: Set<string>;
  /** Ô lớn đã có vật đặt giữa (xuất phát, lối thoát, chìa, rương, nhiệm vụ). */
  reserved: Set<Cell>;
  /** Ô lớn có việc bắt buộc/nhiệm vụ (xuất phát, lối thoát, chìa, vật & quái canh nhiệm vụ) — không được chặn sau cơ chế tùy chọn. */
  important: Set<Cell>;
  add(kind: SpawnKind, tx: number, ty: number, extra?: Partial<Spawn>): Spawn;
  remove(s: Spawn): void;
  /** Ô nền trống trong ô lớn. */
  freeTiles(c: Cell): [number, number][];
  level: number;
  /** Nhân mật độ hazard theo số người (`partyScale.hazardRateMul`; một mình = 1). */
  hazardMul: number;
}

/** Đầm: bán kính sáng đèn tín hiệu cam (ô) — world.ts dùng làm nguồn sáng tĩnh (xuyên sương); để ở đây vì tệp này không kéo world (tránh vòng import). */
export const SIGNAL_RADIUS = 2.5;

export type MazeDecorator = (ctx: MazeCtx) => void;

const DECORATORS = new Map<string, MazeDecorator[]>();

/** Nhiều bộ trang trí cho một vùng chạy lần lượt (cơ chế khóa trước, bẫy chu kỳ sau). */
export function registerMazeDecorator(regionId: string, fn: MazeDecorator) {
  DECORATORS.set(regionId, [...(DECORATORS.get(regionId) ?? []), fn]);
}

export function mazeDecorator(regionId: string): MazeDecorator | undefined {
  const list = DECORATORS.get(regionId);
  return list?.length ? (ctx) => list.forEach((fn) => fn(ctx)) : undefined;
}
