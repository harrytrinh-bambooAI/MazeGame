// Khởi động: chọn nơi lưu (IndexedDB, dự phòng bộ nhớ) → GameService local → App → Phaser + giao diện.
import { App } from '@/app/App';
import { errorLog, setErrorContext } from '@/app/errors';
import { installErrorCapture } from '@/app/errorLog';
import { showNotice } from '@/ui/notice';
import { getContent, loadContentOverrides } from '@/content';
import { fontsReady } from '@/fonts';
import { createGame } from '@/game/createGame';
import { registerOffline } from '@/offline';
import { LocalGameService } from '@/services/local/LocalGameService';
import { IdbStorage } from '@/storage/idbStorage';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { StorageAdapter } from '@/storage/types';
import { mountUi } from '@/ui/mount';
import { shouldShowSplash } from '@/ui/splash';
import { installViewport } from '@/ui/viewport';
import { install as installSafeArea } from '@/app/safeArea';
import { installAppShell } from '@/ui/appShell';
import { whenNotPlaying } from '@/ui/updateNotice';

const devMode =
  import.meta.env.DEV || import.meta.env.MODE === 'test' || new URLSearchParams(location.search).has('dev');

async function openStorage(): Promise<{ storage: StorageAdapter; mode: 'idb' | 'memory' }> {
  try {
    return { storage: await IdbStorage.open(), mode: 'idb' };
  } catch (e) {
    console.warn('IndexedDB không dùng được, chuyển sang chế độ không lưu', e);
    return { storage: new MemoryStorage(), mode: 'memory' };
  }
}

// Lỗi bắt từ sớm (kể cả khi khởi động hỏng); chỉ ghi cục bộ.
installErrorCapture(errorLog, () =>
  showNotice('error', 'Ôi, game gặp trục trặc nhỏ. Bấm tải lại để chơi tiếp — tiến trình đã được lưu.', 'Tải lại', () =>
    location.reload(),
  ),
);

async function main() {
  // Ghi đè dữ liệu kiểm thử (public/config/overrides.json → localStorage) PHẢI áp trước khi ai đó giữ Content.
  const [overrides, { storage, mode }] = await Promise.all([loadContentOverrides(), openStorage(), fontsReady()]);
  const content = getContent();
  const service = new LocalGameService(storage, content, { allowDev: devMode });
  const app = new App(service, content, mode, devMode);
  setErrorContext(() => {
    const st = app.store.get();
    return { screen: st.screen, charId: st.charId ?? null };
  });
  installViewport();
  installSafeArea(); // vùng an toàn: ?sa=t,r,b,l / window.__mcaSafeArea (thử nghiệm), nghe xoay 180°
  installAppShell(app);
  if (shouldShowSplash()) app.store.set({ splash: true });
  mountUi(app, document.getElementById('ui')!);
  // Bản thử renderer 3D (Docs/design-art/RENDER3D.md): chỉ khi có ?r3d=cel|voxel|painted — tải lười three.js thay cho Phaser.
  const r3d = new URLSearchParams(location.search).get('r3d');
  if (r3d) (await import('@/render3d')).installRender3d(app, r3d);
  else await createGame(app, 'game');
  await app.boot();
  registerOffline(
    () => app.toast('Đã tải xong — từ giờ chơi được cả khi không có mạng.', 'info'),
    // Không chen vào giữa màn: đang chơi thì đợi tới lúc tạm dừng / balo / xong màn rồi mới báo; không tự tải lại.
    () => whenNotPlaying(app.store, () => showNotice('update', 'Có bản mới — tải lại khi xong màn (tiến trình đã lưu).', 'Tải lại', () => location.reload())),
  );
  if (overrides.error) {
    console.warn(overrides.error);
    app.store.set({ error: overrides.error });
    app.toast('Ghi đè dữ liệu lỗi — đang dùng dữ liệu mặc định (xem Cài đặt › Cấu hình dữ liệu).', 'warn');
  } else if (overrides.files.length) console.info(`Đang ghi đè dữ liệu: ${overrides.files.join(', ')}`);
  // Tạm dừng thật khi rời tab (Input 18.4).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) app.pause();
  });
}

void main();
