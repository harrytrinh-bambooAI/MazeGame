import { spawn, execFileSync, type ChildProcess } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS } from './helpers';

// UPD-01: PWA đã cài cập nhật lên bản mới không cần gỡ/cài lại, giữ nguyên save.
// Dựng 2 bản build khác nội dung (B = A + dấu bản + sw.js khác), chạy `vite preview` CÙNG một cổng: A → tắt → B.
// Chứng minh: hiện 🔄 → bấm → trang chạy bản B, save còn nguyên; Cài đặt có phiên bản + "Kiểm tra cập nhật"; bố cục điện thoại ngang.
// Ảnh: test-results-touch/app-update-*.png. Cổng preview: PW_UPD_PORT (mặc định PW_PORT + 1).
const PORT = Number(process.env['PW_UPD_PORT'] ?? Number(process.env['PW_PORT'] ?? 5199) + 1);
const ORIGIN = `http://localhost:${PORT}`;
const ROOT = process.cwd();
let tmp = '';
let server: ChildProcess | null = null;

const dirOf = (v: 'a' | 'b') => join(tmp, v);

async function serve(v: 'a' | 'b') {
  stop();
  server = spawn('npx', ['vite', 'preview', '--outDir', dirOf(v), '--port', String(PORT), '--strictPort', '--host', 'localhost'], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${ORIGIN}/sw.js`);
      if (r.ok && (await r.text()).includes('mca-')) return;
    } catch {
      /* chưa lên */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('vite preview không lên');
}
function stop() {
  if (server?.pid) {
    try {
      process.kill(-server.pid);
    } catch {
      server.kill();
    }
  }
  server = null;
}
const marker = (v: string) => `<meta name="mca-build" content="${v}">`;
/** Toàn bộ save: mọi bản ghi của mọi IndexedDB (nơi game lưu nhân vật) + khoá localStorage `mca.*` trừ cờ offline/cài đặt. */
const dumpSave = (page: Page) =>
  page.evaluate(async () => {
    const out: Record<string, unknown> = {};
    for (const info of await indexedDB.databases()) {
      if (!info.name || info.name === 'mca-sessionlog') continue; // nhật ký phiên chơi: đổi theo mỗi lần mở, không phải save
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const r = indexedDB.open(info.name!);
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      for (const store of Array.from(db.objectStoreNames)) {
        if (store === 'backups') continue; // bản sao lưu tự động (tạo trễ lúc khởi động) — không phải save
        out[`idb:${info.name}/${store}`] = await new Promise((res, rej) => {
          const r = db.transaction(store).objectStore(store).getAll();
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        });
      }
      db.close();
    }
    for (const [k, v] of Object.entries(localStorage)) if (k.startsWith('mca.') && !/offline|settings|playtest/.test(k)) out[`ls:${k}`] = v;
    return out;
  });
const buildOf = (page: Page) => page.evaluate(() => document.querySelector('meta[name=mca-build]')?.getAttribute('content')).catch(() => null); // đang tải lại trang → chưa biết

test.describe.configure({ mode: 'serial' });
test.beforeAll(async () => {
  test.setTimeout(240_000);
  tmp = mkdtempSync(join(tmpdir(), 'mca-upd-'));
  execFileSync('npx', ['vite', 'build', '--outDir', dirOf('a'), '--emptyOutDir'], { cwd: ROOT, stdio: 'ignore' });
  cpSync(dirOf('a'), dirOf('b'), { recursive: true });
  for (const v of ['a', 'b'] as const) {
    const idx = join(dirOf(v), 'index.html');
    writeFileSync(idx, readFileSync(idx, 'utf8').replace('<head>', `<head>${marker(v.toUpperCase())}`));
  }
  // Bản B: service worker khác phiên bản (như một lần phát hành mới).
  const swB = join(dirOf('b'), 'sw.js');
  expect(readFileSync(swB, 'utf8')).toMatch(/const VERSION = "[^"]*"/);
  writeFileSync(swB, readFileSync(swB, 'utf8').replace(/const VERSION = "[^"]*"/, 'const VERSION = "bbbbbbbbbbbb"'));
  mkdirSync('test-results-touch', { recursive: true });
});
test.afterAll(() => {
  stop();
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

const box44 = async (page: Page, tid: string) => {
  const b = (await page.getByTestId(tid).boundingBox())!;
  expect(b.width, `${tid} rộng`).toBeGreaterThanOrEqual(44);
  expect(b.height, `${tid} cao`).toBeGreaterThanOrEqual(44);
  return b;
};

for (const vp of [{ w: 667, h: 375 }, { w: 932, h: 430 }]) {
  test(`UPD-01 · ${vp.w}x${vp.h}: bản A → bản B tự cập nhật ở màn tiêu đề, save còn nguyên, Cài đặt có phiên bản`, async ({ browser }) => {
    test.setTimeout(180_000);
    await serve('a');
    const ctx = await browser.newContext({ baseURL: ORIGIN, viewport: { width: vp.w, height: vp.h }, hasTouch: true });
    await ctx.addInitScript((ids) => {
      if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    }, ALL_TUTORIALS);
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    // Bản A: tạo nhân vật (save), đợi service worker nắm quyền điều khiển.
    await page.goto('/?res=1');
    await page.getByTestId('register-name').fill('Bao');
    await page.getByTestId('start').tap();
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 30_000 }).toBe(true);
    await page.waitForTimeout(1500); // đợi lưu
    await page.goto('/?res=1');
    expect(await buildOf(page)).toBe('A');
    await expect(page.getByTestId('update-chip')).toHaveCount(0);
    const before = await dumpSave(page);
    expect(JSON.stringify(before), 'save có nhân vật Bao').toContain('Bao');

    // Cài đặt (bản A, chưa có bản mới): có phiên bản + nút kiểm tra; bấm → "đã mới nhất" (✓).
    const openSettings = async () => {
      await page.getByRole('button', { name: 'Cài đặt' }).first().tap();
      const adv = page.getByTestId('settings-tab-adv');
      if (await adv.count()) await adv.tap();
    };
    await openSettings();
    await expect(page.getByTestId('app-version')).toContainText('Phiên bản');
    const chk = await box44(page, 'update-check');
    expect(chk.x + chk.width).toBeLessThanOrEqual(vp.w);
    await page.getByTestId('update-check').tap();
    await expect(page.getByTestId('update-status')).toHaveAttribute('data-status', 'latest', { timeout: 20_000 });
    await expect(page.getByTestId('update-status')).toHaveText('✓');
    await page.screenshot({ path: `test-results-touch/app-update-${vp.w}-settings-latest.png` });
    await page.getByTestId('settings-close').tap();

    // Phát hành bản B (cùng cổng): tắt A, bật B. Đang ở màn tiêu đề → B-293: tự lên bản B, không cần bấm 🔄 (save còn nguyên).
    await serve('b');
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
    await expect.poll(() => buildOf(page), { timeout: 40_000 }).toBe('B');
    await expect(page.getByTestId('update-chip')).toHaveCount(0);
    expect(await dumpSave(page), 'save giữ nguyên sau cập nhật').toEqual(before);
    await expect(page.getByText('Bao').first()).toBeVisible();
    // Số phiên bản hiện ở màn tiêu đề (để so hai máy).
    await expect(page.locator('.app-version').first()).toContainText('Phiên bản');
    await page.screenshot({ path: `test-results-touch/app-update-${vp.w}-auto.png` });
    expect(await page.evaluate(() => fetch('sw.js').then((r) => r.text()).then((t) => t.includes('bbbbbbbbbbbb')))).toBe(true);
    expect(errors).toEqual([]);
    await ctx.close();
    stop();
  });
}

test('UPD-01 · đang trong ván không tải lại; về màn tiêu đề mới tự lên bản mới', async ({ browser }) => {
  test.setTimeout(120_000);
  await serve('a');
  const ctx = await browser.newContext({ baseURL: ORIGIN, viewport: { width: 667, height: 375 }, hasTouch: true, reducedMotion: 'reduce' });
  await ctx.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
  }, ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bao');
  await page.getByTestId('start').tap();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 30_000 }).toBe(true);
  await serve('b');
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
  await page.waitForTimeout(4000);
  // Đang chơi (màn mê cung): có bản chờ nhưng KHÔNG hiện nút và KHÔNG tải lại (B-293).
  await expect(page.getByTestId('update-chip')).toHaveCount(0);
  await page.waitForTimeout(3000);
  expect(await buildOf(page)).toBe('A');
  await expect(page.locator('canvas').first(), 'vẫn trong ván').toBeVisible();
  // Về màn tiêu đề (tải trang mới): bản chờ tự áp dụng.
  await page.goto('/?res=1');
  await expect.poll(() => buildOf(page), { timeout: 40_000 }).toBe('B');
  await ctx.close();
  stop();
});

// R1 + R6 (REVIEW-UPD-01): có bản chờ nhưng đang ở sảnh chơi cùng → không có 🔄; Cài đặt mở từ tạm dừng giữa ván → nút Cập nhật khoá.
// (c) offline sau 🔄: logic cache của sw kiểm bằng unit `src/app/swCache.test.ts` (e2e offline không ổn định).
test('UPD-02 · bản chờ: sảnh chơi cùng không có 🔄; Cài đặt từ tạm dừng khoá Cập nhật', async ({ browser }) => {
  test.setTimeout(180_000);
  await serve('a');
  const ctx = await browser.newContext({ baseURL: ORIGIN, viewport: { width: 667, height: 375 }, hasTouch: true });
  await ctx.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bao');
  await page.getByTestId('start').tap();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 30_000 }).toBe(true);
  await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 }); // đã vào mê cung
  await page.waitForTimeout(3000);
  await serve('b');
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
  await page.waitForTimeout(4000);

  // (b) tạm dừng giữa ván → Cài đặt → nút Cập nhật khoá (có bản chờ).
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Cài đặt' }).first().tap();
  const adv = page.getByTestId('settings-tab-adv');
  if (await adv.count()) await adv.tap();
  await expect(page.getByTestId('update-apply')).toBeDisabled({ timeout: 20_000 });
  await page.screenshot({ path: 'test-results-touch/app-update-paused-settings-locked.png' });
  await page.getByTestId('settings-close').tap();

  // (a) về màn chính: B-293 tự lên bản mới (🔄 chỉ còn ở Hành trình; chặn khi ở sảnh kiểm bằng unit canShowUpdateChip).
  await page.goto('/?res=1');
  await expect.poll(() => buildOf(page), { timeout: 40_000 }).toBe('B');
  await ctx.close();
  stop();
});

// B-293 (Ben soát): tự áp dụng bản mới KHÔNG được chạy khi đang chơi chung (sảnh, app.party, lobbySess) và KHÔNG được ẩn 🔄 ở nơi không tự tải lại.
type AppHook = { __mca: { app: { party?: unknown; lobbySess?: unknown; store: { set(p: object): void }; openJourneys(): void } } };
async function titleWithSw(browser: import('@playwright/test').Browser, extra: { reducedMotion?: 'reduce' } = {}) {
  await serve('a');
  const ctx = await browser.newContext({ baseURL: ORIGIN, viewport: { width: 667, height: 375 }, hasTouch: true, ...extra });
  await ctx.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/?res=1&dev');
  await page.getByTestId('register-name').fill('Bao');
  await page.getByTestId('start').tap();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 30_000 }).toBe(true);
  await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(2000);
  await page.goto('/?res=1&dev'); // màn tiêu đề, đã có SW điều khiển
  await expect(page.getByTestId('open-lobby')).toBeVisible({ timeout: 30_000 });
  return { ctx, page };
}
const releaseB = async (page: Page) => {
  await serve('b');
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
};

test('UPD-03 · sảnh chơi chung đang mở: không có 🔄, không tự tải lại', async ({ browser }) => {
  test.setTimeout(150_000);
  const { ctx, page } = await titleWithSw(browser);
  await page.getByTestId('open-lobby').tap();
  await expect(page.getByTestId('net-pick-internet')).toBeVisible({ timeout: 20_000 });
  await releaseB(page);
  await page.waitForTimeout(8000);
  expect(await buildOf(page)).toBe('A');
  await expect(page.getByTestId('update-chip')).toHaveCount(0);
  await ctx.close();
  stop();
});

for (const flag of ['party', 'lobbySess'] as const) {
  test(`UPD-03 · đang giữ ${flag} (chơi chung): sang màn base/tiêu đề không tự tải lại`, async ({ browser }) => {
    test.setTimeout(150_000);
    const { ctx, page } = await titleWithSw(browser);
    await page.evaluate((f) => { const sess = new Proxy({ room: { members: [] }, onApp: () => () => undefined, sendApp: () => false }, { get: (t, k) => (k in t ? (t as Record<string | symbol, unknown>)[k] : () => () => undefined) }); (window as unknown as AppHook).__mca.app[f] = f === 'party' ? { session: sess } : sess; (window as unknown as AppHook).__mca.app.store.set({ screen: 'base' }); }, flag);
    await releaseB(page);
    await page.waitForTimeout(8000);
    expect(await buildOf(page), `${flag} còn giữ → không tải lại`).toBe('A');
    await ctx.close();
    stop();
  });
}

test('UPD-03 · Hành trình (không tự tải lại): 🔄 ≥ 44 px và không đập khi giảm chuyển động', async ({ browser }) => {
  test.setTimeout(150_000);
  const { ctx, page } = await titleWithSw(browser, { reducedMotion: 'reduce' });
  await page.evaluate(() => (window as unknown as AppHook).__mca.app.openJourneys());
  await releaseB(page);
  await expect(page.getByTestId('update-chip')).toBeVisible({ timeout: 30_000 });
  const b = (await page.getByTestId('update-chip').boundingBox())!;
  expect(b.width).toBeGreaterThanOrEqual(44);
  expect(b.height).toBeGreaterThanOrEqual(44);
  expect(await page.getByTestId('update-chip').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  expect(await buildOf(page)).toBe('A');
  await ctx.close();
  stop();
});
