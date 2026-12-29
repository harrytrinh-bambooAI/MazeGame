// June · chẩn đoán X-1: .bag-right cuộn dọc ở 667×375 + tai thỏ — chỉ ở tab Lối hay cả tab cũ?
import { appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from '../../../../tests/e2e/helpers';

const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const m = (page: Page) => page.evaluate(() => { const r = document.querySelector('.bag-right') as HTMLElement; return `${r.scrollHeight}>${r.clientHeight} (dư ${r.scrollHeight - r.clientHeight}px)`; });
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
for (const sa of ['', '&sa=0,59,21,59', '&sa=0,0,21,0']) {
  test(`chẩn đoán sa="${sa}"`, async ({ page }) => {
    await newGameByKeyboard(page, 'Bo', { query: sa });
    const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); app.content.talents.live = true; return c.id;`);
    await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 22'); for (const f of ['story:TL-guardian-10','story:TL-guardian-20','tal:guardian:khien_day_len.t1','mastery:guardian:khien_day_len:2']) await app.runCheat('flag ' + f);`);
    await page.getByLabel('Sách kỹ năng').first().click();
    const out: string[] = [];
    await page.getByTestId('book-sub-kit').click(); await page.waitForTimeout(300); out.push('tab kho chiêu cũ: ' + (await m(page)));
    await page.getByTestId('book-sub-talent').click(); await page.waitForTimeout(300); out.push('tab Lối mặc định: ' + (await m(page)));
    for (const t of ['t1', 't2', 't3', 't4']) { await page.getByTestId(`talent-node-${t}`).click(); await page.waitForTimeout(250); out.push(`chọn ${t}: ` + (await m(page))); }
    appendFileSync('/Users/harry/.claude/jobs/51cfd598/tmp/h333/Docs/qa/tc091-r2/logs/x1-diag.log', `sa="${sa}" ${out.join(' · ')}\n`);
    expect(1).toBe(1);
  });
}
