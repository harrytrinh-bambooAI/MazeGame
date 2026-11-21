// Chơi offline (E17): đăng ký service worker (chỉ bản build), rồi nhờ SW tải sẵn mọi atlas đúng độ phân giải máy này.
// Bản dev không đăng ký (tránh cache đè HMR/e2e). Tắt bằng ?nosw.
import type { AssetManifest } from '@/assets/types';
import { RES } from '@/game/config';

const READY_KEY = 'mca.offline.ready';
const UPDATE_CHECK_MS = 30 * 60_000;

/** `onReady` chỉ gọi lần đầu một phiên bản tải xong toàn bộ (để báo "chơi được không cần mạng"). */
export function registerOffline(onReady?: () => void, onUpdate?: () => void): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || new URLSearchParams(location.search).has('nosw'))
    return;
  if (document.readyState === 'complete') void start(onReady, onUpdate);
  else window.addEventListener('load', () => void start(onReady, onUpdate));
}

async function start(onReady?: () => void, onUpdate?: () => void) {
  try {
    // Có bản mới: SW mới thay SW cũ (đã có bộ điều khiển trước đó) hoặc đang chờ. KHÔNG tự tải lại — báo để bé tải lại khi xong màn.
    const hadController = !!navigator.serviceWorker.controller;
    let notified = false;
    const notify = () => {
      if (notified) return;
      notified = true;
      onUpdate?.();
    };
    if (hadController) navigator.serviceWorker.addEventListener('controllerchange', notify);
    const reg = await navigator.serviceWorker.register('./sw.js');
    // App đã cài (standalone) có thể chạy ngầm nhiều ngày mà không tải lại trang → trình duyệt ít khi tự kiểm bản mới.
    // Mỗi lần quay lại app (tối đa 30 phút/lần) thì hỏi máy chủ; có bản mới → luồng báo "Có bản mới" như thường.
    let lastCheck = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastCheck < UPDATE_CHECK_MS) return;
      lastCheck = Date.now();
      void reg.update().catch(() => {});
    });
    await navigator.serviceWorker.ready;
    if (reg.waiting && hadController) notify();
    const sw = reg.active ?? navigator.serviceWorker.controller;
    if (!sw) return;
    const m = (await (await fetch('assets/manifest.json')).json()) as AssetManifest;
    const r = String(RES) as '1' | '2';
    const urls = ['assets/manifest.json', ...m.atlases.flatMap((a) => [`assets/${a.png[r]}`, `assets/${a.json[r]}`])];
    navigator.serviceWorker.addEventListener('message', (e: MessageEvent<{ type: string; failed: number }>) => {
      if (e.data?.type !== 'warmed' || e.data.failed > 0) return;
      const ver = `${RES}:${urls.length}:${document.querySelector('script[type=module]')?.getAttribute('src') ?? ''}`;
      try {
        if (localStorage.getItem(READY_KEY) === ver) return;
        localStorage.setItem(READY_KEY, ver);
      } catch {
        /* không có localStorage: vẫn báo */
      }
      onReady?.();
    });
    sw.postMessage({ type: 'warm', urls });
  } catch (e) {
    console.warn('Không bật được chế độ offline', e);
  }
}
