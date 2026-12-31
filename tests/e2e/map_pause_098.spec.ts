// US-098 AC 9A (H-55): nút Dừng mở thẳng màn bản đồ to, mọi nút bảng Dừng cũ một hàng trên cùng. Ảnh: đặt MAP_SHOTS=<thư mục>.
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(400_000);
const SHOTS = process.env['MAP_SHOTS'];
const BASE = 'kit_guardian_kim_10_hammer';
const screen = (page: Page) => page.evaluate(() => window.__mca!.app.store.get().screen);
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

/** Bé đã học dạng 2 (có nút Đổi chiêu) + trình duyệt mời cài (có nút Cài app) → đủ 11 nút. */
async function setup(page: Page, w: number, h: number, sa: string) {
  await page.setViewportSize({ width: w, height: h });
  await newGameByKeyboard(page, 'Bao', { query: sa });
  await app(
    page,
    `app.updateSettings({ cheats: true }); await app.runCheat('level 50'); const id = app.store.get().charId;
     const h = [...app.content.itemTemplates.values()].find((x) => x.weaponType === 'hammer' && !x.craftOnly);
     const g = await app.service.dispatch({ type: 'dev.grant', charId: id, requestId: crypto.randomUUID(), items: [{ templateId: h.id, level: Math.max(1, h.minLevel), rarity: 'rare' }], stacks: { 'book:variant_1': 3 } });
     for (let i = 0; i < 6; i++) { const r = await app.service.dispatch({ type: 'item.equip', charId: id, requestId: crypto.randomUUID(), itemId: g.value.itemIds[0] }); if (r.ok) break; await new Promise((x) => setTimeout(x, 800)); }
     await app.cmd('kit.setSlot', { slot: 1, skillId: '${BASE}' });
     await app.cmd('skill.learnVariant', { skillId: '${BASE}', using: 'book:variant_1' });`,
  );
}

async function play(page: Page, level: string) {
  await app(page, `await app.play(app.store.get().charId, '${level}');`);
  await waitForMaze(page);
  await page.waitForFunction((l) => window.__mca!.maze()?.world.level.id === l && window.__mca!.hud()?.mapInfo != null && window.__mca!.app.store.get().screen === 'playing', level, { timeout: 90_000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt: async () => {}, userChoice: Promise.resolve({ outcome: 'dismissed' }) })));
}

async function pause(page: Page) {
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('pause-bar')).toBeVisible();
  await expect(page.getByTestId('map-canvas')).toBeVisible();
  await expect(page.locator('.mf-paged.measuring')).toHaveCount(0);
}

const IDS = ['resume', 'pause-party', 'switch-player', 'replay-coach', 'read-aloud-toggle', 'reload-pause', 'pause-home', 'pause-swap', 'install-app', 'parent-lock'];
const buttons = (page: Page) => page.getByTestId('pause-bar').locator('button');

/** [rộng, cao, tai thỏ, cạnh bản đồ, mật độ]. */
const SIZES = [
  { w: 667, h: 375, sa: '', map: 299, dpr: 2 },
  { w: 932, h: 430, sa: '&sa=0,59,21,59', map: 338, dpr: 2 },
  { w: 1366, h: 1024, sa: '', map: 780, dpr: 1 },
  { w: 1920, h: 1080, sa: '', map: 962, dpr: 1 },
] as const;

for (const vp of SIZES) {
  test.describe(`${vp.w}x${vp.h}`, () => {
    test.use({ deviceScaleFactor: vp.dpr });
    test(`AC 9A-1..9A-6: đủ 11 nút một hàng, bản đồ ${vp.map}, làng và trong map`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await setup(page, vp.w, vp.h, vp.sa);
      await play(page, 'gen:forest:a|s=MQ02-01');
      await pause(page);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${vp.w}-dung.png` });
      // 9A-1: bản đồ thấp xuống, không có ✕.
      const canvas = (await page.locator('[data-testid=map-canvas] canvas').boundingBox())!;
      expect(Math.abs(canvas.height - vp.map)).toBeLessThanOrEqual(2);
      await expect(page.getByTestId('map-close')).toHaveCount(0);
      // 9A-2, 9A-3: đủ nút, mỗi nút ≥ 44, cùng một hàng, trong vùng an toàn, không cuộn, không đè.
      for (const id of IDS) await expect(page.getByTestId(id)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Cài đặt' })).toBeVisible();
      await expect(buttons(page)).toHaveCount(11);
      const rects = await buttons(page).evaluateAll((l) => l.map((e) => e.getBoundingClientRect().toJSON() as { x: number; y: number; width: number; height: number }));
      const [sl, sr] = vp.sa ? [59, 59] : [0, 0];
      rects.forEach((r, i) => {
        expect(Math.min(r.width, r.height), `nút ${i}`).toBeGreaterThanOrEqual(44);
        expect(Math.abs(r.y - rects[0]!.y), `nút ${i} cùng hàng`).toBeLessThanOrEqual(1);
        expect(r.x).toBeGreaterThanOrEqual(sl);
        expect(r.x + r.width).toBeLessThanOrEqual(vp.w - sr);
        if (i) expect(r.x, `nút ${i} không đè`).toBeGreaterThanOrEqual(rects[i - 1]!.x + rects[i - 1]!.width - 0.5);
      });
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      // 9A-4, 9A-6: phiên bản ở cột phải; bỏ tiêu đề và hai câu cũ.
      await expect(page.getByTestId('map-quests').getByTestId('pause-version')).toHaveText(/^v\d+\.\d+/);
      await expect(page.getByTestId('map-full')).not.toContainText(/Tạm dừng ·|đã dừng|đã được lưu/);
      // 9A-5: ngoài Làng nút Đổi chiêu mờ; có chữ thì kèm dòng nhỏ.
      await expect(page.getByTestId('pause-swap')).toBeDisabled();
      await expect(page.getByTestId('pause-swap')).toHaveAttribute('aria-label', 'Về làng để đổi dạng chiêu');
      if (vp.w >= 800) await expect(page.getByTestId('pause-swap-note')).toBeVisible();
      else await expect(page.getByTestId('pause-swap-note')).toBeHidden();
      // 5-9: viền sáng ở "Tiếp tục" / "Chơi tiếp".
      await expect(page.getByTestId('resume')).toBeFocused();
      // Việc khi bấm như cũ: Cài đặt → quay lại, Bố mẹ mở, Tiếp tục / Esc chơi tiếp.
      await page.getByRole('button', { name: 'Cài đặt' }).click();
      expect(await screen(page)).toBe('settings');
      await page.evaluate(() => window.__mca!.app.closeSettings());
      await expect(page.getByTestId('pause-bar')).toBeVisible();
      await page.getByTestId('parent-lock').click();
      expect(await page.evaluate(() => window.__mca!.app.store.get().parentOpen)).toBeTruthy();
      await page.getByTestId('parent-close').click(); // góc phụ huynh nằm trên màn bản đồ, bấm được
      await expect(page.getByTestId('parent-corner')).toHaveCount(0);
      await page.getByTestId('resume').click();
      expect(await screen(page)).toBe('playing');
      await pause(page);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('pause-bar')).toHaveCount(0);
      expect(await screen(page)).toBe('playing');

      // Làng: không có Về làng, Đổi chiêu bật.
      await play(page, 'village');
      await pause(page);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${vp.w}-dung-lang.png` });
      await expect(page.getByTestId('pause-home')).toHaveCount(0);
      await expect(page.getByTestId('pause-swap')).toBeEnabled();
      await expect(page.getByTestId('pause-swap-note')).toHaveCount(0);
      await page.getByTestId('resume').click();
      expect(await screen(page)).toBe('playing');
      expect(errors).toEqual([]);
    });
  });
}
