import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251231-778 · T4-LAYOUT-098 mục 2: Kho chiêu Pháp sư có chiêu phụ Trấn Phái (4 hàng) không bị cắt hàng cuối.
// Khổ: rộng, cao, lề trái/phải (tai thỏ), lề dưới.
const SIZES = [
  { w: 667, h: 375, side: 0, bottom: 0 },
  { w: 812, h: 375, side: 44, bottom: 21 },
  { w: 844, h: 390, side: 47, bottom: 21 },
  { w: 932, h: 430, side: 0, bottom: 0 },
];
const OUT = process.env['SHOTS'] ?? 'test-results/k778';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

const measure = (page: Page, sab: number) =>
  page.evaluate((b) => {
    const box = document.querySelector('[data-testid="kit-vault"]')!.closest<HTMLElement>('.bag-right')!;
    const br = box.getBoundingClientRect();
    const visible = Math.min(br.bottom - parseFloat(getComputedStyle(box).paddingBottom), innerHeight - b);
    const lines = [...document.querySelectorAll('.kit-line')].map((e) => Math.max(...[...e.querySelectorAll('.kit-skill, .kit-badge')].map((x) => x.getBoundingClientRect().bottom)));
    const small = [...document.querySelectorAll('.kit-slot, .kit-skill')].map((e) => e.getBoundingClientRect()).filter((r) => r.width < 43.9 || r.height < 43.9).length;
    const badges = [...document.querySelectorAll<HTMLElement>('.kit-badge b')];
    // Cắt = chữ lòi khỏi khung phải (bị xén) hoặc đè lên ô chiêu bên cạnh. Màn thấp (≤ 400) tên hàng còn phải gọn một dòng để hàng cao đúng 44 px; màn cao hơn được xuống dòng như cũ.
    const left = box.getBoundingClientRect().left;
    const cut = badges
      .filter((e) => {
        const r = e.getBoundingClientRect();
        const next = e.closest('.kit-line')!.querySelector('.kit-skill')!.getBoundingClientRect().left;
        return e.scrollWidth > e.clientWidth + 0.5 || r.left < left - 0.5 || r.right > next + 0.5 || (innerHeight <= 400 && e.offsetHeight > 13);
      })
      .map((e) => e.textContent);
    return { visible, lines, small, cut, scroll: box.scrollHeight - box.clientHeight };
  }, sab);

for (const sz of SIZES) {
  test.describe(`${sz.w}x${sz.h} lề ${sz.side}/${sz.bottom}`, () => {
    test.use({ viewport: { width: sz.w, height: sz.h }, hasTouch: true });
    test('Pháp sư đủ chiêu phụ Trấn Phái: 4 hàng nằm trong vùng thấy được', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); app.content.talents.live = true; return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40'); for (const n of ['f0','f1','f2']) await app.runCheat('flag tal:mage:he1.' + n);`);
      if (sz.side) await page.evaluate(([s, b]) => (window as unknown as { __mcaSafeArea: (...a: number[]) => void }).__mcaSafeArea(0, s!, b!, s!), [sz.side, sz.bottom]);
      await page.getByLabel('Sách kỹ năng').first().click();
      await page.getByTestId('book-sub-kit').click({ timeout: 3000 }).catch(() => {});
      await expect(page.locator('.kit-line')).toHaveCount(4);
      await expect(page.getByTestId('kit-line-talent').locator('.kit-skill')).toHaveCount(3);
      await page.waitForTimeout(6000); // chờ toast tan, khỏi che ảnh
      await page.screenshot({ path: `${OUT}/mage-${sz.w}x${sz.h}.png` });
      const m = await measure(page, sz.bottom);
      console.log(`${sz.w}x${sz.h}`, JSON.stringify(m));
      expect(Math.max(...m.lines), 'đáy hàng cuối').toBeLessThanOrEqual(m.visible + 0.5);
      expect(m.small).toBe(0);
      expect(m.cut).toEqual([]);
      expect(m.scroll).toBeLessThanOrEqual(0);
      // Chọn chiêu ở hàng 1 (có bảng sách) và gắn chiêu hàng 4 vào ô 2: vẫn không cuộn.
      await page.locator('.kit-line').first().locator('.kit-skill:not(.locked)').first().click();
      const picked = await measure(page, sz.bottom);
      expect(Math.max(...picked.lines), 'đáy khi đang chọn').toBeLessThanOrEqual(picked.visible + 0.5);
      expect(picked.small).toBe(0);
      await page.screenshot({ path: `${OUT}/mage-chon-${sz.w}x${sz.h}.png` });
      await page.locator('.kit-line').first().locator('.kit-skill[aria-pressed="true"]').click();
      await page.getByTestId('kit-skill-tal_mage_he1_f2').click();
      await page.getByTestId('kit-slot-2').click();
      await expect(page.getByTestId('kit-slot-2')).toHaveAttribute('data-skill', 'tal_mage_he1_f2');
    });
  });
}
