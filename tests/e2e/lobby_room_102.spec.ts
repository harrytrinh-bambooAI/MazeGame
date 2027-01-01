// US-102 / K-260101-84 M4..M8: sảnh chọn trò trong phòng, nhiều máy qua relay LAN cục bộ.
// Chạy: PW_PORT=5376 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/lobby_room_102.spec.ts  (ảnh: SHOTS=<thư mục>)
import { expect, test, type Page } from '@playwright/test';
import { BIG, closeAll, backToRoom, create, fakeMode, fits, heard, join, pick, player, relay, shot, spy, startRelay, stopRelay, win } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

const MQ = ['MQ01-01', 'MQ01-02', 'MQ01-03', 'MQ01-04', 'MQ02-01', 'MQ02-02', 'MQ02-03'];
/** Bé mở hết vùng, đang đứng ở màn trùm MQ02-04. */
const allOpen = (page: Page) =>
  page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12'); ${MQ.map((id) => `await app.runCheat('xong ${id}');`).join(' ')} })()`);

/** Hộp (x, y, rộng, cao) làm tròn của các phần tử: chọn trò không được làm chúng xê dịch. */
async function boxes(page: Page, ids: string[]) {
  await page.evaluate(() => document.fonts.ready);
  const out: Record<string, number[]> = {};
  for (const id of ids) {
    const b = (await page.getByTestId(id).boundingBox())!;
    out[id] = [b.x, b.y, b.width, b.height].map(Math.round);
  }
  return out;
}

test('M4 · bố cục không xô lệch khi đổi trò; ⭐ chỉ ở màn trùm (4-9); đổi trò giữ mã phòng, khách thấy (4-1)', async ({ browser }) => {
  test.setTimeout(700_000);
  const A = await player(browser, 'Bơ', { query: '&coop', setup: allOpen });
  const B = await player(browser, 'Sữa', { size: BIG, query: '&coop', setup: allOpen });
  const code = await create(A.page);
  await join(B.page, code);
  const follow = B.page.getByTestId('lobby-follow');
  await expect(follow).toHaveAttribute('data-pick', 'free', { timeout: 20_000 });
  await expect(A.page.getByTestId('lobby-start')).toBeEnabled();
  const host0 = await boxes(A.page, ['lobby-pick', 'lobby-start']);
  const guest0 = await boxes(B.page, ['lobby-follow', 'follow-lock']);
  await expect(A.page.getByTestId('lobby-diffs')).toHaveCount(0);
  for (const id of ['story', 'coop', 'free']) {
    await pick(A.page, id);
    await expect(follow).toHaveAttribute('data-pick', id, { timeout: 2_000 });
    expect(await boxes(A.page, ['lobby-pick', 'lobby-start']), `đội trưởng ${id}`).toEqual(host0);
    expect(await boxes(B.page, ['lobby-follow', 'follow-lock']), `khách ${id}`).toEqual(guest0);
    // 4-9: đội trưởng đứng ở màn trùm → 📜 có ba mức ⭐ (khách xem), trò khác không.
    await expect(A.page.getByTestId('lobby-diffs')).toHaveCount(id === 'story' ? 1 : 0);
    await expect(B.page.getByTestId('lobby-diffs')).toHaveCount(id === 'story' ? 1 : 0);
    if (id === 'story') {
      await A.page.getByTestId('lobby-diff-hard').tap();
      await expect(B.page.getByTestId('lobby-diffs')).toHaveAttribute('data-value', 'hard');
      await shot(A.page, 'm4_doi-truong_truyen-trum');
      await shot(B.page, 'm4_khach_truyen-trum');
    } else await shot(A.page, `m4_doi-truong_${id}`);
    await fits(A.page, `đội trưởng ${id}`);
    await fits(B.page, `khách ${id}`);
    await expect(A.page.getByTestId('lobby-code')).toContainText(code.split('').join(''));
  }
  expect([...A.errors, ...B.errors]).toEqual([]);
});

test('M4 · 4-2: đang đếm 3-2-1 thì nút trò và nút vùng khoá 🔒, bảng chọn đang mở thì đóng', async ({ browser }) => {
  test.setTimeout(500_000);
  const A = await player(browser, 'Bơ', { count: true });
  const B = await player(browser, 'Sữa', { count: true });
  await join(B.page, await create(A.page));
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 20_000 });
  // Giữ đếm đứng yên đủ lâu để đo: chặn hẹn giờ vào ván của máy chủ phòng.
  await A.page.evaluate(() => {
    const st = window.setTimeout;
    window.setTimeout = ((fn: TimerHandler, ms?: number, ...a: unknown[]) => st(fn, (ms ?? 0) > 2000 && (ms ?? 0) <= 3100 ? 60_000 : ms, ...a)) as typeof setTimeout;
  });
  await A.page.getByTestId('lobby-start').tap();
  await expect(A.page.getByTestId('lobby-count')).toBeVisible();
  await expect(A.page.getByTestId('lobby-pick')).toBeDisabled();
  await expect(A.page.getByTestId('lobby-pick')).toContainText('🔒');
  await expect(A.page.getByTestId('lobby-place')).toBeDisabled();
});

test('M4 · 4-8: 🔦 đang chọn mà bạn thiếu cờ vào phòng thì thẻ ẩn, phòng về trò chọn trước đó', async ({ browser }) => {
  test.setTimeout(500_000);
  const A = await player(browser, 'Bơ', { query: '&coop' });
  const B = await player(browser, 'Sữa');
  const code = await create(A.page);
  await pick(A.page, 'story');
  await pick(A.page, 'coop');
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'coop');
  await join(B.page, code);
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'story', { timeout: 20_000 });
  await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', 'story');
  await A.page.getByTestId('lobby-pick').tap();
  await expect(A.page.getByTestId('mode-card-coop')).toHaveCount(0);
  await expect(A.page.getByTestId('mode-card-story')).toHaveAttribute('aria-checked', 'true');
  expect([...A.errors, ...B.errors]).toEqual([]);
});

test('M4 · 5-1: đội trưởng rời → chủ mới thấy đúng trò, vùng, mức ⭐ và đổi được', async ({ browser }) => {
  test.setTimeout(700_000);
  const A = await player(browser, 'Bơ', { setup: allOpen });
  const B = await player(browser, 'Sữa', { size: BIG });
  const C = await player(browser, 'Kem');
  const code = await create(A.page);
  await join(B.page, code);
  await join(C.page, code);
  await A.page.getByTestId('lobby-place').tap();
  await A.page.getByTestId('lobby-region-crystal_mine').tap();
  await A.page.getByTestId('region-ok').tap();
  await expect(C.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'crystal_mine', { timeout: 10_000 });
  await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'crystal_mine');
  await A.page.getByTestId('lobby-leave').tap();
  await expect(B.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'free', { timeout: 30_000 });
  await expect(B.page.getByTestId('lobby-place')).toHaveAttribute('data-region', 'crystal_mine');
  await expect(C.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'crystal_mine');
  await pick(B.page, 'story');
  await expect(C.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', 'story');
  expect([...B.errors, ...C.errors]).toEqual([]);
});

test('M4 · 5-4: đội trưởng tải lại rồi «↩ Về đội» vẫn làm chủ, trò và mức ⭐ như trước', async ({ browser }) => {
  test.setTimeout(700_000);
  const A = await player(browser, 'Bơ', { setup: allOpen });
  const B = await player(browser, 'Sữa', { setup: allOpen });
  await join(B.page, await create(A.page));
  await pick(A.page, 'story');
  await A.page.getByTestId('lobby-diff-very_hard').tap();
  await expect(B.page.getByTestId('lobby-diffs')).toHaveAttribute('data-value', 'very_hard', { timeout: 10_000 });
  await A.page.reload();
  await A.page.getByTestId('net-pick-lan').click({ timeout: 90_000 });
  await A.page.getByTestId('lobby-rejoin').click();
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'story', { timeout: 30_000 });
  await expect(A.page.getByTestId('lobby-diffs')).toHaveAttribute('data-value', 'very_hard');
  await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', 'story');
  expect(B.errors).toEqual([]);
});

test('M5 · 2-6 · 2-7 · 2-8: chọn vùng không xê dịch, màn phòng không in câu dài; câu và hình «điểm riêng» ở màn phóng to; khách thấy vùng mới', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ', { setup: allOpen });
  const B = await player(browser, 'Sữa', { size: BIG });
  await join(B.page, await create(A.page));
  await A.page.getByTestId('lobby-place').tap();
  const ids = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
  await expect(A.page.locator('[data-testid^="lobby-region-"]')).toHaveCount(ids.length);
  const still = ['lobby-region-forest', 'lobby-region-sun_moon_castle', 'mode-say', 'region-zoom', 'region-ok', 'region-back'];
  const before = await boxes(A.page, still);
  for (const id of ids) {
    await A.page.getByTestId(`lobby-region-${id}`).tap();
    await expect(A.page.getByTestId(`lobby-region-${id}`)).toHaveAttribute('aria-checked', 'true');
    expect(await boxes(A.page, still), id).toEqual(before);
    // Không câu nào dài quá 3 từ được in (nút ✔ «Chơi ở đây» là chữ nút có sẵn của mẫu).
    const long = await A.page.getByTestId('lobby-panel').evaluate((el) => (el as HTMLElement).innerText.split('\n').filter((l) => l.trim().split(/\s+/).length > 3 && !l.includes('Chơi ở đây')));
    expect(long, id).toEqual([]);
  }
  await fits(A.page, 'chọn vùng, đủ năm');
  await shot(A.page, 'm5_chon-vung');
  await A.page.getByTestId('region-zoom').tap();
  await expect(A.page.getByTestId('mode-zoom-text')).toContainText('Lâu Đài Nhật Nguyệt');
  await expect(A.page.getByTestId('mode-zoom-region').locator('img')).toBeVisible();
  await shot(A.page, 'm5_phong-to-vung');
  await A.page.getByTestId('mode-zoom-ok').tap();
  await A.page.getByTestId('region-ok').tap();
  await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'sun_moon_castle', { timeout: 10_000 });
  await expect(B.page.getByTestId('follow-region').locator('img')).toHaveAttribute('src', 'ui/regions/sun_moon_castle.webp');
  expect([...A.errors, ...B.errors]).toEqual([]);
});


test('M6 · 4-3 · 5-3: khách vào lúc đang có ván thấy ⏳ + thẻ trò; khách tải lại rồi về đội vẫn thấy thẻ', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ');
  const B = await player(browser, 'Sữa');
  const C = await player(browser, 'Kem', { size: BIG });
  const code = await create(A.page);
  await join(B.page, code);
  await pick(A.page, 'story');
  await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', 'story', { timeout: 20_000 });
  await B.page.reload();
  await B.page.getByTestId('net-pick-lan').click({ timeout: 90_000 });
  await B.page.getByTestId('lobby-rejoin').click();
  await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', 'story', { timeout: 30_000 });
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 20_000 });
  await A.page.getByTestId('lobby-start').tap();
  await A.page.waitForFunction(() => !!window.__mca?.party(), undefined, { timeout: 90_000 });
  await C.page.getByTestId(`room-card-${code}`).click();
  await expect(C.page.getByTestId('lobby-waiting')).toBeVisible({ timeout: 30_000 });
  const card = C.page.getByTestId('lobby-follow');
  await expect(card).toHaveAttribute('data-pick', 'story', { timeout: 10_000 });
  await expect(card).toContainText('Cốt truyện');
  await fits(C.page, 'khách chờ ván');
  await shot(C.page, 'm6_khach-cho-van');
  await card.tap();
  await expect(C.page.getByTestId('mode-zoom')).toBeVisible();
  await C.page.getByTestId('mode-zoom-ok').tap();
  expect([...A.errors, ...C.errors]).toEqual([]);
});
