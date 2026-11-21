// Kích thước khung logic + tỉ lệ vẽ (D2/D3/D9, Docs/platform/MOBILE.md). Hàm thuần — test được ngoài trình duyệt.
export const VIEW_W = 1280;
export const VIEW_H = 720;
/** Trần 21:9 (Xperia/máy 21:9 lấp đầy); rộng hơn nữa (vd. màn ngoài Galaxy Z Fold ~2,5:1) → viền đen mỏng hai bên. */
export const VIEW_W_MAX = 1680;
/** Trần tổng điểm ảnh canvas (D9) — 1280×720 ở zoom 2 (máy tính dpr 2) vừa khít nên máy tính không đổi. */
export const PIXEL_CAP = 3_700_000;

/** Chiều rộng logic cho khung cssW×cssH: clamp(720 × tỉ lệ, 1280, 1680) — 16:9 → 1280, 20:9 → 1600, 21:9 → 1680. */
export function logicalWidth(cssW: number, cssH: number): number {
  if (!(cssW > 0 && cssH > 0)) return VIEW_W;
  return Math.round(Math.max(VIEW_W, Math.min(VIEW_W_MAX, (VIEW_H * cssW) / cssH)));
}

/** Chiều cao canvas trên màn (CSS px) khi khung logic w×720 được FIT vào cssW×cssH. */
export function canvasCssHeight(cssW: number, cssH: number, w = logicalWidth(cssW, cssH)): number {
  return Math.min(cssH, (cssW * VIEW_H) / w);
}

/**
 * Tỉ lệ vẽ canvas (zoom camera). RES chọn bộ atlas (1×/2×); zoom = số điểm ảnh canvas trên 1 đơn vị logic.
 * RES 2 trên điện thoại dpr 3: canvas 1558×720×2² (4,5 triệu điểm) vượt số điểm ảnh thật của màn (2532×1170)
 * → zoom = điểm ảnh thật / 720 (làm tròn 1/16), thêm trần PIXEL_CAP. Máy tính 16:9 dpr 2 vẫn zoom 2.
 * Tính theo chiều ngang (máy đang dọc vẫn lấy kích thước khi xoay ngang).
 */
export function pickZoom(res: 1 | 2, innerW: number, innerH: number, dpr: number): number {
  if (res === 1) return 1;
  const lw = Math.max(innerW, innerH);
  const lh = Math.min(innerW, innerH);
  const w = logicalWidth(lw, lh);
  let z = Math.max(1, Math.min(2, (canvasCssHeight(lw, lh, w) * dpr) / VIEW_H));
  z = Math.min(z, Math.sqrt(PIXEL_CAP / (w * VIEW_H)));
  return Math.max(1, Math.round(z * 16) / 16);
}

/** HUD gọn (D3): canvas thấp < 500 CSS px → phóng HUD để chữ 15px logic ≥ ~11px CSS (×1,4..1,6). */
export function hudScaleFor(cssH: number): number {
  if (cssH >= 500) return 1;
  const s = cssH / VIEW_H;
  return Math.max(1.4, Math.min(1.6, 11 / (15 * s)));
}

/** Điện thoại ngang: khung canvas thấp (< 500 CSS px) — cùng ngưỡng với HUD gọn. */
export function isPhoneCanvas(cssH: number): boolean {
  return cssH < 500;
}

/**
 * Đợt 1A: hệ số phóng camera nhân thêm vào ZOOM (tỉ lệ vẽ). Điện thoại: `phone` (1,3×) mặc định, `boss` (1,45×) khi boss thức;
 * máy tính giữ 1 (khung 1280×720 đã đủ lớn). Kết quả = ZOOM × hệ số.
 */
export function cameraZoomFactor(cssH: number, bossRoom: boolean, zoom: { phone: number; boss: number }): number {
  if (!isPhoneCanvas(cssH)) return 1;
  return bossRoom ? zoom.boss : zoom.phone;
}
