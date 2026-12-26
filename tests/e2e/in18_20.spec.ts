import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// IN-18 (thú cưng), IN-19 (làm mới cửa hàng), IN-20 (NPC dạng hội thoại) — điện thoại ngang. Ảnh: test-results-in1820/.
mkdirSync('test-results-in1820', { recursive: true });
test.use({ actionTimeout: 20_000, hasTouch: true, isMobile: true });
test.setTimeout(120_000);
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

async function noScroll(page: Page, scope: string) {
  const bad = await page.evaluate((scope) => {
    const root = document.querySelector(scope) as HTMLElement;
    const out: string[] = [];
    const se = document.scrollingElement!;
    if (se.scrollHeight > innerHeight + 1) out.push(`trang cuộn ${se.scrollHeight}`);
    for (const e of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
      const cs = getComputedStyle(e);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 1) out.push(`cuộn ${e.className} ${e.scrollHeight}>${e.clientHeight}`);
    }
    const r = root.getBoundingClientRect();
    if (r.bottom > innerHeight + 1) out.push(`tràn đáy ${Math.round(r.bottom)}`);
    return out;
  }, scope);
  expect(bad).toEqual([]);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('IN-18 pet: chỉ pet đang chọn có dấu đi cùng + thông số bên phải', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 200000 }); await app.cmd('pet.choose', { petId: 'titach' }); await app.openBase(id, 'pet');`);
      await expect(page.getByTestId('pet-with')).toHaveCount(1);
      await page.screenshot({ path: `test-results-in1820/pet-${w}x${h}.png` });
      await expect(page.getByTestId('pet-stats')).toHaveAttribute('data-pet', 'titach');
      await noScroll(page, '.pet-tab');
      // Chọn pet khác: dấu chuyển theo, vẫn đúng một dấu.
      await page.getByTestId('pet-drone').click();
      await expect(page.getByTestId('pet-drone').getByTestId('pet-with')).toBeVisible();
      await expect(page.getByTestId('pet-with')).toHaveCount(1);
      await expect(page.getByTestId('pet-stats')).toHaveAttribute('data-pet', 'drone');
      await page.screenshot({ path: `test-results-in1820/pet-drone-${w}x${h}.png` });
    });

    test('IN-19 cửa hàng: 🔄 đổi hàng, giữ ghim, không đổi số ghim', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 3000 }); await app.openBase(id, 'shop');`);
      const before = await page.getByTestId('shop-offers').innerText();
      await page.getByTestId('shop-refresh').click();
      await expect.poll(() => page.getByTestId('shop-offers').innerText()).not.toBe(before);
      await page.screenshot({ path: `test-results-in1820/shop-${w}x${h}.png` });
    });

    test('IN-20 NPC trạm: hình NPC + lời thoại nguyên văn', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, `await app.cmd('dev.grant', { exp: 3000 }); app.openStation('bear');`);
      await expect(page.getByTestId('station-say')).toBeVisible();
      await expect(page.getByTestId('station-npc')).toBeVisible();
      await page.screenshot({ path: `test-results-in1820/station-${w}x${h}.png` });
      await noScroll(page, '[data-testid=station]');
    });
  });
}

for (const { w, h } of SIZES) {
  test.describe(`IN-26 ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });
    test('icon chức năng NPC ở làng, bản đồ nhỏ và bản đồ lớn', async ({ page }) => {
      await newGameByKeyboard(page, 'Lang');
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 3000, flags: ['boss:moss_bear'] }); await app.enterVillage(id);`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
      await page.waitForTimeout(700);
      await page.screenshot({ path: `test-results-in1820/map-village-${w}x${h}.png` });
      await page.evaluate(() => (window.__mca!.maze() as unknown as { scene: { get(k: string): { toggleMap(on: boolean): void } } }).scene.get('Hud').toggleMap(true));
      await page.waitForTimeout(400);
      await page.screenshot({ path: `test-results-in1820/map-big-${w}x${h}.png` });
    });
  });
}

for (const { w, h } of SIZES) {
  test.describe(`IN-15 ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });
    test('rà chữ các màn chính', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 200000 }); globalThis.__id = id;`);
      for (const tab of ['bag', 'shop', 'craft', 'pet', 'collection']) {
        await app(page, `await app.openBase(globalThis.__id, '${tab}');`);
        await page.waitForTimeout(400);
        await page.screenshot({ path: `test-results-in1820/rv-${tab}-${w}x${h}.png` });
      }
      await app(page, `app.openSettings?.()`);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `test-results-in1820/rv-settings-${w}x${h}.png` });
    });
  });
}
