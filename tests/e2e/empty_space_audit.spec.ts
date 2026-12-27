import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Đợt rà khoảng trống (K-251227-193): chụp mọi màn/tab ở 3 cỡ, đo ô trống lớn nhất, vẽ khung đỏ. KHÔNG sửa giao diện.
// Kết quả: Docs/qa/empty-space/results-<w>x<h>.json + ảnh <màn>-<w>x<h>.png (khoanh đỏ nếu vượt ngưỡng).
const OUT = process.env['AUDIT_OUT'] ?? 'Docs/qa/empty-space';
mkdirSync(OUT, { recursive: true });
test.use({ actionTimeout: 20_000, hasTouch: true, isMobile: true });
test.setTimeout(600_000);
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }, { w: 1920, h: 1080 }] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

/** Đo trong trang: ROI = khung panel (tổ tiên lớn nhất còn < 95% màn hình tại tâm); ô 8px; hình chữ nhật trống lớn nhất. */
const MEASURE = () => {
  const CELL = 8;
  const vw = innerWidth, vh = innerHeight;
  const big = (r: DOMRect) => r.width >= vw * 0.95 && r.height >= vh * 0.95;
  let el = document.elementFromPoint(vw / 2, vh / 2) as HTMLElement | null;
  let roi: HTMLElement | null = null;
  while (el && el !== document.body) {
    if (!big(el.getBoundingClientRect())) roi = el;
    el = el.parentElement;
  }
  const rr = roi ? roi.getBoundingClientRect() : new DOMRect(0, 0, vw, vh);
  const R = { x: Math.max(0, rr.left), y: Math.max(0, rr.top), w: Math.min(vw, rr.right) - Math.max(0, rr.left), h: Math.min(vh, rr.bottom) - Math.max(0, rr.top) };
  const cols = Math.ceil(R.w / CELL), rows = Math.ceil(R.h / CELL);
  const occ = Array.from({ length: rows }, () => new Uint8Array(cols));
  const mark = (b: DOMRect) => {
    const x0 = Math.max(0, Math.floor((b.left - R.x) / CELL)), x1 = Math.min(cols, Math.ceil((b.right - R.x) / CELL));
    const y0 = Math.max(0, Math.floor((b.top - R.y) / CELL)), y1 = Math.min(rows, Math.ceil((b.bottom - R.y) / CELL));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) occ[y]![x] = 1;
  };
  const scope = roi ?? document.body;
  for (const e of [scope, ...scope.querySelectorAll<HTMLElement>('*')]) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    const b = e.getBoundingClientRect();
    if (b.width < 2 || b.height < 2) continue;
    const tag = e.tagName.toLowerCase();
    let has = ['img', 'svg', 'canvas', 'input', 'select', 'button', 'textarea'].includes(tag) || e.classList.contains('asprite');
    for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent!.trim()) {
      const rg = document.createRange();
      rg.selectNodeContents(n);
      for (const rc of rg.getClientRects()) mark(rc);
    }
    const bw = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth);
    const bg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none';
    if ((bw > 0 || bg) && e !== scope && b.width * b.height < R.w * R.h * 0.6) has = true;
    if (has && e !== scope) mark(b);
  }
  // hình chữ nhật trống lớn nhất (histogram)
  const h = new Int32Array(cols);
  let best = { a: 0, x: 0, y: 0, w: 0, h: 0 };
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) h[x] = occ[y]![x] ? 0 : h[x]! + 1;
    const st: number[] = [];
    for (let x = 0; x <= cols; x++) {
      const cur = x === cols ? 0 : h[x]!;
      while (st.length && h[st[st.length - 1]!]! >= cur) {
        const hh = h[st.pop()!]!;
        const l = st.length ? st[st.length - 1]! + 1 : 0;
        const w = x - l;
        if (hh * w > best.a) best = { a: hh * w, x: l, y: y - hh + 1, w, h: hh };
      }
      st.push(x);
    }
  }
  const box = { x: R.x + best.x * CELL, y: R.y + best.y * CELL, w: Math.min(best.w * CELL, R.w), h: Math.min(best.h * CELL, R.h) };
  const total = occ.reduce((s, r) => s + r.reduce((a, b) => a + (b ? 0 : 1), 0), 0);
  return { roi: { ...R, sel: roi ? `${roi.tagName.toLowerCase()}.${roi.className}`.slice(0, 60) : 'body' }, box, emptyPct: Math.round((total / (cols * rows)) * 100), wPct: Math.round((box.w / R.w) * 100), hPct: Math.round((box.h / R.h) * 100) };
};

for (const { w, h } of SIZES) {
  test(`rà khoảng trống ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const results: unknown[] = [];
    const snap = async (name: string, measure = true) => {
      await page.waitForTimeout(900);
      const m = measure ? await page.evaluate(MEASURE) : null;
      const flag = !!m && ((m.box.w >= m.roi.w * 0.25 && m.box.h >= 60) || (m.box.w >= 200 && m.box.h >= 150));
      if (flag && m) {
        await page.evaluate((b) => {
          const d = document.createElement('div');
          d.id = '__audit_box';
          d.style.cssText = `position:fixed;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;border:3px solid red;background:#ff000022;z-index:99999;pointer-events:none`;
          document.body.appendChild(d);
        }, m.box);
      }
      await page.screenshot({ path: `${OUT}/${name}-${w}x${h}.png` });
      await page.evaluate(() => document.getElementById('__audit_box')?.remove());
      results.push({ name, flag, ...m });
    };
    const step = async (name: string, fn: () => Promise<unknown>, measure = true) => {
      try {
        await fn();
        await snap(name, measure);
      } catch (e) {
        results.push({ name, error: String(e).slice(0, 120) });
      }
    };
    await page.addInitScript(() => localStorage.setItem('mca.partyGuide.seen', '1'));
    await step('01-dang-ky', async () => {
      await page.goto('/?res=1');
      await expect(page.getByTestId('register-name')).toBeVisible();
    });
    await newGameByKeyboard(page, 'Bo');
    await step('02-hud-mecung', async () => {}, false);
    await step('03-tam-dung', async () => { await page.keyboard.press('Escape'); await expect(page.locator('.overlay').first()).toBeVisible(); });
    await step('04-hanh-trinh', async () => { await app(page, `app.openJourneys()`); });
    await step('05-tro-giup', async () => { await app(page, `app.store.set({ screen: 'paused' }); app.openHelp()`); });
    await step('06-cai-dat', async () => { await app(page, `app.openSettings()`); });
    await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 200000, gold: 5000 }); await app.openBase(id, 'bag');`);
    for (const t of ['bag', 'shop', 'craft', 'pet', 'collection']) await step(`07-co-so-${t}`, async () => { await app(page, `await app.openBase(app.store.get().charId, '${t}')`); });
    await step('08-tram-npc', async () => { await app(page, `app.openStation('bear')`); });
    await step('09-balo-trong-me-cung', async () => { await app(page, `app.store.set({ screen: 'playing' }); app.openBag()`); });
    await step('10-goc-phu-huynh', async () => { await app(page, `app.store.set({ screen: 'playing' }); app.openParent()`); });
    await step('11-thang', async () => { await app(page, `app.store.set({ screen: 'victory', summary: { levelName: 'Rừng 1', timeMs: 90000, exp: 120, gold: 30, defeated: 5, chests: 2, rescues: 0 } })`); });
    await step('12-lang-hud', async () => { await app(page, `app.store.set({ screen: 'playing' }); await app.enterVillage(app.store.get().charId)`); }, false);
    writeFileSync(`${OUT}/results-${w}x${h}.json`, JSON.stringify(results, null, 1));
  });
}
