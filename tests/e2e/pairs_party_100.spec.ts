// HP-4 (TECH-100-PAIR-LOAD 3.2–3.3): hai máy chơi chung thấy đúng bé của nhau; tải sẵn ở sảnh; chưa tải được thì hình gốc NGHỀ CỦA BẠN.
// 2 trình duyệt ngầm + relay LAN trong tiến trình. Cần cặp mage_f_sua: npm run assets -- --only mage_f_sua
import { existsSync, mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const SHOTS = process.env['SHOTS'] ?? 'test-results/pairs';
mkdirSync(SHOTS, { recursive: true });
const PAIR_FILE = /\/assets\/atlases\/mage_f_sua[^/]*\.(webp|json)/;
const SIZE = { viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

test.skip(!existsSync('public/assets/atlases/hero_pairs.json'), 'chưa xuất hình cặp: npm run assets -- --only mage_f_sua');

const becomePair = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((ok, no) => {
        const open = indexedDB.open('me-cung-anh-sang');
        open.onerror = () => no(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('characters', 'readwrite');
          const cur = tx.objectStore('characters').openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (!c) return;
            c.update({ ...c.value, classId: 'mage', gender: 'female', flags: { ...c.value.flags, 'look:sua': true } });
            c.continue();
          };
          tx.oncomplete = () => (open.result.close(), ok());
        };
      }),
  );

async function player(browser: Browser, port: number, name: string, opts: { pair?: boolean; before?: (p: Page) => Promise<unknown> } = {}) {
  const ctx = await browser.newContext(SIZE);
  const page = await ctx.newPage();
  const errs: string[] = [];
  const asked: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('request', (r) => PAIR_FILE.test(r.url()) && asked.push(r.url()));
  await skipTutorials(page);
  await page.goto('/?res=2');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  if (opts.pair) await becomePair(page);
  await opts.before?.(page);
  await page.goto(`/?res=2&lobby&lan=127.0.0.1:${port}`);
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

test('hai máy thấy đúng bé của nhau, cặp của bạn tải ngay ở sảnh', async ({ browser }) => {
  test.setTimeout(900_000);
  const relay = await startLanServer({ port: 0, host: '127.0.0.1' });
  const a = await player(browser, relay.port, 'Bo');
  const b = await player(browser, relay.port, 'Sua', { pair: true });
  await room(a.page, b.page);
  await expect.poll(() => a.asked.length, { timeout: 60_000 }).toBeGreaterThanOrEqual(4); // tải sẵn khi còn ở sảnh
  await go(a.page, b.page);
  await expect.poll(() => keys(a.page), { timeout: 60_000 }).toEqual(['guardian_m-0', 'mage_f_sua-0']);
  await expect.poll(() => keys(b.page), { timeout: 60_000 }).toEqual(['guardian_m-0', 'mage_f_sua-0']);
  await a.page.waitForTimeout(1500);
  await a.page.screenshot({ path: `${SHOTS}/4-may-chu-thay-ban.png` });
  await b.page.screenshot({ path: `${SHOTS}/5-may-ban.png` });
  // Chủ phòng rời: bạn lên làm chủ, hình mình giữ nguyên, không lỗi.
  await a.ctx.close();
  await b.page.waitForTimeout(20_000);
  expect((await keys(b.page))[1]).toBe('mage_f_sua-0');
  expect([...a.errs, ...b.errs]).toEqual([]);
  await b.ctx.close();
  await relay.close();
});

test('chặn tệp cặp ở máy bạn: thấy nghề CỦA BẠN (không phải hình mình), mở mạng kịp thì thay tại chỗ', async ({ browser }) => {
  test.setTimeout(900_000);
  const relay = await startLanServer({ port: 0, host: '127.0.0.1' });
  let release = () => {};
  const gate = new Promise<void>((ok) => (release = ok));
  const a = await player(browser, relay.port, 'Bo', {
    before: (p) =>
      p.route(PAIR_FILE, async (r) => {
        await gate;
        await r.continue();
      }),
  });
  const b = await player(browser, relay.port, 'Sua', { pair: true });
  await room(a.page, b.page);
  await go(a.page, b.page);
  await expect.poll(() => keys(a.page), { timeout: 60_000 }).toEqual(['guardian_m-0', 'mage_f-0']);
  await a.page.screenshot({ path: `${SHOTS}/6-chua-tai-duoc-hinh-nghe-cua-ban.png` });
  release();
  await expect.poll(() => keys(a.page), { timeout: 90_000 }).toEqual(['guardian_m-0', 'mage_f_sua-0']);
  expect([...a.errs, ...b.errs]).toEqual([]);
  await a.ctx.close();
  await b.ctx.close();
  await relay.close();
});
