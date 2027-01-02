import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// Luồng B (Docs/platform/MOBILE.md D6–D8): mọi bảng DOM trên điện thoại ngang (667×375 → 932×430) không bị cắt, không cuộn ngang,
// nút ≥ 44px; vỏ web app: nút "Cài app" (beforeinstallprompt), tấm hướng dẫn iOS (một lần), giữ màn hình sáng khi chơi.
// Ảnh: test-results-touch/mobile-<máy>-<màn>.png

mkdirSync('test-results-touch', { recursive: true });
test.use({ actionTimeout: 10_000 });
// baseURL lấy từ config đang chạy (đổi cổng bằng PW_PORT, xem Docs/qa/README.md); context tự tạo không kế thừa `use`.
const BASE = () => test.info().project.use.baseURL;
const { defaultBrowserType: _d, ...IPHONE } = devices['iPhone 14 landscape']!;
void _d;

const PHONES = [
  { id: 'se', w: 667, h: 375 },
  { id: '844', w: 844, h: 390 },
  { id: 'pixel7', w: 915, h: 412 },
] as const;

type Ctx = { page: Page; errors: string[]; close: () => Promise<void> };

async function phonePage(browser: Browser, vp: { width: number; height: number }, init?: (page: Page) => Promise<void>, ua?: string): Promise<Ctx> {
  const ctx = await browser.newContext({
    ...IPHONE,
    ...(ua ? { userAgent: ua } : {}),
    baseURL: BASE(),
    viewport: vp,
    screen: vp,
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });
  await ctx.addInitScript((ids) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids }));
    // Ghi lại yêu cầu giữ màn hình sáng / toàn màn hình / khóa ngang (headless không có thật).
    const w = window as unknown as { __shell: { wake: number; released: number; fs: number; lock: string[] } };
    w.__shell = { wake: 0, released: 0, fs: 0, lock: [] };
    const sentinel = () => {
      const s = new EventTarget() as EventTarget & { released: boolean; release: () => Promise<void> };
      s.released = false;
      s.release = async () => {
        if (s.released) return;
        s.released = true;
        w.__shell.released++;
        s.dispatchEvent(new Event('release'));
      };
      return s;
    };
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => (w.__shell.wake++, sentinel()) } });
    Element.prototype.requestFullscreen = async function () {
      w.__shell.fs++;
    };
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, get: () => true });
    if (screen.orientation) (screen.orientation as unknown as { lock: (o: string) => Promise<void> }).lock = async (o: string) => void w.__shell.lock.push(o);
  }, ALL_TUTORIALS);
  const page = await ctx.newPage();
  if (init) await init(page);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return { page, errors, close: () => ctx.close() };
}

/** Bố cục ở khung hiện tại: không cuộn ngang, không phần tử nào tràn ra ngoài màn hoặc bị khung cha (overflow hidden) cắt,
 *  mọi nút/ô đang thấy ≥ 44px. Trả danh sách lỗi (rỗng = đạt). */
// Danh sách dài được phép cuộn dọc: cột danh sách món (Balo / Cửa hàng / Xưởng = .list-col), ô Bộ sưu tập (.collect-pane),
// tab Phụ huynh trong Cài đặt (nhật ký lỗi/phiên), danh sách người chơi (.accounts), tab Cốt truyện của Hành trình (.journey-story) và ô văn bản của nhật ký.
const SCROLL_WHITELIST = '.list-col, .collect-pane, .settings-pane.adv, .accounts, .journey-story, textarea';

/** Mọi phần tử trong #ui đang cuộn dọc (scrollHeight > clientHeight + 2) + tỉ lệ khung nhìn mà vùng cuộn chiếm. */
async function scrollers(page: Page, scope = '#ui') {
  return page.evaluate(({ scope, wl }) => {
    const root = document.querySelector(scope);
    if (!root) return [];
    const res: { sel: string; sh: number; ch: number; frac: number; allowed: boolean }[] = [];
    for (const el of root.querySelectorAll<HTMLElement>('*')) {
      const cs = getComputedStyle(el);
      if (cs.overflowY !== 'auto' && cs.overflowY !== 'scroll') continue;
      if (el.scrollHeight <= el.clientHeight + 2) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || cs.display === 'none' || cs.visibility === 'hidden') continue;
      const cls = (typeof el.className === 'string' ? el.className : '').split(' ').filter(Boolean).slice(0, 2).join('.');
      const tid = el.getAttribute('data-testid');
      res.push({ sel: `${el.tagName.toLowerCase()}${tid ? '#' + tid : ''}.${cls}`, sh: el.scrollHeight, ch: el.clientHeight, frac: +((r.width * r.height) / (innerWidth * innerHeight)).toFixed(2), allowed: el.matches(wl) });
    }
    return res;
  }, { scope, wl: SCROLL_WHITELIST });
}

async function audit(page: Page, scope = '#ui'): Promise<string[]> {
  const scr = await scrollers(page, scope);
  const vp = page.viewportSize()!;
  if (process.env.SCROLL_TABLE) for (const s of scr) console.log(`SCROLL ${vp.width}x${vp.height} ${s.sel} ${s.sh}>${s.ch} frac=${s.frac} ${s.allowed ? 'ok' : 'BAD'}`);
  const scrollErr = vp.height <= 500 && vp.width >= 600 ? scr.filter((s) => !s.allowed).map((s) => `cuộn dọc ${s.sel} ${s.sh}>${s.ch} (${Math.round(s.frac * 100)}% màn)`) : [];
  return [...scrollErr, ...(await auditLayout(page, scope))];
}

async function auditLayout(page: Page, scope = '#ui'): Promise<string[]> {
  return page.evaluate((scope) => {
    const out: string[] = [];
    const vw = innerWidth;
    const vh = innerHeight;
    const se = document.scrollingElement!;
    if (se.scrollWidth > vw + 1) out.push(`trang cuộn ngang ${se.scrollWidth}>${vw}`);
    const label = (el: Element) => `${el.tagName.toLowerCase()}${el.getAttribute('data-testid') ? '#' + el.getAttribute('data-testid') : ''}.${(el.className && typeof el.className === 'string' ? el.className : '').split(' ').filter(Boolean).slice(0, 2).join('.')} "${(el.textContent ?? '').trim().slice(0, 24)}"`;
    const root = document.querySelector(scope);
    if (!root) return out;
    const all = [...root.querySelectorAll<HTMLElement>('*')];
    const visible = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return false;
      if (el.closest('details:not([open]) > :not(summary)')) return false;
      return true;
    };
    for (const el of all) {
      if (!visible(el)) continue;
      const cs = getComputedStyle(el);
      // Cuộn ngang bên trong một khung
      if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 2) out.push(`cuộn ngang trong ${label(el)} ${el.scrollWidth}>${el.clientWidth}`);
      const r = el.getBoundingClientRect();
      if (el.closest('canvas, .splash-art, .rotate-hint .phone, .debug-chip')) continue;
      // Tràn ra ngoài màn (ngang). Dọc: chỉ phần tử không nằm trong khung cuộn.
      if (r.right > vw + 1 || r.left < -1) {
        // .ts-hero (overflow hidden) cắt viền trong suốt của khung hình bé; K-247 đo 6 nghề × nam/nữ, phần hình đặc còn cách mép cắt ≥ 16 px.
        if (!el.closest('.splash-ch, .ts-hero')) out.push(`tràn ngang ${label(el)} [${Math.round(r.left)},${Math.round(r.right)}]`);
      }
      const interactive = el.matches('button, .btn, select, input:not([type=checkbox]):not([type=range]), summary, a[href], .card-btn');
      if (!interactive) continue;
      // Bị khung cha cắt (overflow hidden/clip) hoặc nằm ngoài màn mà không cuộn tới được.
      let p = el.parentElement;
      let scrollable = false;
      while (p && p !== document.body) {
        const pcs = getComputedStyle(p);
        const pr = p.getBoundingClientRect();
        const scrollY = pcs.overflowY === 'auto' || pcs.overflowY === 'scroll';
        if (scrollY) scrollable = true;
        const clipX = pcs.overflowX !== 'visible';
        if (clipX && (r.left < pr.left - 1 || r.right > pr.right + 1)) out.push(`bị cắt ngang ${label(el)} bởi ${label(p)}`);
        if ((pcs.overflowY === 'hidden' || pcs.overflowY === 'clip') && !scrollable && (r.top < pr.top - 1 || r.bottom > pr.bottom + 1)) out.push(`bị cắt dọc ${label(el)} bởi ${label(p)}`);
        p = p.parentElement;
      }
      if (!scrollable && (r.bottom > vh + 1 || r.top < -1)) out.push(`ra ngoài màn dọc ${label(el)} [${Math.round(r.top)},${Math.round(r.bottom)}]`);
      if (r.height < 43.5) out.push(`nút thấp ${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (r.width < 43.5) out.push(`nút hẹp ${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    // Chồng lấn giữa các nút/ô (vd. tab chui dưới ô vàng). Tấm chi tiết cố ý phủ lên danh sách → bỏ qua cặp khác lớp.
    const boxes = all
      .filter((el) => visible(el) && el.matches('button, .btn, select, input:not([type=checkbox]):not([type=range]), summary, .card-btn, .gold-box') && !el.closest('.debug-chip'))
      .map((el) => ({ el, r: el.getBoundingClientRect(), sheet: !!el.closest('.sheet') }));
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i]!;
        const b = boxes[j]!;
        if (a.sheet !== b.sheet || a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 2 && h > 2) out.push(`chồng lấn ${label(a.el)} × ${label(b.el)}`);
      }
    return [...new Set(out)];
  }, scope);
}

async function shot(page: Page, phone: string, name: string) {
  await page.waitForTimeout(250);
  await page.screenshot({ path: `test-results-touch/mobile-${phone}-${name}.png` });
}

async function check(page: Page, phone: string, name: string, scope?: string) {
  await shot(page, phone, name);
  if (process.env.SCROLL_TABLE) console.log(`SCREEN ${phone} ${name}`);
  expect.soft(await audit(page, scope), `${phone} · ${name}`).toEqual([]);
}

const app = (page: Page, fn: string) => page.evaluate(fn);

for (const ph of PHONES) {
  test(`MOBILE · ${ph.id} ${ph.w}x${ph.h}: mọi bảng DOM vừa màn, nút ≥ 44px, không cuộn ngang`, async ({ browser }) => {
    test.setTimeout(400_000); // ca đi ~25 bảng + chụp ảnh: máy tải 40+ tốn ~190–290 s (đo K-251230-480), 150 s cắt ngang giữa chừng
    const { page, errors, close } = await phonePage(browser, { width: ph.w, height: ph.h });
    // Splash
    await page.goto('/?res=1&splash');
    await expect(page.getByTestId('splash-start')).toBeVisible();
    await page.waitForTimeout(1600);
    await check(page, ph.id, '01-splash', '[data-testid=splash]');
    await page.getByTestId('splash-start').tap();
    await expect(page.getByTestId('splash')).toBeHidden();
    // Đăng ký
    await expect(page.getByTestId('register-name')).toBeVisible();
    await check(page, ph.id, '02-register');
    await page.getByTestId('register-name').tap();
    await page.keyboard.type('Bao');
    await expect(page.getByTestId('next-step')).toBeInViewport({ ratio: 1 });
    await page.getByTestId('next-step').tap(); // US-100-1: bước chọn nghề
    await expect(page.getByTestId('start')).toBeInViewport({ ratio: 1 });
    await page.getByTestId('start').tap();
    await waitForMaze(page);
    await page.waitForTimeout(600);
    await shot(page, ph.id, '03-maze');
    await page.evaluate(() => {
      window.__mca!.app.toast('Nhặt được Bình hồi phục ×2', 'reward');
      window.__mca!.app.toast('Lên cấp 2!', 'level');
    });
    await shot(page, ph.id, '03b-maze-toast');
    // Tạm dừng
    await app(page, 'window.__mca.app.pause()');
    await expect(page.getByTestId('resume')).toBeVisible();
    await check(page, ph.id, '04-pause');
    // Cài đặt (+ mở nhật ký lỗi)
    await page.getByRole('button', { name: 'Cài đặt' }).tap();
    await expect(page.getByTestId('settings-close')).toBeAttached();
    await check(page, ph.id, '05-settings');
    for (const t of ['touch', 'display', 'keys']) {
      await page.getByTestId(`settings-tab-${t}`).tap();
      await check(page, ph.id, `05-settings-${t}`);
    }
    await page.getByTestId('settings-tab-adv').tap();
    await page.getByTestId('errorlog-open').tap();
    await check(page, ph.id, '06-settings-errorlog');
    await page.getByTestId('settings-close').tap();
    await page.getByTestId('resume').tap();
    // Balo trong mê cung
    await app(page, 'window.__mca.app.openBag()');
    await expect(page.getByTestId('base-close')).toBeVisible();
    await check(page, ph.id, '07-bag');
    // Màn nhỏ: nhóm "Đang mặc" (cột trang bị) → chạm ô đang mặc → tấm chi tiết → quay lại
    if (await page.getByTestId('bag-worn').count()) {
      await page.getByTestId('bag-worn').tap();
      await check(page, ph.id, '08-bag-worn');
      await page.locator('.slot:not(.empty)').first().tap();
    } else {
      // Điện thoại ngang: búp bê giấy luôn hiện (DES-BAG-01), chạm ô đang mặc mở chi tiết.
      await check(page, ph.id, '08-bag-doll');
      await page.locator('.doll-slot.has').first().tap();
    }
    // Điện thoại ngang (cao ≤ 500, rộng ≥ 600): chi tiết là cột phải cố định; màn khác: tấm trượt có nút quay lại.
    await expect(page.getByTestId('detail-pane')).toBeVisible();
    await expect(page.getByTestId('detail-pane').locator('.actions').first()).toBeInViewport({ ratio: 1 });
    await check(page, ph.id, '08b-bag-detail');
    // Búp bê giấy: tấm chi tiết che hàng nhóm → quay lại lưới trước (◀).
    if (await page.getByTestId('detail-back').isVisible().catch(() => false)) await page.getByTestId('detail-back').tap();
    await page.getByTestId('bag-groups').getByRole('button', { name: /Vật phẩm/ }).tap();
    await check(page, ph.id, '08c-bag-consumables');
    await page.getByTestId('base-close').tap();
    // Căn cứ: các tab
    await page.evaluate(async () => {
      const a = window.__mca!.app;
      const charId = a.store.get().charId!;
      await a.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 400_000, gold: 50_000, flags: ['boss:moss_bear', 'workshop_unlocked'] });
      await a.openBase(charId, 'bag');
    });
    await expect(page.getByTestId('base-close')).toBeVisible();
    await check(page, ph.id, '09-base-bag');
    for (const [tab, name] of [
      ['shop', '10-shop'],
      ['craft', '11-workshop'],
      ['pet', '12-pet'],
      ['collection', '13-collection'],
    ] as const) {
      await page.evaluate((t) => window.__mca!.app.store.set({ baseTab: t as never, tutorial: null }), tab);
      await page.waitForTimeout(400);
      await page.evaluate(() => window.__mca!.app.store.set({ tutorial: null }));
      await check(page, ph.id, name);
    }
    // B-266: món cố định cho bước này (không còn hàng ngẫu nhiên): mở lại quầy đến khi có món thuộc bộ, chọn món thuộc bộ nhiều dòng chỉ số nhất
    // (khung chi tiết dài nhất: chỉ số + dòng bộ + dòng so). Đúng cách set_tier_color.spec dùng (shop.open có sẵn, không thêm tính năng).
    const pick = await page.evaluate(async () => {
      const a = window.__mca!.app;
      const id = a.store.get().charId!;
      for (let i = 0; i < 120; i++) {
        await a.service.dispatch({ type: 'shop.open', charId: id, requestId: `m14-${i}` } as never);
        const offers = a.service.view(id)?.shop?.offers ?? [];
        if (!offers.length) continue;
        const lines = offers.map((o, k) => ({ k, n: o.setId ? o.stats.length + o.affixes.length : -1 }));
        const best = lines.reduce((m, x) => (x.n > m.n ? x : m));
        if (best.n >= 3) return best.k;
      }
      return -1;
    });
    expect(pick, 'quầy ra món thuộc bộ ≥ 3 dòng chỉ số').toBeGreaterThanOrEqual(0);
    await page.evaluate(() => window.__mca!.app.store.set({ baseTab: 'shop' }));
    await page.getByTestId('shop-offers').locator('.item-line').nth(pick).tap();
    await expect(page.getByTestId('item-set-mark').first()).toBeVisible();
    // Chạm món ở cuối làm cột trái cuộn; kiểm khung chi tiết (cột phải) nên đưa cột trái về đầu để bộ kiểm chồng lấn không tính phần trôi khuất.
    await page.evaluate(() => document.querySelectorAll('.list-col').forEach((e) => (e.scrollTop = 0)));
    await check(page, ph.id, '14-shop-detail');
    // Trạm NPC
    await page.evaluate(async () => {
      const a = window.__mca!.app;
      await a.enterVillage(a.store.get().charId!);
    });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
    await page.evaluate(() => {
      const a = window.__mca!.app;
      const npc = [...a.content.npcs.values()].find((n) => n.region);
      a.openStation(npc!.id);
    });
    await expect(page.getByTestId('station')).toBeVisible();
    await page.evaluate(() => window.__mca!.app.store.set({ tutorial: null }));
    await check(page, ph.id, '15-station');
    await page.getByRole('tab', { name: /Hợp đồng/ }).tap();
    await check(page, ph.id, '15b-station-contracts');
    await page.evaluate(() => window.__mca!.app.closeStation());
    // Hội thoại + thẻ hướng dẫn
    await page.evaluate(() =>
      window.__mca!.app.openDialogue({
        title: 'Thử',
        lines: [{ who: 'Kỹ sư Lan', text: 'Đèn trụ phía bắc vừa tắt. Đội mình phải tới đó trước khi trời tối — nhớ mang theo bình máu nhé!' }],
        choices: [
          { value: 'a', label: 'Đi ngay!' },
          { value: 'b', label: 'Chuẩn bị thêm' },
        ],
      } as never),
    );
    await expect(page.getByTestId('story-dialog')).toBeVisible();
    await check(page, ph.id, '16-dialog');
    await page.evaluate(() => window.__mca!.app.closeDialogue());
    await page.evaluate(() => window.__mca!.app.store.set({ tutorial: 'move' }));
    await expect(page.getByTestId('tutorial-ok')).toBeVisible();
    await check(page, ph.id, '17-tutorial');
    await page.getByTestId('tutorial-ok').tap();
    // Hành trình + trợ giúp
    await page.evaluate(() => window.__mca!.app.openJourneys());
    await page.waitForTimeout(300);
    await check(page, ph.id, '18-journeys');
    await page.getByTestId('journey-side').tap();
    await check(page, ph.id, '18b-journeys-side');
    await page.getByTestId('journey-sub-back').tap();
    await page.getByTestId('journey-maze').tap();
    await check(page, ph.id, '18c-journeys-diff');
    await page.getByTestId('journey-sub-back').tap();
    await page.evaluate(() => window.__mca!.app.openHelp());
    await page.waitForTimeout(300);
    await check(page, ph.id, '19-help');
    // Hoàn thành màn
    await page.evaluate(() =>
      window.__mca!.app.store.set({
        screen: 'victory',
        summary: { levelName: 'Rừng Đom Đóm 1', timeMs: 184_000, exp: 1250, gold: 340, defeated: 17, chests: 3, rescues: 1 },
      }),
    );
    await check(page, ph.id, '20-victory');
    // Danh sách người chơi
    await page.evaluate(() => window.__mca!.app.quitToTitle());
    await expect(page.getByTestId('new-player')).toBeVisible();
    await check(page, ph.id, '21-accounts');
    expect(errors).toEqual([]);
    await close();
  });
}

test('MOBILE · Android: beforeinstallprompt → nút "Cài app" ở splash/đăng ký và menu tạm dừng; bấm gọi prompt()', async ({ browser }) => {
  const { page, close } = await phonePage(browser, { width: 844, height: 390 }, undefined, devices['Pixel 7']!.userAgent);
  await page.goto('/?res=1&splash&fullscreen');
  await expect(page.getByTestId('splash-start')).toBeVisible();
  await expect(page.getByTestId('install-app')).toHaveCount(0);
  await page.evaluate(() => {
    const e = new Event('beforeinstallprompt', { cancelable: true }) as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
    (window as unknown as { __prompted: number }).__prompted = 0;
    e.prompt = async () => void (window as unknown as { __prompted: number }).__prompted++;
    e.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(e);
  });
  const onSplash = page.getByTestId('splash').getByTestId('install-app');
  await expect(onSplash).toBeVisible();
  await page.waitForTimeout(3200); // nút splash hiện dần sau ~2,9 s
  await shot(page, 'android', 'install-splash');
  expect(await audit(page, '[data-testid=splash]')).toEqual([]);
  const b = (await onSplash.boundingBox())!;
  expect(b.height).toBeGreaterThanOrEqual(44);
  await page.getByTestId('splash-start').tap();
  await expect(page.getByTestId('splash')).toBeHidden();
  await expect(page.getByTestId('install-app')).toBeVisible();
  await shot(page, 'android', 'install-register');
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Cai');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  await expect(page.getByTestId('install-app')).toHaveCount(0); // không che màn chơi
  await page.evaluate(() => window.__mca!.app.pause());
  await expect(page.getByTestId('install-app')).toBeVisible();
  await shot(page, 'android', 'install-pause');
  expect(await audit(page)).toEqual([]);
  await page.getByTestId('install-app').tap();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __prompted: number }).__prompted)).toBe(1);
  await expect(page.getByTestId('install-app')).toHaveCount(0); // đã cài → ẩn
  // Bấm Bắt đầu (splash) trên máy cảm ứng → xin toàn màn hình + khóa ngang
  const shell = await page.evaluate(() => (window as unknown as { __shell: { fs: number; lock: string[] } }).__shell);
  expect(shell.fs).toBeGreaterThanOrEqual(1);
  expect(shell.lock).toContain('landscape');
  await close();
});

test('MOBILE · iOS Safari (chưa thêm vào MH chính): tấm hướng dẫn hiện một lần, tắt được', async ({ browser }) => {
  const { page, close } = await phonePage(browser, { width: 667, height: 375 });
  await page.goto('/?res=1&ioshint');
  const sheet = page.getByTestId('ios-install');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('Thêm vào Màn hình chính');
  await shot(page, 'se', 'ios-sheet');
  expect(await audit(page, '.ios-veil')).toEqual([]);
  await page.getByTestId('ios-install-close').tap();
  await expect(sheet).toBeHidden();
  await page.goto('/?res=1&ioshint');
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.waitForTimeout(800);
  await expect(sheet).toHaveCount(0);
  // Vẫn mở lại được từ menu tạm dừng (nút "Cài app" trên iOS mở lại tấm hướng dẫn).
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Ios');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  await page.evaluate(() => window.__mca!.app.pause());
  await page.getByTestId('install-app').tap();
  await expect(sheet).toBeVisible();
  await close();
});

test('MOBILE · chế độ standalone: không nhắc cài, không xin toàn màn hình', async ({ browser }) => {
  const { page, close } = await phonePage(browser, { width: 844, height: 390 }, async (p) => {
    await p.addInitScript(() => Object.defineProperty(navigator, 'standalone', { configurable: true, value: true }));
  });
  await page.goto('/?res=1&splash&fullscreen');
  await page.getByTestId('splash-start').tap();
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.getByTestId('ios-install')).toHaveCount(0);
  await expect(page.getByTestId('install-app')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.classList.contains('standalone'))).toBe(true);
  const shell = await page.evaluate(() => (window as unknown as { __shell: { fs: number } }).__shell);
  expect(shell.fs).toBe(0);
  await close();
});

test('MOBILE · giữ màn hình sáng khi chơi, nhả khi tạm dừng/ẩn app, xin lại khi quay về; ẩn app → tự tạm dừng', async ({ browser }) => {
  const { page, close } = await phonePage(browser, { width: 844, height: 390 });
  await page.goto('/?res=1');
  await page.evaluate(() => localStorage.setItem('mca.iosHint.v1', '1'));
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Sang');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  const shell = () => page.evaluate(() => (window as unknown as { __shell: { wake: number; released: number } }).__shell);
  await expect.poll(async () => (await shell()).wake).toBe(1);
  await page.evaluate(() => window.__mca!.app.pause());
  await expect.poll(async () => (await shell()).released).toBe(1);
  await page.getByTestId('resume').tap();
  await expect.poll(async () => (await shell()).wake).toBe(2);
  // Ẩn app (chuyển ứng dụng) → tạm dừng + nhả
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('paused');
  await expect.poll(async () => (await shell()).released).toBe(2);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.getByTestId('resume').tap();
  await expect.poll(async () => (await shell()).wake).toBe(3);
  // Mất focus (kéo thanh thông báo) trên máy cảm ứng → tạm dừng
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('paused');
  await close();
});

// ===================== Ma trận thiết bị + vùng an toàn (D1/D10, Docs/platform/MOBILE.md) =====================
// Chromium không giả lập được env(safe-area-inset-*) → ghi đè bằng `?sa=t,r,b,l` (src/app/safeArea.ts): cùng biến CSS
// mà CSS, lớp nút cảm ứng và HUD canvas đọc. Mỗi cỡ: canvas lấp đầy (hoặc viền gọn), không khung HUD / nút / chữ DOM nào
// lọt vào vùng tai thỏ / thanh home / lỗ camera / thanh điều hướng, không chồng lấn, chữ HUD ≥ ~11px, nút đủ to.
// Ảnh: test-results-touch/<họ>-<w>x<h>-*.png — vùng an toàn tô sọc đỏ trên ảnh.
type Ins = { t: number; r: number; b: number; l: number };
type Dev = { fam: 'iphone' | 'ipad' | 'android'; name: string; w: number; h: number; sa: Ins; boss?: boolean };
const ins = (t: number, r: number, b: number, l: number): Ins => ({ t, r, b, l });
const UA = {
  iphone: IPHONE.userAgent,
  ipad: devices['iPad Pro 11 landscape']!.userAgent,
  android: devices['Pixel 7']!.userAgent,
};
// Android: lỗ camera một bên (~28px, bên trái khi xoay ngang thuận) + thanh 3 nút (~48px, bên phải) khi chưa toàn màn hình.
const AND = ins(0, 48, 0, 28);
const DEVICES: Dev[] = [
  { fam: 'iphone', name: '12/13 mini', w: 812, h: 375, sa: ins(0, 50, 21, 50), boss: true },
  { fam: 'iphone', name: '12/13/14', w: 844, h: 390, sa: ins(0, 47, 21, 47) },
  { fam: 'iphone', name: '14 Pro/15/16', w: 852, h: 393, sa: ins(0, 59, 21, 59) },
  { fam: 'iphone', name: '16 Pro', w: 874, h: 402, sa: ins(0, 62, 21, 62) },
  { fam: 'iphone', name: '12-13 Pro Max/14 Plus', w: 926, h: 428, sa: ins(0, 47, 21, 47) },
  { fam: 'iphone', name: '14 Pro Max/15 Plus/16 Plus', w: 932, h: 430, sa: ins(0, 59, 21, 59) },
  { fam: 'iphone', name: '16 Pro Max', w: 956, h: 440, sa: ins(0, 62, 21, 62) },
  { fam: 'ipad', name: 'iPad 9', w: 1024, h: 768, sa: ins(0, 0, 0, 0) },
  { fam: 'ipad', name: 'iPad mini 6', w: 1133, h: 744, sa: ins(0, 0, 20, 0) },
  { fam: 'ipad', name: 'iPad Air / iPad 10', w: 1180, h: 820, sa: ins(0, 0, 20, 0) },
  { fam: 'ipad', name: 'iPad Pro 11', w: 1194, h: 834, sa: ins(0, 0, 20, 0) },
  { fam: 'ipad', name: 'iPad Pro 12.9', w: 1366, h: 1024, sa: ins(0, 0, 20, 0) },
  { fam: 'ipad', name: 'iPad Pro 13 M4', w: 1376, h: 1032, sa: ins(0, 0, 20, 0) },
  { fam: 'android', name: 'máy rẻ', w: 640, h: 360, sa: AND, boss: true },
  { fam: 'android', name: 'Galaxy S', w: 732, h: 412, sa: AND },
  { fam: 'android', name: 'Galaxy S 2.22', w: 800, h: 360, sa: AND },
  { fam: 'android', name: 'Pixel 8 Pro', w: 892, h: 412, sa: AND },
  { fam: 'android', name: 'Pixel 7', w: 915, h: 412, sa: AND },
  { fam: 'android', name: '21:9', w: 960, h: 432, sa: AND },
  { fam: 'android', name: 'Z Fold màn ngoài', w: 904, h: 360, sa: AND },
  { fam: 'android', name: 'Z Fold mở', w: 1104, h: 882, sa: ins(0, 0, 0, 0) },
];

/** Tô sọc đỏ vùng an toàn lên trang (chỉ để chụp ảnh), trả hàm gỡ. */
async function paintInsets(page: Page, sa: Ins) {
  await page.evaluate((sa) => {
    document.getElementById('__sa_overlay')?.remove();
    const o = document.createElement('div');
    o.id = '__sa_overlay';
    o.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
    const stripe = 'repeating-linear-gradient(45deg,#ff2d5555 0 5px,#0000 5px 11px)';
    const zone = (css: string) => {
      const d = document.createElement('div');
      d.style.cssText = `position:absolute;background:${stripe};${css}`;
      o.append(d);
    };
    if (sa.l) zone(`left:0;top:0;bottom:0;width:${sa.l}px;border-right:1px solid #ff2d55`);
    if (sa.r) zone(`right:0;top:0;bottom:0;width:${sa.r}px;border-left:1px solid #ff2d55`);
    if (sa.b) zone(`left:0;right:0;bottom:0;height:${sa.b}px;border-top:1px solid #ff2d55`);
    if (sa.t) zone(`left:0;right:0;top:0;height:${sa.t}px;border-bottom:1px solid #ff2d55`);
    document.documentElement.append(o);
  }, sa);
}

async function devShot(page: Page, d: Dev, name: string) {
  await page.waitForTimeout(250);
  await paintInsets(page, d.sa);
  await page.screenshot({ path: `test-results-touch/${d.fam}-${d.w}x${d.h}-${name}.png` });
  await page.evaluate(() => document.getElementById('__sa_overlay')?.remove());
}

/** Nội dung DOM (nút/ô, phần tử có chữ) không lọt vào vùng an toàn. Phần bị khung cuộn/cắt che thì tính phần còn thấy;
 *  mép dưới chỉ xét phần tử không nằm trong khung cuộn (nội dung cuộn được phép trôi dưới thanh home). */
async function auditInsets(page: Page, sa: Ins, scope = '#ui'): Promise<string[]> {
  return page.evaluate(
    ({ sa, scope }) => {
      const out: string[] = [];
      const vw = innerWidth;
      const vh = innerHeight;
      const root = document.querySelector(scope);
      if (!root) return out;
      const label = (el: Element) => `${el.tagName.toLowerCase()}${el.getAttribute('data-testid') ? '#' + el.getAttribute('data-testid') : ''}.${(typeof el.className === 'string' ? el.className : '').split(' ').filter(Boolean).slice(0, 2).join('.')} "${(el.textContent ?? '').trim().slice(0, 24)}"`;
      for (const el of root.querySelectorAll<HTMLElement>('*')) {
        if (el.closest('canvas, .debug-chip, .splash-art')) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
        if (el.closest('details:not([open]) > :not(summary)')) continue;
        const interactive = el.matches('button, .btn, select, input:not([type=checkbox]):not([type=range]), summary, a[href], .card-btn');
        const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim());
        if (!interactive && !hasText) continue;
        const b = el.getBoundingClientRect();
        let r = { l: b.left, t: b.top, r: b.right, b: b.bottom };
        let scroll = false;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          const pcs = getComputedStyle(p);
          if (pcs.overflowY === 'auto' || pcs.overflowY === 'scroll') scroll = true;
          if (pcs.overflowX !== 'visible' || pcs.overflowY !== 'visible') {
            const pr = p.getBoundingClientRect();
            r = { l: Math.max(r.l, pr.left), t: Math.max(r.t, pr.top), r: Math.min(r.r, pr.right), b: Math.min(r.b, pr.bottom) };
          }
        }
        if (r.r - r.l < 1 || r.b - r.t < 1) continue; // cuộn khuất hẳn
        if (r.l < sa.l - 0.5 || r.r > vw - sa.r + 0.5) out.push(`vào vùng an toàn ngang ${label(el)} [${Math.round(r.l)},${Math.round(r.r)}]`);
        if (r.t < sa.t - 0.5) out.push(`vào vùng an toàn trên ${label(el)} [${Math.round(r.t)}]`);
        if (!scroll && r.b > vh - sa.b + 0.5) out.push(`vào vùng an toàn dưới ${label(el)} [${Math.round(r.b)}]`);
      }
      return [...new Set(out)];
    },
    { sa, scope },
  );
}

async function checkScreen(page: Page, d: Dev, name: string, scope?: string) {
  await devShot(page, d, name);
  expect.soft(await audit(page, scope), `${d.fam} ${d.w}x${d.h} · ${name}`).toEqual([]);
  expect.soft(await auditInsets(page, d.sa, scope), `${d.fam} ${d.w}x${d.h} · ${name} · vùng an toàn`).toEqual([]);
}

/** HUD canvas + nút cảm ứng: ngoài vùng an toàn, không chồng nhau, nằm gọn trong màn. */
async function checkHud(page: Page, d: Dev, tag: string) {
  const info = await page.evaluate(() => {
    const vis = (el: HTMLElement) => el.offsetParent !== null && getComputedStyle(el).display !== 'none';
    const buttons = [...document.querySelectorAll<HTMLElement>('.touch-controls .tb, .touch-controls .tj-hint')].filter(vis).map((el) => {
      const b = el.getBoundingClientRect();
      return { id: el.dataset['testid'] ?? el.className, r: { x: b.left, y: b.top, w: b.width, h: b.height } };
    });
    const hud = window.__mca!.hud()!;
    return { buttons, panels: hud.panelRects(), vw: innerWidth, vh: innerHeight, minText: hud.minTextCss() };
  });
  const { sa } = d;
  const bad: string[] = [];
  const inSafe = (r: R) => r.x >= sa.l - 0.5 && r.y >= sa.t - 0.5 && r.x + r.w <= info.vw - sa.r + 0.5 && r.y + r.h <= info.vh - sa.b + 0.5;
  for (const p of info.panels) if (!inSafe(p.r)) bad.push(`HUD ${p.id} vào vùng an toàn ${JSON.stringify(p.r, (_k, v) => (typeof v === 'number' ? Math.round(v) : v))}`);
  expect(info.buttons.length, tag).toBeGreaterThanOrEqual(9);
  for (const b of info.buttons) {
    if (!inSafe(b.r)) bad.push(`nút ${b.id} vào vùng an toàn`);
    for (const p of info.panels) if (overlapR(b.r, p.r)) bad.push(`${b.id} đè ${p.id}`);
    for (const o of info.buttons) {
      if (o.id >= b.id || b.id.includes('tj-hint') || o.id.includes('tj-hint')) continue;
      const dd = Math.hypot(b.r.x + b.r.w / 2 - (o.r.x + o.r.w / 2), b.r.y + b.r.h / 2 - (o.r.y + o.r.h / 2));
      if (dd < (b.r.w + o.r.w) / 2 - 1) bad.push(`${b.id} đè ${o.id}`);
    }
    if (!b.id.includes('tj-hint') && (b.r.w < 51.5 || b.r.h < 51.5)) bad.push(`nút ${b.id} nhỏ ${Math.round(b.r.w)}px`);
  }
  expect.soft(bad, `${tag}: vùng an toàn / chồng lấn`).toEqual([]);
  expect.soft(info.minText, `${tag}: chữ HUD`).toBeGreaterThanOrEqual(10.9);
  return info;
}
type R = { x: number; y: number; w: number; h: number };
const overlapR = (a: R, b: R) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;

const saQ = (sa: Ins) => `${sa.t},${sa.r},${sa.b},${sa.l}`;

for (const d of DEVICES) {
  test(`MATRIX · ${d.fam} ${d.name} ${d.w}x${d.h} (vùng an toàn ${saQ(d.sa)}): lấp đầy, HUD + nút ngoài vùng an toàn, bảng DOM không bị cắt`, async ({ browser }) => {
    test.setTimeout(150_000);
    const { page, errors, close } = await phonePage(browser, { width: d.w, height: d.h }, undefined, UA[d.fam]);
    await page.goto(`/?res=1&sa=${saQ(d.sa)}`);
    await page.evaluate(() => localStorage.setItem('mca.iosHint.v1', '1'));
    await expect(page.getByTestId('register-name')).toBeVisible();
    await expect(page.getByTestId('rotate-hint')).toHaveCount(0);
    await checkScreen(page, d, '1-register');
    await page.getByTestId('register-name').tap();
    await page.keyboard.type('Bao');
    await expect(page.getByTestId('next-step')).toBeInViewport({ ratio: 1 });
    await page.getByTestId('next-step').tap(); // US-100-1: bước chọn nghề
    await expect(page.getByTestId('start')).toBeInViewport({ ratio: 1 });
    await page.getByTestId('start').tap();
    await waitForMaze(page);
    await expect(page.getByTestId('touch-controls')).toBeVisible();
    await page.waitForTimeout(700);

    // Canvas: lấp đầy; khác tỉ lệ quá (4:3, Fold ~2,5:1) → viền đều hai phía.
    const cv = (await page.locator('#game canvas').boundingBox())!;
    const fillsW = cv.width >= d.w - 2;
    const fillsH = cv.height >= d.h - 2;
    expect(fillsW || fillsH, 'canvas chạm hai mép').toBe(true);
    if (!fillsW) expect(Math.abs(cv.x - (d.w - cv.x - cv.width))).toBeLessThan(2);
    if (!fillsH) expect(Math.abs(cv.y - (d.h - cv.y - cv.height))).toBeLessThan(2);
    const bars = fillsW && fillsH ? 'lấp đầy' : fillsW ? `viền trên/dưới ${Math.round(cv.y)}px` : `viền trái/phải ${Math.round(cv.x)}px`;
    const hudInfo = await checkHud(page, d, `${d.fam} ${d.w}x${d.h}`);
    console.log(`MATRIX ${d.fam} ${d.w}x${d.h}: canvas ${bars}, chữ HUD nhỏ nhất ${hudInfo.minText.toFixed(1)}px, nút J ${Math.round(hudInfo.buttons.find((b) => b.id === 'touch-j')!.r.w)}px`);
    await devShot(page, d, '2-maze');

    // Gợi ý mức 3 (mũi tên + gợi ý trong khung mục tiêu) + mở khung mục tiêu.
    while ((await page.evaluate(() => window.__mca!.hud()!.hintLevelNow)) !== 3) await page.getByTestId('touch-hint').tap();
    if (!(await page.evaluate(() => window.__mca!.hud()!.objectiveOpen))) await page.evaluate(() => window.__mca!.hud()!.toggleObjective());
    await page.waitForTimeout(300);
    await checkHud(page, d, `${d.fam} ${d.w}x${d.h} gợi ý`);
    await devShot(page, d, '3-hint');
    await page.evaluate(() => window.__mca!.hud()!.toggleObjective());
    // Bản đồ lớn.
    await page.getByTestId('touch-map').tap();
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(true);
    await devShot(page, d, '4-map');
    await page.getByTestId('map-close').tap();

    if (d.boss) {
      await page.evaluate(async () => {
        const a = window.__mca!.app;
        await a.play(a.store.get().charId!, 'boss:forest');
      });
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'boss:forest');
      await page.evaluate(() => {
        const b = window.__mca!.maze()!.world.boss!;
        window.__mca!.teleport(Math.floor(b.pos.x / 64), Math.floor(b.pos.y / 64) + 3);
      });
      await page.waitForFunction(() => window.__mca!.hud()?.panelRects().some((p) => p.id === 'bossbar'), undefined, { timeout: 10_000 }).catch(() => {});
      await page.waitForTimeout(400);
      await checkHud(page, d, `${d.fam} ${d.w}x${d.h} boss`);
      await devShot(page, d, '5-boss');
    }

    // Bảng DOM.
    await page.getByTestId('touch-pause').tap();
    await expect(page.getByTestId('resume')).toBeVisible();
    await checkScreen(page, d, '6-pause');
    await page.getByRole('button', { name: 'Cài đặt' }).tap();
    await expect(page.getByTestId('settings-close')).toBeAttached();
    await checkScreen(page, d, '7-settings');
    await page.getByTestId('settings-close').tap();
    await page.getByTestId('resume').tap();
    await page.getByTestId('touch-bag').tap();
    await expect(page.getByTestId('base-close')).toBeVisible();
    await checkScreen(page, d, '8-bag');
    await page.getByTestId('base-close').tap();
    await page.evaluate(async () => {
      const a = window.__mca!.app;
      await a.enterVillage(a.store.get().charId!);
    });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
    await page.evaluate(() => {
      const a = window.__mca!.app;
      a.openStation([...a.content.npcs.values()].find((n) => n.region)!.id);
    });
    await expect(page.getByTestId('station')).toBeVisible();
    await page.evaluate(() => window.__mca!.app.store.set({ tutorial: null }));
    await checkScreen(page, d, '9-station');
    await page.evaluate(() => window.__mca!.app.closeStation());
    await page.evaluate(() =>
      window.__mca!.app.openDialogue({
        title: 'Thử',
        lines: [{ who: 'Kỹ sư Lan', text: 'Đèn trụ phía bắc vừa tắt. Đội mình phải tới đó trước khi trời tối — nhớ mang theo bình máu nhé!' }],
        choices: [
          { value: 'a', label: 'Đi ngay!' },
          { value: 'b', label: 'Chuẩn bị thêm' },
        ],
      } as never),
    );
    await expect(page.getByTestId('story-dialog')).toBeVisible();
    await checkScreen(page, d, '10-dialog');
    await page.evaluate(() => window.__mca!.app.closeDialogue());
    // Thông báo nhanh.
    await page.evaluate(() => window.__mca!.app.toast('Nhặt được Bình hồi phục ×2', 'reward'));
    await page.waitForTimeout(200);
    expect.soft(await auditInsets(page, d.sa, '.toasts'), 'toast').toEqual([]);
    expect(errors).toEqual([]);
    await close();
  });
}

test('MATRIX · xoay 180° (tai thỏ đổi bên) + Android vào/ra toàn màn hình: HUD và nút dời theo', async ({ browser }) => {
  const d: Dev = { fam: 'android', name: 'Pixel 7', w: 915, h: 412, sa: ins(0, 48, 0, 28) };
  const { page, errors, close } = await phonePage(browser, { width: d.w, height: d.h }, undefined, UA.android);
  await page.goto(`/?res=1&sa=${saQ(d.sa)}`);
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Xoay');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  await page.waitForTimeout(600);
  await checkHud(page, d, 'pixel7 thuận');
  const statusX = async () => (await page.evaluate(() => window.__mca!.hud()!.panelRects().find((p) => p.id === 'status')!.r.x));
  const x1 = await statusX();
  // Xoay 180°: lỗ camera sang phải, thanh điều hướng sang trái (cỡ cửa sổ không đổi).
  const flipped: Dev = { ...d, sa: ins(0, 28, 0, 48) };
  await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...a: number[]) => void }).__mcaSafeArea(0, 28, 0, 48));
  await page.waitForTimeout(500);
  await checkHud(page, flipped, 'pixel7 xoay 180°');
  expect(await statusX()).toBeGreaterThan(x1 + 10);
  await devShot(page, flipped, 'rot180-maze');
  // Vào toàn màn hình: thanh điều hướng ẩn → cửa sổ rộng ra, chỉ còn lỗ camera.
  const full: Dev = { ...d, w: 963, sa: ins(0, 0, 0, 28) };
  await page.setViewportSize({ width: 963, height: 412 });
  await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...a: number[]) => void }).__mcaSafeArea(0, 0, 0, 28));
  await page.waitForTimeout(600);
  await checkHud(page, full, 'pixel7 toàn màn hình');
  await devShot(page, full, 'fullscreen-maze');
  // Thoát toàn màn hình.
  await page.setViewportSize({ width: d.w, height: d.h });
  await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...a: number[]) => void }).__mcaSafeArea(0, 48, 0, 28));
  await page.waitForTimeout(600);
  await checkHud(page, d, 'pixel7 thoát toàn màn hình');
  expect(Math.abs((await statusX()) - x1)).toBeLessThan(1.5);
  // Không vùng an toàn (trình duyệt thường): lề như cũ.
  await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...a: (number | null)[]) => void }).__mcaSafeArea(null));
  await page.waitForTimeout(500);
  await checkHud(page, { ...d, sa: ins(0, 0, 0, 0) }, 'pixel7 không vùng an toàn');
  expect(errors).toEqual([]);
  await close();
});

test('MATRIX · iPad: dọc → nhắc xoay; Split View cửa sổ dọc trên máy ngang → chơi được (678) hoặc nhắc mở rộng cửa sổ (507), không bảo xoay máy', async ({ browser }) => {
  const mk = async (vp: { width: number; height: number }, screen: { width: number; height: number }) => {
    const ctx = await browser.newContext({ ...IPHONE, userAgent: UA.ipad, baseURL: BASE(), viewport: vp, screen, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids })), ALL_TUTORIALS);
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    return { page, errors, close: () => ctx.close() };
  };
  const ipadPortrait: Dev = { fam: 'ipad', name: 'dọc', w: 820, h: 1180, sa: ins(24, 0, 20, 0) };
  {
    const { page, close } = await mk({ width: 820, height: 1180 }, { width: 820, height: 1180 });
    await page.goto('/?res=1&sa=24,0,20,0');
    await expect(page.getByTestId('rotate-hint')).toBeVisible();
    await expect(page.getByTestId('narrow-hint')).toHaveCount(0);
    await devShot(page, ipadPortrait, 'portrait-rotate');
    await close();
  }
  // Split View 1/2: 678×768 trên iPad 1366×1024 ngang → chơi được, khung 16:9 có viền trên/dưới, nút trong viền.
  const half: Dev = { fam: 'ipad', name: 'split 1/2', w: 678, h: 768, sa: ins(0, 0, 20, 0) };
  {
    const { page, errors, close } = await mk({ width: 678, height: 768 }, { width: 1366, height: 1024 });
    expect(await page.evaluate(() => screen.orientation?.type ?? '')).toContain('landscape');
    await page.goto('/?res=1&sa=0,0,20,0');
    await expect(page.getByTestId('register-name')).toBeVisible();
    await expect(page.getByTestId('rotate-hint')).toHaveCount(0);
    await expect(page.getByTestId('narrow-hint')).toHaveCount(0);
    await checkScreen(page, half, '1-register');
    await page.getByTestId('register-name').tap();
    await page.keyboard.type('Chia');
    await submitCreate(page, 'tap');
    await waitForMaze(page);
    await page.waitForTimeout(700);
    await checkHud(page, half, 'split 678');
    await devShot(page, half, '2-maze');
    await page.getByTestId('touch-pause').tap();
    await checkScreen(page, half, '6-pause');
    expect(errors).toEqual([]);
    await close();
  }
  // Split View 1/3: 507×768 → quá hẹp: nhắc mở rộng cửa sổ (không phải xoay máy).
  const third: Dev = { fam: 'ipad', name: 'split 1/3', w: 507, h: 768, sa: ins(0, 0, 20, 0) };
  {
    const { page, close } = await mk({ width: 507, height: 768 }, { width: 1366, height: 1024 });
    await page.goto('/?res=1&sa=0,0,20,0');
    await expect(page.getByTestId('narrow-hint')).toBeVisible();
    await expect(page.getByTestId('narrow-hint')).toContainText('Mở rộng cửa sổ');
    await expect(page.getByTestId('rotate-hint')).toHaveCount(0);
    await devShot(page, third, 'narrow-hint');
    // Kéo rộng → hết nhắc.
    await page.setViewportSize({ width: 678, height: 768 });
    await expect(page.getByTestId('narrow-hint')).toHaveCount(0);
    await close();
  }
});
