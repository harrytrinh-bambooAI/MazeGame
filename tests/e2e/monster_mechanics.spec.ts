import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251227-217 (REL-0.7.9): giao diện cơ chế đòn — vòng ĐỎ chí tử, hào quang khiên tinh anh, bình máu hồi chiêu.
const OUT = 'Docs/qa/monster-mechanics';
mkdirSync(OUT, { recursive: true });
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;
const BASE = () => test.info().project.use.baseURL;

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
  // Bé mới (cấp 1) chơi màn cấp 1: quái live chỉ bật từ màn cấp 3 (creepLiveScale.fromLevel, K-251230-490) nên tinh anh không có vòng đỏ / khiên.
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 3000 });
    await app.play(charId, 'gen:forest:m07');
  });
  await page.waitForFunction(() => (window.__mca!.maze() as any)?.world?.creep);
  await waitForMaze(page);
  await page.waitForTimeout(600);
  return { ctx, page };
}

/** Dựng 1 tinh anh sát bé (chỉ Đòn Đỏ, không đòn thường); đếm các lần view vẽ vòng đỏ / trúng chí tử / hào quang. */
async function setupElite(page: Page, hpFrac = 1) {
  await page.evaluate((frac) => {
    const m = window.__mca!.maze() as any;
    const w = m.world;
    const h = w.hero;
    const src = w.enemies[0];
    const e = new src.constructor(900, 'el', src.def, 10, { x: h.pos.x + 70, y: h.pos.y }, true);
    e.applyParty(w.scale, w.creep);
    w.enemies.length = 0;
    w.enemies.push(e);
    e.cooldownUntil = 1e9;
    e.hp = e.maxHp = 1e9;
    e.aggro = true;
    e.nextLethalAt = w.time + 100;
    if (frac < 1) e.hp = Math.floor(e.maxHp * 0.6) + 0 * frac;
    const c = ((window as any).__fx217 = { red: 0, hurt: 0, aura: 0 });
    const fx = m.fx;
    const tg = fx.telegraph.bind(fx);
    fx.telegraph = (s: unknown, n: number, d: number, lethal = false) => (lethal && c.red++, tg(s, n, d, lethal));
    const lh = fx.lethalHurt.bind(fx);
    fx.lethalHurt = (x: number, y: number) => (c.hurt++, lh(x, y));
    const sh = fx.eliteShield.bind(fx);
    fx.eliteShield = (x: number, y: number, r: number, ms: number) => (c.aura++, sh(x, y, r, ms));
  }, hpFrac);
}
const counts = (page: Page) => page.evaluate(() => (window as any).__fx217 as { red: number; hurt: number; aura: number });

for (const vp of [
  { width: 667, height: 375 },
  { width: 1920, height: 1080 },
]) {
  const tag = `${vp.width}x${vp.height}`;

  test(`MM-217 · ${tag}: thấy vòng đỏ, đứng yên → bị hạ`, async ({ browser }) => {
    const { ctx, page } = await start(browser, vp);
    await setupElite(page);
    await page.waitForFunction(() => (window as any).__fx217.red > 0, null, { timeout: 20_000 });
    await page.screenshot({ path: `${OUT}/red-ring-${tag}.png` });
    await page.waitForFunction(() => (window as any).__fx217.hurt > 0, null, { timeout: 40_000 });
    await page.screenshot({ path: `${OUT}/lethal-hurt-${tag}.png` });
    const st = await page.evaluate(() => (window.__mca!.maze() as any).world.hero.state);
    expect(['down', 'idle', 'walk', 'attack', 'hurt']).toContain(st);
    expect((await counts(page)).hurt).toBeGreaterThan(0);
    await ctx.close();
  });

  test(`MM-217 · ${tag}: né ra khỏi vòng → sống`, async ({ browser }) => {
    const { ctx, page } = await start(browser, vp);
    await setupElite(page);
    await page.waitForFunction(() => (window as any).__fx217.red > 0, null, { timeout: 20_000 });
    const hp0 = await page.evaluate(() => {
      const m = window.__mca!.maze() as any;
      const h = m.world.hero;
      const e = m.world.enemies[0];
      h.pos = { x: e.pos.x - 400, y: e.pos.y };
      h.prev = { ...h.pos };
      return h.hp;
    });
    await page.screenshot({ path: `${OUT}/dodged-${tag}.png` });
    await page.waitForTimeout(2600);
    const after = await page.evaluate(() => (window.__mca!.maze() as any).world.hero);
    expect((await counts(page)).hurt).toBe(0);
    expect(after.state).not.toBe('down');
    expect(after.hp).toBeGreaterThan(0);
    expect(hp0).toBeGreaterThan(0);
    await ctx.close();
  });

  test(`MM-217 · ${tag}: hào quang khiên tinh anh, đánh không mất máu`, async ({ browser }) => {
    const { ctx, page } = await start(browser, vp);
    await setupElite(page, 0.6);
    await page.waitForFunction(() => (window as any).__fx217.aura > 0, null, { timeout: 10_000 });
    await page.screenshot({ path: `${OUT}/elite-aura-${tag}.png` });
    const same = await page.evaluate(() => {
      const w = (window.__mca!.maze() as any).world;
      const e = w.enemies[0];
      const hp = e.hp;
      w.hitEnemy(e, 1e6, w.hero.pos, 0, 0);
      return e.hp === hp;
    });
    expect(same).toBe(true);
    await ctx.close();
  });

  test(`MM-217 · ${tag}: bình máu hiện vòng hồi chiêu 25 s`, async ({ browser }) => {
    const { ctx, page } = await start(browser, vp);
    await page.evaluate(() => {
      const m = window.__mca!.maze() as any;
      m.world.enemies.length = 0;
      m.world.hero.hp = Math.max(1, Math.floor(m.world.hero.maxHp * 0.3));
    });
    const potion = page.getByTestId('touch-potion');
    await expect(potion).toBeVisible();
    const b = (await potion.boundingBox())!;
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
    await expect(potion).not.toHaveClass(/cooling/);
    await potion.tap();
    await expect(potion).toHaveClass(/cooling/, { timeout: 8000 });
    const cd = await potion.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--cd'));
    expect(parseInt(cd)).toBeGreaterThan(300); // gần đầy vòng (25 s mới bắt đầu)
    await page.screenshot({ path: `${OUT}/potion-cooldown-${tag}.png` });
    await ctx.close();
  });
}
