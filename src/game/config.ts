// Thông số hiển thị. Thế giới tính bằng đơn vị 1× (ô 64px); atlas chọn theo RES (1 hoặc 2), sprite thu 1/RES;
// canvas vẽ ở tỉ lệ ZOOM (= RES trên máy tính; điện thoại dpr 3 lấy đúng số điểm ảnh thật, xem viewport.ts).
// Chiều cao logic luôn 720; chiều rộng logic co giãn theo tỉ lệ màn (D2, Docs/platform/MOBILE.md) — xem viewport.ts.
import { ATLAS_RES } from '@/assets/atlasRes';
import { VIEW_H, VIEW_W, pickZoom } from './viewport';
export { VIEW_H, VIEW_W, VIEW_W_MAX, PIXEL_CAP, logicalWidth, pickZoom, hudScaleFor } from './viewport';

function pickRes(): 1 | 2 {
  const q = new URLSearchParams(location.search).get('res');
  if (q === '1' || q === '2') return Number(q) as 1 | 2;
  return Number(ATLAS_RES) as 1 | 2; // IN-53: xét cả cửa sổ to dpr 1 (xem assets/atlasRes.ts)
}
export const RES: 1 | 2 = pickRes();

/** Tỉ lệ vẽ canvas (zoom camera) — ?res=… ép đúng RES như cũ; còn lại theo điểm ảnh thật của màn (D9). */
export const ZOOM: number = new URLSearchParams(location.search).has('res') ? RES : pickZoom(RES, window.innerWidth, window.innerHeight, window.devicePixelRatio ?? 1);

/** Sự kiện game.events khi bố cục đổi (xoay máy / đổi cỡ cửa sổ) — HudScene dựng lại theo `layout`. */
export const LAYOUT_EVENT = 'mca-layout';

/** Bố cục hiện tại (đổi khi xoay/đổi cỡ cửa sổ) — createGame cập nhật, HudScene đọc. */
export const layout = {
  /** Chiều rộng logic (1280..1680). */
  w: VIEW_W,
  h: VIEW_H,
  /** Chiều cao canvas trên màn (CSS px). */
  cssH: VIEW_H as number,
  /** Hệ số phóng HUD (1 = như máy tính; ~1,4 trên điện thoại ngang thấp < 500px). */
  hudK: 1,
};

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
