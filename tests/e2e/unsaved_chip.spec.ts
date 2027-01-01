import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251231-838: đang chơi mà không được lưu (dữ liệu trên máy của bản game mới hơn) → nút 🔄 vàng đứng suốt, ≥ 44 px.
// Chạy: PW_PORT=5298 npx playwright test tests/e2e/unsaved_chip.spec.ts
const markNewer = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((ok, fail) => {
        const open = indexedDB.open('me-cung-anh-sang');
        open.onsuccess = () => {
          const tx = open.result.transaction('meta', 'readwrite');
          tx.objectStore('meta').put(999, 'saveVersion');
          tx.oncomplete = () => (open.result.close(), ok());
          tx.onerror = () => fail(tx.error);
        };
      }),
  );
const box44 = async (page: Page) => {
  const b = (await page.getByTestId('update-chip').boundingBox())!;
  expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
};

test.use({ hasTouch: true });

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) test(`${vp.width}x${vp.height} · không lưu được: nút 🔄 ở màn chính và trong ván, bấm trong ván thì hỏi trước`, async ({ page }) => {
  await page.setViewportSize(vp);
  await newGameByKeyboard(page, 'Bao');
  await page.waitForTimeout(1500);
  await expect(page.getByTestId('update-chip')).toHaveCount(0); // bình thường: không có
  await markNewer(page);
  await page.reload();
  await expect(page.getByTestId('update-chip')).toBeVisible({ timeout: 40_000 });
  await box44(page);
  await page.screenshot({ path: `test-results-unsaved/title-${vp.width}.png` });
  await page.evaluate(async (lv) => {
    const app = window.__mca!.app;
    await app.play(app.store.get().characters[0]!.id, lv);
  }, 'gen:forest:k899'); // mê cung (không ở làng)
  await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen), { timeout: 40_000 }).toBe('playing');
  await page.waitForTimeout(3000);
  await expect(page.getByTestId('update-chip')).toBeVisible();
  await box44(page);
  await page.screenshot({ path: `test-results-unsaved/playing-${vp.width}.png` });
  // NU-2 (K-251231-899): gợi ý dài nhất + mở ô nhiệm vụ → ô cao gấp đôi, nút vẫn không được đè.
  await page.evaluate(() => {
    const w = (window.__mca!.maze() as unknown as { world: { quests: { hint: string }[] } }).world;
    const hint = 'Tới cổng trước, rồi hạ quái kéo tới theo từng đợt — đợt sau tới khi đợt trước bị hạ hết.';
    w.quests.push({ id: 'nu2', templateId: 'nu2', name: 'Hạ quái', goal: 'Hạ quái', step: '', progress: 0, target: 3, hint } as never);
    for (const q of w.quests) q.hint = hint;
    Object.assign(window.__mca!.hud() as unknown as object, { hintLevel: 1, objOpen: true });
  });
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window.__mca!.hud() as unknown as { hintText: { text: string } }).hintText.text)).toContain('Gợi ý:');
  // AC-NU-1 (S98-32): giao 0 px với mọi mảng HUD và nút cảm ứng, kể cả lúc nút phóng to nhất (nhịp đập).
  const hits = await page.evaluate(() => {
    const el = document.querySelector('[data-testid="update-chip"]') as HTMLElement;
    const moving = el.getAnimations();
    for (const m of moving) (m.pause(), (m.currentTime = 800));
    const c = el.getBoundingClientRect();
    const hud = (window.__mca as unknown as { hud(): { panelRects(): { id: string; r: { x: number; y: number; w: number; h: number } }[] } }).hud().panelRects();
    const dom = [...document.querySelectorAll('button')]
      .filter((b) => b !== el && (b as HTMLElement).checkVisibility())
      .map((b) => {
        const r = b.getBoundingClientRect();
        return { id: b.getAttribute('data-testid') ?? b.getAttribute('aria-label') ?? b.className, r: { x: r.x, y: r.y, w: r.width, h: r.height } };
      });
    for (const m of moving) m.play();
    return [...hud, ...dom]
      .map(({ id, r }) => ({ id, w: Math.min(c.right, r.x + r.w) - Math.max(c.left, r.x), h: Math.min(c.bottom, r.y + r.h) - Math.max(c.top, r.y) }))
      .filter((o) => o.w > 0 && o.h > 0);
  });
  expect(hits).toEqual([]);
  await page.screenshot({ path: `test-results-unsaved/playing-${vp.width}.png` });
  await page.getByTestId('update-chip').click({ force: true });
  await expect(page.getByTestId('reload-ask')).toBeVisible();
});
