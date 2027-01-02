// TECH-103 N14 · US-103-XE-MO: «Xe Mỏ Hộ Tống» trên trình duyệt — một máy, hai máy, tải lại, vào giữa, đổi chủ, đứt lúc xong, máy bản cũ.
// Chạy: PW_PORT=5412 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/coop_mine_103.spec.ts ; ảnh: SHOTS=<thư mục>.
// Máy bản cũ (AC-103M-3-7): git archive <tag> src index.html vite.config.ts tsconfig.json package.json tools | tar -x -C <thư mục>, liên kết
// node_modules và public vào đó, rồi OLD096_SRC=<thư mục v0.9.6> OLD102_SRC=<thư mục v1.0.2>. Thiếu biến nào thì ca đó BỎ QUA (không đạt).
import { spawn, type ChildProcess } from 'node:child_process';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { goalText, choose, closeDialogue, escort, inMatch, mineTeam, objs, openRegions, progress, purse, rewarded, rolesDone, turnOn, use, view, calm, closeZoom, listen, openZoom, said, zoneTeam, zoomFits } from './coop103';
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
  // K-260101-405: lần rung trước phải xong rồi mới đo lần sau (máy chậm thì nhịp rung 360 ms kéo dài hơn 800 ms chờ ở trên).
  const shakeState = () =>
    B.page.evaluate((id) => {
      const m = window.__mca!.maze() as any;
      const img = m.levelView.questImgs.get(id);
      const o = m.world.questObjects.find((x: any) => x.id === id);
      return { offset: img.x - (o.tx + 0.5) * 64, tweening: m.tweens.isTweening(img), fps: Math.round(m.game.loop.actualFps * 10) / 10 };
    }, sw!.id);
  console.log(`[M-2-1] khách, ngay trước khi đo «giảm chuyển động»: ${JSON.stringify(await shakeState())}`);
  await expect.poll(async () => (await shakeState()).tweening, { timeout: 120_000 }).toBe(false);
  await watchShake(B.page, sw!.id);
  await use(A.page, B.page, 1, sw!.id);
  await B.page.waitForTimeout(800);
  console.log(`[M-2-1] khách, giảm chuyển động: lệch lớn nhất ${await shaken(B.page)} px; sau đó ${JSON.stringify(await shakeState())}`);
  expect(await shaken(B.page), 'giảm chuyển động: không rung').toBe(0);
  await use(A.page, A.page, 0, wt!.id);
  expect((await view(A.page)).done).toEqual([]);

  // AC-103M-2-2: mới xong một ghi, cả đội đứng cạnh xe → xe đứng yên, khung mục tiêu chỉ hai việc đang mở.
  await turnOn(A.page, A.page, 0, sw!.id);
  const cart = (await view(A.page)).cart!;
  for (const seat of [0, 1]) await A.page.evaluate(([s, x, y]) => window.__mca!.partyMove(s!, x!, y!), [seat, Math.floor(cart[0] / 64) + 2, Math.floor(cart[1] / 64)] as const);
  await A.page.waitForTimeout(3000);
  expect((await view(A.page)).cart).toEqual(cart);
  await expect.poll(() => goalText(B.page)).toContain('ghi đường ray · 1/2');
  expect(await goalText(B.page)).toContain('Canh đường ray');
  expect(await goalText(B.page)).not.toContain('Hộ tống');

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

// ---- K-260101-354 · TC-103-NHIEM-VU-DOI v1.03: 9 ca «Phải viết (e2e)» của Xe Mỏ (M4-103 v1.05 mục 4.2). ----
const MINE_NAME = 'Xe Mỏ Hộ Tống';
const MINE_LINE = 'Bạn mở đường ray, bạn canh đường, rồi cùng đưa xe đi!';
const MINE_ARTS = ['coop_mine_step_1', 'coop_mine_step_2', 'coop_mine_step_3'];
/** Thẻ «Hai Đèn» của bản trước thay đổi (`modes.json` ở 1.0.2, 258d9bb7). */
const LAMPS = { name: 'Hai Đèn', line: 'Một bạn giữ công tắc, bạn kia thắp ba ngọn đèn.', arts: ['coop_step_1', 'coop_step_2', 'coop_step_3'] };
const SA = '&sa=0,59,21,59';
const host = (browser: Browser, extra = '') => player(browser, 'Bơ', { query: `&coop${extra}`, setup: openRegions });

for (const muted of [false, true])
  test(muted ? 'TC-103M-1-6-2: tắt tiếng — không có tiếng, tên và câu vẫn in đủ' : 'TC-103M-1-6-1: chạm ba hình ra đúng hình Xe Mỏ, đọc tên trước câu sau', async ({ browser }) => {
    const A = await host(browser, SA);
    await create(A.page);
    if (muted) await A.page.evaluate(() => window.__mca!.app.updateSettings({ muted: true }));
    await listen(A.page);
    await choose(A.page, 'crystal_mine');
    for (const size of muted ? [SMALL] : [SMALL, BIG]) {
      await A.page.setViewportSize(size);
      const z = await openZoom(A.page);
      expect(z.name).toContain(MINE_NAME);
      expect(z.text).toContain(MINE_LINE);
      expect(z.arts).toEqual(MINE_ARTS);
      expect(z.cards, 'không thẻ to').toBe(0);
      await zoomFits(A.page);
      await listen(A.page);
      await A.page.getByTestId('mode-say').last().tap({ force: true });
      if (muted) {
        await A.page.waitForTimeout(1500);
        expect((await said(A.page)).filter(([, ok]) => ok), 'không có tiếng').toEqual([]);
        await expect(A.page.getByTestId('mode-say').last()).toHaveText('🔇');
      } else await expect.poll(async () => (await said(A.page)).filter(([, ok]) => ok).map(([t]) => t).slice(0, 2), { timeout: 30_000 }).toEqual([MINE_NAME, MINE_LINE]);
      await shot(A.page, `k354_M-1-6-${muted ? 2 : 1}`);
      await closeZoom(A.page);
    }
    expect(A.errors).toEqual([]);
  });

test('TC-103M-1-6-3: đổi Rừng → Mỏ → Rừng, «Hai Đèn» giữ hình, tên, câu, tiếng như cũ', async ({ browser }) => {
  const A = await host(browser);
  await create(A.page);
  const look = async (region: string, tag: string, lines: string[]) => {
    await choose(A.page, region);
    await listen(A.page);
    const z = await openZoom(A.page);
    await listen(A.page);
    await A.page.getByTestId('mode-say').last().tap();
    // «Hai Đèn» chỉ có một câu; nhiệm vụ đội khác đọc tên rồi câu.
    await expect.poll(async () => (await said(A.page)).filter(([, ok]) => ok).map(([t]) => t), { timeout: 30_000 }).toEqual(lines);
    const voice = (await said(A.page)).map(([t]) => t);
    await shot(A.page, `k354_M-1-6-3_${tag}`);
    await closeZoom(A.page);
    return { ...z, voice };
  };
  const first = await look('forest', 'rung1', [LAMPS.line]);
  expect(first.name).toContain(LAMPS.name);
  expect(first.text).toContain(LAMPS.line);
  expect(first.arts).toEqual(LAMPS.arts);
  const mine = await look('crystal_mine', 'mo', [MINE_NAME, MINE_LINE]);
  expect(mine.arts).toEqual(MINE_ARTS);
  const again = await look('forest', 'rung2', [LAMPS.line]);
  expect(again).toEqual(first);
  expect(`${again.name} ${again.text} ${again.voice.join(' ')}`).not.toMatch(/Xe Mỏ|đường ray/);
  expect(A.errors).toEqual([]);
});

/** Theo dõi rung / chớp màn ở mọi khung hình của máy này. */
const watchCamera = (p: Page) =>
  p.evaluate(() => {
    const w = window as any;
    w.__cam = { frames: 0, shake: 0, flash: 0 };
    const tick = () => {
      for (const s of [window.__mca!.maze() as any, window.__mca!.hud() as any]) {
        const c = s?.cameras?.main;
        if (c?.shakeEffect.isRunning) w.__cam.shake++;
        if (c?.flashEffect.isRunning) w.__cam.flash++;
      }
      w.__cam.frames++;
      requestAnimationFrame(tick);
    };
    tick();
  });
const camera = (p: Page) => p.evaluate(() => (window as any).__cam as { frames: number; shake: number; flash: number });
const look = (p: Page, id: string) =>
  p.evaluate((i) => {
    const img = (window.__mca!.maze() as any).levelView.questImgs.get(i);
    return img ? `${img.texture.key}/${img.frame.name}` : 'mất';
  }, id);

test('TC-103M-2-10-1: giảm chuyển động — gạt ghi, qua ga, xong không rung, không chớp; vật đã bật đổi hình', async ({ browser }) => {
  const { team } = await mineTeam(browser, 2);
  const [A, B] = team as [P, P];
  for (const p of team) {
    await p.page.evaluate(() => window.__mca!.app.updateSettings({ reduceMotion: true }));
    await watchCamera(p.page);
  }
  const before = await purse(A.page);
  const things = [...(await objs(A.page, 's1')), ...(await objs(A.page, 's2'))];
  const off = await Promise.all(things.map((o) => look(B.page, o.id)));
  await shot(B.page, 'k354_M-2-10_truoc-gat');
  await rolesDone(A.page, B.page);
  for (const [i, o] of things.entries()) await expect.poll(() => look(B.page, o.id), { message: `vật ${o.id} đổi hình` }).not.toBe(off[i]);
  await shot(B.page, 'k354_M-2-10_da-gat');
  await escort(A.page, 1);
  await shot(B.page, 'k354_M-2-10_qua-ga');
  await escort(A.page, 3);
  await rewarded(A.page, before);
  await shot(B.page, 'k354_M-2-10_xong');
  for (const p of team) {
    const c = await camera(p.page);
    expect(c.frames).toBeGreaterThan(30);
    expect({ shake: c.shake, flash: c.flash }).toEqual({ shake: 0, flash: 0 });
  }
  expect(errorsOf(A, B)).toEqual([]);
});

const bag = (p: Page) => p.evaluate(() => {
  const app = window.__mca!.app as any;
  return app.service.view(app.store.get().charId).items.size as number;
});
const rejoin = async (p: Page) => {
  await p.goto(lobbyUrl());
  await p.getByTestId('net-pick-lan').click();
  await p.getByTestId('lobby-rejoin').click();
};

test('TC-103M-3-6-1: tải lại trang lúc hộ tống → đúng ghế, đúng tiến độ, vàng và đồ không mất', async ({ browser }) => {
  const { team } = await mineTeam(browser, 2);
  const [A, B] = team as [P, P];
  await rolesDone(A.page, B.page);
  await escort(A.page, 1);
  await expect.poll(() => progress(B.page, 's3'), { timeout: 30_000 }).toBe(1);
  const had = { ...(await purse(B.page)), items: await bag(B.page) };
  const kept = await view(A.page);
  await rejoin(B.page);
  await inMatch(B.page);
  expect((await view(B.page)).seat).toBe(1);
  await expect.poll(async () => [(await view(B.page)).q, (await view(B.page)).done], { timeout: 30_000 }).toEqual([kept.q, kept.done]);
  const [a, b] = [(await view(A.page)).cart!, (await view(B.page)).cart!];
  expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(64);
  const now = { ...(await purse(B.page)), items: await bag(B.page) };
  expect(now.gold).toBe(had.gold);
  expect(now.items).toBeGreaterThanOrEqual(had.items);
  await escort(A.page, 3);
  await rewarded(B.page, had);
  expect(errorsOf(A)).toEqual([]);
});

/** Bấm hết hộp thoại kết truyện (nếu đang hiện). */
const finishTalk = async (p: Page) => {
  const next = p.getByTestId('story-next');
  for (let i = 0; i < 20 && (await next.isVisible()); i++) {
    if (i === 0) await shot(p, 'k405_B-3-5_thoai-de-man-thang');
    await next.click();
    await p.waitForTimeout(300);
  }
  await expect(next).toHaveCount(0);
};

test('TC-103B-3-5: bé vào giữa ván rồi tải lại đúng lúc xong → không nhận lượt đó; lượt sau nhận đủ', async ({ browser }) => {
  const { team, code } = await mineTeam(browser, 2);
  const [A, B] = team as [P, P];
  const C = await player(browser, 'Kem', { query: '&coop' });
  await join(C.page, code);
  await A.page.locator('[data-testid^="party-invite-"]').tap({ timeout: 60_000 });
  await C.page.getByTestId('req-accept').tap();
  await inMatch(C.page);
  await calm(A.page);
  const before = await purse(C.page);
  await rolesDone(A.page, B.page);
  await escort(A.page, 2);
  await C.page.evaluate(() => window.__mca!.partyDrop(60_000));
  await escort(A.page, 3);
  await rewarded(B.page, { ...before, gold: 0 });
  await rejoin(C.page);
  await C.page.waitForTimeout(8000);
  expect((await purse(C.page)).done, 'không nhận lượt đó').toBe(false);
  expect((await purse(C.page)).gold).toBe(before.gold);
  // Lượt sau: đội trưởng bấm 🔁 trên màn thắng → cả phòng vào ván Xe Mỏ mới. K-260101-405: đội đủ cờ thì «Về làng» đưa CẢ ĐỘI vào làng chung
  // (K-251227-223), không còn đường về phòng chờ như bản bài cũ.
  await win(A.page);
  // K-260101-433: còn hộp thoại thì bảng thắng chờ sau.
  for (const p of [A, B]) {
    await expect(p.page.getByTestId('victory').or(p.page.getByTestId('story-next'))).toBeVisible({ timeout: 90_000 });
    await finishTalk(p.page);
    await expect(p.page.getByTestId('victory')).toBeVisible();
  }
  await A.page.getByTestId('replay').click();
  for (const p of [A, B, C]) {
    await inMatch(p.page);
    await expect.poll(async () => (await view(p.page)).q['s3']?.[0], { timeout: 60_000 }).toBe(0);
  }
  await calm(A.page);
  await rolesDone(A.page, B.page);
  await escort(A.page, 3);
  await rewarded(C.page, before);
  expect(errorsOf(A, B)).toEqual([]);
});

const roleMark = (p: Page) => p.getByTestId('role-mark');

test('TC-103X-S-3: 🚀 phòng 3 trang → cùng vào, đúng 3 dấu vai, cùng mã màn', async ({ browser }) => {
  const { team } = await mineTeam(browser, 3);
  for (const [i, p] of team.entries()) {
    await expect(roleMark(p.page)).toHaveCount(1, { timeout: 30_000 });
    await expect(roleMark(p.page)).toHaveAttribute('data-role', i % 2 ? 'guard' : 'guide');
  }
  const ids = await Promise.all(team.map(async (p) => (await view(p.page)).level));
  expect(new Set(ids).size).toBe(1);
  expect(ids[0]).toContain('s=coop_mine');
  expect((await Promise.all(team.map(async (p) => (await view(p.page)).seat)))).toEqual([0, 1, 2]);
  await shot(team[2]!.page, 'k354_X-S-3_ghe3');
  expect(errorsOf(...team)).toEqual([]);
});

for (const [story, region] of [['coop_mine', 'crystal_mine'], ['coop_forest', 'forest']] as const)
  for (const n of [4, 5, 6])
    test(`TC-103X-S-6: 🚀 phòng ${n} trang (${story}) → cùng vào, 0 bé chờ${n === 6 ? '; bé thứ 7 không vào' : ''}`, async ({ browser }) => {
      const { team, code } = await zoneTeam(browser, region, n, { query: '&party=6' });
      const views = await Promise.all(team.map((p) => view(p.page)));
      expect(views.map((v) => v.seat)).toEqual(team.map((_, i) => i));
      expect(new Set(views.map((v) => v.level)).size).toBe(1);
      expect(views[0]!.level).toContain(`s=${story}`);
      expect(views[0]!.heroes).toHaveLength(n);
      for (const p of team) await expect(p.page.getByTestId('lobby-waiting')).toHaveCount(0);
      if (n === 6) {
        const G = await player(browser, 'Ti', { query: '&coop&party=6' });
        const card = G.page.getByTestId(`room-card-${code}`);
        if (await card.isVisible()) await card.click({ force: true });
        await G.page.waitForTimeout(5000);
        expect(await G.page.evaluate(() => !!window.__mca!.party())).toBe(false);
        expect((await view(team[0]!.page)).heroes).toHaveLength(6);
        await shot(G.page, `k354_X-S-6_be-thu-7_${story}`);
      }
      await shot(team[n - 1]!.page, `k354_X-S-6_${story}_${n}be`);
      expect(errorsOf(...team)).toEqual([]);
    });

test('TC-103X-C-R: bé tải lại đúng lúc đang đếm → vào đúng ván đội hoặc chờ, không tự đổi trò', async ({ browser }) => {
  const opt = { query: '&coop', count: true };
  const A = await player(browser, 'Bơ', { ...opt, setup: openRegions });
  const B = await player(browser, 'Sữa', opt);
  await join(B.page, await create(A.page));
  await choose(A.page, 'crystal_mine');
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 30_000 });
  await A.page.getByTestId('lobby-start').tap();
  await B.page.waitForTimeout(500);
  await B.page.goto(`/?res=1&lobby&coop&lan=127.0.0.1:${relay.port}`);
  await B.page.getByTestId('net-pick-lan').click();
  await B.page.getByTestId('lobby-rejoin').click({ timeout: 30_000 });
  await A.page.waitForTimeout(8000);
  const state = async (p: Page) =>
    p.evaluate(() => {
      const m = window.__mca!.party() ? (window.__mca!.maze() as any)?.world.level.id : null;
      return { level: m as string | null, pick: document.querySelector('[data-testid="lobby-pick"], [data-testid="lobby-follow"]')?.textContent ?? '', waiting: !!document.querySelector('[data-testid="lobby-waiting"]') };
    });
  const [a, b] = [await state(A.page), await state(B.page)];
  console.log('[X-C-R]', JSON.stringify({ a, b }));
  await shot(B.page, 'k354_X-C-R_khach');
  if (a.level) expect(a.level).toContain('s=coop_mine');
  else expect(a.pick).toContain(MINE_NAME);
  if (b.level) expect(b.level).toBe(a.level);
  else expect(b.waiting || b.pick.includes(MINE_NAME), 'chờ, hoặc ở phòng với đúng Xe Mỏ').toBe(true);
  expect(errorsOf(A)).toEqual([]);
});
