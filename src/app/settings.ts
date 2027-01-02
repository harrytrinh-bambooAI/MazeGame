// Cài đặt theo thiết bị (âm lượng, cỡ chữ, trợ năng, phím) — lưu localStorage, không thuộc save nhân vật.
export interface Settings {
  musicVolume: number;
  sfxVolume: number;
  /** Âm lượng giọng đọc to (US-AUD-04) 0..1. */
  voiceVolume: number;
  muted: boolean;
  /** Công tắc riêng nhạc nền (BGM) / hiệu ứng (SFX) — IN-10: tắt nhạc vẫn nghe hiệu ứng. Mặc định bật. */
  bgmOn: boolean;
  sfxOn: boolean;
  /** Hệ số cỡ chữ giao diện (Input 18.1: chữ phóng to được). */
  textScale: number;
  /** Tắt rung màn hình & chớp (bảng boss: tùy chọn "Giảm chuyển động"). Chưa tự chọn thì theo cài đặt của máy. */
  reduceMotion: boolean;
  /** Bé / bố mẹ đã tự bấm công tắc «Giảm chuyển động» → giữ lựa chọn đó, không theo máy nữa. */
  reduceMotionChosen?: boolean;
  /** "Chữ đầy đủ" ở khung mục tiêu HUD (DQ-UI-02): mặc định BẬT (IN-04); tắt = hàng icon + số. */
  fullGoalText: boolean;
  /** Giữ J để đánh lặp (Input 3.1: hỗ trợ đánh lặp). */
  holdToAttack: boolean;
  /** Đổi phím: hành động → danh sách phím Phaser (rỗng = mặc định). */
  bindings: Record<string, string[]>;
  /** Nhắc nghỉ sau N phút chơi liên tục (0 = tắt) — do phụ huynh đặt (Input 18.4). */
  breakReminderMin: number;
  /** Đã xem hướng dẫn nào (id) — hướng dẫn theo tình huống chỉ tự hiện lần đầu. */
  tutorialSeen: string[];
  /** Hướng dẫn đã xem theo từng người chơi (id nhân vật → id hướng dẫn) — nhiều bé chơi chung máy, ai mới cũng được hướng dẫn. */
  tutorialSeenBy: Record<string, string[]>;
  /** "Bé học chơi" đã xong/bỏ qua theo từng người chơi (id nhân vật; '*' = mọi người). Save cũ không có trường này → vẫn chạy bình thường. */
  coachDone: string[];
  /** Đọc to bằng giọng Việt (thẻ hướng dẫn, coach, hội thoại) — mặc định tắt; bật ở Cài đặt / Tạm dừng / coach. */
  readAloud: boolean;
  /** Chế độ kiểm thử (cheat) đã bật bằng mã — mở bảng lệnh bằng phím ` hoặc F2. */
  cheats: boolean;
  /** Nút cảm ứng ảo trong mê cung: tự nhận diện / luôn bật / tắt. */
  touchControls: 'auto' | 'on' | 'off';
  /** "🎮 Chế độ tay cầm" (IN-47): bật = dùng tay cầm khi cắm (ẩn nút cảm ứng); tắt = bỏ qua tay cầm, về cảm ứng/bàn phím. Mặc định BẬT; save cũ → bật. */
  padMode: boolean;
  /** Cỡ nút cảm ứng (D4): Nhỏ/Vừa/Lớn — luôn ≥ 52px. */
  touchSize: 'S' | 'M' | 'L';
  /** Độ đậm lớp nút cảm ứng 0,35..1. */
  touchOpacity: number;
  /** Tay trái: cần điều khiển bên phải, cụm nút đánh bên trái. */
  touchLefty: boolean;
  /** Rung nhẹ khi bị đánh / dùng kỹ năng (chỉ máy có navigator.vibrate). */
  haptics: boolean;
  /** Ghi nhật ký chơi (NDJSON) để kiểm tra lỗi — dev luôn bật; PROD mặc định TẮT (máy yếu), bật ở Cài đặt. Chỉ lưu trên máy. */
  diagLog: boolean;
  /** Công tắc phụ huynh "🌐 Chơi qua Internet" (REL-04): mặc định BẬT; tắt thì sảnh không hiện đường Internet. Save cũ không có trường này → bật. */
  internetPlay: boolean;
  /** Công tắc phụ huynh "🔁 Đổi đồ giữa bạn" (PD-477, AC-PARTY-23-10): mặc định BẬT; tắt thì nút Đổi ẩn, lời mời tới bị từ chối. */
  tradeOn: boolean;
  /** "🧥 Tự mặc đồ" (EQ-AUTO-01): đồ mới tốt hơn (không giảm chỉ số nào) tự mặc, món cũ về balo. Mặc định BẬT; save cũ không có trường này → bật. */
  autoEquip: boolean;
  /** Phút chơi mỗi ngày (khóa YYYY-MM-DD → ms), giữ 14 ngày — cho góc phụ huynh; chỉ lưu trên máy. */
  /** "🔔 Nhắc nhiệm vụ" (VOICE-NUDGE-01): đứng yên 60 s không tiến triển thì đọc mục tiêu + 1 câu hướng dẫn. Mặc định BẬT; save cũ → bật. */
  voiceNudge: boolean;
  playLog: Record<string, number>;
}

export const DEFAULT_SETTINGS: Settings = {
  musicVolume: 0.6,
  sfxVolume: 0.9,
  voiceVolume: 1,
  muted: false,
  bgmOn: true,
  sfxOn: true,
  textScale: 1,
  reduceMotion: false,
  holdToAttack: true,
  fullGoalText: true,
  bindings: {},
  breakReminderMin: 0,
  tutorialSeen: [],
  tutorialSeenBy: {},
  coachDone: [],
  readAloud: false,
  cheats: false,
  touchControls: 'auto',
  padMode: true,
  touchSize: 'M',
  touchOpacity: 0.85,
  touchLefty: false,
  haptics: true,
  diagLog: false,
  internetPlay: true,
  tradeOn: true,
  autoEquip: true,
  voiceNudge: true,
  playLog: {},
};

const KEY = 'mca.settings.v1';

export const REDUCE_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const systemReducedMotion = () => !!globalThis.matchMedia?.(REDUCE_MOTION_QUERY).matches;

/** Gộp bản lưu với mặc định; trường mới sai kiểu (hỏng/sửa tay) → về mặc định, không ném lỗi. */
export function parseSettings(raw: unknown): Settings {
  const o = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Partial<Settings>) : {};
  const m = { ...DEFAULT_SETTINGS, ...o };
  if (typeof m.internetPlay !== 'boolean') m.internetPlay = DEFAULT_SETTINGS.internetPlay;
  if (typeof m.tradeOn !== 'boolean') m.tradeOn = DEFAULT_SETTINGS.tradeOn;
  if (typeof m.autoEquip !== 'boolean') m.autoEquip = DEFAULT_SETTINGS.autoEquip;
  if (typeof m.padMode !== 'boolean') m.padMode = DEFAULT_SETTINGS.padMode;
  if (typeof m.bgmOn !== 'boolean') m.bgmOn = true;
  if (typeof m.sfxOn !== 'boolean') m.sfxOn = true;
  if (typeof m.voiceNudge !== 'boolean') m.voiceNudge = DEFAULT_SETTINGS.voiceNudge;
  if (typeof m.fullGoalText !== 'boolean') m.fullGoalText = DEFAULT_SETTINGS.fullGoalText;
  // IN-39 (Harry 27/12): chữ đầy đủ là mặc định cho MỌI máy — bản lưu cũ (trước 0.7.1, từng mặc định tắt) bật lại một lần; sau đó bé vẫn tắt được.
  if ((o as { goalTextV2?: boolean }).goalTextV2 !== true) m.fullGoalText = true;
  (m as Settings & { goalTextV2?: boolean }).goalTextV2 = true;
  // K-260101-111: mọi bản lưu cũ đều ghi sẵn `false` dù chưa ai chọn; chỉ `true` mới chắc là do người bấm.
  m.reduceMotionChosen = o.reduceMotionChosen === true || o.reduceMotion === true;
  m.reduceMotion = m.reduceMotionChosen ? o.reduceMotion === true : systemReducedMotion();
  return m;
}

export function loadSettings(): Settings {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (raw) return parseSettings(JSON.parse(raw));
  } catch {
    // Bản lưu hỏng / trình duyệt chặn đọc → mặc định.
  }
  return { ...DEFAULT_SETTINGS, reduceMotion: systemReducedMotion() };
}

export function saveSettings(s: Settings) {
  try {
    // Chưa tự chọn thì không ghi giá trị lấy theo máy — ghi vào là thành «đã bật» mãi.
    globalThis.localStorage?.setItem(KEY, JSON.stringify(s.reduceMotionChosen ? s : { ...s, reduceMotion: false }));
  } catch {
    // Trình duyệt chặn lưu — vẫn chơi được với cài đặt trong phiên.
  }
}
