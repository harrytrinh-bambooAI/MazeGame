// K-260101-271 (129, 171, 269): công tắc giảm chuyển động tắt CSS · Balo có hình ngay · danh hiệu ở Bộ sưu tập.
// Ảnh: PHASE=before|after, thư mục SHOTS.
import { expect, test } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS'] ?? 'test-results';
const PHASE = process.env['PHASE'] ?? 'after';
test.use({ viewport: { width: 667, height: 375 }, reducedMotion: 'no-preference' });

test.beforeEach(async ({ page }) => {
  await newGameByKeyboard(page);
  await waitForMaze(page);
});

test('công tắc trong game tắt hiệu ứng CSS', async ({ page }) => {
  const anim = () =>
    page.evaluate(() => {
      const el = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toast' }));
      const name = getComputedStyle(el).animationName;
      el.remove();
      return name;
    });
  expect(await anim()).not.toBe('none');
  await page.evaluate(() => window.__mca!.app.updateSettings({ reduceMotion: true }));
  expect(await anim()).toBe('none');
  await page.evaluate(() => window.__mca!.app.updateSettings({ reduceMotion: false }));
  expect(await anim()).not.toBe('none');
});

test('mở Balo lần đầu có hình bé ngay', async ({ page }) => {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => window.__mca!.app.store.set({ screen: 'bag' }));
  await page.waitForTimeout(100);
  await page.screenshot({ path: `${SHOTS}/${PHASE}-balo-667x375.png` });
  await expect(page.getByTestId('doll-hero')).toHaveAttribute('data-group', /_/, { timeout: 100 });
});

test('Bộ sưu tập hiện danh hiệu đã có, không cuộn trang', async ({ page }) => {
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const id = app.store.get().charId!;
    app.quitToTitle();
    await app.openBase(id, 'collection');
    Object.assign(app.character!.flags, { 'title:giu_den': true, 'title:nguoi_chuyen_thu': true, 'title:nguoi_giu_cong': true, 'title:nguoi_giu_den': true });
    app.store.set({ rev: app.store.get().rev + 1 });
  });
  await page.getByTestId('coll-tab-keep').click();
  await page.screenshot({ path: `${SHOTS}/${PHASE}-collection-667x375.png` });
  await expect(page.getByTestId('collect-title')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
});
