// Mỏ Pha Lê, phần hình thuần (không Phaser → test được): ray tuyến chính (US-M4MINE-01), dãy đèn hầm tắt dần ban đêm
// + vòng sáng trạm đèn (US-M4MINE-06), clip `drill_idle` của máy khoan địa danh theo điện (US-M4MINE-07).
// Chỉ đọc màn + đồng hồ của sim, không ghi gì vào sim (golden không đổi).
import type { LevelDef, Spawn } from '@/sim/level';
import type { ClockState } from '@/sim/vision';

/** Số liệu (Docs/product/M4-DESIGN-NOTES.md MINE-06; PD-419). (*) = giả định FE, chỉnh được. */
export const MINE_LIGHTS = {
  /** Tổng thời gian tắt hết đèn = thời gian co tầm nhìn đầu đêm (DAY_NIGHT.transitionMs). */
  totalMs: 45_000,
  /** Số dãy đèn, tắt theo thứ tự trái → phải (*). */
  bands: 6,
  /** Mỗi dãy: chập chờn 3 lần (mỗi lần 500 ms → 2 lần/s ≤ 3 lần/s) rồi mờ dần; cả dãy xong trong bandMs. */
  flickers: 3,
  flickerMs: 500,
  flickerOffMs: 150,
  flickerDim: 0.2,
  bandMs: 9_000,
  /** Khoảng cách đèn dọc tuyến chính (ô) (*). */
  lampEvery: 4,
  /** Bán kính vòng sáng trạm đèn (ô) = nguồn sáng trạm trong sim (world.ts). */
  stationRadius: 2.5,
  /** Máy khoan mất điện khi dãy đèn chứa nó tối dưới ngưỡng này (*). */
  powerCut: 0.5,
  /** Clip drill_idle: 2 khung (drill_0, drill_1), 6 khung/s. */
  drillFps: 6,
} as const;

/** Vật nằm trên lối đi nhưng là cửa/chướng ngại mở được → coi như đi qua khi tìm tuyến chính. */
const PASSABLE_KINDS = new Set(['door', 'cdoor', 'mrubble', 'pdoor', 'gwall', 'bridge', 'valve']);

/** Tuyến chính theo ô: BFS ngắn nhất từ điểm xuất phát tới lối thoát (cửa khóa/cửa pha lê/đống đá coi như mở). */
export function mainRoute(level: LevelDef): [number, number][] {
  const { grid, spawns } = level;
  const hero = spawns.find((s) => s.kind === 'hero');
  const exit = spawns.find((s) => s.kind === 'exit');
  if (!hero || !exit) return [];
  const open = new Set(spawns.filter((s) => PASSABLE_KINDS.has(String(s.kind))).map((s) => s.ty * grid.w + s.tx));
  const ok = (x: number, y: number) => x >= 0 && y >= 0 && x < grid.w && y < grid.h && (!grid.isSolid(x, y) || open.has(y * grid.w + x));
  const prev = new Int32Array(grid.w * grid.h).fill(-2);
  const start = hero.ty * grid.w + hero.tx;
  const goal = exit.ty * grid.w + exit.tx;
  prev[start] = -1;
  const q = [start];
  for (let h = 0; h < q.length && prev[goal] === -2; h++) {
    const i = q[h]!;
    const x = i % grid.w;
    const y = (i - x) / grid.w;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const nx = x + dx;
      const ny = y + dy;
      const j = ny * grid.w + nx;
      if (!ok(nx, ny) || prev[j] !== -2) continue;
      prev[j] = i;
      q.push(j);
    }
  }
  if (prev[goal] === -2) return [];
  const out: [number, number][] = [];
  for (let i = goal; i !== -1; i = prev[i]!) out.unshift([i % grid.w, Math.floor(i / grid.w)]);
  return out;
}

export interface RailTile {
  tx: number;
  ty: number;
  dir: 'h' | 'v';
}

/** Ray trang trí dọc tuyến chính: mọi ô của tuyến trừ ô có vật (xuất phát, cửa, công tắc…) và ô đã có ray xe mỏ. */
export function mainRail(level: LevelDef, route = mainRoute(level), taken: ReadonlySet<string> = new Set()): RailTile[] {
  const busy = new Set(level.spawns.filter((s) => !s.data?.landmark).map((s) => `${s.tx},${s.ty}`));
  const out: RailTile[] = [];
  route.forEach(([x, y], i) => {
    if (busy.has(`${x},${y}`) || taken.has(`${x},${y}`)) return;
    const a = route[i - 1] ?? route[i + 1]!;
    const b = route[i + 1] ?? route[i - 1]!;
    // Góc rẽ: chọn theo hướng đi tới (đủ cho hình; khung góc chưa có trong atlas).
    out.push({ tx: x, ty: y, dir: a[1] === y && b[1] === y ? 'h' : a[0] === x && b[0] === x ? 'v' : a[1] === y ? 'h' : 'v' });
  });
  return out;
}

export interface Lamp {
  tx: number;
  ty: number;
  band: number;
}

/** Đèn hầm: mỗi `every` ô dọc tuyến chính; dãy = dải dọc theo x (trái → phải). */
export function tunnelLamps(route: readonly [number, number][], gridW: number, every: number = MINE_LIGHTS.lampEvery, bands: number = MINE_LIGHTS.bands): Lamp[] {
  const out: Lamp[] = [];
  for (let i = Math.floor(every / 2); i < route.length; i += every) {
    const [tx, ty] = route[i]!;
    out.push({ tx, ty, band: Math.min(bands - 1, Math.floor((tx * bands) / Math.max(1, gridW))) });
  }
  return out;
}

/** Mốc bắt đầu tắt của dãy `band` (ms tính từ đầu đêm): dãy đầu 0, dãy cuối totalMs − bandMs. */
export const bandStartMs = (band: number, bands: number = MINE_LIGHTS.bands) =>
  bands <= 1 ? 0 : (band * (MINE_LIGHTS.totalMs - MINE_LIGHTS.bandMs)) / (bands - 1);

/**
 * Độ sáng [0,1] của dãy đèn hầm theo đồng hồ.
 * Ngày: 1. Hoàng hôn (dusk, 45 s): dãy lần lượt chập chờn 3 lần rồi mờ dần → 0. Đêm: 0. Bình minh: sáng lại đều 1 − nightness.
 * Giảm chuyển động (PD-419): bỏ chập chờn, mờ dần thẳng trong cùng khung giờ.
 */
export function lampLevel(clock: Pick<ClockState, 'phase' | 'nightness'>, band: number, reduce: boolean, bands: number = MINE_LIGHTS.bands): number {
  if (clock.phase === 'day') return 1;
  if (clock.phase === 'night') return 0;
  if (clock.phase === 'dawn') return 1 - clock.nightness;
  const t = clock.nightness * MINE_LIGHTS.totalMs - bandStartMs(band, bands);
  if (t <= 0) return 1;
  const { bandMs, flickers, flickerMs, flickerOffMs, flickerDim } = MINE_LIGHTS;
  if (t >= bandMs) return 0;
  if (reduce) return 1 - t / bandMs;
  const flickerEnd = flickers * flickerMs;
  if (t < flickerEnd) return t % flickerMs < flickerOffMs ? flickerDim : 1;
  return 1 - (t - flickerEnd) / (bandMs - flickerEnd);
}

/** Số lần đèn chập chờn của một dãy trong cả pha hoàng hôn (để test: đúng 3; giảm chuyển động: 0). */
export function countFlickers(band: number, reduce: boolean, stepMs = 10): number {
  let n = 0;
  let prev = 1;
  for (let ms = 0; ms <= MINE_LIGHTS.totalMs; ms += stepMs) {
    const v = lampLevel({ phase: 'dusk', nightness: ms / MINE_LIGHTS.totalMs }, band, reduce);
    if (v === MINE_LIGHTS.flickerDim && prev === 1) n++;
    prev = v;
  }
  return n;
}

/** Vòng sáng trạm đèn: độ đậm theo đêm (ngày không vẽ). */
export const stationGlowAlpha = (nightness: number) => 0.45 * Math.max(0, Math.min(1, nightness));

export interface Drill {
  spawn: Spawn;
  band: number;
}

export const drillsOf = (level: LevelDef, bands: number = MINE_LIGHTS.bands): Drill[] =>
  level.spawns
    .filter((s) => s.data?.landmark === 'drill')
    .map((s) => ({ spawn: s, band: Math.min(bands - 1, Math.floor(((s.tx + 1) * bands) / Math.max(1, level.grid.w))) }));

/** Máy khoan có điện khi dãy đèn của nó còn sáng (điện hầm cắt theo dãy ban đêm) (*). */
export const drillPowered = (lamp: number) => lamp > MINE_LIGHTS.powerCut;

/** Khung clip `drill_idle`: có điện → drill_0/drill_1 luân phiên; mất điện hoặc giảm chuyển động → đứng yên drill_0. */
export function drillFrame(nowMs: number, powered: boolean, reduce: boolean): 'drill_0' | 'drill_1' {
  if (!powered || reduce) return 'drill_0';
  return Math.floor((nowMs * MINE_LIGHTS.drillFps) / 1000) % 2 === 0 ? 'drill_0' : 'drill_1';
}

/** Màu mắt máy khoan (data.eye) → số màu. */
export const EYE_COLOR: Record<string, number> = { cyan: 0x2de2ff, amber: 0xffb020, lime: 0x9bff3c, pink: 0xff4d8d };
