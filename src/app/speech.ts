// Đọc to bằng giọng Việt (Web Speech API) cho bé chưa biết đọc: thẻ hướng dẫn, lời nhắc của coach, hội thoại cốt truyện.
// Logic thuần + synth tiêm vào (test dùng synth giả). Quy tắc:
//  • Chỉ dùng giọng có lang bắt đầu bằng "vi" — không có thì KHÔNG đọc bằng giọng sai ngôn ngữ (trạng thái 'no-voice').
//  • Mỗi lần nói mới thì cancel() trước; dừng khi đóng thẻ / bỏ qua / tạm dừng / đổi màn / pagehide.
//  • Câu có trong manifest giọng tạo sẵn (public/audio/voice, Google Chirp3 HD, tools/tts-gen.mjs) thì phát tệp (tải lười);
//    không có tệp / offline / phát lỗi thì dự phòng giọng máy. Âm lượng theo bus giọng (`volume`).
//  • Lỗi "ngắt sau từ đầu" (Chrome/Safari): speak() ngay sau cancel() bị cắt + utterance bị GC giữa chừng →
//    nếu synth đang bận thì cancel rồi ĐỢI một nhịp mới speak, và giữ tham chiếu utterance đến khi đọc xong.
//  • iOS chỉ cho nói sau một thao tác chạm: tự đọc chỉ khi đã có thao tác (`unlocked`); không bao giờ ném lỗi.
import voiceKeys from './voiceKeys.json';
import { voicePack } from './voiceOffline';
export interface VoiceLike {
  lang: string;
  name?: string;
  /** false = giọng máy chủ cần mạng (mất mạng thì không dùng). */
  localService?: boolean;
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
  onstart?: ((e?: unknown) => void) | null;
}
export interface SynthLike {
  speak(u: UtteranceLike): void;
  cancel(): void;
  getVoices(): VoiceLike[];
  speaking?: boolean;
  pending?: boolean;
  addEventListener?(type: 'voiceschanged', fn: () => void): void;
}

/** Phát tệp âm thanh (HTMLAudioElement thu gọn, tiêm vào để test). */
export interface AudioLike {
  volume: number;
  onended: ((e?: unknown) => void) | null;
  onerror: ((e?: unknown) => void) | null;
  /** Đã thật sự phát (có tiếng) — không có trong 1,5 s thì bỏ câu (VOICE-OFF-01). */
  onplaying?: ((e?: unknown) => void) | null;
  play(): Promise<void> | void;
  pause(): void;
}

/** Chuẩn hóa câu như lúc tạo tệp (tools/tts-gen.mjs): gộp khoảng trắng, bỏ đầu/cuối. */
export const normalizeVoiceText = (t: string) => t.replace(/\s+/g, ' ').trim();
/** K-260101-428: câu đưa cho giọng đọc (không nêu tên phím); câu không có trong bảng giữ nguyên. */
const voiceLine = (t: string) => (voiceKeys as Record<string, string>)[normalizeVoiceText(t)] ?? t;

/** Manifest giọng tạo sẵn: câu (chuẩn hóa) → tên tệp. Tải lười một lần; lỗi (offline) thì coi như không có. */
export class VoiceFiles {
  private map = new Map<string, string>();
  private p: Promise<void> | null = null;
  constructor(
    private fetchManifest: () => Promise<{ files: Record<string, string> }>,
    private makeAudio: (url: string) => AudioLike | null,
    private urlOf: (file: string) => string,
  ) {}
  get count() {
    return this.map.size;
  }
  load(): Promise<void> {
    this.p ??= this.fetchManifest().then(
      (m) => {
        for (const [k, v] of Object.entries(m.files ?? {})) this.map.set(k, v);
        this.onLoad?.();
      },
      () => {
        this.p = null; // thử lại lần sau (mạng về)
      },
    );
    return this.p;
  }
  onLoad: (() => void) | null = null;
  has(text: string): boolean {
    return this.map.has(normalizeVoiceText(text));
  }
  audioFor(text: string): AudioLike | null {
    const f = this.map.get(normalizeVoiceText(text));
    return f ? this.makeAudio(this.urlOf(f)) : null;
  }
}

/** Mạng + bộ giọng offline (tiêm vào; không có = luôn coi như có mạng, không tự tắt). */
export interface VoiceNet {
  online(): boolean;
  /** Bộ giọng tải sẵn đã đủ trọn bộ. */
  packComplete(): boolean;
}
/** Chờ tối đa bao lâu cho tệp giọng/giọng máy bắt đầu phát; quá thì bỏ câu đó, không treo (VOICE-OFF-01). */
export const VOICE_START_MS = 1500;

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
  private audio: AudioLike | null = null;
  private wd: ReturnType<typeof setTimeout> | undefined;
  private live = new Set<UtteranceLike>();
  /** Mốc (ms) trước đó synth vừa bị cancel() lúc đang bận: chưa nên speak() mới. */
  private coolUntil = 0;
  unlocked = false;
  private _volume = 1;
  /** Âm lượng giọng 0..1 (bus giọng, US-AUD-04; AudioDirector đặt theo Cài đặt). Tắt / bật tiếng thì báo để 🔊 / 🔇 đang mở vẽ lại. */
  get volume() {
    return this._volume;
  }
  set volume(v: number) {
    const was = this._volume > 0;
    this._volume = v;
    if (was !== v > 0) this.emit();
  }

  constructor(
    private synth: SynthLike | null,
    private make: (text: string) => UtteranceLike | null,
    private files: VoiceFiles | null = null,
    private net: VoiceNet | null = null,
  ) {
    if (files) files.onLoad = () => this.emit();
    this.refresh();
    try {
      this.synth?.addEventListener?.('voiceschanged', () => this.refresh());
    } catch {
      /* bỏ qua */
    }
  }

  get status(): SpeechStatus {
    if (this.files && this.files.count > 0) return 'ready'; // có tệp giọng tạo sẵn: không cần giọng máy
    return !this.synth ? 'unsupported' : this.voice ? 'ready' : 'no-voice';
  }
  /** Mất mạng mà bộ giọng chưa đủ → giọng tạm tắt (icon 🔇); tự hết khi có mạng hoặc đủ bộ. */
  get suspended(): boolean {
    return !!this.net && !this.net.online() && !this.net.packComplete();
  }
  /** Bé có nghe được câu này không: chưa tắt tiếng, và có tệp giọng cho đúng câu hoặc có giọng máy dùng được lúc này. */
  canSay(text: string): boolean {
    if (this.volume <= 0 || this.suspended) return false;
    if (this.files?.has(voiceLine(text)) || this.files?.has(text)) return true;
    return !!this.synth && !!this.voice && !(this.net && !this.net.online() && this.voice.localService === false);
  }
  /** Báo đổi mạng/bộ giọng để UI vẽ lại icon 🔇. */
  notifyNet() {
    this.emit();
  }
  /** Số utterance đang được giữ tham chiếu (test). */
  get liveCount() {
    return this.live.size;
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

  /** Tải manifest giọng tạo sẵn (lười, một lần). */
  loadFiles(): Promise<void> {
    return this.files?.load() ?? Promise.resolve();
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

  /** Nói `text` (hủy câu đang nói). Trả về true nếu đã giao cho tệp giọng hoặc synth. Không bao giờ ném lỗi. */
  speak(text: string): boolean {
    this.stop();
    // K-260101-428: giọng đọc câu không nêu tên phím; chữ trên màn (`this.text`) giữ câu gốc.
    const voiced = voiceLine(text);
    const chunks = chunkText(voiced);
    if (!chunks.length) return false;
    if (this.suspended) return false; // offline + chưa đủ bộ giọng: bỏ qua ngay, không chờ gì
    const my = ++this.token;
    const file = this.tryAudio(voiced) ?? (voiced !== text ? this.tryAudio(text) : null); // chưa có tệp mới: phát tệp đang có
    if (file) {
      this._text = text;
      this._speaking = true;
      this.audio = file;
      const fallback = () => {
        if (my !== this.token) return;
        clearTimeout(this.wd);
        this.audio = null;
        file.onended = file.onerror = file.onplaying = null;
        try {
          file.pause();
        } catch {
          /* bỏ qua */
        }
        if (!this.speakSynth(text, chunks, my)) this.finish();
      };
      try {
        file.volume = this.volume;
        file.onended = () => {
          if (my === this.token) {
            this.audio = null;
            this.finish();
          }
        };
        file.onerror = fallback;
        file.onplaying = () => clearTimeout(this.wd);
        this.wd = setTimeout(fallback, VOICE_START_MS); // mạng treo/tệp không về: không giữ "đang đọc" mãi
        const r = file.play();
        if (r && typeof (r as Promise<void>).catch === 'function') (r as Promise<void>).catch(fallback);
      } catch {
        fallback();
      }
      this.emit();
      return true;
    }
    if (!this.synth || !this.voice) return false;
    this._text = text;
    this._speaking = true;
    const ok = this.speakSynth(text, chunks, my);
    if (!ok) this.finish();
    else this.emit();
    return ok;
  }

  private tryAudio(text: string): AudioLike | null {
    try {
      return this.files?.audioFor(text) ?? null;
    } catch {
      return null;
    }
  }

  /** Giao các đoạn cho synth. Synth đang bận (vừa cancel) thì đợi một nhịp: speak() ngay sau cancel() bị Chrome/Safari cắt. */
  private speakSynth(text: string, chunks: string[], my: number): boolean {
    if (!this.synth || !this.voice) return false;
    if (this.net && !this.net.online() && this.voice.localService === false) return false; // giọng máy cần mạng
    this._text = text;
    this._speaking = true;
    const go = (): boolean => {
      if (my !== this.token || !this.synth) return true;
      try {
        chunks.forEach((c, i) => {
          const u = this.make(c);
          if (!u) return;
          u.lang = 'vi-VN';
          u.rate = 0.9;
          u.volume = this.volume;
          u.voice = this.voice;
          this.live.add(u); // giữ tham chiếu: utterance bị GC thì Chrome ngừng đọc giữa chừng
          const end = () => {
            this.live.delete(u);
            if (my === this.token && i === chunks.length - 1) this.finish();
          };
          u.onend = end;
          u.onerror = end;
          if (i === 0) {
            clearTimeout(this.wd);
            u.onstart = () => clearTimeout(this.wd);
            this.wd = setTimeout(() => {
              // synth không lên tiếng kịp (giọng mạng treo, trình duyệt kẹt): bỏ câu, không treo "đang đọc"
              if (my !== this.token) return;
              try {
                this.synth?.cancel();
              } catch {
                /* bỏ qua */
              }
              this.live.clear();
              this.finish();
            }, VOICE_START_MS + 500);
          }
          this.synth!.speak(u);
        });
        return true;
      } catch {
        return false;
      }
    };
    const wait = this.coolUntil - Date.now();
    if (wait > 0) {
      setTimeout(() => {
        if (!go() && my === this.token) this.finish();
      }, wait);
      return true;
    }
    return go();
  }

  /** Dừng ngay (đóng thẻ, bỏ qua, tạm dừng, đổi màn, pagehide). */
  stop() {
    this.token++;
    clearTimeout(this.wd);
    try {
      const busy = !!(this.synth?.speaking || this.synth?.pending);
      this.synth?.cancel();
      if (busy || this.coolUntil > Date.now()) this.coolUntil = Date.now() + 80;
    } catch {
      /* bỏ qua */
    }
    this.live.clear();
    const a = this.audio;
    this.audio = null;
    if (a) {
      a.onended = a.onerror = null;
      try {
        a.pause();
      } catch {
        /* bỏ qua */
      }
    }
    if (this._speaking) {
      this._speaking = false;
      this._text = '';
      this.emit();
    }
  }

  private finish() {
    clearTimeout(this.wd);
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

const voiceBase = () => (typeof document !== 'undefined' ? document.baseURI : 'http://localhost/');
function realFiles(): VoiceFiles | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  return new VoiceFiles(
    async () => {
      const r = await fetch(new URL('audio/voice/manifest.json', voiceBase()));
      if (!r.ok) throw new Error('manifest');
      return (await r.json()) as { files: Record<string, string> };
    },
    (url) => {
      try {
        const a = new Audio(url);
        a.preload = 'auto';
        return a as unknown as AudioLike;
      } catch {
        return null;
      }
    },
    (f) => new URL(`audio/voice/${f}`, voiceBase()).href,
  );
}

/** Bộ đọc dùng chung của app (tệp giọng tạo sẵn nếu có, không thì synth thật; không hỗ trợ → status 'unsupported'). */
export const speech = new Speech(
  realSynth(),
  (t) => {
    try {
      return new window.SpeechSynthesisUtterance(t) as unknown as UtteranceLike;
    } catch {
      return null;
    }
  },
  realFiles(),
  typeof navigator !== 'undefined' ? { online: () => navigator.onLine, packComplete: () => voicePack().complete } : null,
);

if (typeof window !== 'undefined') {
  // Manifest giọng (nhỏ, ngoài bộ tải trước của service worker): tải sau khi trang rảnh; thử lại ở lần chạm đầu nếu lỡ offline.
  const loadVoices = () => void speech.loadFiles();
  setTimeout(loadVoices, 1500);
  const unlock = () => {
    speech.noteGesture();
    loadVoices();
  };
  for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlock, { passive: true, capture: true });
  window.addEventListener('online', () => speech.notifyNet());
  window.addEventListener('offline', () => speech.notifyNet());
  voicePack().onChange(() => speech.notifyNet());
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
