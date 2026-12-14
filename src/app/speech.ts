// Đọc to bằng giọng Việt (Web Speech API) cho bé chưa biết đọc: thẻ hướng dẫn, lời nhắc của coach, hội thoại cốt truyện.
// Logic thuần + synth tiêm vào (test dùng synth giả). Quy tắc:
//  • Chỉ dùng giọng có lang bắt đầu bằng "vi" — không có thì KHÔNG đọc bằng giọng sai ngôn ngữ (trạng thái 'no-voice').
//  • Mỗi lần nói mới thì cancel() trước; dừng khi đóng thẻ / bỏ qua / tạm dừng / đổi màn / pagehide.
//  • iOS chỉ cho nói sau một thao tác chạm: tự đọc chỉ khi đã có thao tác (`unlocked`); không bao giờ ném lỗi.
export interface VoiceLike {
  lang: string;
  name?: string;
}
export interface UtteranceLike {
  text: string;
  lang: string;
  rate: number;
  /** 0..1 (US-AUD-04: bus giọng). */
  volume?: number;
  voice: unknown;
  onend: ((e?: unknown) => void) | null;
  onerror: ((e?: unknown) => void) | null;
}
export interface SynthLike {
  speak(u: UtteranceLike): void;
  cancel(): void;
  getVoices(): VoiceLike[];
  addEventListener?(type: 'voiceschanged', fn: () => void): void;
}

export type SpeechStatus = 'unsupported' | 'no-voice' | 'ready';

/** Chọn giọng tiếng Việt (ưu tiên vi-VN); null nếu không có. */
export function pickVoice<V extends VoiceLike>(voices: readonly V[]): V | null {
  const vi = voices.filter((v) => /^vi([-_]|$)/i.test(v.lang ?? ''));
  return vi.find((v) => /^vi[-_]vn$/i.test(v.lang)) ?? vi[0] ?? null;
}

/** Có nên tự đọc không (cài đặt bật + có giọng Việt + đã có thao tác chạm). */
export function shouldAutoRead(o: { readAloud: boolean; status: SpeechStatus; unlocked: boolean }): boolean {
  return o.readAloud && o.status === 'ready' && o.unlocked;
}

/** Tách câu dài thành đoạn ≤ max ký tự (Chrome ngắt giọng đọc quá dài). Không đổi chữ, chỉ cắt ở dấu câu/khoảng trắng. */
export function chunkText(text: string, max = 180): string[] {
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t) return [];
  const out: string[] = [];
  let rest = t;
  while (rest.length > max) {
    let cut = Math.max(rest.lastIndexOf('. ', max - 2), rest.lastIndexOf('! ', max - 2), rest.lastIndexOf('? ', max - 2), rest.lastIndexOf('; ', max - 2));
    if (cut < max * 0.4) cut = Math.max(rest.lastIndexOf(', ', max - 2), rest.lastIndexOf(' — ', max - 3));
    if (cut < max * 0.4) cut = rest.lastIndexOf(' ', max - 1);
    if (cut <= 0) cut = max;
    out.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) out.push(rest);
  return out;
}

export class Speech {
  private voice: VoiceLike | null = null;
  private listeners = new Set<() => void>();
  private token = 0;
  private _speaking = false;
  private _text = '';
  unlocked = false;
  /** Âm lượng giọng 0..1 (bus giọng, US-AUD-04; AudioDirector đặt theo Cài đặt). */
  volume = 1;

  constructor(
    private synth: SynthLike | null,
    private make: (text: string) => UtteranceLike | null,
  ) {
    this.refresh();
    try {
      this.synth?.addEventListener?.('voiceschanged', () => this.refresh());
    } catch {
      /* bỏ qua */
    }
  }

  get status(): SpeechStatus {
    return !this.synth ? 'unsupported' : this.voice ? 'ready' : 'no-voice';
  }
  get speaking() {
    return this._speaking;
  }
  /** Câu đang đọc ('' nếu không). */
  get text() {
    return this._speaking ? this._text : '';
  }

  /** Đọc lại danh sách giọng (gọi khi `voiceschanged`; Chrome/iOS nạp giọng bất đồng bộ). */
  refresh() {
    let v: VoiceLike | null = null;
    try {
      v = pickVoice(this.synth?.getVoices() ?? []);
    } catch {
      v = null;
    }
    if (v !== this.voice) {
      this.voice = v;
      this.emit();
    }
  }

  /** Báo đã có thao tác chạm/phím của người dùng (iOS mở khóa nói). */
  noteGesture() {
    if (!this.unlocked) {
      this.unlocked = true;
      this.emit();
    }
  }

  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Nói `text` (hủy câu đang nói). Trả về true nếu đã giao cho synth. Không bao giờ ném lỗi. */
  speak(text: string): boolean {
    this.stop();
    const chunks = chunkText(text);
    if (!this.synth || !this.voice || !chunks.length) return false;
    const my = ++this.token;
    try {
      this._text = text;
      this._speaking = true;
      chunks.forEach((c, i) => {
        const u = this.make(c);
        if (!u) return;
        u.lang = 'vi-VN';
        u.rate = 0.9;
        u.volume = this.volume;
        u.voice = this.voice;
        const done = () => {
          if (my === this.token && i === chunks.length - 1) this.finish();
        };
        u.onend = done;
        u.onerror = () => {
          if (my === this.token) this.finish();
        };
        this.synth!.speak(u);
      });
      this.emit();
      return true;
    } catch {
      this.finish();
      return false;
    }
  }

  /** Dừng ngay (đóng thẻ, bỏ qua, tạm dừng, đổi màn, pagehide). */
  stop() {
    this.token++;
    try {
      this.synth?.cancel();
    } catch {
      /* bỏ qua */
    }
    if (this._speaking) {
      this._speaking = false;
      this._text = '';
      this.emit();
    }
  }

  private finish() {
    if (!this._speaking) return;
    this._speaking = false;
    this._text = '';
    this.emit();
  }

  private emit() {
    for (const l of [...this.listeners]) l();
  }
}

function realSynth(): SynthLike | null {
  try {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function' ? (window.speechSynthesis as unknown as SynthLike) : null;
  } catch {
    return null;
  }
}

/** Bộ đọc dùng chung của app (synth thật; không hỗ trợ → status 'unsupported'). */
export const speech = new Speech(realSynth(), (t) => {
  try {
    return new window.SpeechSynthesisUtterance(t) as unknown as UtteranceLike;
  } catch {
    return null;
  }
});

if (typeof window !== 'undefined') {
  const unlock = () => speech.noteGesture();
  for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlock, { passive: true, capture: true });
  const stop = () => speech.stop();
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => document.hidden && stop());
  // Giọng nạp chậm: thử lại vài lần ngoài sự kiện voiceschanged.
  let tries = 0;
  const poll = setInterval(() => {
    speech.refresh();
    if (speech.status === 'ready' || ++tries > 12) clearInterval(poll);
  }, 400);
}
