// QA 0.9.0 R2 (Helen, QT-1): TC-090-X-4 bước 2-3 bằng cờ boss cấp qua `dev.grant` (cùng cờ `boss:<id>` mà lần thanh tẩy ghi). Không phải mã sản phẩm.
// Lý do: bot hạ được boss Mỏ nhưng kẹt ở mục tiêu "Thanh tẩy Cua Xe Khoan, rồi ra cổng" (420 s), xem x4.json / logs/x4-real.txt.
import { writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
test.setTimeout(300_000);
test('TC-090-X-4 (cờ): moss_bear → Robot + Nhà Cây; crystal_crab → thêm Pha Lê; boss Đầm → không thêm bộ nào', async ({ page }) => {
  await newGameByKeyboard(page, 'Kem');
  const id = await page.evaluate(async () => {
    const { app } = window.__mca!; const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 40_000 });
    return charId;
  });
  const cards = async () => {
    await page.evaluate(async (c) => { await window.__mca!.app.endMaze(); await window.__mca!.app.openBase(c, 'mapskin'); }, id);
    await expect(page.getByTestId('mapskin')).toBeVisible();
    const o: Record<string, string | null> = {};
    for (const [r, k] of [['forest', 'robot'], ['village', 'treebase'], ['crystal_mine', 'crystal']]) {
      await page.getByTestId(`mapskin-region-${r}`).dispatchEvent('click');
      o[k] = await page.getByTestId(`mapskin-card-${k}`).getAttribute('aria-label');
    }
    return o;
  };
  const R: Record<string, unknown> = { before: await cards() };
  for (const [flag, key] of [['boss:moss_bear', 'after_moss_bear'], ['boss:crystal_crab', 'after_crystal_crab'], ['boss:giant_mushroom', 'after_swamp']] as const) {
    await page.evaluate(async ([c, f]) => { await window.__mca!.app.service.dispatch({ type: 'dev.grant', charId: c, requestId: crypto.randomUUID(), flags: [f] }); }, [id, flag] as const);
    R[key] = await cards();
    await page.screenshot({ path: `Docs/qa/tc090-r2/img/x4b-${key}.png` });
  }
  writeFileSync('Docs/qa/tc090-r2/x4b.json', JSON.stringify(R, null, 1));
  const lab = R as Record<string, Record<string, string>>;
  expect(lab['before']!['robot']).toMatch(/chưa mở$/);
  expect(lab['after_moss_bear']!['robot']).toMatch(/, chọn$/); expect(lab['after_moss_bear']!['treebase']).toMatch(/, chọn$/); expect(lab['after_moss_bear']!['crystal']).toMatch(/chưa mở$/);
  expect(lab['after_crystal_crab']!['crystal']).toMatch(/, chọn$/);
  expect(JSON.stringify(lab['after_swamp'])).toBe(JSON.stringify(lab['after_crystal_crab']));
});
