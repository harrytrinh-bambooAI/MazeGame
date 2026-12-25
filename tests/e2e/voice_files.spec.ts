import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Giọng đọc tạo sẵn (public/audio/voice, Google Chirp3 HD): mở thẻ hướng dẫn + thoại nhiệm vụ → tệp mp3 được tải và phát HẾT
// (không dừng sau từ đầu). Giọng máy bị tắt hẳn để chắc chắn là tệp phát.
test.use({ launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] } });

type Rec = { url: string; ended: boolean; errored: boolean; dur: number; t: number };

test('thẻ hướng dẫn + thoại nhiệm vụ: tệp giọng được tải và phát hết', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const w = window as unknown as { __aud: Rec[] };
    w.__aud = [];
    const Orig = window.Audio;
    window.Audio = function (this: unknown, url?: string) {
      const a = new Orig(url);
      const r = { url: String(url), ended: false, errored: false, dur: 0, t: Date.now() };
      w.__aud.push(r);
      a.addEventListener('ended', () => ((r.ended = true), (r.dur = a.duration)));
      a.addEventListener('error', () => (r.errored = true));
      return a;
    } as unknown as typeof Audio;
    // bỏ hẳn giọng máy → nếu nghe được là nhờ tệp
    Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
  });
  await newGameByKeyboard(page, 'Giong');
  await page.evaluate(() => window.__mca!.app.updateSettings({ readAloud: true }));
  await page.mouse.click(5, 5); // thao tác chạm đầu tiên (mở khóa)
  // 1. Thẻ hướng dẫn
  await page.evaluate(() => window.__mca!.app.store.set({ tutorial: 'hazard' }));
  await expect(page.getByTestId('tutorial-card')).toBeVisible();
  await page.waitForFunction(() => (window as unknown as { __aud: Rec[] }).__aud.some((r) => r.url.includes('/audio/voice/') && r.url.endsWith('.mp3') && r.ended), null, { timeout: 30_000 });
  await page.getByTestId('tutorial-card').getByRole('button').first().waitFor();
  await page.evaluate(() => window.__mca!.app.dismissTutorial());
  // 2. Thoại nhiệm vụ (nguyên văn kịch bản, người nói + câu)
  const n0 = await page.evaluate(() => (window as unknown as { __aud: Rec[] }).__aud.length);
  await page.evaluate(() => window.__mca!.app.openDialogue({ title: 'MQ01-01', lines: [{ who: 'Bơ', text: 'Mình vừa đi qua đây mà!' }] }));
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  await page.waitForFunction((n) => (window as unknown as { __aud: Rec[] }).__aud.slice(n).some((r) => r.ended), n0, { timeout: 30_000 });
  const recs = await page.evaluate(() => (window as unknown as { __aud: Rec[] }).__aud);
  const ok = recs.filter((r) => r.ended);
  expect(ok.length).toBeGreaterThanOrEqual(2);
  expect(ok.every((r) => r.dur > 1)).toBe(true); // dài hơn một từ (≥ 1 s)
  expect(recs.some((r) => r.errored)).toBe(false);
  console.log('tệp đã phát hết:', ok.map((r) => `${r.url.split('/').pop()} ${r.dur.toFixed(1)}s`).join(', '));
  expect(errors).toEqual([]);
});
