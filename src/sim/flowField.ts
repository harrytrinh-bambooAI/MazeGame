// Trường dòng chảy: khoảng cách (số bước) từ mọi ô tới ô mục tiêu. Mọi quái dùng chung một trường
// → tìm đường cho cả đàn chỉ tốn 1 lần BFS mỗi khi người chơi đổi ô.
import { Grid, TILE } from './grid';

const UNREACHED = 0xffff;
const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;

export class FlowField {
  private dist: Uint16Array;
  private queue: Int32Array;
  targetTx = -1;
  targetTy = -1;

  constructor(
    private grid: Grid,
    private maxDist = 40,
  ) {
    this.dist = new Uint16Array(grid.w * grid.h);
    this.queue = new Int32Array(grid.w * grid.h);
  }

  private readonly t1x = [0];
  private readonly t1y = [0];
  private keyX: number[] = [];
  private keyY: number[] = [];

  /** Một đích — giữ cho mã cũ (cơ chế, cửa mở). Đội nhiều anh hùng dùng `setTargets`. */
  update(tx: number, ty: number, force = false): void {
    this.t1x[0] = tx;
    this.t1y[0] = ty;
    this.setTargets(this.t1x, this.t1y, 1, force);
  }

  /**
   * Nhiều đích (đội): BFS nhiều nguồn → mỗi ô giữ khoảng cách tới anh hùng GẦN NHẤT theo đường đi thật (mỗi nguồn lan tối đa `maxDist`).
   * Tốn cỡ một BFS (mỗi ô vào hàng đợi đúng một lần), chỉ tính lại khi tập ô đích đổi (hoặc ép buộc). 1 đích = giống hệt trước đây.
   */
  setTargets(xs: ArrayLike<number>, ys: ArrayLike<number>, n: number, force = false): void {
    if (!force && n === this.keyX.length) {
      let same = true;
      for (let i = 0; i < n; i++) if (xs[i] !== this.keyX[i] || ys[i] !== this.keyY[i]) same = false;
      if (same) return;
    }
    this.keyX.length = n;
    this.keyY.length = n;
    for (let i = 0; i < n; i++) {
      this.keyX[i] = xs[i]!;
      this.keyY[i] = ys[i]!;
    }
    this.targetTx = n > 0 ? xs[0]! : -1;
    this.targetTy = n > 0 ? ys[0]! : -1;
    const { w, h } = this.grid;
    this.dist.fill(UNREACHED);
    let head = 0;
    let tail = 0;
    for (let i = 0; i < n; i++) {
      const tx = xs[i]!;
      const ty = ys[i]!;
      if (this.grid.isSolid(tx, ty)) continue;
      const si = ty * w + tx;
      if (this.dist[si] !== UNREACHED) continue;
      this.dist[si] = 0;
      this.queue[tail++] = si;
    }
    while (head < tail) {
      const cur = this.queue[head++]!;
      const cx = cur % w;
      const cy = (cur - cx) / w;
      const d = this.dist[cur]!;
      if (d >= this.maxDist) continue;
      for (let i = 0; i < 4; i++) {
        const nx = cx + DIRS[i]![0];
        const ny = cy + DIRS[i]![1];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || this.grid.isSolid(nx, ny)) continue;
        const ni = ny * w + nx;
        if (this.dist[ni] !== UNREACHED) continue;
        this.dist[ni] = d + 1;
        this.queue[tail++] = ni;
      }
    }
  }

  distanceAt(tx: number, ty: number): number {
    if (tx < 0 || ty < 0 || tx >= this.grid.w || ty >= this.grid.h) return Infinity;
    const d = this.dist[ty * this.grid.w + tx]!;
    return d === UNREACHED ? Infinity : d;
  }

  /** Điểm (px) của ô kế tiếp nên đi tới từ vị trí (px); null nếu không có đường. */
  nextStep(px: number, py: number): { x: number; y: number } | null {
    const tx = Grid.tileOf(px);
    const ty = Grid.tileOf(py);
    let best = this.distanceAt(tx, ty);
    let bx = -1;
    let by = -1;
    for (const [dx, dy] of DIRS) {
      const nx = tx + dx;
      const ny = ty + dy;
      // Không cắt góc chéo qua tường.
      if (dx && dy && (this.grid.isSolid(tx + dx, ty) || this.grid.isSolid(tx, ty + dy))) continue;
      const d = this.distanceAt(nx, ny) + (dx && dy ? 0.4 : 0);
      if (d < best) {
        best = d;
        bx = nx;
        by = ny;
      }
    }
    return bx < 0 ? null : { x: bx * TILE + TILE / 2, y: by * TILE + TILE / 2 };
  }
}
