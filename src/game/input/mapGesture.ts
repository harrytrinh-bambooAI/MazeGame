// Cử chỉ trên bản đồ nhỏ (BUG-J-01 + review F1 #1/#2), hàm thuần để test không cần DOM.
/** Kéo quá ngần này px thì không còn là chạm. */
export const MAP_DRAG_PX = 12;

export interface MapGesture {
  /** Đang là cần ảo. */
  joy: boolean;
  /** Đã kéo quá ngưỡng (dù có thành cần ảo hay không) → nhấc ngón không mở bản đồ. */
  moved: boolean;
}

export const newMapGesture = (): MapGesture => ({ joy: false, moved: false });

/**
 * Ngón di chuyển, (dx,dy) tính từ chỗ đặt ngón. `joyBusy`: ngón khác đang giữ cần ảo. `inZone`: chỗ đặt ngón nằm trong khung
 * cần ảo (tablet: bản đồ ở nửa màn bên kia → false, đế cần sẽ bị kẹp xa ngón và bé chạy vọt).
 */
export function mapMove(g: MapGesture, dx: number, dy: number, joyBusy: boolean, inZone: boolean): 'none' | 'joystick' | 'move' {
  if (g.joy) return 'move';
  if (Math.hypot(dx, dy) < MAP_DRAG_PX) return 'none';
  g.moved = true;
  if (joyBusy || !inZone) return 'none';
  g.joy = true;
  return 'joystick';
}

/** Nhấc ngón (`tap`=true) hoặc huỷ. */
export function mapEnd(g: MapGesture, tap: boolean): 'release' | 'map' | 'none' {
  if (g.joy) return 'release';
  return tap && !g.moved ? 'map' : 'none';
}
