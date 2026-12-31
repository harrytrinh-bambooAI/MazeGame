import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-886 (lỗi L1 của K-841): thưởng lưu xong SAU khi đã qua màn → FxView cũ vẽ số lên chữ đã huỷ ("reading 'drawImage'").
test('K-886 · nhận thưởng về muộn sau khi qua màn không làm lỗi vẽ số', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`${e.message}\n${e.stack}`));
  await newGameByKeyboard(page, 'Bo');
  await page.evaluate(`(async () => {
    const app = window.__mca.app; const m = window.__mca.maze();
    m.fx.number(100, 100, '1', '#fff'); // pool có chữ
    const real = app.claim.bind(app);
    app.claim = (src) => new Promise((res) => { window.__release = () => real(src).then(res); });
    const h = m.world.hero.pos;
    m.onSimEvent({ type: 'enemyDefeated', uid: 999, spawnId: 'k886', enemyId: m.world.enemies[0].def.id, x: h.x, y: h.y, level: 1, elite: false });
    app.claim = real;
    window.__oldLevel = m.world.level.id;
    await app.play(app.store.get().charId, 'gen:forest:k886');
  })()`);
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:k886', null, { timeout: 60_000 });
  await page.evaluate(`window.__release()`);
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});
