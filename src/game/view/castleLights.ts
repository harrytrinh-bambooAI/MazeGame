// Lâu Đài Nhật Nguyệt, phần hình thuần (không Phaser → test được): cờ vàng kim trên chân tường (US-M4CASTLE-01),
// mặt cầu tầng trên mờ đi khi có bé dưới cầu (US-M4CASTLE-07, PD-424), chấm mắt quái ẩn ban đêm + đèn trăng cyan
// ở đài trăng (US-M4CASTLE-08, PD-425). Chỉ ĐỌC trạng thái sim (vị trí, tầng, tầm nhìn, đồng hồ), không ghi gì,
// không phát sự kiện → golden không đổi.
import { TILE, type Vec } from '@/sim/grid';
import type { LevelDef } from '@/sim/level';

export const CASTLE_REGION = 'sun_moon_castle';

/** Số liệu (Docs/product/M4-DESIGN-NOTES.md CASTLE-01/07/08; PD-424, PD-425). (*) = giả định FE, chỉnh được. */
export const CASTLE_VIEW = {
  /** Cờ vàng kim cắm ở chân tường, cách nhau ≥ bannerEvery ô theo đường chéo băm (*). */
  bannerEvery: 6,
  /** Mặt cầu khi có bé (hoặc quái) dưới cầu: alpha 0,35; chuyển 150 ms; rời thì về 1,0 (PD-424). */
  deckAlpha: 0.35,
  deckFadeMs: 150,
  /** "Ở gần" để thấy chấm mắt = trong 4,5 ô (bằng bán kính Lõi ban đêm) (PD-425). */
  eyeNearTiles: 4.5,
  /** Chấm mắt mờ ≈ 0,4; 2 chấm đỏ, không chớp. */
  eyeAlpha: 0.4,
  eyeColor: 0xff4d2e,
  /** Đèn trăng ở đài trăng (= điểm an toàn): quầng cyan 2 ô, chỉ hiện về đêm. */
  moonLampTiles: 2,
  moonColor: 0x5ef2ff,
  moonGlow: 0.4,
} as const;

// ---------------------------------------------------------------- CASTLE-01 · cờ vàng kim

export interface Banner {
  tx: number;
  ty: number;
}

/**
 * Cờ vàng kim ở chân tường đá trắng: ô sàn ngay dưới một ô tường (mặt tường hướng về người chơi), không đè vật thể,
 * nhịp theo (tx + ty) % bannerEvery để rải đều mà không cần rng (bố cục cố định theo màn).
 */
export function castleBanners(level: LevelDef): Banner[] {
  const { grid, spawns } = level;
  const taken = new Set(spawns.map((s) => `${s.tx},${s.ty}`));
  const out: Banner[] = [];
  for (let ty = 1; ty < grid.h - 1; ty++) {
    for (let tx = 1; tx < grid.w - 1; tx++) {
      if ((tx + ty) % CASTLE_VIEW.bannerEvery !== 0) continue;
      if (grid.isSolid(tx, ty) || !grid.isWall(tx, ty - 1) || taken.has(`${tx},${ty}`)) continue;
      out.push({ tx, ty });
    }
  }
  return out;
}

// ---------------------------------------------------------------- CASTLE-07 · cầu mờ khi có bé bên dưới

/** Ô mặt cầu (không tính cầu thang) theo chỉ số ty*w+tx. */
export function deckTilesOf(bridges: readonly { path: readonly (readonly [number, number])[] }[], w: number): Set<number> {
  const s = new Set<number>();
  for (const b of bridges) b.path.forEach(([tx, ty], i) => i > 0 && i < b.path.length - 1 && s.add(ty * w + tx));
  return s;
}

/** Điểm (px) nằm dưới hoặc sát mặt cầu (ô chứa nó hoặc 8 ô quanh là mặt cầu): thân nhân vật cao ~1 ô nên sát cầu cũng bị che. */
export function nearDeck(deck: ReadonlySet<number>, w: number, p: Vec): boolean {
  const tx = Math.floor(p.x / TILE);
  const ty = Math.floor(p.y / TILE);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (deck.has((ty + dy) * w + tx + dx)) return true;
  return false;
}

/**
 * Có cần làm mờ mặt cầu không: BẤT KỲ bé nào (mình hay đồng đội, PD-424) đang ở tầng 0 và dưới/sát cầu,
 * hoặc quái đang đứng ngay dưới cầu (để vẫn thấy quái).
 */
export function deckShouldFade(
  deck: ReadonlySet<number>,
  w: number,
  heroes: readonly { pos: Vec; layer: number; removed?: boolean }[],
  enemies: readonly { pos: Vec; alive: boolean }[] = [],
): boolean {
  if (deck.size === 0) return false;
  for (const h of heroes) if (!h.removed && h.layer === 0 && nearDeck(deck, w, h.pos)) return true;
  for (const e of enemies) if (e.alive && deck.has(Math.floor(e.pos.y / TILE) * w + Math.floor(e.pos.x / TILE))) return true;
  return false;
}

/** Bước alpha mặt cầu theo thời gian thật: đi thẳng về đích với tốc độ (1 − 0,35)/150 ms → đổi trọn trong đúng 150 ms. */
export function stepDeckAlpha(current: number, fade: boolean, dtMs: number): number {
  const target = fade ? CASTLE_VIEW.deckAlpha : 1;
  const rate = (1 - CASTLE_VIEW.deckAlpha) / CASTLE_VIEW.deckFadeMs;
  const step = rate * Math.max(0, dtMs);
  if (Math.abs(target - current) <= step) return target;
  return current + Math.sign(target - current) * step;
}

// ---------------------------------------------------------------- CASTLE-08 · đêm: chấm mắt + đèn trăng

export interface EyeDot {
  uid: number;
  x: number;
  y: number;
  alpha: number;
}

/**
 * Chấm mắt quái ẩn (PD-425): chỉ ở Lâu Đài, về đêm. Quái còn sống, không chui ẩn (`hidden`), KHÔNG nằm trong vùng thấy
 * (sprite đã ẩn) nhưng cách một bé bất kỳ ≤ 4,5 ô → 2 chấm đỏ mờ. Quái trong vùng sáng thì hiện bình thường (không chấm).
 * Vùng báo đòn cam vẫn vẽ trên lớp tối (DEPTH.telegraphTop) — không phụ thuộc hàm này.
 */
export function eyeDots(
  night: boolean,
  heroes: readonly { pos: Vec; removed?: boolean }[],
  enemies: readonly { uid: number; pos: Vec; alive: boolean; hidden: boolean }[],
  isVisible: (x: number, y: number) => boolean,
): EyeDot[] {
  if (!night) return [];
  const near = CASTLE_VIEW.eyeNearTiles * TILE;
  const out: EyeDot[] = [];
  for (const e of enemies) {
    if (!e.alive || e.hidden || isVisible(e.pos.x, e.pos.y)) continue;
    if (!heroes.some((h) => !h.removed && Math.hypot(h.pos.x - e.pos.x, h.pos.y - e.pos.y) <= near)) continue;
    out.push({ uid: e.uid, x: e.pos.x, y: e.pos.y, alpha: CASTLE_VIEW.eyeAlpha });
  }
  return out;
}

export interface MoonLamp {
  x: number;
  y: number;
  /** Bán kính quầng (px) = 2 ô. */
  r: number;
}

/** Đèn trăng ở đài trăng (= điểm an toàn của Lâu Đài, M4-REGIONS §5). */
export function moonLamps(safes: readonly { tx: number; ty: number }[]): MoonLamp[] {
  return safes.map((s) => ({ x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2, r: CASTLE_VIEW.moonLampTiles * TILE }));
}

/** Độ đậm quầng trăng theo đêm: ngày 0, đêm hẳn moonGlow. */
export const moonGlowAlpha = (nightness: number) => CASTLE_VIEW.moonGlow * Math.max(0, Math.min(1, nightness));
