// #66 Đố Vui (US-103Q): thẻ chế độ, vào phòng, giải trọn, thắng không thưởng, hai khổ điện thoại.
// Chạy: PW_PORT=5391 npx playwright test --project=chromium --workers=1 tests/e2e/quiz_103.spec.ts  (ảnh: SHOTS=<thư mục>)
import { expect, test, type Page } from '@playwright/test';
import { BIG, closeAll, create, pick, player, shot, SMALL, startRelay, stopRelay } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

/** Đặt bé lên ô rồi bấm E (bàn phím). */
const use = async (page: Page, tx: number, ty: number) => {
  await page.evaluate(([x, y]) => window.__mca!.teleport(x!, y!), [tx, ty]);
  await page.waitForTimeout(150);
  await page.keyboard.press('e');
  await page.waitForTimeout(250);
};
const noScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight);

for (const size of [SMALL, BIG]) {
  test(`một bé ${size.width}×${size.height}: thẻ 🧩, giải trọn, bảng thắng, không cuộn dọc, nút ≥ 44 px`, async ({ browser }) => {
    test.setTimeout(400_000);
    const A = await player(browser, 'Bơ', { size, query: '&quiz' });
    await create(A.page);
    await A.page.getByTestId('lobby-pick').tap();
    await shot(A.page, `quiz-the-${size.width}`); // 📜 🌀 🧩 (cờ khác tắt)
    await A.page.getByTestId('mode-cancel').tap();
    await pick(A.page, 'quiz');
    await A.page.getByTestId('lobby-start').tap();
    await expect(A.page.getByTestId('lobby')).toHaveCount(0, { timeout: 30_000 });
    await A.page.waitForTimeout(1500);
    await shot(A.page, `quiz-phong-${size.width}`);
    expect(await noScroll(A.page)).toBe(true);
    for (const [x, y] of [[3, 3], [3, 3], [13, 3], [13, 3], [13, 3], [8, 6], [4, 6], [12, 6]]) await use(A.page, x!, y!);
    await shot(A.page, `quiz-xong-${size.width}`);
    await use(A.page, 8, 1);
    const board = A.page.getByTestId('quiz-result');
    await expect(board).toBeVisible({ timeout: 30_000 });
    for (const id of ['quiz-again', 'quiz-home']) expect((await A.page.getByTestId(id).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shot(A.page, `quiz-thang-${size.width}`);
    expect(await noScroll(A.page)).toBe(true);
    await A.page.getByTestId('quiz-again').tap();
    await expect(board).toHaveCount(0, { timeout: 30_000 });
    expect(A.errors).toEqual([]);
  });
}
