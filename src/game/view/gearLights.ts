// Thành Cổ Bánh Răng, phần hình thuần (không Phaser → test được):
// - US-M4GEAR-01: vạch dẫn màu theo khu dọc tuyến chính (đỏ → cam → lime), sàn 3 biến thể (floorPattern.ts).
// - US-M4GEAR-07: đèn xưởng vàng 2,5 ô bật lần lượt theo dãy khi đêm xuống; đèn đỏ cảnh báo `#FF4D2E` ở tường đổi chỗ / búa piston
//   chỉ sáng khi cơ cấu sắp chuyển động, vẽ trên lớp tối.
// - US-M4GEAR-08: đoạn tường vừa đổi chỗ chớp vàng 2,0 s trên bản đồ nhỏ (nhận sự kiện `wallShift` của sim).
// Chỉ đọc màn + đồng hồ + sự kiện của sim, không ghi gì vào sim.
import type { LevelDef } from '@/sim/level';
import type { ClockState } from '@/sim/vision';
import type { SimEvent } from '@/sim/types';
import { GEAR_FLASH_MS, gearPhase } from '@/sim/mechanisms/gear';
import { HAZARDS } from '@/sim/mechanisms/hazard';
import { mainRoute, tunnelLamps, type Lamp } from './mineLights';

/** Số liệu (Docs/product/M4-DESIGN-NOTES.md GEAR-01/07/08; PD-419). (*) = giả định FE, chỉnh được. */
export const GEAR_LIGHTS = {
  /** Thời gian bật hết các dãy = thời gian co tầm nhìn đầu đêm (DAY_NIGHT.transitionMs). */
  totalMs: 45_000,
  /** Số dãy đèn xưởng, bật theo thứ tự trái → phải (*) (M4-DESIGN-NOTES GEAR-07). */
  bands: 5,
  /** Mỗi dãy sáng lên trong rampMs (bật, không chớp). */
  rampMs: 600,
  /** Khoảng cách đèn xưởng dọc tuyến chính (ô) (*). */
  lampEvery: 5,
  /** Bán kính sáng vàng của đèn xưởng (ô). */
  lampRadius: 2.5,
  lampColor: 0xffd23f,
  /** Đèn đỏ cảnh báo: màu, vòng quay mỗi giây (≤ 3 lần/s, PD-419). */
  beaconColor: 0xff4d2e,
  beaconRps: 0.75,
  /** Bản đồ nhỏ: chớp vàng 2,0 s, 2 lần/s (4 nhịp), viền dày hơn (không chỉ màu). */
  flashMs: GEAR_FLASH_MS,
  flashBeatMs: 250,
  flashColor: 0xffd23f,
  /** Vạch dẫn: mỗi `stripeEvery` ô tuyến chính một vạch (*); 3 khu theo tiến độ trên tuyến (*). */
  stripeEvery: 2,
} as const;

/** Màu vạch dẫn theo khu: đỏ (đầu tuyến) → cam → lime (gần lối ra, cùng màu lối ra trên bản đồ nhỏ). */
export const ZONE_COLORS = [
  { name: 'red', color: 0xff4d2e },
  { name: 'orange', color: 0xff7a1a },
  { name: 'lime', color: 0x9bff3c },
] as const;
export type ZoneName = (typeof ZONE_COLORS)[number]['name'];

export interface GuideStripe {
  tx: number;
  ty: number;
  dir: 'h' | 'v';
  zone: ZoneName;
  color: number;
}

/** Vạch dẫn màu theo khu dọc tuyến chính (bỏ ô có vật: xuất phát, lối ra, cửa, tường đổi chỗ…). */
export function guideStripes(level: LevelDef, route = mainRoute(level), every: number = GEAR_LIGHTS.stripeEvery): GuideStripe[] {
  const busy = new Set(level.spawns.filter((s) => !s.data?.landmark && !s.data?.decor).map((s) => `${s.tx},${s.ty}`));
  const gw = new Set(level.spawns.filter((s) => s.kind === 'gwall').map((s) => `${s.tx},${s.ty}`));
  const out: GuideStripe[] = [];
  const n = route.length;
  for (let i = 1; i < n - 1; i += every) {
    const [x, y] = route[i]!;
    if (busy.has(`${x},${y}`) || gw.has(`${x},${y}`)) continue;
    const a = route[i - 1]!;
    const b = route[i + 1]!;
    const dir: 'h' | 'v' = a[1] === y && b[1] === y ? 'h' : a[0] === x && b[0] === x ? 'v' : a[1] === y ? 'h' : 'v';
    const z = ZONE_COLORS[Math.min(2, Math.floor((i * 3) / n))]!;
    out.push({ tx: x, ty: y, dir, zone: z.name, color: z.color });
  }
  return out;
}

/** Đèn xưởng: mỗi `lampEvery` ô dọc tuyến chính, dãy = dải dọc theo x (trái → phải). */
export const factoryLamps = (level: LevelDef, route = mainRoute(level)): Lamp[] => tunnelLamps(route, level.grid.w, GEAR_LIGHTS.lampEvery, GEAR_LIGHTS.bands);

/** Mốc bật của dãy `band` (ms tính từ đầu hoàng hôn): dãy đầu 0, dãy cuối totalMs − rampMs. */
export const lampOnAtMs = (band: number, bands: number = GEAR_LIGHTS.bands) =>
  bands <= 1 ? 0 : (band * (GEAR_LIGHTS.totalMs - GEAR_LIGHTS.rampMs)) / (bands - 1);

/**
 * Độ sáng [0,1] của dãy đèn xưởng: ngày tắt (0), đêm sáng (1). Hoàng hôn: dãy lần lượt bật (trái → phải), mỗi dãy sáng lên
 * trong rampMs. Bình minh: tắt dần đều. Không có chớp/chập chờn nên giống nhau khi giảm chuyển động.
 */
export function factoryLampLevel(clock: Pick<ClockState, 'phase' | 'nightness'>, band: number, bands: number = GEAR_LIGHTS.bands): number {
  if (clock.phase === 'day') return 0;
  if (clock.phase === 'night') return 1;
  if (clock.phase === 'dawn') return Math.max(0, Math.min(1, clock.nightness));
  const t = clock.nightness * GEAR_LIGHTS.totalMs - lampOnAtMs(band, bands);
  return t <= 0 ? 0 : Math.min(1, t / GEAR_LIGHTS.rampMs);
}

export interface Beacon {
  tx: number;
  ty: number;
  kind: 'gwall' | 'piston';
  phase: number;
  /** Id bẫy (piston) để đọc cờ `off` của cần gạt. */
  id: string;
}

/** Đèn đỏ cảnh báo: mỗi đoạn tường đổi chỗ và mỗi búa piston một đèn (đặt ở góc ô, M4-DESIGN-NOTES GEAR-07). */
export const beaconsOf = (level: LevelDef): Beacon[] =>
  level.spawns
    .filter((s) => s.kind === 'gwall' || (s.kind === 'hazard' && s.data?.variant === 'piston'))
    .map((s) => ({ tx: s.tx, ty: s.ty, kind: s.kind === 'gwall' ? 'gwall' : 'piston', phase: Number(s.data?.phase ?? 0), id: s.id }));

/** Búa piston đang báo trước (cùng công thức hazard.ts: [strikeAt − warnMs, strikeAt), strikeAt = chu kỳ − 400 ms). */
export function pistonWarning(timeMs: number, phase: number): boolean {
  const P = HAZARDS['piston']!;
  const t = timeMs + phase;
  const local = t - Math.floor(t / P.cycleMs) * P.cycleMs;
  const strikeAt = P.cycleMs - 400;
  return local >= strikeAt - P.warnMs && local < strikeAt;
}

/** Đèn đỏ sáng khi cơ cấu SẮP chuyển động: tường ở pha báo trước (không bị điểm neo giữ), búa đang báo trước (chưa bị gạt tắt). */
export function beaconOn(b: Beacon, timeMs: number, blocked = false): boolean {
  if (blocked) return false;
  return b.kind === 'gwall' ? gearPhase(timeMs, b.phase) === 'warn' : pistonWarning(timeMs, b.phase);
}

/** Đèn đỏ: góc quay (rad) và độ đậm. Giảm chuyển động (PD-419): không quay, sáng/mờ dần chậm 1 lần/s. */
export function beaconLook(nowMs: number, reduce: boolean): { angle: number; alpha: number } {
  if (reduce) return { angle: 0, alpha: 0.75 + 0.25 * Math.cos((nowMs / 1000) * 2 * Math.PI) };
  return { angle: ((nowMs / 1000) * GEAR_LIGHTS.beaconRps * 2 * Math.PI) % (2 * Math.PI), alpha: 1 };
}

export interface MinimapFlash {
  tx: number;
  ty: number;
  /** Nhịp này đang sáng vàng (chớp) — giảm chuyển động: luôn sáng trong 2,0 s. */
  on: boolean;
  untilMs: number;
}

/** Bản đồ nhỏ: các đoạn tường vừa đổi chỗ, mỗi đoạn chớp độc lập theo sự kiện `wallShift` (giờ sim). */
export class WallFlashes {
  private readonly until = new Map<string, { tx: number; ty: number; untilMs: number }>();

  onEvent(ev: SimEvent) {
    if (ev.type !== 'wallShift') return;
    this.until.set(`${ev.tx},${ev.ty}`, { tx: ev.tx, ty: ev.ty, untilMs: ev.untilMs });
  }

  /** Đoạn còn chớp ở giờ sim `timeMs` (hết 2,0 s → bỏ, về màu thường). */
  list(timeMs: number, reduce: boolean): MinimapFlash[] {
    const out: MinimapFlash[] = [];
    for (const [k, f] of this.until) {
      if (timeMs >= f.untilMs) {
        this.until.delete(k);
        continue;
      }
      const since = timeMs - (f.untilMs - GEAR_LIGHTS.flashMs);
      const on = reduce || Math.floor(Math.max(0, since) / GEAR_LIGHTS.flashBeatMs) % 2 === 0;
      out.push({ tx: f.tx, ty: f.ty, on, untilMs: f.untilMs });
    }
    return out;
  }
}
