// Helen · TC-092 R1 · X-3 / 1-1 / 19-4: cờ `party6` TẮT (mặc định), `TALENT_LIVE` bật. Đi qua Căn cứ (6 tab), Làng, một ván (sảnh 3 ô kiểm ở party_lobby6 L3 / lan_lobby) và ghi (a) danh sách data-testid + chữ hiện ra, (b) ảnh.
// Chạy HAI lần: bản 0.9.2 và bản v0.9.1 (cùng spec, cổng khác), X3_OUT khác nhau; so bằng `r1_092_helen_x3_diff.py` → chỉ được khác ở tab Lối / Đổi Lối / Gợi Ý.
// Chạy: X3_OUT=<thư mục> PW_PORT=5271 npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_helen_x3.spec.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

const OUT = process.env['X3_OUT'] ?? '/tmp/h369-x3';
mkdirSync(OUT, { recursive: true });
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });

const dump = (p: Page) =>
  p.evaluate(() => ({
    ids: [...document.querySelectorAll<HTMLElement>('[data-testid]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.dataset.testid!).sort(),
    text: (document.body.innerText || '').replace(/\s+/g, ' ').trim(),
    inputs: document.querySelectorAll('input[type="text"], textarea').length,
    p6: document.querySelectorAll('[data-testid="member-empty"], .p6, [data-p6], [data-testid="team6"]').length,
  }));

test('cờ party6 tắt: Căn cứ, Làng, ván, sảnh', async ({ page }) => {
  test.setTimeout(600_000);
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(`pageerror ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errs.push(`console.error ${m.text().slice(0, 120)}`));
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bo');
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  const id = await page.evaluate(() => window.__mca!.app.store.get().characters[0]!.id);
  const res: Record<string, unknown> = {};
  const snap = async (key: string) => {
    await page.waitForTimeout(1200);
    await page.waitForFunction(() => !/Đang mở|Đang tải/.test(document.body.innerText), null, { timeout: 60_000 }).catch(() => {});
    await page.waitForTimeout(800);
    res[key] = await dump(page);
    await page.screenshot({ path: `${OUT}/${key}.png` });
  };
  await snap('rung-ban-dau');
  // cờ nhân vật đã có `tal:*` / `mastery:*` nguyên vẹn: đặt rồi đọc lại sau mỗi bước
  for (const tab of ['bag', 'shop', 'craft', 'pet', 'mapskin', 'collection'] as const) {
    await page.evaluate(([c, t]) => window.__mca!.app.openBase(c!, t as never), [id, tab]);
    await snap(`base-${tab}`);
  }
  await page.evaluate((c) => window.__mca!.app.play(c, 'village'), id);
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village', null, { timeout: 60_000 });
  await snap('lang');
  res['lang-heroes'] = await page.evaluate(() => window.__mca!.maze()!.world.heroes.length);
  await page.evaluate((c) => window.__mca!.app.play(c, 'forest_01'), id);
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id !== 'village', null, { timeout: 60_000 });
  await snap('van-rung');
  res['van-heroes'] = await page.evaluate(() => window.__mca!.maze()!.world.heroes.length);
  await page.evaluate(() => window.__mca!.app.openBag());
  await snap('balo-trong-van');
  res['errs'] = errs;
  writeFileSync(`${OUT}/dump.json`, JSON.stringify(res, null, 1));
  expect(res['lang-heroes']).toBe(1);
  expect(res['van-heroes']).toBe(1);
  expect(errs, '0 lỗi console').toEqual([]);
});
