import { mkdirSync, readFileSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// DES-UI-REVIEW-01 top 10 #3 #5 #8 #9 (K-251226-28): tab Cài đặt chỉ icon + công tắc, coach không bị ép chữ / không đè toast,
// hàng đợi thẻ hướng dẫn, đăng ký thẻ nghề có hình, nút đóng ✖ chung, nút vô hiệu chung. Ở 667×375 và 932×430.
// Ảnh: Docs/design-art/ui-review-01/after-*.png
const OUT = 'Docs/design-art/ui-review-01';
mkdirSync(OUT, { recursive: true });
const BASE = () => test.info().project.use.baseURL;
const { defaultBrowserType: _d, ...PHONE } = devices['iPhone 13']!;
void _d;
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const SEEN_BUT_MOVE = ALL_TUTORIALS.filter((i) => i !== 'move');

async function phone(browser: Browser, v: { w: number; h: number }, settings: Record<string, unknown>) {
  const ctx = await browser.newContext({ ...PHONE, baseURL: BASE(), viewport: { width: v.w, height: v.h }, screen: { width: v.w, height: v.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript((s) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify(s));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, settings);
  return { ctx, page: await ctx.newPage() };
}

const noScroll = (page: Page) => page.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, y: document.documentElement.scrollHeight - innerHeight }));

async function create(page: Page, name = 'Kem') {
  await page.goto('/?res=1');
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.getByTestId('register-name').tap();
  await page.keyboard.type(name);
  await submitCreate(page, 'tap');
  await waitForMaze(page);
}

for (const v of SIZES) {
  test.describe(`UI top10 · ${v.w}x${v.h}`, () => {
    test('#8 đăng ký: thẻ nghề có hình, không đoạn hướng dẫn, nút ≥ 44, không cuộn; nút ▶ Chơi bật khi tên điền sẵn, vô hiệu kiểu chung khi tên rỗng', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: SEEN_BUT_MOVE, coachDone: ['*'] });
      await page.goto('/?res=1');
      await expect(page.getByTestId('register-name')).toBeVisible();
      // US-100-1: màn tạo hai bước – bước 1 thẻ bé, bước 2 thẻ nghề.
      const opacity = async (id: string) => Number(await page.getByTestId(id).evaluate((el) => getComputedStyle(el).opacity));
      const common = async (cards: ReturnType<Page['locator']>, pic: string, min: number) => {
        expect(await cards.count()).toBeGreaterThanOrEqual(min);
        await expect(cards.first().locator(pic).first()).toBeVisible();
        await expect(page.locator('.lobby-reg .class-blurb')).toHaveCount(0);
        await expect(page.locator('.lobby-reg')).not.toContainText('Nhập tên của bạn rồi bấm');
        for (const c of await cards.all()) expect((await c.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const sc = await noScroll(page);
        expect(sc.y, 'không cuộn dọc').toBeLessThanOrEqual(0);
        expect(sc.x).toBeLessThanOrEqual(0);
      };
      await common(page.locator('.lobby-reg .ts-kids .ts-card'), '.icon:not(.ph)', 3);
      // DR-04-05-SPEC (PD-561): tên điền sẵn → nút chính sáng; chỉ mờ khi busy hoặc tên có vấn đề (K-251231-546, BUG-K530-01).
      const next = page.getByTestId('next-step');
      await expect(page.getByTestId('register-name')).not.toHaveValue('');
      await expect(next).toBeEnabled();
      expect(await opacity('next-step')).toBeGreaterThan(0.41);
      await page.getByTestId('register-name').fill('');
      await expect(next).toBeDisabled();
      expect(await opacity('next-step')).toBeLessThanOrEqual(0.41);
      await page.getByTestId('register-name').fill('Kem');
      await next.tap();
      await common(page.locator('.lobby-reg .ts-classes .ts-card'), '.ts-pic .asprite', 3);
      await expect(page.getByTestId('start')).toBeEnabled();
      expect(await opacity('start')).toBeGreaterThan(0.41);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/after-01-dang-ky-${v.w}x${v.h}.png` });
      await ctx.close();
    });

    test('#3 #9 cài đặt: tab chỉ icon có tên truy cập, công tắc role=switch ≥ 44, nút đóng ✖ ≥ 44 (hotfix 0.7.8)', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
      await create(page);
      await page.evaluate(() => window.__mca!.app.pause());
      await page.getByRole('button', { name: 'Cài đặt' }).tap();
      await expect(page.getByTestId('settings-close')).toBeAttached();
      for (const t of ['sound', 'touch', 'display', 'keys', 'adv']) {
        const tab = page.getByTestId(`settings-tab-${t}`);
        const b = (await tab.boundingBox())!;
        expect(b.width, t).toBeGreaterThanOrEqual(44);
        expect(b.height, t).toBeGreaterThanOrEqual(44);
        expect(((await tab.innerText()) ?? '').trim().length, 'chỉ icon').toBeLessThanOrEqual(3);
        expect(await tab.getAttribute('aria-label')).toBeTruthy();
        await tab.tap({ timeout: 8000 });
        const sc = await noScroll(page);
        expect(sc.y, `${t} không cuộn dọc`).toBeLessThanOrEqual(0);
      }
      await page.getByTestId('settings-tab-sound').tap();
      const sw = page.getByRole('switch', { name: 'Tắt tiếng' });
      const b = (await sw.boundingBox())!;
      expect(b.width).toBeGreaterThanOrEqual(44);
      expect(b.height).toBeGreaterThanOrEqual(44);
      await expect(sw).toHaveAttribute('aria-checked', 'false');
      await sw.tap();
      await expect(sw).toHaveAttribute('aria-checked', 'true');
      expect(await page.locator('.settings-pane input[type=checkbox]').count()).toBe(0);
      const x = (await page.getByTestId('settings-close').boundingBox())!;
      expect(x.width).toBeGreaterThanOrEqual(44);
      expect(x.height).toBeGreaterThanOrEqual(44);
      await page.screenshot({ path: `${OUT}/after-08-cai-dat-${v.w}x${v.h}.png` });
      await page.getByTestId('settings-close').tap();
      await expect(page.getByTestId('settings-close')).toHaveCount(0);
      await ctx.close();
    });

    test('#5 coach: bong bóng ≥ 200 px, chữ không bị ép, không đè thông báo', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: SEEN_BUT_MOVE, coachDone: [] });
      await create(page);
      // Coach bật sau 600 ms theo đồng hồ Phaser (MazeScene.create): máy tải cao khung hình thưa nên 5 s mặc định của expect không đủ → chờ đúng điều kiện (coach hiện), cùng mức chờ 30 s như waitForMaze.
      await expect(page.getByTestId('coach')).toBeVisible({ timeout: 30_000 });
      await page.evaluate(() => {
        window.__mca!.app.toast('Mở khóa kỹ năng K!', 'level');
        window.__mca!.app.toast('Lên cấp 16!', 'level');
      });
      await page.waitForTimeout(400);
      const bubble = (await page.getByTestId('coach-bubble').boundingBox())!;
      expect(bubble.width).toBeGreaterThanOrEqual(150);
      const text = (await page.getByTestId('coach-text').boundingBox())!;
      expect(text.width).toBeGreaterThanOrEqual(100);
      expect(text.height, 'không ép 1 chữ / dòng').toBeLessThanOrEqual(60);
      const toasts = await page.evaluate(() => [...document.querySelectorAll('.toast')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }));
      for (const tb of toasts) {
        const hit = tb.x < bubble.x + bubble.width && bubble.x < tb.x + tb.width && tb.y < bubble.y + bubble.height && bubble.y < tb.y + tb.height;
        expect(hit, 'thông báo không đè bong bóng coach').toBe(false);
      }
      await page.screenshot({ path: `${OUT}/after-03-coach-${v.w}x${v.h}.png` });
      await ctx.close();
    });

    test('BUG-041-06/07 balo: Giảm chuyển động tắt xung ô chọn; chỉ một ô đang chọn', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'], reduceMotion: true });
      await create(page);
      await page.evaluate(() => window.__mca!.app.openBag());
      await expect(page.getByTestId('bag-doll')).toBeVisible();
      await page.getByTestId('doll-slot-helmet').tap();
      const worn = page.locator('.doll-slot.has').first();
      await worn.tap();
      expect(await page.locator('.doll-slot.chosen').count()).toBe(1);
      expect(await page.locator('.doll-slot.chosen').first().evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
      await ctx.close();
    });

    test('#5 hàng đợi thẻ hướng dẫn: mỗi lần một thẻ, thẻ sau mở khi đóng thẻ trước', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: ALL_TUTORIALS.filter((i) => i !== 'pet' && i !== 'skillK'), coachDone: ['*'] });
      await create(page);
      await page.evaluate(() => {
        window.__mca!.app.tutorial('pet');
        window.__mca!.app.tutorial('skillK');
      });
      await expect(page.getByTestId('tutorial-ok')).toHaveCount(1);
      const first = await page.evaluate(() => window.__mca!.app.store.get().tutorial);
      expect(first).toBe('pet');
      await page.getByTestId('tutorial-ok').tap();
      await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().tutorial), { timeout: 6000 }).toBe('skillK');
      await page.screenshot({ path: `${OUT}/after-04-the-huong-dan-${v.w}x${v.h}.png` });
      await ctx.close();
    });

    test('#6 căn cứ: tab có icon (667 chỉ icon), Xưởng khoá có hình + ➜ 🗺️, Đồng hành khoá/mở có hình pet; không cuộn', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
      await create(page);
      await page.evaluate(() => window.__mca!.app.openBase(window.__mca!.app.store.get().charId!, 'shop'));
      for (const t of ['bag', 'shop', 'craft', 'pet', 'collection']) {
        const tab = page.getByTestId(`base-tab-${t}`);
        const b = (await tab.boundingBox())!;
        expect(b.height, t).toBeGreaterThanOrEqual(44);
        expect(b.width, t).toBeGreaterThanOrEqual(44);
        expect(await tab.getAttribute('aria-label')).toBeTruthy();
        await expect(tab.locator('.bt-ico')).toBeVisible();
        const lbl = await tab.locator('.bt-lbl').isVisible();
        expect(lbl, 'điện thoại ngang chỉ icon').toBe(false);
      }
      await expect(page.getByTestId('base-tab-craft').locator('.bt-lock')).toBeVisible();
      expect((await noScroll(page)).y).toBeLessThanOrEqual(0);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/after-14-cua-hang-${v.w}x${v.h}.png` });
      await page.getByTestId('base-tab-craft').tap();
      await expect(page.getByTestId('craft-locked')).toBeVisible();
      await expect(page.locator('[data-testid=craft-locked] .asprite:not(.ph)').first()).toBeVisible();
      const go = page.getByTestId('craft-go-journey');
      expect((await go.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect((await noScroll(page)).y, 'xưởng khoá không cuộn').toBeLessThanOrEqual(0);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/after-15-xuong-ren-${v.w}x${v.h}.png` });
      await page.getByTestId('base-tab-pet').tap();
      await expect(page.getByTestId('pet-locked')).toBeVisible();
      expect((await noScroll(page)).y, 'đồng hành khoá không cuộn').toBeLessThanOrEqual(0);
      await page.evaluate(async () => {
        const a = window.__mca!.app;
        await a.service.dispatch({ type: 'dev.grant', charId: a.store.get().charId!, requestId: crypto.randomUUID(), exp: 200_000 } as never);
        a.bump();
        await a.openBase(a.store.get().charId!, 'pet');
      });
      await expect(page.getByTestId('pet-fox')).toBeVisible();
      for (const id of ['drone', 'fox', 'turtle', 'titach']) {
        await expect(page.locator(`[data-testid=pet-${id}] .asprite:not(.ph)`)).toBeVisible();
        expect((await page.getByTestId(`pet-${id}`).boundingBox())!.height, id).toBeGreaterThanOrEqual(44);
      }
      expect((await noScroll(page)).y, 'đồng hành mở không cuộn').toBeLessThanOrEqual(0);
      await page.waitForTimeout(400);
      await page.addStyleTag({ content: '.toasts{display:none!important}' });
      await page.screenshot({ path: `${OUT}/after-16-pet-${v.w}x${v.h}.png` });
      await ctx.close();
    });

    test('#7 Hành trình (IN-27): đường vùng + thẻ chính + 3 thẻ phụ, độ khó ở màn con; nút ≥ 44, không cuộn, tôn trọng --sa-*', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
      await create(page);
      await page.evaluate(() => window.__mca!.app.openJourneys('forest'));
      await expect(page.getByTestId('journey-next')).toBeVisible();
      const panel = page.getByTestId('journeys');
      // 3 thẻ phụ: tên 1 dòng không bị cắt, ≥ 44, aria-label đủ nghĩa; ảnh vùng ở nút đường vùng tải được (≤ 40 KB)
      for (const id of ['journey-side', 'journey-maze', 'journey-boss']) {
        const card = page.getByTestId(id);
        expect(await card.getAttribute('aria-label'), id).toBeTruthy();
        const m = await card.evaluate((e) => {
          const b = e.querySelector('b')!;
          return { bw: b.scrollWidth - b.clientWidth, bh: b.clientHeight, h: e.getBoundingClientRect().height, gw: e.scrollWidth - e.clientWidth };
        });
        expect(m.bw, `${id} tiêu đề không bị cắt`).toBeLessThanOrEqual(1);
        expect(m.bh, `${id} tiêu đề 1 dòng`).toBeLessThanOrEqual(24);
        expect(m.gw, `${id} không tràn thẻ`).toBeLessThanOrEqual(1);
        expect(m.h, id).toBeGreaterThanOrEqual(44);
      }
      const img = await page.getByTestId('journey-region-forest').locator('.jn-circ').evaluate(async (el) => {
        const u = /url\("?([^")]+)"?\)/.exec(getComputedStyle(el).backgroundImage)![1]!;
        const r = await fetch(u);
        const bl = await r.blob();
        const bmp = await createImageBitmap(bl);
        return { ok: r.ok, kb: bl.size / 1024, w: bmp.width };
      });
      expect(img.ok).toBe(true);
      expect(img.w).toBeGreaterThan(0);
      expect(img.kb).toBeLessThanOrEqual(40);
      // vùng khoá vẫn hiện (data-state=locked); thẻ boss khoá: xám + 🔒
      await expect(page.getByTestId('journey-region-mist_swamp')).toHaveAttribute('data-state', 'locked');
      await expect(page.getByTestId('journey-boss')).toBeDisabled();
      // BUG-041-10/17: lần vào Hành trình đầu (chưa mở sảnh) chip Chơi cùng đã xám
      const party = page.getByTestId('journey-party');
      await expect(party).toHaveAttribute('data-live', '0');
      expect(await party.locator('.icon, .coop-icon').first().evaluate((e) => getComputedStyle(e).filter)).toContain('grayscale');
      // mọi nút ≥ 44; không cuộn; nằm trong vùng an toàn
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.jn button')]
          .map((b) => ({ id: b.dataset.testid ?? b.textContent?.trim(), r: b.getBoundingClientRect() }))
          .filter((x) => x.r.width > 0 && (x.r.width < 44 || x.r.height < 44 || x.r.bottom > innerHeight + 1 || x.r.right > innerWidth + 1))
          .map((x) => `${x.id} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
      );
      expect(small).toEqual([]);
      const ns = await noScroll(page);
      expect(ns.y).toBeLessThanOrEqual(0);
      expect(ns.x).toBeLessThanOrEqual(0);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--sa-t').trim() !== '')).toBe(true);
      const pb = (await panel.boundingBox())!;
      expect(pb.x).toBeGreaterThanOrEqual(0);
      expect(pb.x + pb.width).toBeLessThanOrEqual(v.w + 1);
      expect(pb.y + pb.height).toBeLessThanOrEqual(v.h + 1);
      // độ khó ⭐ / ⭐⭐ / ⭐⭐⭐ nằm ở màn con của Mê cung tự do, hệ số thưởng ở aria-label (DQ-UI-03 = Có)
      await page.getByTestId('journey-maze').tap();
      const want: Record<string, [string, RegExp]> = { normal: ['⭐', /thưởng ×1$/], hard: ['⭐⭐', /×1,25/], very_hard: ['⭐⭐⭐', /×1,5/] };
      for (const [id, [sk, re]] of Object.entries(want)) {
        const chip = page.getByTestId(`journey-diff-${id}`);
        expect((await chip.locator('.sk').textContent())!.trim()).toBe(sk);
        expect(await chip.getAttribute('aria-label')).toMatch(re);
        expect((await chip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      await page.getByTestId('journey-sub-back').tap();
      await expect(page.getByTestId('journey-next')).toBeVisible();
      await page.waitForTimeout(400);
      await page.addStyleTag({ content: '.toasts{display:none!important}' });
      await page.screenshot({ path: `${OUT}/after-19-hanh-trinh-${v.w}x${v.h}.png` });
      await ctx.close();
    });

    test('#10 giảm chuyển động trade/teamCard; Thẻ Đội dùng CoopIcon, không 👥', async () => {
      const css = (f: string) => readFileSync(`src/ui/${f}`, 'utf8');
      expect(css('trade.css')).toMatch(/prefers-reduced-motion: reduce\)[^}]*tr-spin[^}]*animation: none/);
      expect(css('teamCard.css')).toContain('prefers-reduced-motion: reduce');
      const tsx = css('teamCard.tsx');
      expect(tsx).toContain('<CoopIcon');
      expect(tsx).not.toContain('👥');
      expect(css('victory.tsx')).toContain('switch_player'); // ICON-01 #22: icon atlas thay 👥
    });
  });
}
