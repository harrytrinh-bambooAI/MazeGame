import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Sửa lỗi nhỏ còn treo: nhãn pet, lượt chọn boss còn treo, nút rương "chọn 1" bằng hình, bước mặc đồ trong "Bé học chơi".
// Chạy: npx playwright test -c playwright.agentC.config.ts --workers=1 tests/e2e/smallfixes.spec.ts (ảnh: test-results-smallfixes/).
mkdirSync('test-results-smallfixes', { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

/** Không cuộn dọc/ngang, nút ≥ 44px trong `scope`. */
async function audit(page: Page, scope: string) {
  const bad = await page.evaluate((scope) => {
    const out: string[] = [];
    const scrollers = [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
    for (const s of scrollers) out.push(`scroll ${s.className || s.tagName} ${s.scrollHeight}>${s.clientHeight}`);
    for (const b of document.querySelectorAll<HTMLElement>(`${scope} button`)) {
      const q = b.getBoundingClientRect();
      if (q.width === 0) continue;
      if (q.width < 44 || q.height < 44) out.push(`small ${b.dataset.testid ?? b.textContent} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.bottom > innerHeight + 1 || q.right > innerWidth + 1) out.push(`outside ${b.dataset.testid}`);
    }
    return out;
  }, scope);
  expect(bad, `audit ${scope}`).toEqual([]);
}

const overlap = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('tab Pet: nhãn "Đang đi cùng" không đè tên Tí Tách', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, "await app.cmd('dev.grant', { exp: 200000 });");
      await expect.poll(() => app<number>(page, 'return app.character.level;')).toBeGreaterThanOrEqual(10);
      await app(page, "await app.cmd('pet.choose', { petId: 'titach' }); await app.openBase(app.store.get().charId, 'pet');");
      const card = page.getByTestId('pet-titach');
      await expect(card.getByTestId('pet-with')).toBeVisible();
      const name = (await card.locator('.class-name').boundingBox())!;
      const tag = (await card.getByTestId('pet-with').boundingBox())!;
      const box = (await card.boundingBox())!;
      expect(overlap(name, tag)).toBe(0);
      expect(tag.x + tag.width).toBeLessThanOrEqual(box.x + box.width + 1);
      expect(tag.y + tag.height).toBeLessThanOrEqual(box.y + box.height + 1);
      const scroll = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1);
      expect(scroll).toBe(false);
      await page.screenshot({ path: `test-results-smallfixes/pet-${w}x${h}.png` });
    });

    test('lượt chọn boss còn treo: đóng app trước khi chọn → vào làng được mời lại, chọn xong không mời nữa', async ({ page }) => {
      await newGameByKeyboard(page, 'Sua');
      const charId = await app<string>(page, 'return app.store.get().charId;');
      // Thanh tẩy boss (lưu ngay) rồi "đóng app" trước khi bảng chọn kịp hiện.
      await app(page, "await app.service.dispatch({ type: 'reward.claim', charId: app.store.get().charId, requestId: 'e2e-boss', source: { kind: 'boss', key: 'run:e2e:boss', bossId: 'moss_bear', regionId: 'forest', level: 5 } }); await app.service.backupNow();");
      await page.goto('/?res=1');
      await page.waitForFunction(() => !!window.__mca?.app.store.get().screen && window.__mca.app.store.get().screen !== 'loading');
      await app(page, `await app.enterVillage('${charId}');`);
      await expect(page.getByTestId('boss-pick')).toBeVisible({ timeout: 10_000 });
      await audit(page, '[data-testid=boss-pick]');
      await page.screenshot({ path: `test-results-smallfixes/bosspick-reoffer-${w}x${h}.png` });
      const mana = () => app<number>(page, "return app.service.view(app.store.get().charId).stacks.get('use:mana_potion')?.qty ?? 0;");
      const before = await mana();
      await page.getByTestId('boss-pick-potions').click();
      await page.getByTestId('boss-pick-ok').click();
      await expect(page.getByTestId('boss-pick')).toBeHidden({ timeout: 8000 });
      expect((await mana()) - before).toBe(2);
      // Mở lại app: không mời lần nữa.
      await page.goto('/?res=1');
      await page.waitForFunction(() => !!window.__mca?.app.store.get().screen && window.__mca.app.store.get().screen !== 'loading');
      await app(page, `await app.enterVillage('${charId}');`);
      await page.waitForTimeout(2500);
      await expect(page.getByTestId('boss-pick')).toBeHidden();
    });

    test('rương nhiệm vụ "chọn 1": nút icon trước, ≥ 44 px, không cuộn', async ({ page }) => {
      await newGameByKeyboard(page, 'Kem');
      await app(page, "await app.storyComplete('SQ-BANDO-02');");
      await expect(page.getByTestId('story-dialog')).toBeVisible();
      const cards = page.locator('.story-dialog .choice-card');
      await expect(cards).toHaveCount(4);
      for (let i = 0; i < 4; i++) await expect(cards.nth(i).locator('.choice-art')).toBeVisible();
      await expect(page.getByTestId('story-choice-pages:3').locator('.choice-badge')).toHaveText('×3');
      await audit(page, '[data-testid=story-dialog]');
      await page.screenshot({ path: `test-results-smallfixes/chestpick-${w}x${h}.png` });
      await page.getByTestId('story-choice-pages:3').click();
      await expect(page.locator('.story-dialog .choice-card')).toHaveCount(0); // chọn xong: bảng đóng, lệnh nhận thưởng chạy
    });

    test('Bé học chơi: có đồ chưa mặc → bước mặc đồ trong balo, chỉ vào món rồi nút Mặc vào', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, "await app.cmd('dev.grant', { items: [{ templateId: 'forest_helmet', level: 1, rarity: 'common' }] });");
      // Đi, đánh bằng tín hiệu (đã có test chạm thật ở kid_tutorial); tới bước balo.
      await app(page, "app.coach.start(true); app.coach.signal('move', 400);");
      await expect(page.getByTestId('coach')).toHaveAttribute('data-step', 'attack', { timeout: 5000 });
      await app(page, "app.coach.signal('attack');");
      await expect(page.getByTestId('coach')).toHaveAttribute('data-step', 'bag', { timeout: 5000 });
      await app(page, 'app.openBag();');
      await expect(page.getByTestId('coach')).toHaveAttribute('data-step', 'equip', { timeout: 5000 });
      await expect(page.getByTestId('coach-ring')).toBeVisible();
      await page.screenshot({ path: `test-results-smallfixes/coach-equip-1-${w}x${h}.png` });
      await page.locator('[data-testid=bag-list] .item-line, [data-testid=bag-list] [data-testid=bag-item]').first().click();
      await expect(page.getByTestId('equip')).toBeVisible();
      await page.screenshot({ path: `test-results-smallfixes/coach-equip-2-${w}x${h}.png` });
      await page.getByTestId('equip').click();
      await app(page, 'app.closeBag();');
      await expect(page.getByTestId('coach')).toHaveAttribute('data-step', 'interact', { timeout: 6000 });
    });
  });
}
