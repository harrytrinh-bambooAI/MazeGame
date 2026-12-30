import { expect, test } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// BAL-08 (K-251227-190, Justin): Hộ vệ cấp 23 vào Rừng (quái cấp 10) — không quái nào bị một đòn đánh thường; tinh anh cần nhiều đòn hơn quái thường.
// Chạy: PW_PORT=5201 npx playwright test --workers=1 --project=chromium tests/e2e/balance_creep.spec.ts
test('BAL-08: Hộ vệ cấp 23 ở Rừng không giết quái bằng một đòn', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title'); // chờ boot xong: boot đặt screen='title' sau cùng, play sớm bị đè mất 'playing'
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const ch = await app.createCharacter({ name: 'Sua', classId: 'guardian', gender: 'female' });
    await app.service.dispatch({ type: 'dev.grant', charId: ch.id, requestId: crypto.randomUUID(), exp: 50_270 }); // đúng cấp 23
    await app.play(ch.id, 'gen:forest:bal08');
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:bal08');
  await waitForMaze(page);
  const r = await page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    const hit = Math.round(w.hero.atk * w.hero.basicMul);
    const hits = (e: { maxHp: number; defense: number }) => Math.ceil(e.maxHp / Math.max(1, Math.round((hit * 50) / (50 + e.defense))));
    const live = w.enemies.filter((e) => e.def.atk.perLevel > 0);
    return { mobLv: live[0]!.level, normal: live.filter((e) => !e.elite).map(hits), elite: live.filter((e) => e.elite).map(hits) };
  });
  expect(r.mobLv).toBe(10);
  expect(r.normal.length).toBeGreaterThan(0);
  expect(Math.min(...r.normal)).toBeGreaterThanOrEqual(4);
  if (r.elite.length) expect(Math.min(...r.elite)).toBeGreaterThanOrEqual(8);
  expect(errors).toEqual([]);
});
