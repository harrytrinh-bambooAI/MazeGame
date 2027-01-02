import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// 🧥 Tự mặc đồ (EQ-AUTO-01): đồ rơi từ boss tốt hơn → đã mặc, trong ván không toast (AC-103G-63-2); công tắc tắt → không mặc; công tắc trong Cài đặt.
// Toast 🧥 ngoài ván (Balo) do `auto_equip_bag` đo.
// Chạy: PW_PORT=5301 npx playwright test auto_equip --project=chromium --output=/tmp/mason-k38 (ảnh: test-results-autoequip/).
mkdirSync('test-results-autoequip', { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const claim = (page: Page, key: string) =>
  app(page, `await app.service.dispatch({ type: 'reward.claim', charId: app.store.get().charId, requestId: '${key}', source: { kind: 'boss', key: 'run:${key}', bossId: 'moss_bear', regionId: 'forest', level: 1 } });`);
const worn = (page: Page) => app<number>(page, 'const v = app.service.view(app.store.get().charId); return Object.keys(v.character.equipment).length;');
/** Cởi hết để ô nào cũng trống → món rơi (đúng nghề, cấp 1) luôn được mặc, không phụ thuộc may rủi so chỉ số. */
const stripAll = (page: Page) => app(page, "const id = app.store.get().charId; for (const s of Object.keys(app.service.view(id).character.equipment)) await app.service.dispatch({ type: 'item.unequip', charId: id, requestId: 'strip-' + s, slot: s });");
const owned = (page: Page) => app<number>(page, "const v = app.service.view(app.store.get().charId); return [...v.items.values()].filter((i) => i.state === 'OWNED').length;");

for (const { w, h } of SIZES) {
  test.describe(`Tự mặc đồ ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('mặc định BẬT: đồ rơi vào ô trống → đã mặc, trong ván không toast', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      expect(await app<boolean>(page, 'return app.store.get().settings.autoEquip;')).toBe(true);
      await stripAll(page);
      const w0 = await worn(page);
      const o0 = await owned(page);
      await claim(page, 'ae-1');
      expect(await owned(page)).toBeGreaterThan(o0);
      expect(await worn(page)).toBeGreaterThan(w0);
      await expect(page.getByTestId('toast-autoequip')).toHaveCount(0);
      await page.screenshot({ path: `test-results-autoequip/worn-${w}x${h}.png` });
    });

    test('tắt công tắc → đồ rơi vào balo, không tự mặc', async ({ page }) => {
      await newGameByKeyboard(page, 'Sua');
      await app(page, 'app.updateSettings({ autoEquip: false });');
      const w0 = await worn(page);
      const o0 = await owned(page);
      await claim(page, 'ae-2');
      expect(await owned(page)).toBeGreaterThan(o0);
      expect(await worn(page)).toBe(w0);
      await expect(page.getByTestId('toast-autoequip')).toHaveCount(0);
    });

    test('EQ-AUTO-02: coach đang bật chưa xong bước equip → không tự mặc; ⏭ bỏ qua → mặc lại', async ({ page }) => {
      await newGameByKeyboard(page, 'Vy');
      await app(page, 'app.coach.start(true);');
      expect(await app<boolean>(page, 'return app.coach.active && app.autoEquipPaused();')).toBe(true);
      await stripAll(page);
      const w0 = await worn(page);
      await claim(page, 'ae-3');
      expect(await worn(page)).toBe(w0);
      await app(page, 'app.coach.stop();');
      expect(await app<boolean>(page, 'return app.autoEquipPaused();')).toBe(false);
      await claim(page, 'ae-4');
      expect(await worn(page)).toBeGreaterThan(w0);
    });

    test('công tắc trong Cài đặt: có, ≥ 44 px, không cuộn dọc, bấm đổi cài đặt', async ({ page }) => {
      await newGameByKeyboard(page, 'Kem');
      await app(page, 'app.pause();');
      await page.getByRole('button', { name: 'Cài đặt' }).tap();
      await expect(page.getByTestId('settings-close')).toBeVisible();
      // Điện thoại: công tắc nằm ở tab Hiển thị.
      const tab = page.getByTestId('settings-tab-display');
      if (await tab.count()) await tab.tap();
      const sw = page.getByTestId('auto-equip-switch');
      await expect(sw).toBeVisible();
      await expect(sw).toHaveAttribute('aria-checked', 'true');
      const box = (await sw.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
      await page.screenshot({ path: `test-results-autoequip/settings-${w}x${h}.png` });
      await sw.tap();
      expect(await app<boolean>(page, 'return app.store.get().settings.autoEquip;')).toBe(false);
    });
  });
}
