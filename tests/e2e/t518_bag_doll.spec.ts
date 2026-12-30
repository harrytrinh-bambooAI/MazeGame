import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-518 · L06 (H-40): Balo ở khổ thấp, ô trang bị không đè nhân vật, Balo không cuộn dọc. Ảnh: Docs/qa/t518/bag-<tag>-<w>x<h>.png
test.setTimeout(120_000);
const TAG = process.env['T518_TAG'] ?? 'after';
const SIZES = [
  { w: 667, h: 375, sa: undefined },
  { w: 932, h: 430, sa: undefined },
  { w: 812, h: 375, sa: '0,47,21,47' },
];
for (const { w, h, sa } of SIZES) {
  test.describe(`Balo ${w}x${h}${sa ? ' sa21' : ''}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    test('ô trang bị không đè nhân vật, Balo không cuộn dọc', async ({ page }) => {
      if (sa) {
        const [t, r, b, l] = sa.split(',');
        await page.addInitScript(`document.documentElement.style.setProperty('--sa-top','${t}px');document.documentElement.style.setProperty('--sa-right','${r}px');document.documentElement.style.setProperty('--sa-bottom','${b}px');document.documentElement.style.setProperty('--sa-left','${l}px');`);
      }
      await newGameByKeyboard(page, 'Bo');
      await page.evaluate(`(async () => { const app = window.__mca.app; app.openBag(); })()`);
      await expect(page.getByTestId('bag-doll')).toBeVisible();
      await page.waitForTimeout(600);
      await page.screenshot({ path: `Docs/qa/t518/bag-${TAG}-${w}x${h}${sa ? '-sa21' : ''}.png` });
      const m = await page.evaluate(() => {
        const r = (e: Element) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, r: b.right, b: b.bottom }; };
        const slots = [...document.querySelectorAll('[data-testid^="doll-slot-"]')].map((e) => ({ id: (e as HTMLElement).dataset['testid']!, ...r(e) }));
        const hero = document.querySelector('[data-testid="doll-hero"]')!;
        const hb = r(hero.closest('.doll-hero') ?? hero);
        const bag = document.querySelector('[data-testid="bag-list"]')?.closest('.panel') ?? document.querySelector('[data-testid="bag-doll"]')!;
        const scrolls = [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1 && e.clientHeight > 0 && (e as HTMLElement).offsetParent && e.closest('[data-testid="bag-doll"]'); }).map((e) => e.className);
        return { slots, hb, scrolls, docScroll: document.documentElement.scrollHeight - document.documentElement.clientHeight, bagScroll: bag ? (bag as HTMLElement).scrollHeight - (bag as HTMLElement).clientHeight : 0 };
      });
      // Thân nhân vật nằm giữa khung hình: lấy dải giữa 50% chiều ngang của khung hình nhân vật.
      const bw = m.hb.r - m.hb.x;
      const body = { x: m.hb.x + bw * 0.25, r: m.hb.r - bw * 0.25, y: m.hb.y, b: m.hb.b };
      const hit = m.slots.filter((s) => s.x < body.r && s.r > body.x && s.y < body.b && s.b > body.y);
      const pair: string[] = [];
      for (let i = 0; i < m.slots.length; i++) for (let j = i + 1; j < m.slots.length; j++) { const a = m.slots[i]!, c = m.slots[j]!; if (a.x < c.r - 1 && a.r > c.x + 1 && a.y < c.b - 1 && a.b > c.y + 1) pair.push(`${a.id}/${c.id}`); }
      console.log(`T518 ${w}x${h} body=${JSON.stringify(body)} hit=${hit.map((s) => s.id)} overlapPairs=${pair} scrolls=${JSON.stringify(m.scrolls)} doc=${m.docScroll} slots=${JSON.stringify(m.slots.slice(0, 1))}`);
      expect(hit.map((s) => s.id), 'ô đè thân nhân vật').toEqual([]);
      expect(pair, 'ô chồng nhau').toEqual([]);
      expect(m.scrolls, 'có cuộn dọc trong khung búp bê').toEqual([]);
      expect(m.docScroll).toBeLessThanOrEqual(0);
    });
  });
}
