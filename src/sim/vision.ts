// Tầm nhìn & ngày đêm (Input mục 9). Tính theo ô: ô nào nhìn thấy (tường che), đã khám phá, mức sáng.
// Tính lại chỉ khi anh hùng đổi ô / bán kính đổi / cửa mở — không tính mỗi khung hình.
import { Grid, TILE, type Vec } from './grid';

/** [cân bằng] Input 9.1: ngày 5', đêm 5', ngày 8–10 ô, đêm tối thiểu 4–5 ô, co dần 30–60 s. */
export const DAY_NIGHT = {
  dayMs: 5 * 60_000,
  nightMs: 5 * 60_000,
  /** Thời gian co/giãn tầm nhìn ở đầu pha đêm / đầu pha ngày. */
  transitionMs: 45_000,
  dayRadius: 9,
  nightRadius: 4.5,
  /** Báo trước khi sắp vào đêm (ms). */
  warnMs: 20_000,
} as const;

/** Tầm nhìn tối thiểu (ô) khi đứng trong sương (Docs/M4-REGIONS: sương ban đêm không co vùng sáng dưới 4 ô). */
export const FOG_MIN_SIGHT = 4;

/** [cân bằng] IN-46: ban đêm lớp tối chỉ chừa quanh bé ~2 ô (tầm nhìn sim vẫn 4,5 ô — chỉ phần vẽ thu hẹp); đèn lồng/pet soi xa hơn. */
export const NIGHT_SIGHT_TILES = 2;
/** Ban đêm: đèn lồng cộng ×1,5 ô (+2 → +3) và vùng sáng pet ×1,5 (chỉ nguồn sáng có sẵn). */
export const NIGHT_LIGHT_BOOST = 1.5;

export type Phase = 'day' | 'dusk' | 'night' | 'dawn';

export interface ClockState {
  phase: Phase;
  /** 0 = ngày hẳn, 1 = đêm hẳn. */
  nightness: number;
  /** ms còn lại tới lần đổi pha kế tiếp (ngày → đêm hoặc đêm → ngày). */
  untilSwitchMs: number;
  /** Sắp vào đêm (hiện cảnh báo). */
  nightSoon: boolean;
}

export type DayNightConfig = { readonly [K in keyof typeof DAY_NIGHT]: number };

/** `cfg`: combat.dayNight trong dữ liệu (chỉnh được lúc kiểm thử), vắng → DAY_NIGHT. */
export function clockAt(timeMs: number, enabled: boolean, cfg: DayNightConfig = DAY_NIGHT): ClockState {
  if (!enabled) return { phase: 'day', nightness: 0, untilSwitchMs: Infinity, nightSoon: false };
  const { dayMs, nightMs, transitionMs, warnMs } = cfg;
  const t = timeMs % (dayMs + nightMs);
  if (t < dayMs) {
    // Đầu ngày: giãn dần từ đêm — trừ lúc mới vào màn (chu kỳ đầu): vào màn là giữa ban ngày, không phải bình minh
    // (trước đây mọi mê cung mở ra ở tầm nhìn đêm 4,5 ô trong khi đồng hồ ghi "Ngày").
    const firstCycle = timeMs < dayMs + nightMs;
    const dawning = t < transitionMs && !firstCycle;
    const nightness = dawning ? 1 - t / transitionMs : 0;
    return { phase: dawning ? 'dawn' : 'day', nightness, untilSwitchMs: dayMs - t, nightSoon: dayMs - t <= warnMs };
  }
  const n = t - dayMs;
  const nightness = n < transitionMs ? n / transitionMs : 1;
  return { phase: n < transitionMs ? 'dusk' : 'night', nightness, untilSwitchMs: dayMs + nightMs - t, nightSoon: false };
}

export interface LightSource {
  pos: Vec;
  /** Bán kính sáng (ô). */
  radius: number;
}

export class Vision {
  /** Mức sáng 0..1 mỗi ô (0 = tối hẳn). */
  readonly light: Float32Array;
  /** 1 = đang nhìn thấy (trong tầm & không bị che). */
  readonly visible: Uint8Array;
  /** 1 = đã từng thấy (bản đồ nhớ đường). */
  readonly explored: Uint8Array;
  /** Tăng mỗi lần dữ liệu đổi — lớp vẽ so sánh để biết khi nào vẽ lại. */
  version = 0;
  private lastKey = '';
  /** Ánh sáng cố định (đèn trụ, trạm…) — lớp vẽ đọc để không làm tối chúng ban đêm. */
  readonly staticLight: Float32Array;

  constructor(
    private grid: Grid,
    private sources: LightSource[],
  ) {
    const n = grid.w * grid.h;
    this.light = new Float32Array(n);
    this.visible = new Uint8Array(n);
    this.explored = new Uint8Array(n);
    this.staticLight = new Float32Array(n);
    this.bakeStatic();
  }

  /** Ô (tx,ty) có thấy được từ điểm `from` không — tường đích vẫn thấy được (để vẽ mặt tường). */
  private seen(from: Vec, tx: number, ty: number): boolean {
    const g = this.grid;
    let cx = Grid.tileOf(from.x);
    let cy = Grid.tileOf(from.y);
    const bx = tx * TILE + TILE / 2;
    const by = ty * TILE + TILE / 2;
    const dx = bx - from.x;
    const dy = by - from.y;
    const sx = Math.sign(dx);
    const sy = Math.sign(dy);
    const tdx = sx ? Math.abs(TILE / dx) : Infinity;
    const tdy = sy ? Math.abs(TILE / dy) : Infinity;
    let mx = sx ? (sx > 0 ? (cx + 1) * TILE - from.x : from.x - cx * TILE) / Math.abs(dx) : Infinity;
    let my = sy ? (sy > 0 ? (cy + 1) * TILE - from.y : from.y - cy * TILE) / Math.abs(dy) : Infinity;
    for (let guard = 0; guard < 256; guard++) {
      if (cx === tx && cy === ty) return true;
      if (g.blocksSight(cx, cy) && guard > 0) return false;
      if (mx < my) {
        mx += tdx;
        cx += sx;
      } else {
        my += tdy;
        cy += sy;
      }
    }
    return false;
  }

  /** Nơi an toàn sáng hoàn toàn (làng): mọi ô thấy & đã khám phá. */
  lightAll() {
    this.light.fill(1);
    this.visible.fill(1);
    this.explored.fill(1);
    this.lastKey = 'all';
    this.fullyLit = true;
    this.version++;
  }
  fullyLit = false;

  /** Thêm nguồn sáng cố định (đèn trụ vừa thắp) rồi tính lại. */
  addSource(src: LightSource) {
    this.sources.push(src);
    this.bakeStatic();
  }

  /** Ánh sáng cố định (trạm an toàn, lối thoát…) — chỉ tính lại khi bố cục đổi (cửa mở). */
  bakeStatic() {
    this.slots.length = 0; // bố cục đổi → bản đã tính của từng anh hùng hết hiệu lực
    this.staticLight.fill(0);
    for (const s of this.sources) this.cast(s.pos, s.radius, this.staticLight, null);
    this.lastKey = '';
  }

  /** Bản tính sẵn tầm nhìn của từng nguồn "anh hùng" (đội nhiều anh hùng): chỉ tính lại nguồn nào vừa nhích, các bạn đứng yên dùng lại. */
  private slots: { key: string; idx: number[]; lit: number[] }[] = [];

  /** Giống `cast(..., visible)` nhưng ghi ra danh sách (ô, độ sáng) để dùng lại. */
  private castList(from: Vec, radius: number): { idx: number[]; lit: number[] } {
    const g = this.grid;
    const idx: number[] = [];
    const lit: number[] = [];
    const ctx = Grid.tileOf(from.x);
    const cty = Grid.tileOf(from.y);
    const r = Math.ceil(radius) + 1;
    for (let ty = Math.max(0, cty - r); ty <= Math.min(g.h - 1, cty + r); ty++) {
      for (let tx = Math.max(0, ctx - r); tx <= Math.min(g.w - 1, ctx + r); tx++) {
        const d = Math.hypot(tx * TILE + TILE / 2 - from.x, ty * TILE + TILE / 2 - from.y) / TILE;
        if (d > radius + 0.5 || !this.seen(from, tx, ty)) continue;
        idx.push(ty * g.w + tx);
        lit.push(Math.min(1, Math.max(0, (radius + 0.5 - d) / 1.5)));
      }
    }
    return { idx, lit };
  }

  private applySlot(src: Vec, radius: number, slot: number) {
    const key = `${Math.round((src.x / TILE) * 4)},${Math.round((src.y / TILE) * 4)},${radius.toFixed(2)}`;
    let s = this.slots[slot];
    if (!s || s.key !== key) s = this.slots[slot] = { key, ...this.castList(src, radius) };
    const { idx, lit } = s;
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k]!;
      if (lit[k]! > this.light[i]!) this.light[i] = lit[k]!;
      this.visible[i] = 1;
      this.explored[i] = 1;
    }
  }

  private cast(from: Vec, radius: number, out: Float32Array, visible: Uint8Array | null) {
    const g = this.grid;
    const ctx = Grid.tileOf(from.x);
    const cty = Grid.tileOf(from.y);
    const r = Math.ceil(radius) + 1;
    for (let ty = Math.max(0, cty - r); ty <= Math.min(g.h - 1, cty + r); ty++) {
      for (let tx = Math.max(0, ctx - r); tx <= Math.min(g.w - 1, ctx + r); tx++) {
        const d = Math.hypot(tx * TILE + TILE / 2 - from.x, ty * TILE + TILE / 2 - from.y) / TILE;
        if (d > radius + 0.5 || !this.seen(from, tx, ty)) continue;
        const i = ty * g.w + tx;
        // Mép mềm 1,5 ô cuối.
        const l = Math.min(1, Math.max(0, (radius + 0.5 - d) / 1.5));
        if (l > out[i]!) out[i] = l;
        if (visible) {
          visible[i] = 1;
          this.explored[i] = 1;
        }
      }
    }
  }

  /**
   * Cập nhật theo vị trí anh hùng + bán kính hiện tại. Trả true nếu có thay đổi.
   * `others`: các bạn đồng đội (đội nhiều anh hùng) — hợp tầm nhìn của cả đội; tâm lượng tử 1/4 ô như anh hùng chính. Rỗng = như trước.
   */
  update(hero: Vec, radius: number, extra: LightSource[] = [], others: LightSource[] = []): boolean {
    if (this.fullyLit) return false;
    // Tâm vòng sáng = vị trí THẬT của anh hùng (lượng tử 1/4 ô), không phải ô đang đứng: trước đây chỉ tính lại khi đổi ô,
    // nên tâm tụt lại sau lưng tới 1 ô và tầm nhìn phía trước ngắn đi nửa-một ô (đáng kể khi đêm chỉ còn 4,5 ô).
    const key = `${Math.round((hero.x / TILE) * 4)},${Math.round((hero.y / TILE) * 4)},${radius.toFixed(2)},${extra.map((e) => `${Grid.tileOf(e.pos.x)}:${Grid.tileOf(e.pos.y)}`).join()}${others.length ? `|${others.map((o) => `${Math.round((o.pos.x / TILE) * 4)},${Math.round((o.pos.y / TILE) * 4)},${o.radius.toFixed(2)}`).join(';')}` : ''}`;
    if (key === this.lastKey) return false;
    this.lastKey = key;
    this.visible.fill(0);
    this.light.set(this.staticLight);
    if (others.length) {
      // Đội: dùng bản tính sẵn cho từng anh hùng (kết quả y hệt tính lại, chỉ rẻ hơn khi bạn đứng yên).
      this.applySlot(hero, radius, 0);
      others.forEach((o, i) => this.applySlot(o.pos, o.radius, i + 1));
    } else this.cast(hero, radius, this.light, this.visible);
    for (const e of extra) this.cast(e.pos, e.radius, this.light, this.visible);
    this.version++;
    return true;
  }

  isVisible(px: number, py: number): boolean {
    const tx = Grid.tileOf(px);
    const ty = Grid.tileOf(py);
    if (tx < 0 || ty < 0 || tx >= this.grid.w || ty >= this.grid.h) return false;
    return this.visible[ty * this.grid.w + tx] === 1;
  }

  /** Khôi phục bản đồ đã khám phá khi tải lại (chuỗi base64 bitset). */
  loadExplored(b64: string) {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    for (let i = 0; i < this.explored.length; i++) this.explored[i] = (bytes[i >> 3]! >> (i & 7)) & 1;
  }

  exploredBase64(): string {
    const bytes = new Uint8Array(Math.ceil(this.explored.length / 8));
    for (let i = 0; i < this.explored.length; i++) if (this.explored[i]) bytes[i >> 3]! |= 1 << (i & 7);
    let s = '';
    for (const b of bytes) s += String.fromCharCode(b);
    return btoa(s);
  }
}
