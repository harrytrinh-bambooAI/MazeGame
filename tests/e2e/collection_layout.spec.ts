import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// HOTFIX 0.7.8 (Charlie K-251227-195): bố cục Bộ sưu tập/Huy hiệu — tab con đủ chữ, không chồng, lưới giãn hết bề ngang, cuộn trong khung.
// Ảnh: Docs/qa/collection-layout/<PHASE>-<tab>-<WxH>.png (PHASE=before|after, mặc định after).
const PHASE = process.env['PHASE'] ?? 'after';
const DIR = 'Docs/qa/collection-layout';
mkdirSync(DIR, { recursive: true });
test.use({ actionTimeout: 20_000, hasTouch: true, isMobile: true });
test.setTimeout(180_000);
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 1920, h: 1080 },
] as const;
const TABS = ['stamps', 'keep', 'skins', 'decos', 'album'] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });
    test('Huy hiệu: tab con đủ chữ, không chồng, lưới hết bề ngang, không cuộn trang', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { flags: ['item:compass', 'deco:mailbox', 'item:cart_tag'] }); await app.openBase(id, 'collection');`);
      // Mô phỏng phông thật rộng hơn phông dự phòng của máy test (phông @fontsource bị chặn khi chạy từ worktree).
      await page.addStyleTag({ content: '.collection{letter-spacing:0.04em}' });
      const phone = (await page.getByTestId('coll-tab-stamps').count()) > 0;
      for (const t of phone ? TABS : (['desktop'] as const)) {
        if (phone) await page.getByTestId(`coll-tab-${t}`).click();
        await page.waitForTimeout(250);
        const m = await page.evaluate(() => {
          const r = (e: Element) => e.getBoundingClientRect();
          const root = document.querySelector('[data-testid=collection]') as HTMLElement;
          const tabs = [...document.querySelectorAll('.coll-tabs .chip')] as HTMLElement[];
          const clipped = tabs.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent);
          // phần tử cùng khối đầu (tab chip, tổng, tiến độ, thanh thưởng) không chồng nhau
          const blocks = [...document.querySelectorAll('.coll-tabs .chip, .coll-head > *, .coll-sum > *')] as HTMLElement[];
          const overlaps: string[] = [];
          for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
            const a = r(blocks[i]!), b = r(blocks[j]!);
            if (a.width < 1 || b.width < 1) continue;
            if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlaps.push(`${blocks[i]!.textContent}|${blocks[j]!.textContent}`);
          }
          const pane = (document.querySelector('.collect-pane') ?? root) as HTMLElement;
          const grids = [...document.querySelectorAll('.collect-grid')] as HTMLElement[];
          const cards = [...document.querySelectorAll('.collect')] as HTMLElement[];
          const clipEl = (e: Element) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
          const cardClip = cards.filter((c) => clipEl(c) || [...c.querySelectorAll('b, small, em')].some(clipEl)).length;
          const pr = r(pane);
          // phần bề ngang lưới dùng thật: từ mép trái thẻ đầu đến mép phải thẻ xa nhất / bề ngang vùng chứa lưới
          const ratios = grids.map((g) => { const cs = [...g.querySelectorAll('.collect')].map(r); const gr = r(g); return (Math.max(...cs.map((c) => c.right)) - Math.min(...cs.map((c) => c.left))) / gr.width; });
          const last = cards.at(-1);
          const lr = last ? r(last) : null;
          const paneScroll = getComputedStyle(pane).overflowY;
          const se = document.scrollingElement!;
          return {
            clipped, overlaps,
            gridRatio: ratios.length ? Math.min(...ratios) : 1,
            gridWide: grids.length ? Math.min(...grids.map((g) => r(g).width)) / pr.width : 1,
            lastInside: !lr || lr.bottom <= pr.bottom + 1 || (pane.scrollHeight > pane.clientHeight && /auto|scroll/.test(paneScroll)),
            cardClip,
            pageScroll: se.scrollHeight > innerHeight + 1 || se.scrollWidth > innerWidth + 1,
            rootBottom: r(root).bottom <= innerHeight + 1,
          };
        });
        await page.screenshot({ path: `${DIR}/${PHASE}-${t}-${w}x${h}.png` });
        expect(m.clipped, `chữ tab con bị cắt ${t}`).toEqual([]);
        expect(m.overlaps, `chồng nhau ${t}`).toEqual([]);
        if (t !== 'album') expect(m.gridRatio, `lưới ${t}`).toBeGreaterThanOrEqual(0.85);
        if (phone) expect(m.lastInside, `thẻ cuối ${t}`).toBe(true);
        expect(m.cardClip, `chữ thẻ bị cắt ${t}`).toBe(0);
        if (t !== 'album') expect(m.gridWide, `khung lưới hẹp ${t}`).toBeGreaterThanOrEqual(0.85);
        if (phone) {
          expect(m.pageScroll, `cuộn trang ${t}`).toBe(false);
          expect(m.rootBottom, `khung vượt đáy ${t}`).toBe(true);
        }
      }
    });
  });
}
