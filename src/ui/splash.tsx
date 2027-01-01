// Màn mở đầu (splash) — hiện một lần mỗi lần mở app, trước màn chọn người chơi.
// Chỉ có tên game + nhãn nút; hình ảnh/chuyển động vẽ bởi splashArt.ts. Enter/Space = Bắt đầu.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { loadSettings } from '@/app/settings';
import { SplashArt } from './splashArt';
import { enterAppMode, isIos, isStandalone } from './appShell';
import { InstallButton } from './shell';
import { APP_VERSION } from '@/app/version';

const TITLE = ['Mê', 'Cung', 'Ánh', 'Sáng'];

/** Có hiện splash không: tắt bằng ?nosplash; trình duyệt tự động hóa (e2e) mặc định bỏ qua, ép bật bằng ?splash. */
export function shouldShowSplash(search = location.search): boolean {
  const q = new URLSearchParams(search);
  if (q.has('nosplash')) return false;
  if (q.has('splash')) return true;
  return !navigator.webdriver;
}

export function Splash({ app }: { app: App }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const art = useRef<SplashArt | null>(null);
  const startBtn = useRef<HTMLButtonElement>(null);
  const backBtn = useRef<HTMLButtonElement>(null);
  const [bye, setBye] = useState(false);
  // Chỉ app đã cài (không phải iOS) mới tự đóng được; tab web thường / iOS thì trình duyệt chặn → không hiện nút vô tác dụng.
  const canQuit = useRef(isStandalone() && !isIos()).current;
  const [leaving, setLeaving] = useState(false);
  const reduced = useRef(loadSettings().reduceMotion);

  useEffect(() => {
    const a = new SplashArt(cv.current!, reduced.current);
    art.current = a;
    let dead = false;
    void a.load().then(() => !dead && a.start());
    startBtn.current?.focus();
    return () => {
      dead = true;
      a.destroy();
    };
  }, []);

  useEffect(() => {
    (bye ? backBtn : startBtn).current?.focus();
  }, [bye]);

  const start = () => {
    if (leaving) return;
    enterAppMode(); // máy cảm ứng trên trình duyệt: toàn màn hình + khóa ngang (bỏ qua nếu không được)
    setLeaving(true);
    setTimeout(() => {
      app.store.set({ splash: false });
      // Trả focus cho màn đăng ký/chọn người chơi bên dưới (bàn phím gõ tên ngay).
      setTimeout(() => document.querySelector<HTMLElement>('[data-testid="register-name"]')?.focus(), 0);
    }, reduced.current ? 0 : 380);
  };
  const exit = () => {
    // Nếu cửa sổ vẫn còn sau khi đóng → hiện lời tạm biệt, luôn có đường quay lại.
    try {
      window.close();
    } catch {
      /* bỏ qua */
    }
    setTimeout(() => {
      art.current?.pause();
      setBye(true);
    }, 250);
  };
  const back = () => {
    setBye(false);
    art.current?.resume();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if ((e.target as HTMLElement | null)?.tagName === 'BUTTON') return; // nút đang focus tự xử lý
      e.preventDefault();
      if (bye) back();
      else start();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div class={`splash${leaving ? ' leaving' : ''}${bye ? ' bye' : ''}${reduced.current ? ' calm' : ''}`} data-testid="splash" role="dialog" aria-label="Mê Cung Ánh Sáng">
      <canvas ref={cv} class="splash-art" aria-hidden="true" />
      <h1 class="splash-title" aria-label="Mê Cung Ánh Sáng">
        {TITLE.map((w, wi) => (
          <span class="splash-word" aria-hidden="true" key={w}>
            {[...w].map((ch, i) => (
              <span class="splash-ch" key={i} style={{ '--i': wi * 3 + i } as never}>
                {ch}
              </span>
            ))}
          </span>
        ))}
      </h1>
      <div class="splash-version" data-testid="splash-version">v{APP_VERSION}</div>
      <div class="splash-actions">
        <button class="splash-start" ref={startBtn} data-testid="splash-start" onClick={start} tabIndex={bye ? -1 : 0}>
          Bắt đầu
        </button>
        {canQuit && (
          <button class="splash-exit" data-testid="splash-exit" onClick={exit} tabIndex={bye ? -1 : 0}>
            Thoát
          </button>
        )}
        {!bye && <InstallButton variant="splash" />}
      </div>
      {bye && (
        <div class="splash-bye" data-testid="splash-bye">
          <div class="splash-bye-title">Hẹn gặp lại!</div>
          <button class="splash-start" ref={backBtn} data-testid="splash-back" onClick={back}>
            Quay lại
          </button>
        </div>
      )}
    </div>
  );
}
