import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// HOTFIX 0.7.6 · nút ▶ to ở Hành trình tự nói chế độ (📜 Cốt truyện · Màn N/8 hoặc ⏯ Chơi tiếp); Mê cung tự do giữ 🌀.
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

    test('▶ cốt truyện: nhãn Màn 1/8, bấm vào đúng ván cốt truyện; Mê cung tự do giữ 🌀', async ({ page }) => {
      await openJourneys(page, false);
      await expect(page.getByTestId('journey-next')).toHaveAttribute('data-kind', 'story');
      await expect(page.getByTestId('journey-mode')).toHaveText('📜 Cốt truyện · Màn 1/8');
      await expect(page.getByTestId('journey-maze')).toContainText('🌀');
      expect(await page.getByTestId('journey-mode').textContent()).not.toContain('🌀');
      await page.screenshot({ path: `${OUT}/story-${w}x${h}.png` });
      await layout(page, w, h);
      await page.getByTestId('journey-next').click();
      await expect(page.getByTestId('story-dialog')).toBeVisible(); // đúng nhiệm vụ cốt truyện đầu (MQ01-01)
      while (await page.getByTestId('story-dialog').isVisible()) await page.getByTestId('story-next').click();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.endsWith('|s=MQ01-01'));
    });

    test('▶ chỗ dở: nhãn ⏯ Chơi tiếp, bấm vào lại đúng ván dở', async ({ page }) => {
      await openJourneys(page, true);
      await expect(page.getByTestId('journey-next')).toHaveAttribute('data-kind', 'resume');
      await expect(page.getByTestId('journey-mode')).toHaveText('⏯ Chơi tiếp');
      await page.screenshot({ path: `${OUT}/resume-${w}x${h}.png` });
      await layout(page, w, h);
      const before = await page.evaluate(() => window.__mca!.app.activeMaze(window.__mca!.app.store.get().charId!)?.levelId);
      await page.getByTestId('journey-next').click();
      await expect(page.getByTestId('journeys')).toHaveCount(0);
      const after = await page.evaluate(() => window.__mca!.app.activeMaze(window.__mca!.app.store.get().charId!)?.levelId);
      expect(after).toBe(before);
    });
  });
}
