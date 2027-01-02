// #63 (AC-103G-63-*, spec DO-BAY-LEN-CAP-103): đồ bay vào HUD. Phần thuần: đường bay, cộng dồn «+N», số cấp.
// Mọi số px là px màn hình (CSS); `geo.k` đổi sang đơn vị HUD. Dùng lại đúng 10 ô, không tạo vật mới mỗi khung.

export const FLY = { max: 10, popMs: 80, flyMs: 520, holdMs: 1000, sellMs: 120, gapMs: 90, bumpMs: 180, levelInMs: 180, levelOutMs: 180 } as const;

export interface Pt { x: number; y: number }
export interface LootItem { icon: string; color: string; autoSold: boolean }
export interface Loot { x: number; y: number; gold: number; items: LootItem[] }
/** `bag` = giữa cạnh dưới nút Balo; `chip` = đích thay thế khi không có nút Balo (chip cấp của khung nhân vật). */
export interface FlyGeo { k: number; gold: Pt; bag: Pt; chip?: Pt; frameRight: number; reduce: boolean }

export interface FlySlot {
  on: boolean;
  kind: 'coin' | 'item';
  /** `fly` bay về đích · `sell` đứng tại chỗ rơi (món tự bán) · `still` đứng yên dưới Balo (giảm chuyển động). */
  mode: 'fly' | 'sell' | 'still';
  icon: string;
  /** Màu độ hiếm (#rrggbb) — viền đĩa nền. */
  color: string;
  /** ms từ lúc bắt đầu; âm = còn chờ. */
  age: number;
  gold: number;
  from: Pt; ctrl: Pt; to: Pt;
  x: number; y: number;
  /** Cỡ hình (px CSS); 0 = đang chờ, không vẽ. */
  size: number;
}

const slot = (): FlySlot => ({ on: false, kind: 'coin', mode: 'fly', icon: '', color: '', age: 0, gold: 0, from: { x: 0, y: 0 }, ctrl: { x: 0, y: 0 }, to: { x: 0, y: 0 }, x: 0, y: 0, size: 0 });

export class LootFly {
  readonly slots: FlySlot[] = Array.from({ length: FLY.max }, slot);
  private popN = 0;
  private popAge: number = FLY.holdMs;
  levelN = 0;
  levelAge: number = FLY.holdMs;

  constructor(private onBag: () => void = () => {}) {}

  add(loot: Loot, geo: FlyGeo) {
    const s: Pt = { x: loot.x, y: loot.y };
    const kept = loot.items.filter((i) => !i.autoSold);
    const sold = loot.items.filter((i) => i.autoSold);
    if (geo.reduce) {
      this.addGold(loot.gold);
      const wait = this.levelAge < FLY.holdMs ? FLY.holdMs - this.levelAge : 0; // số cấp trước, món sau
      const shown = kept.slice(0, 3);
      shown.forEach((it, i) => {
        const at = { x: geo.bag.x + (i - (shown.length - 1) / 2) * 44 * geo.k, y: geo.bag.y + 32 * geo.k };
        this.take('item', 'still', it, -wait, 0, at, at, at);
      });
      return;
    }
    const chip = geo.chip;
    const d: Pt = chip ?? { x: geo.bag.x, y: geo.bag.y + 12 * geo.k };
    sold.forEach((it) => this.take('item', 'sell', it, 0, 0, s, s, s));
    kept.forEach((it, i) => {
      const c = { x: d.x, y: Math.max((s.y + d.y) / 2, d.y + 30 * geo.k) };
      if (!this.take('item', 'fly', it, -i * FLY.gapMs, 0, s, c, d)) this.onBag();
    });
    if (loot.gold > 0) {
      const g = geo.gold;
      const c = { x: Math.max(geo.frameRight + 40 * geo.k, g.x + 0.45 * (s.x - g.x)), y: g.y + 8 * geo.k };
      if (!this.take('coin', 'fly', null, sold.length ? -FLY.sellMs : 0, loot.gold, s, c, g)) this.addGold(loot.gold);
    }
  }

  private take(kind: FlySlot['kind'], mode: FlySlot['mode'], it: LootItem | null, age: number, gold: number, from: Pt, ctrl: Pt, to: Pt): boolean {
    const f = this.slots.find((v) => !v.on);
    if (!f) return false;
    Object.assign(f, { on: true, kind, mode, icon: it?.icon ?? 'coin', color: it?.color ?? '', age, gold, from, ctrl, to });
    this.place(f);
    return true;
  }

  private addGold(n: number) {
    if (n <= 0) return;
    if (this.popAge >= FLY.holdMs) this.popN = 0;
    this.popN += n;
    this.popAge = 0;
  }

  private place(f: FlySlot) {
    const big = f.kind === 'coin' ? 26 : 32;
    const small = f.kind === 'coin' ? 18 : 22;
    const t = f.mode === 'fly' ? Math.min(1, Math.max(0, (f.age - FLY.popMs) / FLY.flyMs)) : 0;
    const e = (1 - Math.cos(Math.PI * t)) / 2; // Sine.inOut
    const u = 1 - e;
    f.x = u * u * f.from.x + 2 * u * e * f.ctrl.x + e * e * f.to.x;
    f.y = u * u * f.from.y + 2 * u * e * f.ctrl.y + e * e * f.to.y;
    const pop = f.mode === 'fly' ? 0.5 + 0.5 * Math.min(1, Math.max(0, f.age) / FLY.popMs) : 1;
    f.size = f.age < 0 ? 0 : (big + (small - big) * e) * pop;
  }

  /** Lên nhiều cấp một lúc: chỉ giữ số cuối. */
  level(n: number) {
    this.levelN = n;
    this.levelAge = 0;
  }

  step(dt: number) {
    if (dt <= 0) return;
    this.popAge += dt;
    this.levelAge += dt;
    for (const f of this.slots) {
      if (!f.on) continue;
      f.age += dt;
      const life = f.mode === 'fly' ? FLY.popMs + FLY.flyMs : f.mode === 'sell' ? FLY.sellMs : FLY.holdMs;
      if (f.age < life) {
        this.place(f);
        continue;
      }
      f.on = false;
      if (f.mode !== 'fly') continue;
      if (f.kind === 'coin') this.addGold(f.gold);
      else this.onBag();
    }
  }

  /** Chữ ô vàng đang hiện «+N»; null = hiện tổng. */
  goldLabel(): string | null {
    return this.popAge < FLY.holdMs && this.popN > 0 ? `+${this.popN.toLocaleString('vi-VN')}` : null;
  }

  goldScale(reduce: boolean): number {
    return !reduce && this.goldLabel() && this.popAge < FLY.bumpMs ? 1 + 0.22 * Math.sin((Math.PI * this.popAge) / FLY.bumpMs) : 1;
  }

  levelLook(reduce: boolean): { alpha: number; scale: number } | null {
    const a = this.levelAge;
    if (a >= FLY.holdMs) return null;
    if (reduce) return { alpha: 1, scale: 1 };
    const out = FLY.holdMs - FLY.levelOutMs;
    return { alpha: a > out ? (FLY.holdMs - a) / FLY.levelOutMs : 1, scale: a < FLY.levelInMs ? 1.5 - 0.5 * (a / FLY.levelInMs) : 1 };
  }
}
