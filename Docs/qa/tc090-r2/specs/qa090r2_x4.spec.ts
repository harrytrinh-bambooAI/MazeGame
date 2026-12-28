// QA 0.9.0 R2 (Helen, QT-1): TC-090-X-4 · hạ boss thật bằng bot theo thứ tự Rừng → Mỏ → Đầm, đọc thẻ 🎨 sau mỗi boss. Không phải mã sản phẩm.
import { writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
test.setTimeout(900_000);
const R: Record<string, unknown> = {};
test('TC-090-X-4: moss_bear mở Robot + Nhà Cây; crystal_crab mở thêm Pha Lê; boss Đầm không mở bộ mới', async ({ page }) => {
  await newGameByKeyboard(page, 'Kem');
  const id = await page.evaluate(async () => {
    const { app } = window.__mca!; const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 40_000 });
    return charId;
  });
  const cards = async () => {
    for (let i = 0; i < 5; i++) {
      await page.evaluate(async (c) => { await window.__mca!.app.endMaze(); await window.__mca!.app.openBase(c, 'mapskin'); }, id);
      await page.waitForTimeout(2000);
      if (await page.getByTestId('mapskin').isVisible()) break;
    }
    const o: Record<string, string | null> = {};
    for (const [r, k] of [['forest', 'robot'], ['village', 'treebase'], ['crystal_mine', 'crystal']]) {
      await page.getByTestId(`mapskin-region-${r}`).dispatchEvent('click');
      o[k] = await page.getByTestId(`mapskin-card-${k}`).getAttribute('aria-label');
    }
    return o;
  };
  R.before = await cards(); writeFileSync('Docs/qa/tc090-r2/x4.json', JSON.stringify(R, null, 1));
  for (const [lvl, flag, key] of [['boss:forest', 'boss:moss_bear', 'after_moss_bear'], ['boss:crystal_mine', 'boss:crystal_crab', 'after_crystal_crab'], ['boss:mist_swamp', 'boss:mist_swamp', 'after_swamp']] as const) {
    await page.evaluate((a) => window.__mca!.app.play(a[0], a[1]), [id, lvl] as const);
    await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, lvl, { timeout: 90_000 });
    await page.evaluate(() => { window.__mca!.autoplay(true); window.__mca!.speed(3); });
    // Hộp "Chọn một món quà" sau boss chặn bước thanh tẩy/ra cổng: đóng bằng "Để sau" (click trực tiếp) tới khi hiện "Hoàn thành".
    const t0 = Date.now();
    while (!(await page.getByText('Hoàn thành').isVisible()) && Date.now() - t0 < 420_000) {
      const later = page.getByRole('button', { name: 'Để sau' });
      if (await later.isVisible().catch(() => false)) await later.evaluate((e) => (e as HTMLElement).click()).catch(() => undefined);
      await page.waitForTimeout(1500);
    }
    await expect(page.getByText('Hoàn thành')).toBeVisible({ timeout: 5_000 });
    R[key + '_flags'] = await page.evaluate(() => Object.keys(window.__mca!.app.character!.flags).filter((f) => f.startsWith('boss:')));
    R[key] = await cards();
    writeFileSync('Docs/qa/tc090-r2/x4.json', JSON.stringify(R, null, 1));
    await page.screenshot({ path: `Docs/qa/tc090-r2/img/x4-${key}.png` });
  }
});
