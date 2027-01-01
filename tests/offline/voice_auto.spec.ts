import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate } from '../e2e/helpers';

// VOICE-OFF-01: (a) có mạng → bộ giọng tự tải đủ vào cache SW, không cần bấm; (b) mất mạng sau khi vào game → bấm qua hộp thoại không treo;
// (c) mất mạng khi bộ giọng chưa đủ → 🔇 hiện, hộp thoại vẫn bấm qua được, không "đang đọc" kẹt.
// Cần BẢN BUILD: PW_PORT=5261 npx playwright test -c playwright.offline.config.ts tests/offline/voice_auto.spec.ts
test.use({ viewport: { width: 667, height: 375 }, launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] } });

const LINES = [1, 2, 3].map((n) => ({ who: 'Bơ', text: `Câu thử số ${n} chưa có trong bộ giọng.` }));
const voiceCount = (page: Page) =>
  page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).filter((r) => /\/audio\/voice\/[^/]+\.mp3$/.test(r.url)).length))).reduce((a, b) => a + b, 0));

async function enter(page: Page, optout: boolean) {
  await page.addInitScript(
    ([ids, off]) => {
      localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'], readAloud: true }));
      if (off) localStorage.setItem('mca.voicePack.off', '1');
    },
    [ALL_TUTORIALS, optout] as const,
  );
  await page.goto('/?dev');
  await expect(page.getByText('chơi được cả khi không có mạng')).toBeVisible({ timeout: 120_000 });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller && !!window.__mca, null, { timeout: 30_000 });
  await expect(page.getByTestId('register-name')).toBeFocused({ timeout: 30_000 });
  await page.keyboard.type('Auto');
  await submitCreate(page);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world, null, { timeout: 30_000 });
}

async function clickThrough(page: Page) {
  await page.evaluate((l) => window.__mca!.app.openDialogue({ title: 'MQ01-01', lines: l }), LINES);
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  // Đo trong trang: máy không GPU vẽ ~4 khung/giây nên chờ của Playwright (ô đứng yên 2 khung) tự nó đã > 2 s mỗi lần bấm.
  // Ý định: không câu nào phải đợi watchdog giọng (1,5 s) mới sang câu kế.
  const waits = await page.evaluate(async (n) => {
    const box = () => document.querySelector('[data-testid=story-dialog]')?.textContent;
    const out: number[] = [];
    for (let i = 0; i < n; i++) {
      const before = box();
      const t = performance.now();
      document.querySelector<HTMLElement>('[data-testid=story-next]')!.click();
      while (box() === before && performance.now() - t < 5000) await new Promise((r) => setTimeout(r, 10));
      out.push(Math.round(performance.now() - t));
    }
    return out;
  }, LINES.length);
  expect(Math.max(...waits), `mỗi câu: ${waits.join(', ')} ms`).toBeLessThan(1500);
  await expect(page.getByTestId('story-dialog')).toBeHidden({ timeout: 3000 });
}

test('có mạng: tự tải đủ bộ giọng; mất mạng sau đó: bấm qua hộp thoại không treo', async ({ page, context }) => {
  test.setTimeout(480_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await enter(page, false);
  const total = await page.evaluate(async () => new Set(Object.values(((await (await fetch('audio/voice/manifest.json')).json()) as { files: Record<string, string> }).files)).size);
  await expect.poll(() => voiceCount(page), { timeout: 420_000, intervals: [1000] }).toBe(total); // không ai bấm ⬇
  await context.setOffline(true);
  await expect(page.getByTestId('voice-off-chip')).toHaveCount(0); // đủ bộ → giọng vẫn bật
  await clickThrough(page);
  expect(await page.evaluate(() => (window as unknown as { __mca: { app: unknown } }).__mca && true)).toBe(true);
  await context.setOffline(false);
  expect(errors).toEqual([]);
});

test('mất mạng khi bộ giọng chưa đủ: 🔇 hiện, bấm qua hộp thoại không treo, có mạng lại thì 🔇 mất', async ({ page, context }) => {
  test.setTimeout(120_000);
  await enter(page, true); // không tự tải: bộ giọng rỗng
  await context.setOffline(true);
  await expect(page.getByTestId('voice-off-chip')).toBeVisible({ timeout: 3000 });
  await clickThrough(page);
  await context.setOffline(false);
  await expect(page.getByTestId('voice-off-chip')).toHaveCount(0, { timeout: 3000 });
});
