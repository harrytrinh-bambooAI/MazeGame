import { expect, type Page } from '@playwright/test';

/** Tạo nhân vật Hộ vệ chỉ bằng bàn phím (CORE-01) và vào màn đầu. */
export const ALL_TUTORIALS = ['move', 'telegraph', 'loot', 'skillK', 'night', 'shop', 'autosell', 'workshop', 'pet'];

/** Đánh dấu đã xem mọi hướng dẫn (test tập trung vào chức năng khác). */
export async function skipTutorials(page: Page) {
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids })), ALL_TUTORIALS);
}

export async function newGameByKeyboard(page: Page, name = 'Bao', opts: { tutorials?: boolean } = {}) {
  if (!opts.tutorials) await skipTutorials(page);
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  await expect(page.locator('.class-card').first()).toBeFocused(); // giao diện tự focus sau khi vẽ
  await page.keyboard.press('Enter'); // chọn Hộ vệ
  // Chỉ dùng bàn phím: ↓ cho tới ô nhập tên (số nút ở giữa có thể đổi khi thêm nghề).
  for (let i = 0; i < 10 && !(await page.locator('input.name').evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press('ArrowDown');
  }
  await page.keyboard.type(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
}

export async function waitForMaze(page: Page) {
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
}

export const state = (page: Page) =>
  page.evaluate(() => window.__mca!.state() as { screen: string; hero: { hp: number; keys: number; state: string } | null; enemies: number; gold: number; level: number });
