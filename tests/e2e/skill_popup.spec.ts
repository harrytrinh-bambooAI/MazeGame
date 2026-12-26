import { expect, devices, test, type Browser, type CDPSession, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

// K-251226-42 · Pop-up mô tả chiêu (DES-SKILL-01 mục 3, SKL-UI-01/02): hover ô chiêu HUD (máy tính), giữ ~0,5 s nút cảm ứng
// (thả ra KHÔNG ra chiêu, game không dừng), 🔊 đọc tên + mô tả, chiêu khoá hiện 🔒 + cấp; icon đòn J `atk_<vũ khí>` ở nút cảm ứng.
// Ở 667×375 và 932×430: không cuộn dọc, không che joystick / nút.
const BASE = () => test.info().project.use.baseURL;
const { defaultBrowserType: _d, ...PHONE } = devices['iPhone 13']!;
void _d;
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
test.setTimeout(120_000);

type R = { x: number; y: number; w: number; h: number };
type HudLike = { touchUi: { buttonRects(): { id: string; r: R }[]; geometry(): { rest: R } } };

const INIT = ([seen]: readonly [string[]]) => {
  localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: seen, coachDone: ['*'] }));
  localStorage.setItem('mca.partyGuide.seen', '1');
  // Giọng máy giả (tiếng Việt) để đếm lệnh đọc.
  const voices = [{ lang: 'vi-VN', name: 'vi' }];
  const w = window as unknown as Record<string, unknown>;
  const log = { calls: [] as { text: string }[] };
  w['__spk'] = log;
  w['SpeechSynthesisUtterance'] = class {
    text: string;
    lang = '';
    rate = 1;
    voice: unknown = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(t: string) {
      this.text = t;
    }
  };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { speak: (u: { text: string }) => void log.calls.push({ text: u.text }), cancel: () => {}, getVoices: () => voices, addEventListener: () => {} },
  });
};

async function open(browser: Browser, v: { w: number; h: number }, touch: boolean) {
  const ctx = await browser.newContext(
    touch
      ? { ...PHONE, baseURL: BASE(), viewport: { width: v.w, height: v.h }, screen: { width: v.w, height: v.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }
      : { baseURL: BASE(), viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1 },
  );
  await ctx.route('**/audio/voice/manifest.json', (r) => r.abort()); // đường giọng máy, không tệp mp3
  await ctx.addInitScript(INIT, [ALL_TUTORIALS] as const);
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  if (touch) await page.getByTestId('register-name').tap();
  await page.keyboard.type('Kem');
  if (touch) await page.getByTestId('start').tap();
  else await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.waitForTimeout(600);
  // Lên cấp 3 (cheat) → có chiêu K nhập môn; L vẫn khoá (cấp 40).
  await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('level 3'); })()`);
  await page.waitForFunction(() => !!window.__mca!.maze()!.world.hero.skills.K, null, { timeout: 15_000 });
  await page.evaluate(() => {
    const h = window.__mca!.maze()!.world.hero;
    h.mana = h.maxMana;
  });
  await page.waitForTimeout(300);
  return { ctx, page, errors };
}

class Finger {
  constructor(private cdp: CDPSession) {}
  private send(type: 'touchStart' | 'touchEnd', x: number, y: number) {
    return this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x, y }] });
  }
  down(x: number, y: number) {
    return this.send('touchStart', x, y);
  }
  up() {
    return this.send('touchEnd', 0, 0);
  }
}

const rectOf = async (page: Page, tid: string): Promise<R> => {
  const b = (await page.getByTestId(tid).boundingBox())!;
  expect(b, tid).toBeTruthy();
  return { x: b.x, y: b.y, w: b.width, h: b.height };
};
const ctr = (r: R) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const overlap = (a: R, b: R) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const casts = (page: Page) => page.evaluate(() => ({ cd: window.__mca!.maze()!.world.hero.cooldownUntil['K'] ?? 0, now: window.__mca!.maze()!.world.time }));
const spoken = (page: Page) => page.evaluate(() => (window as unknown as { __spk: { calls: { text: string }[] } }).__spk.calls.map((c) => c.text));
const noScroll = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight && document.body.scrollHeight <= window.innerHeight)).toBe(true);

for (const v of SIZES) {
  test.describe(`${v.w}×${v.h}`, () => {
    test('máy tính: hover ô J/K/L hiện pop-up đúng chiêu, rời chuột ẩn, 🔊 đọc, không cuộn', async ({ browser }) => {
      const { ctx, page, errors } = await open(browser, v, false);
      const hover = async (slot: 'skillJ' | 'skillK' | 'skillL') => {
        const r = await page.evaluate((s) => {
          const h = window.__mca!.hud() as unknown as Record<string, { x: number; y: number }> & { toCss(x: number, y: number, w: number, h: number): R };
          return h.toCss(h[s]!.x - 32, h[s]!.y - 32, 64, 64);
        }, slot);
        await page.mouse.move(0, 0);
        await page.mouse.move(r.x + r.w / 2, r.y + r.h / 2);
      };
      const pop = page.getByTestId('skill-popup');

      await hover('skillK');
      await expect(pop).toBeVisible();
      await expect(pop).toHaveAttribute('data-skill', 'star_shield_intro');
      await expect(pop).toHaveAttribute('data-locked', '0');
      await expect(page.getByTestId('skill-popup-name')).toHaveText('Khiên Sao');
      await expect(page.getByTestId('skill-popup-desc')).toHaveText('Bật khiên chặn mọi đòn phía trước.');
      await expect(page.getByTestId('skill-popup-mana')).toHaveText('💧 15');
      await expect(page.getByTestId('skill-popup-cd')).toHaveText('⏱ 6 giây');
      const box = await rectOf(page, 'skill-popup');
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.w).toBeLessThanOrEqual(v.w);
      expect(box.y + box.h).toBeLessThanOrEqual(v.h);
      await noScroll(page);
      await page.screenshot({ path: `/tmp/brian-k42/popup-hover-k-${v.w}x${v.h}.png` });

      // 🔊 đọc tên + mô tả bằng giọng máy.
      await page.getByTestId('skill-popup-say').click();
      await expect.poll(() => spoken(page)).toEqual(['Khiên Sao. Bật khiên chặn mọi đòn phía trước.']);

      // Rời chuột → ẩn ngay.
      await page.mouse.move(5, 5);
      await expect(pop).toBeHidden();

      // Chiêu khoá (L): 🔒 + cấp mở, mô tả vẫn hiện.
      await hover('skillL');
      await expect(pop).toBeVisible();
      await expect(pop).toHaveAttribute('data-locked', '1');
      await expect(page.getByTestId('skill-popup-lock')).toHaveText('🔒 Cấp 40');
      await expect(page.getByTestId('skill-popup-desc')).not.toBeEmpty();
      await page.screenshot({ path: `/tmp/brian-k42/popup-hover-l-khoa-${v.w}x${v.h}.png` });
      await page.mouse.move(5, 5);

      // Đòn J theo vũ khí: icon atk_<vũ khí> + tên vũ khí, không chip mana.
      await hover('skillJ');
      await expect(pop).toBeVisible();
      await expect(pop).toHaveAttribute('data-skill', /^atk_/);
      await expect(page.getByTestId('skill-popup-mana')).toHaveCount(0);
      await noScroll(page);
      expect(errors).toEqual([]);
      await ctx.close();
    });

    test('cảm ứng: icon J/K có hình; chạm nhanh K vẫn ra chiêu, không hiện pop-up', async ({ browser }) => {
      const { ctx, page, errors } = await open(browser, v, true);
      await expect(page.getByTestId('touch-j')).toHaveClass(/has-icon/); // icon đòn J theo vũ khí
      await expect(page.getByTestId('touch-k')).toHaveClass(/has-icon/);
      const k = ctr(await rectOf(page, 'touch-k'));
      const before = await casts(page);
      expect(before.cd).toBeLessThanOrEqual(before.now);
      await page.touchscreen.tap(k.x, k.y);
      await expect.poll(async () => (await casts(page)).cd > (await casts(page)).now).toBe(true);
      await expect(page.getByTestId('skill-popup')).toBeHidden();
      expect(errors).toEqual([]);
      await ctx.close();
    });

    test('cảm ứng: giữ nút K → pop-up đúng chiêu, thả KHÔNG ra chiêu, game không dừng, 🔊 đọc, không che nút/joystick, không cuộn', async ({ browser }) => {
      const { ctx, page, errors } = await open(browser, v, true);
      const f = new Finger(await ctx.newCDPSession(page));
      const pop = page.getByTestId('skill-popup');
      const k = ctr(await rectOf(page, 'touch-k'));
      const t0 = (await casts(page)).now;
      await f.down(k.x, k.y);
      await expect(pop).toBeVisible({ timeout: 10_000 });
      await expect(pop).toHaveAttribute('data-skill', 'star_shield_intro');
      await expect(page.getByTestId('skill-popup-name')).toHaveText('Khiên Sao');
      await expect.poll(async () => (await casts(page)).now, { message: 'game không dừng khi giữ' }).toBeGreaterThan(t0);
      const box = await rectOf(page, 'skill-popup');
      const { btns, rest } = await page.evaluate(() => {
        const h = window.__mca!.hud() as unknown as HudLike;
        return { btns: h.touchUi.buttonRects(), rest: h.touchUi.geometry().rest };
      });
      for (const b of btns) expect(overlap(box, b.r), `pop-up đè ${b.id}`).toBe(0);
      expect(overlap(box, rest), 'pop-up đè cần ảo').toBe(0);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.w).toBeLessThanOrEqual(v.w);
      expect(box.y + box.h).toBeLessThanOrEqual(v.h);
      await noScroll(page);
      await page.screenshot({ path: `/tmp/brian-k42/popup-giu-k-${v.w}x${v.h}.png` });
      // 🔊 (bấm lúc thẻ đang hiện; thẻ còn ~1,5 s sau khi thả).
      await page.getByTestId('skill-popup-say').dispatchEvent('click');
      await expect.poll(() => spoken(page)).toEqual(['Khiên Sao. Bật khiên chặn mọi đòn phía trước.']);
      await f.up();
      await page.waitForTimeout(300);
      const after = await casts(page);
      expect(after.cd, 'thả sau khi hiện pop-up KHÔNG ra chiêu').toBeLessThanOrEqual(after.now);
      // Chạm chỗ khác thì ẩn.
      await page.touchscreen.tap(v.w / 2, 20);
      await expect(pop).toBeHidden({ timeout: 5000 });
      expect(errors).toEqual([]);
      await ctx.close();
    });

    test('cảm ứng: giữ nút L còn khoá → pop-up khoá 🔒 Cấp 40, thả không ra chiêu', async ({ browser }) => {
      const { ctx, page, errors } = await open(browser, v, true);
      const f = new Finger(await ctx.newCDPSession(page));
      const pop = page.getByTestId('skill-popup');
      const l = ctr(await rectOf(page, 'touch-l'));
      await f.down(l.x, l.y);
      await expect(pop).toBeVisible({ timeout: 10_000 });
      await expect(pop).toHaveAttribute('data-locked', '1');
      await expect(page.getByTestId('skill-popup-lock')).toHaveText('🔒 Cấp 40');
      await expect(page.getByTestId('skill-popup-desc')).not.toBeEmpty();
      await noScroll(page);
      await page.screenshot({ path: `/tmp/brian-k42/popup-giu-l-khoa-${v.w}x${v.h}.png` });
      await f.up();
      expect(errors).toEqual([]);
      await ctx.close();
    });
  });
}
