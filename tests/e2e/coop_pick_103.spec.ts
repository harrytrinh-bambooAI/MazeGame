// TECH-103 N4 (AC-103M-1-2, 1-3, AC-103N-1-2; PD-1099, PD-1100): chọn nhiệm vụ đội theo vùng ở sảnh, hai máy.
// Nhiệm vụ Xe Mỏ chưa có dữ liệu (N5): bài tự thay `coopQuests.json` trong máy chủ vite của bài, sản phẩm không đổi.
// Chạy: PW_PORT=5376 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/coop_pick_103.spec.ts  (ảnh: SHOTS=<thư mục>)
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { BIG, SMALL, closeAll, create, fits, join, pick, player, shot, startRelay, stopRelay, type P } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

const data = JSON.parse(readFileSync('src/content/data/coopQuests.json', 'utf8')) as { quests: Record<string, unknown>[] };
const MINE = { ...data.quests[0], id: 'coop_mine', region: 'crystal_mine', title: 'Xe Mỏ Hộ Tống', peer: 'qmine', card: 'coop_mine_card', line: 'Bạn mở đường ray, bạn canh đường, rồi cùng đưa xe đi!' };
const withMine = (page: Page) =>
  page.route(/\/content\/data\/coopQuests\.json/, (route) => route.fulfill({ contentType: 'text/javascript', body: `export default ${JSON.stringify({ quests: [...data.quests, MINE] })};` }));
const openMine = (page: Page) => page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); })()`);

async function box(page: Page, ids: string[]) {
  await page.evaluate(() => document.fonts.ready);
  return Promise.all(ids.map(async (id) => Object.values((await page.getByTestId(id).boundingBox())!).map(Math.round)));
}
async function both(P: P, name: string) {
  for (const size of [SMALL, BIG]) {
    await P.page.setViewportSize(size);
    await fits(P.page, `${name} ${size.width}`);
    await shot(P.page, name);
  }
  await P.page.setViewportSize(SMALL);
}

test('hôm nay chỉ có Hai Đèn: không nút vùng, đội trưởng và khách thấy thẻ như cũ', async ({ browser }) => {
  test.setTimeout(500_000);
  const A = await player(browser, 'Bơ', { query: '&coop', setup: openMine });
  const B = await player(browser, 'Sữa', { query: '&coop' });
  await join(B.page, await create(A.page));
  await pick(A.page, 'coop');
  await expect(A.page.getByTestId('lobby-pick')).toContainText('Hai Đèn');
  await expect(A.page.getByTestId('lobby-place')).toHaveCount(0);
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 20_000 });
  await expect(B.page.getByTestId('lobby-follow')).toContainText('Hai Đèn');
  await both(A, 'n4_hom-nay_doi-truong');
  await both(B, 'n4_hom-nay_khach');
  expect([...A.errors, ...B.errors]).toEqual([]);
});

test('AC-103M-1-2: chọn vùng Mỏ → thẻ Xe Mỏ ở hai máy, không xô bố cục', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ', { query: '&coop', before: withMine, setup: openMine });
  const B = await player(browser, 'Sữa', { query: '&coop', before: withMine });
  await join(B.page, await create(A.page));
  await pick(A.page, 'coop');
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 20_000 });
  const before = await box(A.page, ['lobby-pick', 'lobby-place', 'lobby-start']);
  await A.page.getByTestId('lobby-place').tap();
  // AC-103N-1-2: chỉ vùng có nhiệm vụ đội và đội trưởng đã mở.
  await expect(A.page.locator('[data-testid^="lobby-region-"]')).toHaveCount(2);
  await expect(A.page.getByTestId('region-back')).toContainText('🔦');
  await A.page.getByTestId('lobby-region-crystal_mine').tap();
  await both(A, 'n4_chon-vung');
  await A.page.getByTestId('region-zoom').tap();
  await expect(A.page.getByTestId('mode-zoom')).toContainText('Xe Mỏ Hộ Tống');
  await expect(A.page.getByTestId('mode-zoom-text')).toContainText(MINE.line);
  await both(A, 'n4_phong-to');
  await A.page.getByTestId('mode-zoom-ok').tap();
  await A.page.getByTestId('region-ok').tap();
  await expect(A.page.getByTestId('lobby-pick')).toContainText('Xe Mỏ Hộ Tống');
  expect(await box(A.page, ['lobby-pick', 'lobby-place', 'lobby-start']), 'bố cục đội trưởng').toEqual(before);
  await expect(B.page.getByTestId('lobby-follow')).toContainText('Xe Mỏ Hộ Tống', { timeout: 10_000 });
  await expect(B.page.getByTestId('follow-region')).toBeVisible();
  await both(A, 'n4_xe-mo_doi-truong');
  await both(B, 'n4_xe-mo_khach');
  await B.page.getByTestId('lobby-follow').tap();
  await expect(B.page.getByTestId('mode-zoom')).toContainText('Xe Mỏ Hộ Tống');
  await both(B, 'n4_khach_phong-to');
  expect([...A.errors, ...B.errors]).toEqual([]);
});

test('AC-103M-1-3: đội trưởng chưa mở Mỏ thì không có nút vùng; bạn thiếu cờ nhiệm vụ thì 🔒🔄', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ', { query: '&coop', before: withMine });
  const B = await player(browser, 'Sữa', { query: '&coop', before: withMine });
  await join(B.page, await create(A.page));
  await pick(A.page, 'coop');
  await expect(A.page.getByTestId('lobby-place')).toHaveCount(0);
  await expect(A.page.getByTestId('lobby-pick')).toContainText('Hai Đèn');
  expect([...A.errors, ...B.errors]).toEqual([]);

  // Khách chạy bản không có Xe Mỏ (thiếu `qmine`).
  await closeAll({ browser });
  const C = await player(browser, 'Bơ', { query: '&coop', before: withMine, setup: openMine });
  const D = await player(browser, 'Sữa', { query: '&coop' });
  await join(D.page, await create(C.page));
  await pick(C.page, 'coop');
  await C.page.getByTestId('lobby-place').tap();
  await C.page.getByTestId('lobby-region-crystal_mine').tap();
  await C.page.getByTestId('region-ok').tap();
  await expect(C.page.getByTestId('lobby-pick')).toContainText('Xe Mỏ Hộ Tống');
  await expect(C.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'true');
  await expect(C.page.getByTestId('members')).toContainText('🔒🔄');
  await both(C, 'n4_ban-thieu-co');
  expect([...C.errors, ...D.errors]).toEqual([]);
});
