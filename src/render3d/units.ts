// Đơn vị: 1 ô (64 px sim) = 2 đơn vị 3D. Trục sim x → x, sim y (xuống) → z; chiều cao = y.
import { TILE } from '@/sim/grid';

export const U = 2 / TILE; // px → đơn vị
export const TILE_U = 2;
export const WALL_H = 1.6;

export const toX = (px: number) => px * U;
export const toZ = (py: number) => py * U;

/** Bảng màu dùng chung (theo Design/StyleExplore). */
export const PAL = {
  bg: 0x0b1a1e,
  grassA: 0x4f9a3a,
  grassB: 0x6bb64a,
  pathA: 0x7a6b45,
  stone: 0x8f958f,
  stoneDark: 0x5e665f,
  moss: 0x5fae4e,
  mossBright: 0x8be05a,
  water: 0x2ba7d6,
  orange: 0xff7a1a,
  orangeHot: 0xffb347,
  cyan: 0x2de2ff,
  gold: 0xffd23f,
  lime: 0x9bff3c,
  red: 0xff4d4d,
  violet: 0x8a2be2,
  pink: 0xff7ab8,
  white: 0xffffff,
} as const;
