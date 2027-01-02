// Chơi offline (E17): đăng ký service worker (chỉ bản build), rồi nhờ SW tải sẵn mọi atlas đúng độ phân giải máy này.
// Bản dev không đăng ký (tránh cache đè HMR/e2e). Tắt bằng ?nosw.
import { preloadAtlases } from '@/assets/pairs';
import type { AssetManifest } from '@/assets/types';
import { RES } from '@/game/config';
import { splashCastJson } from '@/ui/splashArt';
import { setUpdate, shouldCheckOnVisible, updateActions } from '@/app/swUpdate';

const READY_KEY = 'mca.offline.ready';
const UPDATE_CHECK_MS = 15_000; // B-293: quay lại foreground là hỏi (chỉ chặn nhấp nháy ẩn/hiện liên tục)

/** `onReady` chỉ gọi lần đầu một phiên bản tải xong toàn bộ (để báo "chơi được không cần mạng"). Bản mới → `swUpdate` (nút 🔄). */
export function registerOffline(onReady?: () => void, kids: () => readonly string[] = () => []): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || new URLSearchParams(location.search).has('nosw'))
    return;
  if (document.readyState === 'complete') void start(onReady, kids);
  else window.addEventListener('load', () => void start(onReady, kids));
}

async function start(onReady: (() => void) | undefined, kids: () => readonly string[]) {
  try {
    // Bản mới KHÔNG tự thay bản cũ (sw.js chờ lệnh SKIP_WAITING): có bản chờ → báo nút 🔄; bấm mới kích hoạt + tải lại.
    const reg = await navigator.serviceWorker.register('./sw.js');
    let applying = false;
    const flagWaiting = (w: ServiceWorker | null) => {
      if (!w || !navigator.serviceWorker.controller) return; // lần cài đầu (chưa có bản cũ) không phải "bản mới"
      if (w.state === 'installed') setUpdate('waiting');
      else w.addEventListener('statechange', () => w.state === 'installed' && setUpdate('waiting'));
    };
    reg.addEventListener('updatefound', () => flagWaiting(reg.installing));
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (applying) location.reload();
    });
    updateActions.apply = () => {
      if (!reg.waiting) return location.reload();
      applying = true;
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
    };
    updateActions.check = async () => {
      setUpdate('checkStart');
      try {
        await reg.update();
        // update() xong khi bản mới bắt đầu cài; đợi cài xong (tối đa ~20 s) rồi mới kết luận.
        for (let i = 0; i < 40 && reg.installing && !reg.waiting; i++) await new Promise((r) => setTimeout(r, 500));
        if (reg.waiting && navigator.serviceWorker.controller) setUpdate('waiting');
        else setUpdate('noUpdate');
      } catch {
        setUpdate('failed');
      }
    };
    // App đã cài (standalone, nhất là iOS) có thể chạy ngầm nhiều ngày mà không tải lại trang → mỗi lần quay lại foreground thì hỏi máy chủ.
    let lastCheck = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || !shouldCheckOnVisible(Date.now(), lastCheck, UPDATE_CHECK_MS)) return;
      lastCheck = Date.now();
      void reg.update().catch(() => {});
    });
    await navigator.serviceWorker.ready;
    if (reg.waiting) flagWaiting(reg.waiting);
    const sw = reg.active ?? navigator.serviceWorker.controller;
    if (!sw) return;
    const m = (await (await fetch('assets/manifest.json')).json()) as AssetManifest;
    const r = String(RES) as '1' | '2';
    // Màn chào: đúng cỡ máy này, đứng đầu danh sách để có sớm.
    const splash = splashCastJson(r);
    const cast = await fetch(splash)
      .then((x) => x.json() as Promise<{ images: string[] }>)
      .catch(() => null); // không đọc được thì vẫn lưu atlas
    const urls = [...(cast ? [splash, ...cast.images.map((n) => `assets/splash/${n}`)] : []), 'assets/manifest.json', ...preloadAtlases(m.atlases, kids()).flatMap((a) => [`assets/${a.png[r]}`, `assets/${a.json[r]}`])];
    navigator.serviceWorker.addEventListener('message', (e: MessageEvent<{ type: string; failed: number; version?: string }>) => {
      // K-260101-172: theo phiên bản của SW (mã băm nội dung cả bản), không theo số tệp — đổi nghề bé / đổi cỡ màn không phải bản mới.
      const ver = e.data?.version;
      if (e.data?.type !== 'warmed' || e.data.failed > 0 || !ver) return;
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
