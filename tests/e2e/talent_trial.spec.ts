import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251229-315 · US-091-10 phần hiện (AC-10-3/4/5): Thử Luyện trong Nhật ký nhiệm vụ + thông báo mở tầng. Cờ = `app.content.talents.live` (B-314).
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/m315shots';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

async function play(page: Page, level: number, flags: string[], live: boolean, query?: string) {
  await newGameByKeyboard(page, 'Bo', { query });
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); app.content.talents.live = ${live}; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  await app(page, `await app.play('${id}', 'gen:forest:b315-t');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
  await page.evaluate(() => (window.__mca!.hud() as unknown as { openQuestBoard(): void }).openQuestBoard());
  await expect(page.getByTestId('quest-board')).toBeVisible();
  return id;
}

const MEASURE = `(() => {
  const bad = [];
  for (const el of document.querySelectorAll('.qb-panel button')) {
    const r = el.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) bad.push((el.getAttribute('data-testid') || el.className) + ' nhỏ ' + Math.round(r.width) + 'x' + Math.round(r.height));
    if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.left < -0.5 || r.top < -0.5) bad.push((el.getAttribute('data-testid') || el.className) + ' ra ngoài màn');
  }
  const p = document.querySelector('.qb-panel');
  if (p) { const q = p.getBoundingClientRect(); if (q.bottom > innerHeight + 0.5 || q.top < -0.5) bad.push('khung nhiệm vụ ra ngoài màn'); }
  for (const l of document.querySelectorAll('.qb-list')) if (l.scrollHeight > l.clientHeight + 1) bad.push('danh sách tràn ' + l.scrollHeight + '>' + l.clientHeight);
  if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('trang cuộn');
  return bad;
})()`;

// 812×375 kèm vùng an toàn iPhone 12/13 mini (?sa=0,50,21,50): danh sách vẫn không cuộn.
const SA = '&sa=0,50,21,50';
for (const vp of [{ width: 667, height: 375 }, { width: 812, height: 375, q: SA }, { width: 932, height: 430 }]) {
  test.describe(`Thử Luyện ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true });

    test('AC-091-10-3 · cấp 10 thấy Thử Gan, chưa thấy Thử Trí / Đội / Lòng; không cuộn, nút ≥ 44', async ({ page }) => {
      await play(page, 10, [], true, vp.q);
      await expect(page.getByTestId('trial-guardian-10')).toBeVisible();
      await expect(page.locator('[data-testid^="trial-guardian-"]')).toHaveCount(1);
      await page.getByTestId('trial-guardian-10').click();
      await expect(page.getByTestId('trial-card')).toContainText('Thử Gan');
      await expect(page.getByTestId('trial-card')).toContainText('Một mình');
      await expect(page.getByTestId('trial-go')).toBeVisible();
      expect(await page.evaluate(MEASURE)).toEqual([]);
      await page.screenshot({ path: `${OUT}/m315-11-thu-luyen-${vp.width}x${vp.height}.png` });
    });

    test('AC-091-10-3 · cấp 40: đủ 4 dòng Thử Luyện vẫn vừa khung, không cuộn', async ({ page }) => {
      await play(page, 40, [], true, vp.q);
      await expect(page.locator('[data-testid^="trial-guardian-"]')).toHaveCount(4);
      expect(await page.evaluate(MEASURE)).toEqual([]);
    });

    test('AC-091-1-1 · cờ tắt: không có Thử Luyện nào trong Nhật ký', async ({ page }) => {
      await play(page, 40, [], false, vp.q);
      await expect(page.locator('[data-testid^="trial-"]')).toHaveCount(0);
    });

    test('AC-091-10-4 · xong Thử Gan: thẻ ✔ Xong, thông báo mở tầng hiện rồi tự ẩn', async ({ page }) => {
      const id = await play(page, 10, [], true, vp.q);
      await page.getByTestId('trial-guardian-10').click();
      await expect(page.getByTestId('trial-done')).toHaveCount(0);
      await app(page, `await app.runCheat('flag story:TL-guardian-10');`);
      await page.evaluate(() => (window.__mca!.app.store as unknown as { set(p: object): void }).set({}));
      await expect(page.getByTestId('tier-unlocked')).toBeVisible();
      await expect(page.getByTestId('tier-unlocked')).toContainText('Khiên Vững');
      await page.screenshot({ path: `${OUT}/m315-12-thu-luyen-xong-${vp.width}x${vp.height}.png` });
      await expect(page.getByTestId('tier-unlocked')).toBeHidden({ timeout: 5000 });
      void id;
    });
  });
}
