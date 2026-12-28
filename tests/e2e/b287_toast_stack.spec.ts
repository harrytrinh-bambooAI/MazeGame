import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251228-287 · toast tự mặc đồ gom lại (không chồng 3–5 cái), toast không dựng dọc ở khổ rộng / iPad, không đè bảng Balo/Tạm dừng,
// nút ↻ không đè tiêu đề Căn cứ / Hành trình. Ảnh: Docs/qa/b287/<PHA>-<cảnh>-<khổ>.png (PHA = before | after, biến B287_PHASE).
const PHASE = process.env['B287_PHASE'] ?? 'after';
const OUT = 'Docs/qa/b287';
mkdirSync(OUT, { recursive: true });
test.setTimeout(120_000);
const SIZES = [{ n: '667', w: 667, h: 375, touch: true }, { n: '932', w: 932, h: 430, touch: true }, { n: '1440', w: 1440, h: 900, touch: false }, { n: '1920', w: 1920, h: 1080, touch: false }, { n: 'ipad', w: 1180, h: 820, touch: true }];

type R = { l: number; t: number; r: number; b: number; id?: unknown };
const hit = (a: R, b: R) => a.l < b.r - 2 && b.l < a.r - 2 && a.t < b.b - 2 && b.t < a.b - 2;

async function toastBoxes(page: Page) {
  return page.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => { const r = t.getBoundingClientRect(); return { w: r.width, h: r.height, l: r.left, t: r.top, r: r.right, b: r.bottom, tx: t.textContent }; }));
}
async function rectsOf(page: Page, sel: string): Promise<R[]> {
  return page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }).map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, id: (e as HTMLElement).dataset['testid'] ?? e.className }; }), sel);
}
async function fireEquip(page: Page) {
  await page.evaluate(() => {
    const app = window.__mca!.app;
    app.toast('Lên cấp 7!', 'level');
    for (const n of ['Mũ Hộ Vệ', 'Giáp Hộ Vệ', 'Giày Hộ Vệ', 'Găng Hộ Vệ', 'Kiếm Hộ Vệ']) app.toast(`🧥 ${n} · Cấp 1`, 'reward', { templateId: 'x', slot: 'head' } as never);
  });
  await page.waitForTimeout(300);
}

for (const sz of SIZES) {
  test(`toast trong trận ${sz.n}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, hasTouch: sz.touch, isMobile: sz.touch && sz.w < 1000 });
    const page = await ctx.newPage();
    await newGameByKeyboard(page);
    await page.waitForTimeout(500);
    if (sz.touch) await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'on' }));
    await page.waitForTimeout(300);
    await fireEquip(page);
    await page.screenshot({ path: `${OUT}/${PHASE}-tran-${sz.n}.png` });
    const tb = await toastBoxes(page);
    console.log('B287 tran', sz.n, JSON.stringify(tb.map((t) => [t.tx, Math.round(t.w), Math.round(t.h)])));
    expect(tb.length, 'số toast hiện cùng lúc').toBeLessThanOrEqual(2);
    for (const t of tb) expect(t.h * 2, `toast "${t.tx}" dựng dọc`).toBeLessThanOrEqual(Math.max(t.w, 100));
    const zones = [...(await rectsOf(page, '.tb, .tj-zone .tj-base, [data-testid^="touch-"]:not([data-testid="touch-controls"]):not([data-testid="touch-joystick"])'))];
    for (const t of tb) for (const z of zones) expect(hit(t, z), `toast "${t.tx}" đè vùng điều khiển ${JSON.stringify([z, t])}`).toBe(false);
    await ctx.close();
  });

  test(`toast + Balo / Tạm dừng ${sz.n}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, hasTouch: sz.touch, isMobile: sz.touch && sz.w < 1000 });
    const page = await ctx.newPage();
    await newGameByKeyboard(page);
    await page.waitForTimeout(500);
    if (sz.touch) await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'on' }));
    // Balo
    await page.evaluate(() => window.__mca!.app.openBag());
    await page.waitForTimeout(400);
    await fireEquip(page);
    await page.screenshot({ path: `${OUT}/${PHASE}-balo-${sz.n}.png` });
    let tb = await toastBoxes(page);
    const panels = await rectsOf(page, '.base-panel, .panel');
    for (const t of tb) for (const p of panels) expect(hit(t, p), `toast "${t.tx}" đè bảng Balo`).toBe(false);
    await page.evaluate(() => window.__mca!.app.store.set({ toasts: [] }));
    await page.evaluate(() => window.__mca!.app.store.set({ screen: 'playing' } as never));
    // Tạm dừng
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    await fireEquip(page);
    await page.screenshot({ path: `${OUT}/${PHASE}-tamdung-${sz.n}.png` });
    tb = await toastBoxes(page);
    const pp = await rectsOf(page, '[data-testid="resume"], [data-testid="pause-party"], [data-testid="pause-bag"], .overlay.pause .panel, .overlay .panel');
    for (const t of tb) for (const p of pp) expect(hit(t, p), `toast "${t.tx}" đè bảng Tạm dừng`).toBe(false);
    await ctx.close();
  });

  test(`nút ↻ không đè tiêu đề ${sz.n}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: sz.w, height: sz.h }, hasTouch: sz.touch, isMobile: sz.touch && sz.w < 1000 });
    const page = await ctx.newPage();
    await newGameByKeyboard(page);
    await page.waitForTimeout(500);
    const bad: string[] = [];
    for (const scr of ['base', 'journeys', 'title', 'settings'] as const) {
      await page.evaluate(async (s) => {
        const app = window.__mca!.app;
        const cid = app.store.get().charId!;
        if (s === 'base') await app.openBase(cid, 'bag');
        else if (s === 'journeys') app.openJourneys();
        else if (s === 'settings') app.openSettings();
        else app.store.set({ screen: 'title' } as never);
      }, scr);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/${PHASE}-nut-${scr}-${sz.n}.png` });
      const hits = await page.evaluate(() => {
        const chips = [...document.querySelectorAll('.reload-btn')].filter((c) => c.getBoundingClientRect().width > 0);
        const out: string[] = [];
        for (const c of chips) {
          const cr = c.getBoundingClientRect();
          const walker = document.createTreeWalker(document.querySelector('#ui')!, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const el = n.parentElement!;
            if (c.contains(el) || !n.textContent!.trim()) continue;
            const rg = document.createRange(); rg.selectNodeContents(n);
            for (const r of rg.getClientRects()) if (r.width > 0 && r.left < cr.right - 2 && cr.left < r.right - 2 && r.top < cr.bottom - 2 && cr.top < r.bottom - 2) out.push(`${(n.textContent as string).trim().slice(0, 24)}`);
          }
        }
        return out;
      });
      console.log('B287 nut', scr, sz.n, JSON.stringify(hits));
      if (hits.length) bad.push(`${scr}: ${hits.join(' | ')}`);
    }
    expect(bad, 'nút ↻ đè chữ').toEqual([]);
    await ctx.close();
  });
}
