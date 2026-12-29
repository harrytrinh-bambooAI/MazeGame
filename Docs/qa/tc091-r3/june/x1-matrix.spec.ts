// June · TC-091-X-1 (+ 16-5, 13-7): ma trận khổ × màn mới × điều kiện = 2 × 3 × 3 = 18 ô.
// Màn: tab Lối (Balo → Sách), đồng hồ cỗ máy (trong ván), hộp Tẩy ở Làng. Điều kiện: thường · giảm chuyển động · tai thỏ (?sa=0,59,21,59).
// Mỗi ô: không cuộn dọc, nút ≥ 44 px, không giao nhau, icon trước chữ, trong vùng an toàn, ≤ 3 lựa chọn. Ảnh có khung đỏ quanh phần tử nhỏ nhất.
import { appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from '../../../../tests/e2e/helpers';

const EV = '/Users/harry/.claude/jobs/51cfd598/tmp/h336/Docs/qa/tc091-r3/ev';
const LOG = '/Users/harry/.claude/jobs/51cfd598/tmp/h336/Docs/qa/tc091-r3/logs/x1.log';
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }, { w: 812, h: 375 }];
const CONDS = ['thuong', 'giam', 'sa0', 'sa20', 'sa21', 'sa34'] as const;
const SAB: Record<string, number> = { sa0: 0, sa20: 20, sa21: 21, sa34: 34 };
type R = { x: number; y: number; w: number; h: number };
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

async function boot(page: Page, cond: (typeof CONDS)[number]) {
  if (cond === 'giam') await page.emulateMedia({ reducedMotion: 'reduce' });
  await newGameByKeyboard(page, 'Bo', { query: cond in SAB ? `&sa=0,59,${SAB[cond]},59` : '' });
  if (cond === 'giam') await app(page, `app.updateSettings({ reduceMotion: true });`);
}
async function mkChar(page: Page, cls = 'guardian') {
  return app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
}
/** Khung đỏ + mũi tên quanh một vùng (toạ độ trang). */
async function mark(page: Page, r: R, label: string) {
  await page.evaluate(([x, y, w, h, t]) => {
    const d = document.createElement('div');
    d.style.cssText = `position:fixed;left:${x - 3}px;top:${y - 3}px;width:${w + 6}px;height:${h + 6}px;border:3px solid #f00;z-index:99999;pointer-events:none;box-sizing:border-box`;
    const a = document.createElement('div');
    a.textContent = '➜ ' + t;
    a.style.cssText = `position:fixed;left:${Math.max(0, x - 3)}px;top:${Math.max(0, y - 22)}px;color:#f00;font:bold 13px sans-serif;background:#fff;z-index:99999;pointer-events:none;padding:0 2px`;
    d.id = a.id = 'june-mark';
    document.body.append(d, a);
  }, [r.x, r.y, r.w, r.h, label] as [number, number, number, number, string]);
}
const overlap = (a: R, b: R) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;

/** Đo mọi nút DOM trong tập selector. */
const MEASURE = (sel: string, sa: { l: number; r: number; b: number } | null) => `(() => {
  const els = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.tagName === 'BUTTON' && e.getBoundingClientRect().width > 0);
  const bad = [], rects = [];
  let min = null;
  for (const el of els) {
    const r = el.getBoundingClientRect(); const n = el.getAttribute('data-testid') || el.textContent.trim().slice(0, 12);
    rects.push({ n, x: r.left, y: r.top, w: r.width, h: r.height });
    if (r.width < 43.5 || r.height < 43.5) bad.push(n + ' nhỏ ' + Math.round(r.width) + 'x' + Math.round(r.height));
    if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push(n + ' ra ngoài màn');
    if (${sa ? 'true' : 'false'} && (r.left < ${sa?.l ?? 0} - 0.5 || innerWidth - r.right < ${sa?.r ?? 0} - 0.5 || innerHeight - r.bottom < ${sa?.b ?? 0} - 0.5)) bad.push(n + ' ngoài vùng an toàn');
    const first = [...el.childNodes].find((c) => c.nodeType === 1 || (c.nodeType === 3 && c.textContent.trim()));
    if (el.textContent.trim() && first && first.nodeType === 3 && el.querySelector('img,svg,i')) bad.push(n + ' icon sau chữ');
    if (!min || r.width * r.height < min.w * min.h) min = { n, x: r.left, y: r.top, w: r.width, h: r.height };
  }
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j];
    if (a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1) bad.push('giao nhau ' + a.n + ' × ' + b.n);
  }
  if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('trang cuộn dọc');
  const right = document.querySelector('.bag-right');
  if (right && right.scrollHeight > right.clientHeight + 1) bad.push('.bag-right cuộn dọc ' + right.scrollHeight + '>' + right.clientHeight);
  return { n: els.length, bad, min };
})()`;

const rec = (s: string) => appendFileSync(LOG, s + '\n');

for (const { w, h } of SIZES) {
  for (const cond of CONDS) {
    test.describe(`X-1 ${w}x${h} · ${cond}`, () => {
      test.use({ viewport: { width: w, height: h }, hasTouch: true });
      const sa = cond in SAB ? { l: 59, r: 59, b: SAB[cond]! } : null;

      test(`màn 1 · tab Lối`, async ({ page }) => {
        await boot(page, cond);
        const id = await mkChar(page);
        await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 22'); for (const f of ['story:TL-guardian-10','story:TL-guardian-20','tal:guardian:khien_day_len.t1','mastery:guardian:khien_day_len:2']) await app.runCheat('flag ' + f);`);
        await page.getByLabel('Sách kỹ năng').first().click();
        await page.getByTestId('book-sub-talent').click();
        await expect(page.getByTestId('talent-tree')).toBeVisible();
        await page.getByTestId('talent-node-t2').click();
        await page.mouse.move(0, 0);
        await page.waitForTimeout(350);
        const r = (await page.evaluate(MEASURE('[data-testid^="talent-"], [data-testid^="book-sub-"]', sa))) as { n: number; bad: string[]; min: R & { n: string } };
        const choices = await page.evaluate(() => [...document.querySelectorAll('.tp-detail button, [data-testid="talent-reset"]')].filter((e) => (e as HTMLElement).getBoundingClientRect().width > 0).length);
        rec(`X-1 ${w}x${h} ${cond} tab-Loi: nút ${r.n} · nhỏ nhất ${r.min.n} ${Math.round(r.min.w)}x${Math.round(r.min.h)} · lựa chọn ở chi tiết ${choices} · lỗi [${r.bad.join('; ')}]`);
        await mark(page, r.min, `nút nhỏ nhất ${Math.round(r.min.w)}x${Math.round(r.min.h)}`);
        await page.screenshot({ path: `${EV}/x1-loi-${w}x${h}-${cond}.png` });
        expect(r.n).toBeGreaterThan(5);
        expect(r.bad).toEqual([]);
        expect(choices).toBeLessThanOrEqual(3);
      });

      test(`màn 2 · đồng hồ cỗ máy`, async ({ page }) => {
        await boot(page, cond);
        const id = await mkChar(page, 'mage');
        await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 12'); await app.runCheat('flag mastery:mage:set_nhay:3');`);
        await app(page, `await app.play('${id}', 'gen:forest:j326-x1');`);
        await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
        await page.evaluate(() => { window.__mca!.god(true); window.__mca!.stress(5); });
        await page.waitForTimeout(400);
        await page.evaluate(() => {
          const w = window.__mca!.maze()!.world as never as { enemies: { alive: boolean; pos: { x: number; y: number }; prev: { x: number; y: number } }[]; hitEnemy: (...a: unknown[]) => void };
          const l = w.enemies.filter((x) => x.alive); const e = l[0]!; const n = l[1]!;
          n.pos = { x: e.pos.x + 48, y: e.pos.y }; n.prev = { ...n.pos };
          w.hitEnemy(e, 5, { x: e.pos.x - 30, y: e.pos.y }, 0, 0, { seat: 0 });
        });
        await expect.poll(async () => (await page.evaluate(() => (window.__mca!.hud() as never as { gaugeInfo(): { label: string } | null }).gaugeInfo()))?.label ?? '').toMatch(/nhảy \d+ lần, 3 sao/);
        const g = (await page.evaluate(() => (window.__mca!.hud() as never as { gaugeInfo(): { label: string; rect: R } }).gaugeInfo()))!;
        const others = (await page.evaluate(() => {
          const hud = window.__mca!.hud() as never as { touchUi: { buttonRects(): { id: string; r: R }[] }; panelRects(): { id: string; r: R }[] };
          return [...hud.touchUi.buttonRects(), ...hud.panelRects()];
        })) as { id: string; r: R }[];
        const bad: string[] = [];
        for (const o of others) if (o.id !== 'engine-gauge' && o.id !== 'status' && overlap(g.rect, o.r)) bad.push('đồng hồ đè ' + o.id);
        if (g.rect.x < 0 || g.rect.y < 0 || g.rect.x + g.rect.w > w || g.rect.y + g.rect.h > h) bad.push('ra ngoài màn');
        if (sa && (g.rect.x < sa.l - 0.5 || g.rect.x + g.rect.w > w - sa.r + 0.5 || g.rect.y + g.rect.h > h - sa.b + 0.5)) bad.push(`ngoài vùng an toàn (x=${g.rect.x.toFixed(0)})`);
        for (const o of others) if (o.id.startsWith('touch-') && (o.r.w < 43.5 || o.r.h < 43.5)) bad.push(`nút ${o.id} ${o.r.w.toFixed(0)}x${o.r.h.toFixed(0)} < 44`);
        if (await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)) bad.push('trang cuộn dọc');
        const icon = await page.evaluate(() => { const i = (window.__mca!.hud() as never as { gaugeInfo(): { label: string } }).gaugeInfo(); return i.label; });
        rec(`X-1 ${w}x${h} ${cond} dong-ho: rect ${Math.round(g.rect.x)},${Math.round(g.rect.y)} ${Math.round(g.rect.w)}x${Math.round(g.rect.h)} · nhãn "${icon}" · nút cảm ứng ${others.filter((o) => o.id.startsWith('touch-')).length} · lỗi [${bad.join('; ')}]`);
        await mark(page, g.rect, 'đồng hồ cỗ máy');
        await page.screenshot({ path: `${EV}/x1-donghong-${w}x${h}-${cond}.png` });
        expect(bad).toEqual([]);
      });

      test(`màn 3 · hộp Tẩy ở Làng`, async ({ page }) => {
        await boot(page, cond);
        const id = await mkChar(page);
        await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 22'); for (const f of ['story:TL-guardian-10','story:TL-guardian-20','tal:guardian:khien_day_len.t1','tal:guardian:khien_day_len.t2','mastery:guardian:khien_day_len:2']) await app.runCheat('flag ' + f);`);
        await page.getByLabel('Sách kỹ năng').first().click();
        await page.getByTestId('book-sub-talent').click();
        await expect(page.getByTestId('talent-reset')).toBeVisible();
        const rm = (await page.evaluate(MEASURE('[data-testid^="talent-"], [data-testid^="book-sub-"]', sa))) as { n: number; bad: string[]; min: R & { n: string } };
        await page.getByTestId('talent-reset').click();
        await expect(page.getByTestId('talent-reset-confirm')).toBeVisible();
        await page.mouse.move(0, 0);
        await page.waitForTimeout(350);
        const r = (await page.evaluate(MEASURE('[data-testid^="talent-reset-"]', sa))) as { n: number; bad: string[]; min: R & { n: string } };
        rec(`X-1 ${w}x${h} ${cond} tay: nút Tẩy+cây ${rm.n} lỗi [${rm.bad.join('; ')}] · hộp xác nhận nút ${r.n} nhỏ nhất ${r.min.n} ${Math.round(r.min.w)}x${Math.round(r.min.h)} lỗi [${r.bad.join('; ')}]`);
        await mark(page, r.min, `nút nhỏ nhất ${Math.round(r.min.w)}x${Math.round(r.min.h)}`);
        await page.screenshot({ path: `${EV}/x1-tay-${w}x${h}-${cond}.png` });
        expect(r.n).toBeGreaterThanOrEqual(2);
        expect(r.n).toBeLessThanOrEqual(3);
        expect(r.bad).toEqual([]);
        expect(rm.bad).toEqual([]);
      });
    });
  }
}
