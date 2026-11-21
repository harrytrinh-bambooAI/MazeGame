// Lưới ô + va chạm hình tròn với ô đặc (trượt mượt quanh góc) + tầm nhìn.
export const TILE = 64;

export const Tile = {
  Floor: 0,
  Wall: 1,
  /** Cửa đóng — đặc như tường cho tới khi mở. */
  Door: 2,
  /** Chắn bởi cơ chế vùng (cửa pha lê, cầu gãy, tường đổi chỗ…) — đặc, module tự vẽ & tự mở. */
  Gate: 3,
  /** Hố / nước (cầu sập…) — không đi qua được nhưng nhìn và bắn xuyên qua được. */
  Pit: 4,
} as const;
export type TileKind = (typeof Tile)[keyof typeof Tile];

export interface Vec {
  x: number;
  y: number;
}

export class Grid {
  readonly tiles: Uint8Array;

  constructor(
    readonly w: number,
    readonly h: number,
    tiles?: ArrayLike<number>,
  ) {
    this.tiles = new Uint8Array(w * h);
    if (tiles) this.tiles.set(tiles);
  }

  get(tx: number, ty: number): TileKind {
    if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) return Tile.Wall;
    return this.tiles[ty * this.w + tx] as TileKind;
  }

  set(tx: number, ty: number, kind: TileKind): void {
    if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) return;
    this.tiles[ty * this.w + tx] = kind;
  }

  isSolid(tx: number, ty: number): boolean {
    return this.get(tx, ty) !== Tile.Floor;
  }

  /** Chắn tầm nhìn / đạn (hố thì không). */
  blocksSight(tx: number, ty: number): boolean {
    const t = this.get(tx, ty);
    return t !== Tile.Floor && t !== Tile.Pit;
  }

  /** Ô có phải tường thật (không tính cửa) — dùng cho ghép hình tường. */
  isWall(tx: number, ty: number): boolean {
    return this.get(tx, ty) === Tile.Wall;
  }

  static tileOf(px: number): number {
    return Math.floor(px / TILE);
  }

  static center(t: number): number {
    return t * TILE + TILE / 2;
  }

  /**
   * Di chuyển hình tròn (sửa `pos` tại chỗ) rồi đẩy ra khỏi ô đặc theo điểm gần nhất →
   * trượt dọc tường và tự lách qua góc. Chia bước nhỏ để không xuyên tường khi đi nhanh.
   * Trả về true nếu có chạm tường.
   */
  moveCircle(pos: Vec, r: number, dx: number, dy: number, solid?: (tx: number, ty: number) => boolean): boolean {
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / (r * 0.5)));
    let hit = false;
    for (let i = 0; i < steps; i++) {
      pos.x += dx / steps;
      pos.y += dy / steps;
      if (this.resolve(pos, r, solid)) hit = true;
    }
    return hit;
  }

  /** Đẩy hình tròn ra khỏi mọi ô đặc chồng lấn (`solid` = luật ô đặc riêng, vd. anh hùng trên cầu tầng trên). */
  resolve(pos: Vec, r: number, solid?: (tx: number, ty: number) => boolean): boolean {
    let hit = false;
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      const x0 = Grid.tileOf(pos.x - r);
      const x1 = Grid.tileOf(pos.x + r);
      const y0 = Grid.tileOf(pos.y - r);
      const y1 = Grid.tileOf(pos.y + r);
      for (let ty = y0; ty <= y1; ty++) {
        for (let tx = x0; tx <= x1; tx++) {
          if (solid ? !solid(tx, ty) : !this.isSolid(tx, ty)) continue;
          const left = tx * TILE;
          const top = ty * TILE;
          const cx = Math.max(left, Math.min(pos.x, left + TILE));
          const cy = Math.max(top, Math.min(pos.y, top + TILE));
          let nx = pos.x - cx;
          let ny = pos.y - cy;
          const d2 = nx * nx + ny * ny;
          if (d2 >= r * r) continue;
          if (d2 > 1e-9) {
            const d = Math.sqrt(d2);
            nx /= d;
            ny /= d;
            pos.x += nx * (r - d);
            pos.y += ny * (r - d);
          } else {
            // Tâm nằm trong ô: đẩy theo trục ngắn nhất.
            const pushes = [
              [pos.x - left + r, -1, 0],
              [left + TILE - pos.x + r, 1, 0],
              [pos.y - top + r, 0, -1],
              [top + TILE - pos.y + r, 0, 1],
            ] as const;
            const best = pushes.reduce((a, b) => (b[0] < a[0] ? b : a));
            pos.x += best[1] * best[0];
            pos.y += best[2] * best[0];
          }
          moved = hit = true;
        }
      }
      if (!moved) break;
    }
    return hit;
  }

  /** Có nhìn thẳng được từ a tới b không (ô đặc chặn; `walk` = tính cả hố là chặn). Duyệt ô theo DDA. */
  lineOfSight(ax: number, ay: number, bx: number, by: number, walk = false): boolean {
    let tx = Grid.tileOf(ax);
    let ty = Grid.tileOf(ay);
    const ex = Grid.tileOf(bx);
    const ey = Grid.tileOf(by);
    const dx = bx - ax;
    const dy = by - ay;
    const stepX = Math.sign(dx);
    const stepY = Math.sign(dy);
    const tDeltaX = stepX ? Math.abs(TILE / dx) : Infinity;
    const tDeltaY = stepY ? Math.abs(TILE / dy) : Infinity;
    let tMaxX = stepX ? ((stepX > 0 ? (tx + 1) * TILE - ax : ax - tx * TILE) / Math.abs(dx)) : Infinity;
    let tMaxY = stepY ? ((stepY > 0 ? (ty + 1) * TILE - ay : ay - ty * TILE) / Math.abs(dy)) : Infinity;
    for (let guard = 0; guard < 512; guard++) {
      if (tx === ex && ty === ey) return true;
      if (tMaxX < tMaxY) {
        tMaxX += tDeltaX;
        tx += stepX;
      } else {
        tMaxY += tDeltaY;
        ty += stepY;
      }
      if (walk ? this.isSolid(tx, ty) : this.blocksSight(tx, ty)) return false;
    }
    return false;
  }

  /** Đường thẳng có đủ rộng cho vật bán kính r đi qua (kiểm 3 tia song song). */
  clearPath(a: Vec, b: Vec, r: number): boolean {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const ox = (-dy / len) * r * 0.9;
    const oy = (dx / len) * r * 0.9;
    return (
      this.lineOfSight(a.x, a.y, b.x, b.y, true) &&
      this.lineOfSight(a.x + ox, a.y + oy, b.x + ox, b.y + oy, true) &&
      this.lineOfSight(a.x - ox, a.y - oy, b.x - ox, b.y - oy, true)
    );
  }
}
