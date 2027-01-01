// K-251231-905: cú chạm mở màn (ngón tay) không được kích hoạt bất cứ thứ gì trên màn vừa mở. Chạm thật qua CDP, giữ 0 / 50 / 300 / 800 ms.
import { writeFileSync } from 'node:fs';
import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(600_000);
const OUT = process.env['TAP_OUT'];
const SIZES = [
  { w: 667, h: 375 },
  { w: 844, h: 390 },
  { w: 932, h: 430 },
  { w: 1180, h: 820 },
] as const;
const HOLDS = [0, 50, 300, 800] as const;
const screen = (page: Page) => page.evaluate(() => window.__mca!.app.store.get().screen);

async function touch(page: Page, cdp: CDPSession, x: number, y: number, ms: number) {
  if (!ms) return page.touchscreen.tap(x, y);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  await page.waitForTimeout(ms);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
const center = async (page: Page, id: string) => {
  const b = (await page.getByTestId(id).boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
/** Nút / vùng nằm dưới ngón tay lúc này. */
const under = (page: Page, p: { x: number; y: number }) =>
  page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y);
    const b = el?.closest('button,[role="button"],[data-testid]');
    return b?.getAttribute('data-testid') ?? b?.getAttribute('aria-label') ?? el?.tagName ?? '';
  }, p);
/** Click tới được trang (sau mọi bộ chặn ở window). */
const clicks = (page: Page) => page.evaluate(() => (window as unknown as { __clicks: string[] }).__clicks.splice(0));
const raw = (page: Page) => page.evaluate(() => (window as unknown as { __raw: string[] }).__raw.splice(0).join(',') || '—');

const listen = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { __clicks: string[] };
    w.__clicks = [];
    document.addEventListener('click', (e) => w.__clicks.push((e.target as Element).closest('[data-testid],button')?.getAttribute('data-testid') ?? (e.target as Element).tagName), true);
  });

async function backToGame(page: Page) {
  for (let i = 0; i < 4 && ((await screen(page)) !== 'playing' || (await page.locator('[data-testid="map-full"],[data-testid="quest-board"],[data-testid="char-panel"]').count())); i++) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }
  if ((await screen(page)) !== 'playing') {
    // Bị bắn sang màn khác (sảnh…): vào lại từ đầu để đo ô kế tiếp.
    await page.reload();
    await page.getByTestId('continue').first().click();
    await waitForMaze(page);
    await listen(page);
  }
  await expect.poll(() => screen(page), { timeout: 30_000 }).toBe('playing');
  await expect(page.getByTestId('touch-pause')).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(300);
}

for (const vp of SIZES) {
  test(`cảm ứng ${vp.w}×${vp.h}: mở màn không bắn vào nút bên dưới; chạm lần hai vẫn ăn`, async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: true, isMobile: true, baseURL: baseURL! });
    const page = await ctx.newPage();
    // Gắn trước game: thấy cả cú click bị chặn («thô»), để biết ô nào dính nếu không có bộ chặn.
    await page.addInitScript(() => {
      const w = window as unknown as { __raw: string[] };
      w.__raw = [];
      window.addEventListener('click', (e) => w.__raw.push((e.target as Element).closest('[data-testid],button')?.getAttribute('data-testid') ?? (e.target as Element).tagName), true);
    });
    await newGameByKeyboard(page, 'Bao');
    await waitForMaze(page);
    const cdp = await ctx.newCDPSession(page);
    await listen(page);
    const rows: string[] = [];
    const bad: string[] = [];
    const log = (row: string) => {
      rows.push(row);
      if (OUT) writeFileSync(`${OUT}/bang-${vp.w}${test.info().title.includes('Dùng') ? '-e' : ''}.txt`, rows.join('\n') + '\n');
    };
    for (const opener of ['touch-pause', 'touch-bag', 'touch-hint', 'touch-map', 'touch-objective', 'touch-status']) {
      for (const ms of HOLDS) {
        await backToGame(page);
        await expect(page.getByTestId('map-full')).toHaveCount(0);
        await expect(page.getByTestId(opener)).toBeVisible();
        const p = await center(page, opener);
        await clicks(page);
      await raw(page);
        await touch(page, cdp, p.x, p.y, ms);
        await page.waitForTimeout(700);
        const hit = (await clicks(page)).filter((t) => t !== opener);
        const row = `${vp.w} | ${opener} | ${ms} | dưới ngón: ${await under(page, p)} | click thô: ${await raw(page)} | click lọt: ${hit.join(',') || '—'} | màn: ${await screen(page)}`;
        log(row);
        const want = { 'touch-pause': 'paused', 'touch-bag': 'bag' }[opener];
        if (hit.length || (want && (await screen(page)) !== want)) bad.push(row);
        if (opener === 'touch-pause' && !hit.length && (await screen(page)) === 'paused') {
          // Chạm lần hai ngay sau đó ăn bình thường.
          const r = await center(page, 'resume');
          await touch(page, cdp, r.x, r.y, 0);
          await expect.poll(() => screen(page)).toBe('playing');
        }
      }
    }
    // Lớp nền đóng bằng pointerdown (Hành trình): chạm nền ngay trên chỗ nút Dừng, đóng xong không được dính thêm.
    for (const ms of HOLDS) {
      await backToGame(page);
      const p = await center(page, 'touch-pause');
      await page.getByTestId('touch-objective').tap();
      await expect(page.getByTestId('quest-board')).toBeVisible();
      await page.waitForTimeout(500);
      const corner = { x: 3, y: p.y };
      await clicks(page);
      await raw(page);
      await touch(page, cdp, corner.x, corner.y, ms);
      await page.waitForTimeout(700);
      const hit = await clicks(page);
      await raw(page);
      const row = `${vp.w} | nền Hành trình (đóng) | ${ms} | dưới ngón: ${await under(page, corner)} | click thô: ${await raw(page)} | click lọt: ${hit.join(',') || '—'} | màn: ${await screen(page)}`;
      log(row);
      if (hit.some((t) => t !== 'quest-board') || (await screen(page)) !== 'playing') bad.push(row);
    }
    expect(bad).toEqual([]);
    await ctx.close();
  });
  test(`cảm ứng ${vp.w}×${vp.h}: nút «Dùng» ở làng mở hộp thoại, không bấm luôn vào lựa chọn`, async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: true, isMobile: true, baseURL: baseURL! });
    const page = await ctx.newPage();
    // Gắn trước game: thấy cả cú click bị chặn («thô»), để biết ô nào dính nếu không có bộ chặn.
    await page.addInitScript(() => {
      const w = window as unknown as { __raw: string[] };
      w.__raw = [];
      window.addEventListener('click', (e) => w.__raw.push((e.target as Element).closest('[data-testid],button')?.getAttribute('data-testid') ?? (e.target as Element).tagName), true);
    });
    await newGameByKeyboard(page, 'Bao');
    await waitForMaze(page);
    const cdp = await ctx.newCDPSession(page);
    await listen(page);
    const rows: string[] = [];
    const bad: string[] = [];
    const log = (row: string) => {
      rows.push(row);
      if (OUT) writeFileSync(`${OUT}/bang-${vp.w}${test.info().title.includes('Dùng') ? '-e' : ''}.txt`, rows.join('\n') + '\n');
    };
    // Nút «Dùng» ở làng: đứng cạnh NPC, hộp thoại / trạm mở ra dưới ngón tay.
    for (const ms of HOLDS) {
      await page.reload();
      await page.getByTestId('continue').first().click();
      await waitForMaze(page);
      await listen(page);
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        const charId = app.store.get().charId!;
        // Mở NPC «say» ở làng (như touch.spec).
        await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 400_000, flags: ['boss:moss_bear'] });
        await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
        await app.enterVillage(charId);
      });
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village' && window.__mca!.app.store.get().screen === 'playing');
      await page.evaluate(() => {
        const n = window.__mca!.maze()!.world.npcs.find((x) => x.npcId === 'say')!;
        window.__mca!.teleport(n.tx, n.ty + 1);
      });
      await page.waitForTimeout(800);
      const p = await center(page, 'touch-e');
      await clicks(page);
      await raw(page);
      await touch(page, cdp, p.x, p.y, ms);
      await page.waitForTimeout(900);
      const hit = (await clicks(page)).filter((t) => t !== 'touch-e');
      if (OUT && ms === 0) await page.screenshot({ path: `${OUT}/lang-${vp.w}.png` });
      const opened = await page.getByTestId('station').or(page.getByTestId('story-dialog')).count();
      const row = `${vp.w} | touch-e (làng) | ${ms} | dưới ngón: ${await under(page, p)} | click thô: ${await raw(page)} | click lọt: ${hit.join(',') || '—'} | mở: ${opened}`;
      log(row);
      if (hit.length || !opened) bad.push(row);
    }
    expect(bad).toEqual([]);
    await ctx.close();
  });
}

// Bản thử 3D dùng chung TouchControls: nút Dừng cũng phải dừng hẳn, không bắn vào «Chơi cùng».
test('cảm ứng 667×375 · 3D: chạm Dừng mở màn Dừng, không dính nút bên dưới', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, baseURL: baseURL! });
  const page = await ctx.newPage();
  await newGameByKeyboard(page, 'Bao'); // tạo bản lưu ở 2D rồi tải lại bản 3D (__mca không có ở 3D)
  await waitForMaze(page);
  await page.goto('/?res=1&r3d=cel');
  await page.getByTestId('continue').first().tap();
  await expect(page.getByTestId('touch-pause')).toBeVisible({ timeout: 90_000 });
  const cdp = await ctx.newCDPSession(page);
  await listen(page);
  for (const ms of HOLDS) {
    const p = await center(page, 'touch-pause');
    await touch(page, cdp, p.x, p.y, ms);
    await page.waitForTimeout(700);
    expect(await clicks(page), `giữ ${ms}`).toEqual([]);
    await expect(page.getByTestId('pause-bar')).toBeVisible();
    const r = await center(page, 'resume');
    await touch(page, cdp, r.x, r.y, 0);
    await expect(page.getByTestId('pause-bar')).toHaveCount(0);
    await clicks(page);
  }
  await ctx.close();
});
