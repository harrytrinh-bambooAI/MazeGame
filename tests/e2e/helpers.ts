import { expect, type Page } from '@playwright/test';

/** Tạo nhân vật Hộ vệ chỉ bằng bàn phím (CORE-01) và vào màn đầu. */
export const ALL_TUTORIALS = [
  'move', 'telegraph', 'loot', 'skillK', 'night', 'shop', 'autosell', 'workshop', 'pet',
  'hazard', 'bridge', 'lightchain', 'conveyor', 'fogLamp', 'rotor', 'sequence', 'spawner', 'anchor', 'pistonLever', 'rotroom', 'minecart', 'skillPages', 'variantBook', 'runeSlot', 'layers', 'station', 'collection', 'partyHelp', 'partyRevive',
];

/** Đánh dấu đã xem mọi hướng dẫn (test tập trung vào chức năng khác). */
export async function skipTutorials(page: Page) {
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
}

export async function newGameByKeyboard(page: Page, name = 'Bao', opts: { tutorials?: boolean; query?: string } = {}) {
  if (!opts.tutorials) await skipTutorials(page);
  await page.goto(`/?res=1${opts.query ?? ''}`);
  // Lần tải đầu vite còn biên dịch: chờ đúng trạng thái (heading hiện), không dựa 5 s mặc định khi máy tải cao.
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 30_000 });
  // Đăng ký chỉ cần tên: ô tên tự focus, nghề mặc định Hộ vệ → gõ tên, Enter.
  await expect(page.getByTestId('register-name')).toBeFocused();
  await page.keyboard.type(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
}

export async function waitForMaze(page: Page) {
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
}

export const state = (page: Page) =>
  page.evaluate(() => window.__mca!.state() as { screen: string; hero: { hp: number; keys: number; state: string } | null; enemies: number; gold: number; level: number });
