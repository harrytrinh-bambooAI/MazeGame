// K-251231-952: Z1 (màn Dừng), Z2 (bản đồ to) — nút 🔄 «không được lưu»; Z3 — tapGuard khi nút bị vẽ lại lúc đang giữ.
// Chạy: PW_PORT=5377 npx playwright test tests/e2e/z_small_099.spec.ts --workers=1
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(420_000);
test.use({ hasTouch: true });
const SIZES = [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
];
const SHOT = process.env['Z_SHOT'];
const WAIT = { timeout: 60_000 };

const screenIs = (page: Page, name: string) => expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen), WAIT).toBe(name);
const shot = async (page: Page, name: string) => void (SHOT && (await page.screenshot({ path: `${SHOT}/${name}.png` })));

/** Mọi nút, mảng chữ, bản đồ và mảng HUD bị nút 🔄 đè (px). Không có nút nổi → rỗng. */
const hits = (page: Page) =>
  page.evaluate(() => {
    const chip = document.querySelector('[data-testid="update-chip"]') as HTMLElement | null;
    if (!chip) return [];
    const moving = chip.getAnimations();
    for (const m of moving) (m.pause(), (m.currentTime = 800)); // lúc nút phóng to nhất
    const c = chip.getBoundingClientRect();
    const out: string[] = [];
    const check = (id: string, r: { left: number; top: number; right: number; bottom: number }) => {
      const w = Math.min(c.right, r.right) - Math.max(c.left, r.left);
      const h = Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top);
      if (w > 0.5 && h > 0.5) out.push(`${id} ${Math.round(w)}×${Math.round(h)}`);
    };
    const top = document.querySelector('[data-testid="map-full"]') ?? document.body; // bản đồ to phủ kín: chỉ xét thứ nằm trên nó
    for (const el of top.querySelectorAll('button, .mf-map'))
      if (!chip.contains(el) && (el as HTMLElement).checkVisibility()) check(el.getAttribute('data-testid') ?? el.getAttribute('aria-label') ?? el.className, el.getBoundingClientRect());
    const walk = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const p = n.parentElement!;
      if (!n.textContent!.trim() || chip.contains(p) || !p.checkVisibility({ visibilityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) check(`chữ «${n.textContent!.trim().slice(0, 20)}»`, r);
    }
    if (window.__mca!.app.store.get().screen === 'playing' && !document.querySelector('[data-testid="map-full"]')) {
      const hud = (window.__mca as unknown as { hud(): { panelRects(): { id: string; r: { x: number; y: number; w: number; h: number } }[] } }).hud().panelRects();
      for (const { id, r } of hud) check(id, { left: r.x, top: r.y, right: r.x + r.w, bottom: r.y + r.h });
    }
    for (const m of moving) m.play();
    return out;
  });

/** Nút 🔄 luôn thấy được, ≥ 44 px, nằm trọn trong màn. */
async function reloadSeen(page: Page, id: string) {
  const el = page.getByTestId(id);
  await expect(el).toBeVisible(WAIT);
  const b = (await el.boundingBox())!;
  const vp = page.viewportSize()!;
  expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(43.5);
  expect(b.x).toBeGreaterThanOrEqual(0);
  expect(b.x + b.width).toBeLessThanOrEqual(vp.width);
  expect(b.y + b.height).toBeLessThanOrEqual(vp.height);
}

async function inRunUnsaved(page: Page, vp: { width: number; height: number }) {
  await page.setViewportSize(vp);
  await newGameByKeyboard(page, 'Bao');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.play(app.store.get().charId!, 'gen:forest:k899');
  });
  await waitForMaze(page);
  await screenIs(page, 'playing');
  await page.evaluate(() => window.__mca!.app.store.set({ unsaved: true }));
  await reloadSeen(page, 'update-chip');
  await page.waitForTimeout(1500);
}

for (const vp of SIZES) {
  const size = `${vp.width}x${vp.height}`;

  test(`Z1 ${size} · màn Dừng: nút 🔄 không đè Tiếp tục, chạm mép trái Tiếp tục thì chơi tiếp`, async ({ page }) => {
    await inRunUnsaved(page, vp);
    await page.getByTestId('touch-pause').tap();
    await screenIs(page, 'paused');
    await expect(page.getByTestId('resume')).toBeVisible(WAIT);
    await page.waitForTimeout(800);
    await shot(page, `pause-${vp.width}`);
    expect.soft(await hits(page)).toEqual([]);
    await reloadSeen(page, 'reload-pause');
    const b = (await page.getByTestId('resume').boundingBox())!;
    await page.touchscreen.tap(b.x + 4, b.y + b.height / 2);
    await screenIs(page, 'playing');
    await expect(page.getByTestId('reload-ask')).toHaveCount(0);
    await reloadSeen(page, 'update-chip'); // về ván: nút nổi quay lại
  });

  test(`Z2 ${size} · bản đồ to: nút 🔄 không đè chữ hay bản đồ, vẫn bấm được`, async ({ page }) => {
    await inRunUnsaved(page, vp);
    await page.getByTestId('touch-map').tap();
    await expect(page.getByTestId('map-full')).toBeVisible(WAIT);
    await page.waitForTimeout(800);
    await shot(page, `map-${vp.width}`);
    expect(await hits(page)).toEqual([]);
    await reloadSeen(page, 'update-chip');
    await page.getByTestId('update-chip').tap();
    await expect(page.getByTestId('reload-ask')).toBeVisible();
  });

  test(`rà ${size} · nút 🔄 ở Làng, balo, cửa hàng, phòng chơi chung, màn thắng`, async ({ page }) => {
    await inRunUnsaved(page, vp);
    const bad: Record<string, string[]> = {};
    const look = async (name: string) => {
      await page.waitForTimeout(1500);
      await shot(page, `${name}-${vp.width}`);
      await reloadSeen(page, 'update-chip');
      const h = await hits(page);
      if (h.length) bad[name] = h;
    };
    await page.evaluate(() => {
      const app = window.__mca!.app;
      app.openBag();
    });
    await screenIs(page, 'bag');
    await look('balo');
    await page.evaluate(() => window.__mca!.app.store.set({ screen: 'victory', summary: (window.__mca!.app as unknown as { run: never }).run }));
    await expect(page.getByTestId('map-full')).toHaveCount(0);
    await look('thang');
    await page.evaluate(() => window.__mca!.app.enterVillage(window.__mca!.app.store.get().charId!));
    await screenIs(page, 'playing');
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village', null, WAIT);
    await look('lang');
    await page.evaluate(() => window.__mca!.app.openBase(window.__mca!.app.store.get().charId!, 'shop'));
    await screenIs(page, 'base');
    await look('cua-hang');
    // Phòng chơi chung: vào từ màn Dừng (Hành trình → sảnh).
    await page.evaluate(() => window.__mca!.app.play(window.__mca!.app.store.get().charId!, 'gen:forest:k952'));
    await screenIs(page, 'playing');
    await page.getByTestId('touch-pause').tap();
    await page.getByTestId('pause-party').tap();
    await screenIs(page, 'journeys');
    await expect(page.getByTestId('lobby')).toBeVisible(WAIT);
    await look('phong');
    expect(bad).toEqual({});
  });
}

// Z3: nút (hoặc hình trong nút) bị vẽ lại lúc ngón còn giữ. Trang thật, bộ chặn thật đã gắn ở main.ts.
test('Z3 · vẽ lại lúc đang giữ: cú chạm vẫn ăn; nút khác hiện ra dưới ngón thì không', async ({ page }) => {
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 60_000 });
  const cdp = await page.context().newCDPSession(page);
  const BTN = (id: string, inner = '▶') => `<button data-testid="${id}" style="width:120px;height:80px"><span style="font-size:48px">${inner}</span></button>`;
  const run = async (before: string, redraw: 'icon' | 'button' | 'host', after: string) => {
    await page.evaluate((html) => {
      document.getElementById('z3')?.remove();
      const host = document.createElement('div');
      host.id = 'z3';
      host.style.cssText = 'position:fixed;left:100px;top:100px;z-index:99999;touch-action:none';
      host.innerHTML = html;
      document.body.append(host);
      (window as unknown as { __z3: string[] }).__z3 = [];
      host.addEventListener('click', (e) => (window as unknown as { __z3: string[] }).__z3.push((e.target as Element).closest('button')?.dataset['testid'] ?? 'nền'));
    }, before);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 160, y: 140, id: 1 }] });
    await page.waitForTimeout(100);
    await page.evaluate(
      ([kind, html]) => {
        const host = document.getElementById('z3')!;
        if (kind === 'icon') host.querySelector('button')!.innerHTML = html!;
        else host.innerHTML = html!;
      },
      [redraw, after],
    );
    await page.waitForTimeout(100);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(300);
    return page.evaluate(() => (window as unknown as { __z3: string[] }).__z3);
  };
  expect.soft(await run(BTN('next'), 'icon', '<span style="font-size:48px">▶</span>'), 'vẽ lại hình trong nút').toEqual(['next']);
  expect.soft(await run(BTN('next'), 'button', BTN('next')), 'vẽ lại cả nút').toEqual(['next']);
  // K-905: nút cảm ứng biến mất, nút KHÁC hiện ra ở đúng chỗ → không được bấm.
  expect.soft(await run(`<div>${BTN('touch-pause', '⏸')}</div>`, 'host', BTN('resume')), 'nút khác dưới ngón').toEqual([]);
  expect.soft(await run(BTN('open'), 'host', BTN('other')), 'nút cũ mất, nút khác hiện').toEqual([]);
});
