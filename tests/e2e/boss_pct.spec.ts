// REL-0.7.11 (K-251227-233): boss Rừng Dễ đánh trúng bé 1100 máu: đòn thường ≥ 6%, chiêu ≥ 20% máu tối đa (chạy trong ván thật, cờ creepLive).
// Bé mặc định là Hộ Vệ: nhận đòn theo phần trăm × 0,5 (K-608, Jarvis chốt 02/01) → 33 và 110.
// Chạy: PW_PORT=5301 npx playwright test --workers=1 tests/e2e/boss_pct.spec.ts
import { expect, test } from '@playwright/test';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const PREP = `(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12');
  const pre = app.content.story.quests.filter((q) => q.region === 'forest' && q.kind === 'main').slice(0, 7);
  for (const q of pre) await app.runCheat('xong ' + q.id); })()`;

test('Boss Rừng Dễ: Hộ Vệ nhận đòn thường ≥ 3%, chiêu ≥ 10% máu tối đa (6% / 20% × 0,5) của bé 1100 máu', async ({ page }) => {
  test.setTimeout(150_000);
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bo');
  await submitCreate(page);
  await waitForMaze(page);
  await expect(async () => {
    await waitForMaze(page);
    await page.evaluate(PREP);
  }).toPass({ timeout: 30_000 });
  await page.evaluate(() => window.__mca!.app.openJourneys('forest'));
  await page.getByTestId('journey-boss').click();
  await page.getByTestId('journey-diff-normal').click();
  await page.waitForFunction(() => (window.__mca?.maze()?.world.level.id ?? '').startsWith('boss:'), null, { timeout: 60_000 });
  const r = await page.evaluate(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = (window.__mca!.maze() as any).world;
    const b = w.boss;
    const h = w.hero;
    h.maxHp = 1100;
    h.def = 0;
    const lost = (state: string) => {
      h.hp = 1100;
      h.iframesUntil = 0;
      b.state = state;
      w.bossTurn = true;
      w.damageHero(1, b.pos, 0, h);
      w.bossTurn = false;
      return 1100 - h.hp;
    };
    return { live: !!b.live, basic: lost('telegraph_slam'), skill: lost('telegraph_rain') };
  });
  expect(r.live).toBe(true);
  expect(r.basic).toBeGreaterThanOrEqual(33);
  expect(r.skill).toBeGreaterThanOrEqual(110);
});
