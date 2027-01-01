import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// UR-09 / UR-10 (UI-REVIEW-IP14PM, K-251227-163): bảng Sắp xếp và Bán nhanh của Balo vừa khung, nút Xong / Xác nhận bán bấm được. Ảnh: Docs/qa/ur09-10
const OUT = process.env.UR_OUT ?? 'Docs/qa/ur09-10';
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { id: '932', w: 932, h: 430, sa: '0,59,21,59' },
  { id: '667', w: 667, h: 375, sa: '0,0,0,0' },
] as const;

async function boot(page: Page, size: (typeof SIZES)[number]) {
  await page.setViewportSize({ width: size.w, height: size.h });
  await page.addInitScript((ids) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto(`/?res=1&sa=${size.sa}`);
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Bao');
  await submitCreate(page);
  await waitForMaze(page);
  await page.evaluate(() => window.__mca!.app.openBag());
  await expect(page.getByTestId('base-close')).toBeVisible();
  await page.evaluate(async () => {
    const a = window.__mca!.app;
    for (let i = 0; i < 6; i++) await a.service.dispatch({ type: 'reward.claim', charId: a.store.get().charId!, requestId: `ur-${i}`, source: { kind: 'boss', key: `run:ur-${i}`, bossId: 'moss_bear', regionId: 'forest', level: 1 } } as never);
    a.store.set({ toasts: [] } as never);
  });
  await page.waitForTimeout(300);
}

/** Bảng nằm trong khung nhìn (tính cả vùng an toàn) và nút chỉ định thấy được, ≥ 44 px. */
async function fits(page: Page, panel: string, btns: string[], size: (typeof SIZES)[number]) {
  const [t, r, b, l] = size.sa.split(',').map(Number) as [number, number, number, number]; // --sa-* theo thứ tự CSS: trên, phải, dưới, trái
  const p = (await page.locator(panel).boundingBox())!;
  expect(p.y, 'bảng không tràn đỉnh').toBeGreaterThanOrEqual(t - 1);
  expect(p.y + p.height, 'bảng không tràn đáy').toBeLessThanOrEqual(size.h - b + 1);
  expect(p.x).toBeGreaterThanOrEqual(l - 1);
  expect(p.x + p.width).toBeLessThanOrEqual(size.w - r + 1);
  for (const id of btns) {
    const bb = (await page.getByTestId(id).boundingBox())!;
    expect(bb.height, `${id} ≥ 44`).toBeGreaterThanOrEqual(43.5);
    expect(bb.y + bb.height, `${id} trong màn`).toBeLessThanOrEqual(size.h - b + 1);
    expect(bb.y, `${id} trong màn`).toBeGreaterThanOrEqual(t - 1);
  }
  expect(await page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight + 1)).toBe(true);
}

for (const size of SIZES) {
  test(`UR-09 bảng Sắp xếp vừa khung, Xong bấm được · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.getByTestId('bag-sort').click();
    const panel = '[data-testid=sort-panel] .sort-panel';
    await expect(page.locator(panel)).toBeVisible();
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}/${size.id}-ur09-sort.png` });
    await fits(page, panel, ['sort-dir-asc', 'sort-dir-desc', 'sort-close', 'sort-rarity'], size);
    await page.getByTestId('sort-close').click();
    await expect(page.getByTestId('sort-panel')).toHaveCount(0);
  });

  test(`UR-10 bảng Bán nhanh vừa khung, Xác nhận bấm được · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.getByTestId('bag-quicksell').click();
    const panel = '[data-testid=quicksell-panel] .quicksell';
    await expect(page.locator(panel)).toBeVisible();
    await expect(page.locator(panel)).toContainText('Bán nhanh');
    // Bán nhanh theo loại (chip qs-cat-<loại>, bật/tắt): loại 0 món bị khoá và có loại đã bật sẵn → chỉ bật các chip chưa bật, không bấm chip khoá (bấm là chờ vô hạn).
    for (const c of await page.locator('button[data-testid^="qs-cat-"]:not([disabled])').all()) if ((await c.getAttribute('aria-pressed')) !== 'true') await c.click();
    await expect(page.getByTestId('autosell-confirm')).toBeEnabled();
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}/${size.id}-ur10-quicksell.png` });
    await fits(page, panel, ['autosell-confirm', 'quicksell-close', 'qs-cat-common'], size);
    await page.getByTestId('autosell-confirm').click();
    await expect(page.getByTestId('quicksell-panel')).toHaveCount(0);
  });
}
