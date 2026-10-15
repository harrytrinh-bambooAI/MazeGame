// Cài đặt theo thiết bị (âm lượng, cỡ chữ, trợ năng, phím) — lưu localStorage, không thuộc save nhân vật.
export interface Settings {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  /** Hệ số cỡ chữ giao diện (Input 18.1: chữ phóng to được). */
  textScale: number;
  /** Tắt rung màn hình & chớp (bảng boss: tùy chọn "Giảm chuyển động"). */
  reduceMotion: boolean;
  /** Giữ J để đánh lặp (Input 3.1: hỗ trợ đánh lặp). */
  holdToAttack: boolean;
  /** Đổi phím: hành động → danh sách phím Phaser (rỗng = mặc định). */
  bindings: Record<string, string[]>;
  /** Nhắc nghỉ sau N phút chơi liên tục (0 = tắt) — do phụ huynh đặt (Input 18.4). */
  breakReminderMin: number;
  /** Đã xem hướng dẫn nào (id) — hướng dẫn theo tình huống chỉ tự hiện lần đầu. */
  tutorialSeen: string[];
}

export const DEFAULT_SETTINGS: Settings = {
  musicVolume: 0.6,
  sfxVolume: 0.9,
  muted: false,
  textScale: 1,
  reduceMotion: false,
  holdToAttack: true,
  bindings: {},
  breakReminderMin: 0,
  tutorialSeen: [],
};

const KEY = 'mca.settings.v1';

export function loadSettings(): Settings {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: Settings) {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(s));
  } catch {
    // Trình duyệt chặn lưu — vẫn chơi được với cài đặt trong phiên.
  }
}
