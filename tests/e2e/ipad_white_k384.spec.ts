import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

// K-251229-384: màn trắng trên iPad (WebKit). Bắt pageerror + console, chạy 3 nghề (Sữa/Bơ/Kem) × 4 khổ.
const UA_IPAD = process.env.K384_UA === 'mac' ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15' : 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const SIZES = [
  { id: 'ipad-land', w: 1180, h: 820, ipad: true, dpr: 2, port: false },
  { id: 'ipad-port', w: 1180, h: 820, ipad: true, dpr: 2, port: true }, // vào ngang rồi xoay dọc 820×1180
  { id: 'ip-667', w: 667, h: 375, ipad: false, dpr: 3, port: false },
  { id: 'ip-932', w: 932, h: 430, ipad: false, dpr: 3, port: false },
] as const;
const CLASSES = [
  { id: 'guardian', name: 'Sua' },
  { id: 'ranger', name: 'Bo' },
  { id: 'mage', name: 'Kem' },
] as const;

test.use({ browserName: 'webkit', hasTouch: true });

for (const s of SIZES) {
  for (const c of CLASSES) {
    test(`webkit ${s.id} · ${c.id}: vào làng + map, 0 pageerror`, async ({ browser }) => {
      const ctx = await browser.newContext({
        viewport: { width: s.w, height: s.h },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: s.dpr,
        userAgent: s.ipad ? UA_IPAD : undefined,
      });
      const page: Page = await ctx.newPage();
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
      page.on('response', (r) => { if (r.status() >= 400) errs.push(`http ${r.status()}: ${r.url()}`); });
      page.on('requestfailed', (r) => errs.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`));
      await page.addInitScript((ids) => {
        localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
        localStorage.setItem('mca.partyGuide.seen', '1');
      }, ALL_TUTORIALS);
      await page.goto('/');
      await expect(page.getByTestId('register-name')).toBeVisible();
      await page.getByRole('button', { name: new RegExp(`^${c.id === 'guardian' ? 'Hộ vệ' : c.id === 'ranger' ? 'Xạ thủ' : 'Pháp sư'}`) }).tap().catch(() => undefined);
      await page.getByTestId('register-name').tap();
      await page.keyboard.type(c.name);
      await page.getByTestId('start').tap();
      // Bản build không có window.__mca: chờ HUD (nút Balo) + canvas thay vì hook test.
      await expect(page.getByText('Balo').first()).toBeVisible({ timeout: 30_000 });
      await expect(page.locator('canvas').first()).toBeVisible();
      await page.waitForTimeout(1500);
      if (s.port) { await page.setViewportSize({ width: s.h, height: s.w }); await page.waitForTimeout(1500); await page.setViewportSize({ width: s.w, height: s.h }); await page.waitForTimeout(1500); }
      const visible = await page.evaluate(() => document.body.innerText.length + document.querySelectorAll('canvas').length);
      expect(visible).toBeGreaterThan(0);
      await page.screenshot({ path: `${process.env.K384_OUT ?? 'test-results'}/${s.id}-${c.id}.png` });
      expect(errs, errs.join('\n')).toEqual([]);
      await ctx.close();
    });
  }
}

// Save "đầy": cấp cao + đồ + cờ, tải lại trang rồi đăng nhập từ danh sách (đường người chơi thật) → làng → map. Chỉ chạy được ở dev (cần window.__mca).
for (const s of SIZES.filter((x) => x.ipad)) {
  for (const c of CLASSES) {
    test(`webkit ${s.id} · ${c.id}: save cấp cao + đồ, tải lại, đăng nhập → làng → map`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, hasTouch: true, isMobile: true, deviceScaleFactor: s.dpr, userAgent: UA_IPAD });
      const page = await ctx.newPage();
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
      await page.addInitScript((ids) => {
        localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
        localStorage.setItem('mca.partyGuide.seen', '1');
      }, ALL_TUTORIALS);
      await page.goto('/');
      await expect(page.getByTestId('register-name')).toBeVisible();
      await page.getByRole('button', { name: new RegExp(`^${c.id === 'guardian' ? 'Hộ vệ' : c.id === 'ranger' ? 'Xạ thủ' : 'Pháp sư'}`) }).tap().catch(() => undefined);
      await page.getByTestId('register-name').tap();
      await page.keyboard.type(c.name);
      await page.getByTestId('start').tap();
      await waitForMaze(page);
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        const charId = app.store.get().charId!;
        for (let i = 0; i < 8; i++) await app.service.dispatch({ type: 'reward.claim', charId, requestId: `k384-${i}`, source: { kind: 'boss', key: `run:k384-${i}`, bossId: 'moss_bear', regionId: 'forest', level: 1 } } as never);
        await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 400_000, flags: ['item:stamp_book', 'boss:moss_bear', 'item:cart_tag', 'deco:mailbox', 'pet_skin:leaf'] } as never);
        await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] } as never);
        app.updateSettings({ cheats: true } as never);
        await app.runCheat('level 30');
      });
      await page.waitForTimeout(500);
      await page.reload();
      await expect(page.getByTestId('continue').first()).toBeVisible({ timeout: 20_000 });
      await page.getByTestId('continue').first().tap();
      await page.waitForTimeout(2500);
      if (s.port) { await page.setViewportSize({ width: s.h, height: s.w }); await page.waitForTimeout(1500); await page.setViewportSize({ width: s.w, height: s.h }); await page.waitForTimeout(1500); }
      await page.screenshot({ path: `${process.env.K384_OUT ?? 'test-results'}/rich-${s.id}-${c.id}.png` });
      const lvl = await page.evaluate(() => window.__mca?.maze()?.world.level.id ?? 'none');
      console.log(`${s.id} ${c.id} level=${lvl}`);
      expect(lvl).not.toBe('none');
      expect(errs, errs.join('\n')).toEqual([]);
      await ctx.close();
    });
  }
}

// Giao diện dựng lỗi → màn báo lỗi bằng icon + nút thử lại (không còn màn trắng).
test('webkit iPad: lỗi dựng giao diện hiện màn báo lỗi, bấm thử lại về lại bình thường', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA_IPAD });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto('/');
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Bo');
  await page.getByTestId('start').tap();
  await waitForMaze(page);
  await page.evaluate(() => {
    const app = window.__mca!.app;
    app.store.set({ screen: 'title', characters: [{ id: 'bad' }] } as never);
  });
  await expect(page.getByTestId('fatal-screen')).toBeVisible();
  await expect(page.getByTestId('fatal-retry')).toBeVisible();
  await page.screenshot({ path: `${process.env.K384_OUT ?? 'test-results'}/fatal-screen.png` });
  await page.getByTestId('fatal-retry').tap();
  await expect(page.getByTestId('continue').first()).toBeVisible({ timeout: 20_000 });
  await ctx.close();
});
