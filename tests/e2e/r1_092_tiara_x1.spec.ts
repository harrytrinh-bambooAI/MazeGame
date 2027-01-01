// K-251229-370 · Tiara R1 · TC-092-X-1 / 19-5 (phần 0.9.2a): ma trận 3 khổ × 2 sa-bottom × thường / giảm chuyển động × 3 màn (tab Lối, hộp Đổi Lối, màn Gợi Ý).
// Vùng an toàn đặt THẬT bằng `?sa=0,59,B,59` lúc tải trang (không setProperty). Ảnh có khung chữ nhật đỏ quanh nút nhỏ nhất.
// Chạy: PW_PORT=5272 npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_tiara_x1.spec.ts
import { mkdirSync, appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/t370shots/x1';
mkdirSync(OUT, { recursive: true });
const LOG = '/Users/harry/.claude/jobs/51cfd598/tmp/t370shots/x1/cells.jsonl';
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 812, h: 375 },
] as const;
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

type Cell = { scrollOver: number; pageOver: number; small: string[]; overlap: string[]; outside: string[]; n: number; choices: number; smallest: { x: number; y: number; w: number; h: number } | null };
/** Đo một màn: `rootSel` = vùng cuộn (.bag-right hoặc .lh-dlg), `btnSel` = các nút thật của màn. */
const measure = (page: Page, rootSel: string, btnSel: string, sab: number) =>
  page.evaluate(
    ({ rootSel, btnSel, sab }) => {
      const root = document.querySelector<HTMLElement>(rootSel)!;
      const btns = [...document.querySelectorAll<HTMLElement>(btnSel)].filter((b) => b.getBoundingClientRect().width > 0);
      const small: string[] = [], overlap: string[] = [], outside: string[] = [];
      let smallest: Cell['smallest'] = null;
      let sm = 1e9;
      const rs = btns.map((b) => ({ id: b.dataset.testid ?? b.className, r: b.getBoundingClientRect() }));
      for (const { id, r } of rs) {
        if (r.width < 43.5 || r.height < 43.5) small.push(`${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
        if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight - sab + 0.5) outside.push(id);
        const m = Math.min(r.width, r.height);
        if (m < sm) { sm = m; smallest = { x: r.x, y: r.y, w: r.width, h: r.height }; }
      }
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i]!.r, b = rs[j]!.r;
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) overlap.push(`${rs[i]!.id}×${rs[j]!.id}`);
      }
      return { scrollOver: root.scrollHeight - root.clientHeight, pageOver: document.documentElement.scrollHeight - innerHeight, small, overlap, outside, n: btns.length, choices: btns.length, smallest } as Cell;
    },
    { rootSel, btnSel, sab },
  );

/** Vẽ khung chữ nhật đỏ quanh nút nhỏ nhất (đệm 3 px) rồi chụp. */
async function shot(page: Page, name: string, r: Cell['smallest']) {
  if (r) await page.evaluate((q) => { const d = document.createElement('div'); d.id = '__frame'; d.style.cssText = `position:fixed;left:${q.x - 3}px;top:${q.y - 3}px;width:${q.w + 6}px;height:${q.h + 6}px;border:3px solid #ff2d2d;z-index:99999;pointer-events:none`; document.body.appendChild(d); }, r);
  await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 30_000, animations: 'disabled' });
  await page.evaluate(() => document.getElementById('__frame')?.remove());
}

async function open(page: Page, w: number, sab: number) {
  await newGameByKeyboard(page, 'Bo', { query: `&sa=0,59,${sab},59` });
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = false; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag');`);
  await app(page, `await app.runCheat('level 22'); for (const f of ['story:TL-guardian-10', 'story:TL-guardian-20', 'tal:guardian:khien_day_len.t1', 'tal:guardian:khien_day_len.t2', 'mastery:guardian:khien_day_len:2']) await app.runCheat('flag ' + f);`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-tree')).toBeVisible();
  void w;
}

for (const { w, h } of SIZES) {
  for (const sab of [0, 21]) {
    for (const motion of ['normal', 'reduce'] as const) {
      test.describe(`X-1 ${w}x${h} sa-b ${sab} ${motion}`, () => {
        test.use({ viewport: { width: w, height: h }, hasTouch: true });
        test(`3 màn: tab Lối · hộp Đổi Lối · Gợi Ý`, async ({ page }) => {
          test.setTimeout(240_000);
          if (motion === 'reduce') await page.emulateMedia({ reducedMotion: 'reduce' });
          await open(page, w, sab);
          const tag = `${w}x${h}-sab${sab}-${motion}`;
          const realSa = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--sa-b').trim());
          const res: Record<string, Cell> = {};
          // 1) tab Lối, xem Lối 2
          await page.getByTestId('talent-lane-giao_xuyen_nay').click();
          await page.getByTestId('talent-node-t1').click();
          await page.mouse.move(0, 0);
          await page.waitForTimeout(300);
          res['tab'] = await measure(page, '.bag-right', '[data-testid^="talent-"]:is(button), [data-testid^="book-sub-"]:is(button)', sab);
          await shot(page, `tab-${tag}`, res['tab']!.smallest);
          // 2) hộp Đổi Lối
          await page.getByTestId('talent-swap').click();
          await expect(page.getByTestId('talent-swap-confirm')).toBeVisible();
          await page.mouse.move(0, 0);
          await page.waitForTimeout(300);
          res['swap'] = await measure(page, '.bag-right', '[data-testid^="talent-swap-"]:is(button)', sab);
          await shot(page, `swap-${tag}`, res['swap']!.smallest);
          await page.getByTestId('talent-swap-cancel').click();
          // 3) Gợi Ý
          await page.getByTestId('lane-hint-open').click();
          await expect(page.getByTestId('lane-hint-answer').first()).toBeVisible();
          await page.mouse.move(0, 0);
          await page.waitForTimeout(300);
          res['hint'] = await measure(page, '.lh-dlg', '.lh-dlg button', sab);
          await shot(page, `hint-${tag}`, res['hint']!.smallest);
          const rm = motion === 'reduce' ? await page.getByTestId('lane-hint-answer').first().evaluate((e) => getComputedStyle(e).transitionDuration) : 'n/a';
          appendFileSync(LOG, JSON.stringify({ tag, realSa, rm, res }) + '\n');
          expect(realSa, '--sa-b thật từ ?sa=').toBe(`${sab}px`);
          for (const [k, c] of Object.entries(res)) {
            expect(c.scrollOver, `${k} cuộn dọc`).toBeLessThanOrEqual(1);
            expect(c.pageOver, `${k} trang cuộn`).toBeLessThanOrEqual(1);
            expect(c.small, `${k} nút < 44`).toEqual([]);
            expect(c.outside, `${k} ngoài vùng`).toEqual([]);
            expect(c.n, `${k} có nút`).toBeGreaterThan(1);
          }
          expect(res['hint']!.choices, 'Gợi Ý ≤ 3 lựa chọn + ✖').toBeLessThanOrEqual(4);
          if (motion === 'reduce') expect(rm, 'giảm chuyển động').toBe('0s');
        });
      });
    }
  }
}
