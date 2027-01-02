// Khởi động: chọn nơi lưu (IndexedDB, dự phòng bộ nhớ) → GameService local → App → Phaser + giao diện.
import { App } from '@/app/App';
import { ensurePair, setPairScale } from '@/assets/pairs';
import { charAtlas } from '@/domain/character/look';
import { errorLog, setErrorContext } from '@/app/errors';
import { installErrorCapture } from '@/app/errorLog';
import { showNotice } from '@/ui/notice';
import { getContent, loadContentOverrides } from '@/content';
import { fontsReady } from '@/fonts';
import { createGame } from '@/game/createGame';
import { RES } from '@/game/config';
import { registerOffline } from '@/offline';
import { startVoiceAuto } from '@/app/voiceOffline';
import { mountVoiceOffChip } from '@/ui/voiceOffChip';
import { LocalGameService } from '@/services/local/LocalGameService';
import { IdbStorage } from '@/storage/idbStorage';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { StorageAdapter } from '@/storage/types';
import { mountFatal, mountUi } from '@/ui/mount';
import { shouldShowSplash } from '@/ui/splash';
import { startGamepad } from '@/app/gamepad';
import { installViewport } from '@/ui/viewport';
import { install as installSafeArea } from '@/app/safeArea';
import { installAppShell } from '@/ui/appShell';
import { installTapGuard } from '@/app/tapGuard';
import { followCalmCss } from '@/ui/motionCss';
import { warmPlayingHero } from '@/ui/atlasSprite';

const devMode =
  import.meta.env.DEV || import.meta.env.MODE === 'test' || new URLSearchParams(location.search).has('dev');

const showTrouble = () =>
  showNotice('error', 'Ôi, game gặp trục trặc nhỏ. Bấm tải lại để chơi tiếp — tiến trình đã được lưu.', 'Tải lại', () =>
    location.reload(),
  );

async function openStorage(): Promise<{ storage: StorageAdapter; mode: 'idb' | 'memory' }> {
  // K-251231-936: thẻ cũ chưa nhả kho (vd iOS đang cho ngủ, có thể không báo `blocked`) → hiện màn "Đang tải…" + thông báo
  // thay vì màn trắng, rồi chờ; không sang chế độ không lưu vì bé sẽ mất phần chơi.
  // PD-838: kho báo bị chặn thì bảo đóng cửa sổ kia (tải lại không gỡ được, nên không có nút), đóng xong tự vào.
  const ui = document.getElementById('ui')!;
  const waiting = (notice: () => void) => {
    ui.innerHTML = '<div class="overlay center"><div class="loading">Đang tải…</div></div>';
    notice();
  };
  const slow = setTimeout(() => waiting(showTrouble), 5000);
  const blocked = () => {
    clearTimeout(slow); // không để mốc "tải chậm" đè lại câu cũ
    waiting(() => showNotice('error', '🪟 Bố mẹ ơi, đóng cửa sổ game kia giúp con nhé!'));
  };
  try {
    return { storage: await IdbStorage.open(undefined, undefined, blocked), mode: 'idb' };
  } catch (e) {
    console.warn('IndexedDB không dùng được, chuyển sang chế độ không lưu', e);
    return { storage: new MemoryStorage(), mode: 'memory' };
  } finally {
    clearTimeout(slow);
    if (ui.firstChild) {
      ui.replaceChildren();
      document.getElementById('notice-error')?.remove();
    }
  }
}

// Lỗi bắt từ sớm (kể cả khi khởi động hỏng); chỉ ghi cục bộ.
installErrorCapture(errorLog, showTrouble);

async function main() {
  // Ghi đè dữ liệu kiểm thử (public/config/overrides.json → localStorage) PHẢI áp trước khi ai đó giữ Content.
  const [overrides, { storage, mode }] = await Promise.all([loadContentOverrides(), openStorage(), fontsReady()]);
  const content = getContent();
  const service = new LocalGameService(storage, content, { allowDev: devMode });
  const app = new App(service, content, mode, devMode);
  followCalmCss(app.store); // công tắc «giảm chuyển động» tắt cả hiệu ứng CSS (K-260101-129)
  setErrorContext(() => {
    const st = app.store.get();
    return { screen: st.screen, charId: st.charId ?? null };
  });
  startGamepad(() => app.store.get().settings.padMode !== false); // tay cầm PS (PAD-01) + công tắc IN-47
  installTapGuard(); // K-251231-905: cú chạm mở màn không bấm vào thứ vừa hiện dưới ngón
  installViewport();
  installSafeArea(); // vùng an toàn: ?sa=t,r,b,l / window.__mcaSafeArea (thử nghiệm), nghe xoay 180°
  installAppShell(app);
  if (shouldShowSplash()) app.store.set({ splash: true });
  mountUi(app, document.getElementById('ui')!);
  warmPlayingHero(app); // K-260101-171
  // Bản thử renderer 3D (Docs/design-art/RENDER3D.md): chỉ khi có ?r3d=cel|voxel|painted — tải lười three.js thay cho Phaser.
  const r3d = new URLSearchParams(location.search).get('r3d');
  if (r3d) (await import('@/render3d')).installRender3d(app, r3d);
  else await createGame(app, 'game');
  await app.boot();
  // HP-2: tải sẵn ở nền hình cặp bé + nghề ĐANG DÙNG của từng nhân vật (bé gốc không tải gì).
  setPairScale(RES);
  // K-260101-168: gồm cả nghề thêm sau; tạo bé / đổi nghề (danh sách bé đổi) hoặc có mạng lại thì tải tiếp.
  let seen: unknown;
  const dressKids = () => {
    const kids = app.store.get().characters;
    if (kids === seen) return;
    seen = kids;
    for (const c of kids) void ensurePair(charAtlas(c));
  };
  dressKids();
  app.store.subscribe(dressKids);
  window.addEventListener('online', () => {
    seen = undefined;
    dressKids();
  });
  startVoiceAuto(); // VOICE-OFF-01: tự tải bộ giọng ở nền khi có mạng
  mountVoiceOffChip();
  registerOffline(
    () => app.toast('Đã tải xong — từ giờ chơi được cả khi không có mạng.', 'info'),
    () => app.store.get().characters.map(charAtlas),
  );
  if (overrides.error) {
    console.warn(overrides.error); // chữ zod / tiếng Anh chỉ ở console (chi tiết còn trong bảng Cấu hình dữ liệu)
    app.toast('Ghi đè dữ liệu lỗi — đang dùng dữ liệu mặc định (xem Cài đặt › Cấu hình dữ liệu).', 'warn');
  } else if (overrides.files.length) console.info(`Đang ghi đè dữ liệu: ${overrides.files.join(', ')}`);
  // Tạm dừng thật khi rời tab (Input 18.4).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) app.pause();
  });
}

main().catch((e) => {
  errorLog.add(e, 'error');
  mountFatal(document.getElementById('ui'));
});
