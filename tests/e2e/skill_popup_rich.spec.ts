import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

// K-251227-198 · Pop-up chiêu đầy đủ: cấp, kiểu, sát thương (số thật theo Công), hiệu ứng + thời gian, mana, hồi chiêu, mẹo.
// Giữ nút K (cảm ứng 667×375, 932×430) và rê ô K (1920×1080). Ảnh: Docs/qa/skill-popup-rich/
const OUT = 'Docs/qa/skill-popup-rich';
const { defaultBrowserType: _d, ...PHONE } = devices['iPhone 13']!;
void _d;
test.setTimeout(120_000);
type R = { x: number; y: number; w: number; h: number };
const CASES = [
  { w: 667, h: 375, touch: true },
  { w: 932, h: 430, touch: true },
  { w: 1920, h: 1080, touch: false },
] as const;

async function open(browser: Browser, v: { w: number; h: number }, touch: boolean) {
  const base = test.info().project.use.baseURL;
  const ctx = await browser.newContext(
    touch ? { ...PHONE, baseURL: base, viewport: { width: v.w, height: v.h }, screen: { width: v.w, height: v.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 } : { baseURL: base, viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1 },
  );
  await ctx.addInitScript(([seen, tch]) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: seen, coachDone: ['*'], ...(tch ? {} : { touchControls: 'off' }) }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, [ALL_TUTORIALS, touch] as const);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  if (touch) await page.getByTestId('register-name').tap();
  await page.keyboard.type('Kem');
  if (touch) await page.getByTestId('start').tap();
  else await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.waitForTimeout(600);
  await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('level 3'); })()`);
  await page.waitForFunction(() => !!window.__mca!.maze()!.world.hero.skills.K, null, { timeout: 15_000 });
  return { ctx, page };
}

// Đặt chiêu "Nện" (slam có choáng) vào ô K để có số sát thương + hiệu ứng; trả số kỳ vọng tính độc lập từ params × Công.
const equipSlam = (page: Page) =>
  page.evaluate(() => {
    const m = window.__mca!.maze()!;
    const h = m.world.hero;
    const sk = [...window.__mca!.app.content.skills.values()].find((s) => s.behavior === 'slam' && Number(s.params['stunMs']) > 0 && Number(s.params['damageMul']) > 0)!;
    (h.skills as Record<string, unknown>)['K'] = sk;
    h.mana = h.maxMana;
    return { atk: h.atk, mul: Number(sk.params['damageMul']), stun: Number(sk.params['stunMs']), mana: sk.manaCost, cd: sk.cooldownMs, id: sk.id };
  });

for (const v of CASES) {
  test(`Pop-up chiêu đầy đủ · ${v.touch ? 'giữ' : 'rê'} @${v.w}x${v.h}`, async ({ browser }) => {
    const { ctx, page } = await open(browser, v, v.touch);
    const exp = await equipSlam(page);
    await page.waitForTimeout(300);
    const pop = page.getByTestId('skill-popup');
    if (v.touch) {
      const cdp = await ctx.newCDPSession(page);
      const b = (await page.getByTestId('touch-k').boundingBox())!;
      const x = b.x + b.width / 2;
      const y = b.y + b.height / 2;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, x, y }] });
      await page.waitForTimeout(900);
      await expect(pop).toBeVisible();
      await verify(page, exp, v);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      const r = await page.evaluate(() => {
        const h = window.__mca!.hud() as unknown as Record<string, { x: number; y: number }> & { toCss(x: number, y: number, w: number, h: number): R };
        return h.toCss(h['skillK']!.x - 32, h['skillK']!.y - 32, 64, 64);
      });
      await page.mouse.move(0, 0);
      await page.mouse.move(r.x + r.w / 2 - 6, r.y + r.h / 2 - 6, { steps: 4 });
      await page.mouse.move(r.x + r.w / 2, r.y + r.h / 2, { steps: 4 });
      await expect(pop).toBeVisible();
      await verify(page, exp, v);
    }
    await ctx.close();
  });
}

async function verify(page: Page, exp: { atk: number; mul: number; stun: number; mana: number; cd: number }, v: { w: number; h: number }) {
  await page.waitForTimeout(250);
  const got = await page.evaluate(() => ({
    lines: [...document.querySelectorAll('[data-testid="skill-popup-lines"] li')].map((e) => e.textContent ?? ''),
    tip: document.querySelector('[data-testid="skill-popup-tip"]')?.textContent ?? '',
    kind: document.querySelector('[data-testid="skill-popup-kind"]')?.textContent ?? '',
    lvl: document.querySelector('[data-testid="skill-popup-lvl"]')?.textContent ?? '',
    mana: document.querySelector('[data-testid="skill-popup-mana"]')?.textContent ?? '',
    cd: document.querySelector('[data-testid="skill-popup-cd"]')?.textContent ?? '',
    box: (() => { const b = document.querySelector('[data-testid="skill-popup"]')!.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom }; })(),
    scroll: [document.documentElement.scrollHeight, innerHeight],
  }));
  const dmg = Math.round(exp.atk * exp.mul);
  expect(got.lines[0], 'sát thương = Công × hệ số').toContain(`${Math.round(exp.mul * 100)}% Công = ${dmg}`);
  expect(got.lines.some((l) => l.startsWith('😵 Choáng')), 'có hiệu ứng + thời gian').toBe(true);
  expect(got.kind).not.toBe('');
  expect(got.lvl).toMatch(/^Cấp \d+$/);
  expect(got.mana).toBe(`💧 ${exp.mana}`);
  expect(got.cd).toContain('⏱');
  expect(got.tip).toMatch(/^💡 .+/);
  expect(got.box.x).toBeGreaterThanOrEqual(0);
  expect(got.box.y).toBeGreaterThanOrEqual(0);
  expect(got.box.r).toBeLessThanOrEqual(v.w);
  expect(got.box.b).toBeLessThanOrEqual(v.h);
  expect(got.scroll[0]).toBeLessThanOrEqual(got.scroll[1]);
  await page.screenshot({ path: `${OUT}/popup-${v.w}x${v.h}.png` });
}
