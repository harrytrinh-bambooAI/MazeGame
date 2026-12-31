import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { app, shot, log, OUT } from './qa889_lib';

test.describe.configure({ timeout: 600_000 });
const SIZES = [
  { w: 667, h: 375, sa: '' }, { w: 932, h: 430, sa: '0,59,21,59' }, { w: 1024, h: 768, sa: '' }, { w: 1920, h: 1080, sa: '' },
];
const cast = JSON.parse(readFileSync('public/assets/splash/splash_cast.json', 'utf8')) as { slots: { id: string; x: number; y: number; k: number }[] };
const url = (sa: string) => `/?res=2&splash${sa ? `&sa=${sa}` : ''}`;
const ready = async (page: Page, sa: string, ms = 5000) => {
  await page.goto(url(sa));
  await expect(page.getByTestId('splash-start')).toBeVisible({ timeout: 60_000 });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(ms);
};
/** Đo nút / chữ / cuộn; khe đứng giữa mép trên nút và chân hình theo toạ độ trong splash_cast.json (âm = che chân). */
const measure = (page: Page) =>
  page.evaluate((slots) => {
    const W = innerWidth, H = innerHeight, s = Math.min(W / 1280, H / 720);
    const btns = [...document.querySelectorAll<HTMLElement>('.splash-actions button')];
    const oy = (H - 720 * s) / 2 - (btns.length > 1 ? 56 * s : 0), ox = (W - 1280 * s) / 2;
    const gaps = btns.flatMap((b) => {
      const r = b.getBoundingClientRect();
      return slots.map((sl) => ({ id: sl.id, x: ox + sl.x * s, y: oy + sl.y * s, hw: 128 * sl.k * s * 0.25 }))
        .filter((f) => f.x + f.hw > r.left && f.x - f.hw < r.right).map((f) => ({ btn: b.dataset['testid'] ?? b.textContent, id: f.id, gap: Math.round(r.top - f.y) }));
    });
    const title = document.querySelector('.splash-title')!.getBoundingClientRect();
    const ver = document.querySelector('[data-testid=splash-version]')!;
    return {
      buttons: btns.map((b) => { const r = b.getBoundingClientRect(); return { t: b.textContent, w: Math.round(r.width), h: Math.round(r.height), inside: r.bottom <= H && r.left >= 0 && r.right <= W }; }),
      minGap: gaps.length ? Math.min(...gaps.map((g) => g.gap)) : null, gaps: gaps.filter((g) => g.gap < 8),
      scroll: Math.max(document.documentElement.scrollHeight - H, document.documentElement.scrollWidth - W),
      title: { top: Math.round(title.top), bottom: Math.round(title.bottom) }, ver: ver.textContent,
    };
  }, cast.slots);

const fakeStandalone = (page: Page) => page.addInitScript(() => {
  const mm = window.matchMedia.bind(window);
  window.matchMedia = (q: string) => (q.includes('display-mode: standalone') ? ({ ...mm('all'), matches: true, media: q, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList) : mm(q));
});
const fireInstall = (page: Page) => page.evaluate(() => {
  const e = new Event('beforeinstallprompt', { cancelable: true }) as Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };
  e.prompt = () => Promise.resolve(); e.userChoice = Promise.resolve({ outcome: 'dismissed' });
  window.dispatchEvent(e);
});
const check = (m: Awaited<ReturnType<typeof measure>>, label: string) => {
  expect.soft(m.scroll, `${label} không cuộn`).toBeLessThanOrEqual(0);
  for (const b of m.buttons) { expect.soft(Math.min(b.w, b.h), `${label} ${b.t} ≥44`).toBeGreaterThanOrEqual(44); expect.soft(b.inside).toBe(true); }
  expect.soft(m.minGap ?? 99, `${label} nút không che chân`).toBeGreaterThanOrEqual(0);
};

for (const v of SIZES) {
  test(`MC-1/2 ${v.w}x${v.h}: khung tĩnh sau 5 s, 1 nút không che chân`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: v.w, height: v.h });
    await ready(page, v.sa);
    await shot(page, `MC1-${v.w}x${v.h}`);
    const m = await measure(page);
    log(`MC-1/2 ${v.w}x${v.h}`, { m, errors });
    expect(m.buttons.map((b) => b.t)).toEqual(['Bắt đầu']);
    check(m, `${v.w}`);
    expect(errors).toEqual([]);
  });
  for (const kind of ['thoat', 'cai'] as const) {
    test(`MC-3 ${kind} ${v.w}x${v.h}: 2 nút, khung dời lên`, async ({ page }) => {
      await page.setViewportSize({ width: v.w, height: v.h });
      if (kind === 'thoat') await fakeStandalone(page);
      await ready(page, v.sa);
      if (kind === 'cai') { await fireInstall(page); await page.waitForTimeout(1500); }
      await shot(page, `MC3-${kind}-${v.w}x${v.h}`);
      const m = await measure(page);
      const n = await page.locator('.splash-actions button').count();
      log(`MC-3 ${kind} ${v.w}x${v.h}`, { n, m });
      expect(n).toBe(2);
      check(m, `${kind} ${v.w}`);
    });
  }
}

test('MC-4: mọi kiểu (đã cài / chưa cài / có lời mời cài / iPad iOS) không quá 2 nút', async ({ browser }) => {
  const iPadUA = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
  const out: Record<string, string[]> = {};
  for (const [name, standalone, install, ios] of [['web', false, false, false], ['cài + lời mời', true, true, false], ['web + lời mời', false, true, false], ['iPad tab', false, false, true], ['iPad đã cài + lời mời', true, true, true]] as const) {
    const ctx = await browser.newContext({ baseURL: test.info().project.use.baseURL, viewport: { width: 1024, height: 768 }, ...(ios ? { userAgent: iPadUA, hasTouch: true } : {}) });
    const page = await ctx.newPage();
    if (standalone) await fakeStandalone(page);
    await ready(page, '', 2000);
    if (install) { await fireInstall(page); await page.waitForTimeout(1200); }
    out[name] = await page.locator('.splash-actions button').allInnerTexts();
    await shot(page, `MC4-${name.replace(/[^a-zA-Z]+/g, '-')}`);
    await ctx.close();
  }
  log('MC-4', out);
  for (const v of Object.values(out)) expect(v.length).toBeLessThanOrEqual(2);
});

for (const v of SIZES.slice(0, 2)) {
  test(`MC-5 giảm chuyển động ${v.w}x${v.h}: khung tĩnh, 2 ảnh cách 5 s giống nhau, Bắt đầu vào ngay`, async ({ page }) => {
    await page.setViewportSize({ width: v.w, height: v.h });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ready(page, v.sa, 10_000);
    const c1 = await page.locator('canvas.splash-art').evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    const s1 = await page.screenshot({ path: `${OUT}/MC5-${v.w}-10s.png` });
    await page.waitForTimeout(5000);
    const c2 = await page.locator('canvas.splash-art').evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    const s2 = await page.screenshot({ path: `${OUT}/MC5-${v.w}-15s.png` });
    const t = Date.now();
    await page.getByTestId('splash-start').click();
    await expect(page.getByTestId('splash')).toHaveCount(0);
    log(`MC-5 ${v.w}`, { canvasSame: c1 === c2, shotSame: s1.equals(s2), enterMs: Date.now() - t });
    expect(c1 === c2).toBe(true);
  });
}

test('MC-6: chuyển động thường 2 vòng (1024×768), chụp theo mốc + đo khoảng khung', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto(url(''));
  await expect(page.getByTestId('splash-start')).toBeVisible({ timeout: 60_000 });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => { const w = window as unknown as { gaps: number[] }; w.gaps = []; let p = performance.now(); const f = (t: number) => { w.gaps.push(t - p); p = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const t0 = Date.now();
  const at = [1000, 2000, 3000, 4200, 5000, 5900, 6700, 7600, 8400, 9300, 10300, 11600, 12800, 14500, 16900, 17300];
  for (const ms of at) {
    await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
    await shot(page, `MC6-${String(ms).padStart(5, '0')}`);
  }
  const g = await page.evaluate(() => (window as unknown as { gaps: number[] }).gaps);
  const sorted = [...g].sort((a, b) => a - b);
  log('MC-6', { khung: g.length, trungVi: Math.round(sorted[g.length >> 1]!), p95: Math.round(sorted[Math.floor(g.length * 0.95)]!), max: Math.round(sorted.at(-1)!), tren250: g.filter((x) => x > 250).length });
  await app(page, 'return 1;').catch(() => {});
});

test('MC-6b: vào sân — chụp từ lúc tờ ảnh tải xong', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  const got = page.waitForResponse((r) => r.url().includes('splash_cast-3@2x.webp'), { timeout: 120_000 });
  await page.goto(url(''));
  await got;
  const t0 = Date.now();
  for (const ms of [200, 1200, 2200, 4000, 5000]) {
    await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
    await shot(page, `MC6b-${String(ms).padStart(5, '0')}`);
    log('MC-6b', { ms, that: Date.now() - t0 });
  }
});
