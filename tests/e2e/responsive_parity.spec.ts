import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251228-244 · Responsive: iPad + web dùng CHUNG bố cục mobile ngang, phóng theo cạnh ngắn màn (Docs/platform/MOBILE.md D11).
// 6 khổ × màn chính: không cuộn dọc, nút ≥ 44px, iPad có nút cảm ứng + nhận là máy cảm ứng, vị trí tương đối nút/HUD khớp mobile ±5%.
// Ảnh: Docs/qa/k244-responsive/<PHASE>/ (PHASE=before|after, mặc định after).

const PHASE = process.env['PHASE'] ?? 'after';
const OUT = `Docs/qa/k244-responsive/${PHASE}`;
mkdirSync(OUT, { recursive: true });
test.use({ actionTimeout: 10_000 });
const BASE = () => test.info().project.use.baseURL;
const { defaultBrowserType: _d, ...IPHONE } = devices['iPhone 14 landscape']!;
void _d;

const IPAD_UA = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15'; // iPadOS "Request Desktop"

type Size = { id: string; w: number; h: number; touch: boolean; ua?: string };
const SIZES: Size[] = [
  { id: 'phone932', w: 932, h: 430, touch: true },
  { id: 'phone667', w: 667, h: 375, touch: true },
  { id: 'ipad1180', w: 1180, h: 820, touch: true, ua: IPAD_UA },
  { id: 'ipad1024', w: 1024, h: 768, touch: true, ua: MAC_UA },
  { id: 'web1366', w: 1366, h: 768, touch: false },
  { id: 'web1920', w: 1920, h: 1080, touch: false },
];
const TOL = 0.05;

async function open(browser: Browser, s: Size): Promise<{ page: Page; errors: string[]; close: () => Promise<void> }> {
  const ctx = await browser.newContext({
    ...(s.touch ? IPHONE : { deviceScaleFactor: 1 }),
    ...(s.ua ? { userAgent: s.ua } : {}),
    baseURL: BASE(),
    viewport: { width: s.w, height: s.h },
    screen: { width: s.w, height: s.h },
    isMobile: s.touch,
    hasTouch: s.touch,
    deviceScaleFactor: 1,
  });
  await ctx.addInitScript((ids) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
  }, ALL_TUTORIALS);
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return { page, errors, close: () => ctx.close() };
}

const WL = '.list-col, .collect-pane, .settings-pane.adv, .accounts, .journey-story, textarea';

/** Lỗi bố cục của màn hiện tại: cuộn dọc (trang hoặc khung ngoài danh sách cho phép), nút < 44px, nút ra ngoài màn. */
async function audit(page: Page): Promise<string[]> {
  return page.evaluate((wl) => {
    const out: string[] = [];
    const se = document.scrollingElement!;
    if (se.scrollHeight > innerHeight + 1) out.push(`trang cuộn dọc ${se.scrollHeight}>${innerHeight}`);
    if (se.scrollWidth > innerWidth + 1) out.push(`trang cuộn ngang ${se.scrollWidth}>${innerWidth}`);
    const root = document.querySelector('#ui');
    if (!root) return out;
    const lab = (el: Element) => `${el.tagName.toLowerCase()}${el.getAttribute('data-testid') ? '#' + el.getAttribute('data-testid') : ''}.${String(el.className).split(' ')[0]} "${(el.textContent ?? '').trim().slice(0, 18)}"`;
    for (const el of root.querySelectorAll<HTMLElement>('*')) {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      if (el.closest('canvas, .splash-art, .debug-chip, details:not([open]) > :not(summary)')) continue;
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2 && !el.matches(wl)) out.push(`cuộn dọc ${lab(el)} ${el.scrollHeight}>${el.clientHeight}`);
      if (el.matches('button, .btn, select, input:not([type=checkbox]):not([type=range]), summary, a[href], .card-btn')) {
        if (r.height < 43.5 || r.width < 43.5) out.push(`nút nhỏ ${lab(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
        if (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.top < -1) if (!el.closest(wl)) out.push(`nút ngoài màn ${lab(el)}`);
      }
    }
    return [...new Set(out)];
  }, WL);
}

async function shot(page: Page, s: Size, name: string) {
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}/${s.id}-${name}.png` });
}

async function check(page: Page, s: Size, name: string, bad: string[]) {
  await shot(page, s, name);
  for (const e of await audit(page)) bad.push(`${s.id} · ${name}: ${e}`);
}

type Pt = { x: number; y: number; w: number };
/** Nút cảm ứng + khung HUD: khoảng cách từ tâm tới mép gần nhất (ngang, dọc) và cỡ, đều chia cho cạnh ngắn → so được giữa các tỉ lệ màn.
 *  Nút theo khung nhìn; khung HUD theo canvas (canvas có thể có viền đen ở màn 4:3). */
async function layoutOf(page: Page) {
  return page.evaluate(() => {
    const vw = innerWidth;
    const vh = innerHeight;
    const out: Record<string, Pt> = {};
    const put = (id: string, r: { x: number; y: number; w: number; h: number }, f: { x: number; y: number; w: number; h: number }) => {
      const cx = r.x + r.w / 2 - f.x;
      const cy = r.y + r.h / 2 - f.y;
      const sh = Math.min(f.w, f.h);
      // Hàng nút giữa-trên (Dừng/Balo/Gợi ý) nằm quanh tâm màn → đo lệch so với tâm; còn lại đo tới mép gần nhất.
      const centred = id === 'touch-pause' || id === 'touch-bag';
      out[id] = { x: (centred ? Math.abs(cx - f.w / 2) : Math.min(cx, f.w - cx)) / sh, y: Math.min(cy, f.h - cy) / sh, w: r.w / sh };
    };
    const full = { x: 0, y: 0, w: vw, h: vh };
    for (const id of ['touch-j', 'touch-k', 'touch-l', 'touch-space', 'touch-e', 'touch-pause', 'touch-bag']) {
      const el = document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width) put(id, { x: r.left, y: r.top, w: r.width, h: r.height }, full);
    }
    const c = document.querySelector('canvas')!.getBoundingClientRect();
    for (const p of window.__mca!.hud()!.panelRects()) put(`hud-${p.id}`, p.r, { x: c.left, y: c.top, w: c.width, h: c.height });
    return out;
  });
}

const ref: { v?: Record<string, Pt> } = {};

for (const s of SIZES) {
  test(`RESPONSIVE · ${s.id} ${s.w}x${s.h}: không cuộn dọc, nút ≥ 44px, bố cục khớp mobile`, async ({ browser }) => {
    test.setTimeout(180_000);
    const { page, errors, close } = await open(browser, s);
    const bad: string[] = [];
    await page.goto('/?res=1');
    await expect(page.getByTestId('register-name')).toBeVisible();
    await check(page, s, '01-register', bad);
    await page.getByTestId('register-name').fill('Bao');
    await submitCreate(page, 'click');
    await waitForMaze(page);
    await page.waitForTimeout(800);
    await shot(page, s, '02-maze');
    // Nhận diện cảm ứng: iPad (kể cả iPadOS báo Mac) → chế độ 'touch'; máy chuột → 'keyboard'.
    const mode = await page.evaluate(() => document.querySelector<HTMLElement>('.touch-controls')?.dataset['mode'] ?? null);
    expect(mode, `${s.id}: chế độ điều khiển`).toBe(s.touch ? 'touch' : 'keyboard');
    await expect(page.getByTestId('touch-j'), `${s.id}: nút đánh`).toBeVisible();
    const lay = await layoutOf(page);
    if (s.id === 'phone932') ref.v = lay;
    else if (ref.v) {
      // DR-05 (9675df31): máy tính chặn nút ở 88 px (nút đánh 132 px) → cụm đánh so theo cỡ nút đánh, không theo cạnh ngắn màn.
      const pcK = s.touch ? 1 : lay['touch-j']!.w / ref.v['touch-j']!.w;
      if (!s.touch) expect(Math.round(lay['touch-j']!.w * Math.min(s.w, s.h)), `${s.id}: nút đánh trên máy tính`).toBe(132);
      // DR-05: khung HUD máy tính ≤ 1,13 px/đơn vị, nên nhỏ hơn theo tỉ lệ; mọi khung phải thu cùng một hệ số (theo bản đồ nhỏ), không được to hơn điện thoại.
      const hudK = s.touch ? 1 : lay['hud-minimap']!.w / ref.v['hud-minimap']!.w;
      expect(hudK, `${s.id}: hệ số HUD máy tính`).toBeLessThanOrEqual(1.02);
      for (const [k, p] of Object.entries(lay)) {
        const q = ref.v[k];
        if (!q) continue;
        // Khung HUD ở 4:3 hẹp hơn nên chỉ so vị trí; cỡ (w) chỉ so cho nút cảm ứng.
        const hud = k.startsWith('hud-') || k === 'touch-pause' || k === 'touch-bag'; // hàng nút giữa nằm trong khe HUD nên co theo HUD
        const tol = hud ? 0.13 : TOL; // HUD thu theo bề rộng ở 4:3 (hẹp hơn điện thoại)
        const f = k.startsWith('hud-') ? hudK : hud ? 1 : pcK;
        const dw = hud ? 0 : Math.abs(p.w / f - q.w);
        if (Math.abs(p.x / f - q.x) > tol || Math.abs(p.y / f - q.y) > tol || dw > TOL) bad.push(`${s.id}: ${k} lệch mobile (${p.x.toFixed(2)},${p.y.toFixed(2)},w${p.w.toFixed(2)}) so (${q.x.toFixed(2)},${q.y.toFixed(2)},w${q.w.toFixed(2)})`);
      }
    }
    for (const id of ['touch-j', 'touch-k', 'touch-l', 'touch-space', 'touch-pause', 'touch-bag']) {
      const r = await page.getByTestId(id).boundingBox();
      if (!r || r.width < 43.5 || r.height < 43.5) bad.push(`${s.id}: ${id} nhỏ ${r ? Math.round(r.width) : 0}px`);
    }
    await page.evaluate(() => window.__mca!.app.pause());
    await expect(page.getByTestId('resume')).toBeVisible();
    await check(page, s, '03-pause', bad);
    await page.getByTestId('resume').click();
    await page.evaluate(() => window.__mca!.app.openBag());
    await expect(page.getByTestId('base-close')).toBeVisible();
    await check(page, s, '04-bag', bad);
    await page.getByTestId('base-close').click();
    await page.evaluate(async () => {
      const a = window.__mca!.app;
      const charId = a.store.get().charId!;
      await a.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 400_000, gold: 50_000, flags: ['boss:moss_bear', 'workshop_unlocked'] });
      await a.openBase(charId, 'bag');
    });
    await expect(page.getByTestId('base-close')).toBeVisible();
    await page.evaluate(() => window.__mca!.app.store.set({ baseTab: 'shop', tutorial: null }));
    await page.waitForTimeout(400);
    await check(page, s, '05-shop', bad);
    await page.evaluate(() =>
      window.__mca!.app.openDialogue({ title: 'Thử', lines: [{ who: 'Kỹ sư Lan', text: 'Đèn trụ phía bắc vừa tắt. Đội mình phải tới đó trước khi trời tối!' }], choices: [{ value: 'a', label: 'Đi ngay!' }, { value: 'b', label: 'Chuẩn bị thêm' }] } as never),
    );
    await expect(page.getByTestId('story-dialog')).toBeVisible();
    await check(page, s, '06-dialog', bad);
    expect.soft(bad, s.id).toEqual([]);
    expect(errors).toEqual([]);
    await close();
  });
}
