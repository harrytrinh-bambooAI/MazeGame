import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// IN-40: bấm Quest → bản đồ màn hiện tại + cửa sang bản đồ đã mở, chọn cửa → chuyển màn. IN34-ROOT: thắng màn cốt truyện → Chơi tiếp vào màn kế.
const OUT = 'Docs/qa/in40-quest-map';
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
const cheat = (page: Page, op: string) => page.evaluate((o) => window.__mca!.app.bus.emit('cheat', { op: o }), op);

async function playStory(page: Page, id: string, o: { exp?: number; done?: string[]; regions?: boolean } = {}) {
  await page.evaluate(
    async ({ id, o }) => {
      const app = window.__mca!.app;
      const charId = app.store.get().charId!;
      await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: o.exp ?? 0, flags: (o.done ?? []).map((d) => `story:${d}`) });
      if (o.regions) await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
      await app.play(charId, app.storyLevelId(app.content.storyById.get(id)!));
    },
    { id, o },
  );
  await page.waitForFunction((id) => (window.__mca!.app.store.get().levelId ?? '').endsWith(`|s=${id}`), id);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world);
}

for (const { w, h } of SIZES) {
  test.describe(`IN-40 ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    test('bấm Quest → bản đồ + cửa; chọn cửa → chuyển map', async ({ page }) => {
      test.setTimeout(120_000);
      await newGameByKeyboard(page, 'Bo');
      await playStory(page, 'MQ01-01', { regions: true });
      await page.waitForTimeout(700);
      await page.getByTestId('touch-objective').tap();
      await expect(page.getByTestId('quest-map')).toBeVisible();
      await expect(page.getByTestId('quest-map-title')).toContainText('1/8');
      await expect(page.getByTestId('quest-map-badge')).toContainText('Màn 1');
      await expect(page.getByTestId('quest-story').first()).toBeVisible(); // đường tới bảng nhiệm vụ IN-22 còn nguyên
      const doors = page.locator('[data-testid^=quest-door-]:not([data-testid=quest-door-go])');
      expect(await doors.count()).toBeGreaterThanOrEqual(1);
      await expect(page.getByTestId('quest-door-go')).toBeDisabled();
      await page.screenshot({ path: `${OUT}/quest-map-${w}x${h}.png` });
      const m = await page.evaluate(() => {
        const p = document.querySelector('.qb-panel') as HTMLElement;
        const small = [...p.querySelectorAll<HTMLElement>('button')].map((b) => b.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length;
        return { sh: p.scrollHeight, ch: p.clientHeight, ov: document.documentElement.scrollHeight - innerHeight, small, bottom: p.getBoundingClientRect().bottom };
      });
      expect(m.sh, 'không cuộn dọc').toBeLessThanOrEqual(m.ch + 1);
      expect(m.ov).toBeLessThanOrEqual(1);
      expect(m.small, 'nút ≥ 44 px').toBe(0);
      expect(m.bottom).toBeLessThanOrEqual(h + 1);
      await page.locator('[data-testid^=quest-door-crystal_mine]').tap();
      await page.screenshot({ path: `${OUT}/quest-map-pick-${w}x${h}.png` });
      await page.getByTestId('quest-door-go').tap();
      await page.waitForFunction(() => (window.__mca!.app.store.get().levelId ?? '').startsWith('gen:crystal_mine:'), null, { timeout: 20_000 });
      await expect(page.getByTestId('quest-board')).toHaveCount(0);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/after-go-${w}x${h}.png` });
    });

    test('thắng màn cốt truyện → Chơi tiếp vào màn kế (2/8); chưa đủ cấp → Hành trình', async ({ page }) => {
      test.setTimeout(150_000);
      await newGameByKeyboard(page, 'Bo');
      await playStory(page, 'MQ01-01', { exp: 400, done: ['MQ01-01'] });
      await page.evaluate(() => window.__mca!.app.closeDialogue());
      await cheat(page, 'win');
      await expect(page.getByTestId('victory-progress')).toContainText('Đã hoàn thành', { timeout: 20_000 });
      await page.screenshot({ path: `${OUT}/victory-${w}x${h}.png` });
      await page.getByTestId('new-maze').tap();
      await page.waitForFunction(() => window.__mca!.app.store.get().dialogue != null, null, { timeout: 10_000 });
      await page.screenshot({ path: `${OUT}/next-intro-${w}x${h}.png` });
      await page.evaluate(() => window.__mca!.app.closeDialogue());
      await page.waitForFunction(() => (window.__mca!.app.store.get().levelId ?? '').endsWith('|s=MQ01-02'), null, { timeout: 20_000 });
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.endsWith('|s=MQ01-02'));
      await page.waitForTimeout(600);
      await expect(page.locator('body')).toBeVisible();
      expect(await page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('playing');
    });

    test('Chơi tiếp khi màn kế chưa đủ cấp → về Hành trình', async ({ page }) => {
      test.setTimeout(150_000);
      await newGameByKeyboard(page, 'Bo');
      await playStory(page, 'MQ01-01', { done: ['MQ01-01'] }); // cấp 1 < MQ01-02 cần cấp 2
      await page.evaluate(() => window.__mca!.app.closeDialogue());
      await cheat(page, 'win');
      await expect(page.getByTestId('victory-progress')).toContainText('Đã hoàn thành', { timeout: 20_000 });
      await page.getByTestId('new-maze').tap();
      await page.waitForFunction(() => window.__mca!.app.store.get().screen === 'journeys', null, { timeout: 10_000 });
      await page.screenshot({ path: `${OUT}/need-journeys-${w}x${h}.png` });
    });
  });
}
