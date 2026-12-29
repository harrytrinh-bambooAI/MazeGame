import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251227-110 · Balo → Sách với nghề mới (CLASS-SKILL-PROPOSAL v1.02 mục 3): kho chiêu theo dòng, chạm chiêu rồi chạm ô 2 → ô đổi đúng.
// Ở 667×375 và 932×430: không cuộn dọc cả trang, mọi nút chiêu / ô ≥ 44 px.
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const OUT = 'Docs/qa/class-kit-ui';


const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;


/** Đo từng nút: hộp bao nằm trọn trong khung cắt của mọi cha (overflow ≠ visible) và trong khung nhìn, ≥ 44 px, tâm nút chạm trúng chính nó. KHÔNG cuộn hộ. */
const MEASURE = `(() => {
  const sel = '[data-testid^="kit-skill-"], [data-testid^="kit-slot-"], [data-testid="kit-book"] button, [data-testid="kit-upgrade"], [data-testid^="kit-rune-"]';
  const bad = [];
  const els = [...document.querySelectorAll(sel)].filter((e) => e.tagName === 'BUTTON');
  for (const el of els) {
    const r = el.getBoundingClientRect();
    const name = el.getAttribute('data-testid');
    let L = 0, T = 0, R = innerWidth, B = innerHeight;
    for (let p = el.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p);
      if (o.overflowX !== 'visible' || o.overflowY !== 'visible') {
        const q = p.getBoundingClientRect();
        L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom);
      }
    }
    if (r.left < L - 0.5 || r.top < T - 0.5 || r.right > R + 0.5 || r.bottom > B + 0.5) bad.push(name + ' ngoài khung cắt ' + [r.left, r.top, r.right, r.bottom].map(Math.round) + ' / ' + [L, T, R, B].map(Math.round));
    else {
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!top || !(el === top || el.contains(top))) bad.push(name + ' bị che bởi ' + (top ? top.tagName + '.' + top.className : 'null'));
    }
    if (r.width < 43.5 || r.height < 43.5) bad.push(name + ' nhỏ ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  // Nhãn dòng + nhãn Ấn không được cắt chữ (CLASS-UI-TEXT).
  for (const el of document.querySelectorAll('.kit-badge b, .kit-rune')) {
    if (el.scrollWidth > el.clientWidth + 0.5) bad.push('chữ bị cắt: ' + el.textContent + ' ' + el.scrollWidth + '>' + el.clientWidth);
    const b = el.getBoundingClientRect(), pr = el.closest('.bag-right')?.getBoundingClientRect();
    if (pr && (b.right > pr.right + 0.5 || b.bottom > pr.bottom + 0.5)) bad.push('nhãn ngoài khung: ' + el.textContent);
  }
  const right = document.querySelector('.bag-right');
  if (right && right.scrollHeight > right.clientHeight + 1) bad.push('.bag-right tràn ' + right.scrollHeight + '>' + right.clientHeight);
  if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('trang cuộn');
  return { n: els.length, bad };
})()`;
const fit = async (page: Page, label: string) => {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(700);
  const r = await page.evaluate(MEASURE) as { n: number; bad: string[] };
  expect(r.n, `${label}: có nút để đo`).toBeGreaterThan(5);
  expect(r.bad, label).toEqual([]);
};

// Chạy CẢ cấu hình phát hành (cờ Trấn Phái bật: Sách có thanh tab con) lẫn cờ tắt (như 0.9.0).
const LIVES = [true, false];
for (const live of LIVES) for (const { w, h } of SIZES) {
  test.describe(`Kho chiêu nghề mới ${w}x${h} · Trấn Phái ${live ? 'bật' : 'tắt'}`, () => {
    test.use({ viewport: { width: w, height: h } });

    for (const [cls, tag] of [['guardian', 'Sữa'], ['ranger', 'Bơ'], ['mage', 'Kem']] as const) {
      test(`Vừa khung · ${tag}: mọi nút trong khung cắt, chạm trúng, ≥ 44, không cuộn (chưa chọn / bậc 1 / bậc 3 + 4 Ấn / đã gắn)`, async ({ page }) => {
        await newGameByKeyboard(page, 'Bo');
        const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = ${live}; return c.id;`);
        await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 50'); await app.runCheat('trang 10'); for (const r of ['stun','heal','thrift','wide']) await app.runCheat('an ' + r + ' 1');`);
        await page.getByLabel('Sách kỹ năng').first().click();
        await expect(page.getByTestId('kit-vault')).toBeVisible();
        await page.waitForTimeout(6000);
        await fit(page, `${tag} ${w}x${h} chưa chọn`);
        await page.screenshot({ path: `${OUT}/fit-${tag}-chua-${w}x${h}${live ? "" : "-off"}.png` });
        // Chiêu mở ở dòng CUỐI (xa nhất).
        const last = page.locator('.kit-line').last().locator('.kit-skill:not(.locked)').first();
        await last.click();
        await expect(last).toHaveAttribute('aria-pressed', 'true');
        await fit(page, `${tag} ${w}x${h} bậc 1`);
        await page.screenshot({ path: `${OUT}/fit-${tag}-bac1-${w}x${h}${live ? "" : "-off"}.png` });
        await page.getByTestId('kit-upgrade').click();
        await page.getByTestId('kit-upgrade').click();
        await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '3');
        await fit(page, `${tag} ${w}x${h} bậc 3 + 4 Ấn`);
        await page.screenshot({ path: `${OUT}/fit-${tag}-bac3-${w}x${h}${live ? "" : "-off"}.png` });
        await page.getByTestId('kit-rune-stun').click();
        await expect(page.getByTestId('kit-rune')).toHaveText('Ấn: Ấn Choáng');
        await fit(page, `${tag} ${w}x${h} đã gắn Ấn (Tháo)`);
        await page.screenshot({ path: `${OUT}/fit-${tag}-gan-${w}x${h}${live ? "" : "-off"}.png` });
        // Bỏ chọn: chạm lại chiêu đang chọn.
        await last.click();
        await expect(last).toHaveAttribute('aria-pressed', 'false');
        await expect(page.getByTestId('kit-book')).toHaveCount(0);
        await fit(page, `${tag} ${w}x${h} sau bỏ chọn`);
      });
    }

    test('Balo → Sách: kho theo dòng, chạm chiêu rồi ô 2 → ô 2 đổi, ô 1/3 giữ, không cuộn, nút ≥ 44', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); app.content.talents.live = ${live}; await app.runCheat('level 30'); return app.store.get().charId;`);
      await app(page, `await app.openBase('${id}', 'bag');`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId('kit-vault')).toBeVisible();
      await page.waitForTimeout(6000); // chờ toast lên cấp tan, khỏi che ảnh chụp
      for (const line of ['kim', 'tho']) await expect(page.getByTestId(`kit-line-${line}`)).toBeVisible();
      // Chiêu cấp 40 còn khoá ở cấp 30; chiêu cấp 10 đã mở.
      await expect(page.getByTestId('kit-skill-kit_guardian_tho_40')).toHaveAttribute('data-locked', '1');
      await expect(page.getByTestId('kit-skill-kit_guardian_tho_10')).toHaveAttribute('data-locked', '0');
      const slot = (n: number) => page.getByTestId(`kit-slot-${n}`).getAttribute('data-skill');
      const before = [await slot(1), await slot(2), await slot(3)];
      expect(before.every(Boolean)).toBe(true);
      expect(before).not.toContain('kit_guardian_tho_10');

      // Mọi nút chiêu / ô ≥ 44 px.
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid^="kit-skill-"], [data-testid^="kit-slot-"]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length,
      );
      expect(small).toBe(0);
      await page.screenshot({ path: `${OUT}/kho-${w}x${h}${live ? "" : "-off"}.png` });

      const set10 = page.getByTestId('kit-skill-kit_guardian_tho_10');
      await set10.click();
      await expect(set10).toHaveAttribute('aria-pressed', 'true');
      await page.screenshot({ path: `${OUT}/chon-${w}x${h}${live ? "" : "-off"}.png` });
      await page.getByTestId('kit-slot-2').click();
      await expect(page.getByTestId('kit-slot-2')).toHaveAttribute('data-skill', 'kit_guardian_tho_10');
      expect(await slot(1)).toBe(before[0]);
      expect(await slot(3)).toBe(before[2]);
      expect(await app<boolean>(page, `return !!app.service.view('${id}').character.flags['kitslot:2:kit_guardian_tho_10'];`)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
      await page.screenshot({ path: `${OUT}/sau-${w}x${h}${live ? "" : "-off"}.png` });
    });

    test('Tai thỏ (trên 24, phải 44, dưới 20, trái 44): Kem cấp 50, mọi nút chiêu / ô nằm trong vùng an toàn, nhãn không cắt', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); app.content.talents.live = ${live}; return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 50'); await app.runCheat('trang 10');`);
      await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...a: number[]) => void }).__mcaSafeArea(24, 44, 20, 44));
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId('kit-vault')).toBeVisible();
      await page.waitForTimeout(6000);
      const check = async (label: string) => {
        await page.mouse.move(0, 0);
        await page.waitForTimeout(500);
        const bad = await page.evaluate(() => {
          const out: string[] = [];
          for (const el of document.querySelectorAll('[data-testid^="kit-skill-"], [data-testid^="kit-slot-"], [data-testid="kit-book"] button, [data-testid="kit-upgrade"], [data-testid^="kit-rune-"], .kit-badge b, .kit-rune')) {
            const r = el.getBoundingClientRect();
            if (r.top < 24 - 0.5 || r.bottom > innerHeight - 20 + 0.5 || r.left < 44 - 0.5 || r.right > innerWidth - 44 + 0.5) out.push((el.getAttribute('data-testid') ?? el.textContent) + ' ngoài vùng an toàn ' + [r.left, r.top, r.right, r.bottom].map(Math.round));
            if ((el.matches('.kit-badge b, .kit-rune')) && el.scrollWidth > el.clientWidth + 0.5) out.push('chữ bị cắt: ' + el.textContent);
          }
          return out;
        });
        expect(bad, label).toEqual([]);
      };
      await check(`Kem ${w}x${h} tai thỏ chưa chọn`);
      await page.screenshot({ path: `${OUT}/taitho-Kem-chua-${w}x${h}${live ? "" : "-off"}.png` });
      const last = page.locator('.kit-line').last().locator('.kit-skill:not(.locked)').first();
      await last.click();
      await check(`Kem ${w}x${h} tai thỏ bậc 1`);
      await page.screenshot({ path: `${OUT}/taitho-Kem-bac1-${w}x${h}${live ? "" : "-off"}.png` });
    });

    test('Nâng bậc chiêu mốc: ⭐ tăng, trang trừ đúng; bậc 3 gắn Ấn → hiện đúng, tháo → trống', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); app.content.talents.live = ${live}; await app.runCheat('level 30'); await app.runCheat('trang 10'); await app.runCheat('an stun 1'); return app.store.get().charId;`);
      const qty = (key: string) => app<number>(page, `return app.service.view('${id}').stacks.get('${key}')?.qty ?? 0;`);
      expect(await qty('page:skill')).toBe(10);
      await app(page, `await app.openBase('${id}', 'bag');`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await page.waitForTimeout(6000);
      const sk = page.getByTestId('kit-skill-kit_guardian_tho_10');
      await sk.click();
      const stars = page.getByTestId('kit-book-tier');
      await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '1');
      await expect(stars).toContainText('⭐');
      const starCount = async () => ((await stars.innerText()).match(/⭐/g) ?? []).length;
      expect(await starCount()).toBe(1);
      await expect(page.getByText('Ô Ấn mở ở bậc 3')).toBeVisible();
      await page.screenshot({ path: `${OUT}/bac1-${w}x${h}${live ? "" : "-off"}.png` });
      // Bậc 1→2 tốn 2 trang, 2→3 tốn 4 trang.
      await page.getByTestId('kit-upgrade').click();
      await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '2');
      expect(await starCount()).toBe(2);
      expect(await qty('page:skill')).toBe(8);
      await expect(sk.locator('.kit-star')).toHaveText('⭐2');
      await page.getByTestId('kit-upgrade').click();
      await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '3');
      expect(await starCount()).toBe(3);
      expect(await qty('page:skill')).toBe(4);
      await expect(page.getByTestId('kit-upgrade')).toHaveCount(0);
      await expect(page.getByTestId('kit-rune')).toHaveText('Ấn: trống');
      // Gắn Ấn Choáng → hiện đúng, túi trừ 1; tháo → trả lại.
      await page.getByTestId('kit-rune-stun').click();
      await expect(page.getByTestId('kit-rune')).toHaveText('Ấn: Ấn Choáng');
      expect(await qty('rune:stun')).toBe(0);
      expect(await app<boolean>(page, `return !!app.service.view('${id}').character.flags['rune:kit_guardian_tho_10:stun'] || Object.keys(app.service.view('${id}').character.flags).some((k) => k.includes('kit_guardian_tho_10') && k.includes('stun'));`)).toBe(true);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid="kit-book"] button, [data-testid^="kit-skill-"], [data-testid^="kit-slot-"]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length,
      );
      expect(small).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
      await page.screenshot({ path: `${OUT}/an-${w}x${h}${live ? "" : "-off"}.png` });
      await page.getByTestId('kit-rune-off').click();
      await expect(page.getByTestId('kit-rune')).toHaveText('Ấn: trống');
      expect(await qty('rune:stun')).toBe(1);
    });
  });
}
