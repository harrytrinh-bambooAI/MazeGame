// Đ6 (K-260101-241): ảnh hình trong ván của «Giữ Đèn» (dữ liệu giả, trang xem thử). Ảnh ra SHOTS hoặc test-results/lamp.
import { expect, test, type Page } from '@playwright/test';

const OUT = process.env['SHOTS'] ?? 'test-results/lamp';
type Lamp = { snap: { hp: number }; step(now: number): { stage: string; pulse: boolean; lit: string[]; queue: { door: number }[] }; hit(): void };
declare global {
  interface Window {
    __lamp?: Lamp;
  }
}

async function open(page: Page, query: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/tests/e2e/fixtures/lamp_view.html?res=2&${query}`);
  await page.waitForFunction(() => !!window.__lamp, undefined, { timeout: 60_000 });
  await page.waitForTimeout(400);
  expect(errors).toEqual([]);
}

for (const size of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, deviceScaleFactor: 2 });
    const tag = `${size.width}x${size.height}`;

    for (const region of ['forest', 'crystal_mine']) {
      test(`${region}: chuẩn bị có vòng sáng, hai cửa`, async ({ page }) => {
        await open(page, `region=${region}`);
        const s = await page.evaluate(() => window.__lamp!.step(2000));
        expect(s.lit).toEqual(['ring']);
        expect([...new Set(s.queue.map((w) => w.door))].sort()).toEqual([0, 1]);
        await page.screenshot({ path: `${OUT}/${region}-chuan-bi-${tag}.png` });
        await open(page, `region=${region}&map`);
        await page.screenshot({ path: `${OUT}/${region}-ca-map-${tag}.png` });
      });

      test(`${region}: ba mức, dấu trúng ở mép Đèn, ảnh xám`, async ({ page }) => {
        for (const [name, hp, stage] of [['sang', 100, 'whole'], ['mo', 50, 'cracked'], ['toi', 12, 'breaking']] as const) {
          for (const gray of ['', '&gray']) {
            await open(page, `region=${region}&ph=wave&sent=1&hp=${hp}${gray}`);
            const s = await page.evaluate(() => (window.__lamp!.hit(), window.__lamp!.step(2000), window.__lamp!.step(2100)));
            expect(s.stage).toBe(stage);
            await page.waitForTimeout(100);
            await page.screenshot({ path: `${OUT}/${region}-${name}${gray ? '-xam' : ''}-${tag}.png` });
          }
        }
      });
    }

    test('giảm chuyển động: bị đánh thì hình đứng yên', async ({ page }) => {
      const hit = () => page.evaluate(() => ((window.__lamp!.snap.hp -= 1), window.__lamp!.step(5000)));
      await open(page, 'ph=wave&hp=90');
      expect((await hit()).pulse).toBe(true);
      await page.waitForTimeout(100);
      await page.screenshot({ path: `${OUT}/bi-danh-${tag}.png` });

      await open(page, 'ph=wave&hp=90&reduce');
      const before = await page.screenshot();
      expect((await hit()).pulse).toBe(false);
      await page.waitForTimeout(100);
      expect((await page.screenshot({ path: `${OUT}/bi-danh-giam-chuyen-dong-${tag}.png` })).equals(before)).toBe(true);
    });
  });
}
