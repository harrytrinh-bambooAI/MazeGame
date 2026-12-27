import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251227-203: lấp chỗ trống Xưởng (chưa mở), Bộ sưu tập, Đồng hành. Ảnh sau: Docs/qa/blank-fix/sau-<tab>-<w>x<h>.png
mkdirSync('Docs/qa/blank-fix', { recursive: true });
test.use({ actionTimeout: 20_000, hasTouch: true, isMobile: true });
test.setTimeout(180_000);
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }, { w: 1920, h: 1080 }] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

async function open(page: Page, tab: string, exp = 200000) {
  await newGameByKeyboard(page, 'Bo');
  await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: ${exp}, gold: 5000 }); await app.openBase(id, '${tab}');`);
  await page.waitForTimeout(900);
}
async function checks(page: Page, scope: string) {
  const bad = await page.evaluate((scope) => {
    const out: string[] = [];
    const root = document.querySelector(scope) as HTMLElement;
    if (document.scrollingElement!.scrollHeight > innerHeight + 1) out.push('trang cuộn');
    for (const e of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
      const cs = getComputedStyle(e);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 1) out.push(`cuộn ${e.className}`);
    }
    for (const b of root.querySelectorAll<HTMLElement>('button')) {
      const r = b.getBoundingClientRect();
      if (r.width && r.height < 43.5) out.push(`nút <44: ${b.className} ${Math.round(r.height)}`);
    }
    return out;
  }, scope);
  expect(bad).toEqual([]);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('Xưởng chưa mở: đường đi bằng icon + công thức sắp mở, nút Đi ≥44, không cuộn', async ({ page }) => {
      await open(page, 'craft');
      await expect(page.getByTestId('craft-locked')).toBeVisible();
      await expect(page.getByTestId('craft-locked').locator('.lock-arrow')).toHaveCount(2);
      expect(await page.getByTestId('craft-locked-recipes').locator('.lock-recipe').count()).toBeGreaterThanOrEqual(3);
      await page.screenshot({ path: `Docs/qa/blank-fix/sau-craft-${w}x${h}.png` });
      const b = await page.getByTestId('craft-go-journey').boundingBox();
      expect(b!.height).toBeGreaterThanOrEqual(43.5);
      await checks(page, '.lock-pane');
    });

    test('Bộ sưu tập: dải 4 nhóm có icon + tiến độ, không cuộn trang', async ({ page }) => {
      await open(page, 'collection');
      await expect(page.getByTestId('coll-groups')).toBeVisible();
      await expect(page.getByTestId('coll-group')).toHaveCount(4);
      await expect(page.getByTestId('coll-groups').locator('[role=progressbar]')).toHaveCount(4);
      await page.screenshot({ path: `Docs/qa/blank-fix/sau-collection-${w}x${h}.png` });
      const g = await page.getByTestId('coll-groups').boundingBox();
      expect(g!.x + g!.width).toBeLessThanOrEqual(w + 1);
      expect(g!.y + g!.height).toBeLessThanOrEqual(h + 1);
      const sc = await page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight);
      expect(sc).toBeLessThanOrEqual(1);
      // vùng cuộn riêng của ô Tem (mặc định) không được tràn vì dải mới
      const pane = await page.evaluate(() => { const p = document.querySelector('.collect-pane') as HTMLElement | null; return p ? p.scrollHeight - p.clientHeight : 0; });
      expect(pane).toBeLessThanOrEqual(1);
    });

    test('Đồng hành: lấp chỗ trống (932 thẻ dọc, 1920 dãn đầy), không cuộn, nút ≥44', async ({ page }) => {
      await open(page, 'pet');
      await expect(page.getByTestId('pet-preview')).toBeVisible();
      await page.screenshot({ path: `Docs/qa/blank-fix/sau-pet-${w}x${h}.png` });
      const cards = await page.locator('.pet-split .class-card').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
      expect(cards).toHaveLength(4);
      for (const c of cards) expect(c.h).toBeGreaterThanOrEqual(43.5);
      if (w === 932) expect(new Set(cards.map((c) => Math.round(c.x))).size).toBe(1); // một cột dọc
      if (w === 1920) expect(cards[3]!.y + cards[3]!.h).toBeGreaterThan(h * 0.55); // thẻ dãn xuống thấp
      await checks(page, '.pet-tab');
    });
  });
}
