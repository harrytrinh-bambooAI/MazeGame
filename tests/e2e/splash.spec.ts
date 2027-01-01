import { expect, test } from '@playwright/test';

// Splash mở đầu: hiện trước màn đăng ký; Bắt đầu đi tiếp; Thoát → lời tạm biệt + Quay lại; giảm chuyển động vẫn dùng được.
const URL = '/?res=1&splash';

test('SPLASH · hiện, Bắt đầu đi tiếp (chuột), không còn splash', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL);
  await expect(page.getByTestId('splash')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mê Cung Ánh Sáng' })).toBeVisible();
  await expect(page.getByTestId('splash-start')).toBeFocused();
  await page.waitForTimeout(2800);
  await page.screenshot({ path: 'test-results/splash-a.png' });
  await page.getByTestId('splash-start').click();
  await expect(page.getByTestId('splash')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  await expect(page.getByTestId('register-name')).toBeFocused();
  expect(errors).toEqual([]);
});

test('SPLASH · Enter bắt đầu; Thoát hiện lời tạm biệt, Quay lại về splash', async ({ page }) => {
  await page.addInitScript(() => {
    window.close = () => {}; // cửa sổ vẫn còn sau khi đóng
    const mm = window.matchMedia.bind(window);
    window.matchMedia = (q: string) => (q.includes('display-mode: standalone') ? ({ ...mm('all'), matches: true, media: q } as MediaQueryList) : mm(q));
  });
  await page.goto(URL);
  await expect(page.getByTestId('splash')).toBeVisible();
  await page.getByTestId('splash-exit').click();
  await expect(page.getByTestId('splash-bye')).toBeVisible();
  await expect(page.getByText('Hẹn gặp lại!')).toBeVisible();
  await expect(page.getByTestId('splash-back')).toBeFocused();
  await page.screenshot({ path: 'test-results/splash-bye.png' });
  await page.getByTestId('splash-back').click();
  await expect(page.getByTestId('splash-bye')).toHaveCount(0);
  await expect(page.getByTestId('splash-start')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('splash')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
});

test('SPLASH · Space (không focus nút) bắt đầu; giảm chuyển động: khung tĩnh vẫn dùng được', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(URL);
  await expect(page.getByTestId('splash')).toBeVisible();
  await expect(page.getByTestId('splash')).toHaveClass(/calm/);
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/splash-reduced.png' });
  await page.locator('body').click({ position: { x: 5, y: 5 } }); // bỏ focus khỏi nút
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('Space');
  await expect(page.getByTestId('splash')).toHaveCount(0);
});

test('SPLASH · ?nosplash và trình duyệt tự động hóa mặc định bỏ qua', async ({ page }) => {
  await page.goto('/?res=1&nosplash');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  await expect(page.getByTestId('splash')).toHaveCount(0);
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  await expect(page.getByTestId('splash')).toHaveCount(0);
});

// S98-09: màn chào chỉ dùng tờ ảnh riêng; thiếu ảnh (mất mạng chưa kịp lưu) thì tên game và nút vẫn dùng được.
for (const res of ['1', '2']) {
  test(`SPLASH 098 · chỉ cần tờ ảnh splash_cast (res=${res}), không cần atlas của game, đủ nhẹ`, async ({ page }) => {
    const warns: string[] = [];
    const got = new Map<string, number>();
    page.on('console', (m) => { if (m.text().includes('Splash:')) warns.push(m.text()); });
    page.on('response', async (r) => {
      if (r.url().includes('/assets/splash/')) got.set(r.url().split('?')[0]!, (await r.body()).length);
    });
    await page.route(/\/assets\/(atlases\/|manifest\.json)/, (r) => r.abort());
    await page.goto(`/?res=${res}&splash`);
    const pages = res === '1' ? 1 : 4;
    await expect.poll(() => got.size, { timeout: 30_000 }).toBe(pages + 1);
    expect([...got.keys()].every((k) => k.includes('@2x') === (res === '2'))).toBe(true);
    expect([...got.values()].reduce((a, b) => a + b, 0)).toBeLessThanOrEqual((res === '1' ? 0.85 : 2.1) * 1048576);
    expect(warns).toEqual([]);
  });
}

for (const [ten, chan] of [['mất cả tờ ảnh', /\/assets\/splash\//], ['mất một trang ảnh', /splash_cast-1@2x\.webp/]] as const) {
  test(`SPLASH 098 · ${ten}: không lỗi, nút vẫn bấm được`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(chan, (r) => r.abort('internetdisconnected'));
    await page.goto('/?res=2&splash');
    await expect(page.getByRole('heading', { name: 'Mê Cung Ánh Sáng' })).toBeVisible();
    await page.waitForTimeout(6000); // qua nhịp ra đòn đầu tiên
    await page.getByTestId('splash-start').click();
    await expect(page.getByTestId('splash')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
