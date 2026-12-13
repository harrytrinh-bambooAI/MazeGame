// Chọn ô sàn theo vị trí (thuần, không Phaser → test được). Lâu Đài Nhật Nguyệt: hoa văn kim cương chỉ ở mỗi 3 ô
// (M4-REGIONS "để đếm ô", PD-405 · BUG-T-04/A-04); ô khác là sàn trơn cùng màu.

/** Băm vị trí ô → [0, 1) (xác định, cho chọn biến thể sàn). */
export const tileHash = (x: number, y: number) => {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Vùng có sàn khảm kim cương theo nhịp 3 ô. */
const DIAMOND_EVERY_3 = new Set(['sun_moon_castle']);
/** Khung sàn có kim cương trong atlas Lâu Đài (floor_2 đã vẽ lại thành sàn trơn). */
export const DIAMOND_FRAMES: ReadonlySet<string> = new Set(['floor_0']);

export function floorFrame(regionId: string | undefined, x: number, y: number): string {
  const r = tileHash(x, y);
  if (regionId && DIAMOND_EVERY_3.has(regionId)) {
    if (x % 3 === 0 && y % 3 === 0) return 'floor_0';
    return r < 0.8 ? 'floor_2' : r < 0.9 ? 'floor_1' : 'floor_3';
  }
  // Thành Cổ (US-M4GEAR-01): sàn tấm thép trơn + lưới thoát hơi (+ ít bánh răng khảm). Khung vạch vàng `floor_3` KHÔNG rải ngẫu
  // nhiên: vạch dẫn màu theo khu vẽ riêng dọc tuyến chính (GearView / gearLights.guideStripes).
  if (regionId === 'gear_citadel') return r < 0.75 ? 'floor_0' : r < 0.95 ? 'floor_1' : 'floor_2';
  return r < 0.7 ? 'floor_0' : r < 0.8 ? 'floor_1' : r < 0.9 ? 'floor_2' : 'floor_3';
}
