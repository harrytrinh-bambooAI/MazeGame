// US-098 màn bản đồ to 3 cột (S98-03, 04, 06, 07). Ảnh so mẫu: đặt MAP_SHOTS=<thư mục>.
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

test.setTimeout(400_000);
const SHOTS = process.env['MAP_SHOTS'];
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
const hud = <T>(page: Page, f: string) => page.evaluate(`window.__mca.hud().${f}`) as Promise<T>;
const time = (page: Page) => page.evaluate(() => window.__mca!.maze()!.world.time);
const box = async (page: Page, testid: string) => (await page.getByTestId(testid).boundingBox())!;

async function start(page: Page, w: number, h: number, query = '') {
  await page.setViewportSize({ width: w, height: h });
  await newGameByKeyboard(page, 'Bao', { query });
  await page.waitForFunction(() => window.__mca!.hud()?.mapInfo != null, null, { timeout: 60_000 });
  await page.waitForTimeout(500);
}

const openM = async (page: Page) => {
  await page.keyboard.press('m');
  await expect(page.getByTestId('map-full')).toBeVisible();
  await expect(page.getByTestId('map-canvas')).toBeVisible();
};

const noScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1);

/** Ca D1 của US-098: Rừng, MQ02-01 (màn 5/8). */
async function loadD1(page: Page) {
  expect(await page.evaluate(() => window.__mca!.load('gen:forest:a|s=MQ02-01', 'guardian'))).toBe(true);
  await page.waitForFunction(() => window.__mca!.maze()?.world.level.id.includes('MQ02-01') && window.__mca!.hud()?.mapInfo != null && window.__mca!.app.store.get().screen === 'playing', null, { timeout: 90_000 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__mca!.maze()!.world.grid.w)).toBe(26);
}

/** [rộng, cao, tai thỏ (t,r,b,l), cạnh bản đồ, cột bên]. */
const SIZES = [
  { w: 667, h: 375, sa: null, map: 312, side: 163 },
  { w: 932, h: 430, sa: '0,59,21,59', map: 390, side: 193 },
  { w: 1366, h: 1024, sa: null, map: 780, side: 266 },
  { w: 1920, h: 1080, sa: null, map: 1040, side: 405 },
] as const;

for (const vp of SIZES) {
  test.describe(`${vp.w}x${vp.h}`, () => {
    test.use({ deviceScaleFactor: vp.w < 1300 ? 2 : 1 });
    test(`AC 1-x, 2-x khung: mở / đóng, bản đồ ${vp.map}, cột ${vp.side}, không cuộn`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await start(page, vp.w, vp.h, vp.sa ? `&sa=${vp.sa}` : '');
      await loadD1(page); // ca D1: Rừng 26 ô

      // 1-1: M mở, M đóng.
      await openM(page);
      await shot(page, `${vp.w}-d1`);
      expect(await hud(page, 'mapOpen')).toBe(true);
      // 2-1, 2-2
      const full = page.getByRole('dialog', { name: 'Bản đồ' });
      await expect(full).toBeVisible();
      const canvas = (await page.locator('[data-testid=map-canvas] canvas').boundingBox())!;
      expect(Math.abs(canvas.width - vp.map)).toBeLessThanOrEqual(2);
      expect(Math.abs(canvas.height - vp.map)).toBeLessThanOrEqual(2);
      const [l, r] = [await box(page, 'map-info'), await box(page, 'map-quests')];
      expect(Math.abs(l.width - vp.side)).toBeLessThanOrEqual(2);
      expect(Math.abs(r.width - l.width)).toBeLessThanOrEqual(2);
      expect(l.x + l.width).toBeLessThanOrEqual(canvas.x);
      expect(r.x).toBeGreaterThanOrEqual(canvas.x + canvas.width);
      const [sr, sb, sl] = vp.sa ? [59, 21, 59] : [0, 0, 0];
      expect(l.x).toBeGreaterThanOrEqual(sl);
      expect(r.x + r.width).toBeLessThanOrEqual(vp.w - sr);
      expect(r.y + r.height).toBeLessThanOrEqual(vp.h - sb);
      // 1-6: nút ✕ ≥ 44, góc trên phải, không còn chữ cũ.
      const x = await box(page, 'map-close');
      expect(Math.min(x.width, x.height)).toBeGreaterThanOrEqual(44);
      expect(x.x + x.width).toBeGreaterThan(r.x + r.width - 30);
      await expect(page.getByRole('button', { name: 'Đóng bản đồ' })).toHaveCount(1);
      expect(await noScroll(page)).toBe(true);
      // 1-8: đứng đồng hồ; 2-7: màn đứng yên.
      const t0 = await time(page);
      const a = await page.screenshot();
      await page.waitForTimeout(500);
      expect(await time(page)).toBe(t0);
      expect((await page.screenshot()).equals(a)).toBe(true);
      await page.keyboard.press('m');
      await expect(page.getByTestId('map-full')).toHaveCount(0);
      expect(await hud(page, 'mapOpen')).toBe(false);
      await expect.poll(() => time(page)).toBeGreaterThan(t0);

      // 1-5: Esc đóng, không mở bảng Dừng. 1-6: ✕ đóng.
      await openM(page);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('map-full')).toHaveCount(0);
      expect(await page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('playing');
      await openM(page);
      await page.getByTestId('map-close').click();
      await expect(page.getByTestId('map-full')).toHaveCount(0);

      // 1-4: chuột bấm bản đồ nhỏ mở; 1-7: bấm trong cột / bản đồ không đóng, nền tối đóng.
      const mini = (await hud<{ button: { x: number; y: number; w: number; h: number } }>(page, 'mapInfo')).button;
      await page.mouse.click(mini.x + mini.w / 2, mini.y + mini.h / 2);
      await expect(page.getByTestId('map-canvas')).toBeVisible();
      await page.mouse.click(l.x + l.width / 2, l.y + l.height / 2);
      await page.mouse.click(canvas.x + canvas.width / 2, canvas.y + canvas.height / 2);
      await expect(page.getByTestId('map-full')).toBeVisible();
      await page.mouse.click(l.x + l.width + 2, l.y + 2);
      await expect(page.getByTestId('map-full')).toHaveCount(0);

      // 1-9: rời `playing` thì tự đóng, không kẹt dừng.
      await openM(page);
      await page.evaluate(() => window.__mca!.app.openBag());
      await expect(page.getByTestId('map-full')).toHaveCount(0);
      expect(await hud(page, 'mapOpen')).toBe(false);
      expect(errors).toEqual([]);
    });
  });
}

test('AC 1-2, 1-5: tay cầm R2 mở / đóng, ○ đóng', async ({ page }) => {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as any).__pad = pad;
    navigator.getGamepads = () => [pad as unknown as Gamepad, null, null, null];
  });
  await start(page, 932, 430);
  const tap = async (i: number) => {
    for (const v of [true, false]) {
      await page.evaluate(([k, p]) => Object.assign((window as any).__pad.buttons[k as number], { pressed: p, value: p ? 1 : 0 }), [i, v]);
      await page.waitForTimeout(250);
    }
  };
  await tap(7);
  await expect(page.getByTestId('map-canvas')).toBeVisible();
  await expect(page.getByTestId('map-close')).toBeFocused();
  await tap(7);
  await expect(page.getByTestId('map-full')).toHaveCount(0);
  await tap(7);
  await expect(page.getByTestId('map-full')).toBeVisible();
  await tap(1); // ○
  await expect(page.getByTestId('map-full')).toHaveCount(0);
  expect(await page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('playing');
});

test.describe('cảm ứng 667x375', () => {
  test.use({ hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  test('AC 1-3, 1-6, 1-7: chạm bản đồ nhỏ mở, một nút đóng, chạm nền không đóng', async ({ page }) => {
    await start(page, 667, 375);
    await page.getByTestId('touch-map').tap();
    await expect(page.getByTestId('map-canvas')).toBeVisible();
    await expect(page.getByTestId('touch-j')).toBeHidden();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('map-full')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Đóng bản đồ' })).toHaveCount(1);
    await page.touchscreen.tap(2, 2);
    await page.waitForTimeout(300);
    await expect(page.getByTestId('map-full')).toBeVisible();
    await page.getByTestId('map-close').tap();
    await expect(page.getByTestId('map-full')).toHaveCount(0);
  });
});
