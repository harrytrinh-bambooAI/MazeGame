// TECH-103 N14 · US-103-XE-MO: «Xe Mỏ Hộ Tống» trên trình duyệt — một máy, hai máy, tải lại, vào giữa, đổi chủ, đứt lúc xong, máy bản cũ.
// Chạy: PW_PORT=5412 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/coop_mine_103.spec.ts ; ảnh: SHOTS=<thư mục>.
// Máy bản cũ (AC-103M-3-7): git archive <tag> src index.html vite.config.ts tsconfig.json package.json tools | tar -x -C <thư mục>, liên kết
// node_modules và public vào đó, rồi OLD096_SRC=<thư mục v0.9.6> OLD102_SRC=<thư mục v1.0.2>. Thiếu biến nào thì ca đó BỎ QUA (không đạt).
import { spawn, type ChildProcess } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';
import { choose, closeDialogue, escort, inMatch, mineTeam, objs, openRegions, progress, purse, rewarded, rolesDone, turnOn, use, view, calm } from './coop103';
import { skipTutorials, newGameByKeyboard } from './helpers';
import { BIG, SMALL, closeAll, create, join, pick, player, relay, shot, startRelay, stopRelay, win, type P } from './lobby102';

/* eslint-disable @typescript-eslint/no-explicit-any */
test.use({ trace: 'off', video: 'off' });
test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);
test.beforeEach(() => test.setTimeout(900_000));

const errorsOf = (...ps: P[]) => ps.flatMap((p) => p.errors);
const lobbyUrl = () => `/?res=1&lobby&coop&nocount&lan=127.0.0.1:${relay.port}`;
const role = (p: Page) => p.evaluate(() => window.__mca!.party()?.role);

async function solo(page: Page, query: string) {
  await skipTutorials(page);
  await newGameByKeyboard(page, 'Bơ', { query });
  await openRegions(page);
  await page.evaluate(async () => {
    await window.__mca!.app.endMaze();
    window.__mca!.app.openJourneys('crystal_mine');
  });
  await page.getByTestId('journey-side').click();
}

test.describe('một máy', () => {
  test.use({ viewport: SMALL, hasTouch: true, isMobile: true });

  test('AC-103M-1-1: bảng nhiệm vụ Mỏ có thẻ Xe Mỏ, hình trước, 🎁 không số, ≥ 44 px', async ({ page }) => {
    await solo(page, '&coop');
    const row = page.getByTestId('story-start-coop_mine');
    await expect(row).toContainText('Xe Mỏ Hộ Tống');
    await expect.poll(() => row.locator('.mp-pic img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    expect((await row.locator('.mp-pic').boundingBox())!.x).toBeLessThan((await row.locator('.jn-rt').boundingBox())!.x);
    await expect(row.getByTestId('coop-gift')).toHaveText('🎁');
    expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shot(page, 'n14_the-nhiem-vu');
  });

  test('FC-103M-1-5: cờ coop tắt thì không thấy Xe Mỏ', async ({ page }) => {
    await solo(page, '');
    await expect(page.getByTestId('journey-side-panel')).toBeVisible();
    await expect(page.getByTestId('story-start-coop_mine')).toHaveCount(0);
  });

  test('AC-103M-2-5: một bé mở từ bảng nhiệm vụ, làm lần lượt tới ga cuối, nhận thưởng', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await solo(page, '&coop');
    await page.getByTestId('story-start-coop_mine').click();
    await closeDialogue(page);
    await page.waitForFunction(() => (window.__mca?.maze() as any)?.world.level.id.includes('s=coop_mine'), undefined, { timeout: 180_000 });
    await page.evaluate(() => window.__mca!.god(true));
    const before = await purse(page);
    for (const o of [...(await objs(page, 's1')), ...(await objs(page, 's2'))]) await turnOn(page, page, 0, o.id);
    expect((await view(page)).heroes).toHaveLength(1);
    await escort(page, 3);
    await rewarded(page, before);
    expect(errors).toEqual([]);
  });
});

test('AC-103M-1-2, 1-3: chọn vùng Mỏ thấy ở hai máy; đội trưởng chưa mở Mỏ thì không có nút', async ({ browser }) => {
  const A = await player(browser, 'Bơ', { query: '&coop', setup: openRegions });
  const B = await player(browser, 'Sữa', { query: '&coop' });
  await join(B.page, await create(A.page));
  await choose(A.page, 'crystal_mine');
  await expect(A.page.getByTestId('lobby-pick')).toContainText('Xe Mỏ Hộ Tống');
  await expect(B.page.getByTestId('lobby-follow')).toContainText('Xe Mỏ Hộ Tống');
  await expect(B.page.getByTestId('lobby-place')).toHaveCount(0);
  for (const size of [SMALL, BIG]) {
    await A.page.setViewportSize(size);
    expect(await A.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
    await shot(A.page, 'n14_chon-vung');
  }
  expect(errorsOf(A, B)).toEqual([]);
  await closeAll({ browser });
  const C = await player(browser, 'Kem', { query: '&coop' });
  await create(C.page);
  await pick(C.page, 'coop');
  await expect(C.page.getByTestId('lobby-pick')).toContainText('Hai Đèn');
  await expect(C.page.getByTestId('lobby-place')).toHaveCount(0);
  await expect(C.page.locator('.lobby')).not.toContainText(/sắp có/i);
  expect(errorsOf(C)).toEqual([]);
});

/** Ghi độ lệch ngang lớn nhất của hình vật `id` ở máy này kể từ lúc gọi. */
const watchShake = (p: Page, id: string) =>
  p.evaluate((i) => {
    const img = (window.__mca!.maze() as any).levelView.questImgs.get(i);
    const w = window as any;
    const home = img.x;
    const run = (w.__shakeRun = (w.__shakeRun ?? 0) + 1);
    w.__shake = 0;
    const tick = () => {
      w.__shake = Math.max(w.__shake, Math.abs(img.x - home));
      if (w.__shakeRun === run) requestAnimationFrame(tick);
    };
    tick();
  }, id);
const shaken = (p: Page) => p.evaluate(() => (window as any).__shake as number);

test('AC-103M-2-1, 2-2, 1-4: sai vai thì vật rung ở máy bé đó; xe đứng yên; khách chưa mở Mỏ vẫn làm và nhận thưởng', async ({ browser }) => {
  const { team } = await mineTeam(browser, 2);
  const [A, B] = team as [P, P];
  const before = await purse(B.page);
  expect(before.regions).not.toContain('crystal_mine');
  const [sw, sw2] = await objs(A.page, 's1');
  const [wt] = await objs(A.page, 's2');
  for (const p of team) await p.page.evaluate(() => window.__mca!.app.updateSettings({ reduceMotion: false }));

  await watchShake(B.page, sw!.id);
  await watchShake(A.page, sw!.id);
  await use(A.page, B.page, 1, sw!.id);
  await B.page.waitForTimeout(800);
  expect(await shaken(B.page), 'máy của bé sai vai rung').toBeGreaterThan(0);
  expect(await shaken(A.page), 'máy bạn đứng yên').toBe(0);
  expect((await view(A.page)).done).not.toContain(sw!.id);

  await B.page.evaluate(() => window.__mca!.app.updateSettings({ reduceMotion: true }));
  await watchShake(B.page, sw!.id);
  await use(A.page, B.page, 1, sw!.id);
  await B.page.waitForTimeout(800);
  expect(await shaken(B.page), 'giảm chuyển động: không rung').toBe(0);
  await use(A.page, A.page, 0, wt!.id);
  expect((await view(A.page)).done).toEqual([]);

  // AC-103M-2-2: mới xong một ghi, cả đội đứng cạnh xe → xe đứng yên, khung mục tiêu chỉ hai việc đang mở.
  await turnOn(A.page, A.page, 0, sw!.id);
  const cart = (await view(A.page)).cart!;
  for (const seat of [0, 1]) await A.page.evaluate(([s, x, y]) => window.__mca!.partyMove(s!, x!, y!), [seat, Math.floor(cart[0] / 64) + 2, Math.floor(cart[1] / 64)] as const);
  await A.page.waitForTimeout(3000);
  expect((await view(A.page)).cart).toEqual(cart);
  const goal = B.page.getByTestId('touch-objective');
  await expect(goal).toHaveAttribute('aria-label', /ghi đường ray/);
  await expect(goal).toHaveAttribute('aria-label', /Canh đường ray/);
  await expect(goal).not.toHaveAttribute('aria-label', /Hộ tống/);

  // AC-103M-1-4: khách (chưa mở Mỏ) bật mốc, nhận thưởng, không được mở vùng.
  await turnOn(A.page, A.page, 0, sw2!.id);
  for (const o of await objs(A.page, 's2')) await turnOn(A.page, B.page, 1, o.id);
  await escort(A.page, 3);
  const after = await rewarded(B.page, before);
  expect(after.regions).not.toContain('crystal_mine');
  expect(errorsOf(A, B)).toEqual([]);
});

for (const size of [SMALL, BIG])
  test(`AC-103M-2-9: đang hộ tống ${size.width}×${size.height}, chừa dưới 21 px — ảnh để soát dấu vai, khung mục tiêu, xe so với cần và nút chiêu`, async ({ browser }) => {
    test.skip(!process.env['SHOTS'], 'AC này đạt bằng ảnh soát mắt: đặt SHOTS=<thư mục>');
    const { team } = await mineTeam(browser, 2, { size, query: '&sa=0,0,21,0' });
    const [A, B] = team as [P, P];
    await rolesDone(A.page, B.page);
    await escort(A.page, 1);
    for (const p of team) {
      expect(await p.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
      await expect(p.page.getByTestId('touch-objective')).toBeVisible();
    }
    await shot(A.page, 'n14_ho-tong_doi-truong');
    await shot(B.page, 'n14_ho-tong_khach');
  });

for (const moment of ['ghi và mốc dở', 'đang hộ tống', 'xe sắp tới ga cuối'] as const)
  test(`AC-103M-3-1: bạn vắng ≥ 5 s lúc ${moment} → bé còn lại làm xong`, async ({ browser }) => {
    const { team } = await mineTeam(browser, 2);
    const [A, B] = team as [P, P];
    const before = await purse(A.page);
    const [sw] = await objs(A.page, 's1');
    const [wt] = await objs(A.page, 's2');
    if (moment === 'ghi và mốc dở') {
      await turnOn(A.page, A.page, 0, sw!.id);
      await turnOn(A.page, B.page, 1, wt!.id);
    } else {
      await rolesDone(A.page, B.page);
      await escort(A.page, moment === 'đang hộ tống' ? 1 : 2);
    }
    await B.page.evaluate(() => window.__mca!.partyDrop(120_000));
    await expect.poll(async () => (await view(A.page)).heroes[1]!.removed, { timeout: 30_000 }).toBe(true);
    await A.page.waitForTimeout(6000);
    for (const o of [...(await objs(A.page, 's1')), ...(await objs(A.page, 's2'))]) await turnOn(A.page, A.page, 0, o.id);
    await escort(A.page, 3);
    await rewarded(A.page, before);
    expect(errorsOf(A)).toEqual([]);
  });

test('AC-103M-3-3, 3-6: đứt mạng rồi tải lại giữa ván → đúng ghế, bước đã hạ một người giữ dạng đó, không mất vàng', async ({ browser }) => {
  const { team } = await mineTeam(browser, 2);
  const [A, B] = team as [P, P];
  const [wt] = await objs(A.page, 's2');
  await turnOn(A.page, B.page, 1, wt!.id);
  await B.page.evaluate(() => window.__mca!.partyDrop(12_000));
  await expect.poll(async () => (await view(A.page)).q['s2']![2], { timeout: 40_000 }).toBe(true);
  await expect.poll(() => B.page.evaluate(() => window.__mca!.party()?.net), { timeout: 60_000 }).toBe('ok');
  await expect.poll(async () => (await view(A.page)).heroes[1]!.removed, { timeout: 60_000 }).toBe(false);
  expect((await view(B.page)).seat).toBe(1);
  expect((await view(B.page)).q['s2']).toEqual([1, 2, true]);

  const before = await purse(B.page);
  await B.page.goto(lobbyUrl());
  await B.page.getByTestId('net-pick-lan').click();
  await B.page.getByTestId('lobby-rejoin').click();
  await inMatch(B.page);
  expect((await view(B.page)).seat).toBe(1);
  expect((await view(B.page)).q['s2']).toEqual([1, 2, true]);
  expect((await view(B.page)).done).toEqual((await view(A.page)).done);
  expect((await purse(B.page)).gold).toBe(before.gold);
  expect(errorsOf(A)).toEqual([]);
});

test('AC-103M-3-4: bé mới vào giữa ván thấy đúng ghi, mốc, xe; ghế 3 mang vai Dẫn Đường', async ({ browser }) => {
  const { team, code } = await mineTeam(browser, 2);
  const [A, B] = team as [P, P];
  const C = await player(browser, 'Kem', { query: '&coop' });
  const [sw, sw2] = await objs(A.page, 's1');
  await turnOn(A.page, A.page, 0, sw!.id);
  for (const o of await objs(A.page, 's2')) await turnOn(A.page, B.page, 1, o.id);
  await join(C.page, code);
  await A.page.locator('[data-testid^="party-invite-"]').tap({ timeout: 60_000 });
  await C.page.getByTestId('req-accept').tap();
  await inMatch(C.page);
  await calm(A.page);
  expect((await view(C.page)).seat).toBe(2);
  expect((await view(C.page)).done).toEqual((await view(A.page)).done);
  await turnOn(A.page, C.page, 2, sw2!.id);
  await escort(A.page, 1);
  await expect.poll(() => progress(C.page, 's3'), { timeout: 30_000 }).toBe(1);
  const [a, c] = [(await view(A.page)).cart!, (await view(C.page)).cart!];
  expect(Math.hypot(a[0] - c[0], a[1] - c[1])).toBeLessThan(64);
  expect(errorsOf(A, B, C)).toEqual([]);
});

test('AC-103M-3-5, 4-2: đội trưởng rời giữa ván → tiến độ, xe, dạng một người giữ nguyên; đổi chủ sau khi nhận không nhận thêm', async ({ browser }) => {
  const { team } = await mineTeam(browser, 3);
  const [A, B, C] = team as [P, P, P];
  const [wt] = await objs(A.page, 's2');
  await turnOn(A.page, B.page, 1, wt!.id);
  await B.page.evaluate(() => window.__mca!.partyDrop(12_000));
  await expect.poll(async () => (await view(A.page)).q['s2']![2], { timeout: 40_000 }).toBe(true);
  await expect.poll(async () => (await view(A.page)).heroes[1]!.removed, { timeout: 60_000 }).toBe(false);
  for (const o of [...(await objs(A.page, 's1')), ...(await objs(A.page, 's2'))]) await turnOn(A.page, A.page, 0, o.id);
  await escort(A.page, 1);
  const kept = await view(A.page);
  await A.page.context().close();
  await expect.poll(async () => [await role(B.page), await role(C.page)].filter((r) => r === 'host').length, { timeout: 90_000 }).toBe(1);
  const [H, R] = (await role(B.page)) === 'host' ? [B.page, C.page] : [C.page, B.page];
  await calm(H);
  const now = await view(H);
  expect([now.q, now.done]).toEqual([kept.q, kept.done]);
  expect(Math.hypot(now.cart![0] - kept.cart![0], now.cart![1] - kept.cart![1])).toBeLessThan(64);
  const before = await purse(R);
  await escort(H, 3);
  const after = await rewarded(R, before);
  await H.context().close();
  await expect.poll(() => role(R), { timeout: 90_000 }).toBe('host');
  await R.waitForTimeout(5000);
  expect((await purse(R)).gold).toBe(after.gold);
  expect(errorsOf(B, C)).toEqual([]);
});

test('AC-103M-4-2: tải lại ở màn thắng, mở thêm tab, chơi lại → không nhận thêm; màn thắng vẫn hiện', async ({ browser }) => {
  const { team } = await mineTeam(browser, 2);
  const [A, B] = team as [P, P];
  const before = await purse(B.page);
  await rolesDone(A.page, B.page);
  await escort(A.page, 3);
  await rewarded(B.page, before);
  await expect.poll(async () => (await purse(A.page)).done, { timeout: 60_000 }).toBe(true);
  await win(A.page);
  await expect(B.page.getByTestId('victory')).toBeVisible({ timeout: 90_000 });
  const got = await purse(B.page);
  await B.page.reload();
  await B.page.waitForFunction(() => !!window.__mca?.app.store);
  const tab = await B.page.context().newPage();
  await tab.goto('/?res=1');
  await tab.waitForTimeout(5000);
  await B.page.goto('/?res=1');
  await B.page.waitForFunction(() => !!window.__mca?.app.character, undefined, { timeout: 90_000 });
  expect((await purse(B.page)).gold).toBe(got.gold);

  // Chơi lại (một mình, từ bảng nhiệm vụ): làm đủ tới ga cuối, không thêm vàng, màn thắng vẫn hiện.
  await A.page.getByTestId('victory-village').click();
  await A.page.waitForFunction(() => window.__mca!.app.store.get().screen === 'playing', undefined, { timeout: 90_000 });
  const paid = await purse(A.page);
  await A.page.evaluate(() => window.__mca!.app.openJourneys('crystal_mine'));
  await A.page.getByTestId('journey-side').click();
  await A.page.getByTestId('story-start-coop_mine').click();
  await closeDialogue(A.page);
  await A.page.waitForFunction(() => (window.__mca?.maze() as any)?.world.level.id.includes('s=coop_mine'), undefined, { timeout: 180_000 });
  await A.page.evaluate(() => window.__mca!.god(true));
  for (const o of [...(await objs(A.page, 's1')), ...(await objs(A.page, 's2'))]) await turnOn(A.page, A.page, 0, o.id);
  await escort(A.page, 3);
  await A.page.waitForTimeout(5000);
  expect((await purse(A.page)).gold).toBe(paid.gold);
  await A.page.evaluate(() => window.__mca!.maze()!.world.emit({ type: 'exitReached' } as never));
  await expect(A.page.getByTestId('victory')).toBeVisible({ timeout: 90_000 });
});

test('AC-103M-4-3: khách đứt mạng đúng lúc xong, nối lại trong 150 s → nhận một lần', async ({ browser }) => {
  const { team } = await mineTeam(browser, 2);
  const [A, B] = team as [P, P];
  const before = await purse(B.page);
  await rolesDone(A.page, B.page);
  await escort(A.page, 2);
  await B.page.evaluate(() => window.__mca!.partyDrop(30_000));
  await escort(A.page, 3);
  expect((await purse(B.page)).done).toBe(false);
  const after = await rewarded(B.page, before);
  await B.page.waitForTimeout(5000);
  expect((await purse(B.page)).gold).toBe(after.gold);
  expect(errorsOf(A)).toEqual([]);
});

for (const [ver, env, port] of [['0.9.6', 'OLD096_SRC', 5481], ['1.0.2', 'OLD102_SRC', 5482]] as const)
  test.describe(`máy ${ver} thật`, () => {
    const dir = process.env[env] ?? '';
    const base = `http://localhost:${port}`;
    test.skip(!dir, `đặt ${env} = thư mục nguồn v${ver}`);
    let vite: ChildProcess | undefined;
    test.beforeAll(async () => {
      if (!dir) return;
      vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: dir, env: { ...process.env, VITE_LAN: '1' }, stdio: 'ignore' });
      for (let i = 0; i < 120; i++) {
        if (await fetch(base).then((r) => r.ok, () => false)) return;
        await new Promise((r) => setTimeout(r, 500));
      }
      throw new Error(`bản ${ver} không mở được`);
    });
    test.afterAll(() => {
      vite?.kill();
    });
    // Bản cũ chạy từ thư mục tạm: Vite chặn (403) tệp qua liên kết, bỏ đúng loại lỗi đó ở máy cũ.
    const own = (p: P) => p.errors.filter((e) => !e.includes('status of 403'));

    test('AC-103M-3-7: trước ván 🚀 mờ 🔒 + 🔒🔄', async ({ browser }) => {
      const A = await player(browser, 'Bơ', { query: '&coop', setup: openRegions });
      const B = await player(browser, 'Sữa', { base, query: '&coop' });
      await join(B.page, await create(A.page));
      await choose(A.page, 'crystal_mine');
      await expect(A.page.getByTestId('lobby-pick')).toContainText('Xe Mỏ Hộ Tống');
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'true');
      await expect(A.page.getByTestId('member-mode-lock-1')).toHaveText('🔒🔄');
      await shot(A.page, `n14_may-${ver}_truoc-van`);
      expect([...A.errors, ...own(B)]).toEqual([]);
    });

    test('AC-103M-3-7: xin vào giữa ván thì đứng ngoài, ván không đổi', async ({ browser }) => {
      const { team, code } = await mineTeam(browser, 2);
      const [A, B] = team as [P, P];
      const C = await player(browser, 'Kem', { base, query: '&coop' });
      const snap = async () => [(await view(A.page)).level, (await view(A.page)).heroes.length, (await view(A.page)).q];
      const before = await snap();
      await join(C.page, code);
      await C.page.waitForTimeout(10_000);
      await expect(A.page.locator('[data-testid^="party-invite-"]')).toHaveCount(0);
      expect(await C.page.evaluate(() => !!(window as any).__mca.party())).toBe(false);
      await expect(C.page.getByTestId('lobby-waiting')).toBeVisible();
      expect(await snap()).toEqual(before);
      await shot(C.page, `n14_may-${ver}_giua-van`);
      expect([...A.errors, ...B.errors, ...own(C)]).toEqual([]);
    });
  });
