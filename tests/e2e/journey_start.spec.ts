import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// HOTFIX 0.7.6 · timeline (mốc vùng) = lối vào cốt truyện; thẻ lớn = ⏯ Chơi tiếp CỐT TRUYỆN chính (HOTFIX 0.7.7: mê cung tự do chỉ hiện sau khi bấm 🌀 Mê cung tự do).
const OUT = process.env['JOURNEY_START_OUT'] ?? 'Docs/qa/journey-start';
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 1920, h: 1080 },
];

async function openJourneys(page: Page, keepMaze: boolean) {
  await newGameByKeyboard(page, 'Js');
  await page.evaluate(async (keep) => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    if (!keep) await app.endMaze();
    else for (let i = 0; i < 100 && !app.activeMaze(charId); i++) await new Promise((r) => setTimeout(r, 100));
    app.openJourneys('forest');
  }, keepMaze);
  await expect(page.getByTestId('journey-next')).toBeVisible();
}

async function layout(page: Page, w: number, h: number) {
  const r = await page.evaluate(() => {
    const ov = [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')];
    const scroll = ov.filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).length;
    const main = document.querySelector<HTMLElement>('.jn-main')!.getBoundingClientRect();
    const mode = document.querySelector<HTMLElement>('.jn-mode')!;
    const m = mode.getBoundingClientRect();
    const go = document.querySelector<HTMLElement>('.jn-go')!.getBoundingClientRect();
    const t = document.querySelector<HTMLElement>('.jn-mfoot strong')!.getBoundingClientRect();
    const head = document.querySelector<HTMLElement>('.jn-mhead')!.getBoundingClientRect();
    const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    return {
      scroll,
      inside: m.left >= main.left && m.right <= main.right && m.top >= main.top && m.bottom <= main.bottom && go.top >= main.top,
      clipped: mode.scrollWidth > mode.clientWidth + 1,
      overlap: hit(m, t) || hit(m, head),
    };
  });
  expect(r.scroll, `${w}x${h} không cuộn`).toBe(0);
  expect(r.inside, `${w}x${h} nhãn nằm trong thẻ`).toBe(true);
  expect(r.clipped, `${w}x${h} nhãn không tràn`).toBe(false);
  expect(r.overlap, `${w}x${h} nhãn không chồng chữ`).toBe(false);
}

for (const { w, h } of SIZES) {
  test.describe(`journey-start ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('thẻ lớn = ⏯ Chơi tiếp cốt truyện chính (không 🌀); chưa bấm nút tự do thì không thấy lựa chọn tự do', async ({ page }) => {
      await openJourneys(page, false);
      const big = page.getByTestId('journey-next');
      await expect(big).toHaveAttribute('data-kind', 'story');
      await expect(page.getByTestId('journey-mode')).toHaveText('⏯ Chơi tiếp');
      await expect(big).toContainText('Màn 1/8');
      await expect(big).not.toContainText('🌀');
      await expect(big).not.toContainText('Đi mê cung');
      await expect(page.getByTestId('journey-region-forest')).toContainText('▶ 📜 0/8');
      await expect(page.getByTestId('journey-diff-normal')).toHaveCount(0);
      await expect(page.getByTestId('journey-free-resume')).toHaveCount(0);
      await page.screenshot({ path: `${OUT}/story-${w}x${h}.png` });
      await layout(page, w, h);
      const box = await page.getByTestId('journey-region-forest').boundingBox();
      expect(box!.height, `${w}x${h} mốc timeline ≥44px`).toBeGreaterThanOrEqual(44);
      await big.click();
      await expect(page.getByTestId('story-dialog')).toBeVisible(); // đúng nhiệm vụ cốt truyện đầu (MQ01-01)
      while (await page.getByTestId('story-dialog').isVisible()) await page.getByTestId('story-next').click();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.endsWith('|s=MQ01-01'));
    });

    test('bấm 🌀 Mê cung tự do mới thấy lựa chọn tự do (≥44px, không cuộn), vào được mê cung mới', async ({ page }) => {
      await openJourneys(page, false);
      await page.getByTestId('journey-maze').click();
      await expect(page.getByTestId('journey-diff-panel')).toBeVisible();
      await expect(page.getByTestId('journey-free-resume')).toHaveCount(0); // không có lượt dở
      const box = await page.getByTestId('journey-diff-normal').boundingBox();
      expect(box!.height, `${w}x${h} độ khó ≥44px`).toBeGreaterThanOrEqual(44);
      await page.getByTestId('journey-diff-normal').click();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.startsWith('gen:forest'));
      expect(await page.evaluate(() => window.__mca!.maze()!.world.level.id)).not.toContain('|s=');
    });

    test('có lượt mê cung TỰ DO dở: vẫn thấy ⏯ Chơi tiếp cốt truyện ở chỗ ưu tiên (vào ván |s=); lượt tự do chỉ ở bảng tự do', async ({ page }) => {
      await openJourneys(page, true);
      const big = page.getByTestId('journey-next');
      const before = await page.evaluate(() => window.__mca!.app.activeMaze(window.__mca!.app.store.get().charId!)?.levelId);
      expect(before).not.toContain('|s=');
      await expect(big).toHaveAttribute('data-kind', 'story');
      await expect(page.getByTestId('journey-mode')).toHaveText('⏯ Chơi tiếp');
      await expect(big).not.toContainText('CHỈ');
      await expect(page.getByTestId('journey-free-resume')).toHaveCount(0);
      await page.screenshot({ path: `${OUT}/resume-${w}x${h}.png` });
      await layout(page, w, h);
      // bảng tự do: có "Vào lại lượt dở", không ghi Chơi tiếp
      await page.getByTestId('journey-maze').click();
      const re = page.getByTestId('journey-free-resume');
      await expect(re).toBeVisible();
      await expect(re).not.toContainText('Chơi tiếp');
      expect((await re.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const scroll = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.overlay')].filter((e) => e.scrollHeight > e.clientHeight + 1).length);
      expect(scroll, `${w}x${h} bảng tự do không cuộn`).toBe(0);
      await page.screenshot({ path: `${OUT}/free-${w}x${h}.png` });
      await re.click();
      await expect(page.getByTestId('journeys')).toHaveCount(0);
      expect(await page.evaluate(() => window.__mca!.app.activeMaze(window.__mca!.app.store.get().charId!)?.levelId)).toBe(before);
    });

    test('có lượt tự do dở → bấm ⏯ Chơi tiếp thẻ lớn vào ván cốt truyện |s=', async ({ page }) => {
      await openJourneys(page, true);
      await page.getByTestId('journey-next').click();
      while (await page.getByTestId('story-dialog').isVisible()) await page.getByTestId('story-next').click();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.endsWith('|s=MQ01-01'));
    });

    test('ván tự do: Tạm dừng ghi Tiếp tục; thắng ván tự do không có "Chơi tiếp" dẫn mê cung (nút ghi Mê cung nữa)', async ({ page }) => {
      await newGameByKeyboard(page, 'Js');
      await page.evaluate(`window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:hf077-1')`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:hf077-1');
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('resume')).toHaveText(/^\s*▶\s*Tiếp tục\s*$/);
      await expect(page.getByTestId('resume')).not.toContainText('Chơi tiếp');
      await page.keyboard.press('Enter');
      await page.evaluate(() => window.__mca!.app.bus.emit('cheat', { op: 'win' }));
      await expect(page.getByTestId('victory-village')).toBeVisible({ timeout: 20_000 });
      const nm = page.getByTestId('new-maze');
      await expect(nm).toContainText('Mê cung nữa');
      await expect(page.getByTestId('victory')).not.toContainText('Chơi tiếp');
      await page.screenshot({ path: `${OUT}/victory-free-${w}x${h}.png` });
    });
  });
}
