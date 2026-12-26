import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS } from './helpers';

// K-251226-25 · Giọng đọc offline: góc phụ huynh tải trọn bộ giọng vào cache SW → mất mạng vẫn phát câu CHƯA TỪNG NGHE bằng tệp mp3
// (không rơi về giọng máy). Cần BẢN BUILD (service worker chỉ bật ở build): vite build + vite preview, mở /?dev để có __mca.
test.use({ viewport: { width: 667, height: 375 }, launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] } });

type Rec = { url: string; ended: boolean; errored: boolean; dur: number };
const LINE = { who: 'Bơ', text: 'Ai đó để sẵn đồ cho người cần giúp.' };

async function openParentCorner(page: Page) {
  await page.evaluate(() => window.__mca!.app.pause());
  await page.getByTestId('parent-lock').click();
  const answer = await page.getByTestId('parent-question').getAttribute('data-answer');
  for (const d of answer!) await page.getByTestId(`gate-${d}`).click();
  await page.getByTestId('gate-ok').click();
  await expect(page.getByTestId('parent-content')).toBeVisible();
}

test('tải trọn bộ giọng → mất mạng → phát câu chưa từng nghe bằng tệp giọng', async ({ page, context }) => {
  test.setTimeout(170_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((ids) => {
    const w = window as unknown as { __aud: Rec[] };
    w.__aud = [];
    const Orig = window.Audio;
    window.Audio = function (this: unknown, url?: string) {
      const a = new Orig(url);
      const r = { url: String(url), ended: false, errored: false, dur: 0 };
      w.__aud.push(r);
      a.addEventListener('ended', () => ((r.ended = true), (r.dur = a.duration)));
      a.addEventListener('error', () => (r.errored = true));
      return a;
    } as unknown as typeof Audio;
    Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); // không giọng máy → nghe được là nhờ tệp
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'], readAloud: true })); localStorage.setItem('mca.voicePack.off', '1'); // VOICE-OFF-01: tắt tự tải để thử nút ⬇ tay
  }, ALL_TUTORIALS);
  await page.goto('/?dev');
  await expect(page.getByText('chơi được cả khi không có mạng')).toBeVisible({ timeout: 120_000 });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller && !!window.__mca, null, { timeout: 30_000 });
  await expect(page.getByTestId('register-name')).toBeFocused({ timeout: 30_000 });
  await page.keyboard.type('Giong');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!window.__mca?.maze()?.world, null, { timeout: 30_000 });

  // Chưa tải: câu thử CHƯA có trong cache.
  const cached = (suffix: string) => page.evaluate(async (s) => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).filter((r) => r.url.includes('/audio/voice/') && r.url.endsWith('.mp3')).map((r) => r.url)))).flat().filter((u) => u.endsWith(s)).length, suffix);
  const target = await page.evaluate(async (l) => {
    const m = (await (await fetch('audio/voice/manifest.json')).json()) as { files: Record<string, string> };
    return m.files[`${l.who}. ${l.text}`]!;
  }, LINE);
  expect(await cached(target)).toBe(0);

  await openParentCorner(page);
  const row = page.getByTestId('voice-pack');
  await expect(row).toBeVisible();
  await expect(row).toHaveAttribute('data-phase', 'idle');
  const total = String(Object.keys(JSON.parse(readFileSync('public/audio/voice/manifest.json', 'utf8')).files).length); // số tệp = số câu trong manifest (không chép cứng)
  await expect(row).toHaveAttribute('data-total', total);
  await page.screenshot({ path: '/tmp/mason-k25/voice-idle-667.png' });
  const noScroll = () => page.evaluate(() => ({ docH: document.documentElement.scrollHeight, winH: window.innerHeight, panel: (() => { const p = document.querySelector('[data-testid=parent-corner]')!.getBoundingClientRect(); return p.bottom <= window.innerHeight && p.top >= 0; })() }));
  const before = await noScroll();
  expect(before.docH).toBeLessThanOrEqual(before.winH);
  expect(before.panel).toBe(true);
  const box = await page.getByTestId('voice-download').boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);

  await page.getByTestId('voice-download').click();
  await expect(row).toHaveAttribute('data-phase', 'ready', { timeout: 150_000 });
  await expect(row).toHaveAttribute('data-done', total);
  await expect(page.getByTestId('voice-download')).toContainText('Đã sẵn sàng offline');
  await page.screenshot({ path: '/tmp/mason-k25/voice-ready-667.png' });
  const after = await noScroll();
  expect(after.docH).toBeLessThanOrEqual(after.winH);
  expect(await cached(target)).toBe(1);
  await page.getByTestId('parent-close').last().click();
  await page.getByTestId('resume').click();

  // Mất mạng → câu chưa từng nghe phát bằng tệp giọng.
  await context.setOffline(true);
  await page.evaluate((l) => window.__mca!.app.openDialogue({ title: 'MQ01-01', lines: [l] }), LINE);
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  await page.waitForFunction((t) => (window as unknown as { __aud: Rec[] }).__aud.some((r) => r.url.endsWith(t) && r.ended), target, { timeout: 30_000 });
  const recs = await page.evaluate(() => (window as unknown as { __aud: Rec[] }).__aud);
  expect(recs.some((r) => r.errored)).toBe(false);
  expect(recs.find((r) => r.url.endsWith(target))!.dur).toBeGreaterThan(1);
  await context.setOffline(false);
  expect(errors).toEqual([]);
});

test('xoá giọng đã tải: về lại trạng thái chưa tải, tệp giọng khỏi cache', async ({ page }) => {
  test.setTimeout(170_000);
  await page.addInitScript((ids) => { localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })); localStorage.setItem('mca.voicePack.off', '1'); }, ALL_TUTORIALS);
  await page.goto('/?dev');
  await expect(page.getByText('chơi được cả khi không có mạng')).toBeVisible({ timeout: 120_000 });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller && !!window.__mca, null, { timeout: 30_000 });
  await expect(page.getByTestId('register-name')).toBeFocused({ timeout: 30_000 });
  await page.keyboard.type('Xoa');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!window.__mca?.maze()?.world, null, { timeout: 30_000 });
  await openParentCorner(page);
  await page.getByTestId('voice-download').click();
  await expect(page.getByTestId('voice-pack')).toHaveAttribute('data-phase', 'ready', { timeout: 150_000 });
  await page.getByTestId('voice-remove').click();
  await expect(page.getByTestId('voice-pack')).toHaveAttribute('data-phase', 'idle');
  const n = await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).filter((r) => /\/audio\/voice\/[^/]+\.mp3$/.test(r.url)).length))).reduce((a, b) => a + b, 0));
  expect(n).toBe(0);
});
