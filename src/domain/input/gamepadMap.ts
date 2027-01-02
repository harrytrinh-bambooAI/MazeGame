// Ánh xạ tay cầm PS (Gamepad API "standard mapping") → thao tác game (PAD-01). Thuần dữ liệu, không DOM: test chạy ngoài trình duyệt.

export type PadBtn = 'cross' | 'circle' | 'square' | 'triangle' | 'l1' | 'r1' | 'l2' | 'r2' | 'share' | 'options' | 'touchpad' | 'up' | 'down' | 'left' | 'right';

/** Chỉ số nút theo standard mapping (PS4/PS5: ✕=0 ○=1 □=2 △=3, L2=6 R2=7, Share/Create=8, Options=9, Touchpad=17). */
export const BTN_INDEX: Record<PadBtn, number> = {
  cross: 0,
  circle: 1,
  square: 2,
  triangle: 3,
  l1: 4,
  r1: 5,
  l2: 6,
  r2: 7,
  share: 8,
  options: 9,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
  touchpad: 17,
};

/** Trong mê cung: nút → việc. `attack` giữ được (đánh lặp), còn lại bấm một lần. */
export type GameAct = 'attack' | 'K' | 'L' | 'SPACE' | 'interact' | 'lantern' | 'potion' | 'map' | 'pause' | 'bag';
export const GAME_ACT: Partial<Record<PadBtn, GameAct>> = {
  cross: 'attack',
  circle: 'K',
  square: 'L',
  triangle: 'SPACE',
  r1: 'interact',
  l1: 'lantern',
  l2: 'potion',
  r2: 'map',
  options: 'pause',
  share: 'bag',
  touchpad: 'bag',
};

/** Nhãn phím hiển thị trên HUD khi có tay cầm (thay J/K/L/␣). */
export const PAD_LABEL = { J: '✕', K: '○', L: '□', SPACE: '△', E: 'R1' } as const;

/** Vùng chết cần analog (bán kính). */
export const DEADZONE = 0.25;

/** Vùng chết hình tròn, co giãn lại để ngay ngoài vùng chết bắt đầu từ 0 (không "giật" khi vừa chạm ngưỡng). */
export function applyDeadzone(x: number, y: number, dz = DEADZONE): { x: number; y: number } {
  const m = Math.hypot(x, y);
  if (m < dz) return { x: 0, y: 0 };
  const k = Math.min(1, (m - dz) / (1 - dz)) / m;
  return { x: x * k, y: y * k };
}

export interface PadLike {
  axes: ArrayLike<number>;
  buttons: ArrayLike<{ pressed: boolean; value?: number }>;
}

export interface PadRead {
  mx: number;
  my: number;
  down: Set<PadBtn>;
}

/** Đọc một tay cầm: D-pad ưu tiên hơn cần trái; cần trái qua vùng chết. */
export function readPad(p: PadLike, skipDpadX = false): PadRead {
  const down = new Set<PadBtn>();
  for (const [b, i] of Object.entries(BTN_INDEX) as [PadBtn, number][]) {
    const bt = p.buttons[i];
    if (bt && (bt.pressed || (bt.value ?? 0) > 0.5)) down.add(b);
  }
  let { x, y } = applyDeadzone(p.axes[0] ?? 0, p.axes[1] ?? 0);
  const dx = skipDpadX ? 0 : (down.has('right') ? 1 : 0) - (down.has('left') ? 1 : 0);
  const dy = (down.has('down') ? 1 : 0) - (down.has('up') ? 1 : 0);
  if (dx || dy) {
    const n = Math.hypot(dx, dy);
    x = dx / n;
    y = dy / n;
  }
  return { mx: x, my: y, down };
}

/** Nút vừa được nhấn xuống giữa hai lần đọc. */
export function pressedEdges(prev: ReadonlySet<PadBtn>, cur: ReadonlySet<PadBtn>): PadBtn[] {
  return [...cur].filter((b) => !prev.has(b));
}

/** Hướng menu rời rạc từ vector di chuyển (trục trội, ngưỡng 0,6). */
export function navDir(mx: number, my: number): 'up' | 'down' | 'left' | 'right' | null {
  if (Math.max(Math.abs(mx), Math.abs(my)) < 0.6) return null;
  if (Math.abs(mx) > Math.abs(my)) return mx > 0 ? 'right' : 'left';
  return my > 0 ? 'down' : 'up';
}
