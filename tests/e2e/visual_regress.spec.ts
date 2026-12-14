import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// US-UI-09: so ảnh chụp các màn DOM chính với ảnh mẫu, ngưỡng maxDiffPixelRatio 0,02, ở 2 cỡ điện thoại ngang.
// Ẩn canvas game (cảnh động phía sau) và tắt chuyển động; chờ font thật (Baloo 2 / Be Vietnam Pro) nạp xong.
// Tạo lại ảnh mẫu khi đổi giao diện có chủ đích: `npx playwright test tests/e2e/visual_regress.spec.ts --update-snapshots`.
test.setTimeout(300_000);

const SHOT = { maxDiffPixelRatio: 0.02, animations: 'disabled', caret: 'hide' } as const;

async function calm(page: Page) {
  await page.addStyleTag({ content: 'canvas { visibility: hidden !important; } *, *::before, *::after { animation: none !important; transition: none !important; }' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}

for (const vp of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test(`UI-09 · màn chính khớp ảnh mẫu · ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await newGameByKeyboard(page, 'Mau');
    const tag = `${vp.width}x${vp.height}`;
    const set = (js: string) => page.evaluate((b) => new Function('app', `return (async () => { ${b} })();`)(window.__mca!.app), js);

    // Tạm dừng.
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('pause-version')).toBeVisible();
    await calm(page);
    await expect(page).toHaveScreenshot(`pause-${tag}.png`, SHOT);

    // Cẩm nang: tab Luật và tab Tranh.
    await set('app.resume(); app.openHelp();');
    await expect(page.getByTestId('help-tab-pics')).toBeVisible();
    await calm(page);
    await expect(page).toHaveScreenshot(`help-rules-${tag}.png`, SHOT);
    await page.getByTestId('help-tab-pics').click();
    await expect(page.getByTestId('help-pic').first()).toBeVisible();
    await calm(page);
    await expect(page).toHaveScreenshot(`help-pics-${tag}.png`, SHOT);

    // Cài đặt.
    await set(`app.store.set({ screen: 'playing' }); app.openSettings();`);
    await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('settings');
    await calm(page);
    await expect(page).toHaveScreenshot(`settings-${tag}.png`, SHOT);

    // Chiến thắng (số liệu cố định).
    await set(`app.store.set({ screen: 'victory', summary: { levelName: 'Rừng Đom Đóm 1', timeMs: 184000, exp: 1250, gold: 340, defeated: 17, chests: 3, rescues: 1 } });`);
    await expect(page.getByTestId('victory')).toBeVisible();
    await calm(page);
    await expect(page).toHaveScreenshot(`victory-${tag}.png`, SHOT);

    // Chọn người chơi.
    await set('await app.quitToTitle();');
    await expect(page.getByTestId('new-player')).toBeVisible();
    await calm(page);
    await expect(page).toHaveScreenshot(`title-${tag}.png`, SHOT);
  });
}
