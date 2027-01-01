// K-260101-84 M2: ba hình cách chơi, 🔊, phóng to (AC-102A-2-2, 2-3, 2-4, 3-3, 6-1, 6-3). Ảnh: SHOTS=<thư mục>; ART=<thư mục có sẵn webp>.
import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const SHOTS = process.env['SHOTS'];
const ART = process.env['ART'];
const SIZES = [
  [667, 375, '0,0,21,0'],
  [667, 375, '0,47,21,47'],
  [740, 360, '0,0,0,0'],
  [932, 430, '0,59,21,59'],
  [1180, 820, '0,0,0,0'],
] as const;

const open = async (page: Page, query: string) => {
  await page.goto(`/tests/e2e/fixtures/mode_ui.html?${query}`);
  await expect(page.getByTestId('preview')).toBeVisible({ timeout: 120_000 });
};
/** Hình đã vẽ (nhánh art, M9 mới nối) để ảnh chụp giống mẫu; không có thì bé thấy icon. */
const art = async (page: Page) => {
  if (!ART) return;
  await page.route('**/ui/modes/*.webp', (r) => {
    const f = `${ART}/${r.request().url().split('/').pop()}`;
    return existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.abort();
  });
};
const said = (page: Page) => page.evaluate(() => (window as unknown as { __said: string[] }).__said);
const LINE = {
  free: 'Chọn một vùng rồi cùng khám phá mê cung.',
  story: 'Cùng đi tiếp chuyện của Làng Đom Đóm.',
  gate: 'Cùng giữ cổng! Quái đi theo đường, đừng cho chúng phá cổng.',
  forest: 'Tìm chìa khoá hình lá mở cửa, nhớ tránh bẫy gai.',
};

/** Nút thấy được: ≥ 44 px, trong vùng an toàn, không chồng; trang không cuộn. Chữ và hình không bị cắt. */
const layout = (page: Page, sa: string) =>
  page.evaluate((sa) => {
    const [t, r, b, l] = sa.split(',').map(Number) as [number, number, number, number];
    const seen = (e: Element) => e.getClientRects().length > 0;
    const box = [...document.querySelectorAll<HTMLElement>('#ui button, .mp-step, .mp-zoom h3, .mp-zoom p, .mp-region figcaption')].filter(seen).map((e) => ({ id: e.dataset['testid'] ?? e.className, btn: e.tagName === 'BUTTON', el: e, r: e.getBoundingClientRect() }));
    const small = box.filter((x) => x.btn && (x.r.width < 43.9 || x.r.height < 43.9)).map((x) => x.id);
    const out = box.filter((x) => x.r.left < l - 1 || x.r.top < t - 1 || x.r.right > innerWidth - r + 1 || x.r.bottom > innerHeight - b + 1).map((x) => x.id);
    const over: string[] = [];
    box.forEach((a, i) =>
      box.slice(i + 1).forEach((c) => {
        if (a.el.contains(c.el) || c.el.contains(a.el)) return;
        const w = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left);
        const h = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
        if (w > 1 && h > 1) over.push(`${a.id} × ${c.id}`);
      }),
    );
    const d = document.scrollingElement!;
    const lobby = document.querySelector<HTMLElement>('.lobby')!;
    return { small, out, over, scroll: d.scrollHeight > d.clientHeight || d.scrollWidth > d.clientWidth || lobby.scrollHeight > lobby.clientHeight + 1 || lobby.scrollWidth > lobby.clientWidth + 1 };
  }, sa);
const clean = { small: [], out: [], over: [], scroll: false };

for (const [w, h, sa] of SIZES) {
  test(`AC-6-1 · ${w}×${h} sa=${sa}: ba hình dưới 3/5/7 thẻ và màn phóng to vừa khung`, async ({ page }) => {
    await art(page);
    await page.setViewportSize({ width: w, height: h });
    const tag = `${w}x${h}${sa === '0,47,21,47' ? '_tai' : ''}`;
    for (const n of [3, 5, 7]) {
      await open(page, `n=${n}&v=${n === 3 ? 'free' : 'gate'}&sa=${sa}`);
      await expect(page.locator('.mp-step')).toHaveCount(3);
      await expect(page.getByTestId('mode-say')).toBeVisible({ timeout: 60_000 }); // nút 🔊 hiện sau khi tải sổ giọng: đo khi đã đủ nút
      expect(await layout(page, sa), `${n} thẻ`).toEqual(clean);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/how_${n}_${tag}.png` });
    }
    for (const [v, region] of [['gate', ''], ['free', 'forest']] as const) {
      await open(page, `view=zoom&v=${v}&region=${region}&sa=${sa}`);
      await expect(page.locator('.mp-step:visible')).toHaveCount(region ? 4 : 3);
      await expect(page.getByTestId('mode-say')).toBeVisible({ timeout: 60_000 });
      expect(await layout(page, sa), `phóng to ${v}`).toEqual(clean);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/zoom_${v}_${tag}.png` });
    }
  });
}

test('AC-2-2 / 2-3 · chạm thẻ thì ba hình 1→3 đổi theo và đọc đúng câu; 🔊 và chạm lại thẻ đọc lại', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, 'n=5');
  expect(await said(page)).toEqual([]); // mở màn chưa chạm gì thì chưa đọc
  await page.getByTestId('mode-card-story').click();
  expect(await page.locator('.mp-steps img').evaluateAll((a) => a.map((e) => e.getAttribute('src')))).toEqual([1, 2, 3].map((i) => `ui/modes/story_step_${i}.webp`));
  await page.getByTestId('mode-say').click();
  await page.getByTestId('mode-card-story').click();
  await page.getByTestId('mode-card-free').click();
  expect(await said(page)).toEqual([LINE.story, LINE.story, LINE.story, LINE.free]);
});

test('AC-2-4 · bố mẹ tắt đọc: không tự đọc; 🔊 vẫn còn, chạm thì đọc; ảnh, hình, chọn vẫn đủ', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, 'n=5&mute=1');
  await page.getByTestId('mode-card-story').click();
  await expect(page.locator('.mp-step')).toHaveCount(3);
  await page.getByTestId('mode-how').click();
  await expect(page.getByTestId('mode-zoom')).toBeVisible();
  expect(await said(page)).toEqual([]);
  await page.getByTestId('mode-zoom').getByTestId('mode-say').click();
  await expect.poll(() => said(page)).toContain(LINE.story);
  expect(errors).toEqual([]);
});

test('AC-2-4 · máy không có giọng và không có tệp giọng: không lỗi, vẫn chọn được, nút không treo', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
  await page.route('**/audio/voice/**', (r) => r.abort());
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, 'n=5');
  await page.getByTestId('mode-card-story').click();
  await expect(page.getByTestId('preview')).toHaveAttribute('data-value', 'story');
  await expect(page.getByTestId('mode-say')).toHaveText('🔇'); // PD-1010: không ẩn nữa
  await page.getByTestId('mode-how').click();
  await page.getByTestId('mode-zoom-ok').click();
  await expect(page.getByTestId('mode-card-story')).toBeVisible();
  expect(errors).toEqual([]);
});

test('chạm hình → màn phóng to đọc câu; ✔ / Esc đóng về đúng chỗ, không đóng cả hộp thoại; bàn phím đi được', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 430 });
  await open(page, 'n=5');
  const at = () => page.evaluate(() => (document.activeElement as HTMLElement).dataset['testid'] ?? '');
  await page.getByTestId('mode-how').click();
  await expect(page.getByTestId('mode-zoom')).toBeVisible();
  await expect(page.getByTestId('mode-card-free')).toBeHidden();
  expect(await said(page)).toEqual([LINE.free]);
  expect(await at()).toBe('mode-zoom-ok');
  await page.keyboard.press('ArrowRight');
  expect(await at()).toBe('mode-say');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('mode-zoom')).toHaveCount(0);
  await expect(page.getByTestId('preview')).toHaveAttribute('data-closed', '0');
  await expect.poll(at).toBe('mode-how');
  await page.keyboard.press('Enter');
  await page.getByTestId('mode-zoom-ok').click();
  await expect(page.getByTestId('mode-card-free')).toBeVisible();
});

test('AC-3-3 · màn của khách: 🌀 thêm hình Rừng + câu dưới hình, đọc sau câu chế độ; Làng không thêm', async ({ page }) => {
  await art(page);
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, 'view=zoom&v=free&region=forest');
  await expect(page.getByTestId('mode-say')).toHaveAttribute('aria-label', new RegExp(LINE.forest)); // câu vùng không in, chỉ sau 🔊
  await page.getByTestId('mode-say').click(); // chạm một lần cho máy được phép phát tiếng
  await expect.poll(() => said(page), { timeout: 60_000 }).toContain(LINE.forest);
  const a = await said(page);
  expect(a.indexOf(LINE.free)).toBeLessThan(a.lastIndexOf(LINE.forest));
  await open(page, 'view=zoom&v=free&region=village');
  await expect(page.locator('.mp-step:visible')).toHaveCount(3);
  await expect(page.getByTestId('mode-zoom-region')).toHaveCount(0);
});

test('AC-6-3 · giảm chuyển động: không hiệu ứng, ba hình đứng yên cùng lúc', async ({ page }) => {
  await art(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 667, height: 375 });
  const moving = () => page.locator('#ui *').evaluateAll((a) => a.filter((e) => e.closest('.mp-board') && (getComputedStyle(e).animationName !== 'none' || parseFloat(getComputedStyle(e).transitionDuration) > 0)).map((e) => e.className));
  await open(page, 'n=5&v=gate');
  await page.getByTestId('mode-card-gate').click();
  await expect(page.locator('.mp-step:visible')).toHaveCount(3);
  expect(await moving()).toEqual([]);
  const before = await page.screenshot();
  await page.waitForTimeout(300);
  expect((await page.screenshot()).equals(before)).toBe(true);
  await page.getByTestId('mode-how').click();
  expect(await moving()).toEqual([]);
});
