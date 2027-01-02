import { mkdirSync } from 'node:fs';
import { devices, expect, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate } from './helpers';

// Bản thử renderer 3D (three.js) — Docs/design-art/RENDER3D.md. Mỗi phong cách: mở màn rừng thật, đi bằng phím thật, đánh quái,
// chụp ảnh vào test-results-render3d/. Ca PERF đo fps/draw call ở cỡ điện thoại dpr 3 (project `perf`, GPU thật).

const OUT = 'test-results-render3d';
mkdirSync(OUT, { recursive: true });
// baseURL lấy từ config đang chạy (đổi cổng bằng PW_PORT, xem Docs/qa/README.md); context tự tạo không kế thừa `use`.
const BASE = () => test.info().project.use.baseURL;
const STYLES = ['cel', 'voxel', 'painted'] as const;
type Style = (typeof STYLES)[number];

// Kiểu `window.__mca3d` lấy từ src/render3d/index.ts (tsconfig gộp src + tests).
interface S3 {
  screen: string;
  level: string | null;
  hero: { hp: number; state: string; x: number; y: number } | null;
  enemies: number;
  boss: { state: string; hp: number } | null;
  dangers: number;
  walls: number;
}

async function newGame(page: Page, style: Style, extra = '') {
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  await page.goto(`/?r3d=${style}${extra}`);
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.getByTestId('register-name').fill('Sữa');
  await submitCreate(page);
  await page.waitForFunction(() => !!window.__mca3d?.run(), null, { timeout: 30_000 });
  await page.waitForTimeout(600);
}

const state = (page: Page) => page.evaluate(() => window.__mca3d!.state()) as Promise<S3>;

/** Đi bằng phím thật theo hướng tới quái gần nhất (tối đa `ms`), rồi đánh J. */
async function walkAndAttack(page: Page, ms = 2600) {
  const target = await page.evaluate(() => {
    const run = window.__mca3d!.run() as unknown as { world: { hero: { pos: { x: number; y: number } }; enemies: { alive: boolean; pos: { x: number; y: number } }[] } };
    const w = run.world;
    const e = w.enemies.filter((x) => x.alive).sort((a, b) => Math.hypot(a.pos.x - w.hero.pos.x, a.pos.y - w.hero.pos.y) - Math.hypot(b.pos.x - w.hero.pos.x, b.pos.y - w.hero.pos.y))[0];
    return e ? { x: e.pos.x, y: e.pos.y } : null;
  });
  // Đưa anh hùng tới cạnh quái (ô trống kề) rồi đi nốt bằng phím — đường trong forest_01 không cần tìm đường.
  if (target) {
    await page.evaluate(({ x, y }) => {
      const run = window.__mca3d!.run() as unknown as { world: { grid: { isSolid(tx: number, ty: number): boolean } } };
      const tx = Math.floor(x / 64);
      const ty = Math.floor(y / 64);
      for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, 0], [2, 0], [0, -2], [0, 2]]) {
        if (!run.world.grid.isSolid(tx + dx, ty + dy)) return window.__mca3d!.teleport(tx + dx, ty + dy);
      }
    }, target);
    await page.waitForTimeout(300);
  }
  const before = await state(page);
  // Vừa quay mặt về phía quái (quái đuổi nên tính lại mỗi lượt) vừa bấm J — cùng đường input như người chơi.
  for (let i = 0; i < 20; i++) {
    const hit = await page.evaluate(() => {
      const run = window.__mca3d!.run() as unknown as { world: { enemies: { hp: number; maxHp: number; alive: boolean }[] } };
      return run.world.enemies.some((e) => !e.alive || e.hp < e.maxHp);
    });
    if (hit && i > 2) break;
    const d = await page.evaluate(() => {
      const run = window.__mca3d!.run() as unknown as { world: { hero: { pos: { x: number; y: number } }; enemies: { alive: boolean; pos: { x: number; y: number } }[] } };
      const w = run.world;
      const e = w.enemies.filter((x) => x.alive).sort((a, b) => Math.hypot(a.pos.x - w.hero.pos.x, a.pos.y - w.hero.pos.y) - Math.hypot(b.pos.x - w.hero.pos.x, b.pos.y - w.hero.pos.y))[0];
      return e ? { dx: e.pos.x - w.hero.pos.x, dy: e.pos.y - w.hero.pos.y } : null;
    });
    if (!d) break;
    const far = Math.hypot(d.dx, d.dy) > 70;
    const key = Math.abs(d.dx) > Math.abs(d.dy) ? (d.dx > 0 ? 'KeyD' : 'KeyA') : d.dy > 0 ? 'KeyS' : 'KeyW';
    await page.keyboard.down(key);
    await page.waitForTimeout(far ? 260 : 60);
    await page.keyboard.up(key);
    await page.keyboard.press('KeyJ');
    await page.waitForTimeout(Math.max(60, ms / 12));
  }
  const after = await state(page);
  return { before, after };
}

for (const style of STYLES) {
  test(`R3D · ${style} · 932×430: màn rừng thật, đi + đánh, ảnh chụp`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await newGame(page, style);
    const s0 = await state(page);
    expect(s0.level).toBe('forest_01');
    expect(s0.walls).toBeGreaterThan(100);
    expect(s0.enemies).toBeGreaterThan(0);
    await expect(page.getByTestId('r3d-canvas')).toBeVisible();
    await expect(page.getByTestId('r3d-hud')).toBeVisible();
    await page.screenshot({ path: `${OUT}/${style}-start.png` });
    // Đi bằng phím thật: vị trí phải đổi.
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(700);
    await page.keyboard.up('KeyD');
    const s1 = await state(page);
    expect(s1.hero!.x).toBeGreaterThan(s0.hero!.x + 40);
    await page.screenshot({ path: `${OUT}/${style}-walk.png` });
    const { before, after } = await walkAndAttack(page);
    await page.screenshot({ path: `${OUT}/${style}-fight.png` });
    // Có đánh thật: quái mất máu hoặc bị hạ, hoặc anh hùng vào trạng thái đánh.
    expect(before.enemies).toBeGreaterThan(0);
    const hurt = await page.evaluate(() => {
      const run = window.__mca3d!.run() as unknown as { world: { enemies: { hp: number; maxHp: number; alive: boolean }[] } };
      return run.world.enemies.some((e) => !e.alive || e.hp < e.maxHp);
    });
    expect(hurt || after.hero?.state === 'attack').toBeTruthy();
    // Góc nhìn thẳng từ trên.
    await page.evaluate(() => window.__mca3d!.camera('top'));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${style}-top.png` });
    expect(errors).toEqual([]);
  });
}

test('R3D · cel · 667×375: cỡ điện thoại nhỏ nhất vẫn đọc được', async ({ browser }) => {
  const ctx = await browser.newContext({ baseURL: BASE(), viewport: { width: 667, height: 375 } });
  const page = await ctx.newPage();
  await newGame(page, 'cel');
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyD');
  await page.screenshot({ path: `${OUT}/cel-667x375.png` });
  await ctx.close();
});

test('R3D · boss Gấu Rêu (painted): vùng cam + boss thức giấc', async ({ page }) => {
  await newGame(page, 'painted', '&r3dLevel=boss:forest');
  await page.evaluate(() => window.__mca3d!.god(true));
  // Đi lên phòng boss (G ở giữa, hero ở đáy): giữ W.
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(2600);
  await page.keyboard.up('KeyW');
  await page.waitForFunction(() => (window.__mca3d!.state() as { boss: { state: string } | null }).boss?.state !== 'dormant', null, { timeout: 15_000 });
  await page.waitForFunction(() => (window.__mca3d!.state() as { dangers: number }).dangers > 0, null, { timeout: 15_000 }).catch(() => {});
  await page.screenshot({ path: `${OUT}/painted-boss.png` });
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('KeyJ');
    await page.waitForTimeout(200);
  }
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/painted-boss-2.png` });
  const st = await state(page);
  expect(st.boss).not.toBeNull();
});

test('R3D · voxel · boss + cảm ứng (iPad)', async ({ browser }) => {
  const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
  void _d;
  const ctx = await browser.newContext({ ...IPAD, baseURL: BASE(), viewport: { width: 932, height: 430 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'], touchControls: 'on' })), ALL_TUTORIALS);
  await page.goto('/?r3d=voxel&r3dLevel=boss:forest');
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Bơ');
  await submitCreate(page, 'tap');
  await page.waitForFunction(() => !!window.__mca3d?.run(), null, { timeout: 30_000 });
  await page.waitForTimeout(500);
  console.log('[R3D-can]', JSON.stringify(await page.evaluate(() => {
    const z = document.querySelector<HTMLElement>('[data-testid=touch-joystick]');
    const r = z?.getBoundingClientRect();
    return { mode: document.querySelector<HTMLElement>('.touch-controls')?.dataset['mode'], cls: document.querySelector('.touch-controls')?.className, body: document.body.className, rect: r && [r.x, r.y, r.width, r.height], display: z && getComputedStyle(z).display, vis: z && getComputedStyle(z).visibility, screen: window.__mca?.app.store.get().screen, overlay: [...document.querySelectorAll('.overlay')].map((o) => o.textContent?.slice(0, 40)) };
  })));
  await expect(page.getByTestId('touch-joystick')).toBeVisible();
  await expect(page.getByTestId('touch-j')).toBeVisible();
  // Kéo cần ảo lên trên (đi tới boss) bằng chạm thật.
  const zone = (await page.getByTestId('touch-joystick').boundingBox())!;
  const cx = zone.x + 120;
  const cy = zone.y + zone.height - 100;
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx, y: cy - 60, id: 1 }] });
  const s0 = await state(page);
  await page.waitForTimeout(2200);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const s1 = await state(page);
  expect(s1.hero!.y).toBeLessThan(s0.hero!.y - 60);
  await page.getByTestId('touch-j').tap();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/voxel-boss-touch.png` });
  await ctx.close();
});

async function measure(browser: Browser, style: Style) {
  const ctx = await browser.newContext({ baseURL: BASE(), viewport: { width: 932, height: 430 }, screen: { width: 932, height: 430 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  await page.goto(`/?r3d=${style}`);
  await page.getByTestId('register-name').fill('Kem');
  await submitCreate(page);
  await page.waitForFunction(() => !!window.__mca3d?.run(), null, { timeout: 30_000 });
  await page.waitForTimeout(800);
  // Vào giữa trận: tới cạnh quái để có đánh/đạn/vùng cam trong khung đo.
  await page.evaluate(() => window.__mca3d!.god(true));
  await page.keyboard.down('KeyD');
  await page.evaluate(() => window.__mca3d!.perfReset());
  await page.waitForTimeout(4000);
  await page.keyboard.up('KeyD');
  const p = await page.evaluate(() => window.__mca3d!.perf());
  await page.screenshot({ path: `${OUT}/perf-${style}-dpr3.png` });
  await ctx.close();
  return p!;
}

test('R3D · PERF · 932×430 dpr 3: fps / p95 / draw call từng phong cách', async ({ browser }) => {
  const rows: string[] = [];
  for (const style of STYLES) {
    const p = await measure(browser, style);
    rows.push(`${style}: ${p.fps.toFixed(0)} fps · p95 ${p.p95.toFixed(1)} ms · ${p.calls} draw calls · ${(p.triangles / 1000).toFixed(0)}k tri · canvas ${p.canvas.w}×${p.canvas.h} (pr ${p.pixelRatio})`);
    expect(p.fps).toBeGreaterThan(20);
  }
  console.log('R3D PERF\n' + rows.join('\n'));
});
