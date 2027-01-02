import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/hotfix071/Docs/qa/gamepad-test';
mkdirSync(OUT, { recursive: true });
test.setTimeout(120_000);
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];

async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as any).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}
const press = (page: Page, i: number, v: boolean) => page.evaluate(([k, p]) => { const b = (window as any).__pad.buttons[k as number]; b.pressed = p; b.value = p ? 1 : 0; }, [i, v]);

for (const { w, h } of SIZES) {
  test(`tay cầm ${w}×${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await installPad(page);
    await newGameByKeyboard(page);
    await page.waitForTimeout(500);
    await page.evaluate(() => window.__mca!.app.openSettings());
    await page.waitForTimeout(300);
    const tab = page.getByTestId('settings-tab-pad');
    const phoneLayout = (await tab.count()) > 0;
    if (phoneLayout) await tab.click();
    else await page.getByTestId('pad-test').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('pad-test')).toBeVisible();
    await expect(page.getByTestId('pad-test')).toContainText('Vật phẩm 1');
    await expect(page.getByTestId('pad-test')).toContainText('Vật phẩm 2');
    await expect(page.getByTestId('pad-status')).toContainText('Chưa thấy tay cầm');
    await page.screenshot({ path: `${OUT}/${w}-1-chua-thay.png` });
    // Cắm + nhấn ✕ giữ (đủ lâu để khung vẽ)
    await page.evaluate(() => ((window as any).__pad.connected = true));
    await press(page, 0, true);
    await page.evaluate(() => ((window as any).__pad.axes = [0.9, 0, 0, -0.8]));
    await page.waitForTimeout(250);
    await expect(page.getByTestId('pad-status')).toContainText('Đã nhận: Wireless Controller');
    await expect(page.getByTestId('pad-btn-cross')).toHaveAttribute('data-on', '1');
    await expect(page.getByTestId('pad-btn-circle')).toHaveAttribute('data-on', '0');
    await expect(page.getByTestId('pad-stick-ls')).toHaveAttribute('data-x', /0\.9/);
    await expect(page.getByTestId('pad-stick-rs')).toHaveAttribute('data-y', /-0\.8/);
    await page.screenshot({ path: `${OUT}/${w}-2-nhan-x.png` });
    await press(page, 0, false);
    await press(page, 6, true); // L2
    await page.waitForTimeout(150);
    await expect(page.getByTestId('pad-btn-l2')).toHaveAttribute('data-on', '1');
    await press(page, 6, false);
    // Công tắc: mặc định bật, tắt lưu được, mở lại vẫn tắt
    const sw = page.getByTestId('pad-mode-switch');
    await expect(sw).toHaveAttribute('aria-checked', 'true');
    const bb = await sw.boundingBox();
    expect(bb!.height).toBeGreaterThanOrEqual(44);
    await sw.click();
    await expect(sw).toHaveAttribute('aria-checked', 'false');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('mca.settings.v1')!).padMode)).toBe(false);
    await expect(page.getByTestId('pad-status')).toContainText('đang tắt');
    await page.screenshot({ path: `${OUT}/${w}-3-tat.png` });
    // Không cuộn dọc cả trang
    const noScroll = await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
    expect(noScroll).toBe(true);
    const fits = !phoneLayout || await page.getByTestId('pad-test').evaluate((e) => { const r = e.getBoundingClientRect(); return r.bottom <= window.innerHeight && r.right <= window.innerWidth; });
    void 0;
    expect(fits).toBe(true);
    await sw.click();
    await expect(sw).toHaveAttribute('aria-checked', 'true');
  });
}

test('chế độ tay cầm: cụm nút vẫn hiện nhưng đổi nhãn sang nút tay cầm (IN-51), tắt công tắc thì về nhãn cảm ứng', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await installPad(page);
  await newGameByKeyboard(page);
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'on' }));
  await expect(page.getByTestId('touch-controls')).toBeVisible();
  await page.evaluate(() => ((window as any).__pad.connected = true));
  await expect(page.getByTestId('touch-controls')).toHaveAttribute('data-mode', 'pad');
  await expect(page.getByTestId('touch-j').locator('.tb-key')).toHaveText('✕');
  await page.evaluate(() => window.__mca!.app.updateSettings({ padMode: false }));
  await expect(page.getByTestId('touch-controls')).toHaveAttribute('data-mode', 'touch');
  await page.evaluate(() => window.__mca!.app.updateSettings({ padMode: true }));
  await expect(page.getByTestId('touch-controls')).toHaveAttribute('data-mode', 'pad');
});

test('IN-48: nút tay cầm gọi đúng hành động + điều hướng Balo', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await installPad(page);
  await newGameByKeyboard(page);
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const m = window.__mca!.maze() as any;
    const w = window as any;
    w.__calls = [];
    m.input2.onItem = (i: number) => w.__calls.push('item' + i);
    m.input2.onBag = () => w.__calls.push('bag');
    const orig = m.input2.consume.bind(m.input2);
    m.input2.consume = () => { const o = orig(); if (o.interact) w.__calls.push('interact'); if (o.skill) w.__calls.push(o.skill); return o; };
    (window as any).__pad.connected = true;
  });
  const tap = async (i: number) => { await press(page, i, true); await page.waitForTimeout(160); await press(page, i, false); await page.waitForTimeout(160); };
  // Nhả trước 0,5 s = dùng: nhấn và nhả ngay trong trang (cách nhau hai khung hình), máy tải không biến thành «giữ».
  const tapItem = (i: number) => page.evaluate(async (k) => {
    const b = (window as any).__pad.buttons[k];
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    b.pressed = true; b.value = 1; await frame(); await frame();
    b.pressed = false; b.value = 0; await frame(); await frame();
  }, i);
  await tapItem(6); // L2
  await tapItem(4); // L1
  await tap(5); // R1
  await tap(2); // □
  const calls = await page.evaluate(() => (window as any).__calls as string[]);
  expect(calls).toContain('item0');
  expect(calls).toContain('item1');
  expect(calls).toContain('interact');
  expect(calls).toContain('L');
  await tap(6);
  // R2 mở/đóng bản đồ lớn
  await tap(7);
  await page.waitForTimeout(300);
  const mapOpen = await page.evaluate(() => !!(window.__mca as any).maze().mapPaused);
  await page.screenshot({ path: `${OUT}/in48-ban-do.png` });
  await tap(7);
  expect(mapOpen).toBe(true);
  // Share → Balo; D-pad đổi ô; ✕ chọn; ○ đóng
  await page.evaluate(() => { (window.__mca as any).maze().input2.onBag = () => window.__mca!.app.openBag(); });
  await tap(8);
  await page.waitForTimeout(400);
  const nav = page.locator('[data-nav]:not([disabled])');
  expect(await nav.count()).toBeGreaterThan(1);
  const active = () => page.evaluate(() => { const a = document.activeElement as HTMLElement; return a ? (a.getAttribute('data-testid') ?? a.textContent ?? a.tagName) + '|' + [...document.querySelectorAll('[data-nav]')].indexOf(a) : ''; });
  await tap(14); await tap(14); // trái trái: cho focus vào khung
  const a0 = await active();
  await tap(15); // phải
  const a1 = await active();
  expect(a1).not.toBe(a0);
  const ring = await page.evaluate(() => { const a = document.activeElement as HTMLElement; const cs = getComputedStyle(a); return { padNav: document.documentElement.hasAttribute('data-pad-nav'), outline: cs.outlineStyle, w: cs.outlineWidth }; });
  expect(ring.padNav).toBe(true);
  expect(ring.outline).not.toBe('none');
  await page.screenshot({ path: `${OUT}/in48-balo-chon.png` });
  await tap(0); // ✕ chọn (bấm ô đang chọn)
  await tap(1); // ○ đóng
  await page.waitForTimeout(400);
  await tap(1);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.__mca!.app.store.get().screen)).not.toBe('bag');
});

test('IN-49: hướng dẫn theo chế độ — tay cầm không còn "E", đổi chế độ đổi ngay', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await installPad(page);
  await newGameByKeyboard(page);
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__mca!.app.store.set({ tutorial: 'rotor' } as any));
  const body = page.getByTestId('tutorial-card');
  await expect(body).toBeVisible();
  await expect(body).toContainText('Nhấn E');
  await page.screenshot({ path: `${OUT}/in49-ban-phim.png` });
  await page.evaluate(() => ((window as any).__pad.connected = true));
  await expect(body).toContainText('Nhấn R1');
  await expect(body).not.toContainText('Nhấn E');
  await page.screenshot({ path: `${OUT}/in49-tay-cam.png` });
  await page.evaluate(() => ((window as any).__pad.connected = false));
  await expect(body).toContainText('Nhấn E');
});
