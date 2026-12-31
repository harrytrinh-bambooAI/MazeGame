import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Đợt 1B: thẻ đom đóm, chọn thưởng boss, thẻ kỷ niệm, góc phụ huynh, nhắc nghỉ — điện thoại ngang.
// baseURL lấy từ config (playwright.wave1b.config.ts dùng cổng riêng). Ảnh: test-results-wave1b/.
mkdirSync('test-results-wave1b', { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;

type Hooks = { app: { store: { get(): Record<string, unknown> }; [k: string]: unknown } };
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

/** Không cuộn dọc/ngang, nút ≥ 44px, mọi nút trong khung nhìn và ngoài vùng không an toàn. */
async function audit(page: Page, scope: string, sa = { r: 47, l: 47, t: 0, b: 21 }) {
  const r = await page.evaluate(
    ({ scope, sa }) => {
      const vw = innerWidth;
      const vh = innerHeight;
      const root = document.querySelector(scope) as HTMLElement;
      const bad: string[] = [];
      const scrollers = [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
      for (const s of scrollers) bad.push(`scroll ${s.className || s.tagName} ${s.scrollHeight}>${s.clientHeight}`);
      for (const b of root.querySelectorAll<HTMLElement>('button')) {
        const q = b.getBoundingClientRect();
        if (q.width === 0) continue;
        if (q.width < 44 || q.height < 44) bad.push(`small ${b.dataset.testid ?? b.textContent} ${Math.round(q.width)}x${Math.round(q.height)}`);
        if (q.left < sa.l || q.right > vw - sa.r || q.top < sa.t || q.bottom > vh - sa.b) bad.push(`outside ${b.dataset.testid ?? b.textContent} ${Math.round(q.left)},${Math.round(q.top)},${Math.round(q.right)},${Math.round(q.bottom)}`);
      }
      return bad;
    },
    { scope, sa },
  );
  expect(r, `audit ${scope}`).toEqual([]);
}

async function boot(page: Page, name: string) {
  await newGameByKeyboard(page, name);
  await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(0, 47, 21, 47));
  await app(page, "await app.play(app.store.get().charId, 'gen:forest:w1b-1');");
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:w1b-1');
}
const cheat = (page: Page, op: string, arg?: string) => page.evaluate(([o, a]) => window.__mca!.app.bus.emit('cheat', { op: o!, ...(a ? { arg: a } : {}) }), [op, arg]);

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('thẻ Ba Đom Đóm: sáng lần lượt, bay vào bộ đếm, lưu theo nhân vật, hai nút lớn', async ({ page }) => {
      await boot(page, 'Bo');
      await cheat(page, 'win');
      await expect(page.getByTestId('firefly-card')).toBeVisible();
      await expect(page.getByTestId('firefly-slot-0')).toHaveAttribute('data-lit', '1');
      await page.screenshot({ path: `test-results-wave1b/firefly-mid-${w}x${h}.png` });
      await expect(page.getByTestId('firefly-card')).toHaveAttribute('data-step', '5', { timeout: 20_000 });
      // Không ai ngã + màn không rương/hợp đồng chưa mở: đom đóm 1 & 2 luôn sáng.
      await expect(page.getByTestId('firefly-slot-1')).toHaveAttribute('data-lit', '1');
      const earned = await page.locator('[data-testid^=firefly-slot-][data-lit="1"]').count();
      expect(earned).toBeGreaterThanOrEqual(2);
      await expect(page.getByTestId('firefly-total')).toHaveText(String(earned));
      expect(await app(page, 'return app.character.fireflies;')).toBe(earned);
      await expect(page.getByTestId('victory-village')).toBeVisible();
      await expect(page.getByTestId('new-maze')).toBeVisible();
      await audit(page, '[data-testid=victory]');
      await page.screenshot({ path: `test-results-wave1b/victory-${w}x${h}.png` });
      // Về làng giữ hành vi cũ.
      await page.getByTestId('victory-village').click();
      await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true);
      // Tổng hiện ở thẻ nhân vật sau khi về màn chọn người chơi.
      await app(page, 'await app.quitToTitle();');
      await expect(page.getByTestId('account-fireflies')).toContainText(String(earned));
    });

    test('mất đom đóm 2 khi bị hạ; hợp đồng/rương chưa xong mất đom đóm 3 (hàm thuần đã test), thẻ vẫn hiện', async ({ page }) => {
      await boot(page, 'Sua');
      await app(page, 'app.noteRescue();');
      await cheat(page, 'win');
      await expect(page.getByTestId('firefly-card')).toHaveAttribute('data-step', '5', { timeout: 20_000 });
      await expect(page.getByTestId('firefly-slot-1')).toHaveAttribute('data-lit', '0');
      await expect(page.getByTestId('firefly-slot-0')).toHaveAttribute('data-lit', '1');
    });

    test('boss: chọn 1 trong 3, món khác xám, thẻ kỷ niệm 📸 tải được', async ({ page }) => {
      await boot(page, 'Kem');
      await app(page, "await app.play(app.store.get().charId, 'boss:forest');");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'boss:forest');
      // Đánh thức boss (hero vào tầm nhìn) rồi hạ ngay bằng cheat.
      await page.evaluate(() => {
        const m = window.__mca!;
        m.god(true);
        const b = m.maze()!.world.boss as unknown as { pos: { x: number; y: number } };
        m.teleport(Math.floor(b.pos.x / 64), Math.floor(b.pos.y / 64) + 3);
      });
      await page.waitForFunction(() => window.__mca!.maze()!.world.boss!.state !== 'dormant', null, { timeout: 15_000 });
      await cheat(page, 'kill', 'boss');
      await expect(page.getByTestId('boss-pick')).toBeVisible({ timeout: 10_000 });
      expect(await app<string>(page, 'return app.store.get().screen;')).toBe('playing');
      await expect(page.locator('[data-testid^=boss-pick-]:not([data-testid=boss-pick-ok])')).toHaveCount(3);
      await expect(page.getByTestId('boss-pick-ok')).toBeDisabled();
      await audit(page, '[data-testid=boss-pick]');
      await page.getByTestId('boss-pick-shards').click();
      await page.screenshot({ path: `test-results-wave1b/bosspick-selected-${w}x${h}.png` });
      await expect(page.getByTestId('boss-pick-ok')).toBeEnabled();
      const row = await page.locator('.bp-row').boundingBox();
      expect(row!.width).toBeLessThanOrEqual(w);
      const shardsBefore = await app<number>(page, 'return [...app.service.view(app.store.get().charId).stacks.entries()].filter(([k]) => k.startsWith("mat:") && k.includes("shard")).reduce((a, [, s]) => a + s.qty, 0);');
      await page.getByTestId('boss-pick-ok').click();
      await expect(page.getByTestId('boss-pick-shards')).toHaveClass(/chosen/);
      const classes = await page.evaluate(() => ['pages', 'shards', 'potions'].map((id) => document.querySelector(`[data-testid=boss-pick-${id}]`)?.className ?? 'gone'));
      expect(classes[0]).toContain('grey');
      expect(classes[2]).toContain('grey');
      await page.screenshot({ path: `test-results-wave1b/bosspick-chosen-${w}x${h}.png` }).catch(() => {});
      await expect(page.getByTestId('boss-pick')).toBeHidden({ timeout: 8000 });
      const shardsAfter = await app<number>(page, 'return [...app.service.view(app.store.get().charId).stacks.entries()].filter(([k]) => k.startsWith("mat:") && k.includes("shard")).reduce((a, [, s]) => a + s.qty, 0);');
      expect(shardsAfter - shardsBefore).toBe(2);
      // Thẻ kỷ niệm
      await cheat(page, 'win');
      await expect(page.getByTestId('memory-btn')).toBeVisible();
      await page.getByTestId('memory-btn').click();
      await expect(page.getByTestId('memory-preview')).toBeVisible();
      const dim = await page.locator('.mem-img').evaluate(async (i: HTMLImageElement) => (await i.decode(), [i.naturalWidth, i.naturalHeight]));
      expect(dim).toEqual([1200, 675]);
      const blobHead = await page.locator('.mem-img').evaluate(async (i: HTMLImageElement) => [...new Uint8Array(await (await fetch(i.src)).arrayBuffer()).slice(0, 4)]);
      expect(blobHead).toEqual([0x89, 0x50, 0x4e, 0x47]);
      await audit(page, '[data-testid=memory-preview]');
      await page.screenshot({ path: `test-results-wave1b/memory-${w}x${h}.png` });
      const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('memory-save').click()]);
      expect(dl.suggestedFilename()).toMatch(/^ky-niem-Kem-\d{4}-\d{2}-\d{2}\.png$/);
      await page.getByTestId('memory-close').click();
      await expect(page.getByTestId('memory-preview')).toBeHidden();
      await expect(page.getByTestId('victory')).toBeVisible();
    });

    test('góc phụ huynh: cổng sai/đúng, 7 ngày, nhắc nghỉ, đọc to', async ({ page }) => {
      await boot(page, 'Bo2');
      // Có một ít nhật ký chơi hôm nay.
      await app(page, 'app.breakTick(5 * 60_000);');
      await app(page, 'app.pause();');
      await expect(page.getByTestId('resume')).toBeVisible();
      await audit(page, '[data-testid=pause-bar]');
      await page.getByTestId('parent-lock').click();
      await expect(page.getByTestId('parent-gate')).toBeVisible();
      await audit(page, '[data-testid=parent-corner]');
      await page.screenshot({ path: `test-results-wave1b/parent-gate-${w}x${h}.png` });
      // Sai
      await page.getByTestId('gate-1').click();
      await page.getByTestId('gate-ok').click();
      await expect(page.getByTestId('parent-content')).toHaveCount(0);
      await expect(page.getByTestId('parent-gate')).toBeVisible();
      // Đúng
      const answer = await page.getByTestId('parent-question').getAttribute('data-answer');
      for (const d of answer!) await page.getByTestId(`gate-${d}`).click();
      await page.getByTestId('gate-ok').click();
      await expect(page.getByTestId('parent-content')).toBeVisible();
      await expect(page.getByTestId('parent-day')).toHaveCount(7);
      const today = await page.getByTestId('parent-day').last().getAttribute('data-ms');
      expect(Number(today)).toBeGreaterThanOrEqual(5 * 60_000);
      await page.getByTestId('break-30').click();
      await page.getByTestId('parent-readaloud').click();
      await audit(page, '[data-testid=parent-corner]');
      await page.screenshot({ path: `test-results-wave1b/parent-content-${w}x${h}.png` });
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mca.settings.v1')!));
      expect(saved.breakReminderMin).toBe(30);
      expect(saved.readAloud).toBe(true);
      await page.getByTestId('parent-close').last().click();
      await expect(page.getByTestId('parent-corner')).toHaveCount(0);
      await expect(page.getByTestId('resume')).toBeVisible();
    });

    test('nhắc nghỉ: hoạt hình không chặn chơi, 🏡 chỉ hiện ở điểm an toàn', async ({ page }) => {
      await boot(page, 'Kem2');
      await app(page, 'app.updateSettings({ breakReminderMin: 20 });');
      await app(page, 'app.breakTick(19 * 60_000);');
      await expect(page.getByTestId('rest-nudge')).toHaveCount(0);
      await app(page, 'app.breakTick(2 * 60_000);');
      await expect(page.getByTestId('rest-nudge')).toBeVisible();
      expect(await app<string>(page, 'return app.store.get().screen;')).toBe('playing'); // không modal, không tạm dừng
      await expect(page.getByTestId('rest-village')).toHaveCount(0);
      await page.screenshot({ path: `test-results-wave1b/rest-nudge-${w}x${h}.png` });
      await app(page, 'await app.atSafePoint(false);');
      await expect(page.getByTestId('rest-village')).toBeVisible();
      await audit(page, '[data-testid=rest-nudge]');
      await page.screenshot({ path: `test-results-wave1b/rest-safe-${w}x${h}.png` });
      await page.getByTestId('rest-village').click();
      await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true);
      await expect(page.getByTestId('rest-nudge')).toHaveCount(0);
    });

    test('giảm chuyển động: thẻ đom đóm hiện đủ ngay', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await boot(page, 'Rm');
      await cheat(page, 'win');
      await expect(page.getByTestId('firefly-card')).toHaveAttribute('data-step', '5');
    });
  });
}

void ({} as Hooks);
