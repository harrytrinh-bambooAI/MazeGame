// Hình học lớp phủ "Bé học chơi": chọn hướng đặt mũi tên chỉ vào nút thật sao cho ít đè nút khác nhất. Hàm thuần.
export interface R {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ARROW = 40;

export interface ArrowPlacement {
  /** Tâm mũi tên (CSS px). */
  x: number;
  y: number;
  /** Góc xoay (độ) để mũi tên (vẽ hướng sang phải) chỉ vào tâm nút. */
  rot: number;
  /** Góc từ nút tới mũi tên (độ). */
  from: number;
}

const overlap = (a: R, b: R) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Vị trí mũi tên quanh `target`: thử 16 hướng, phạt phần đè lên `others` và phần ra ngoài màn; ưu tiên hướng về tâm màn. */
export function placeArrow(target: R, others: R[], vw: number, vh: number): ArrowPlacement {
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;
  const reach = Math.max(target.w, target.h) / 2 + ARROW / 2 + 6;
  const inward = Math.atan2(vh / 2 - cy, vw / 2 - cx);
  let best: ArrowPlacement | null = null;
  let bestScore = Infinity;
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const x = cx + Math.cos(a) * reach;
    const y = cy + Math.sin(a) * reach;
    const box: R = { x: x - ARROW / 2, y: y - ARROW / 2, w: ARROW, h: ARROW };
    const inside = overlap(box, { x: 0, y: 0, w: vw, h: vh });
    const out = ARROW * ARROW - inside;
    const hit = others.reduce((s, o) => s + overlap(box, o), 0);
    let d = Math.abs(a - inward) % (2 * Math.PI);
    if (d > Math.PI) d = 2 * Math.PI - d;
    const score = out * 4 + hit * 2 + d * 60;
    if (score < bestScore) {
      bestScore = score;
      best = { x, y, rot: (a * 180) / Math.PI + 180, from: (a * 180) / Math.PI };
    }
  }
  return best!;
}
