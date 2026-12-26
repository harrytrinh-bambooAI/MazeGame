// Nhắc nhiệm vụ bằng giọng (VOICE-NUDGE-01): bé chưa biết đọc hay quên mục tiêu. Bộ đếm thuần (không đồng hồ thật, không Phaser):
//  • đứng yên `idleMs` (60 s) không có tiến triển → đọc `mục tiêu. câu hướng dẫn` (dữ liệu content/voiceNudge.json → mp3 sinh sẵn);
//  • tiến triển (chữ ký `sig` đổi) → đếm lại từ 0; đổi mục tiêu (`goalKey`) → đếm lại cả số lần;
//  • lặp lại ≥ `repeatMs` (90 s) sau lần trước, tối đa `maxPerGoal` (3) lần cho cùng mục tiêu;
//  • `on=false` (công tắc tắt / chặn: boss thoại, hội thoại, màn phủ, tắt giọng) → đóng băng, không đọc.
// Phiên bản: v1.00 · 2026-12-26 · Sven (Dev FE)
export interface NudgeEntry {
  goal: string;
  tip: string;
}
export interface NudgeData {
  idleMs: number;
  repeatMs: number;
  maxPerGoal: number;
  kinds: Record<string, NudgeEntry>;
  questKind: Record<string, string>;
}

/** Ảnh chụp mục tiêu hiện tại do màn chơi cung cấp. */
export interface NudgeSnap {
  /** Loại câu (khóa trong `kinds`). */
  kind: string;
  /** Định danh mục tiêu (đổi → đếm lại số lần). */
  goalKey: string;
  /** Chữ ký tiến triển (đổi → đếm lại thời gian đứng yên). */
  sig: string;
}

/** Câu đọc to của một loại mục tiêu: `mục tiêu. câu hướng dẫn` (tts-gen dùng đúng hàm này). */
export const nudgeLine = (e: NudgeEntry) => `${e.goal}. ${e.tip}`;
/** Mọi câu nhắc có thể phát (tts-gen + test phủ). */
export const nudgeTexts = (d: NudgeData): Map<string, string> => new Map(Object.entries(d.kinds).map(([k, e]) => [nudgeLine(e), `voiceNudge:${k}`]));

export interface NudgeCtx {
  /** false = công tắc tắt hoặc đang bị chặn → đóng băng bộ đếm. */
  on: boolean;
  snap: NudgeSnap | null;
}

export class VoiceNudge {
  private goalKey = '';
  private sig = '';
  private idle = 0;
  private sinceSay = Infinity;
  private count = 0;
  /** Lịch sử câu đã đọc (test / nhật ký). */
  readonly said: { kind: string; text: string }[] = [];
  private d: NudgeData;
  constructor(d: NudgeData) {
    this.d = d;
  }

  get idleMs() {
    return this.idle;
  }
  get spoken() {
    return this.count;
  }

  reset() {
    this.goalKey = this.sig = '';
    this.idle = this.count = 0;
    this.sinceSay = Infinity;
  }

  /** Một nhịp `dt` ms. Trả về câu cần đọc (hoặc null). Bên gọi đã đọc thật thì không cần báo lại. */
  tick(dt: number, ctx: NudgeCtx): string | null {
    const s = ctx.snap;
    if (!s) {
      this.reset();
      return null;
    }
    if (s.goalKey !== this.goalKey) {
      this.reset();
      this.goalKey = s.goalKey;
      this.sig = s.sig;
    } else if (s.sig !== this.sig) {
      this.sig = s.sig;
      this.idle = 0;
    }
    if (!ctx.on) return null;
    this.idle += dt;
    this.sinceSay += dt;
    if (this.count >= this.d.maxPerGoal || this.idle < this.d.idleMs || this.sinceSay < this.d.repeatMs) return null;
    const e = this.d.kinds[s.kind];
    if (!e) return null;
    this.count++;
    this.sinceSay = 0;
    const text = nudgeLine(e);
    this.said.push({ kind: s.kind, text });
    return text;
  }
}
