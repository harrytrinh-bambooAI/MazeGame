// Hợp đồng giữa pipeline ảnh (tools/asset-pipeline) và game.
// Pipeline sinh public/assets/manifest.json theo đúng kiểu này; game chỉ đọc manifest,
// không biết đường dẫn file cụ thể → thay ảnh không phải sửa code.

/** Hướng vẽ riêng: nhìn xuống, ngang (sang phải), nhìn lên. Hướng trái = lật ngang 'side'. */
export type Facing = 'down' | 'side' | 'up';

/** Sự kiện gắn vào khung hình: 'hit' gây sát thương, 'release' nhả đạn, 'step' bước chân, 'block' chặn đòn. */
export type FrameEvent = 'hit' | 'release' | 'step' | 'block' | 'core';

export interface AtlasEntry {
  /** Tên atlas, ví dụ "guardian_m" hoặc "tiles_forest". */
  key: string;
  /**
   * Tên atlas gốc (theo art/spec). Atlas vượt 2048² bị chia trang: key = "<group>-0", "<group>-1"…
   * (một clip không bao giờ nằm vắt hai trang; AnimClip.atlas trỏ đúng trang). Không chia thì group = key.
   * Thêm bởi E4a để tra khung tile/icon khi atlas bị chia trang.
   */
  group?: string;
  /** Đường dẫn tương đối từ public/assets, theo tỉ lệ ảnh (1 = 1×, 2 = 2×). */
  png: Record<'1' | '2', string>;
  /** File JSON kiểu Phaser "JSON Hash", cùng tỉ lệ. */
  json: Record<'1' | '2', string>;
}

export interface AnimClip {
  /** Khóa clip: "<atlas>.<clip>.<facing>", ví dụ "guardian_m.run.side". Clip không theo hướng (rescued, levelup, transform…) dùng facing "down". */
  key: string;
  atlas: string;
  /** Tên khung trong atlas, theo thứ tự phát. */
  frames: string[];
  fps: number;
  loop: boolean;
  /** Chỉ số khung (0-based) → sự kiện. */
  events?: Record<number, FrameEvent>;
}

export interface AssetManifest {
  version: 1;
  /** Kích thước khung chuẩn ở 1× (px). Nhân vật/quái: 128; ô nền: 64; icon: 64. */
  frameSize: { sprite: number; tile: number; icon: number };
  /** Điểm neo chân nhân vật trong khung sprite 1× (px). */
  spriteAnchor: { x: number; y: number };
  atlases: AtlasEntry[];
  clips: AnimClip[];
  /** Nhóm tải: "core" tải lúc khởi động, các vùng tải khi vào vùng. Giá trị = danh sách atlas key. */
  bundles: Record<string, string[]>;
}
