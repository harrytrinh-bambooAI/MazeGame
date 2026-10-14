// Thông số hiển thị. Thế giới tính bằng đơn vị 1× (ô 64px); canvas vẽ ở tỉ lệ RES (1 hoặc 2)
// cho màn hình độ phân giải cao — camera zoom RES, sprite dùng atlas @2x thu nhỏ 1/RES.
export const VIEW_W = 1280;
export const VIEW_H = 720;

function pickRes(): 1 | 2 {
  const q = new URLSearchParams(location.search).get('res');
  if (q === '1' || q === '2') return Number(q) as 1 | 2;
  return (window.devicePixelRatio ?? 1) >= 1.5 ? 2 : 1;
}
export const RES: 1 | 2 = pickRes();

export const FONT = "'Be Vietnam Pro', 'Segoe UI', system-ui, sans-serif";
export const FONT_TITLE = "'Baloo 2', 'Trebuchet MS', sans-serif";

export const COLORS = {
  bg: 0x14122b,
  orange: 0xff7a1a,
  cyan: 0x2de2ff,
  lime: 0x9bff3c,
  danger: 0xff4d4d,
  gold: 0xffd23f,
  white: 0xffffff,
} as const;

/** Thứ tự lớp vẽ. Nhân vật/vật thể dùng DEPTH.actors + y để che nhau đúng. */
export const DEPTH = {
  floor: 0,
  floorFx: 5,
  walls: 10,
  floorObjects: 15,
  telegraph: 20,
  actors: 100,
  /** Lớp tối phủ trên nhân vật/tường. */
  fog: 90_000,
  /** Vùng báo trước nằm TRÊN lớp tối — ban đêm vẫn thấy đòn sắp tới (công bằng). */
  telegraphTop: 95_000,
  fx: 100_000,
  overlay: 200_000,
} as const;
