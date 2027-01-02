// Chấm số trên bản đồ nhỏ đội 4–6 (PARTY-101-4-6 mục 2.5): chấm chồng nhau thì dàn lưới 3 cột quanh tâm cụm, kẹp trong khung.
interface P {
  x: number;
  y: number;
}
/** `d` = đường kính chấm kể cả viền; trả vị trí mới theo đúng thứ tự đầu vào. */
export function clusterDots(pts: readonly P[], d: number, frame: { x: number; y: number; w: number; h: number }): P[] {
  const pad = d / 5;
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const out = pts.map((p) => ({ x: clamp(p.x, frame.x + d / 2, frame.x + frame.w - d / 2), y: clamp(p.y, frame.y + d / 2, frame.y + frame.h - d / 2) }));
  let groups = pts.map((_, i) => [i]);
  const spread = (g: number[]) => {
    const n = g.length;
    if (n < 2) return;
    const cols = Math.min(3, n);
    const rows = Math.ceil(n / cols);
    const ax = clamp(g.reduce((s, i) => s + pts[i]!.x, 0) / n, frame.x + (cols * d) / 2 + pad, frame.x + frame.w - (cols * d) / 2 - pad);
    const ay = clamp(g.reduce((s, i) => s + pts[i]!.y, 0) / n, frame.y + (rows * d) / 2 + pad, frame.y + frame.h - (rows * d) / 2 - pad);
    g.sort((a, b) => a - b).forEach((i, k) => {
      const row = Math.floor(k / cols);
      const inRow = Math.min(cols, n - row * cols);
      out[i] = { x: ax + ((k % cols) - (inRow - 1) / 2) * d, y: ay + (row - (rows - 1) / 2) * d };
    });
  };
  merge: for (;;) {
    for (let i = 0; i < groups.length; i++)
      for (let j = i + 1; j < groups.length; j++)
        if (groups[i]!.some((a) => groups[j]!.some((b) => Math.hypot(out[a]!.x - out[b]!.x, out[a]!.y - out[b]!.y) < d - 0.5))) {
          const both = [...groups[i]!, ...groups[j]!];
          groups = groups.filter((_, k) => k !== i && k !== j).concat([both]);
          spread(both);
          continue merge;
        }
    break;
  }
  return out;
}
