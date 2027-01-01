import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type CDPSession, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// Máy cảm ứng (tablet/điện thoại ngang): tạo nhân vật, đi bằng cần ảo, đánh, mở balo, nói chuyện NPC, vào mê cung —
// chỉ bằng chạm. Ảnh chụp ở test-results-touch/*.png để xem bố cục.

mkdirSync('test-results-touch', { recursive: true }); // playwright dọn test-results/ mỗi lần chạy nên ảnh để thư mục riêng
// baseURL lấy từ config đang chạy (đổi cổng bằng PW_PORT, xem Docs/qa/README.md); context tự tạo không kế thừa `use`.
const BASE = () => test.info().project.use.baseURL;
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;

async function touchPage(browser: Browser, viewport: { width: number; height: number }, opts: { tutorials?: boolean; mobile?: boolean } = {}) {
  const ctx = await browser.newContext({
    ...IPAD,
    baseURL: BASE(),
    viewport,
    screen: viewport,
    isMobile: opts.mobile ?? true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });
  if (!opts.tutorials) await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return { ctx, page, errors };
}

/** Chạm đa điểm thật qua CDP (page.touchscreen chỉ có một ngón). */
class Fingers {
  private pts = new Map<number, { x: number; y: number }>();
  constructor(private cdp: CDPSession) {}
  private send(type: 'touchStart' | 'touchMove' | 'touchEnd', only?: { id: number; x: number; y: number }[]) {
    return this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: only ?? [...this.pts].map(([id, p]) => ({ id, x: p.x, y: p.y })) });
  }
  async down(id: number, x: number, y: number) {
    this.pts.set(id, { x, y });
    await this.send('touchStart');
  }
  async move(id: number, x: number, y: number) {
    this.pts.set(id, { x, y });
    await this.send('touchMove');
  }
  async up(id: number) {
    // touchEnd chỉ kèm ngón vừa nhấc (như Puppeteer): gửi danh sách ngón còn lại thì Chrome chỉ nhả hết ở lần nhấc cuối → nút chiêu coi là giữ lâu (>0,5 s), không bắn.
    const p = this.pts.get(id);
    this.pts.delete(id);
    await this.send('touchEnd', p ? [{ id, x: p.x, y: p.y }] : []);
  }
}

async function center(page: Page, testid: string) {
  const b = (await page.getByTestId(testid).boundingBox())!;
  expect(b, testid).toBeTruthy();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height };
}

async function createByTouch(page: Page, name = 'Bao') {
  await page.goto('/?res=1');
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.getByTestId('register-name').tap(); // chạm ô tên → bàn phím ảo
  await page.keyboard.type(name);
  await expect(page.getByTestId('register-msg')).toContainText('Tên dùng được');
  const next = page.getByTestId('next-step');
  await expect(next).toBeInViewport({ ratio: 1 });
  await next.tap(); // US-100-1: bước chọn nghề
  const start = page.getByTestId('start');
  await expect(start).toBeInViewport({ ratio: 1 });
  await start.tap();
  await waitForMaze(page);
}

test('TOUCH · iPad ngang: tạo nhân vật, cần ảo, đánh, balo, NPC, mê cung — chỉ bằng chạm', async ({ browser }) => {
  const { ctx, page, errors } = await touchPage(browser, { width: 1024, height: 768 });
  await page.goto('/?res=1');
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.screenshot({ path: 'test-results-touch/ipad-1-register.png' });
  await createByTouch(page);

  const touchUi = page.getByTestId('touch-controls');
  await expect(touchUi).toBeVisible();
  // Nút lớn ≥ 56px
  for (const id of ['touch-j', 'touch-k', 'touch-e', 'touch-bag', 'touch-potion', 'touch-pause']) {
    const c = await center(page, id);
    expect(c.w, id).toBeGreaterThanOrEqual(56);
    expect(c.h, id).toBeGreaterThanOrEqual(56);
  }
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results-touch/ipad-2-maze.png' });

  // Ghi nhận input thật mà mô phỏng nhận được.
  await page.evaluate(() => {
    const m = window.__mca!.maze()!;
    const w = window as unknown as { __in: { moves: number; both: number; attacks: number } };
    w.__in = { moves: 0, both: 0, attacks: 0 };
    const orig = m.input2.consume.bind(m.input2);
    m.input2.consume = () => {
      const o = orig();
      if (o.mx || o.my) w.__in.moves++;
      if (o.attack) w.__in.attacks++;
      if ((o.mx || o.my) && o.attack) w.__in.both++;
      return o;
    };
  });
  const cdp = await ctx.newCDPSession(page);
  const f = new Fingers(cdp);
  const before = await page.evaluate(() => window.__mca!.maze()!.world.hero.pos);
  // Ngón 1: cần ảo (trái) kéo sang phải. Ngón 2 giữ nút J (phải) → vừa đi vừa đánh.
  await f.down(1, 150, 600);
  await f.move(1, 210, 600);
  await page.waitForTimeout(100);
  await page.screenshot({ path: 'test-results-touch/ipad-3-joystick.png' });
  const j = await center(page, 'touch-j');
  await f.down(2, j.x, j.y);
  await page.waitForTimeout(700);
  await f.up(2);
  await f.up(1);
  const after = await page.evaluate(() => window.__mca!.maze()!.world.hero.pos);
  const seen = await page.evaluate(() => (window as unknown as { __in: { moves: number; both: number; attacks: number } }).__in);
  expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(10);
  expect(seen.attacks).toBeGreaterThan(0);
  expect(seen.both).toBeGreaterThan(0); // đi + đánh cùng lúc
  // Nhả cần → đứng yên
  const a1 = await page.evaluate(() => window.__mca!.maze()!.world.hero.pos);
  await page.waitForTimeout(300);
  const a2 = await page.evaluate(() => window.__mca!.maze()!.world.hero.pos);
  expect(Math.hypot(a2.x - a1.x, a2.y - a1.y)).toBeLessThan(40);

  // Balo bằng nút, đóng bằng nút.
  await page.getByTestId('touch-bag').tap();
  await expect(page.getByTestId('base-close')).toBeVisible();
  await expect(touchUi).toBeHidden();
  expect((await center(page, 'base-close')).h).toBeGreaterThanOrEqual(44);
  await page.screenshot({ path: 'test-results-touch/ipad-4-bag.png' });
  await page.getByTestId('base-close').tap();
  await expect(touchUi).toBeVisible();

  // Tạm dừng.
  await page.getByTestId('touch-pause').tap();
  await expect(page.getByTestId('resume')).toBeVisible();
  await page.screenshot({ path: 'test-results-touch/ipad-5-pause.png' });
  await page.getByTestId('resume').tap();
  await expect(touchUi).toBeVisible();

  // Làng: đứng cạnh NPC, chạm E → mở trạm / hội thoại.
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 400_000, flags: ['boss:moss_bear'] });
    await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
    await app.enterVillage(charId);
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
  await page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    const npc = w.npcs.find((n) => n.npcId === 'say')!;
    window.__mca!.teleport(npc.tx, npc.ty + 1);
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results-touch/ipad-6-village.png' });
  const e = await center(page, 'touch-e');
  await page.getByTestId('touch-e').tap();
  await expect(page.getByTestId('station').or(page.getByTestId('story-dialog'))).toBeVisible();
  await page.screenshot({ path: 'test-results-touch/ipad-7-station.png' });
  expect(e.w).toBeGreaterThanOrEqual(56);
  // Chọn hợp đồng bằng chạm → vào mê cung.
  // D11: iPad dùng bố cục điện thoại — trạm NPC có tab Truyện/Hợp đồng.
  const contractsTab = page.getByRole('tab', { name: /Hợp đồng/ });
  if (await contractsTab.count()) await contractsTab.tap();
  const contract = page.locator('[data-testid^="station-contract-"]').first();
  await contract.tap();
  await waitForMaze(page);
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.startsWith('gen:'));
  await expect(touchUi).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'test-results-touch/ipad-8-region-maze.png' });
  expect(errors).toEqual([]);
  await ctx.close();
});

test('TOUCH · hướng dẫn "Đã hiểu" và hội thoại chạm để sang câu kế', async ({ browser }) => {
  const { ctx, page, errors } = await touchPage(browser, { width: 1180, height: 820 }, { tutorials: true });
  await createByTouch(page, 'Kem');
  // Lần đầu vào mê cung là bài "Bé học chơi"; thẻ "Đã hiểu" kiểm bằng một thẻ tình huống.
  await page.waitForFunction(() => !!window.__mca?.maze());
  await page.evaluate(() => window.__mca!.app.tutorial('loot'));
  const ok = page.getByTestId('tutorial-ok');
  await expect(ok).toBeVisible({ timeout: 10_000 });
  expect((await center(page, 'tutorial-ok')).h).toBeGreaterThanOrEqual(56);
  await page.screenshot({ path: 'test-results-touch/tablet1180-tutorial.png' });
  await ok.tap();
  await expect(ok).toBeHidden();

  await page.evaluate(() =>
    window.__mca!.app.openDialogue({ title: 'Thử', lines: [{ who: 'Lan', text: 'Câu một.' }, { who: 'Lan', text: 'Câu hai.' }], doneLabel: 'Xong' }),
  );
  const dlg = page.getByTestId('story-dialog');
  await expect(dlg).toContainText('Câu một.');
  await expect(page.getByTestId('touch-controls')).toBeHidden();
  await page.screenshot({ path: 'test-results-touch/tablet1180-dialog.png' });
  await dlg.locator('p').tap(); // chạm vào chữ = sang câu kế
  await expect(dlg).toContainText('Câu hai.');
  expect((await center(page, 'story-next')).h).toBeGreaterThanOrEqual(56);
  await page.getByTestId('story-next').tap();
  await expect(dlg).toBeHidden();
  expect(errors).toEqual([]);
  await ctx.close();
});

test('TOUCH · điện thoại ngang 844x390: nút không che HUD, đăng ký thấy ô tên + nút Bắt đầu khi bàn phím ảo hiện', async ({ browser }) => {
  const { ctx, page, errors } = await touchPage(browser, { width: 844, height: 390 });
  await page.goto('/?res=1');
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.screenshot({ path: 'test-results-touch/phone-1-register.png' });
  // Giả lập bàn phím ảo: viewport nhìn thấy chỉ còn ~190px.
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--vv-top', '0px');
    document.documentElement.style.setProperty('--vv-h', '190px');
  });
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Mia');
  await page.waitForTimeout(500);
  await expect(page.getByTestId('register-name')).toBeInViewport();
  await expect(page.getByTestId('next-step')).toBeInViewport();
  await page.screenshot({ path: 'test-results-touch/phone-2-register-keyboard.png' });
  await page.evaluate(() => {
    document.documentElement.style.removeProperty('--vv-top');
    document.documentElement.style.removeProperty('--vv-h');
  });
  await page.getByTestId('next-step').tap(); // US-100-1: bước chọn nghề
  await expect(page.getByTestId('start')).toBeInViewport();
  await page.getByTestId('start').tap();
  await waitForMaze(page);
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results-touch/phone-3-maze.png' });
  for (const id of ['touch-j', 'touch-k', 'touch-e', 'touch-bag']) {
    const c = await center(page, id);
    expect(c.w, id).toBeGreaterThanOrEqual(56);
  }
  // Mọi nút trong khung giao diện chính (cài đặt, balo) ≥ 44px chiều cao
  await page.getByTestId('touch-bag').tap();
  await page.screenshot({ path: 'test-results-touch/phone-4-bag.png' });
  await expectTapTargets(page);
  await page.getByTestId('base-close').tap();
  await page.getByTestId('touch-pause').tap();
  await page.getByRole('button', { name: 'Cài đặt' }).tap();
  if (await page.getByTestId('settings-tab-touch').count()) await page.getByTestId('settings-tab-touch').tap();
  await expect(page.getByTestId('touch-setting')).toBeVisible();
  await page.screenshot({ path: 'test-results-touch/phone-5-settings.png' });
  await expectTapTargets(page);
  expect(errors).toEqual([]);
  await ctx.close();
});

test('TOUCH · màn dọc hiện nhắc xoay ngang; cài đặt Tắt/Bật nút cảm ứng', async ({ browser }) => {
  const { ctx, page } = await touchPage(browser, { width: 820, height: 1180 });
  await page.goto('/?res=1');
  await expect(page.getByTestId('rotate-hint')).toBeVisible();
  await expect(page.getByTestId('rotate-hint')).toContainText('Xoay ngang');
  await page.screenshot({ path: 'test-results-touch/portrait-hint.png' });
  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(page.getByTestId('rotate-hint')).toBeHidden();
  await createByTouch(page);
  await expect(page.getByTestId('touch-controls')).toBeVisible();
  await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'off' }));
  await expect(page.getByTestId('touch-controls')).toBeHidden();
  await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'auto' }));
  await expect(page.getByTestId('touch-controls')).toBeVisible();
  await ctx.close();
});

test('TOUCH · máy tính (chuột): cụm nút hiện ở chế độ Tự động (nhãn phím, IN-51), Tắt trong cài đặt thì ẩn', async ({ page }) => {
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids })), ALL_TUTORIALS);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Chuot');
  await submitCreate(page);
  await waitForMaze(page);
  await expect(page.getByTestId('touch-controls')).toBeVisible();
  await expect(page.getByTestId('touch-controls')).toHaveAttribute('data-mode', 'keyboard');
  await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'off' }));
  await expect(page.getByTestId('touch-controls')).toBeHidden();
  await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'on' }));
  await expect(page.getByTestId('touch-controls')).toBeVisible();
  await expect(page.getByTestId('touch-controls')).toHaveAttribute('data-mode', 'touch');
});

/** Mọi nút đang hiện trong khung giao diện phải đủ lớn để chạm (≥ 44px chiều cao). */
async function expectTapTargets(page: Page) {
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('#ui button, #ui .btn, #ui select')]
      .map((el) => ({ el, r: el.getBoundingClientRect(), t: (el.textContent ?? '').trim().slice(0, 30) }))
      .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < 43.5)
      .map(({ r, t }) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
  );
  expect(small, 'nút nhỏ hơn 44px').toEqual([]);
}

// ===== Điện thoại ngang (D2/D3/D4/D10, Docs/platform/MOBILE.md): lấp đầy màn, chữ HUD đủ to, nút không đè HUD, chơi bằng chạm =====
type R = { x: number; y: number; w: number; h: number };
const overlap = (a: R, b: R) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;

/** Nút cảm ứng đang hiện (DOM) và các mảng HUD (canvas, đổi sang CSS px) — không được chồng nhau, nằm gọn trong màn. */
async function expectNoOverlap(page: Page, tag: string) {
  const { buttons, panels, vw, vh } = await page.evaluate(() => {
    const vis = (el: HTMLElement) => el.offsetParent !== null && getComputedStyle(el).display !== 'none';
    const buttons = [...document.querySelectorAll<HTMLElement>('.touch-controls .tb, .touch-controls .tj-hint')].filter(vis).map((el) => {
      const b = el.getBoundingClientRect();
      return { id: el.dataset['testid'] ?? el.className, r: { x: b.left, y: b.top, w: b.width, h: b.height } };
    });
    return { buttons, panels: window.__mca!.hud()!.panelRects(), vw: innerWidth, vh: innerHeight };
  });
  expect(buttons.length, tag).toBeGreaterThanOrEqual(9);
  const bad: string[] = [];
  for (const b of buttons) {
    if (b.r.x < -0.5 || b.r.y < -0.5 || b.r.x + b.r.w > vw + 0.5 || b.r.y + b.r.h > vh + 0.5) bad.push(`${b.id} ra ngoài màn`);
    // tj-hint là vòng nghỉ cần ảo chỉ để trang trí (pointer-events: none, mờ): chạm lệch vài px vào bản đồ nhỏ ở cỡ Lớn/tay trái không chặn thao tác → bỏ khỏi so với khung HUD (còn so với các nút khác ở dưới).
    if (!b.id.includes('tj-hint')) for (const p of panels) if (overlap(b.r, p.r)) bad.push(`${b.id} đè ${p.id}`);
    // Nút tròn: so khoảng cách tâm với tổng bán kính (khung vuông bao ngoài chéo nhau là bình thường).
    for (const o of buttons) {
      if (o.id >= b.id || b.id.includes('tj-hint') || o.id.includes('tj-hint')) continue;
      const d = Math.hypot(b.r.x + b.r.w / 2 - (o.r.x + o.r.w / 2), b.r.y + b.r.h / 2 - (o.r.y + o.r.h / 2));
      if (d < (b.r.w + o.r.w) / 2 - 1) bad.push(`${b.id} đè ${o.id}`);
    }
  }
  expect(bad, `${tag}: chồng lấn`).toEqual([]);
}

const PHONES = [
  { name: 'iphone-se', viewport: { width: 667, height: 375 } },
  { name: 'phone-844', viewport: { width: 844, height: 390 } },
];

for (const ph of PHONES) {
  test(`TOUCH · điện thoại ${ph.viewport.width}x${ph.viewport.height}: lấp đầy màn, HUD đọc được, gợi ý + bản đồ + đi/đánh/kỹ năng chỉ bằng chạm`, async ({ browser }) => {
    const { ctx, page, errors } = await touchPage(browser, ph.viewport);
    await createByTouch(page);
    const touchUi = page.getByTestId('touch-controls');
    await expect(touchUi).toBeVisible();
    await page.waitForTimeout(600);
    const shot = (n: string) => page.screenshot({ path: `test-results-touch/${ph.name}-${n}.png` });

    // D2: canvas lấp đầy (không viền đen).
    const cv = (await page.locator('#game canvas').boundingBox())!;
    expect(cv.width).toBeGreaterThanOrEqual(ph.viewport.width - 2);
    expect(cv.height).toBeGreaterThanOrEqual(ph.viewport.height - 2);
    // D3: chữ HUD ≥ ~11px CSS.
    const minText = await page.evaluate(() => window.__mca!.hud()!.minTextCss());
    expect(minText).toBeGreaterThanOrEqual(10.9);
    // D4: nút ≥ 52px, không đè HUD/nhau, nằm gọn trong màn.
    for (const id of ['touch-j', 'touch-k', 'touch-l', 'touch-space', 'touch-e', 'touch-potion', 'touch-bag', 'touch-pause', 'touch-hint']) {
      const c = await center(page, id);
      expect(c.w, id).toBeGreaterThanOrEqual(52);
      expect(c.h, id).toBeGreaterThanOrEqual(52);
    }
    await shot('1-maze');
    await expectNoOverlap(page, ph.name);

    // Gợi ý (phím G) bằng chạm.
    const lvl0 = await page.evaluate(() => window.__mca!.hud()!.hintLevelNow);
    await page.getByTestId('touch-hint').tap();
    expect(await page.evaluate(() => window.__mca!.hud()!.hintLevelNow)).toBe((lvl0 + 1) % 4);
    await expect(page.locator('.toast').last()).toContainText('Gợi ý');
    if ((lvl0 + 1) % 4 !== 3) await page.getByTestId('touch-hint').tap(); // mức 3: mũi tên + gợi ý trong khung mục tiêu
    await page.waitForTimeout(300);
    await shot('2-hint');

    // Khung mục tiêu: chạm → bảng nhiệm vụ chính (IN-22), [X] đóng.
    await page.getByTestId('touch-objective').tap();
    await expect(page.getByTestId('quest-board')).toBeVisible();
    await page.getByTestId('quest-board-close').tap();
    await expect(page.getByTestId('quest-board')).toHaveCount(0);

    // Bản đồ nhỏ: chạm → bản đồ lớn, trò chơi dừng; chạm bất kỳ → đóng, chơi tiếp.
    await page.getByTestId('touch-map').tap();
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(true);
    const t0 = await page.evaluate(() => window.__mca!.maze()!.world.time);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.__mca!.maze()!.world.time)).toBe(t0);
    await expect(page.getByTestId('touch-j')).toBeHidden();
    await shot('3-map');
    await page.getByTestId('map-close').tap();
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(false);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__mca!.maze()!.world.time)).toBeGreaterThan(t0);

    // Đi + đánh + kỹ năng bằng chạm (đa điểm thật qua CDP).
    await page.evaluate(() => {
      const m = window.__mca!.maze()!;
      const w = window as unknown as { __in: { moves: number; both: number; attacks: number; skills: string[] } };
      w.__in = { moves: 0, both: 0, attacks: 0, skills: [] };
      const orig = m.input2.consume.bind(m.input2);
      m.input2.consume = () => {
        const o = orig();
        if (o.mx || o.my) w.__in.moves++;
        if (o.attack) w.__in.attacks++;
        if ((o.mx || o.my) && o.attack) w.__in.both++;
        if (o.skill) w.__in.skills.push(o.skill);
        return o;
      };
    });
    const cdp = await ctx.newCDPSession(page);
    const f = new Fingers(cdp);
    const before = await page.evaluate(() => window.__mca!.maze()!.world.hero.pos);
    const jx = 120;
    const jy = ph.viewport.height - 90;
    await f.down(1, jx, jy);
    await f.move(1, jx + 50, jy);
    await page.waitForTimeout(100);
    await shot('4-joystick');
    const j = await center(page, 'touch-j');
    await f.down(2, j.x, j.y);
    await page.waitForTimeout(600);
    await f.up(2);
    for (const [i, id] of ['touch-k', 'touch-l', 'touch-space'].entries()) {
      const c = await center(page, id);
      // Máy tải nặng có thể kéo giãn khoảng chạm→nhấc quá 0,5 s (HOLD_MS) → game coi là giữ lâu (mở pop-up, không bắn); chạm nhanh lại tối đa 3 lần.
      for (let tryN = 0; tryN < 3; tryN++) {
        await f.down(3 + i, c.x, c.y);
        await page.waitForTimeout(120);
        await f.up(3 + i);
        // Hàng chờ chiêu chỉ có 1 ô (InputMap.queued.skill): chờ chiêu này được mô phỏng đọc rồi mới chạm nút kế (khỏi bị đè).
        const ok = await page.waitForFunction((n) => (window as unknown as { __in: { skills: string[] } }).__in.skills.length >= n, i + 1, { timeout: 2500 }).then(() => true, () => false);
        if (ok) break;
        await page.waitForTimeout(700); // chờ pop-up giữ lâu (nếu có) tự tắt
      }
      await page.waitForTimeout(60);
    }
    await f.up(1);
    const after = await page.evaluate(() => window.__mca!.maze()!.world.hero.pos);
    const seen = await page.evaluate(() => (window as unknown as { __in: { moves: number; both: number; attacks: number; skills: string[] } }).__in);
    expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(10);
    expect(seen.attacks).toBeGreaterThan(0);
    expect(seen.both).toBeGreaterThan(0);
    expect(seen.skills).toEqual(expect.arrayContaining(['K', 'L', 'SPACE']));

    // Tay trái + cỡ Lớn: vẫn không chồng lấn; cụm đánh sang trái.
    await page.evaluate(() => window.__mca!.app.updateSettings({ touchLefty: true, touchSize: 'L' }));
    await page.waitForTimeout(400);
    const jl = await center(page, 'touch-j');
    expect(jl.x).toBeLessThan(ph.viewport.width / 2);
    expect(jl.w).toBeGreaterThan(j.w);
    await shot('5-lefty-large');
    await expectNoOverlap(page, `${ph.name} tay trái + Lớn`);
    await page.evaluate(() => window.__mca!.app.updateSettings({ touchLefty: false, touchSize: 'M', touchOpacity: 0.85 }));

    // Phòng boss: thanh máu boss không bị nút che.
    await page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.play(app.store.get().charId!, 'boss:forest');
    });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'boss:forest');
    await page.evaluate(() => {
      const w = window.__mca!.maze()!.world;
      const b = w.boss!;
      window.__mca!.teleport(Math.floor(b.pos.x / 64), Math.floor(b.pos.y / 64) + 3);
    });
    await page.waitForFunction(() => window.__mca!.hud()?.panelRects().some((p) => p.id === 'bossbar'), undefined, { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(500);
    await shot('6-boss');
    await expectNoOverlap(page, `${ph.name} boss`);

    // Cài đặt: phần "Nút cảm ứng" có cỡ / độ đậm / tay trái.
    await page.getByTestId('touch-pause').tap();
    await page.getByRole('button', { name: 'Cài đặt' }).tap();
    if (await page.getByTestId('settings-tab-touch').count()) await page.getByTestId('settings-tab-touch').tap();
    await expect(page.getByTestId('touch-size')).toBeVisible();
    await page.getByTestId('touch-size').scrollIntoViewIfNeeded();
    await shot('7-settings');
    expect(errors).toEqual([]);
    await ctx.close();
  });
}

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test(`TOUCH · BUG-J-01 ${vp.width}x${vp.height}: đặt ngón trên bản đồ nhỏ rồi kéo → bé đi, không mở bản đồ lớn; chạm ngắn vẫn mở`, async ({ browser }) => {
    const { ctx, page, errors } = await touchPage(browser, vp);
    await createByTouch(page);
    await expect(page.getByTestId('touch-controls')).toBeVisible();
    await page.waitForTimeout(600);
    const m = await center(page, 'touch-map');
    const cdp = await ctx.newCDPSession(page);
    const f = new Fingers(cdp);
    const before = await page.evaluate(() => window.__mca!.maze()!.world.hero.pos);
    await f.down(1, m.x, m.y);
    for (let i = 1; i <= 5; i++) await f.move(1, m.x + i * 12, m.y);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(false);
    const after = await page.evaluate(() => window.__mca!.maze()!.world.hero.pos);
    await f.up(1);
    expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(10);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(false);
    await page.screenshot({ path: `test-results-touch/j01-drag-on-map-${vp.width}x${vp.height}.png` });
    // Chạm ngắn (không kéo) vẫn mở bản đồ lớn.
    await page.getByTestId('touch-map').tap();
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(true);
    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test('TOUCH · đổi cỡ màn (điện thoại → tablet → điện thoại): HUD dựng lại theo khung mới, không lỗi', async ({ browser }) => {
  const { ctx, page, errors } = await touchPage(browser, { width: 844, height: 390 });
  await createByTouch(page);
  await page.waitForTimeout(400);
  const w1 = await page.evaluate(() => window.__mca!.game.scale.gameSize.width);
  // Bấm Bắt đầu có thể xin toàn màn hình (vỏ app) — thoát ra để đổi được cỡ cửa sổ thử.
  await page.evaluate(() => (document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : undefined));
  await page.waitForTimeout(300);
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.waitForTimeout(500);
  const w2 = await page.evaluate(() => window.__mca!.game.scale.gameSize.width);
  expect(w2).toBeLessThan(w1); // tablet 1,44 → về 1280 (×zoom)
  await expectNoOverlap(page, 'tablet');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__mca!.game.scale.gameSize.width)).toBe(w1);
  await expectNoOverlap(page, 'phone again');
  expect(errors).toEqual([]);
  await ctx.close();
});

test('TOUCH · D9 điện thoại dpr 3: canvas không vượt trần điểm ảnh, khung hình ổn', async ({ browser }) => {
  const ctx = await browser.newContext({ ...IPAD, baseURL: BASE(), viewport: { width: 844, height: 390 }, screen: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/');
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Ba');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  const info = await page.evaluate(() => {
    const c = window.__mca!.game.canvas;
    return { w: c.width, h: c.height };
  });
  expect(info.w * info.h).toBeLessThanOrEqual(3_700_000 * 1.01);
  expect(info.h).toBeGreaterThanOrEqual(1100); // ~1170 điểm ảnh thật — không mờ
  await page.evaluate(() => window.__mca!.perfReset());
  await page.waitForTimeout(3000);
  const perf = await page.evaluate(() => window.__mca!.perf());
  console.log(`D9 dpr3 844x390: canvas ${info.w}x${info.h} (${((info.w * info.h) / 1e6).toFixed(2)} MP), fps ${perf?.fps.toFixed(0)}, p95 ${perf?.p95.toFixed(1)}ms`);
  await page.screenshot({ path: 'test-results-touch/phone-dpr3-maze.png' });
  await ctx.close();
});
