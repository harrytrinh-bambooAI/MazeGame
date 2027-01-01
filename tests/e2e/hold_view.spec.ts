// C11 (K-260101-91): ảnh hình trong ván của «Giữ Cổng» (dữ liệu giả, trang xem thử). Ảnh ra SHOTS hoặc test-results/hold.
import { expect, test, type Page } from '@playwright/test';

const OUT = process.env['SHOTS'] ?? 'test-results/hold';
type Hold = { snap: { hp: number }; step(now: number): { stage: string; pulse: boolean; lit: string[]; queue: unknown[] } };
declare global {
  interface Window {
    __hold?: Hold;
  }
}

async function open(page: Page, query: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`/tests/e2e/fixtures/hold_view.html?res=2&${query}`);
  await page.waitForFunction(() => !!window.__hold, undefined, { timeout: 60_000 });
  await page.waitForTimeout(400);
  expect(errors).toEqual([]);
}

for (const size of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, deviceScaleFactor: 2 });
    const tag = `${size.width}x${size.height}`;

    for (const [name, hp, stage] of [['lanh', 100, 'whole'], ['nut', 50, 'cracked'], ['sap-vo', 12, 'breaking']] as const) {
      test(`cổng ${name}`, async ({ page }) => {
        for (const gray of ['', '&gray']) {
          await open(page, `hp=${hp}${gray}`);
          expect((await page.evaluate(() => window.__hold!.step(2000))).stage).toBe(stage);
          await page.screenshot({ path: `${OUT}/cong-${name}${gray ? '-xam' : ''}-${tag}.png` });
        }
      });
    }

    test('ô vai, đường, quái chờ; đang đợt', async ({ page }) => {
      await open(page, 'map');
      const s = await page.evaluate(() => window.__hold!.step(2000));
      expect(s.lit).toEqual(['shield', 'sword']);
      expect(s.queue).toHaveLength(3);
      await page.screenshot({ path: `${OUT}/map-chuan-bi-${tag}.png` });
      await open(page, 'map&ph=wave&sent=2&hp=50');
      await page.screenshot({ path: `${OUT}/map-dang-dot-${tag}.png` });
    });

    test('bị đánh: có rung chớp; giảm chuyển động thì hình đứng yên', async ({ page }) => {
      const hit = () => page.evaluate(() => ((window.__hold!.snap.hp -= 1), window.__hold!.step(5000)));
      await open(page, 'ph=wave&hp=90');
      expect((await hit()).pulse).toBe(true);
      await page.waitForTimeout(100);
      await page.screenshot({ path: `${OUT}/bi-danh-${tag}.png` });

      await open(page, 'ph=wave&hp=90&reduce');
      const before = await page.screenshot();
      expect((await hit()).pulse).toBe(false);
      await page.waitForTimeout(100);
      const after = await page.screenshot({ path: `${OUT}/bi-danh-giam-chuyen-dong-${tag}.png` });
      expect(after.equals(before)).toBe(true);
    });
  });
}
