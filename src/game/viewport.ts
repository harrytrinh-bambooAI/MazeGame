// Kích thước khung logic + tỉ lệ vẽ (D2/D3/D9, Docs/platform/MOBILE.md). Hàm thuần — test được ngoài trình duyệt.
import { deviceHasTouch } from '@/app/touch';
export const VIEW_W = 1280;
export const VIEW_H = 720;
/** Trần 21:9 (Xperia/máy 21:9 lấp đầy); rộng hơn nữa (vd. màn ngoài Galaxy Z Fold ~2,5:1) → viền đen mỏng hai bên. */
export const VIEW_W_MAX = 1680;
/** D6 (K-251228-244): sàn 4:3 — iPad lấp đầy màn, không còn viền đen trên/dưới (trước đây sàn 1280 = 16:9). */
export const VIEW_W_MIN = 960;
/** Trần tổng điểm ảnh canvas (D9) — 1280×720 ở zoom 2 (máy tính dpr 2) vừa khít nên máy tính không đổi. */
export const PIXEL_CAP = 3_700_000;

/** Chiều rộng logic cho khung cssW×cssH: clamp(720 × tỉ lệ, 960, 1680) — 4:3 → 960, 16:9 → 1280, 20:9 → 1600, 21:9 → 1680. */
export function logicalWidth(cssW: number, cssH: number): number {
  if (!(cssW > 0 && cssH > 0)) return VIEW_W;
  return Math.round(Math.max(VIEW_W_MIN, Math.min(VIEW_W_MAX, (VIEW_H * cssW) / cssH)));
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

/** HUD gọn (D3, D11): mọi màn dùng HUD của điện thoại ngang, phóng theo canvas — canvas thấp (< ~430 CSS px) ×1,4..1,6 để chữ 15px logic ≥ ~11px CSS,
 *  canvas cao hơn (iPad, web) giữ ×1,4 nên khung HUD chiếm cùng tỉ lệ màn như điện thoại. */
export function hudScaleFor(cssH: number): number {
  const s = cssH / VIEW_H;
  return Math.max(1.4, Math.min(1.6, 11 / (15 * s)));
}

/** Mọi màn (điện thoại, iPad, web) dùng chung cách chơi/hiển thị của điện thoại ngang (D11): trước đây chỉ canvas thấp < 500 CSS px. */
export function isPhoneCanvas(_cssH: number): boolean {
  return true;
}

/** DR-05: PC = có chuột (hover + pointer fine) VÀ không có cảm ứng (iPad có chuột vẫn là HUD cảm ứng, DQ-3) VÀ cạnh ngắn cửa sổ ≥ 700 CSS px. */
export function isPcLayout(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || deviceHasTouch() || (navigator.maxTouchPoints ?? 0) > 0) return false;
  return Math.min(window.innerWidth, window.innerHeight) >= 700;
}
/** DR-05: trần HUD PC — 1,13 CSS px / đơn vị HUD, nút cảm ứng ≤ 88 px, hệ số lề ≤ 1,35; camera 1,1 (boss 1,23). */
export const PC_HUD_PX = 1.13;
export const PC_TB_MAX = 88;
export const PC_MARGIN_MAX = 1.35;
export const PC_ZOOM = { phone: 1.1, boss: 1.23 } as const;

/**
 * Đợt 1A: hệ số phóng camera nhân thêm vào ZOOM (tỉ lệ vẽ). Điện thoại: `phone` (1,3×) mặc định, `boss` (1,45×) khi boss thức;
 * D11: iPad/web dùng cùng hệ số như điện thoại. Kết quả = ZOOM × hệ số.
 */
export function cameraZoomFactor(cssH: number, bossRoom: boolean, zoom: { phone: number; boss: number }): number {
  if (!isPhoneCanvas(cssH)) return 1;
  if (isPcLayout()) return bossRoom ? PC_ZOOM.boss : PC_ZOOM.phone;
  return bossRoom ? zoom.boss : zoom.phone;
}
