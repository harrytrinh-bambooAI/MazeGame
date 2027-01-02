import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate, lowHp } from './helpers';
import { closeAll, create, join, player, startRelay, stopRelay } from './lobby102';

// K-251227-236 (REL-0.7.11): bình máu hồi chiêu cố định 25 s, giờ thật (đồng hồ tường) không quá 30 s kể cả khi máy giật.
const OUT = 'Docs/qa/potion-cd';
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
  await page.waitForTimeout(600);
  return { ctx, page };
}

/** Quái ngưng, máu thấp; đếm số lần dùng bình. */
async function rig(page: Page) {
  await page.evaluate(() => {
    const m = window.__mca!.maze() as any;
    m.world.enemies.length = 0;
    const w = window as any;
    w.__potion = 0;
    const app = window.__mca!.app as any;
    const orig = app.cmd.bind(app);
    app.cmd = (t: string, p: unknown) => (t === 'inventory.useConsumable' && w.__potion++, orig(t, p));
  });
  await lowHp(page, 0.2);
  // Đủ bình: hết bình thì ô chỉ mờ, không có vòng hồi để soát.
  await page.evaluate(async () => { const app = window.__mca!.app as any; await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: crypto.randomUUID(), stacks: { 'use:hp_potion': 3, 'use:mana_potion': 3 } }); });
}
const used = (page: Page) => page.evaluate(() => (window as any).__potion as number);
const cdLeft = (page: Page) => page.evaluate(() => (window.__mca!.maze() as any).potionCdFrac() as number);

for (const vp of [
  { width: 667, height: 375 },
  { width: 1920, height: 1080 },
]) {
  const tag = `${vp.width}x${vp.height}`;
  for (const slow of [false, true]) {
    test(`K-236 · ${tag}${slow ? ' · máy giật' : ''}: uống → ~25 s giờ thật uống lại được (≤ 30 s)`, async ({ browser }) => {
      test.setTimeout(120_000);
      const { ctx, page } = await start(browser, vp);
      await rig(page);
      const potion = page.getByTestId('touch-potion');
      await expect(potion).toBeVisible();
      await potion.tap();
      await expect(potion).toHaveClass(/cooling/, { timeout: 8000 });
      const t0 = Date.now();
      // PD-1195: lượt chờ theo loại bình — ô 2 (năng lượng) không có vòng hồi, uống được khi máu đang chờ.
      const second = page.getByTestId('touch-lantern');
      await expect(second).not.toHaveClass(/cooling/);
      await page.evaluate(() => { const h = (window.__mca!.maze() as any).world.hero; h.mana = 0; });
      await second.tap();
      await expect.poll(() => used(page)).toBe(2);
      await expect(second).toHaveClass(/cooling/, { timeout: 8000 });
      const cd = await potion.evaluate((el) => parseInt((el as HTMLElement).style.getPropertyValue('--cd')));
      expect(cd).toBeGreaterThan(300);
      await page.screenshot({ path: `${OUT}/cooling-${tag}${slow ? '-slow' : ''}.png` });
      if (slow) {
        // Giật: mỗi khung hình chiếm ~150 ms (>100 ms trần delta của sim) → world.time trôi chậm hơn giờ thật.
        await page.evaluate(() => {
          const spin = () => {
            const e = performance.now() + 150;
            while (performance.now() < e);
            requestAnimationFrame(spin);
          };
          requestAnimationFrame(spin);
        });
      }
      // Giữa chừng (~12 s) vẫn đang hồi, uống lại bị chặn.
      await page.waitForTimeout(12_000);
      expect(await cdLeft(page)).toBeGreaterThan(0);
      await page.waitForFunction(() => (window.__mca!.maze() as any).potionCdFrac() === 0, null, { timeout: 40_000, polling: 250 });
      const realMs = Date.now() - t0;
      console.log(`K-236 ${tag}${slow ? ' slow' : ''}: hồi chiêu xong sau ${realMs} ms giờ thật`);
      expect(realMs).toBeGreaterThanOrEqual(23_000);
      expect(realMs).toBeLessThanOrEqual(30_000);
      if (slow) await page.reload().catch(() => undefined); // dừng vòng spin; kiểm uống lại ở ca không giật
      await ctx.close();
    });
  }

  test(`K-236 · ${tag}: hết hồi chiêu thì uống lại được (lần 2)`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { ctx, page } = await start(browser, vp);
    await rig(page);
    const potion = page.getByTestId('touch-potion');
    await potion.tap();
    await expect(potion).toHaveClass(/cooling/, { timeout: 8000 });
    await page.waitForFunction(() => (window.__mca!.maze() as any).potionCdFrac() === 0, null, { timeout: 40_000, polling: 250 });
    await page.evaluate(() => {
      const m = window.__mca!.maze() as any;
      m.world.hero.hp = Math.max(1, Math.floor(m.world.hero.maxHp * 0.2));
    });
    await expect(potion).not.toHaveClass(/cooling/);
    await potion.tap();
    await expect.poll(() => used(page)).toBe(2);
    await page.screenshot({ path: `${OUT}/second-drink-${tag}.png` });
    await ctx.close();
  });
}

// K-260101-367 (b931fba7): khách chơi chung cũng chờ 25 s như chủ phòng.
test.describe('khách chơi chung', () => {
  test.beforeAll(startRelay);
  test.afterEach(closeAll);
  test.afterAll(stopRelay);

  test('K-367 · khách: mỗi loại bình một lượt chờ, bấm dồn không trừ thêm, chủ phòng nhận mỗi loại một lần; hết hồi uống lại được', async ({ browser }) => {
    test.setTimeout(600_000);
    const A = await player(browser, 'Bơ');
    const B = await player(browser, 'Sữa');
    await join(B.page, await create(A.page));
    await A.page.getByTestId('lobby-start').tap();
    for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca?.party() && window.__mca.party()!.net === 'ok' && (window.__mca.maze() as any)?.world.level.id !== 'village', undefined, { timeout: 180_000 });
    await A.page.evaluate(() => window.__mca!.partyCalm());
    const page = B.page;
    await page.evaluate(async () => {
      const app = window.__mca!.app as any;
      await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: crypto.randomUUID(), stacks: { 'use:hp_potion': 3, 'use:mana_potion': 3 } });
    });
    const left = () => page.evaluate(() => { const app = window.__mca!.app as any; const s = app.service.view(app.store.get().charId).stacks; return [s.get('use:hp_potion')?.qty ?? 0, s.get('use:mana_potion')?.qty ?? 0] as number[]; });
    // Máu của khách do chủ phòng giữ: hạ ở máy chủ phòng rồi chờ máy khách thấy.
    const hurt = async () => {
      await A.page.evaluate(() => { const h = (window.__mca!.maze() as any).world.heroes[1]; h.hp = Math.max(1, Math.floor(h.maxHp * 0.2)); h.mana = 0; });
      await page.waitForFunction(() => { const h = (window.__mca!.maze() as any).world.hero; return h.hp < h.maxHp; }, null, { timeout: 30_000 });
    };
    const drinks = () => B.sent.filter((m) => m.includes('"k":"potion"')).length;
    const [hp, mana] = await left();
    const e1 = page.getByTestId('touch-potion');
    const e2 = page.getByTestId('touch-lantern');
    await hurt();
    await e1.tap();
    await expect(e1).toHaveClass(/cooling/, { timeout: 30_000 });
    await expect(e2).not.toHaveClass(/cooling/); // PD-1195: uống máu không khoá năng lượng
    for (let i = 0; i < 10; i++) {
      await hurt();
      await (i % 2 ? e1 : e2).tap();
    }
    await expect.poll(left, { timeout: 30_000 }).toEqual([hp! - 1, mana! - 1]);
    expect(drinks()).toBe(2);
    await page.waitForFunction(() => (window.__mca!.maze() as any).potionCdFrac() === 0, null, { timeout: 120_000, polling: 250 });
    await hurt();
    await expect(e1).not.toHaveClass(/cooling/);
    await e1.tap();
    await expect.poll(left, { timeout: 30_000 }).toEqual([hp! - 2, mana! - 1]);
    await expect.poll(drinks, { timeout: 30_000 }).toBe(3);
  });
});
