import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// S98-23 (PD-764): Xưởng chưa mở · hình pet lớn · Balo / kệ ghim trống · Màn thắng.
// Ảnh: UI_SHOTS=<thư mục> (mặc định test-results/ui-fill-098).
const OUT = process.env['UI_SHOTS'] ?? 'test-results/ui-fill-098';
mkdirSync(OUT, { recursive: true });
test.setTimeout(400_000);

const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; const id = app.store.get().charId; ${body} })()`) as Promise<T>;

async function fits(page: Page, root: string) {
  const bad = await page.evaluate((sel) => {
    const out: string[] = [];
    if (document.documentElement.scrollHeight > document.documentElement.clientHeight + 1) out.push('trang cuộn dọc');
    for (const el of [document.querySelector(sel)!, ...document.querySelectorAll(`${sel} *`)] as HTMLElement[]) {
      const o = getComputedStyle(el).overflowY;
      if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1) out.push(`cuộn trong .${el.className} ${el.scrollHeight}>${el.clientHeight}`);
    }
    return out;
  }, root);
  expect(bad).toEqual([]);
}

async function tall(page: Page, sel: string) {
  for (const b of await page.locator(sel).all()) if (await b.isVisible()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
}

for (const [w, h] of [[667, 375], [932, 430]] as const) {
  test.describe(`S98-23 ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}-${w}x${h}.png`, animations: 'disabled' });

    test('Xưởng chưa mở: đường đi bằng hình + công thức sắp mở, không emoji 🔥', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await run(page, `await app.openBase(id, 'craft');`);
      const pane = page.getByTestId('craft-locked');
      await expect(pane).toBeVisible();
      await page.waitForTimeout(800);
      await shot(page, 'xuong-khoa');
      await expect(pane).not.toContainText('🔥');
      await expect(page.getByTestId('craft-locked-recipes').locator('.lock-recipe').first()).toBeVisible();
      await fits(page, '[data-testid="craft-locked"]');
      await tall(page, '[data-testid="craft-go-journey"]');
    });

    test('Đồng hành: hình pet cỡ lớn theo pet đang chọn', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await run(page, `await app.cmd('cheat.apply', { ops: [{ op: 'level', value: 20 }] }); await app.openBase(id, 'pet');`);
      await expect(page.getByTestId('pet-detail')).toBeVisible();
      await page.addStyleTag({ content: '.pet-turn-in { animation: none !important }' }); // đo khi đứng yên, không đo lúc đang xoay
      for (const pet of ['titach', 'drone', 'fox', 'turtle']) {
        await page.getByTestId(`pet-${pet}`).click();
        await expect(page.getByTestId('pet-detail')).toHaveAttribute('data-pet', pet);
        await page.waitForTimeout(800);
        await shot(page, `pet-${pet}`);
        const box = (await page.getByTestId('pet-turntable').boundingBox())!;
        for (let k = 0; k < 8; k++) { // qua hết các khung của clip đứng
          const art = (await page.getByTestId('pet-turntable').locator('.asprite > span').boundingBox())!;
          expect(art.x, `${pet} trái`).toBeGreaterThanOrEqual(box.x - 0.5);
          expect(art.y, `${pet} trên`).toBeGreaterThanOrEqual(box.y - 0.5);
          expect(art.x + art.width, `${pet} phải`).toBeLessThanOrEqual(box.x + box.width + 0.5);
          expect(art.y + art.height, `${pet} dưới`).toBeLessThanOrEqual(box.y + box.height + 0.5);
          await page.waitForTimeout(170);
        }
      }
      const big = (await page.getByTestId('pet-turntable').boundingBox())!;
      expect(big.height).toBeGreaterThanOrEqual(h < 400 ? 96 : 120);
      await fits(page, '.base-body.pet-tab');
      await tall(page, '.pet-tab .class-card');
    });

    test('Balo trống và kệ ghim trống: có hình, chữ ngắn', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await run(page, `await app.openBase(id, 'bag');`);
      await page.getByTestId('bag-groups').getByRole('button', { name: 'Đã khóa/Ưa thích' }).click();
      await expect(page.getByTestId('bag-empty')).toBeVisible();
      await page.waitForTimeout(800);
      await shot(page, 'balo-trong');
      expect((await page.getByTestId('bag-empty').locator('.icon').boundingBox())!.width).toBeGreaterThanOrEqual(56);
      await fits(page, '[data-testid="bag-list"]');
      await run(page, `await app.openBase(id, 'shop');`);
      await page.getByTestId('shop-subtabs').locator('button', { hasText: 'Ghim' }).click();
      const pins = page.getByTestId('pin-empty');
      await expect(pins).toBeVisible();
      await page.waitForTimeout(800);
      await shot(page, 'ke-ghim-trong');
      await expect(pins).not.toContainText('📌');
      expect((await pins.locator('.icon').boundingBox())!.width).toBeGreaterThanOrEqual(56);
      await fits(page, '.overlay.base');
    });

    test('Balo: Vật phẩm, Nguyên liệu, Đã bán khi trống cùng khối hình; nút Ghim không tràn', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await run(page, `const c = await app.service.createCharacter({ name: 'Trong', classId: 'guardian', gender: 'male' }); await app.openBase(c.id, 'bag');`);
      const groups = page.getByTestId('bag-groups');
      await groups.getByRole('button', { name: 'Đã khóa/Ưa thích' }).click();
      const ref = (await page.getByTestId('bag-empty').boundingBox())!.height;
      for (const [name, file, text] of [['Vật phẩm dùng', 'vat-pham', 'Trống'], ['Nguyên liệu', 'nguyen-lieu', 'Trống'], ['Lịch sử bán', 'da-ban', 'Chưa bán']] as const) {
        await groups.getByRole('button', { name }).click();
        const box = page.getByTestId('bag-empty');
        await expect(box).toHaveText(text);
        await page.waitForTimeout(500);
        await shot(page, `balo-trong-${file}`);
        expect((await box.locator('.icon').boundingBox())!.width).toBeGreaterThanOrEqual(64);
        expect(Math.abs((await box.boundingBox())!.height - ref)).toBeLessThanOrEqual(2);
        await fits(page, '.overlay.base .bag-right');
      }
      await run(page, `const cid = app.store.get().charId; const d = (t, x) => app.service.dispatch({ type: t, charId: cid, requestId: t + Math.random(), ...x });
        await d('cheat.apply', { ops: [{ op: 'level', value: 20 }] });
        await app.openBase(cid, 'bag'); await d('shop.open', {}); // ghim qua service rồi mới mở tab Cửa hàng để màn đọc kệ mới
        for (let n = 0; n < 4 && app.service.view(cid).shop.pins.length < 10; n++) {
          for (const o of app.service.view(cid).shop.offers) await d('shop.pin', { offerId: o.offerId });
          await d('shop.open', {});
        }
        await app.openBase(cid, 'shop');`);
      const tabs = page.getByTestId('shop-subtabs');
      const pinTab = tabs.locator('button', { hasText: 'Ghim' });
      await expect(pinTab).toContainText('10/10');
      await pinTab.click();
      await page.waitForTimeout(500);
      await shot(page, 'ghim-10');
      for (const chip of await tabs.locator('button').all()) {
        const m = await chip.evaluate((el) => {
          const b = el.getBoundingClientRect();
          const r = document.createRange();
          r.selectNodeContents(el);
          const c = r.getBoundingClientRect();
          return { w: b.width, l: c.left - b.left, r: b.right - c.right, t: el.textContent };
        });
        expect(m.w, m.t!).toBeGreaterThanOrEqual(44);
        if (m.t!.includes('Ghim')) expect(Math.min(m.l, m.r), m.t!).toBeGreaterThanOrEqual(6);
      }
      await expect(pinTab.locator('.icon')).toBeVisible();
      await expect(page.locator('.overlay.base')).not.toContainText('📌');
    });

    test('Màn thắng: anh hùng ăn mừng, đủ mọi nghề', async ({ page }) => {
      test.setTimeout(900_000); // 5 ván thật liên tiếp; máy tải cao mất 5–7 phút
      await newGameByKeyboard(page, 'Bo');
      const classes = await run<string[]>(page, `return [...app.content.classes.keys()];`);
      for (const [i, cls] of classes.entries()) {
        const level = `gen:forest:s98${i}|s=MQ01-01`;
        await run(page, `const c = await app.createCharacter({ name: 'N${i}', classId: '${cls}', gender: '${i % 2 ? 'female' : 'male'}' }); await app.play(c.id, '${level}');`);
        await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, level, { timeout: 60_000 });
        for (let k = 0; k < 15 && (await page.getByTestId('story-dialog').isVisible().catch(() => false)); k++) await page.getByTestId('story-next').click();
        await run(page, `await app.cmd('cheat.apply', { ops: [{ op: 'level', value: 20 }] }); await app.cmd('pet.choose', { petId: 'fox' }); app.bus.emit('cheat', { op: 'win' });`);
        await expect(page.getByTestId('firefly-card')).toHaveAttribute('data-step', '5', { timeout: 60_000 });
        await page.waitForTimeout(600);
        await shot(page, `thang-${cls}`);
        await expect(page.getByTestId('vic-cheer')).toHaveAttribute('data-cls', cls);
        await expect(page.getByTestId('vic-cheer').locator('.asprite:not(.ph)').first()).toBeVisible();
        await fits(page, '[data-testid="victory"]');
        const panel = (await page.getByTestId('victory').boundingBox())!;
        expect(panel.y).toBeGreaterThanOrEqual(0);
        expect(panel.y + panel.height).toBeLessThanOrEqual(h + 0.5);
        await tall(page, '[data-testid="victory"] button');
      }
    });
  });
}
