// S98-27 (PD-777): Sát Thủ, Dược Sĩ cấp 3 có chiêu nhập môn ở ô K (hình chiêu mốc 10); bấm K ở MQ01-03 → bước 1 đạt 1/1.
// Chạy: PW_PORT=5377 npx playwright test --project=chromium --workers=1 tests/e2e/intro_new_class.spec.ts
import { expect, test } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

const CASES = [
  { flag: 'cls2', head: 'head-assassin', id: 'wind_dash_intro' },
  { flag: 'cls3', head: 'head-alchemist', id: 'sleep_bubble_intro' },
];

for (const [w, h] of [[667, 375], [932, 430]] as const) {
  for (const c of CASES) {
    test.describe(`${c.id} · ${w}x${h}`, () => {
      test.use({ viewport: { width: w, height: h } });
      test('cấp 3: ô K có chiêu, tung được, MQ01-03 bước 1 đạt', async ({ page }) => {
        test.setTimeout(240_000);
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(String(e)));
        await skipTutorials(page);
        await page.goto(`/?res=1&${c.flag}`);
        await page.locator('.class-card', { has: page.getByTestId(c.head) }).click({ timeout: 60_000 });
        await page.getByTestId('register-name').fill('Bong');
        await page.getByTestId('start').click();
        await waitForMaze(page);
        await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('level 3'); void app.play(app.store.get().charId, 'gen:forest:a|s=MQ01-03'); })()`);
        await page.waitForFunction((id) => { const m = (window as any).__mca.maze(); return m?.world.level.id.endsWith('|s=MQ01-03') && m.world.hero.skills.K?.id === id; }, c.id, { timeout: 60_000 }); // eslint-disable-line @typescript-eslint/no-explicit-any
        await page.waitForTimeout(1500);
        await page.keyboard.down('k');
        await page.waitForTimeout(250);
        await page.keyboard.up('k');
        await page.waitForFunction(() => (window as any).__mca.maze().world.quests.find((q: any) => q.templateId === 'st_skill').progress === 1, null, { timeout: 15_000 }); // eslint-disable-line @typescript-eslint/no-explicit-any
        expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(1);
        await page.screenshot({ path: `test-results/s98-27-${c.id}-${w}x${h}.png` });
        expect(errors).toEqual([]);
      });
    });
  }
}
