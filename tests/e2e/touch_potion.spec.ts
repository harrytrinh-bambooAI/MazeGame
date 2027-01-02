import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type CDPSession, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate, lowHp } from './helpers';

// HOTFIX-0421: vừa đi (cần ảo) vừa bấm đánh trên điện thoại cảm ứng KHÔNG được tự dùng bình hồi máu.
mkdirSync('test-results-touch', { recursive: true });
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;
const BASE = () => test.info().project.use.baseURL;

class Fingers {
  private pts = new Map<number, { x: number; y: number }>();
  constructor(private cdp: CDPSession) {}
  private send(type: 'touchStart' | 'touchMove' | 'touchEnd') {
    return this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...this.pts].map(([id, p]) => ({ id, x: p.x, y: p.y })) });
  }
  async down(id: number, x: number, y: number) { this.pts.set(id, { x, y }); await this.send('touchStart'); }
  async move(id: number, x: number, y: number) { this.pts.set(id, { x, y }); await this.send('touchMove'); }
  async up(id: number) { this.pts.delete(id); await this.send('touchEnd'); }
}

async function center(page: Page, testid: string) {
  const b = (await page.getByTestId(testid).boundingBox())!;
  expect(b, testid).toBeTruthy();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height };
}

async function start(browser: Browser, viewport: { width: number; height: number }) {
  const ctx = await browser.newContext({ ...IPAD, baseURL: BASE(), viewport, screen: viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Kem');
  await expect(page.getByTestId('register-msg')).toContainText('Tên dùng được');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  await page.waitForTimeout(600);
  return { ctx, page };
}

for (const vp of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test(`HOTFIX-0421 · ${vp.width}x${vp.height}: giữ cần ảo + chạm ⚔ liên tục → không dùng bình máu`, async ({ browser }) => {
    const { ctx, page } = await start(browser, vp);
    // Làm bé thiếu máu (để bình CÓ THỂ uống) và đếm mọi lần dùng bình + mọi nút nhận chạm.
    await page.evaluate(() => {
      const w = window as unknown as { __potion: number; __down: string[] };
      w.__potion = 0;
      w.__down = [];
      const app = window.__mca!.app as unknown as { cmd: (t: string, p: unknown) => Promise<unknown> };
      const orig = app.cmd.bind(app);
      app.cmd = (t, p) => {
        if (t === 'inventory.useConsumable') w.__potion++;
        return orig(t, p);
      };
      document.addEventListener('pointerdown', (e) => w.__down.push((e.target as HTMLElement).dataset['testid'] ?? (e.target as HTMLElement).className), true);
    });
    await lowHp(page, 0.4); // để bình CÓ THỂ uống
    const cdp = await ctx.newCDPSession(page);
    const f = new Fingers(cdp);
    const jx = 110;
    const jy = vp.height - 90;
    await f.down(1, jx, jy);
    await f.move(1, jx + 50, jy - 10);
    const j = await center(page, 'touch-j');
    for (let i = 0; i < 25; i++) {
      // ngón đánh hơi trượt như ngón cái thật (±r/2) rồi nhấc
      const dx = ((i % 5) - 2) * (j.w / 6);
      const dy = ((i % 3) - 1) * (j.h / 6);
      await f.down(2, j.x + dx, j.y + dy);
      await f.move(2, j.x + dx * 2, j.y + dy * 2);
      await page.waitForTimeout(40);
      await f.up(2);
      await page.waitForTimeout(30);
      await f.move(1, jx + 50, jy - 10 + (i % 2) * 20);
    }
    await f.up(1);
    await page.waitForTimeout(200);
    const r = await page.evaluate(() => {
      const w = window as unknown as { __potion: number; __down: string[] };
      return { potion: w.__potion, down: [...new Set(w.__down)] };
    });
    await page.screenshot({ path: `test-results-touch/hotfix0421-${vp.width}.png` });
    expect(r.down, 'nút nhận chạm').not.toContain('touch-potion');
    expect(r.down, 'nút nhận chạm').not.toContain('touch-lantern');
    expect(r.potion, 'số lần dùng bình').toBe(0);
    await ctx.close();
  });
}

// Gốc đã khoanh được: nút 🧪 chạy ngay lúc CHẠM XUỐNG (ngón lướt qua / đặt nhầm cũng uống) và gọi lại trước khi trừ bình xong (chạm dồn = 2 bình).
async function potionRig(browser: Browser, vp: { width: number; height: number }) {
  const { ctx, page } = await start(browser, vp);
  await page.evaluate(() => {
    const w = window as unknown as { __potion: number };
    w.__potion = 0;
    const app = window.__mca!.app as unknown as { cmd: (t: string, p: unknown) => Promise<unknown> };
    const orig = app.cmd.bind(app);
    app.cmd = (t, p) => {
      if (t === 'inventory.useConsumable') w.__potion++;
      return orig(t, p);
    };
  });
  await lowHp(page, 0.2);
  const f = new Fingers(await ctx.newCDPSession(page));
  const count = () => page.evaluate(() => (window as unknown as { __potion: number }).__potion);
  return { ctx, page, f, count };
}

for (const vp of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test(`HOTFIX-0421 · ${vp.width}x${vp.height}: đặt ngón lên 🧪 rồi trượt ra ngoài nhấc lên → không uống`, async ({ browser }) => {
    const { ctx, page, f, count } = await potionRig(browser, vp);
    const p = await center(page, 'touch-potion');
    await f.down(1, p.x, p.y);
    await f.move(1, p.x + 90, p.y + 70); // lướt ra xa (về phía cụm đánh)
    await page.waitForTimeout(80);
    await f.up(1);
    await page.waitForTimeout(250);
    expect(await count(), 'trượt ra ngoài không được uống').toBe(0);
    // chạm đúng một lần vẫn uống 1 bình
    await f.down(1, p.x, p.y);
    await page.waitForTimeout(60);
    await f.up(1);
    await page.waitForTimeout(300);
    expect(await count(), 'chạm đúng = 1 bình').toBe(1);
    await ctx.close();
  });

  test(`HOTFIX-0421 · ${vp.width}x${vp.height}: chạm 🧪 dồn 3 lần trong 0,3 s → chỉ 1 bình`, async ({ browser }) => {
    const { ctx, page, count } = await potionRig(browser, vp);
    // Ba lần chạm liền nhau trong cùng một khung (máy tải nặng làm ngón CDP trễ → dùng sự kiện tổng hợp để đo đúng cửa 0,6 s).
    await page.evaluate(() => {
      const el = document.querySelector('[data-testid=touch-potion]') as HTMLElement;
      const r = el.getBoundingClientRect();
      const o = { pointerId: 7, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      for (let i = 0; i < 3; i++) {
        el.dispatchEvent(new PointerEvent('pointerdown', o));
        el.dispatchEvent(new PointerEvent('pointerup', o));
      }
    });
    await page.waitForTimeout(400);
    expect(await count()).toBe(1);
    await ctx.close();
  });

  test(`HOTFIX-0421 · ${vp.width}x${vp.height}: chạm ô 2 dồn 3 lần trong 0,3 s → chỉ 1 bình`, async ({ browser }) => {
    const { ctx, page, count } = await potionRig(browser, vp);
    // K-260101-363: ô 2 mặc định là bình năng lượng → cấp bình, cho bé thiếu năng lượng.
    await page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId!, requestId: crypto.randomUUID(), stacks: { 'use:mana_potion': 2 } });
      window.__mca!.maze()!.world.hero.mana = 0;
    });
    await expect(page.getByTestId('touch-lantern')).toHaveAttribute('data-item', 'mana_potion');
    // Ba lần chạm liền nhau trong cùng một khung (máy tải nặng làm ngón CDP trễ → dùng sự kiện tổng hợp để đo đúng cửa 0,6 s).
    await page.evaluate(() => {
      const el = document.querySelector('[data-testid=touch-lantern]') as HTMLElement;
      const r = el.getBoundingClientRect();
      const o = { pointerId: 7, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      for (let i = 0; i < 3; i++) {
        el.dispatchEvent(new PointerEvent('pointerdown', o));
        el.dispatchEvent(new PointerEvent('pointerup', o));
      }
    });
    await page.waitForTimeout(400);
    expect(await count()).toBe(1);
    await ctx.close();
  });
}
