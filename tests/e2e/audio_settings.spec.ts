// US-AUD-04: 3 thanh âm lượng riêng (🎵 Nhạc / 🔔 Hiệu ứng / 🗣️ Giọng) trong Cài đặt trên điện thoại ngang:
// icon đứng trước, hàng + thanh ≥ 44 px, không cuộn dọc; kéo thanh → bus tương ứng đổi, bus khác giữ nguyên.
// Ảnh: test-results-aud/settings-<w>x<h>.png
import { expect, test } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

for (const vp of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test(`Cài đặt âm lượng 3 bus ở ${vp.width}×${vp.height}`, async ({ browser, baseURL }) => {
    // baseURL theo config đang chạy (không gắn cứng cổng của một agent).
    const ctx = await browser.newContext({ baseURL, viewport: vp, screen: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
    const page = await ctx.newPage();
    await page.goto('/?res=1');
    await page.getByTestId('register-name').fill('Bơ');
    await submitCreate(page); // thao tác đầu → mở khoá WebAudio
    await waitForMaze(page);
    await page.evaluate(() => window.__mca!.app.pause());
    await page.getByRole('button', { name: 'Cài đặt' }).tap();
    await expect(page.getByTestId('settings-close')).toBeVisible();

    const ids = ['vol-music', 'vol-sfx', 'vol-voice'] as const;
    const icons = ['🎵', '🔔', '🗣️'];
    for (const [i, id] of ids.entries()) {
      const input = page.getByTestId(id);
      await expect(input).toBeInViewport({ ratio: 1 });
      const label = (await input.getAttribute('aria-label')) ?? '';
      expect(label.startsWith(icons[i]!), `${id} icon trước: "${label}"`).toBe(true);
      const box = (await input.boundingBox())!;
      const row = (await input.locator('xpath=ancestor::label[1]').boundingBox())!;
      expect(box.height, `${id} cao`).toBeGreaterThanOrEqual(44);
      expect(row.height, `${id} hàng`).toBeGreaterThanOrEqual(44);
    }
    // Không cuộn dọc: trang và bảng Cài đặt không tràn.
    const scroll = await page.evaluate(() => {
      const se = document.scrollingElement!;
      const panel = document.querySelector('.settings-phone, .panel.settings') as HTMLElement;
      return { page: se.scrollHeight - innerHeight, panel: panel.scrollHeight - panel.clientHeight, bottom: panel.getBoundingClientRect().bottom - innerHeight };
    });
    expect(scroll.page).toBeLessThanOrEqual(0);
    expect(scroll.panel).toBeLessThanOrEqual(1);
    expect(scroll.bottom).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `test-results-aud/settings-${vp.width}x${vp.height}.png` });

    // Kéo từng thanh → chỉ bus đó đổi.
    const gains = () => page.evaluate(() => window.__mca!.music()!.gains);
    await expect.poll(gains).toEqual({ music: 0.6, sfx: 0.9, voice: 1 });
    await page.getByTestId('vol-voice').fill('0.3');
    await expect.poll(gains).toEqual({ music: 0.6, sfx: 0.9, voice: 0.3 });
    await page.getByTestId('vol-music').fill('0.2');
    await page.getByTestId('vol-sfx').fill('0.5');
    await expect.poll(gains).toEqual({ music: 0.2, sfx: 0.5, voice: 0.3 });
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mca.settings.v1')!) as Record<string, number>);
    expect([saved.musicVolume, saved.sfxVolume, saved.voiceVolume]).toEqual([0.2, 0.5, 0.3]);
    await ctx.close();
  });
}
