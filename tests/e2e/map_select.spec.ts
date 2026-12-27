import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// IN-27 · Chọn hành trình (Docs/design/MAP-SELECT-REDESIGN.md v1.00): FE-1..FE-9 ở 667×375 và 932×430.
const OUT = process.env['MAP_SELECT_OUT'] ?? 'test-results-mapselect';
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];

/** Nhân vật mới + cờ / cheat tuỳ ca, rồi mở Hành trình ở vùng `region`. */
async function openWith(page: Page, o: { exp?: number; flags?: string[]; regions?: boolean; region?: string; mains?: Record<string, number>; keepMaze?: boolean }) {
  await newGameByKeyboard(page, 'Ms');
  await page.evaluate(async (o) => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    const story = Object.entries(o.mains ?? {}).flatMap(([r, n]) => app.content.story.quests.filter((q) => q.region === r && q.kind === 'main').slice(0, n).map((q) => `story:${q.id}`));
    if (o.exp || o.flags?.length || story.length) await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: o.exp ?? 0, flags: [...(o.flags ?? []), ...story] });
    if (!o.keepMaze) await app.endMaze(); // ván mở đầu (Lối Vào) tự lưu dở → bỏ để thẻ chính không thành "Tiếp tục"
    if (o.regions) await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
    if (o.keepMaze) for (let i = 0; i < 100 && !app.activeMaze(charId); i++) await new Promise((r) => setTimeout(r, 100)); // chờ lượt dở được lưu
    app.openJourneys(o.region ?? 'forest');
  }, o);
  await expect(page.getByTestId('journey-next')).toBeVisible();
}

/** Không cuộn dọc/ngang; mọi nút ≥ 44 px, nằm trong màn; chữ trong thẻ không bị cắt. */
async function audit(page: Page, w: number, h: number) {
  const r = await page.evaluate(() => {
    const ov = [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')];
    const scroll = ov.filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).length;
    const small = [...document.querySelectorAll<HTMLElement>('.jn button')]
      .map((b) => ({ id: b.dataset.testid ?? b.textContent?.trim(), r: b.getBoundingClientRect() }))
      .filter((x) => x.r.width > 0 && (x.r.width < 44 || x.r.height < 44 || x.r.bottom > innerHeight + 1 || x.r.right > innerWidth + 1 || x.r.left < -1))
      .map((x) => `${x.id} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`);
    const clipped = [...document.querySelectorAll<HTMLElement>('.jn b, .jn strong, .jn-chips small, .jn-nlv, .jn-nprog, .jn-mhead')]
      .filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis')
      .map((e) => e.className + ':' + e.textContent);
    return { scroll, small, clipped };
  });
  expect(r.scroll, `${w}x${h} không cuộn`).toBe(0);
  expect(r.small, `${w}x${h} nút ≥ 44`).toEqual([]);
  expect(r.clipped, `${w}x${h} chữ không tràn`).toEqual([]);
}

for (const { w, h } of SIZES) {
  test.describe(`IN-27 ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('A · bé mới cấp 1: Rừng 0/8, 4 vùng khoá, thẻ chính = nhiệm vụ đầu, Làm quen, boss khoá', async ({ page }) => {
      await openWith(page, {});
      await expect(page.getByTestId('journeys-tab-go')).toHaveCount(0); // FE-1: bỏ tab
      await expect(page.getByTestId('journey-diff-normal')).toHaveCount(0); // FE-1: bỏ hàng sọ khỏi màn chính
      await expect(page.getByTestId('journey-region-forest')).toHaveAttribute('data-state', 'cur');
      for (const r of ['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']) await expect(page.getByTestId(`journey-region-${r}`)).toHaveAttribute('data-state', 'locked');
      await expect(page.getByTestId('journey-region-forest')).toContainText('Cấp 1–10');
      await expect(page.getByTestId('journey-region-forest')).toContainText('0/8');
      await expect(page.getByTestId('journey-next')).toHaveAttribute('data-kind', 'story'); // HOTFIX 0.7.7: thẻ lớn = ⏯ Chơi tiếp cốt truyện chính
      await expect(page.getByTestId('journey-next')).toContainText('Màn 1/8');
      await expect(page.getByTestId('journey-next')).not.toContainText('🌀');
      await expect(page.getByTestId('journey-tutorial')).toBeVisible(); // DQ-1: còn hiện khi chưa xong MQ01-01
      await expect(page.getByTestId('journey-boss')).toBeDisabled();
      await expect(page.getByTestId('journey-boss')).toContainText('còn 7');
      await expect(page.getByTestId('journey-side')).toContainText('0/6');
      expect(await page.locator('.jn').innerHTML()).not.toContain('⭐'); // FE-7
      // bấm vùng khoá → toast, không đổi vùng
      await page.getByTestId('journey-region-mist_swamp').click();
      await expect(page.getByTestId('journey-region-forest')).toHaveAttribute('data-state', 'cur');
      await expect(page.locator('.toasts')).toContainText('Hạ 👑');
      await audit(page, w, h);
      await page.addStyleTag({ content: '.toasts{display:none!important}' });
      await page.screenshot({ path: `${OUT}/A-new-${w}x${h}.png` });
    });

    test('B · cấp 14, hạ Gấu Rêu, Mỏ 2/8: Rừng xong, Mỏ đang chọn, vừa sức; thẻ phụ + độ khó ở màn con', async ({ page }) => {
      await openWith(page, { exp: 400_000, flags: ['boss:moss_bear'], regions: true, region: 'crystal_mine', mains: { crystal_mine: 2 } });
      const lv = await page.evaluate(() => window.__mca!.app.character!.level);
      expect(lv).toBeGreaterThanOrEqual(11);
      await expect(page.getByTestId('journey-region-forest')).toHaveAttribute('data-state', 'done');
      await expect(page.getByTestId('journey-region-forest')).toContainText('8/8');
      await expect(page.getByTestId('journey-region-crystal_mine')).toHaveAttribute('data-state', 'cur');
      await expect(page.getByTestId('journey-region-crystal_mine')).toContainText('2/8');
      await expect(page.getByTestId('journey-next')).toHaveAttribute('data-kind', 'story');
      await expect(page.getByTestId('journey-level-hint')).toContainText('vừa sức');
      await expect(page.getByTestId('journey-tutorial')).toHaveCount(0); // DQ-1: ẩn sau MQ01-01
      await expect(page.getByTestId('journey-boss')).toContainText('còn 5');
      await audit(page, w, h);
      await page.screenshot({ path: `${OUT}/B-mine-${w}x${h}.png` });
      // Mê cung tự do → màn con độ khó (💀 ×1 / ×1,25 / ×1,5)
      await page.getByTestId('journey-maze').click();
      for (const id of ['normal', 'hard', 'very_hard']) await expect(page.getByTestId(`journey-diff-${id}`)).toBeEnabled();
      await audit(page, w, h);
      await page.screenshot({ path: `${OUT}/B-diff-${w}x${h}.png` });
      await page.getByTestId('journey-sub-back').click();
      // Nhiệm vụ phụ → màn con
      await page.getByTestId('journey-side').click();
      await expect(page.locator('[data-testid^="story-start-"]')).toHaveCount(6);
      await audit(page, w, h);
      await page.screenshot({ path: `${OUT}/B-side-${w}x${h}.png` });
      await page.getByTestId('journey-sub-back').click();
      await expect(page.getByTestId('journey-next')).toBeVisible();
    });

    test('C · thiếu cấp cho nhiệm vụ chính kế: Cần cấp n, bấm → nhắc + 🌀 nháy; boss khoá', async ({ page }) => {
      await openWith(page, { flags: ['boss:moss_bear'], regions: true, region: 'crystal_mine' });
      await expect(page.getByTestId('journey-next')).toHaveAttribute('data-kind', 'need_level');
      await expect(page.getByTestId('journey-level-hint')).toContainText('hơi khó');
      await page.getByTestId('journey-region-crystal_mine').click(); // cốt truyện vào từ timeline: thiếu cấp → nhắc
      await expect(page.getByTestId('journey-maze')).toHaveClass(/nudge/);
      await audit(page, w, h);
      await page.addStyleTag({ content: '.toasts{display:none!important}' });
      await page.screenshot({ path: `${OUT}/C-needlevel-${w}x${h}.png` });
    });

    test('D · đủ 7/8: thẻ chính = nhiệm vụ boss, thẻ Boss mở → độ khó → vào trận; Rất khó khoá', async ({ page }) => {
      await openWith(page, { exp: 400_000, flags: ['boss:moss_bear'], regions: true, region: 'sun_moon_castle', mains: { sun_moon_castle: 7 } });
      await expect(page.getByTestId('journey-boss')).toBeEnabled();
      await expect(page.getByTestId('journey-boss')).toContainText('Thanh tẩy');
      await page.getByTestId('journey-boss').click();
      await expect(page.getByTestId('journey-boss-vh-locked')).toBeVisible();
      await expect(page.getByTestId('journey-diff-very_hard')).toBeDisabled();
      await audit(page, w, h);
      await page.screenshot({ path: `${OUT}/D-boss-diff-${w}x${h}.png` });
      await page.getByTestId('journey-diff-hard').click();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.startsWith('boss:'));
      expect(await page.evaluate(() => window.__mca!.app.store.get().questDifficulty)).toBe('hard');
    });

    test('E · xong vùng (hạ boss): thẻ chính "Đã xong vùng", bấm đi tiếp sang vùng sau nếu đã mở', async ({ page }) => {
      await openWith(page, { flags: ['boss:moss_bear'], regions: true, region: 'forest' });
      await expect(page.getByTestId('journey-next')).toHaveAttribute('data-kind', 'done');
      await expect(page.getByTestId('journey-mode')).toContainText('Xong cốt truyện');
      await expect(page.getByTestId('journey-boss')).toContainText('Săn đồ');
      await audit(page, w, h);
      await page.getByTestId('journey-region-crystal_mine').click(); // vùng sau đã mở → chọn vùng đó
      await expect(page.getByTestId('journey-region-crystal_mine')).toHaveAttribute('data-state', 'cur');
    });

    test('F · Mê cung tự do vào được từ màn con độ khó', async ({ page }) => {
      await openWith(page, {});
      await page.getByTestId('journey-maze').click();
      await page.getByTestId('journey-diff-normal').click();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.startsWith('gen:forest'));
    });

    test('G · có mê cung tự do dở: thẻ chính vẫn là ⏯ Chơi tiếp cốt truyện; vào lại lượt dở chỉ qua bảng 🌀 Mê cung tự do', async ({ page }) => {
      await openWith(page, { keepMaze: true });
      await expect(page.getByTestId('journey-next')).toHaveAttribute('data-kind', 'story');
      await expect(page.getByTestId('journey-next')).toContainText('CHƠI TIẾP CỐT TRUYỆN');
      await expect(page.getByTestId('journey-next-story')).toHaveCount(0);
      await audit(page, w, h);
      await page.screenshot({ path: `${OUT}/G-resume-${w}x${h}.png` });
      await page.getByTestId('journey-maze').click();
      await page.getByTestId('journey-free-resume').click();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'forest_01');
    });
  });
}
