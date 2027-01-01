// K-260101-01 A1 · TC-100-6-15: đòn tung ở Làng bằng nghề cũ không thành ⭐ Thuần Thục của nghề mới (cảnh Phaser thật đóng SAU khi đổi nghề).
// Cờ HERO_PICK_LIVE vẫn tắt trong mã; bài chỉ mở cổng lệnh ngay trong trang.
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(400_000);
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const village = (page: Page) => page.waitForFunction('window.__mca.maze()?.isVillage && window.__mca.maze()?.world?.tick > 5', undefined, { timeout: 120_000 });

test('đổi nghề ở Làng: ⭐ của nghề mới không tăng', async ({ page }) => {
  await newGameByKeyboard(page, 'Bao');
  await waitForMaze(page);
  await app(page, 'await app.endMaze(); await app.enterVillage(app.store.get().charId)'); // bỏ lượt mở đầu: còn lượt dở thì khoá đổi nghề
  await village(page);
  const mastery = () => app<string[]>(page, 'return Object.keys(app.service.view(app.store.get().charId).character.flags).filter((f) => f.startsWith("mastery:"))');
  expect(await mastery()).toEqual([]);
  await app(page, `(await import('/src/domain/commands/heroCommands.ts')).HERO_GATE.live = true;`);
  // Bé thành Pháp sư trước (TC-100-6-15), rồi mới tung 12 kích hoạt và đổi sang Hộ vệ (`khien_day_len` cần đúng 12).
  expect(await app<boolean>(page, 'return app.changeHero({ classId: "mage", kid: "bo" })')).toBe(true);
  await village(page);
  await app(page, 'window.__mca.maze().engHits = 12;');
  expect(await app<boolean>(page, 'return app.changeHero({ classId: "guardian" })')).toBe(true);
  await village(page);
  await page.waitForTimeout(3000); // lệnh ghi ⭐ (nếu có) chạy sau khi cảnh cũ đóng
  expect(await app(page, 'return app.service.view(app.store.get().charId).character.classId')).toBe('guardian');
  expect(await mastery()).toEqual([]);

  // Đối chứng: không đổi nghề thì cảnh đóng vẫn ghi ⭐ như cũ.
  await app(page, 'window.__mca.maze().engHits = 12; await app.enterVillage(app.store.get().charId);');
  await expect.poll(async () => (await mastery()).length, { timeout: 60_000 }).toBeGreaterThan(0);
});
