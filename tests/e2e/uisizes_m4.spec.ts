import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// BUG-H-14/15/16 (Helen.md): dòng 🔒 Rồng Rất khó không cắt, chip biến thể rèn ≥ 44 px không bị khối chỉ số đè,
// tab/chip màn Hành trình ≥ 44 px; BUG-H-17 nút Chế tạo không đè dòng chỉ số cuối; không cuộn dọc. Ảnh: test-results-uisizes/.
mkdirSync('test-results-uisizes', { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
type Box = { x: number; y: number; width: number; height: number };
const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
const noScroll = (page: Page) =>
  page.evaluate(() => [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')].every((e) => e.scrollHeight <= e.clientHeight + 1));

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('BUG-H-14/16 · Hành trình: tab/chip ≥ 44 px, dòng 🔒 Rất khó hiện đủ', async ({ page }) => {
      await newGameByKeyboard(page, 'Ui');
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        const charId = app.store.get().charId!;
        await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 400_000, flags: ['boss:moss_bear'] });
        await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
        app.store.set({ questDifficulty: 'very_hard', journeyRegion: 'sun_moon_castle' });
        app.openJourneys('sun_moon_castle');
      });
      const lock = page.getByTestId('journey-boss-vh-locked');
      await expect(lock).toBeVisible();
      // H-14: không bị cắt (nội dung vừa hộp) và nằm trong thẻ boss.
      const clip = await lock.evaluate((e) => ({ sh: e.scrollHeight, ch: e.clientHeight, sw: e.scrollWidth, cw: e.clientWidth }));
      expect(clip.sh).toBeLessThanOrEqual(clip.ch + 1);
      expect(clip.sw).toBeLessThanOrEqual(clip.cw + 1);
      const card = (await page.getByTestId('journey-boss').boundingBox())!;
      const lb = (await lock.boundingBox())!;
      expect(lb.y + lb.height).toBeLessThanOrEqual(card.y + card.height + 1);
      expect(card.y + card.height).toBeLessThanOrEqual(h + 1);
      // H-16: mọi nút trong bảng Hành trình ≥ 44 px.
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.panel.journeys button')]
          .map((b) => ({ id: b.dataset.testid ?? b.textContent?.trim(), r: b.getBoundingClientRect() }))
          .filter((x) => x.r.width > 0 && (x.r.width < 44 || x.r.height < 44 || x.r.bottom > innerHeight + 1))
          .map((x) => `${x.id} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
      );
      const sizes = await page.evaluate(() =>
        ['journeys-tab-go', 'journey-race', 'journey-region-sun_moon_castle', 'journey-boss'].map((id) => {
          const r = document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect();
          return `${id}=${r ? Math.round(r.height) : 'none'}`;
        }),
      );
      console.log(`[${w}x${h}] journeys`, sizes.join(' '), 'lock', `${clip.sh}/${clip.ch}`, await lock.textContent());
      expect(small).toEqual([]);
      expect(await noScroll(page)).toBe(true);
      await page.screenshot({ path: `test-results-uisizes/journeys-${w}x${h}.png` });
    });

    test('BUG-H-15 · Xưởng rèn: 3 chip biến thể ≥ 44 px, khối chỉ số không đè', async ({ page }) => {
      await newGameByKeyboard(page, 'Ui');
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        const id = app.store.get().charId!;
        await app.cmd('dev.grant', { exp: 20000, gold: 5000, flags: ['workshop_unlocked', 'recipe:moss_weapon'], stacks: { 'mat:moss_shard': 30 } });
        await app.openBase(id, 'craft');
      });
      await page.locator('[data-testid=recipes] .item-line').first().click();
      const chips = page.locator('[data-testid=craft-variants] .chip');
      await expect(chips).toHaveCount(3);
      const stats = page.locator('[data-testid=craft-variants] + *');
      const sb = (await stats.boundingBox())!;
      const hs: number[] = [];
      for (let i = 0; i < 3; i++) {
        const b = (await chips.nth(i).boundingBox())!;
        hs.push(Math.round(b.height * 10) / 10);
        expect(b.height).toBeGreaterThanOrEqual(44);
        expect(b.width).toBeGreaterThanOrEqual(44);
        expect(overlap(b, sb)).toBe(0);
      }
      console.log(`[${w}x${h}] craft chips h`, hs.join('/'), 'stats y', Math.round(sb.y));
      expect(await noScroll(page)).toBe(true);
      await page.screenshot({ path: `test-results-uisizes/craft-variant-${w}x${h}.png` });
    });

    test('BUG-H-17 · Xưởng rèn: nút Chế tạo ≥ 44 px, không đè dòng chỉ số cuối', async ({ page }) => {
      await newGameByKeyboard(page, 'Ui');
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        const id = app.store.get().charId!;
        await app.cmd('dev.grant', { exp: 20000, gold: 5000, flags: ['workshop_unlocked', 'recipe:moss_weapon'], stacks: { 'mat:moss_shard': 30 } });
        await app.openBase(id, 'craft');
      });
      await page.locator('[data-testid=recipes] .item-line').first().click();
      const btn = page.getByTestId('craft');
      await expect(btn).toBeVisible();
      const scroller = page.getByTestId('craft-detail-scroll');
      const lastStat = page.locator('[data-testid=craft-variants] + * li').last();
      const bb = (await btn.boundingBox())!;
      // Ở đầu khung (chưa cuộn) và sau khi cuộn tới dòng chỉ số cuối: giao nhau = 0.
      const top = overlap(bb, (await scroller.boundingBox())!);
      await lastStat.scrollIntoViewIfNeeded();
      const lb = (await lastStat.boundingBox())!;
      const bb2 = (await btn.boundingBox())!;
      const after = overlap(bb2, lb);
      console.log(`[${w}x${h}] craft btn`, `${Math.round(bb.width)}x${Math.round(bb.height)} y${Math.round(bb.y)}`, 'giao khung', top, 'giao dòng cuối', after, await lastStat.textContent());
      expect(top).toBe(0);
      expect(after).toBe(0);
      expect(bb.height).toBeGreaterThanOrEqual(44);
      expect(bb.y + bb.height).toBeLessThanOrEqual(h + 1);
      expect(await noScroll(page)).toBe(true);
      await page.screenshot({ path: `test-results-uisizes/craft-button-${w}x${h}.png` });
    });
  });
}
