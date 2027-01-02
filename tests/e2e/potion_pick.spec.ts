import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-276 / K-260101-363: ô vật phẩm có bảng chọn 5 món; chọn món đang ở ô kia thì hai ô đổi chỗ: rê chuột (máy tính) hoặc giữ nút (cảm ứng).
mkdirSync('test-results-touch', { recursive: true });
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;
const BASE = () => test.info().project.use.baseURL;

async function start(browser: Browser, vp: { width: number; height: number }, touch: boolean) {
  const ctx = await browser.newContext(
    touch
      ? { ...IPAD, baseURL: BASE(), viewport: vp, screen: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }
      : { baseURL: BASE(), viewport: vp, deviceScaleFactor: 1 },
  );
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Kem');
  await expect(page.getByTestId('register-msg')).toContainText('Tên dùng được');
  await submitCreate(page, 'click');
  await waitForMaze(page);
  await page.waitForTimeout(600);
  // Cấp 2 bình năng lượng, làm bé thiếu máu + thiếu mana, ghi mọi lệnh dùng vật phẩm.
  await page.evaluate(async () => {
    const app = window.__mca!.app as unknown as {
      cmd: (t: string, p: unknown) => Promise<unknown>;
      service: { dispatch: (c: unknown) => Promise<unknown> };
      store: { get: () => { charId: string } };
    };
    await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: crypto.randomUUID(), stacks: { 'use:mana_potion': 2 } });
    const h = window.__mca!.maze()!.world.hero;
    h.hp = Math.max(1, Math.floor(h.maxHp * 0.3));
    h.mana = Math.floor(h.maxMana * 0.2);
    const w = window as unknown as { __used: string[] };
    w.__used = [];
    const orig = app.cmd.bind(app);
    app.cmd = (t, p) => {
      if (t === 'inventory.useConsumable') w.__used.push((p as { consumableId: string }).consumableId);
      return orig(t, p);
    };
  });
  await page.waitForTimeout(600);
  return { ctx, page };
}
const used = (page: Page) => page.evaluate(() => (window as unknown as { __used: string[] }).__used);
const kind = (page: Page) => page.getByTestId('touch-potion').getAttribute('data-potion-kind');

test('K-276 · máy tính: rê chuột mở bảng, chọn bình năng lượng, bấm H dùng đúng loại, nhớ theo nhân vật', async ({ browser }) => {
  const { ctx, page } = await start(browser, { width: 1280, height: 720 }, false);
  const pick = page.getByTestId('touch-potion-pick');
  await expect(pick).toBeHidden();
  await page.getByTestId('touch-potion').hover();
  await expect(pick).toBeVisible();
  await expect(page.getByTestId('touch-potion-pick-mana')).toContainText('2');
  await expect(page.locator('[data-testid^="touch-potion-pick-"]')).toHaveCount(5);
  await page.getByTestId('touch-potion-pick-mana').click();
  await expect(pick).toBeHidden();
  await expect.poll(() => kind(page)).toBe('mana_potion');
  await expect(page.getByTestId('touch-potion').locator('.tb-badge')).toHaveText('2');
  await expect(page.getByTestId('touch-lantern')).toHaveAttribute('data-item', 'hp_potion'); // đổi chỗ
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('mz.itemSlot2.')).map((k) => localStorage.getItem(k)))).toEqual(['hp_potion']);
  const key = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('mz.potionPick.')));
  expect(key.length, 'lưu theo nhân vật').toBe(1);
  await page.mouse.move(5, 5);
  await page.keyboard.press('h');
  await expect.poll(() => used(page)).toEqual(['mana_potion']);
  await expect(page.getByTestId('touch-potion').locator('.tb-badge')).toHaveText('1');
  // Chọn lại bình hồi phục.
  await page.getByTestId('touch-potion').hover();
  await page.getByTestId('touch-potion-pick-hp').click();
  await expect.poll(() => kind(page)).toBe('hp_potion');
  await ctx.close();
});

test('K-276 · hết loại đang chọn: nút mờ nhưng bảng vẫn đổi được', async ({ browser }) => {
  const { ctx, page } = await start(browser, { width: 1280, height: 720 }, false);
  await page.getByTestId('touch-potion').hover();
  await page.getByTestId('touch-potion-pick-mana').click();
  // Dùng hết 2 bình năng lượng qua nút, mana về thấp lại mỗi lần.
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => (window.__mca!.maze()!.world.hero.mana = 0));
    await page.mouse.move(5, 5);
    // bỏ hồi chiêu chung để uống liên tiếp (hồi chiêu bình giữ nguyên trong game)
    await page.evaluate(() => Object.assign(window.__mca!.maze()! as unknown as object, { potionReadyAt: 0, potionReadyPlay: 0 }));
    await page.keyboard.press('h');
    await expect.poll(async () => (await used(page)).length).toBe(i + 1);
    await page.waitForTimeout(700);
  }
  await expect(page.getByTestId('touch-potion').locator('.tb-badge')).toHaveText('0');
  await expect(page.getByTestId('touch-potion')).toHaveClass(/dim/);
  await page.getByTestId('touch-potion').hover();
  await expect(page.getByTestId('touch-potion-pick-hp')).toBeVisible();
  await page.getByTestId('touch-potion-pick-hp').click();
  await expect.poll(() => kind(page)).toBe('hp_potion');
  await expect(page.getByTestId('touch-potion')).not.toHaveClass(/dim/);
  await ctx.close();
});

for (const vp of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test(`K-276 · cảm ứng ${vp.width}x${vp.height}: giữ nút mở bảng (không uống), chọn loại, nút ≥ 44 px, không cuộn dọc`, async ({ browser }) => {
    const { ctx, page } = await start(browser, vp, true);
    const el = page.getByTestId('touch-potion');
    const b = (await el.boundingBox())!;
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    // giữ nút ≥ 0,5 s bằng sự kiện cảm ứng tổng hợp
    await page.evaluate(
      ([x, y]) => {
        const t = document.querySelector('[data-testid=touch-potion]') as HTMLElement;
        const o = { pointerId: 9, pointerType: 'touch', bubbles: true, cancelable: true, clientX: x, clientY: y };
        t.dispatchEvent(new PointerEvent('pointerdown', o));
        setTimeout(() => t.dispatchEvent(new PointerEvent('pointerup', o)), 700);
      },
      [cx, cy] as const,
    );
    const pick = page.getByTestId('touch-potion-pick');
    await expect(pick).toBeVisible();
    await page.waitForTimeout(900);
    expect(await used(page), 'giữ để mở bảng không uống bình').toEqual([]);
    for (const id of ['touch-potion-pick-hp', 'touch-potion-pick-mana', 'touch-potion-pick-lantern', 'touch-potion-pick-wind_boots', 'touch-potion-pick-bubble_shield', 'touch-potion']) {
      const r = (await page.getByTestId(id).boundingBox())!;
      expect(r.width, id).toBeGreaterThanOrEqual(44);
      expect(r.height, id).toBeGreaterThanOrEqual(44);
      expect(r.x, id).toBeGreaterThanOrEqual(0);
      expect(r.y, id).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width, id).toBeLessThanOrEqual(vp.width);
      expect(r.y + r.height, id).toBeLessThanOrEqual(vp.height);
    }
    await page.screenshot({ path: `test-results-touch/k276-pick-${vp.width}.png` });
    await page.getByTestId('touch-potion-pick-mana').tap();
    await expect(pick).toBeHidden();
    await expect.poll(() => kind(page)).toBe('mana_potion');
    await expect(page.getByTestId('touch-lantern')).toHaveAttribute('data-item', 'hp_potion');
    const sc = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, w: window.innerHeight, b: document.body.scrollHeight }));
    expect(sc.h, 'không cuộn dọc').toBeLessThanOrEqual(sc.w);
    expect(sc.b).toBeLessThanOrEqual(sc.w);
    // chạm nhanh vào nút giờ dùng bình năng lượng
    await el.tap();
    await expect.poll(() => used(page)).toEqual(['mana_potion']);
    await page.screenshot({ path: `test-results-touch/k276-after-${vp.width}.png` });
    await ctx.close();
  });
}
