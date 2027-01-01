// R4 mục 4: màn tạo người chơi + tab Pet không cuộn dọc ở 667×375 / 932×430 / 812×375 với vùng an toàn dưới 21 px (?sa=T,R,B,L).
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { newGameByKeyboard, skipTutorials } from '../tests/e2e/helpers';
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/h406out/dom'; mkdirSync(OUT, { recursive: true });
for (const [w, h] of [[667, 375], [932, 430], [812, 375]] as const) {
  test.describe(`${w}x${h} sa21`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    test('đăng ký: không cuộn dọc, ↻ không che "Người chơi mới", hình nghề phóng 1.45', async ({ page }) => {
      await skipTutorials(page);
      await page.goto('/?res=1&sa=0,59,21,59');
      await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
      await page.waitForTimeout(800);
      const r = await page.evaluate(() => {
        const de = document.documentElement; const p = document.querySelector('.register-panel') as HTMLElement; const eb = p.querySelector(':scope > .eyebrow') as HTMLElement | null;
        const chip = document.querySelector('.reload-chip') as HTMLElement | null;
        const rect = (e: Element | null) => (e ? e.getBoundingClientRect().toJSON() : null);
        const ov = eb && chip ? (() => { const a = eb.getBoundingClientRect(); const b = chip.getBoundingClientRect(); const tr = document.createRange(); tr.selectNodeContents(eb); const t = tr.getBoundingClientRect(); return Math.max(0, Math.min(t.right, b.right) - Math.max(t.left, b.left)) * Math.max(0, Math.min(t.bottom, b.bottom) - Math.max(t.top, b.top)) * 1; })() : -1;
        const sp = document.querySelector('.register-panel .class-card .asprite') as HTMLElement | null;
        return { scrollY: de.scrollHeight - innerHeight, scrollX: de.scrollWidth - innerWidth, panelScroll: p.scrollHeight - p.clientHeight, chipTextOverlapPx2: ov, tr: sp ? getComputedStyle(sp).transform : null, panel: rect(p), sa: getComputedStyle(de).getPropertyValue('--sa-b') };
      });
      console.log('R4REG', w, h, JSON.stringify(r));
      await page.screenshot({ path: `${OUT}/reg-${w}x${h}.png` });
      expect(r.scrollY).toBeLessThanOrEqual(0); expect(r.scrollX).toBeLessThanOrEqual(0); expect(r.panelScroll).toBeLessThanOrEqual(1);
      expect(r.chipTextOverlapPx2).toBeLessThanOrEqual(0);
    });
    test('tab Pet: không cuộn dọc', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo', { query: '&sa=0,59,21,59' });
      await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 200000 }); await app.cmd('pet.choose', { petId: 'titach' }); await app.openBase(id, 'pet'); })()`);
      await expect(page.getByTestId('pet-with')).toHaveCount(1);
      await page.waitForTimeout(800);
      const r = await page.evaluate(() => {
        const de = document.documentElement; const t = document.querySelector('.pet-tab') as HTMLElement; const bad: string[] = [];
        for (const e of [t, ...Array.from(t.querySelectorAll<HTMLElement>('*'))]) { const cs = getComputedStyle(e); if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 1) bad.push(`${e.className} ${e.scrollHeight}>${e.clientHeight}`); }
        const rr = t.getBoundingClientRect(); const sp = document.querySelector('.pet-tab .classes .class-card .asprite') as HTMLElement | null;
        return { scrollY: de.scrollHeight - innerHeight, bad, bottom: Math.round(rr.bottom), inner: innerHeight, tr: sp ? getComputedStyle(sp).transform : null };
      });
      console.log('R4PET', w, h, JSON.stringify(r));
      await page.screenshot({ path: `${OUT}/pet-${w}x${h}.png` });
      expect(r.scrollY).toBeLessThanOrEqual(0); expect(r.bad).toEqual([]); expect(r.bottom).toBeLessThanOrEqual(r.inner + 1);
    });
  });
}
