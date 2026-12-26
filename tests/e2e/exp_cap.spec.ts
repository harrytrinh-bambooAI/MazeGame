import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// EXP-CAP-01: bé cấp cao hơn quái → hạ quái chỉ +1 EXP, hiện toast "EXP +1 🔼👑".
test('EXP-CAP-01 · cấp cao hơn quái → EXP +1 và toast gợi ý boss', async ({ page }) => {
  await newGameByKeyboard(page, 'Cap');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.enableCheats('mecung');
    await app.service.dispatch({ type: 'cheat.apply', charId: app.store.get().charId!, requestId: 'cap-lv', ops: [{ op: 'level', value: 6 }] });
  });
  const r = await page.evaluate(() => window.__mca!.app.claim({ kind: 'enemy', key: 'cap-e1', enemyId: 'moss_wolf', level: 2 }));
  expect(r).toMatchObject({ exp: 1, expCapped: 'enemy' });
  await expect(page.getByText('EXP +1 🔼👑')).toBeVisible();
});
