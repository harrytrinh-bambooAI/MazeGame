import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// IN-42 · khung nâng bậc chiêu: có/cần + icon sách (xanh đủ / đỏ thiếu), so sánh bậc, nguồn kiếm trang, bậc tối đa; vừa 667×375 + 932×430.
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
const OUT = 'Docs/qa/kit-upgrade';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

const MEASURE = `(() => {
  const bad = [];
  for (const el of document.querySelectorAll('[data-testid="kit-book"] button, [data-testid="kit-upgrade"]')) {
    const r = el.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) bad.push(el.getAttribute('data-testid') + ' nhỏ ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  const right = document.querySelector('.bag-right');
  const pr = right && right.getBoundingClientRect();
  for (const el of document.querySelectorAll('.kit-book *, .kit-hint')) {
    if (el.scrollWidth > el.clientWidth + 0.5 && getComputedStyle(el).display !== 'inline') bad.push('chữ bị cắt: ' + el.textContent);
    const b = el.getBoundingClientRect();
    if (pr && b.width && (b.right > pr.right + 0.5 || b.bottom > pr.bottom + 0.5 || b.left < pr.left - 0.5)) bad.push('ngoài khung: ' + el.className + ' ' + el.textContent);
  }
  if (right && right.scrollHeight > right.clientHeight + 1) bad.push('.bag-right tràn ' + right.scrollHeight + '>' + right.clientHeight);
  if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('trang cuộn');
  return bad;
})()`;
const fit = async (page: Page, label: string) => {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(500);
  expect(await page.evaluate(MEASURE), label).toEqual([]);
};

for (const { w, h } of SIZES) {
  test.describe(`Nâng bậc chiêu ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });
    for (const [cls, tag] of [['guardian', 'Sua'], ['ranger', 'Bo'], ['mage', 'Kem']] as const) {
      test(`${tag}: có/cần, so sánh, nguồn, tối đa, vừa khung`, async ({ page }) => {
        await newGameByKeyboard(page, 'Bo');
        const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); return c.id;`);
        await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 50'); await app.runCheat('trang 1');`);
        await page.getByLabel('Sách kỹ năng').first().click();
        await expect(page.getByTestId('kit-vault')).toBeVisible();
        await page.waitForTimeout(6000);
        await page.locator('.kit-line').last().locator('.kit-skill:not(.locked)').first().click();
        // Thiếu: 1/2 đỏ.
        await expect(page.getByTestId('kit-need')).toHaveText(/1\s*\/\s*2/);
        await expect(page.getByTestId('kit-need')).toHaveAttribute('data-ok', '0');
        const col = (sel: string) => page.locator(sel).evaluate((e) => getComputedStyle(e).color);
        const red = await col('.kit-need b');
        await expect(page.getByTestId('kit-need').locator('.icon')).toBeVisible();
        await expect(page.getByTestId('kit-upgrade')).toBeDisabled();
        await expect(page.getByTestId('kit-compare')).toContainText('⭐1→⭐2');
        await expect(page.getByTestId('kit-compare')).toContainText('→');
        await expect(page.getByTestId('kit-source')).toContainText('nhiệm vụ');
        await expect(page.getByTestId('kit-source')).toContainText('boss');
        await expect(page.getByTestId('kit-source')).toContainText('tối đa ⭐3');
        await fit(page, `${tag} ${w}x${h} thiếu`);
        await page.screenshot({ path: `${OUT}/${tag}-thieu-${w}x${h}.png` });
        // Đủ: 10/2 xanh.
        await app(page, `await app.runCheat('trang 9');`);
        await expect(page.getByTestId('kit-need')).toHaveText(/10\s*\/\s*2/);
        await expect(page.getByTestId('kit-need')).toHaveAttribute('data-ok', '1');
        expect(await col('.kit-need b')).not.toBe(red);
        await fit(page, `${tag} ${w}x${h} đủ`);
        await page.screenshot({ path: `${OUT}/${tag}-du-${w}x${h}.png` });
        await page.getByTestId('kit-upgrade').click();
        await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '2');
        await expect(page.getByTestId('kit-need')).toHaveText(/8\s*\/\s*4/);
        await expect(page.getByTestId('kit-compare')).toContainText('⭐2→⭐3');
        await fit(page, `${tag} ${w}x${h} bậc 2`);
        await page.screenshot({ path: `${OUT}/${tag}-bac2-${w}x${h}.png` });
        await page.getByTestId('kit-upgrade').click();
        await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '3');
        await expect(page.getByTestId('kit-need')).toHaveCount(0);
        await expect(page.getByTestId('kit-book-tier')).toContainText('tối đa');
        await fit(page, `${tag} ${w}x${h} bậc 3`);
        await page.screenshot({ path: `${OUT}/${tag}-bac3-${w}x${h}.png` });
      });
    }
  });
}

test('Tai thỏ: khung nâng bậc nằm trong vùng an toàn', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 50'); await app.runCheat('trang 10');`);
  await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...a: number[]) => void }).__mcaSafeArea(24, 44, 20, 44));
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.waitForTimeout(6000);
  await page.locator('.kit-line').last().locator('.kit-skill:not(.locked)').first().click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(500);
  const bad = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll('.kit-book, .kit-book *')) {
      const r = el.getBoundingClientRect();
      if (r.width && (r.left < 44 - 0.5 || r.right > innerWidth - 44 + 0.5 || r.top < 24 - 0.5 || r.bottom > innerHeight - 20 + 0.5)) out.push(el.className + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round));
    }
    return out;
  });
  expect(bad).toEqual([]);
  await page.screenshot({ path: `${OUT}/taitho-667x375.png` });
});
