/**
 * Tư thế sprite đạn theo vận tốc thật. Mọi clip đạn chỉ vẽ hướng `side` (đầu đạn quay về +x), tâm viên đạn nằm
 * `up` px phía trên neo atlas (64,112) → xoay quanh neo sẽ làm viên đạn lệch khỏi điểm va chạm. Hàm này trả góc xoay,
 * cờ lật dọc (bay sang trái thì lật để không bị ngửa ngược) và vị trí neo sao cho TÂM viên đạn trùng `centre`.
 */
export interface ShotPose {
  rot: number;
  flipY: boolean;
  x: number;
  y: number;
}

export function shotPose(vx: number, vy: number, centreX: number, centreY: number, up = 48): ShotPose {
  const rot = Math.atan2(vy, vx);
  const flipY = vx < 0;
  const sy = flipY ? -1 : 1;
  // Tâm trong hệ sprite = (0, -up·sy); sau xoay lệch (up·sy·sin r, -up·sy·cos r) so với neo.
  return { rot, flipY, x: centreX - up * sy * Math.sin(rot), y: centreY + up * sy * Math.cos(rot) };
}
