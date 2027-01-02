import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// IN-51: web (màn rộng, chuột + bàn phím) có cụm nút hành động như điện thoại ngang (đánh, 3 chiêu, E, bình máu, Balo, Dừng, Gợi ý),
// bấm chuột được, nhãn theo chế độ điều khiển (bàn phím: phím; tay cầm PS / Xbox / chưa rõ: nút). Ảnh: Docs/qa/web-parity/<máy>-<chế độ>.png
mkdirSync('Docs/qa/web-parity', { recursive: true });
const { defaultBrowserType: _d, ...IPHONE } = devices['iPhone 14 landscape']!;
void _d;

const WEB = [{ id: 'w1280', w: 1280, h: 720 }, { id: 'w1920', w: 1920, h: 1080 }] as const;
const PHONE = [{ id: 'p932', w: 932, h: 430 }, { id: 'p667', w: 667, h: 375 }] as const;
const IDS = ['touch-j', 'touch-k', 'touch-l', 'touch-space', 'touch-e', 'touch-potion', 'touch-bag', 'touch-pause', 'touch-hint'];

const PADS = {
  ps: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)',
  xbox: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)',
  unknown: '8BitDo Pro 2 (STANDARD GAMEPAD)',
} as const;

async function open(browser: Browser, vp: { w: number; h: number }, touch: boolean, pad?: string): Promise<{ page: Page; errors: string[]; close: () => Promise<void> }> {
  const ctx = await browser.newContext({
    ...(touch ? { ...IPHONE, isMobile: true, hasTouch: true } : {}),
    baseURL: test.info().project.use.baseURL,
    viewport: { width: vp.w, height: vp.h },
    screen: { width: vp.w, height: vp.h },
    deviceScaleFactor: 1,
  });
  await ctx.addInitScript(({ ids, id }) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    if (id) {
      const p = { id, index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [p, null, null, null] });
    }
  }, { ids: ALL_TUTORIALS, id: pad ?? null });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?res=1');
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Bao');
  await submitCreate(page, 'click');
  await waitForMaze(page);
  await page.waitForTimeout(900);
  return { page, errors, close: () => ctx.close() };
}

const rect = (page: Page, id: string) =>
  page.evaluate((i) => {
    const el = document.querySelector<HTMLElement>(`[data-testid=${i}]`);
    if (!el || el.hidden) return null;
    const b = el.getBoundingClientRect();
    return { x: b.left, y: b.top, w: b.width, h: b.height, right: b.right, bottom: b.bottom };
  }, id);
const keyText = (page: Page, id: string) =>
  page.evaluate((i) => {
    const el = document.querySelector(`[data-testid=${i}]`)!;
    return (el.querySelector('.tb-key') ?? el.querySelector('.tb-kb'))?.textContent ?? '';
  }, id);
const kbText = (page: Page, id: string) => page.evaluate((i) => document.querySelector(`[data-testid=${i}] .tb-kb`)?.textContent ?? '', id);

async function clusterOk(page: Page, vp: { w: number; h: number }) {
  for (const id of IDS) {
    const r = await rect(page, id);
    expect.soft(r, `${id} có mặt`).not.toBeNull();
    if (!r) continue;
    expect.soft(r.x >= 0 && r.y >= 0 && r.right <= vp.w + 1 && r.bottom <= vp.h + 1, `${id} trong màn`).toBe(true);
    expect.soft(r.w >= 43.5 && r.h >= 43.5, `${id} ≥ 44px (${Math.round(r.w)}x${Math.round(r.h)})`).toBe(true);
  }
  const se = await page.evaluate(() => ({ w: document.scrollingElement!.scrollWidth, h: document.scrollingElement!.scrollHeight }));
  expect.soft(se.w <= vp.w + 1 && se.h <= vp.h + 1, 'không cuộn').toBe(true);
}

for (const vp of WEB) {
  test(`WEB · ${vp.id} ${vp.w}x${vp.h}: cụm nút như mobile, nhãn phím, bấm chuột được`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page, errors, close } = await open(browser, vp, false);
    await clusterOk(page, vp);
    // Nhãn bàn phím
    expect(await keyText(page, 'touch-j')).toBe('J');
    expect(await keyText(page, 'touch-k')).toBe('K');
    expect(await keyText(page, 'touch-l')).toBe('L');
    expect(await keyText(page, 'touch-space')).toBe('␣');
    expect(await kbText(page, 'touch-e')).toBe('E');
    expect(await kbText(page, 'touch-potion')).toBe('H');
    expect(await kbText(page, 'touch-bag')).toBe('Tab');
    expect(await kbText(page, 'touch-pause')).toBe('Esc');
    // Không có cần ảo (đi bằng phím)
    expect(await page.locator('.tj-hint').isVisible()).toBe(false);
    await page.screenshot({ path: `Docs/qa/web-parity/${vp.id}-maze-keyboard.png` });
    // Chuột: Balo, Tạm dừng
    await page.getByTestId('touch-bag').click();
    await expect(page.getByTestId('base-close')).toBeVisible();
    await page.getByTestId('base-close').click();
    await page.getByTestId('touch-pause').click();
    await expect(page.getByTestId('resume')).toBeVisible();
    await page.getByTestId('resume').click();
    // Chuột: đánh (giữ) không lỗi; E, bình máu bấm được
    await page.getByTestId('touch-j').click();
    await page.getByTestId('touch-e').click();
    await page.getByTestId('touch-potion').click();
    // Phím vẫn chạy
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('base-close')).toBeVisible();
    await page.keyboard.press('Escape');
    expect(errors).toEqual([]);
    await close();
  });

  for (const kind of ['ps', 'xbox', 'unknown'] as const) {
    test(`WEB · ${vp.id} tay cầm ${kind}: nhãn đúng`, async ({ browser }) => {
      test.setTimeout(120_000);
      const { page, errors, close } = await open(browser, vp, false, PADS[kind]);
      await expect.poll(() => page.evaluate(() => document.querySelector('[data-testid=touch-controls]')?.getAttribute('data-mode'))).toBe('pad');
      await clusterOk(page, vp);
      const want = {
        ps: { j: '✕', k: '○', l: '□', s: '△', e: 'R1', p: 'L2' },
        xbox: { j: 'A', k: 'B', l: 'X', s: 'Y', e: 'RB', p: 'LT' },
        unknown: { j: '✕/A', k: '○/B', l: '□/X', s: '△/Y', e: 'R1/RB', p: 'L2/LT' },
      }[kind];
      expect(await keyText(page, 'touch-j')).toBe(want.j);
      expect(await keyText(page, 'touch-k')).toBe(want.k);
      expect(await keyText(page, 'touch-l')).toBe(want.l);
      expect(await keyText(page, 'touch-space')).toBe(want.s);
      expect(await kbText(page, 'touch-e')).toBe(want.e);
      expect(await kbText(page, 'touch-potion')).toBe(want.p);
      await page.screenshot({ path: `Docs/qa/web-parity/${vp.id}-maze-pad-${kind}.png` });
      expect(errors).toEqual([]);
      await close();
    });
  }
}

for (const vp of PHONE) {
  test(`MOBILE · ${vp.id} ${vp.w}x${vp.h}: cụm nút cảm ứng giữ nguyên (cần ảo, không nhãn phím)`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page, errors, close } = await open(browser, vp, true);
    await clusterOk(page, vp);
    expect(await page.locator('.tj-hint').isVisible()).toBe(true);
    expect(await page.locator('.tb-kb:visible').count()).toBe(0);
    expect(await keyText(page, 'touch-j')).toBe(''); // PD-562 (e54596c9): cảm ứng không in J/K/L/␣
    await page.screenshot({ path: `Docs/qa/web-parity/${vp.id}-maze-touch.png` });
    expect(errors).toEqual([]);
    await close();
  });
}
