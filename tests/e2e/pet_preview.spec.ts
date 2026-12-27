import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Tab Pet: vùng bên phải hiện hình chuyển động của pet đang chọn. Ảnh: Docs/qa/pet-preview/ (PHASE=truoc|sau).
const PHASE = process.env['PHASE'] ?? 'sau';
mkdirSync('Docs/qa/pet-preview', { recursive: true });
test.use({ actionTimeout: 20_000, hasTouch: true, isMobile: true });
test.setTimeout(120_000);
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }, { w: 1920, h: 1080 }] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

async function openPet(page: Page) {
  await newGameByKeyboard(page, 'Bo');
  await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 200000 }); await app.cmd('pet.choose', { petId: 'fox' }); await app.openBase(id, 'pet');`);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('hình xem trước chạy anim, đổi pet đổi hình, không chồng chữ, không cuộn', async ({ page }) => {
      await openPet(page);
      await page.screenshot({ path: `Docs/qa/pet-preview/${PHASE}-${w}x${h}.png` });
      const pv = page.getByTestId('pet-preview');
      await expect(pv).toBeVisible();
      await expect(pv).toHaveAttribute('data-pet', 'fox');
      const sprite = pv.locator('.asprite[data-clip]');
      await expect(sprite).toHaveAttribute('data-clip', 'move_side');
      const f0 = await sprite.getAttribute('data-frame');
      await expect.poll(() => sprite.getAttribute('data-frame'), { timeout: 5000 }).not.toBe(f0);
      // Pet bay → clip đứng/bay khác pet đi bộ; đổi pet → hình đổi.
      await page.getByTestId('pet-drone').click();
      await expect(pv).toHaveAttribute('data-pet', 'drone');
      await expect(pv.locator('.asprite[data-clip]')).toHaveAttribute('data-clip', 'move_side');
      await expect(pv).toHaveAttribute('data-move', 'fly');
      // Không chồng chữ: khung xem trước không giao với khung chi tiết / ngoại hình; không cuộn dọc.
      const bad = await page.evaluate(() => {
        const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        const p = r('[data-testid=pet-preview]');
        const out: string[] = [];
        for (const s of ['[data-testid=pet-detail]', '.pet-side h3', '.pet-split .classes']) {
          const o = r(s);
          if (p.left < o.right - 1 && o.left < p.right - 1 && p.top < o.bottom - 1 && o.top < p.bottom - 1) out.push(`chồng ${s}`);
        }
        if (p.right > innerWidth + 1 || p.bottom > innerHeight + 1) out.push('tràn khung');
        if (document.scrollingElement!.scrollHeight > innerHeight + 1) out.push('trang cuộn');
        for (const e of document.querySelectorAll<HTMLElement>('.pet-tab, .pet-tab *')) {
          const cs = getComputedStyle(e);
          if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 1) out.push(`cuộn ${e.className}`);
        }
        return out;
      });
      expect(bad).toEqual([]);
      await page.screenshot({ path: `Docs/qa/pet-preview/${PHASE}-${w}x${h}-drone.png` });
    });

    test('giảm chuyển động: hình đứng yên', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openPet(page);
      const sprite = page.getByTestId('pet-preview').locator('.asprite[data-clip]');
      await expect(sprite).toBeVisible();
      const f0 = await sprite.getAttribute('data-frame');
      await page.waitForTimeout(1200);
      expect(await sprite.getAttribute('data-frame')).toBe(f0);
    });

    test('ngoại hình đã chọn hiện trên hình xem trước', async ({ page }) => {
      await openPet(page);
      const sk = await app<string[]>(page, `return app.content.pets.skins.map(s => s.flag + '|' + s.id);`);
      const [flag, id] = sk[0]!.split('|');
      await app(page, `const cid = app.store.get().charId; await app.cmd('dev.grant', { flags: ['${flag}'] }); await app.openBase(cid, 'pet');`);
      await page.getByTestId(`pet-skin-${id}`).click();
      await expect(page.getByTestId('pet-preview')).toHaveAttribute('data-skin', id!);
      await expect(page.getByTestId('pet-preview').locator('.pet-preview-skin')).toBeVisible();
    });
  });
}
