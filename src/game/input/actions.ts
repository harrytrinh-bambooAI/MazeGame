// Danh sách thao tác bàn phím + đường chạm tương ứng (D5, Docs/platform/MOBILE.md): mọi thao tác chơi phải làm được bằng chạm.
// Thuần dữ liệu (không Phaser/DOM) để test đối chiếu chạy được ngoài trình duyệt.

export type Action = 'up' | 'down' | 'left' | 'right' | 'attack' | 'interact' | 'pause' | 'bag' | 'potion' | 'item2' | 'skillK' | 'skillL' | 'skillSpace';

/** Phím mặc định (Input 3.1). Lưu tùy chỉnh ở cài đặt hồ sơ (E14). */
export const DEFAULT_BINDINGS: Record<Action, string[]> = {
  up: ['W', 'UP'],
  down: ['S', 'DOWN'],
  left: ['A', 'LEFT'],
  right: ['D', 'RIGHT'],
  attack: ['J'],
  interact: ['E'],
  pause: ['ESC'],
  bag: ['TAB'],
  potion: ['H'],
  item2: ['U'],
  skillK: ['K'],
  skillL: ['L'],
  skillSpace: ['SPACE'],
};

/** Phím tắt riêng của HUD (HudScene đăng ký `keydown-<phím>`). `dev` = công cụ dev, không cần nút chạm. */
export const HUD_SHORTCUTS = [
  { key: 'G', id: 'hint', name: 'Gợi ý tìm đường' },
  { key: 'M', id: 'map', name: 'Bản đồ lớn' },
  /** Chỉ có nghĩa khi chơi cùng bạn: dùng bình của mình cho bạn thiếu máu (Docs/platform/MULTIPLAYER.md §B). */
  { key: 'F', id: 'help', name: 'Giúp bạn' },
  { key: 'F3', id: 'perf', name: 'Bảng hiệu năng', dev: true },
] as const;

export type HudShortcut = (typeof HUD_SHORTCUTS)[number]['id'];

/** Thao tác → phần tử chạm (data-testid) làm được việc đó. Di chuyển = cần ảo. */
export const TOUCH_PATHS: Record<Action | Exclude<HudShortcut, 'perf'>, string> = {
  up: 'touch-joystick',
  down: 'touch-joystick',
  left: 'touch-joystick',
  right: 'touch-joystick',
  attack: 'touch-j',
  skillK: 'touch-k',
  skillL: 'touch-l',
  skillSpace: 'touch-space',
  interact: 'touch-e',
  potion: 'touch-potion',
  item2: 'touch-lantern',
  bag: 'touch-bag',
  pause: 'touch-pause',
  hint: 'touch-hint',
  map: 'touch-map',
  help: 'touch-help',
};
