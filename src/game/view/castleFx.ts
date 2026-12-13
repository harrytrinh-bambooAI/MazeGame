// Logic hình thuần cho quái + gương Lâu Đài Nhật Nguyệt (S5-a+c phần hình, không Phaser → test được). Chỉ đọc sự kiện sim:
// - Long Vuốt Thép `long_vuot` (hành vi `claw_pounce`): atlas riêng `creep_long_vuot` (PD-455: nhún 4 khung, vồ/trượt, quay đầu);
//   thiếu atlas → dự phòng: atlas Long Giáp tô THÉP XANH + vuốt vàng kim vẽ bằng đồ họa; enemyFx `claw_crouch` (nhún 4 khung), `claw_slide` (vệt cào vàng), `claw_turn`
//   (vòng ngắm cyan dưới chân + mũi tên xuống: "đánh ngay!").
// - Long Phun Nguyệt: đạn `moon_orb` (cầu trăng có vệt cyan), `moon_orb_night` (quầng to/sáng hơn), enemyFx `mouth_glow`.
// - Gương bấm E đặt lại: bossFx `mirror_reset` → vòng vàng co về gương + cung mũi tên ↺ cyan.
// Phong cách: vàng kim + cyan trăng, ngầu (thép, vuốt, ngắm), không dễ thương. Giảm chuyển động: không lóe/nhấp nháy, hình tĩnh.

export const CASTLE_FX = {
  gold: 0xffd25a,
  moon: 0x5ef2ff,
  white: 0xffffff,
  /** Tô thép xanh lên atlas Long Giáp (khác hẳn vàng đồng của Long Giáp). */
  clawTint: 0x9fb8d8,
  /** Số khung nhún (khớp CLAW_CROUCH_FRAMES của sim). */
  crouchFrames: 4,
  /** Độ nén dọc theo khung nhún 1..4 (thân hạ thấp dần, rộng ra chút) — khung 4 sát đất nhất. */
  crouchScaleY: [0.94, 0.88, 0.82, 0.76] as readonly number[],
  /** Vệt cào: số vạch song song + độ dài (px) + thời gian tắt. */
  slideMarks: 3,
  slideLen: 46,
  slideMs: 450,
  /** Vòng ngắm lúc quay đầu: bán kính (px) — to hơn thân để nhìn ra từ xa. */
  turnRing: 30,
  /** Cầu trăng: lõi, quầng ngày / đêm (px), đốt vệt. */
  orbCore: 7,
  orbHaloDay: 13,
  orbHaloNight: 22,
  orbTrailDots: 6,
  orbTrailGap: 9,
  /** Gương đặt lại: vòng co từ 56 → 14 px trong 520 ms. */
  resetMs: 520,
  resetFrom: 56,
  resetTo: 14,
} as const;

export type Dot = { x: number; y: number; r: number; alpha: number };

/** Atlas vẽ quái: có atlas riêng `creep_<id>` đã nạp (vd Long Vuốt Thép đang mượn Long Giáp trong dữ liệu) thì dùng, không thì `def.atlas`.
 *  Chỉ đổi hình — dữ liệu sim (enemies.json) giữ nguyên. */
export function enemyAtlas(def: { id: string; atlas: string | null }, exists: (key: string) => boolean): string | null {
  const own = `creep_${def.id}`;
  return own !== def.atlas && (exists(own) || exists(`${own}-0`)) ? own : def.atlas;
}

/** Diện mạo riêng theo id quái (chỉ quái Lâu Đài cần vẽ thêm). null = vẽ như cũ. `ownAtlas` = đã có atlas riêng → art tự có màu/vuốt/nhún. */
export function enemyLook(id: string, ownAtlas = false): { tint: number; claws: boolean } | null {
  if (ownAtlas) return null;
  return id === 'long_vuot' ? { tint: CASTLE_FX.clawTint, claws: true } : null;
}

/** Khung nhún 0..3 tại `t` ms trong tổng `ms`; hết `ms` → -1 (đứng thẳng lại). Giảm chuyển động → giữ khung 3 tĩnh. */
export function crouchFrame(t: number, ms: number, reduce: boolean): number {
  if (t < 0 || t >= ms) return -1;
  if (reduce) return CASTLE_FX.crouchFrames - 1;
  return Math.min(CASTLE_FX.crouchFrames - 1, Math.floor((t / Math.max(1, ms)) * CASTLE_FX.crouchFrames));
}

/** Tỉ lệ (sx, sy) của thân theo khung nhún; -1 → (1,1). Bảo toàn diện tích gần đúng: sx = 1 + (1 − sy)/2. */
export function crouchScale(frame: number): { sx: number; sy: number } {
  if (frame < 0) return { sx: 1, sy: 1 };
  const sy = CASTLE_FX.crouchScaleY[Math.min(frame, CASTLE_FX.crouchScaleY.length - 1)]!;
  return { sx: 1 + (1 - sy) / 2, sy };
}

/** Vuốt vàng kim ở hai chân trước: mỗi bên 3 móc cong, quay theo hướng mặt (`flip` = quay trái). Toạ độ so với chân khung. */
export function clawHooks(flip: boolean, crouch: number): { x1: number; y1: number; x2: number; y2: number }[] {
  const s = flip ? -1 : 1;
  const lift = crouch >= 0 ? 4 + crouch * 2 : 0; // nhún thì vuốt bấm xuống, xoè rộng hơn
  const out: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (const foot of [10, 22]) {
    for (let i = 0; i < 3; i++) {
      const x1 = s * (foot + i * 3);
      const y1 = -8 + lift * 0.3;
      out.push({ x1, y1, x2: x1 + s * (6 + lift * 0.5), y2: y1 + 6 });
    }
  }
  return out;
}

/** Vệt cào thép trên sàn sau cú vồ: `n` vạch song song NGƯỢC hướng lao, mờ dần theo `t`. Giảm chuyển động → tĩnh, mờ đều. */
export function slideMarks(x: number, y: number, dir: { x: number; y: number } | undefined, t: number, reduce: boolean): { x1: number; y1: number; x2: number; y2: number; alpha: number }[] {
  const { slideMarks: n, slideLen, slideMs } = CASTLE_FX;
  if (t < 0 || t >= slideMs) return [];
  const d = dir && (dir.x || dir.y) ? dir : { x: 1, y: 0 };
  const v = Math.hypot(d.x, d.y);
  const ux = d.x / v;
  const uy = d.y / v;
  const alpha = reduce ? 0.7 : 0.9 * (1 - t / slideMs);
  const out = [];
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * 8; // dịch ngang so với hướng lao
    const ox = -uy * off;
    const oy = ux * off;
    out.push({ x1: x + ox, y1: y + oy, x2: x + ox - ux * slideLen, y2: y + oy - uy * slideLen, alpha });
  }
  return out;
}

/** Vòng ngắm lúc quay đầu (sơ hở): alpha đặc 0,85 suốt `ms`, 300 ms cuối mờ đều (không chớp). */
export function turnRingAlpha(t: number, ms: number): number {
  if (t < 0 || t >= ms) return 0;
  const tail = Math.min(300, ms);
  return t < ms - tail ? 0.85 : 0.85 * ((ms - t) / tail);
}

export const isMoonOrb = (fx: string | undefined) => fx === 'moon_orb' || fx === 'moon_orb_night';

/** Clip atlas cầu trăng (fx_enemies, PD-455): `moon_orb` / `moon_orb_night`. Thiếu clip → FxView vẽ đồ họa dự phòng. */
export const moonOrbClip = (fx: string) => `fx_enemies.${fx}.side`;

/** Cầu trăng: lõi trắng + quầng cyan; đêm quầng to và đậm hơn (AC-M4CASTLE-10-2). */
export function moonOrbLook(fx: string): { core: number; halo: number; haloR: number; haloAlpha: number } {
  const night = fx === 'moon_orb_night';
  return {
    core: CASTLE_FX.white,
    halo: CASTLE_FX.moon,
    haloR: night ? CASTLE_FX.orbHaloNight : CASTLE_FX.orbHaloDay,
    haloAlpha: night ? 0.6 : 0.35,
  };
}

/** Vệt cầu trăng: đốt nối đuôi ngược hướng bay, nhỏ và mờ dần. Đứng yên → không vệt. */
export function moonTrail(x: number, y: number, vx: number, vy: number, night: boolean): Dot[] {
  const v = Math.hypot(vx, vy);
  if (v === 0) return [];
  const n = CASTLE_FX.orbTrailDots;
  const out: Dot[] = [];
  for (let i = 1; i <= n; i++) {
    const k = 1 - i / (n + 1);
    out.push({ x: x - (vx / v) * CASTLE_FX.orbTrailGap * i, y: y - (vy / v) * CASTLE_FX.orbTrailGap * i, r: 2 + 5 * k, alpha: (night ? 0.8 : 0.6) * k });
  }
  return out;
}

/** Miệng sáng lúc báo trước: bán kính + độ đậm lớn dần theo thời gian nạp; đêm (`night`) sáng hơn. Giảm chuyển động → đầy sẵn, tĩnh. */
export function mouthGlow(t: number, ms: number, night: boolean, reduce: boolean): { r: number; alpha: number } | null {
  if (t < 0 || t >= ms) return null;
  const f = reduce ? 1 : Math.min(1, t / Math.max(1, ms));
  return { r: 5 + (night ? 9 : 6) * f, alpha: (night ? 0.55 : 0.4) + 0.4 * f };
}

/** Vị trí miệng (so với tâm va chạm): lệch theo hướng phun, cao ngang đầu. */
export function mouthAt(x: number, y: number, dir: { x: number; y: number } | undefined): { x: number; y: number } {
  const d = dir ?? { x: 0, y: 0 };
  return { x: x + d.x * 18, y: y - 40 + d.y * 8 };
}

/** Gương đặt lại: vòng vàng co về gương + cung ↺ cyan. Giảm chuyển động → vòng đứng ở cỡ nhỏ, mờ đều. */
export function resetRing(t: number, reduce: boolean): { r: number; alpha: number; arc: number } | null {
  const { resetMs, resetFrom, resetTo } = CASTLE_FX;
  if (t < 0 || t >= resetMs) return null;
  const k = t / resetMs;
  if (reduce) return { r: resetTo + 10, alpha: 0.85 * (1 - k), arc: Math.PI * 1.5 };
  const ease = 1 - (1 - k) * (1 - k);
  return { r: resetFrom + (resetTo - resetFrom) * ease, alpha: 0.95 * (1 - k * 0.6), arc: Math.PI * 1.5 * Math.min(1, k * 1.6) };
}

/** Các enemyFx Lâu Đài FxView vẽ; `claw_crouch` thì EnemyView nhún thân. */
export const CASTLE_ENEMY_FX = ['claw_crouch', 'claw_slide', 'claw_turn', 'mouth_glow'] as const;
