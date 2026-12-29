// HUD đội 6 bé (US-092-12, PD-521): 2 cột × 3 hàng; ô đầu (mình) 56 px, 5 bạn 44 px (CSS px); `u` = đơn vị HUD trên mỗi CSS px.
// Cột trái: mình + 2 bạn; cột phải: 3 bạn (cùng 3 hàng; hàng 1 cao 56 vì có ô mình). Bề ngang 103 px ≤ 20% màn 667 px.
const ME = 56;
const MATE = 44;
const GAP = 3;
export interface Hud6Cell {
  x: number;
  y: number;
  w: number;
  h: number;
}
export function hud6Grid(u: number, x0: number, y0: number): Hud6Cell[] {
  const cell = (col: number, y: number, s: number): Hud6Cell => ({ x: x0 + (col ? ME + GAP : 0) * u, y: y0 + y * u, w: s * u, h: s * u });
  return [cell(0, 0, ME), cell(0, ME + GAP, MATE), cell(0, ME + GAP + MATE + GAP, MATE), cell(1, 0, MATE), cell(1, ME + GAP, MATE), cell(1, ME + GAP + MATE + GAP, MATE)];
}
