// Helen (QT-1) · TC-041 đợt 2 · B2: BAG-03-3 (máy sạch), BAG-04-5 ma trận trạng thái khối
import { test, type Page } from '@playwright/test';
import { chk, ev, expect, markShot, rec, shot, sleep, SA } from './common';
import { skipTutorials, waitForMaze } from '../../../../tests/e2e/helpers';

const SIZES = [{ w: 667, h: 375, tag: '667x375' }, { w: 932, h: 430, tag: '932x430' }];
async function boot(browser: any, w: number, h: number, name = 'Thử') {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page: Page = await ctx.newPage(); await skipTutorials(page);
  await page.goto('/?res=1'); await page.getByTestId('register-name').fill(name); await page.keyboard.press('Enter'); await waitForMaze(page);
  await page.evaluate((s) => (window as any).__mcaSafeArea(s.t, s.r, s.b, s.l), SA);
  return { ctx, page };
}
async function openBag(page: Page, name = 'Sữa') {
  const id = await ev<string>(page, `const c = await app.createCharacter({ name: '${name}', classId: 'guardian', gender: 'male' }); return c.id;`);
  await ev(page, `await app.openBase('${id}', 'bag');`);
  await expect(page.getByTestId('bag-doll')).toBeVisible();
}
const layout = (page: Page) => page.evaluate(() => {
  const doll = document.querySelector('[data-testid=bag-doll]')!.getBoundingClientRect();
  const bad: string[] = [];
  const root = document.querySelector<HTMLElement>('.overlay.base')!;
  for (const s of document.querySelectorAll<HTMLElement>('.doll-slot')) { const q = s.getBoundingClientRect(); if (q.width < 43.5) bad.push('ô nhỏ'); if (q.left < doll.left - 1 || q.right > doll.right + 1) bad.push('ô ngoài khung'); }
  return { pageScroll: document.documentElement.scrollHeight - innerHeight, rootScroll: root.scrollHeight - root.clientHeight, bad, grid: (document.querySelector('.bag-grid') as HTMLElement | null)?.textContent?.slice(0, 40), items: document.querySelectorAll('[data-testid=bag-item]').length, stats: [...document.querySelectorAll('.doll-stats li')].map((e) => e.textContent).join(' '), more: !!document.querySelector('[data-testid=bag-more]') };
});

test('B2 balo: 03-3 sạch + 04-5 ma trận', async ({ browser }) => {
  test.setTimeout(900_000);
  for (const S of SIZES) {
    // 03-3
    {
      const { ctx, page } = await boot(browser, S.w, S.h); await openBag(page);
      await ev(page, `await app.cmd('dev.grant', { items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] });`);
      await page.getByTestId('doll-slot-helmet').tap(); await sleep(250); // ô trống
      await chk(`TC-BAG-03-3·${S.tag}`, async () => {
        const c1 = await page.locator('.doll-slot.chosen').count();
        await page.getByTestId('doll-slot-shield').tap(); await sleep(250); // ô có đồ (khiên khởi đầu)
        const c2 = await page.locator('.doll-slot.chosen').evaluateAll((e) => e.map((x) => (x as HTMLElement).dataset.testid));
        const a = await page.locator('.doll-slot.chosen').first().evaluate((e) => { const s = getComputedStyle(e); return [s.animationName, s.animationDuration, s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor]; });
        await markShot(page, '.doll-slot.chosen', `TC-BAG-03-3_${S.tag}`);
        expect(c1, 'ô trống chọn').toBe(1); expect(c2.length, `ô chọn sau khi chạm ô có đồ: ${c2}`).toBe(1);
        expect(a[1]).toBe('1.2s'); expect(a[3]).toBe('3px'); expect(a[4]).toBe('3px');
        return `ô trống → ${c1} ô chọn; ô có đồ (khiên) → ${c2.join(',')} (đúng 1); vòng ${a[3]} cách ${a[4]} ${a[5]}, animation ${a[0]} ${a[1]} (spec: 3 px cách 4 px, 1,2 s)`;
      }, `Docs/qa/tc041-run3/TC-BAG-03-3_${S.tag}.png`);
      await ctx.close();
    }
    // 04-5
    const cases: [string, (page: Page) => Promise<void>, (r: any) => string | null][] = [
      ['kho rỗng', async () => {}, (r) => (r.items === 0 ? null : `lưới ${r.items} món`)],
      ['kho 45 món', async (p) => { await ev(p, `await app.cmd('dev.grant', { items: Array.from({ length: 45 }, (_, i) => ({ templateId: 'forest_helmet', level: 1, rarity: ['common','uncommon','rare'][i % 3] })) });`); }, (r) => (r.items > 0 ? null : 'không thấy món')],
      ['chỉ số ≥ 10 000', async (p) => { await ev(p, `await app.cmd('cheat.apply', { ops: [{ op: 'stat', stat: 'hp', mode: 'set', value: 123456 }, { op: 'stat', stat: 'atk', mode: 'set', value: 99999 }, { op: 'stat', stat: 'def', mode: 'set', value: 54321 }] });`); }, (r) => (/\d{5,}/.test(r.stats.replace(/[\s.,]/g, '')) ? null : `chỉ số: ${r.stats}`)],
    ];
    for (const [name, setup, judge] of cases) {
      const { ctx, page } = await boot(browser, S.w, S.h, 'Thử'); await openBag(page, name === 'kho rỗng' ? 'Nguyễn Văn Anh' : 'Sữa');
      await setup(page); await sleep(600);
      const r = await layout(page);
      const why = judge(r);
      const id = `TC-BAG-04-5·${name}·${S.tag}`;
      await shot(page, `TC-BAG-04-5_${name.replace(/\W+/g, '_')}_${S.tag}`);
      const ok = r.pageScroll <= 1 && r.rootScroll <= 1 && r.bad.length === 0 && !why;
      rec(id, ok ? 'Pass' : 'Fail', `trang cuộn dư ${r.pageScroll}px, khung balo dư ${r.rootScroll}px, lỗi ô: ${r.bad.join(',') || 'không'}, món hiện ${r.items}, chỉ số "${r.stats}"${why ? ' · ' + why : ''}`, `Docs/qa/tc041-run3/TC-BAG-04-5_${name.replace(/\W+/g, '_')}_${S.tag}.png`);
      await ctx.close();
    }
    // chặn atlas
    {
      const { ctx, page } = await boot(browser, S.w, S.h);
      await ctx.route(/\.(png|webp)(\?.*)?$/, (r) => r.abort());
      await openBag(page); await sleep(800);
      const r = await layout(page);
      await shot(page, `TC-BAG-04-5_chan_atlas_${S.tag}`);
      const ok = r.pageScroll <= 1 && r.rootScroll <= 1 && r.bad.length === 0;
      rec(`TC-BAG-04-5·chặn atlas·${S.tag}`, ok ? 'Pass' : 'Fail', `chặn mọi ảnh png/webp: trang cuộn dư ${r.pageScroll}px, khung balo dư ${r.rootScroll}px, lỗi ô: ${r.bad.join(',') || 'không'}; vẫn mở được Balo`, `Docs/qa/tc041-run3/TC-BAG-04-5_chan_atlas_${S.tag}.png`);
      await ctx.close();
    }
  }
});
