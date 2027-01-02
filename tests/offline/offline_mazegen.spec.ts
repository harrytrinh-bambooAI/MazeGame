import { expect, test, type Page } from '@playwright/test';
import { submitCreate } from '../e2e/helpers';

// B14 · worker sinh mê cung KHÔNG nằm trong danh sách lưu sẵn của sw.js (cài PWA nhẹ hơn ~120 kB gzip).
// Offline chưa có worker → dựng đồng bộ (cùng kết quả); có mạng tải worker một lần → SW lưu lại, lần sau offline vẫn dùng worker.
const gen = (page: Page, levelId: string) =>
  page.evaluate(async (id) => {
    const ok = await window.__mca!.load(id);
    const w = window.__mca!.maze()?.world;
    return { ok, t: window.__mca!.mazeGen(), level: w?.level.id ?? null, tiles: w ? w.grid.tiles.length : 0 };
  }, levelId);

async function enter(page: Page, name: string) {
  await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('register-name')).toBeFocused();
  await page.keyboard.type(name);
  await submitCreate(page);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world, null, { timeout: 30_000 });
}

test('OFFLINE · B14: worker sinh mê cung không lưu sẵn; offline vẫn vào mê cung sinh (đồng bộ), có mạng thì worker được lưu lúc chạy', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?dev');
  await expect(page.getByText('chơi được cả khi không có mạng')).toBeVisible({ timeout: 120_000 });
  const sw = await page.evaluate(() => fetch('sw.js').then((r) => r.text()));
  const shell = JSON.parse(/const SHELL = (\[.*?\]);/s.exec(sw)![1]!) as string[];
  expect(shell.some((f) => /mazeGen\.worker/.test(f))).toBe(false);
  expect(shell.some((f) => /^build\/index-.*\.js$/.test(f))).toBe(true);
  console.log('B14 precache', shell.length, 'tệp');
  // Lần 2 có mạng (SW đã điều khiển trang) → chunk hook test được lưu lúc chạy; chưa vào mê cung sinh → chưa có worker.
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller && !!window.__mca, null, { timeout: 30_000 });
  const cachedWorker = () => page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).some((r) => /mazeGen\.worker/.test(r.url))))).some(Boolean));
  expect(await cachedWorker()).toBe(false);

  await context.setOffline(true);
  await page.reload();
  await enter(page, 'Offline');
  const a = await gen(page, 'gen:forest:m07');
  expect(a.ok).toBe(true);
  expect(a.level).toBe('gen:forest:m07');
  expect(a.tiles).toBeGreaterThan(0);
  expect(a.t).toMatchObject({ levelId: 'gen:forest:m07', via: 'sync' });
  await page.screenshot({ path: 'test-results/offline-mazegen-sync.png' });

  // Có mạng: worker tải một lần → SW lưu → offline lần sau vẫn chạy worker.
  await context.setOffline(false);
  const b = await gen(page, 'gen:forest:m08');
  expect(b.t).toMatchObject({ via: 'sync' }); // worker hỏng ở phiên này → giữ đồng bộ tới lần tải trang sau
  await page.reload();
  await page.waitForFunction(() => (window.__mca?.app.store.get().characters.length ?? 0) > 0, null, { timeout: 30_000 }); // bản lưu đã nạp
  const c = await gen(page, 'gen:forest:m08');
  expect(c.t).toMatchObject({ via: 'worker' });
  expect(await cachedWorker()).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => (window.__mca?.app.store.get().characters.length ?? 0) > 0, null, { timeout: 30_000 }); // bản lưu đã nạp
  const d = await gen(page, 'gen:forest:m09');
  expect(d.ok).toBe(true);
  expect(d.t).toMatchObject({ levelId: 'gen:forest:m09', via: 'worker' });
  expect(errors).toEqual([]);
});
