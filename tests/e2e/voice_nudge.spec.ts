import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251226-44 · VOICE-NUDGE-01: đứng yên 60 s không tiến triển mục tiêu → đọc "mục tiêu. hướng dẫn" (mp3 có sẵn trong manifest);
// tiến triển → đếm lại; tắt công tắc "🔔 Nhắc nhiệm vụ" → không đọc. Đồng hồ giả (page.clock), 667×375 và 932×430.
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
test.setTimeout(120_000);

type Said = { kind: string; text: string };
const said = (page: Page) => page.evaluate(() => (window.__mca!.app as unknown as { nudge: { said: Said[] } }).nudge.said.map((s) => ({ kind: s.kind, text: s.text })));
const idle = (page: Page) => page.evaluate(() => (window.__mca!.app as unknown as { nudge: { idleMs: number } }).nudge.idleMs);
/** Thời gian chơi trôi `ms` (nhịp 5 s như bộ hẹn giờ của app) — gọi thẳng nudgeTick: đồng hồ giả chạy 60 s khung hình Phaser quá chậm. */
const run = (page: Page, ms: number) =>
  page.evaluate((n) => {
    const a = window.__mca!.app as unknown as { nudgeTick(dt: number): void };
    for (let t = 0; t < n; t += 5000) a.nudgeTick(5000);
  }, ms);

async function start(page: Page, w: number, h: number, extra: Record<string, unknown> = {}, fake = false) {
  await page.setViewportSize({ width: w, height: h });
  await page.addInitScript(
    (a) => {
      localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: a.ids, coachDone: ['*'], ...a.extra }));
      localStorage.setItem('mca.partyGuide.seen', '1');
    },
    { ids: ALL_TUTORIALS, extra },
  );
  if (fake) await page.clock.install();
  await page.goto('/?res=1');
  // Đồng hồ giả đứng yên tới khi ta chạy: đẩy từng nhịp ngắn cho tới khi màn đăng ký hiện (khởi động dùng setTimeout).
  for (let i = 0; fake && i < 60 && !(await page.getByTestId('register-name').count()); i++) {
    await page.clock.runFor(250);
    await page.waitForTimeout(100);
  }
  await expect(page.getByTestId('register-name')).toBeFocused();
  await page.keyboard.type('Bo');
  await submitCreate(page);
  for (let i = 0; fake && i < 240 && !(await page.evaluate(() => !!window.__mca?.maze()?.world)); i++) {
    await page.clock.runFor(250);
    await page.waitForTimeout(50);
  }
  await waitForMaze(page);
  if (fake) await page.clock.runFor(2000); // manifest giọng (setTimeout 1,5 s)
  await page.waitForTimeout(800);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}×${h}`, () => {
    test('đứng yên 60 s → đọc đúng câu của loại mục tiêu, trong manifest; chưa đủ 60 s thì không', async ({ page }) => {
      await start(page, w, h);
      await page.evaluate(() => window.__mca!.app.nudge.reset());
      await run(page, 50_000);
      expect(await said(page)).toEqual([]);
      await run(page, 15_000);
      const s = await said(page);
      expect(s).toHaveLength(1);
      expect(['key', 'door', 'exit', 'hunt', 'pickup', 'activate', 'quest']).toContain(s[0]!.kind);
      const inManifest = await page.evaluate(async (t) => ((await (await fetch('audio/voice/manifest.json')).json()) as { files: Record<string, string> }).files[t] ?? null, s[0]!.text);
      expect(inManifest).toMatch(/\.mp3$/);
    });

    test('nhặt chìa (tiến triển) → đếm lại; ngay sau đó chưa đọc', async ({ page }) => {
      await start(page, w, h);
      await page.evaluate(() => window.__mca!.app.nudge.reset());
      await run(page, 45_000);
      expect(await idle(page)).toBeGreaterThanOrEqual(40_000);
      await page.evaluate(() => void (window.__mca!.maze()!.world.hero.keys += 1)); // nhặt chìa
      await run(page, 15_000);
      expect(await said(page)).toEqual([]); // 45 s + 15 s nhưng đã đếm lại
      expect(await idle(page)).toBeLessThanOrEqual(25_000); // đã đếm lại (45 s cũ biến mất)
      await run(page, 50_000);
      expect((await said(page)).length).toBe(1);
    });

    test('tắt công tắc 🔔 → không đọc', async ({ page }) => {
      await start(page, w, h, { voiceNudge: false });
      await page.evaluate(() => window.__mca!.app.nudge.reset());
      await run(page, 130_000);
      expect(await said(page)).toEqual([]);
    });
  });
}

test('đồng hồ giả: bộ hẹn giờ của app (5 s) tự đẩy bộ đếm', async ({ page }) => {
  await start(page, 667, 375, {}, true);
  await page.evaluate(() => window.__mca!.app.nudge.reset());
  await page.clock.runFor(5_500);
  expect(await idle(page)).toBeGreaterThanOrEqual(5_000);
  expect(await said(page)).toEqual([]);
});

test('công tắc 🔔 Nhắc nhiệm vụ mặc định BẬT, bật/tắt được trong Cài đặt', async ({ page }) => {
  await start(page, 667, 375);
  expect(await page.evaluate(() => window.__mca!.app.store.get().settings.voiceNudge)).toBe(true);
  await page.evaluate(() => window.__mca!.app.pause());
  await page.getByRole('button', { name: /Cài đặt/ }).first().click();
  const sw = page.getByTestId('voice-nudge-switch');
  await expect(sw).toBeVisible();
  await sw.click();
  expect(await page.evaluate(() => window.__mca!.app.store.get().settings.voiceNudge)).toBe(false);
});
