// K-260101-209 (US-102 thẻ C12 + phần App của C10): màn trong ván «Giữ Cổng» theo mẫu GIU-CONG-HUD-102. Trạng thái do bài đặt thẳng vào cơ chế.
// Chạy: PW_PORT=5377 npx playwright test --project=chromium --workers=1 tests/e2e/hold_hud_102 ; ảnh: SHOTS=…
// Ca 2 máy: VITE_RELAY_URL=ws://127.0.0.1:5487/lan (bài tự mở relay tại chỗ).
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

/* eslint-disable @typescript-eslint/no-explicit-any */
const SHOTS = process.env['SHOTS'] ?? 'test-results/hold-hud';
const URL_ = process.env['VITE_RELAY_URL'] ?? '';
const LEVEL = 'hold:gate:forest:hud1';
mkdirSync(SHOTS, { recursive: true });
test.use({ trace: 'off', video: 'off' });
test.setTimeout(240_000);

async function register(page: Page, query = '') {
  await skipTutorials(page);
  await page.goto(`/?res=1${query}`);
  await page.getByTestId('register-name').fill('Bo', { timeout: 150_000 }); // máy chung tải cao: trang đầu có khi quá 60 s
  const twoStep = (await page.getByTestId('next-step').count()) > 0;
  await page.keyboard.press('Enter');
  if (twoStep) await page.getByTestId('start').press('Enter');
  await waitForMaze(page);
}

/** Vào ván Giữ Cổng một mình. */
async function enter(page: Page) {
  await page.evaluate((lv) => (window as any).__mca.app.play((window as any).__mca.app.store.get().charId, lv), LEVEL);
  await page.waitForFunction((lv) => (window as any).__mca.maze()?.world.level.id === lv && !!(window as any).__mca.hud(), LEVEL, { timeout: 60_000 });
  await page.evaluate(() => (window as any).__mca.god(true));
  await expect(page.getByTestId('hold-gate')).toHaveAttribute('data-hp', '100', { timeout: 30_000 });
}

const hold = <T>(page: Page, body: string): Promise<T> =>
  page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const h = w.mechs.find((x) => x.id === 'hold').inst; ${body} })()`) as Promise<T>;
const saved = (page: Page) =>
  page.evaluate(() => {
    const app = (window as any).__mca.app;
    const c = app.character;
    return { gold: c.gold as number, exp: c.exp as number, level: c.level as number, fireflies: (c.fireflies ?? 0) as number, title: !!c.flags['title:nguoi_giu_cong'], items: app.service.view(c.id).items.length as number };
  });
const shot = (page: Page, name: string) => page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` });

/** Khung / nút của ván Giữ Cổng không đè nút cũ, ≥ 44 px, màn không cuộn. */
async function checkLayout(page: Page) {
  const bad = await page.evaluate(() => {
    const vis = (e: Element) => (e as HTMLElement).offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden' && !(e as HTMLElement).hidden;
    const rect = (e: Element) => e.getBoundingClientRect();
    const mine = [...document.querySelectorAll('.hg-frame, .hg-go, .hg-plate')].filter(vis);
    const old = [...document.querySelectorAll('.tb')].filter(vis);
    const out: string[] = [];
    const hud = (window as any).__mca.hud().panelRects().filter((p: any) => p.id !== 'objective');
    for (const a of mine) {
      const r = rect(a);
      const hit = (b: { left: number; top: number; right: number; bottom: number }) => r.left < b.right - 1 && b.left < r.right - 1 && r.top < b.bottom - 1 && b.top < r.bottom - 1;
      for (const b of old) if (hit(rect(b))) out.push(`${a.className} đè ${b.className}`);
      for (const p of hud) if (hit({ left: p.r.x, top: p.r.y, right: p.r.x + p.r.w, bottom: p.r.y + p.r.h })) out.push(`${a.className} đè ${p.id}`);
      if (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`${a.className} ra ngoài màn`);
    }
    for (const b of document.querySelectorAll('.hg-go')) if (rect(b).width < 44 || rect(b).height < 44) out.push('▶ nhỏ hơn 44');
    if (document.documentElement.scrollHeight > innerHeight + 1) out.push('cuộn dọc');
    return out;
  });
  expect(bad).toEqual([]);
}

/** Phần tử của bảng kết quả không tràn khỏi bảng. */
const insideBoard = (page: Page) =>
  page.evaluate(() => {
    const board = document.querySelector('[data-testid="hold-result"]')!.getBoundingClientRect();
    return [...document.querySelectorAll('[data-testid="hold-result"] :is(.he-gate canvas, button, .vic-mates, .he-reward, .he-badge)')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.top < board.top + 2 || r.bottom > board.bottom - 2 || r.left < board.left || r.right > board.right; })
      .map((e) => e.className);
  });

/** Con đang giữ chỗ bắn một phát; đợi hình `name` hiện trong cảnh rồi ngủ vòng vẽ (gọi `loop.wake()` sau khi chụp). */
const shoots = (page: Page, name: string) =>
  page.evaluate(
    (name) =>
      new Promise<boolean>((done) => {
        const mca = (window as any).__mca;
        const m = mca.maze();
        m.world.emit({ type: 'enemyAttack', uid: (window as any).__uid });
        const t0 = performance.now();
        const look = () => {
          if (m.children.getByName(name)) return mca.game.loop.sleep(), done(true);
          if (performance.now() - t0 > 3000) return done(false);
          requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      }),
    name,
  );

/** Ghi lại mọi câu game giao cho giọng đọc (gọi sau khi trang đã vào game). */
const listen = (page: Page) =>
  page.evaluate(async () => {
    const mod = '/src/app/speech.ts';
    const { speech } = await import(/* @vite-ignore */ mod);
    const w = window as any;
    w.__said = [];
    const real = speech.speak.bind(speech);
    speech.speak = (t: string) => (w.__said.push(t), real(t));
  });
const said = (page: Page) => page.evaluate(() => (window as any).__said as string[]);
const LINE = {
  V2: 'Chọn chỗ đứng, rồi bấm nút tam giác nhé.',
  V3: 'Quái đến rồi!',
  V4: 'Trùm nhỏ tới. Cùng giữ cổng!',
  V5: 'Cổng yếu rồi, mau về giữ cổng!',
  V6: 'Cổng vẫn sáng. Con giữ giỏi lắm!',
  V7: 'Cổng tối rồi. Mình thử lại nhé!',
  V8: 'Chờ đội trưởng nhé.',
};

/** Số hình cổng đang hiện trên đầu quái, và số quái phá cổng còn sống. */
const tags = (page: Page) =>
  page.evaluate(() => {
    const m = (window as any).__mca.maze();
    return {
      tags: m.children.list.filter((o: any) => o.name === 'rush-tag' && o.visible && o.alpha > 0.3).length,
      rushers: m.world.enemies.filter((e: any) => e.rusher && e.alive).length,
    };
  });

/** Đưa một quái phá cổng và một quái thường ra đường cạnh bé rồi dừng vòng vẽ để chụp (gọi `loop.wake()` sau đó). */
async function nearHero(page: Page) {
  const put = 'const put = (a, x, y) => a && ((a.pos = { x: x * 64, y: y * 64 }), (a.prev = { ...a.pos }));';
  await hold(page, `${put} put(w.hero, 13, 11.5);`);
  await page.waitForTimeout(1200); // máy quay theo tới nơi
  await hold(page, `${put} put(w.hero, 13, 11.5); put(w.enemies.find((e) => e.alive && e.rusher), 14.5, 10.5); put(w.enemies.find((e) => e.alive && !e.rusher), 11.5, 10.5);`);
  await page.waitForTimeout(150);
  await page.evaluate(() => (window as any).__mca.game.loop.sleep());
}

/** Độ mờ của khung máu và hình cổng to trên bảng kết quả. */
const statusAlpha = (page: Page) => page.evaluate(() => (window as any).__mca.hud().statusC.alpha as number);
const bigGate = (page: Page) =>
  page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.he-gate canvas');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    const d = c.getContext('2d')!;
    // Trụ trên và trụ dưới phải có nét vẽ.
    const inked = (y: number) => d.getImageData(0, y, c.width, 4).data.some((v, i) => i % 4 === 3 && v > 0);
    return { ratio: Math.round((r.height / r.width) * 10) / 10, top: inked(8), bottom: inked(c.height - 12), tall: r.height };
  });

/** Đặt cơ chế vào đợt `wave`, quái đứng yên để chụp. */
const toWave = (page: Page, wave = 0) => hold(page, `if (h.ph !== 'prep') return; h.wave = ${wave}; h.go(w);`);

for (const v of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`${v.width}×${v.height}`, () => {
    test.use({ viewport: v, hasTouch: true, isMobile: true });

    test('chuẩn bị, ▶, đang giữ ba mức, boss, bé ngã (AC-102-2-3, 3-1, 3-3, 3-6, 4-1, 4-2, 4-16, 9-4)', async ({ page }) => {
      await register(page);
      await enter(page);
      const gate = page.getByTestId('hold-gate');
      await expect(gate).toHaveAttribute('aria-label', 'Cổng lành');
      await expect(page.locator('.hg-mark')).toHaveCount(4);
      await expect(page.locator('.hg-mark').first()).toHaveAttribute('data-state', 'next');
      await expect(page.locator('.hg-foe')).toHaveCount(2);
      await expect(page.locator('.hg-foe > .icon')).toHaveCount(2, { timeout: 20_000 });
      const go = page.getByRole('button', { name: 'Bắt đầu đợt' });
      await expect(go).toBeVisible();
      expect(await page.evaluate(() => (window as any).__mca.hud().objective.visible)).toBe(false);
      expect(await page.evaluate(() => document.querySelectorAll('.hg-go[data-nav], .hg-frame [data-nav]').length)).toBe(0);
      await page.waitForTimeout(1500);
      await checkLayout(page);
      await shot(page, '01-chuan-bi');

      // Nút «Dùng» cảm ứng không bắt đầu đợt.
      await page.locator('.tb-e').tap();
      await page.waitForTimeout(600);
      expect(await hold(page, 'return h.ph')).toBe('prep');

      await go.tap();
      await expect.poll(() => hold(page, 'return h.ph')).toBe('wave');
      await expect(page.getByRole('img', { name: 'Quái đến' })).toBeVisible();
      await expect(page.getByTestId('hold-go')).toHaveCount(0);
      await checkLayout(page);
      await shot(page, '05-lanh');
      await expect(page.getByTestId('hold-plate')).toHaveCount(0, { timeout: 5000 });

      await hold(page, 'h.hp = 55');
      await expect(gate).toHaveAttribute('aria-label', 'Cổng nứt');
      await expect(page.getByRole('img', { name: 'Cổng yếu rồi' })).toBeVisible();
      await checkLayout(page);
      // Quái bắn xa đứng ở chỗ đánh bắn cổng: đạn bay rồi tới dấu trúng (AC-102-3-7). Dừng vòng vẽ lúc đạn đang bay để chụp.
      await hold(page, "w.hero.pos = { x: 12 * 64, y: 8 * 64 }; w.hero.prev = { ...w.hero.pos }; const e = h.spawnFoe(w, 'leaf_beetle', 15, 7); h.slots[1] = e.uid; window.__uid = e.uid;");
      await page.waitForTimeout(900);
      expect(await shoots(page, 'hit-tail')).toBe(true);
      await shot(page, '06-nut');
      await page.evaluate(() => (window as any).__mca.game.loop.wake());
      expect(await shoots(page, 'gate-hit')).toBe(true);
      await shot(page, '06-trung');
      await page.evaluate(() => (window as any).__mca.game.loop.wake());
      await hold(page, 'h.hp = 20');
      await expect(gate).toHaveAttribute('aria-label', 'Cổng sắp vỡ');
      await shot(page, '07-sap-vo');

      // Bé ngã: không câu báo nào (mẫu 5.6).
      await page.evaluate(() => (window as any).__mca.god(false));
      await hold(page, 'w.hero.iframesUntil = 0; w.hero.starShieldUntil = 0; w.damageHero(1e9, { x: w.hero.pos.x, y: w.hero.pos.y + 1 }, 0, w.hero);');
      await expect.poll(() => hold(page, 'return w.hero.state')).toBe('down');
      await page.waitForTimeout(700);
      await expect(page.getByText(/Bạn ngủ rồi|Đội cứu hộ|điểm an toàn/)).toHaveCount(0);
      await shot(page, '09-nga');
    });

    test('quái phá cổng: hình cổng trên đầu suốt lúc sống, icon riêng ở hàng chuẩn bị, chấm cổng trên bản đồ nhỏ (AC-102-4-19)', async ({ page }) => {
      await register(page);
      await enter(page);
      const rush = page.locator('.hg-foe[data-rush="1"]');
      await expect(rush).toHaveCount(1);
      await expect(rush.locator('.hg-rush')).toHaveCount(1, { timeout: 20_000 });
      await expect(page.locator('.hg-foe')).toHaveCount(2);
      expect(await page.evaluate(() => (window as any).__mca.hud().mini.marks.filter((k: any) => k.o.name === 'mini-gate' && k.o.visible).length)).toBe(1);
      await page.waitForTimeout(1000);
      await checkLayout(page);
      await shot(page, '16-icon-pha-cong');
      await toWave(page);
      await expect.poll(async () => (await tags(page)).rushers, { timeout: 45_000 }).toBeGreaterThan(0);
      await expect.poll(async () => { const t = await tags(page); return t.tags - t.rushers; }).toBe(0);
      await nearHero(page);
      await shot(page, '17-quai-pha-cong');
      await page.evaluate(() => (window as any).__mca.game.loop.wake());
      const before = (await tags(page)).rushers;
      await hold(page, 'const e = w.enemies.find((x) => x.rusher && x.alive); e.hp = 0; w.hitEnemy(e, 1e9, { x: e.pos.x, y: e.pos.y + 1 }, 0, 0);');
      await expect.poll(async () => (await tags(page)).rushers).toBeLessThan(before);
      await expect.poll(async () => { const t = await tags(page); return t.tags - t.rushers; }).toBe(0);
    });

    test('khung máu mờ đi khi boss ở cửa nằm dưới nó, rõ lại khi không che (AC-102-4-17)', async ({ page }) => {
      await register(page);
      await enter(page);
      await page.waitForTimeout(600);
      expect(await statusAlpha(page)).toBe(1);
      // Màn rộng hơn thì bé đứng xa cửa hơn cửa mới trôi xuống dưới khung máu.
      await hold(page, `h.wave = 3; w.hero.pos = { x: ${v.width > 800 ? 7 : 5} * 64, y: 3.5 * 64 }; w.hero.prev = { ...w.hero.pos };`);
      await expect.poll(() => statusAlpha(page), { timeout: 15_000 }).toBeLessThan(0.5);
      await page.waitForTimeout(800);
      await shot(page, '04-truoc-boss');
      await hold(page, 'h.go(w)');
      await page.waitForTimeout(300);
      expect(await statusAlpha(page)).toBeLessThan(0.5);
      await hold(page, 'w.hero.pos = { x: 15 * 64, y: 11 * 64 }; w.hero.prev = { ...w.hero.pos };');
      await expect.poll(() => statusAlpha(page), { timeout: 15_000 }).toBe(1);
    });

    test('giọng: mỗi mốc đọc đúng một lần V2, V3, V5, V4, V7, V2 lại, V6 (AC-102-9-2, C13)', async ({ page }) => {
      await register(page);
      await listen(page);
      await enter(page);
      await expect.poll(() => said(page)).toEqual([LINE.V2]);
      await toWave(page);
      await expect.poll(() => said(page)).toEqual([LINE.V2, LINE.V3]);
      await hold(page, 'h.hp = 55');
      await expect.poll(async () => (await said(page)).at(-1)).toBe(LINE.V5);
      await page.waitForTimeout(600);
      // Cổng yếu: đĩa báo vẽ icon cổng, không dùng emoji lâu đài.
      const plate = page.getByRole('img', { name: 'Cổng yếu rồi' });
      await expect(plate.locator('.hg-pic')).toHaveCount(1);
      await expect(plate).not.toContainText('🏰');
      await shot(page, '06-dia-bao');
      await hold(page, "h.ph = 'prep'; h.wave = 3;");
      await page.waitForTimeout(400);
      await hold(page, 'h.go(w)');
      await expect.poll(async () => (await said(page)).at(-1)).toBe(LINE.V4);
      await page.waitForTimeout(600);
      await hold(page, 'h.hp = 0');
      await expect(page.getByTestId('hold-result')).toBeVisible();
      await expect.poll(async () => (await said(page)).at(-1)).toBe(LINE.V7);
      await page.waitForTimeout(800);
      await expect.poll(async () => (await bigGate(page))?.ratio).toBe(4);
      expect(await said(page)).toEqual([LINE.V2, LINE.V3, LINE.V5, LINE.V4, LINE.V7]);
      await page.getByTestId('hold-again').tap();
      await expect.poll(async () => (await said(page)).at(-1)).toBe(LINE.V2);
      await toWave(page);
      await hold(page, "h.ph = 'won'");
      await expect(page.getByTestId('hold-result')).toBeVisible();
      await expect.poll(async () => (await said(page)).at(-1)).toBe(LINE.V6);
      await page.waitForTimeout(800);
      expect(await said(page)).toEqual([LINE.V2, LINE.V3, LINE.V5, LINE.V4, LINE.V7, LINE.V2, LINE.V3, LINE.V6]);
      // Cổng nguyên vẹn: đủ trụ trên và dưới, nằm trọn trong bảng.
      await expect.poll(async () => { const g = await bigGate(page); return g && [g.ratio, g.top, g.bottom, g.tall > 150]; }).toEqual([4, true, true, true]);
      expect(await insideBoard(page)).toEqual([]);
    });

    test('tắt tiếng thì không đọc câu nào', async ({ page }) => {
      await register(page);
      await page.evaluate(() => (window as any).__mca.app.updateSettings({ muted: true }));
      await listen(page);
      await enter(page);
      await toWave(page);
      await hold(page, 'h.hp = 0');
      await expect(page.getByTestId('hold-result')).toBeVisible();
      await page.waitForTimeout(800);
      expect(await said(page)).toEqual([]);
    });

    test('đợt cuối và boss: dấu đầy, icon boss ở khung và ở cửa quái (AC-102-4-7, 4-16, 4-17)', async ({ page }) => {
      await register(page);
      await enter(page);
      await hold(page, 'h.wave = 3; w.hero.pos = { x: 5 * 64, y: 3.5 * 64 }; w.hero.prev = { ...w.hero.pos };');
      await expect(page.locator('.hg-foe[data-boss="1"]')).toHaveCount(1);
      await expect(page.locator('.hg-mark.boss')).toHaveAttribute('data-state', 'next');
      expect(await page.locator('.hg-mark[data-state="done"]').count()).toBe(3);
      await hold(page, 'h.go(w)');
      await expect(page.getByRole('img', { name: 'Trùm nhỏ tới' })).toBeVisible();
      await expect(page.locator('.hg-foe')).toHaveCount(0);
      await page.evaluate(() => (window as any).__mca.game.loop.sleep()); // đĩa 👑 chỉ hiện 1,5 s
      await shot(page, '08-boss');
      await page.evaluate(() => (window as any).__mca.game.loop.wake());
    });

    test('thắng: vàng và danh hiệu đúng một lần, không đom đóm, không EXP; thắng lại ít hơn (AC-102-5-1, 6-1, 6-2, 6-4, 6-5)', async ({ page }) => {
      await register(page);
      await enter(page);
      const before = await saved(page);
      await toWave(page);
      await hold(page, "h.ph = 'won'");
      const board = page.getByTestId('hold-result');
      await expect(board).toBeVisible();
      await expect(page.getByTestId('hold-gold')).toContainText(`+${150 + 45 * before.level}`);
      await expect(page.getByTestId('hold-title')).toContainText('Người Giữ Cổng');
      await expect(page.getByTestId('victory')).toHaveCount(0);
      await page.waitForTimeout(1200);
      const after = await saved(page);
      expect(after).toEqual({ ...before, gold: before.gold + 150 + 45 * before.level, title: true });
      for (const id of ['hold-again', 'hold-home']) {
        const b = (await page.getByTestId(id).boundingBox())!;
        expect(b.height).toBeGreaterThanOrEqual(44);
        expect(b.y + b.height).toBeLessThanOrEqual(v.height);
      }
      await expect(page.getByTestId('hold-again')).toBeFocused();
      expect(await board.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
      await expect(page.getByTestId('hold-gate')).toBeHidden();
      await shot(page, '10-thang');

      // 🔁 = ván mới; thắng nữa thì chỉ vàng thắng lại.
      await page.getByTestId('hold-again').tap();
      await expect(board).toHaveCount(0, { timeout: 30_000 });
      await expect(page.getByTestId('hold-gate')).toHaveAttribute('data-hp', '100', { timeout: 30_000 });
      await page.waitForTimeout(500);
      await toWave(page);
      await hold(page, "h.ph = 'won'");
      await expect(page.getByTestId('hold-gold')).toContainText(`+${50 + 15 * before.level}`);
      await expect(page.getByTestId('hold-title')).toHaveCount(0);
      await shot(page, '11-thang-lai');
      await page.getByTestId('hold-home').tap();
      await expect.poll(() => page.evaluate(() => (window as any).__mca.app.store.get().levelId), { timeout: 30_000 }).toBe('village');
      await expect(board).toHaveCount(0);
      expect((await saved(page)).gold).toBe(before.gold + 150 + 45 * before.level + 50 + 15 * before.level);
    });

    test('thua: không mất gì; Enter = thử lại từ đợt 1, Esc = về làng (AC-102-5-2, 5-4, 5-5)', async ({ page }) => {
      await register(page);
      await enter(page);
      const before = await saved(page);
      await toWave(page, 2);
      await hold(page, 'h.hp = 0');
      const board = page.getByTestId('hold-result');
      await expect(board).toHaveAttribute('data-won', '0');
      await expect(page.getByTestId('hold-again')).toContainText('Thử lại');
      await expect(page.getByTestId('hold-home')).toContainText('Về làng');
      await expect(page.getByTestId('hold-end-marks').locator('i[data-state="done"]')).toHaveCount(2);
      await page.waitForTimeout(800);
      await shot(page, '12-thua');
      expect(await saved(page)).toEqual(before);
      await expect(page.getByTestId('hold-again')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(board).toHaveCount(0);
      expect(await hold(page, 'return [h.ph, h.wave, h.hp, h.round]')).toEqual(['prep', 0, 100, 2]);

      // E trên bàn phím = ▶ lúc chuẩn bị.
      await page.waitForTimeout(400);
      await page.keyboard.press('e');
      await expect.poll(() => hold(page, 'return h.ph')).toBe('wave');
      await hold(page, 'h.hp = 0');
      await expect(page.getByTestId('hold-again')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect.poll(() => page.evaluate(() => (window as any).__mca.app.store.get().levelId), { timeout: 30_000 }).toBe('village');
      expect(await saved(page)).toEqual(before);
    });

    test('tạm dừng một mình: đứng yên, không Nhiệm vụ / Chú ý / Việc phụ (AC-102-8-1)', async ({ page }) => {
      await register(page);
      await enter(page);
      await toWave(page);
      await page.waitForTimeout(500);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('pause-bar')).toBeVisible();
      const t0 = await hold(page, 'return [w.time, h.hp]');
      await page.waitForTimeout(2500);
      expect(await hold(page, 'return [w.time, h.hp]')).toEqual(t0);
      await expect(page.getByTestId('map-info')).toContainText('Quái ở đây');
      await expect(page.getByTestId('map-full')).not.toContainText(/Nhiệm vụ|Chú ý|Việc phụ|lối thoát|Mở cổng|Trời tối/);
      await expect(page.getByTestId('map-goal')).toHaveCount(0);
      await shot(page, '14-tam-dung');
      await page.getByTestId('resume').tap();
      await expect.poll(() => hold(page, 'return w.time')).toBeGreaterThan((t0 as number[])[0]!);
    });

    test('tay cầm: R1 = ▶, ✕ thử lại; giảm chuyển động không vệt chớp; nút Gợi ý không nói sai (AC-102-9-3)', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript(() => {
        const pressed = new Set<number>();
        (window as any).__press = (i: number) => { pressed.add(i); setTimeout(() => pressed.delete(i), 250); };
        navigator.getGamepads = () => [{ id: 'test pad', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.has(i), value: pressed.has(i) ? 1 : 0, touched: false })) } as unknown as Gamepad];
      });
      await register(page);
      await page.evaluate(() => (window as any).__mca.app.updateSettings?.({ reduceMotion: true }));
      await enter(page);
      await page.evaluate(() => (window as any).__press(5));
      await expect.poll(() => hold(page, 'return h.ph')).toBe('wave');
      await page.evaluate(() => (window as any).__mca.hud().cycleHint());
      expect(await page.evaluate(() => { const hud = (window as any).__mca.hud(); return [hud.hintLevelNow, hud.hintText.text]; })).toEqual([1, '']);
      expect(await page.evaluate(() => (window as any).__mca.app.store.get().settings.reduceMotion)).toBe(true);
      await hold(page, 'h.hp = 80');
      await expect(page.getByTestId('hold-gate')).toHaveAttribute('data-hp', '80');
      await expect(page.getByTestId('hold-trail')).toHaveCount(0);
      await hold(page, 'h.hp = 0');
      await expect(page.getByTestId('hold-result')).toBeVisible();
      await page.waitForTimeout(500);
      await page.evaluate(() => (window as any).__press(0));
      await expect(page.getByTestId('hold-result')).toHaveCount(0);
      expect(await hold(page, 'return h.ph')).toBe('prep');
    });
  });
}

for (const v of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test(`tay trái ${v.width}: ▶ vẫn ở giữa khe, không đè nút (AC-102-9-4)`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: v, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await register(page);
    await page.evaluate(() => (window as any).__mca.app.updateSettings({ touchLefty: true }));
    await enter(page);
    await expect(page.getByTestId('hold-go')).toBeVisible();
    await page.waitForTimeout(1500);
    await checkLayout(page);
    await shot(page, '15-tay-trai');
    await ctx.close();
  });
}

for (const v of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) test.describe(`hai máy ${v.width}×${v.height}`, () => {
  test.skip(!URL_, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5487/lan');
  test.use({ viewport: v, hasTouch: true, isMobile: true });
  let relay: Awaited<ReturnType<typeof startRelayServer>>;
  test.beforeAll(async () => { relay = await startRelayServer({ port: 5487, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 }); });
  test.afterAll(async () => { await relay.close(); });

  /** Đặt phiên phòng vào App rồi mở sảnh; `code` rỗng = tạo phòng. */
  const lobby = (page: Page, code: string) =>
    page.evaluate(
      async ({ url, code, level }) => {
        const mod = '/src/net/session.ts';
        const { LanSession } = await import(/* @vite-ignore */ mod);
        const app = (window as any).__mca.app;
        app.newMazeId = () => level;
        app.storyLevelId = () => level;
        const s = new LanSession({ url, kind: 'internet', WebSocketCtor: WebSocket, hero: { cls: 'guardian', g: 'm', lv: 1, n: code ? 'Sữa' : 'Bo' }, storage: sessionStorage });
        if (code) s.join(code);
        else s.create();
        const until = async (f: () => unknown) => { for (let i = 0; i < 600 && !f(); i++) await new Promise((r) => setTimeout(r, 100)); if (!f()) throw new Error(`hết giờ: ${f}`); };
        await until(() => s.room.me >= 0 && s.room.code);
        app.lobbySess = s;
        app.store.set({ partyAutoOpen: true, screen: 'journeys' });
        await until(() => s.summary);
        return s.room.code as string;
      },
      { url: URL_, code, level: LEVEL },
    );

  test('đội 3 bé: khung HUD, ▶ và bảng thắng có đủ ba ảnh, cổng nguyên vẹn nằm trọn trong bảng', async ({ browser }) => {
    test.setTimeout(420_000);
    const pages: Page[] = [];
    for (let i = 0; i < 3; i++) {
      const ctx = await browser.newContext({ viewport: v, hasTouch: true, isMobile: true });
      const p = await ctx.newPage();
      await register(p);
      pages.push(p);
    }
    const [host, ...guests] = pages as [Page, Page, Page];
    const code = await lobby(host, '');
    for (const g of guests) await lobby(g, code);
    await expect(host.getByTestId('lobby-start')).toBeEnabled({ timeout: 60_000 });
    await host.getByTestId('lobby-start').tap();
    for (const p of pages) await expect(p.getByTestId('hold-gate')).toHaveAttribute('data-hp', '100', { timeout: 90_000 });
    await host.evaluate(() => (window as any).__mca.god(true));
    await host.waitForTimeout(1500);
    await checkLayout(host);
    await shot(host, '20-doi3-chuan-bi');
    await toWave(host);
    await host.waitForTimeout(1500);
    await shot(host, '21-doi3-dot');
    await hold(host, "h.ph = 'won'");
    for (const p of pages) await expect(p.getByTestId('hold-result')).toHaveAttribute('data-won', '1', { timeout: 30_000 });
    await expect(host.getByTestId('hold-gold')).toContainText('+', { timeout: 20_000 });
    await host.waitForTimeout(1200);
    await expect(host.locator('.he-buttons .vic-mates > *')).toHaveCount(3);
    for (const p of pages) expect(await insideBoard(p)).toEqual([]);
    await shot(host, '22-doi3-thang');
    for (const p of pages) await p.context().close();
  });

  test('khách thấy bản của khách: ▶ mờ ⏳, 🔁 mờ ⏳, thắng nhận thưởng riêng; một ghế còn lại thì ẩn Giúp (AC-102-4-2, 5-11, 6-1)', async ({ browser }) => {
    const pages: Page[] = [];
    for (let i = 0; i < 2; i++) {
      const ctx = await browser.newContext({ viewport: v, hasTouch: true, isMobile: true });
      const p = await ctx.newPage();
      await register(p);
      pages.push(p);
    }
    const [host, guest] = pages as [Page, Page];
    const code = await lobby(host, '');
    await lobby(guest, code);
    await expect(host.getByTestId('lobby-start')).toBeEnabled({ timeout: 60_000 });
    await host.getByTestId('lobby-start').tap();
    for (const p of pages) await expect(p.getByTestId('hold-gate')).toHaveAttribute('data-hp', '100', { timeout: 60_000 });
    await host.evaluate(() => (window as any).__mca.god(true));

    const wait = guest.getByRole('button', { name: 'Chờ đội trưởng' });
    await expect(wait).toBeVisible();
    await expect(wait).toHaveAttribute('aria-disabled', 'true');
    await listen(guest);
    await expect(guest.locator('.hg-foe[data-rush="1"] .hg-rush')).toHaveCount(1, { timeout: 30_000 });
    await guest.waitForTimeout(1000);
    await shot(guest, '03-khach');
    await checkLayout(guest);
    await wait.tap({ force: true }); // nút mờ (aria-disabled) vẫn chạm được
    await guest.waitForTimeout(600);
    expect(await hold(host, 'return h.ph')).toBe('prep');
    await expect.poll(() => said(guest)).toEqual([LINE.V8]);

    // Bé đứng yên trong ô vai: ô sáng kèm chân dung, đợt chờ bạn còn lại (ảnh 02).
    await hold(host, 'w.hero.pos = { x: 13.5 * 64, y: 7.5 * 64 }; w.hero.prev = { ...w.hero.pos };');
    await expect.poll(() => hold(host, 'return h.counted[w.hero.seat]'), { timeout: 20_000 }).toBe(true);
    await shot(host, '02-chon-o');
    await host.getByRole('button', { name: 'Bắt đầu đợt' }).tap();
    await expect(guest.getByTestId('hold-go')).toHaveCount(0);
    // AC-102-4-19 trên máy khách: hình cổng trên đầu quái phá cổng.
    await expect.poll(async () => (await tags(guest)).rushers, { timeout: 30_000 }).toBeGreaterThan(0);
    await expect.poll(async () => { const t = await tags(guest); return t.tags - t.rushers; }).toBe(0);
    await shot(guest, '17-khach-pha-cong');
    expect((await said(guest)).filter((t) => t === LINE.V3)).toHaveLength(1);
    await hold(host, 'h.hp = 0');
    await expect(guest.getByTestId('hold-result')).toBeVisible();
    await expect(guest.getByTestId('hold-again')).toHaveAttribute('aria-disabled', 'true');
    await expect(host.getByTestId('hold-again')).not.toHaveAttribute('aria-disabled', 'true');
    await expect.poll(async () => (await said(guest)).at(-1)).toBe(LINE.V7);
    await guest.getByTestId('hold-again').tap({ force: true });
    await expect.poll(async () => (await said(guest)).at(-1)).toBe(LINE.V8);
    await guest.waitForTimeout(500);
    expect(await hold(host, 'return h.ph')).toBe('lost');
    for (const p of pages) expect(await insideBoard(p)).toEqual([]);
    await shot(guest, '13-thua-khach');
    await shot(host, '12-thua-doi');
    await host.getByTestId('hold-again').tap();
    await expect(guest.getByTestId('hold-result')).toHaveCount(0);
    await expect(guest.getByTestId('hold-gate')).toHaveAttribute('data-hp', '100');

    const gold = await Promise.all(pages.map(async (p) => (await saved(p)).gold));
    await toWave(host);
    await host.waitForTimeout(500);
    await hold(host, "h.ph = 'won'");
    for (const [i, p] of pages.entries()) {
      await expect(p.getByTestId('hold-result')).toHaveAttribute('data-won', '1', { timeout: 30_000 });
      await expect(p.getByTestId('hold-gold')).toContainText('+', { timeout: 20_000 });
      await expect.poll(async () => (await saved(p)).gold).toBeGreaterThan(gold[i]!);
      await expect(p.getByTestId('victory')).toHaveCount(0);
    }
    await expect(guest.getByTestId('hold-again')).toHaveAttribute('aria-disabled', 'true');
    for (const p of pages) expect(await insideBoard(p)).toEqual([]);
    await shot(host, '10-thang-doi');
    await shot(guest, '10-thang-khach');
    // Đội trưởng 🔁: ván mới, cả hai cùng vào.
    await expect(host.getByTestId('hold-again')).not.toHaveAttribute('aria-disabled', 'true');
    await host.waitForTimeout(4000);
    await host.getByTestId('hold-again').tap();
    for (const p of pages) {
      await expect(p.getByTestId('hold-result')).toHaveCount(0, { timeout: 60_000 });
      await expect(p.getByTestId('hold-gate')).toHaveAttribute('data-hp', '100', { timeout: 60_000 });
    }

    // Bạn rời hẳn: còn một ghế → ẩn Giúp, ⏸ dừng được như chơi một mình (AC-102-8-1).
    await host.evaluate(() => (window as any).__mca.god(true));
    await expect(host.locator('.tb-help')).toBeVisible();
    await guest.evaluate(() => (window as any).__mca.app.enterVillage((window as any).__mca.app.store.get().charId));
    await expect(host.locator('.tb-help')).toBeHidden({ timeout: 60_000 });
    await toWave(host);
    await host.locator('.tb-pause').tap();
    await expect(host.getByTestId('pause-bar')).toBeVisible();
    const t0 = await hold(host, 'return w.time');
    await host.waitForTimeout(2000);
    expect(await hold(host, 'return w.time')).toBe(t0);
  });
});
