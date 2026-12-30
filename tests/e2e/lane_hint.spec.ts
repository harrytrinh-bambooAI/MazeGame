import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251229-352 · US-092-6 Gợi Ý Lối (AC-092-6-1..4, FC-092-6-5, PD-526). Mở từ tab Trấn Phái ở Làng (nút 💡).
const SIZES = [
  { w: 667, h: 375, sa: [0, 0, 0, 0] },
  { w: 932, h: 430, sa: [0, 0, 0, 0] },
  { w: 812, h: 375, sa: [0, 44, 21, 44] }, // sa-t, sa-r, sa-b, sa-l (sa 21 = đáy)
] as const;
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/w352shots';
const LANES: Record<string, [string, string]> = { guardian: ['khien_day_len', 'giao_xuyen_nay'], mage: ['set_nhay', 'phep_kich_phep'], ranger: ['dau_chong', 'ha_mot_no_nhieu'] };

const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

async function open(page: Page, cls: string, sa: readonly number[], mutate = '') {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = true; ${mutate} return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag');`);
  await page.evaluate((s) => {
    const st = document.documentElement.style;
    st.setProperty('--sa-t', `${s[0]}px`); st.setProperty('--sa-r', `${s[1]}px`); st.setProperty('--sa-b', `${s[2]}px`); st.setProperty('--sa-l', `${s[3]}px`);
  }, sa);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.locator('[data-testid=talent-tree], [data-testid=talent-ring]').first()).toBeVisible();
  return id;
}

const lanePicked = (page: Page, id: string, cls: string) => app<string[]>(page, `const c = app.service.view('${id}').character; return Object.keys(c.flags).filter((f) => f.startsWith('tal:${cls}:'));`);

const MEASURE = `(() => {
  const bad = [];
  const root = document.querySelector('.lh-dlg');
  for (const el of document.querySelectorAll('.lh-dlg button')) {
    const r = el.getBoundingClientRect(), n = el.getAttribute('data-testid');
    if (r.width < 43.5 || r.height < 43.5) bad.push(n + ' nhỏ ' + Math.round(r.width) + 'x' + Math.round(r.height));
    if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push(n + ' ra ngoài màn');
  }
  if (root.scrollHeight > root.clientHeight + 1) bad.push('hộp cuộn');
  const v = document.querySelector('.lh-veil'), q = root.getBoundingClientRect();
  const cs = getComputedStyle(v);
  if (q.left < parseFloat(cs.paddingLeft) - 0.5 || q.right > innerWidth - parseFloat(cs.paddingRight) + 0.5 || q.bottom > innerHeight - parseFloat(cs.paddingBottom) + 0.5) bad.push('chui vào vùng --sa-*');
  for (const el of root.querySelectorAll('b, small')) if (el.scrollWidth > el.clientWidth + 0.5 && getComputedStyle(el).whiteSpace === 'nowrap') bad.push('chữ cắt: ' + el.textContent);
  if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('trang cuộn');
  return bad;
})()`;
const fit = async (page: Page, label: string) => {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(250);
  expect(await page.evaluate(MEASURE), label).toEqual([]);
};

for (const { w, h, sa } of SIZES) {
  test.describe(`Gợi Ý Lối ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('AC-092-6-1 · 2 câu, mỗi câu đúng 3 icon 👥 💥 🛡, ≤ 3 lựa chọn một màn; AC-092-6-3 vừa khung', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, 'guardian', sa);
      await page.getByTestId('lane-hint-open').click();
      for (const q of [1, 2]) {
        await expect(page.getByTestId('lane-hint-answer')).toHaveCount(3);
        expect(await page.getByTestId('lane-hint-answer').locator('.ic').allInnerTexts()).toEqual(['👥', '💥', '🛡']);
        expect(await page.locator('.lh-dlg button').count()).toBeLessThanOrEqual(4); // 3 icon + ✖ bỏ qua
        await fit(page, `câu ${q} ${w}x${h}`);
        expect(await page.getByTestId('lane-hint-answer').first().evaluate((e) => getComputedStyle(e).transitionDuration), 'giảm chuyển động').toBe('0s');
        if (q === 1) await page.screenshot({ path: `${OUT}/lh-q1-${w}x${h}.png`, timeout: 20_000, animations: 'disabled' });
        await page.getByTestId('lane-hint-answer').nth(2).click();
      }
      await expect(page.getByTestId('lane-hint-pick')).toHaveCount(1);
      await expect(page.getByTestId('lane-hint-alt')).toHaveCount(1);
      expect(await page.locator('.lh-dlg button').count()).toBeLessThanOrEqual(3);
      await fit(page, `kết quả ${w}x${h}`);
      await page.screenshot({ path: `${OUT}/lh-res-${w}x${h}.png`, timeout: 20_000, animations: 'disabled' });
    });

    test('AC-092-6-2 · 🛡🛡 → Khiên gợi ý, Giáo dự phòng; 💥💥 → Giáo gợi ý; cả hai thuộc nghề (Hộ vệ)', async ({ page }) => {
      await open(page, 'guardian', sa);
      for (const [pair, want, alt] of [[[2, 2], 'khien_day_len', 'giao_xuyen_nay'], [[1, 1], 'giao_xuyen_nay', 'khien_day_len']] as const) {
        await page.getByTestId('lane-hint-open').click();
        for (const i of pair) await page.getByTestId('lane-hint-answer').nth(i).click();
        await expect(page.getByTestId('lane-hint-pick')).toHaveAttribute('data-lane', want);
        await expect(page.getByTestId('lane-hint-alt')).toHaveAttribute('data-lane', alt);
        await page.getByTestId('lane-hint-close').click();
      }
    });

    test('AC-092-6-2 · hòa điểm → Lối cũ là gợi ý (Pháp sư, dữ liệu hòa)', async ({ page }) => {
      await open(page, 'mage', sa, `for (const l of app.content.engines.lanes) l.laneHints = { '👥': 1, '💥': 1, '🛡': 1 };`);
      await page.getByTestId('lane-hint-open').click();
      await page.getByTestId('lane-hint-answer').nth(1).click();
      await page.getByTestId('lane-hint-answer').nth(2).click();
      await expect(page.getByTestId('lane-hint-pick')).toHaveAttribute('data-lane', LANES.mage[0]);
    });

    test('PD-526 · chưa có ánh xạ → không có nút Gợi ý', async ({ page }) => {
      await open(page, 'ranger', sa, `for (const l of app.content.engines.lanes) if (l.classId === 'ranger') delete l.laneHints;`);
      await expect(page.getByTestId('talent-ring')).toBeVisible();
      await expect(page.getByTestId('lane-hint-open')).toHaveCount(0);
    });

    test('AC-092-6-4 · bỏ qua (✖ / Esc) → không phạt, Lối giữ như cũ, không ghi cờ', async ({ page }) => {
      const id = await open(page, 'guardian', sa);
      const before = await lanePicked(page, id, 'guardian');
      await page.getByTestId('lane-hint-open').click();
      await page.getByTestId('lane-hint-answer').nth(1).click();
      await page.getByTestId('lane-hint-close').click();
      await expect(page.getByTestId('lane-hint')).toHaveCount(0);
      await page.getByTestId('lane-hint-open').click();
      await page.getByTestId('lane-hint-answer').nth(1).click();
      await page.getByTestId('lane-hint-answer').nth(1).click();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('lane-hint')).toHaveCount(0);
      expect(await lanePicked(page, id, 'guardian')).toEqual(before);
    });

    test('AC-092-6-2 · chạm Lối dự phòng → chọn Lối đó (lệnh talent.pick), màn đóng', async ({ page }) => {
      const id = await open(page, 'guardian', sa);
      await page.getByTestId('lane-hint-open').click();
      await page.getByTestId('lane-hint-answer').nth(1).click();
      await page.getByTestId('lane-hint-answer').nth(1).click();
      await page.getByTestId('lane-hint-pick').click(); // 💥💥 → Giáo
      await expect(page.getByTestId('lane-hint')).toHaveCount(0);
      await expect.poll(async () => (await lanePicked(page, id, 'guardian')).some((f) => f.includes('giao_xuyen_nay')), { timeout: 10_000 }).toBe(true);
    });

    test('FC-092-6-5 · không "Thử 3 phút", không ô nhập chữ', async ({ page }) => {
      await open(page, 'guardian', sa);
      await page.getByTestId('lane-hint-open').click();
      await expect(page.locator('.lh-dlg input, .lh-dlg textarea')).toHaveCount(0);
      await expect(page.locator('.lh-dlg')).not.toContainText('Thử 3 phút');
    });
  });
}
