// PD-409 dự phòng (AC-M4MINE-03-3 v1.03): còi xe mỏ trong sim giữ 600 ms (golden n=1), nên lớp view thêm đèn báo sớm
// trên ray để tổng cảnh báo (đèn + còi) ≥ 1 s trước khi xe tới ô. Hàm thuần, chỉ đọc trạng thái sim sẵn có.
import { TILE, type Vec } from '@/sim/grid';
import { CART_HORN_MS, CART_SPEED, type CartState } from '@/sim/mechanisms/minecart';

/** Đèn sáng khi xe còn ≤ ngần này ms nữa tới ô (dư 200 ms cho nhịp khung hình). */
export const WARN_LEAD_MS = 1200;

export interface CartLike {
  state: CartState;
  hornMs: number;
  path: readonly Vec[];
  dist: number;
  main: readonly (readonly [number, number])[];
  alt: readonly (readonly [number, number])[];
  j: number;
  straight: boolean;
}

type T = readonly [number, number];
const px = ([x, y]: T): Vec => ({ x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 });
const msOf = (d: number) => (d / CART_SPEED) * 1000;

/** Đường xe sẽ chạy (px): đang chạy → path của sim; còn lại → theo bộ ghi hiện tại (giống routeOf của sim). */
function route(c: CartLike): readonly Vec[] {
  if (c.state === 'moving') return c.path;
  return (c.straight ? c.main : [...c.main.slice(0, c.j + 1), ...c.alt]).map(px);
}

/** Quãng (px) từ đầu đường tới tâm ô, hoặc null nếu ô không nằm trên đường. */
function along(r: readonly Vec[], [tx, ty]: T): number | null {
  let d = 0;
  for (let i = 0; i < r.length; i++) {
    if (i > 0) d += Math.hypot(r[i]!.x - r[i - 1]!.x, r[i]!.y - r[i - 1]!.y);
    if (Math.floor(r[i]!.x / TILE) === tx && Math.floor(r[i]!.y / TILE) === ty) return d;
  }
  return null;
}

/** ms tới khi tâm xe tới tâm ô; null nếu xe không đang còi/chạy, ô không trên đường, hoặc xe đã qua ô. */
export function cartEtaMs(c: CartLike, tile: T, hornMs = c.hornMs): number | null {
  if (c.state !== 'horn' && c.state !== 'moving' && c.state !== 'idle') return null;
  const a = along(route(c), tile);
  if (a === null) return null;
  if (c.state === 'moving') {
    const left = a - c.dist;
    return left < -TILE / 2 ? null : msOf(Math.max(0, left));
  }
  if (c.state === 'idle' && hornMs <= 0) return null;
  return Math.max(0, hornMs) + msOf(a);
}

/**
 * Ô ray cần bật đèn vàng. Còi/chạy: các ô xe tới trong WARN_LEAD_MS (trừ ô xe đang đứng).
 * Đứng yên + `armed` (có bé sát xe, có thể bấm E bất cứ lúc nào): báo sẵn các ô mà còi + quãng < WARN_LEAD_MS,
 * vì những ô này không thể có ≥ 1 s cảnh báo nếu chỉ bật đèn sau khi bấm.
 */
export function cartWarnTiles(c: CartLike, armed: boolean): [number, number][] {
  if (c.state === 'idle' && !armed) return [];
  const hornMs = c.state === 'idle' ? CART_HORN_MS : c.hornMs;
  const out: [number, number][] = [];
  const r = route(c);
  r.forEach((p, i) => {
    if (i === 0 && c.state !== 'moving') return; // ô xe đang đậu
    const t: [number, number] = [Math.floor(p.x / TILE), Math.floor(p.y / TILE)];
    const eta = cartEtaMs(c, t, hornMs);
    if (eta !== null && eta > 0 && eta <= WARN_LEAD_MS && (c.state !== 'idle' || eta < WARN_LEAD_MS)) out.push(t);
  });
  return out;
}
