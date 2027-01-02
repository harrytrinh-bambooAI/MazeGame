// US-102 «Giữ Đèn» (thẻ Đ2, TECH-102-GIU-DEN 3.2): map vẽ tay, một bố cục cho mọi vùng. Đèn 2×2 ở giữa, quái tới từ hai phía.
//
//   cửa A → ═╗
//            ║      vào ■
//            ╚═══════ ▓▓ ═══════╗      ▓▓ = Đèn, quanh nó 2 ô là vòng sáng
//                               ║
//                               ╚═ ← cửa B
//
// Quay 180° quanh Đèn ra đúng map cũ, nên hai đường dài bằng nhau.
import type { Cell, HoldLayoutDef } from './holdMap';

const W = 30;
const H = 20;
/** Hình chữ nhật theo ô, gồm cả hai mép. */
type Rect = readonly [x0: number, y0: number, x1: number, y1: number];
const cells = ([x0, y0, x1, y1]: Rect): Cell[] => Array.from({ length: (x1 - x0 + 1) * (y1 - y0 + 1) }, (_, i) => ({ tx: x0 + (i % (x1 - x0 + 1)), ty: y0 + Math.floor(i / (x1 - x0 + 1)) }));
const turn = (c: Cell): Cell => ({ tx: W - 1 - c.tx, ty: H - 1 - c.ty });
const key = (c: Cell) => `${c.tx},${c.ty}`;
const unique = (list: Cell[]) => [...new Map(list.map((c) => [key(c), c])).values()];
const both = (list: Cell[]) => unique([...list, ...list.map(turn)]);

const LAMP = cells([14, 9, 15, 10]);
const lampKeys = new Set(LAMP.map(key));
const off = (list: Cell[]) => list.filter((c) => !lampKeys.has(key(c)));
/** Nửa trái: ngang từ cửa → xuống → ngang tới sát Đèn; nửa phải là bản quay. */
const ROAD = off(both(([[1, 1, 6, 3], [4, 1, 6, 11], [4, 8, 13, 11]] as Rect[]).flatMap(cells)));
const YARD = off(cells([10, 6, 19, 13]));

/** Chỗ đánh: 2 trái, 2 phải, 1 trên, 1 dưới; chỗ bắn xa cùng số thứ tự, lùi thêm 2 ô ra xa Đèn. */
const STANDS: [stand: Cell, dx: number, dy: number][] = [
  [{ tx: 13, ty: 9 }, -2, 0],
  [{ tx: 13, ty: 10 }, -2, 0],
  [{ tx: 16, ty: 10 }, 2, 0],
  [{ tx: 16, ty: 9 }, 2, 0],
  [{ tx: 14, ty: 8 }, 0, -2],
  [{ tx: 15, ty: 11 }, 0, 2],
];

export const LAMP_LAYOUT: HoldLayoutDef = {
  w: W,
  h: H,
  floor: unique([...ROAD, ...YARD]),
  road: ROAD,
  doors: [cells([1, 1, 1, 3]), cells([1, 1, 1, 3]).map(turn)],
  gate: LAMP,
  face: { tx: 14.5, ty: 9.5 },
  stands: STANDS.map(([c]) => c),
  ranged: STANDS.map(([c, dx, dy]) => ({ tx: c.tx + dx, ty: c.ty + dy })),
  /** Vòng sáng: ô nền cách mép Đèn ≤ 2 ô (PD-1057). */
  zones: { ring: off(cells([12, 7, 17, 12])) },
  /** Vào ván và dậy ngay ngoài vòng, chếch bên trái: ở màn thấp, chỗ dưới Đèn làm hàng nút che nửa trên Đèn. */
  safe: { tx: 11, ty: 8 },
};
