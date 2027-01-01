import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251231-939: lỗi giao diện có từ 0.9.6 — (b) bảng còn mở thì ván phải dừng; (d) bàn phím / tay cầm tới đủ nút màn Chiến thắng.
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
const time = (page: Page) => page.evaluate('window.__mca.maze().world.time') as Promise<number>;
/** Ván đứng yên: đồng hồ mô phỏng không nhích trong 1,2 s. */
async function frozen(page: Page, what: string) {
  await page.waitForTimeout(300);
  const t0 = await time(page);
  await page.waitForTimeout(1200);
  expect(await time(page), `${what}: ván vẫn chạy sau bảng`).toBe(t0);
}
async function running(page: Page, what: string) {
  const t0 = await time(page);
  await expect.poll(() => time(page), { message: `${what}: ván không chạy lại` }).toBeGreaterThan(t0);
}
const openPanel = (page: Page) => page.evaluate("window.__mca.hud().openCharPanel(true)");
const blur = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

test('K939-b · bảng Đổi chiêu: Esc / ○ / chạm ra ngoài đóng bảng; bảng còn mở thì ván dừng', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 430 });
  await installPad(page);
  await newGameByKeyboard(page);
  const panel = page.getByTestId('char-panel');
  await running(page, 'đầu ván');

  await openPanel(page);
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel, 'Esc đóng bảng').toHaveCount(0);
  await running(page, 'sau Esc');

  // Focus rơi ra ngoài bảng: Tab không mở balo, Esc đóng bảng chứ không mở màn Dừng dưới bảng.
  await openPanel(page);
  await blur(page);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(300);
  await expect(panel).toBeVisible();
  expect(await run(page, 'return app.store.get().screen;')).toBe('playing');
  await frozen(page, 'Tab ngoài bảng');
  await blur(page);
  await page.keyboard.press('Escape');
  await expect(panel, 'Esc khi focus ngoài bảng').toHaveCount(0);
  await page.waitForTimeout(400);
  expect(await run(page, 'return app.store.get().screen;')).toBe('playing');
  await running(page, 'sau Esc ngoài bảng');
  await openPanel(page);

  // Đổi thẻ trình duyệt trên điện thoại (pause) rồi "Tiếp tục" (resume) khi bảng còn mở.
  await run(page, 'app.pause(); app.resume();');
  await expect(panel).toBeVisible();
  await frozen(page, 'pause + resume');

  await padTap(page, 'circle');
  await expect(panel, '○ đóng bảng').toHaveCount(0);
  await running(page, 'sau ○');

  // Bấm vào chỗ trống trong bảng rồi Esc.
  await openPanel(page);
  await page.getByTestId('char-panel-stats').click({ position: { x: 4, y: 4 } });
  await page.keyboard.press('Escape');
  await expect(panel, 'Esc sau khi bấm chỗ trống').toHaveCount(0);
  await running(page, 'sau Esc chỗ trống');
  expect(await run(page, 'return app.store.get().screen;')).toBe('playing');

  // Bảng Nhiệm vụ (cùng loại mở trong ván): còn mở thì dừng, Esc đóng.
  await page.evaluate('window.__mca.hud().openQuestBoard()');
  await expect(page.getByTestId('quest-board')).toBeVisible();
  await frozen(page, 'bảng Nhiệm vụ');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('quest-board')).toHaveCount(0);
  await running(page, 'sau bảng Nhiệm vụ');

  await openPanel(page);
  await page.mouse.click(5, 420);
  await expect(panel, 'chạm ra ngoài đóng bảng').toHaveCount(0);
  await running(page, 'sau chạm ngoài');
});

test('K939-b · thẻ hướng dẫn và hộp thoại có lựa chọn: còn mở thì ván dừng', async ({ page }) => {
  await newGameByKeyboard(page);
  await run(page, "app.tutorial = app.tutorial; app.openDialogue({ title: 'Thử', lines: [{ who: 'Lan', text: 'Câu một.' }], choices: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }] });");
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  await blur(page);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  await frozen(page, 'hộp thoại Esc 2 lần');
  await run(page, 'app.pause(); app.resume();');
  await frozen(page, 'hộp thoại pause + resume');
  await run(page, 'app.closeDialogue();');
  await running(page, 'sau hộp thoại');

  await run(page, "app.store.set({ settings: { ...app.store.get().settings, tutorialSeen: [] } }); app.tutorial('move');");
  await expect(page.getByTestId('tutorial-card')).toBeVisible();
  await run(page, 'app.pause(); app.resume();');
  await frozen(page, 'thẻ hướng dẫn pause + resume');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('tutorial-card')).toHaveCount(0);
  await running(page, 'sau thẻ');
});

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
