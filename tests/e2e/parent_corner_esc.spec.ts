// K-226: Góc phụ huynh mở lần 2 (focus còn ở màn Tạm dừng) vẫn đóng được bằng Esc và tay cầm ○ — KHÔNG đặt focus tay trước khi bấm phím.
// Chạy: PW_PORT=5276 npx playwright test --workers=1 tests/e2e/parent_corner_esc.spec.ts
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const app = (page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`);
const X = '.pc-x';

async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })), timestamp: 0 };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}
async function padCircle(page: Page) {
  const set = (v: boolean) => page.evaluate((p) => { const w = window as unknown as { __pad: { connected: boolean; buttons: { pressed: boolean; value: number }[] } }; w.__pad.connected = true; const b = w.__pad.buttons[1]!; b.pressed = p; b.value = p ? 1 : 0; }, v);
  await set(true);
  await page.waitForTimeout(150);
  await set(false);
}

for (const { w, h } of [{ w: 667, h: 375 }, { w: 1920, h: 1080 }]) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true });
    test('Góc phụ huynh mở 2 lần: Esc rồi ○ đều đóng', async ({ page }) => {
      test.setTimeout(120_000);
      await installPad(page);
      await newGameByKeyboard(page, 'Kem');
      await page.waitForTimeout(300);
      for (const mode of ['Esc', 'tay cầm ○'] as const) {
        await app(page, `if (app.store.get().screen !== 'paused') app.pause(); app.openParent();`);
        await page.waitForTimeout(500);
        await expect(page.locator(X).first(), `${mode}: hiện`).toBeVisible();
        if (mode === 'Esc') await page.keyboard.press('Escape');
        else await padCircle(page);
        await expect(page.locator(X).first(), `${mode}: đã đóng`).toBeHidden({ timeout: 3000 });
      }
    });
  });
}
