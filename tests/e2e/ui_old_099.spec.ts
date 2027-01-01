import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251231-939: lỗi giao diện có từ 0.9.6 — (d) bàn phím / tay cầm tới đủ nút màn Chiến thắng.
test.setTimeout(600_000);

const IDX = { circle: 1, up: 12, down: 13 } as const;
async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}
/** Nhấn - nhả trong 2 khung hình ngay trong trang: máy tải cao cũng không thành "giữ lâu" (tự lặp sau 0,4 s). */
async function padTap(page: Page, b: keyof typeof IDX) {
  await page.evaluate(async (i) => {
    const w = window as unknown as { __pad: { connected: boolean; buttons: { pressed: boolean }[] } };
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    w.__pad.connected = true;
    await frames();
    w.__pad.buttons[i]!.pressed = true;
    await frames();
    w.__pad.buttons[i]!.pressed = false;
    await frames();
  }, IDX[b]);
}

const run = (page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`);
test('K939-d · Chiến thắng: vẽ lại không kéo ô chọn về nút đầu; Tab và D-pad tới đủ 5 nút', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 430 });
  await installPad(page);
  await newGameByKeyboard(page);
  await run(page, "app.store.set({ screen: 'victory', summary: { levelName: 'Rừng 1', timeMs: 184000, exp: 1250, gold: 340, defeated: 17, chests: 3, rescues: 1 } });");
  await expect(page.getByTestId('victory')).toBeVisible();
  const who = () => page.evaluate(() => (document.activeElement as HTMLElement).dataset['testid'] ?? '');
  const all = ['dlg-close', 'new-maze', 'replay', 'victory-switch', 'victory-village'];
  for (const [name, press] of [['Tab', () => page.keyboard.press('Tab')], ['D-pad', () => padTap(page, 'down')]] as const) {
    const seen = new Set<string>();
    const order = [await who()];
    // Máy tải cao một khung hình có thể > 0,4 s (tay cầm tự lặp = 2 bước): bấm tới khi đủ, trần 3 vòng.
    for (let i = 0; i < all.length * 3 && seen.size < all.length; i++) {
      await press();
      const now = await who();
      seen.add(now);
      order.push(now);
      // Màn tự vẽ lại (đom đóm, đội, đồng bộ): ô đang chọn phải giữ nguyên.
      await run(page, 'app.bump(); app.store.set({ summary: { ...app.store.get().summary } });');
      await page.waitForTimeout(150);
      expect(await who(), `${name}: vẽ lại làm mất ô ${now}`).toBe(now);
    }
    console.log(name, order.join(" > "));
    expect([...seen].sort(), name).toEqual(all);
  }
  await page.screenshot({ path: '../wi939-tmp/d-victory.png' });
});
