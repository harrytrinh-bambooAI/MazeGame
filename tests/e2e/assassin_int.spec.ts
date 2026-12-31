// K-251231-579 (S96-14): ?cls2 Sát Thủ trong ván — Hóa Bóng → mờ 50 %; Nhát Sau Lưng ra đòn hiểm ×2,5; không cuộn dọc.
// Chạy: PW_PORT=5402 npx playwright test --project=chromium --workers=1 tests/e2e/assassin_int.spec.ts
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const sim = <T = unknown>(page: Page, code: string) => page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; ${code} })()`) as Promise<T>;

for (const { w, h } of SIZES) {
  test.describe(`Sát Thủ trong ván · ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });
    test('Hóa Bóng → mờ; Nhát Sau Lưng → đòn hiểm; không cuộn dọc', async ({ page }) => {
      test.setTimeout(120_000);
      await skipTutorials(page);
      await page.goto('/?res=1&cls2');
      await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 30_000 });
      await page.locator('.class-card').nth(3).click();
      await page.getByTestId('register-name').fill('Bong');
      await page.getByTestId('start').click();
      await waitForMaze(page);
      await app(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 50');");
      await page.waitForTimeout(6500);
      await page.waitForFunction(() => (window as any).__mca.maze().world.hero.backstabMul > 0); // eslint-disable-line @typescript-eslint/no-explicit-any
      // Hóa Bóng (dạng a) vào ô K (chọn ô trong Balo đã có assassin_kit_vault.spec), bấm phím K → ẩn + sprite mờ 50 %.
      await sim(page, `w.hero.mana = w.hero.maxMana; w.hero.skills = { K: window.__mca.app.content.classKit.skills.find((s) => s.id === 'kit_assassin_am_10') }; w.hero.cooldownUntil.K = 0;`);
      await page.keyboard.down('k');
      await page.waitForTimeout(300);
      await page.keyboard.up('k');
      await page.waitForFunction(() => { const x = (window as any).__mca.maze().world; return x.hero.stealthUntil > x.time; }, null, { timeout: 5000 }); // eslint-disable-line @typescript-eslint/no-explicit-any
      await page.waitForTimeout(400);
      const alpha = await sim<number>(page, 'return m.heroView.sprite.alpha;');
      expect(alpha).toBeCloseTo(0.5, 1);
      // Nhát Sau Lưng (đòn hiểm): quái quay mặt về bé, bé lướt ra sau → sát thương ≈ ×2,5 so với đòn trước mặt.
      const r = await sim<{ front: number; back: number; mul: number }>(page, `
        const h = w.hero; h.stealthUntil = 0;
        const mk = (dx, facing) => { const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / 64), Math.floor(h.pos.y / 64)); e.pos = { x: h.pos.x + dx, y: h.pos.y }; e.prev = { ...e.pos }; e.home = { ...e.pos }; e.hp = 1e9; e.defense = 0; e.freezeUntil = 1e9; e.facing = facing; return e; };
        const front = mk(90, { x: -1, y: 0 });
        const f0 = front.hp; w.hitEnemy(front, 100, h.pos, 0, 0, { seat: 0, noCrit: true }); const a = f0 - front.hp;
        const back = mk(90, { x: 1, y: 0 });
        const b0 = back.hp; h.pos = { x: back.pos.x - 60, y: back.pos.y }; w.hitEnemy(back, 100, h.pos, 0, 0, { seat: 0, noCrit: true }); const c = b0 - back.hp;
        return { front: a, back: c, mul: w.backstabFor(0, back) };`);
      expect(r.mul).toBe(2.5); // N4 (K-595): khoá đúng ×2,5, ngưỡng dưới không phân biệt được ×2,0–2,2
      expect(r.back / r.front).toBeGreaterThan(2.0); // ×2,5 với dao động ±10 % mỗi đòn: tối thiểu 2,5 × 0,9 / 1,1 ≈ 2,045 (K-590: hạ từ 2,2 vì chập chờn theo rng)
      const sc = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      expect(sc).toBeLessThanOrEqual(1);
      await page.screenshot({ path: `Docs/qa/s96-14-assassin-int-${w}x${h}.png` });
    });
  });
}
