import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// REL-0.4.1 (Will): gợi ý quà boss, balo búp bê giấy, nút Chơi cùng, báo mất máy chủ — điện thoại ngang.
// Chạy: PW_PORT=5244 npx playwright test tests/e2e/rel041.spec.ts. Ảnh: Docs/design-art/des-bag-01/after-*.png
const OUT = 'Docs/design-art/des-bag-01';
mkdirSync(OUT, { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
const SA = { r: 47, l: 47, t: 0, b: 21 };

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

async function boot(page: Page, name = 'Bo') {
  await newGameByKeyboard(page, name);
  await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(0, 47, 21, 47));
  await app(page, "await app.play(app.store.get().charId, 'gen:forest:r041-1');");
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:r041-1');
}

/** Không cuộn dọc/ngang, nút ≥ 44px, trong vùng an toàn. */
async function audit(page: Page, scope: string) {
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
    { scope, sa: SA },
  );
  expect(r, `audit ${scope}`).toEqual([]);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    for (const [cls, gender, tag] of [['guardian', 'male', 'guardian'], ['ranger', 'female', 'ranger'], ['mage', 'male', 'mage']] as const) {
      test(`P2 balo búp bê giấy · ${tag}: 12 ô theo slot, không cuộn, ô ≥ 44, lọc ô trống, mặc/tháo`, async ({ page }) => {
        await newGameByKeyboard(page, 'Bo');
        await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(0, 47, 21, 47));
        const id = await app<string>(page, `const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: '${gender}' }); return c.id;`);
        await app(page, `await app.openBase('${id}', 'bag');`);
        await app(page, "await app.cmd('dev.grant', { items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }, { templateId: 'forest_helmet', level: 1, rarity: 'common' }] });");
        await expect(page.getByTestId('bag-doll')).toBeVisible();
        for (const s of ['helmet', 'armor', 'cloak', 'shield', 'pants', 'boots', 'necklace', 'gloves', 'weapon', 'ring', 'ring2', 'belt']) await expect(page.getByTestId(`doll-slot-${s}`)).toBeVisible();
        await audit(page, '[data-testid=bag-body]');
        // Ô không chồng nhau, nằm trong khung búp bê.
        const boxes = await page.evaluate(() => {
          const f = document.querySelector('[data-testid=bag-doll]')!.getBoundingClientRect();
          return [...document.querySelectorAll<HTMLElement>('.doll-slot')].map((b) => {
            const q = b.getBoundingClientRect();
            return { l: q.left - f.left, t: q.top - f.top, r: q.right - f.left, b: q.bottom - f.top, w: q.width, fw: f.width, fh: f.height };
          });
        });
        expect(boxes).toHaveLength(12);
        for (const b of boxes) {
          expect(b.w).toBeGreaterThanOrEqual(44);
          expect(b.l).toBeGreaterThanOrEqual(0);
          expect(b.r).toBeLessThanOrEqual(b.fw + 1);
          expect(b.b).toBeLessThanOrEqual(b.fh + 1);
        }
        // Ô trống → lọc; chạm chip bỏ lọc.
        await page.getByTestId('doll-slot-pants').tap();
        await expect(page.getByTestId('bag-slot-filter')).toBeVisible();
        await expect(page.getByTestId('bag-slot-filter')).toHaveAttribute('aria-label', 'Bỏ lọc Quần');
        await audit(page, '[data-testid=bag-body]');
        await page.screenshot({ path: `${OUT}/after-balo-${tag}-loc-${w}x${h}.png` });
        await page.getByTestId('bag-slot-filter').tap();
        await expect(page.getByTestId('bag-slot-filter')).toHaveCount(0);
        // Mặc một món từ lưới → ô có đồ; chạm ô có đồ → chi tiết "Tháo ra".
        await page.getByTestId('bag-item').first().tap();
        await expect(page.getByTestId('detail-pane')).toBeVisible();
        await audit(page, '[data-testid=bag-body]');
        // Tự mặc đã lấp sẵn vài ô nên «ô .has đầu tiên» hiện trước khi lệnh mặc kịp chạy: chờ bản lưu đổi rồi mới đếm.
        const worn = () => app<string>(page, `return JSON.stringify(app.service.view('${id}').character.equipment);`);
        const before = await worn();
        await page.getByTestId('equip').tap();
        await expect.poll(worn).not.toBe(before);
        const slotWorn = Object.values(JSON.parse(await worn()) as Record<string, unknown>).filter(Boolean).length;
        expect(slotWorn).toBeGreaterThanOrEqual(1);
        await expect(page.locator('.doll-slot.has')).toHaveCount(slotWorn);
        await page.locator('.doll-slot.has').first().tap();
        await expect(page.getByRole('button', { name: 'Tháo ra' })).toBeVisible();
        await page.screenshot({ path: `${OUT}/after-balo-${tag}-${w}x${h}.png` });
        await page.getByRole('button', { name: 'Tháo ra' }).tap();
        await expect(page.locator('.doll-slot.has')).toHaveCount(slotWorn - 1);
      });
    }

    test('P3 nút Chơi cùng trong Tạm dừng: mở thẳng sảnh, không hỏi, thoát → thẻ Tiếp tục; mờ ở boss', async ({ page }) => {
      await boot(page);
      await app(page, 'app.pause();');
      await expect(page.getByTestId('pause-party')).toBeVisible();
      await expect(page.getByTestId('pause-party')).toBeEnabled();
      await expect(page.getByTestId('pause-party').locator('.icon')).toBeVisible();
      await audit(page, '[data-testid=pause-bar]');
      await page.screenshot({ path: `${OUT}/after-pause-${w}x${h}.png` });
      let dialog = false;
      page.on('dialog', (d) => { dialog = true; void d.dismiss(); });
      await page.getByTestId('pause-party').tap();
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 15_000 });
      expect(dialog).toBe(false);
      const region = await app<string | null>(page, 'return app.store.get().journeyRegion;');
      expect(region).toBe('forest');
      await page.getByTestId('lobby-leave').tap();
      await expect(page.getByTestId('journey-next')).toBeVisible({ timeout: 10_000 });
      await page.screenshot({ path: `${OUT}/after-hanhtrinh-${w}x${h}.png` });
      // Tiếp tục đúng mê cung đang dở.
      await page.getByTestId('journey-maze').tap(); // HOTFIX 0.7.7: lượt tự do dở nằm trong bảng 🌀 Mê cung tự do
      await page.getByTestId('journey-free-resume').tap();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:r041-1');
    });

    test('P3b trận boss: nút Chơi cùng mờ, bấm không mở sảnh', async ({ page }) => {
      await boot(page);
      await app(page, "await app.play(app.store.get().charId, 'boss:forest');");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'boss:forest');
      await app(page, 'app.pause();');
      await expect(page.getByTestId('pause-party')).toBeDisabled();
    });

    test('P4 không nối được máy chủ: dừng quay, 📶✖🏠 + 🔄, không thử mãi', async ({ page }) => {
      
      await page.addInitScript(() => {
        // Máy chủ chung không có: mọi WebSocket tới /lan hỏng ngay, đếm số lần thử.
        const W = window as unknown as { __wsTries: number };
        W.__wsTries = 0;
        class Dead {
          onopen: (() => void) | null = null; onclose: (() => void) | null = null; onerror: (() => void) | null = null; onmessage: (() => void) | null = null;
          readyState = 0; send() {} close() {}
          constructor(url: string) { if (/lan/.test(String(url))) W.__wsTries++; setTimeout(() => { this.readyState = 3; this.onerror?.(); this.onclose?.(); }, 20); }
        }
        (window as unknown as { WebSocket: unknown }).WebSocket = Dead;
      });
      await newGameByKeyboard(page, 'Bo');
      await page.getByTestId('journey-party').tap().catch(async () => {
        await app(page, 'app.openJourneys();');
        await page.getByTestId('journey-party').tap();
      });
      // DES-NET-01: màn chọn luôn hiện. Không có máy chủ ở nhà; có VITE_RELAY_URL thì chọn Internet (nối hỏng 3 lần → khung 8),
      // không có thì cả hai mờ và màn chọn có 🔄 (không nối thử lần nào).
      await expect(page.getByTestId('net-choose')).toBeVisible({ timeout: 15_000 });
      await expect(page.getByTestId('net-pick-lan')).toHaveAttribute('data-state', 'noserver');
      const viaNet = (await page.getByTestId('net-pick-internet').getAttribute('data-state')) === 'ok';
      if (!viaNet) {
        await expect(page.getByTestId('lobby-retry')).toBeVisible();
        expect(await page.evaluate(() => (window as unknown as { __wsTries: number }).__wsTries)).toBe(0);
        await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(0, 47, 21, 47)); // audit so với vùng an toàn thử 47/47/21
        await audit(page, '[data-testid=net-choose]');
        await page.screenshot({ path: `${OUT}/after-mat-mang-${w}x${h}.png` });
        return;
      }
      await page.getByTestId('net-pick-internet').tap();
      await expect(page.getByTestId('lobby-offline')).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId('lobby-retry')).toBeVisible();
      await expect(page.getByTestId('lobby-offline-switch')).toBeDisabled(); // Ở nhà cũng không dùng được
      const n = await page.evaluate(() => (window as unknown as { __wsTries: number }).__wsTries);
      expect(n).toBe(3);
      await page.waitForTimeout(6000);
      expect(await page.evaluate(() => (window as unknown as { __wsTries: number }).__wsTries)).toBe(3);
      await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(0, 47, 21, 47));
      await audit(page, '[data-testid=lobby-offline]');
      await page.screenshot({ path: `${OUT}/after-mat-mang-${w}x${h}.png` });
      await page.getByTestId('lobby-retry').tap();
      await page.waitForFunction(() => (window as unknown as { __wsTries: number }).__wsTries > 3);
    });

    test('P1 gợi ý quà boss: 👇 + thẻ nhấp nháy tới lần chạm đầu; giảm chuyển động → đứng yên', async ({ page }) => {
      await boot(page);
      await app(page, "app.openBossPick({ key: 'k041', regionId: 'forest', bossId: 'boss:forest' });");
      await expect(page.getByTestId('boss-pick')).toBeVisible();
      await expect(page.getByTestId('bp-hint')).toBeVisible();
      const anim = (sel: string) => page.evaluate((s) => getComputedStyle(document.querySelector(s)!).animationName, sel);
      expect(await anim('[data-testid=bp-hint]')).toBe('bp-point');
      expect(await anim('.bp-card')).toBe('bp-glow');
      await expect(page.locator('.bp-card.nudge')).toHaveCount(3);
      await audit(page, '[data-testid=boss-pick]');
      await page.screenshot({ path: `${OUT}/after-qua-${w}x${h}.png` });
      await page.getByTestId('boss-pick-shards').click();
      await expect(page.getByTestId('bp-hint')).toHaveCount(0);
      await expect(page.locator('.bp-card.nudge')).toHaveCount(0);
      expect(await anim('.bp-card')).toBe('none');
      // Giảm chuyển động: mũi tên vẫn hiện nhưng đứng yên.
      await app(page, "app.closeBossPick(); app.store.set({ settings: { ...app.store.get().settings, reduceMotion: true } });");
      await app(page, "app.openBossPick({ key: 'k041b', regionId: 'forest', bossId: 'boss:forest' });");
      await expect(page.getByTestId('bp-hint')).toBeVisible();
      expect(await anim('[data-testid=bp-hint]')).toBe('none');
      expect(await anim('.bp-card')).toBe('none');
    });
  });
}
