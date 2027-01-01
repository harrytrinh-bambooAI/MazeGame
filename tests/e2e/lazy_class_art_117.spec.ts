// K-260101-117: hình Bệ Đổi Nghề + bù nhìn Phòng Thử chỉ tải khi cờ bật và bé tới nơi; chưa tới thì không khối màu, không lỗi.
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(900_000);
const SHOTS = process.env['SHOT_DIR'];
const LAZY = /\/(props_class|icons_portraits_pairs)[^/]*\.(png|json)/;
const app = (page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`);
const maze = (page: Page, cond: string) => page.waitForFunction(`window.__mca.maze()?.world.level.id ${cond} && window.__mca.maze()?.world?.tick > 5`, undefined, { timeout: 300_000 });
/** Texture của mọi sprite đứng ở Bệ / bù nhìn, và mọi khối thay thế đang vẽ. */
const drawn = (page: Page) =>
  page.evaluate(() => (window.__mca!.maze() as unknown as { children: { list: { visible: boolean; texture?: { key: string } }[] } }).children.list.flatMap((o) => (o.visible && o.texture ? [o.texture.key] : [])));

test('cờ tắt: không hỏi tệp nào; cờ bật + chặn mạng: không khối màu; có mạng lại thì hiện', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const asked: string[] = [];
  page.on('request', (r) => LAZY.test(r.url()) && asked.push(r.url()));
  await newGameByKeyboard(page, 'Bao', { query: '&dev&res=2' });
  await waitForMaze(page);
  await app(page, 'await app.endMaze(); await app.enterVillage(app.store.get().charId)');
  await maze(page, "=== 'village'");
  await page.waitForTimeout(2000);
  expect(asked).toEqual([]);

  await page.route(LAZY, (r) => r.abort());
  await app(page, `(await import('/src/domain/commands/heroCommands.ts')).HERO_GATE.live = true; app.standAtPad = true; await app.enterVillage(app.store.get().charId)`);
  await maze(page, "=== 'village'");
  await page.waitForTimeout(8000); // qua hết 2 lần thử lại
  expect(await drawn(page)).not.toContain('props_class');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/6-be-chua-toi.png` });
  await app(page, `await app.tryClass('mage')`);
  await maze(page, "!== 'village'");
  await page.waitForTimeout(3000);
  const keys = await drawn(page);
  expect(keys).not.toContain('ph_enemy');
  expect(keys).not.toContain('props_class');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/7-phong-thu-chua-toi.png` });

  await page.unroute(LAZY);
  await app(page, 'await app.endMaze(); app.standAtPad = true; await app.enterVillage(app.store.get().charId)');
  await maze(page, "=== 'village'");
  await expect.poll(() => drawn(page), { timeout: 120_000 }).toContain('props_class');
  await app(page, `await app.tryClass('mage')`);
  await maze(page, "!== 'village'");
  await expect.poll(async () => (await drawn(page)).filter((k) => k === 'props_class').length, { timeout: 60_000 }).toBeGreaterThan(0);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/8-phong-thu-da-toi.png` });
  expect(errs).toEqual([]);
});
