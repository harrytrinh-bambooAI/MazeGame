// K-260101-168: hình nghề thêm sau chỉ tải khi có bé nghề đó; chưa tải được thì hiện đường lùi (không khối màu, không đứng game).
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const SHOTS = process.env['SHOTS'] ?? 'test-results/late-class';
mkdirSync(SHOTS, { recursive: true });
const LATE_FILE = /\/assets\/atlases\/((assassin|alchemist|beastmaster)_[mf]-|beasts-|fx_beastmaster-)/;
const SIZE = { viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

/** Bé đầu tiên đổi sang `classId` nữ, chưa chọn bé (sửa thẳng bản lưu). */
const becomeClass = (page: Page, classId: string) =>
  page.evaluate(
    (classId) =>
      new Promise<void>((ok, no) => {
        const open = indexedDB.open('me-cung-anh-sang');
        open.onerror = () => no(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('characters', 'readwrite');
          const cur = tx.objectStore('characters').openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (!c) return;
            const flags = Object.fromEntries(Object.entries(c.value.flags as Record<string, true>).filter(([k]) => !k.startsWith('look:')));
            c.update({ ...c.value, classId, gender: 'female', flags });
            c.continue();
          };
          tx.oncomplete = () => (open.result.close(), ok());
        };
      }),
    classId,
  );
async function player(browser: Browser, port: number, name: string, opts: { cls?: string; before?: (p: Page) => Promise<unknown> } = {}) {
  const ctx = await browser.newContext(SIZE);
  const page = await ctx.newPage();
  const errs: string[] = [];
  const asked: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('request', (r) => LATE_FILE.test(r.url()) && asked.push(r.url()));
  await skipTutorials(page);
  await page.goto('/?res=2&cls2=0&cls3=0&cls4=0'); // 1.0.0 mở nghề mặc định: đóng cờ để màn tạo bé không kéo hình nghề mới
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  if (opts.cls) await becomeClass(page, opts.cls);
  await opts.before?.(page);
  await page.goto(`/?res=2&cls3&cls4&lobby&lan=127.0.0.1:${port}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
  await expect(async () => {
    if (await page.getByTestId('net-pick-lan').isVisible()) await page.getByTestId('net-pick-lan').click();
    await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 90_000 });
  return { ctx, page, errs, asked };
}

async function room(a: Page, b: Page) {
  await a.getByTestId('lobby-create').click();
  await a.getByTestId('create-ok').click();
  await expect(a.getByTestId('lobby-code')).toBeVisible();
  const code = (await a.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await b.getByTestId(`room-card-${code}`).click();
  await expect(a.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 20_000 });
}
async function go(a: Page, b: Page) {
  await a.getByTestId('lobby-start').click();
  for (const p of [a, b]) await p.waitForFunction(() => !!window.__mca?.maze() && window.__mca.maze()!.world.heroes.length === 2, null, { timeout: 180_000 });
}
const keys = (page: Page) =>
  page.evaluate(() => (window.__mca?.maze() as unknown as { heroViews: { sprite: { texture: { key: string } } }[] } | null)?.heroViews.map((v) => v.sprite.texture.key) ?? []);

/** Giữ mọi tệp hình nghề thêm sau cho tới khi gọi hàm trả về. */
const hold = async (page: Page) => {
  let release = () => {};
  const gate = new Promise<void>((ok) => (release = ok));
  await page.route(LATE_FILE, async (r) => {
    await gate;
    await r.continue();
  });
  return () => release();
};

for (const classId of ['beastmaster', 'alchemist']) {
  test(`chơi chung: máy nghề cũ chỉ tải hình ${classId} khi có bạn; chưa tải được thì vẫn vào ván`, async ({ browser }) => {
    test.setTimeout(600_000);
    const relay = await startLanServer({ port: 0, host: '127.0.0.1' });
    let release = () => {};
    const a = await player(browser, relay.port, 'Bo', { before: async (p) => (release = await hold(p)) });
    expect(a.asked).toEqual([]);
    const b = await player(browser, relay.port, 'Sua', { cls: classId });
    await room(a.page, b.page);
    await expect.poll(() => a.asked.length, { timeout: 60_000 }).toBeGreaterThan(0); // xin ngay ở sảnh
    await a.page.screenshot({ path: `${SHOTS}/${classId}-1-sanh-chua-tai.png` });
    await go(a.page, b.page);
    await expect.poll(() => keys(a.page), { timeout: 60_000 }).toEqual(['guardian_m-0', 'guardian_m-0']);
    await a.page.screenshot({ path: `${SHOTS}/${classId}-2-van-chua-tai.png` });
    release();
    await expect.poll(() => keys(a.page), { timeout: 120_000 }).toEqual(['guardian_m-0', `${classId}_f-0`]);
    await a.page.waitForTimeout(1500);
    await a.page.screenshot({ path: `${SHOTS}/${classId}-3-van-da-tai.png` });
    expect([...a.errs, ...b.errs]).toEqual([]);
    await a.ctx.close();
    await b.ctx.close();
    await relay.close();
  });
}

const village = async (page: Page) => {
  await page.waitForFunction(() => !!window.__mca?.app.store.get().characters.length, null, { timeout: 120_000 });
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.enterVillage(app.store.get().characters[0]!.id);
  });
  await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'village', null, { timeout: 120_000 });
};

test('Làng: bé Gọi Thú mà tệp chưa tải được thì vẽ hình lùi; tải được thì đúng bé', async ({ page }) => {
  test.setTimeout(600_000);
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.setViewportSize(SIZE.viewport);
  await skipTutorials(page);
  await page.goto('/?res=2');
  await page.getByTestId('register-name').fill('Kem');
  await submitCreate(page);
  await waitForMaze(page);
  await becomeClass(page, 'beastmaster');
  await page.route(LATE_FILE, (r) => r.abort());
  await page.reload();
  await village(page);
  expect(await keys(page)).toEqual(['guardian_f-0']);
  await page.screenshot({ path: `${SHOTS}/lang-1-chua-tai.png` });
  await page.unroute(LATE_FILE);
  await village(page);
  await expect.poll(() => keys(page), { timeout: 120_000 }).toEqual(['beastmaster_f-0']);
  await page.screenshot({ path: `${SHOTS}/lang-2-da-tai.png` });
  expect(errs).toEqual([]);
});
