import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-463 · lỗi có từ trước (Charlie, E2-8): HUD Phaser (đồng hồ cỗ máy…) phủ nút ◀/✖ của bảng DOM mở giữa ván ở 667×375 / 812×375 sa21.
// Quét mọi nút đóng / quay lại của các bảng mở trong ván: elementFromPoint tại tâm nút phải là chính nút (hoặc con của nó).
test.setTimeout(120_000);
const SIZES = [
  { w: 667, h: 375, sa: '' },
  { w: 932, h: 430, sa: '' },
  { w: 812, h: 375, sa: '0,47,21,47' },
] as const;
const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const CHAR = 'const charId = app.store.get().charId;';

interface Scn {
  id: string;
  open: (p: Page) => Promise<void>;
}
const SCN: Scn[] = [
  { id: 'hanh-trinh', open: (p) => run(p, `app.openJourneys('forest');`) },
  { id: 'hanh-trinh-mc', open: async (p) => { await run(p, `app.openJourneys('forest');`); await p.getByTestId('journey-maze').click({ force: true }); } },
  { id: 'hanh-trinh-boss', open: async (p) => { await run(p, `app.openJourneys('forest');`); await p.getByTestId('journey-boss').click({ force: true }); } },
  { id: 'hanh-trinh-phu', open: async (p) => { await run(p, `app.openJourneys('forest');`); await p.getByTestId('journey-side').click({ force: true }); } },
  { id: 'balo-trong-man', open: (p) => run(p, `app.openBag();`) },
  { id: 'balo-bag', open: (p) => run(p, `${CHAR} await app.openBase(charId, 'bag');`) },
  { id: 'tran-phai', open: (p) => run(p, `${CHAR} await app.openBase(charId, 'talent');`) },
  { id: 'so-quai', open: (p) => run(p, `${CHAR} await app.openBase(charId, 'collection');`) },
  { id: 'cai-dat', open: (p) => run(p, `app.openSettings();`) },
  { id: 'huong-dan', open: (p) => run(p, `app.openHelp();`) },
  { id: 'tram-nhiem-vu', open: (p) => run(p, `app.openStation('bao');`) },
  { id: 'tam-dung', open: (p) => run(p, `app.pause();`) },
  // Góc phụ huynh: cổng người lớn (pc-gate) cố ý phủ kín bảng bên dưới → không thuộc ca này.
];

/** Mọi nút đóng / quay lại đang hiện: tâm nút phải trúng chính nó. */
const scan = (page: Page) =>
  page.evaluate(() => {
    const sel = ['.close-x', '[data-testid$="-close"]', '[data-testid*="back"]', '[data-testid="help-done"]', '[data-testid="resume"]', '[data-testid="journey-sub-back"]', '[data-testid="race-back"]', '[aria-label="Quay lại"]', '[aria-label="Đóng"]', '[aria-label="Đóng Balo"]', '[aria-label="Về làng"]'].join(',');
    const out: { id: string; r: number[]; hit: string; ok: boolean }[] = [];
    for (const b of document.querySelectorAll<HTMLElement>(sel)) {
      const r = b.getBoundingClientRect();
      const cs = getComputedStyle(b);
      if (r.width < 1 || r.height < 1 || cs.visibility === 'hidden' || cs.display === 'none') continue;
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const top = document.elementFromPoint(x, y);
      const ok = !!top && (top === b || b.contains(top));
      const t = top as HTMLElement | null;
      out.push({ id: b.dataset['testid'] ?? b.getAttribute('aria-label') ?? b.className, r: [Math.round(x), Math.round(y)], hit: ok ? '' : `${t?.tagName}.${t?.className}[${t?.dataset?.['testid'] ?? ''}]`, ok });
    }
    return out;
  });

for (const { w, h, sa } of SIZES) {
  test.describe(`nút ◀/✖ không bị HUD phủ · ${w}x${h}${sa ? ' sa ' + sa : ''}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    test.beforeEach(async ({ page }) => {
      await newGameByKeyboard(page, 'Bo', sa ? { query: `&sa=${sa}` } : {});
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await run(page, "await app.play(app.store.get().charId, 'gen:forest:b463-1');");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:b463-1' && !!window.__mca?.hud());
      await page.waitForFunction(() => (window.__mca?.hud()?.panelRects().length ?? 0) > 0); // HUD đã dựng xong khung
    });
    for (const s of SCN) {
      test(`${s.id}: tâm mọi nút đóng / quay lại = chính nút`, async ({ page }) => {
        await s.open(page);
        // Chờ bảng + HUD ổn định: có nút đóng và không nút nào bị phủ; hết giờ thì các expect dưới báo chi tiết.
        let res: Awaited<ReturnType<typeof scan>> = [];
        await expect
          .poll(async () => ((res = await scan(page)), res.length > 0 && res.every((r) => r.ok)), { timeout: 10_000 })
          .toBe(true)
          .catch(() => undefined);
        expect(res.length, `${s.id} có ít nhất 1 nút đóng/quay lại`).toBeGreaterThan(0);
        const bad = res.filter((r) => !r.ok);
        expect(bad, `bị phủ: ${JSON.stringify(bad)}`).toEqual([]);
      });
    }
  });
}
