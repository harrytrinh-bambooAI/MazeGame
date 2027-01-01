import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-260101-111 (BUG-K930-01): ✕ của lớp phủ toàn màn (thẻ kỷ niệm, cảnh kết) phải nằm trong vùng an toàn --sa-*.
// Ảnh: test-results-k111/ (đặt SHOT_TAG để tách lượt trước / sau).
const TAG = process.env['SHOT_TAG'] ?? 'sau';
const SIZES = [[667, 375], [844, 390], [932, 430]] as const;
const SA = { t: 12, r: 47, b: 21, l: 47 };

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const safeArea = (page: Page, v: typeof SA) => page.evaluate((s) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(s.t, s.r, s.b, s.l), v);
const box = async (page: Page, id: string) => (await page.getByTestId(id).boundingBox())!;

for (const [width, height] of SIZES) {
  test.describe(`${width}x${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: true, isMobile: true });

    test('thẻ kỷ niệm: ✕ trong vùng an toàn; máy không tai thỏ vẫn ở góc', async ({ page }) => {
      test.setTimeout(240_000);
      await newGameByKeyboard(page, 'Bo');
      await app(page, "const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 40000 }); await app.play(id, 'boss:forest');");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'boss:forest', null, { timeout: 60_000 });
      await page.evaluate(() => {
        const m = window.__mca!;
        m.god(true);
        const b = m.maze()!.world.boss!;
        m.teleport(Math.floor(b.pos.x / 64), Math.floor(b.pos.y / 64) + 3);
      });
      await page.waitForFunction(() => window.__mca!.maze()!.world.boss!.state !== 'dormant', null, { timeout: 30_000 });
      await page.evaluate(() => window.__mca!.app.bus.emit('cheat', { op: 'kill', arg: 'boss' }));
      await expect(page.getByTestId('boss-pick')).toBeVisible({ timeout: 60_000 });
      await page.getByTestId('boss-pick-shards').click();
      await page.getByTestId('boss-pick-ok').click();
      await expect(page.getByTestId('boss-pick')).toBeHidden({ timeout: 30_000 });
      await page.evaluate(() => window.__mca!.app.bus.emit('cheat', { op: 'win' }));
      await expect(page.getByTestId('memory-btn')).toBeVisible({ timeout: 60_000 });
      await page.getByTestId('memory-btn').click();
      await expect(page.getByTestId('memory-close')).toBeVisible({ timeout: 40_000 });

      const plain = await box(page, 'memory-close');
      expect([Math.round(plain.x + plain.width), Math.round(plain.y)]).toEqual([width, 0]);
      await safeArea(page, SA);
      await page.screenshot({ path: `test-results-k111/${TAG}-memory-${width}x${height}.png` });
      const b = await box(page, 'memory-close');
      expect(b.x + b.width).toBeLessThanOrEqual(width - SA.r);
      expect(b.y).toBeGreaterThanOrEqual(SA.t);
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
      await page.getByTestId('memory-close').tap();
      await expect(page.getByTestId('memory-preview')).toBeHidden();
    });

    test('cảnh kết: ✕ trong vùng an toàn; máy không tai thỏ vẫn ở góc', async ({ page }) => {
      test.setTimeout(150_000);
      await newGameByKeyboard(page, 'End');
      await app(page, "await app.openBase(app.store.get().charId, 'collection'); app.store.set({ ending: { id: 9301, mode: 'replay' } });");
      await expect(page.getByTestId('ending-close')).toBeVisible();
      const plain = await box(page, 'ending-close');
      expect([Math.round(plain.x + plain.width), Math.round(plain.y)]).toEqual([width, 0]);
      await safeArea(page, SA);
      await page.screenshot({ path: `test-results-k111/${TAG}-ending-${width}x${height}.png` });
      const b = await box(page, 'ending-close');
      expect(b.x + b.width).toBeLessThanOrEqual(width - SA.r);
      expect(b.y).toBeGreaterThanOrEqual(SA.t);
      await page.getByTestId('ending-close').tap();
      await expect(page.getByTestId('ending')).toHaveCount(0);
    });
  });
}
