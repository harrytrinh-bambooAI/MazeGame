// Hook test `__mca.setMusicPhase` (TC-M4CASTLE-23-1): ép nhạc ngày/đêm/boss của vùng hiện tại, không cần đánh tới boss.
import { expect, test } from '@playwright/test';
import { ALL_TUTORIALS } from './helpers';

test('setMusicPhase: Lâu Đài ngày 120 → đêm 96 (8 s) → boss 140, null trả lại nhạc tự động', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bơ');
  await page.keyboard.press('Enter'); // thao tác người dùng → mở khoá WebAudio
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
  expect(await page.evaluate(() => window.__mca!.load('gen:sun_moon_castle:e2e', 'ranger', 'music-1'))).toBe(true);
  expect(await page.evaluate(() => window.__mca!.maze()!.world.level.regionId)).toBe('sun_moon_castle');

  const day = await page.evaluate(() => window.__mca!.setMusicPhase('day'));
  expect(day).toMatchObject({ track: 'sun_moon_castle_day', bpm: 120, forced: 'day' });
  const night = await page.evaluate(() => window.__mca!.setMusicPhase('night'));
  expect(night).toMatchObject({ track: 'sun_moon_castle_night', bpm: 96, fadeMs: 8000, forced: 'night' });
  // Giữ pha ép qua nhiều khung (MazeScene không chọn lại bài).
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__mca!.music())).toMatchObject({ track: 'sun_moon_castle_night', forced: 'night' });
  const boss = await page.evaluate(() => window.__mca!.setMusicPhase('boss'));
  expect(boss).toMatchObject({ track: 'sun_moon_castle_boss', bpm: 140, fadeMs: 1500, forced: 'boss' });
  expect(await page.evaluate(() => window.__mca!.music()!.playing)).toBe('sun_moon_castle_boss');
  // Trả về tự động: MazeScene chọn lại nhạc vùng ở khung kế tiếp.
  await page.evaluate(() => window.__mca!.setMusicPhase(null));
  await page.waitForFunction(() => window.__mca!.music()!.track !== 'sun_moon_castle_boss', null, { timeout: 10_000 });
  expect(await page.evaluate(() => window.__mca!.music()!.forced)).toBeNull();
});

test('setMusicPhase boss + GĐ: Thành Cổ GĐ2 thêm guitar, GĐ3 thêm dây + hợp xướng (TC-M4GEAR-24-1)', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bơ');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
  expect(await page.evaluate(() => window.__mca!.load('gen:gear_citadel:e2e', 'ranger', 'music-2'))).toBe(true);

  const s1 = await page.evaluate(() => window.__mca!.setMusicPhase('boss', undefined, 1));
  expect(s1).toMatchObject({ track: 'gear_citadel_boss', bpm: 132, stage: 1, layers: [], forced: 'boss' });
  expect(s1!.instruments).not.toContain('guitar');
  const s2 = await page.evaluate(() => window.__mca!.setMusicPhase('boss', undefined, 2));
  expect(s2).toMatchObject({ stage: 2, layers: [['guitar']] });
  expect(s2!.instruments).toContain('guitar');
  const s3 = await page.evaluate(() => window.__mca!.setMusicPhase('boss', undefined, 3));
  expect(s3).toMatchObject({ stage: 3, layers: [['guitar'], ['strings', 'choir']] });
  expect(s3!.instruments).toEqual(expect.arrayContaining(['guitar', 'strings', 'choir']));
  // GĐ ép giữ qua nhiều khung; bài boss đang phát thật.
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__mca!.music())).toMatchObject({ track: 'gear_citadel_boss', stage: 3, playing: 'gear_citadel_boss' });
  // stage sai → lỗi rõ ràng.
  await expect(page.evaluate(() => window.__mca!.setMusicPhase('boss', undefined, 4 as never))).rejects.toThrow(/stage/);
  await page.evaluate(() => window.__mca!.setMusicPhase(null));
});
