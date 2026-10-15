import { expect, type Page } from '@playwright/test';

/** Tạo nhân vật Hộ vệ chỉ bằng bàn phím (CORE-01) và vào màn đầu. */
export async function newGameByKeyboard(page: Page, name = 'Bao') {
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  await expect(page.locator('.class-card').first()).toBeFocused(); // giao diện tự focus sau khi vẽ
  await page.keyboard.press('Enter'); // chọn Hộ vệ
  await page.keyboard.press('ArrowDown'); // Nam
  await page.keyboard.press('ArrowDown'); // Nữ
  await page.keyboard.press('ArrowDown'); // ô tên
  await page.keyboard.type(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
}

export async function waitForMaze(page: Page) {
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
}

export const state = (page: Page) =>
  page.evaluate(() => window.__mca!.state() as { screen: string; hero: { hp: number; keys: number; state: string } | null; enemies: number; gold: number; level: number });
