// Giọng đọc offline (K-251226-25): tải trọn bộ tệp giọng (audio/voice/*.mp3 theo manifest) vào cache của service worker (`mca-*`),
// để cacheFirst của SW trúng khi mất mạng. Tải song song có giới hạn, rớt mạng thì dừng và bấm lại tiếp từ chỗ dở (tệp đã có không tải lại).
// Logic thuần: Cache API, fetch, localStorage truyền vào → test được bằng đồ giả.
export interface CacheLike {
  keys(): Promise<ReadonlyArray<{ url: string }>>;
  put(url: string, res: Response): Promise<void>;
  delete(url: string): Promise<boolean>;
}
export interface CachesLike {
  keys(): Promise<string[]>;
  open(name: string): Promise<CacheLike>;
}
export interface StoreLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}
export interface VoicePackDeps {
  caches: CachesLike | null;
  fetch: (url: string) => Promise<Response>;
  fetchManifest: () => Promise<{ files: Record<string, string> }>;
  store: StoreLike;
  /** Địa chỉ tuyệt đối của một tệp giọng (cùng URL mà VoiceFiles/SW dùng). */
  urlOf: (file: string) => string;
  concurrency?: number;
}
/** Môi trường cho tự tải nền (VOICE-OFF-01): có mạng không, nghe đổi mạng, chờ rảnh. Tiêm vào để test. */
export interface AutoEnv {
  online: () => boolean;
  onNet: (fn: (online: boolean) => void) => void;
  whenIdle: (fn: () => void) => void;
  /** Tắt tự tải (bé đã bấm 🗑 → không tải lại sau lưng bé). */
  retryMs?: number;
  maxRetry?: number;
}

export type VoicePhase = 'loading' | 'unavailable' | 'idle' | 'downloading' | 'paused' | 'ready' | 'stale';
export interface VoiceState {
  phase: VoicePhase;
  done: number;
  total: number;
}

export const VOICE_CACHE_PREFIX = 'mca-';
export const VOICE_SIG_KEY = 'mca.voicePack';
/** Bé/phụ huynh đã bấm 🗑 → không tự tải lại (bấm ⬇ tay thì xoá cờ). */
export const VOICE_OPTOUT_KEY = 'mca.voicePack.off';
/** Số tệp tải cùng lúc khi tự tải nền (nhẹ băng thông, nhường game); bấm tay dùng 6. */
export const VOICE_AUTO_CONCURRENCY = 2;
/** Dung lượng trung bình một tệp (KB) — để hiện "~14 MB" trước khi tải. */
export const VOICE_AVG_KB = 21.5;
export const voiceMegabytes = (n: number) => Math.max(1, Math.round((n * VOICE_AVG_KB) / 1000));

/** Chữ ký bộ giọng = băm tên tệp (tên tệp đã là băm nội dung) → manifest đổi thì chữ ký đổi. */
export function voiceSignature(files: string[]): string {
  let h = 5381;
  for (const f of [...files].sort()) for (let i = 0; i < f.length; i++) h = ((h * 33) ^ f.charCodeAt(i)) >>> 0;
  return `${files.length}:${h.toString(36)}`;
}

export class VoicePack {
  private st: VoiceState = { phase: 'loading', done: 0, total: 0 };
  private listeners = new Set<() => void>();
  private files: string[] = [];
  private run = 0; // số lần chạy: huỷ/xoá làm các worker cũ tự dừng
  private have = new Set<string>(); // URL tệp giọng đã có trong cache (đồng bộ, để speech tra không await)

  constructor(private d: VoicePackDeps) {}

  get state(): VoiceState {
    return this.st;
  }
  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private set(p: Partial<VoiceState>) {
    this.st = { ...this.st, ...p };
    this.listeners.forEach((f) => f());
  }

  /** Tệp giọng này đã nằm trong cache chưa (tra đồng bộ, không chờ gì). */
  isCached(url: string): boolean {
    return this.have.has(url);
  }
  /** Đủ trọn bộ (không cần mạng nữa). */
  get complete(): boolean {
    return this.st.phase === 'ready';
  }

  /** Cache SW đang dùng (tên `mca-<phiên bản>`); không có → không có SW (bản dev) → không hỗ trợ. */
  private async target(): Promise<CacheLike | null> {
    if (!this.d.caches) return null;
    const names = (await this.d.caches.keys()).filter((n) => n.startsWith(VOICE_CACHE_PREFIX)).sort();
    return names.length ? this.d.caches.open(names[names.length - 1]) : null;
  }
  /** Mọi URL tệp giọng đã có trong các cache `mca-*`. */
  private async cachedUrls(): Promise<Set<string>> {
    const out = new Set<string>();
    if (!this.d.caches) return out;
    for (const n of (await this.d.caches.keys()).filter((k) => k.startsWith(VOICE_CACHE_PREFIX))) {
      for (const r of await (await this.d.caches.open(n)).keys()) out.add(r.url);
    }
    this.have = new Set(out);
    return out;
  }

  /** Đọc manifest + cache để biết trạng thái hiện tại. Gọi khi mở góc phụ huynh. */
  async refresh(): Promise<void> {
    if (this.st.phase === 'downloading') return;
    try {
      if (!(await this.target())) return this.set({ phase: 'unavailable' });
      const m = await this.d.fetchManifest();
      this.files = [...new Set(Object.values(m.files ?? {}))];
      const have = await this.cachedUrls();
      const done = this.files.filter((f) => have.has(this.d.urlOf(f))).length;
      const total = this.files.length;
      const sig = this.d.store.getItem(VOICE_SIG_KEY);
      const cur = voiceSignature(this.files);
      if (total > 0 && done === total) {
        this.d.store.setItem(VOICE_SIG_KEY, cur);
        return this.set({ phase: 'ready', done, total });
      }
      this.set({ phase: sig && sig !== cur ? 'stale' : this.st.phase === 'paused' ? 'paused' : 'idle', done, total });
    } catch {
      // không có mạng và chưa lưu manifest: giữ trạng thái cũ (chưa biết) → coi như chưa tải
      if (this.st.phase === 'loading') this.set({ phase: 'idle' });
    }
  }

  /** Tải các tệp còn thiếu. Lỗi mạng: dừng ở 'paused' (bấm lại để tiếp). */
  async download(opt: { concurrency?: number } = {}): Promise<void> {
    if (this.st.phase === 'downloading') return;
    const cache = await this.target();
    if (!cache || !this.files.length) return;
    if (!opt.concurrency) this.d.store.removeItem(VOICE_OPTOUT_KEY); // bấm tay = muốn có giọng offline
    const my = ++this.run;
    const have = await this.cachedUrls();
    const todo = this.files.filter((f) => !have.has(this.d.urlOf(f)));
    let done = this.files.length - todo.length;
    let failed = false;
    this.set({ phase: 'downloading', done, total: this.files.length });
    const next = todo[Symbol.iterator]();
    const worker = async () => {
      for (let it = next.next(); !it.done && !failed && my === this.run; it = next.next()) {
        const url = this.d.urlOf(it.value);
        try {
          const res = await this.d.fetch(url);
          if (!res.ok) throw new Error(String(res.status));
          await cache.put(url, res);
          this.have.add(url);
          if (my === this.run) this.set({ done: ++done });
        } catch {
          failed = true;
        }
      }
    };
    await Promise.all(Array.from({ length: opt.concurrency ?? this.d.concurrency ?? 6 }, worker));
    if (my !== this.run) return; // đã xoá/huỷ giữa chừng
    if (failed || done < this.files.length) return this.set({ phase: 'paused', done });
    this.d.store.setItem(VOICE_SIG_KEY, voiceSignature(this.files));
    await this.prune(cache);
    this.set({ phase: 'ready', done, total: this.files.length });
  }

  /** Dừng tải (mất mạng): các worker tự thoát, trạng thái 'paused'; có mạng lại thì tải tiếp từ chỗ dở. */
  pause(): void {
    if (this.st.phase !== 'downloading') return;
    this.run++;
    this.set({ phase: 'paused' });
  }

  /**
   * Tự tải trọn bộ ở nền (VOICE-OFF-01), không chờ bé bấm: khi rảnh + có mạng thì tải (2 tệp một lúc);
   * mất mạng → dừng; có lại → tiếp. Lỗi giữa chừng thì thử lại vài lần cách `retryMs`. Bé đã bấm 🗑 thì thôi.
   */
  autoStart(env: AutoEnv): void {
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const kick = async () => {
      clearTimeout(timer);
      await this.refresh(); // chỉ đọc manifest + cache: offline vẫn chạy được (để speech biết tệp nào có)
      const ph = this.st.phase;
      if (!env.online() || this.d.store.getItem(VOICE_OPTOUT_KEY)) return;
      if (ph !== 'idle' && ph !== 'paused' && ph !== 'stale') return;
      await this.download({ concurrency: VOICE_AUTO_CONCURRENCY });
      if (this.st.phase === 'paused' && env.online() && ++tries <= (env.maxRetry ?? 5)) timer = setTimeout(() => void kick(), env.retryMs ?? 30_000);
    };
    env.onNet((on) => {
      if (on) {
        tries = 0;
        void kick();
      } else {
        clearTimeout(timer);
        this.pause();
      }
    });
    env.whenIdle(() => void kick());
  }

  /** Bỏ tệp giọng cũ không còn trong manifest (sau khi đổi phiên bản giọng). */
  private async prune(cache: CacheLike) {
    const keep = new Set(this.files.map((f) => this.d.urlOf(f)));
    for (const r of await cache.keys()) if (/\/audio\/voice\/[^/]+\.mp3$/.test(r.url) && !keep.has(r.url)) await cache.delete(r.url);
  }

  /** Xoá mọi tệp giọng đã lưu (giữ manifest). Giọng vẫn nghe được khi có mạng, offline rơi về giọng máy. */
  async remove(): Promise<void> {
    this.run++;
    this.have = new Set();
    this.d.store.setItem(VOICE_OPTOUT_KEY, '1');
    if (this.d.caches) {
      for (const n of (await this.d.caches.keys()).filter((k) => k.startsWith(VOICE_CACHE_PREFIX))) {
        const c = await this.d.caches.open(n);
        await Promise.all((await c.keys()).filter((r) => /\/audio\/voice\/[^/]+\.mp3$/.test(r.url)).map((r) => c.delete(r.url)));
      }
    }
    this.d.store.removeItem(VOICE_SIG_KEY);
    this.set({ phase: 'idle', done: 0 });
  }
}

/** Bộ tải dùng chung của app (đồ thật). Không có `caches` (http không an toàn / bản dev) → 'unavailable'. */
let real: VoicePack | null = null;
export function voicePack(): VoicePack {
  if (real) return real;
  const base = () => (typeof document !== 'undefined' ? document.baseURI : 'http://localhost/');
  real = new VoicePack({
    caches: typeof caches !== 'undefined' ? (caches as unknown as CachesLike) : null,
    fetch: (u) => fetch(u, typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? { signal: AbortSignal.timeout(20_000) } : undefined), // treo quá 20 s = lỗi mạng
    fetchManifest: async () => {
      const r = await fetch(new URL('audio/voice/manifest.json', base()));
      if (!r.ok) throw new Error('manifest');
      return (await r.json()) as { files: Record<string, string> };
    },
    store: {
      getItem: (k) => {
        try {
          return localStorage.getItem(k);
        } catch {
          return null;
        }
      },
      setItem: (k, v) => {
        try {
          localStorage.setItem(k, v);
        } catch {
          /* bỏ qua */
        }
      },
      removeItem: (k) => {
        try {
          localStorage.removeItem(k);
        } catch {
          /* bỏ qua */
        }
      },
    },
    urlOf: (f) => new URL(`audio/voice/${f}`, base()).href,
  });
  return real;
}

/** Gọi một lần ở main: sau khi trang tải xong + service worker sẵn sàng + rảnh vài giây thì tự tải bộ giọng nền. */
export function startVoiceAuto(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
  voicePack().autoStart({
    online: () => navigator.onLine && !conn?.saveData, // tiết kiệm dữ liệu: không tự tải (vẫn đọc cache để biết tệp nào có)
    onNet: (fn) => {
      window.addEventListener('online', () => fn(true));
      window.addEventListener('offline', () => fn(false));
    },
    whenIdle: (fn) => {
      const go = () => {
        const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
        setTimeout(() => (ric ? ric(fn, { timeout: 10_000 }) : fn()), 4000); // nhường băng thông lúc vừa vào game
      };
      void navigator.serviceWorker.ready.then(go, go);
    },
  });
}
