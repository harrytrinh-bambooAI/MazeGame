import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// BUG-H-14/15/16 (Helen.md): dòng 🔒 Rồng Rất khó không cắt, chip biến thể rèn ≥ 44 px không bị khối chỉ số đè,
// tab/chip màn Hành trình ≥ 44 px; BUG-H-17 nút Chế tạo không đè dòng chỉ số cuối; BUG-H-18 nút Chế tạo ≤ 64 px, nhãn ≤ 2 dòng,
// chữ tương phản ≥ 4,5:1 — đo bằng font thật (Baloo 2 + Be Vietnam Pro, kiểm document.fonts); không cuộn dọc. Ảnh: test-results-uisizes/.
mkdirSync('test-results-uisizes', { recursive: true });
const SHOTS = process.env.UISIZES_SHOTS ?? 'test-results-uisizes';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
type Box = { x: number; y: number; width: number; height: number };
const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
/** Font thật đã nạp (không đo bằng font dự phòng — bài học H-17/H-18). */
const realFonts = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    return ['800 16px "Baloo 2"', '400 16px "Be Vietnam Pro"'].map((f) => document.fonts.check(f, 'Chế tạo'));
  });
/** Số dòng của nhãn nút: gom các hộp chữ chồng nhau theo chiều dọc (chữ to/nhỏ cùng dòng có đỉnh khác nhau) thành một dòng. */
const labelLines = (page: Page, sel: string) =>
  page.evaluate((q) => {
    const r = document.createRange();
    r.selectNodeContents(document.querySelector(q)!);
    const boxes = [...r.getClientRects()].filter((x) => x.width > 0 && x.height > 0).sort((a, b) => a.top - b.top);
    let lines = 0;
    let bottom = -Infinity;
    for (const b of boxes) {
      if (b.top + b.height / 2 > bottom) lines++;
      bottom = Math.max(bottom, b.bottom);
    }
    return lines;
  }, sel);
/** Tương phản WCAG nhỏ nhất giữa màu chữ và mọi màu nền (background-color + các điểm dừng gradient) của phần tử. */
const contrastOf = (page: Page, sel: string) =>
  page.evaluate((q) => {
    const el = document.querySelector<HTMLElement>(q)!;
    const cs = getComputedStyle(el);
    const rgb = (t: string) => (t.match(/rgba?\([^)]*\)/g) ?? []).map((c) => c.match(/[\d.]+/g)!.map(Number)).filter((c) => (c[3] ?? 1) > 0.5);
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
    };
    const fg = lum(rgb(cs.color)[0]!);
    const bgs = [...rgb(cs.backgroundColor), ...rgb(cs.backgroundImage)];
    return Math.min(...bgs.map((c) => { const l = lum(c); return (Math.max(l, fg) + 0.05) / (Math.min(l, fg) + 0.05); }));
  }, sel);
const noScroll = (page: Page) =>
  page.evaluate(() => [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')].every((e) => e.scrollHeight <= e.clientHeight + 1));

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('BUG-H-14/16 · Hành trình: nút ≥ 44 px, ô 🔒 Rất khó hiện đủ', async ({ page }) => {
      await newGameByKeyboard(page, 'Ui');
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        const charId = app.store.get().charId!;
        // IN-27: thẻ Boss chỉ bấm được khi xong 7 nhiệm vụ chính trước boss → cấp cờ story để mở màn con độ khó.
        const pre = app.content.story.quests.filter((q) => q.region === 'sun_moon_castle' && q.kind === 'main').slice(0, 7).map((q) => `story:${q.id}`);
        await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 400_000, flags: ['boss:moss_bear', ...pre] });
        await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
        app.store.set({ questDifficulty: 'very_hard', journeyRegion: 'sun_moon_castle' });
        app.openJourneys('sun_moon_castle');
      });
      // IN-27: độ khó nằm ở màn con của thẻ Boss; ô 💀💀💀 khoá (🔒) khi chưa mở Rất khó.
      await page.getByTestId('journey-boss').click();
      const lock = page.getByTestId('journey-boss-vh-locked');
      await expect(lock).toBeVisible();
      // H-14: không bị cắt (nội dung vừa hộp) và nằm trong thẻ boss.
      const clip = await lock.evaluate((e) => ({ sh: e.scrollHeight, ch: e.clientHeight, sw: e.scrollWidth, cw: e.clientWidth }));
      expect(clip.sh).toBeLessThanOrEqual(clip.ch + 1);
      expect(clip.sw).toBeLessThanOrEqual(clip.cw + 1);
      const card = (await page.getByTestId('journey-diff-very_hard').boundingBox())!;
      const lb = (await lock.boundingBox())!;
      expect(lb.y + lb.height).toBeLessThanOrEqual(card.y + card.height + 1);
      expect(card.y + card.height).toBeLessThanOrEqual(h + 1);
      // H-16: mọi nút trong bảng Hành trình ≥ 44 px.
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.jn button')]
          .map((b) => ({ id: b.dataset.testid ?? b.textContent?.trim(), r: b.getBoundingClientRect() }))
          .filter((x) => x.r.width > 0 && (x.r.width < 44 || x.r.height < 44 || x.r.bottom > innerHeight + 1))
          .map((x) => `${x.id} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
      );
      const sizes = await page.evaluate(() =>
        ['journey-sub-back', 'journey-diff-very_hard', 'journey-diff-hard'].map((id) => {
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

    test('BUG-H-18 · Xưởng rèn (font thật): nút Chế tạo ≤ 64 px, nhãn ≤ 2 dòng, tương phản ≥ 4,5:1', async ({ page }) => {
      await newGameByKeyboard(page, 'Ui');
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        const id = app.store.get().charId!;
        await app.cmd('dev.grant', { exp: 20000, gold: 5000, flags: ['workshop_unlocked', 'recipe:moss_weapon'], stacks: { 'mat:moss_shard': 30 } });
        await app.openBase(id, 'craft');
      });
      await page.locator('[data-testid=recipes] .item-line').first().click();
      const btn = page.getByTestId('craft');
      await expect(btn).toBeEnabled();
      expect(await realFonts(page)).toEqual([true, true]);
      const bb = (await btn.boundingBox())!;
      const lines = await labelLines(page, '[data-testid=craft]');
      const cr = await contrastOf(page, '[data-testid=craft]');
      const sc = (await page.getByTestId('craft-detail-scroll').boundingBox())!;
      console.log(`[${w}x${h}] H-18 craft btn ${Math.round(bb.width)}x${Math.round(bb.height)} dòng ${lines} tương phản ${cr.toFixed(2)} khung cuộn ${Math.round(sc.height)} nhãn "${(await btn.textContent())?.trim()}" aria "${await btn.getAttribute('aria-label')}"`);
      await page.screenshot({ path: `${SHOTS}/craft-button-${w}x${h}.png` });
      expect(bb.height).toBeGreaterThanOrEqual(44);
      expect(bb.height).toBeLessThanOrEqual(64);
      expect(lines).toBeLessThanOrEqual(2);
      expect(cr).toBeGreaterThanOrEqual(4.5);
      expect(await noScroll(page)).toBe(true);
    });
  });
}
