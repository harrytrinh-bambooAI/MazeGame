// TECH-103 N15 · US-103-NHIEM-VU-DOI-3-VUNG: «Cầu Gãy», «Tường Đổi Chỗ», «Gương Nhật Nguyệt» trên trình duyệt. Khuôn như N14 (`coop103.ts`).
// Chạy: PW_PORT=5412 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/coop_zones_103.spec.ts ; ảnh: SHOTS=<thư mục>.
// Máy bản cũ (AC-103N-3-7): OLD096_SRC, OLD102_SRC (cách dựng ở đầu coop_mine_103.spec.ts). Thiếu biến nào thì ca đó BỎ QUA (không đạt).
import { spawn, type ChildProcess } from 'node:child_process';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { goalText, ZONES, calm, choose, closeDialogue, doStep, finishZone, inMatch, openRegions, progress, pullDiscs, purse, rewarded, turnOn, view, zoneObjs, zoneTeam, closeZoom, listen, openZoom, said, zoomFits, type Zone } from './coop103';
import { newGameByKeyboard, skipTutorials } from './helpers';
import { BIG, SMALL, closeAll, create, join, player, relay, shot, startRelay, stopRelay, win, type P } from './lobby102';

/* eslint-disable @typescript-eslint/no-explicit-any */
test.use({ trace: 'off', video: 'off' });
test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);
test.beforeEach(() => test.setTimeout(900_000));

const [SWAMP, , CASTLE] = ZONES;
const errorsOf = (...ps: P[]) => ps.flatMap((p) => p.errors);
const role = (p: Page) => p.evaluate(() => window.__mca!.party()?.role);
const noScroll = (p: Page) => p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.body.scrollHeight <= innerHeight + 1);
const inZone = (p: Page, z: Zone) => p.waitForFunction((id) => (window.__mca?.maze() as any)?.world.level.id.includes(`s=${id}`), z.story, { timeout: 180_000 });
const walls = (p: Page) =>
  p.evaluate(() => ((window.__mca!.maze() as any).world.mechs.find((m: any) => m.id === 'gear').inst.walls as any[]).map((c) => [!!c.anchored, c.anchored ? c.closed : null]));
/** Nấc hiện tại của từng gương. */
const mirrors = (p: Page) => p.evaluate(() => ({ ...((window.__mca!.maze() as any).world.quests.find((q: any) => q.id === 's1').vals ?? {}) }));

async function solo(page: Page, z: Zone) {
  await skipTutorials(page);
  await newGameByKeyboard(page, 'Bơ', { query: '&coop' });
  await openRegions(page);
  await page.evaluate(async (r) => {
    await window.__mca!.app.endMaze();
    window.__mca!.app.openJourneys(r);
  }, z.region);
  await page.getByTestId('journey-side').click();
}
/** Từ thẻ ở bảng nhiệm vụ vào màn, không qua phòng. */
async function enterSolo(page: Page, z: Zone) {
  await page.getByTestId(`story-start-${z.story}`).click();
  await closeDialogue(page);
  await inZone(page, z);
  await page.evaluate(() => window.__mca!.god(true));
}

test.describe('một máy', () => {
  test.use({ viewport: SMALL, hasTouch: true, isMobile: true });

  for (const z of ZONES) {
    test(`AC-103N-1-1: bảng nhiệm vụ có đúng một thẻ «${z.title}», hình trước, 🎁 không số, ≥ 44 px`, async ({ page }) => {
      await solo(page, z);
      const row = page.getByTestId(`story-start-${z.story}`);
      await expect(row).toContainText(z.title);
      await expect(page.locator('[data-testid^="story-start-coop_"]')).toHaveCount(1);
      await expect.poll(() => row.locator('.mp-pic img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
      expect((await row.locator('.mp-pic').boundingBox())!.x).toBeLessThan((await row.locator('.jn-rt').boundingBox())!.x);
      await expect(row.getByTestId('coop-gift')).toHaveText('🎁');
      expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await shot(page, `n15_the_${z.story}`);
    });

    test(`AC-103N-1-4, 2-6: một bé mở «${z.title}» từ bảng nhiệm vụ, chơi hết, nhận thưởng`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await solo(page, z);
      await enterSolo(page, z);
      expect(await page.evaluate(() => !!window.__mca!.party()), 'không cần phòng').toBe(false);
      expect((await view(page)).heroes, 'không thêm bạn máy').toHaveLength(1);
      const before = await purse(page, z.story);
      await finishZone(z, [page]);
      await rewarded(page, before, z.story);
      expect(errors).toEqual([]);
    });
  }
});

test('AC-103N-1-2: hàng nút vùng tối đa 5 hình, không cuộn, khách thấy đúng lựa chọn', async ({ browser }) => {
  const A = await player(browser, 'Bơ', { query: '&coop', setup: openRegions });
  const B = await player(browser, 'Sữa', { query: '&coop' });
  await join(B.page, await create(A.page));
  for (const z of ZONES) {
    await choose(A.page, z.region);
    await expect(A.page.getByTestId('lobby-pick')).toContainText(z.title);
    await expect(B.page.getByTestId('lobby-follow')).toContainText(z.title);
  }
  await A.page.getByTestId('lobby-place').tap();
  await expect(A.page.locator('[data-testid^="lobby-region-"]')).toHaveCount(5);
  for (const size of [SMALL, BIG]) {
    await A.page.setViewportSize(size);
    expect(await noScroll(A.page)).toBe(true);
    await shot(A.page, 'n15_nam-vung');
  }
  expect(errorsOf(A, B)).toEqual([]);
});

for (const z of ZONES)
  test(`AC-103N-1-3: khách chưa mở vùng của «${z.title}» vẫn vào, làm được, nhận thưởng, không được mở vùng`, async ({ browser }) => {
    const { team } = await zoneTeam(browser, z.region, 2);
    const [A, B] = team as [P, P];
    const before = await purse(B.page, z.story);
    expect(before.regions).not.toContain(z.region);
    await finishZone(z, [A.page, B.page]);
    expect((await rewarded(B.page, before, z.story)).regions).not.toContain(z.region);
    expect(errorsOf(A, B)).toEqual([]);
  });

test('AC-103N-2-2, 2-11: Cầu Gãy hai bé — cổng quái, đèn, chốt theo thứ tự ngược; hai máy cùng tiến độ', async ({ browser }) => {
  const { team } = await zoneTeam(browser, SWAMP.region, 2);
  const [A, B] = team as [P, P];
  const before = await purse(A.page, SWAMP.story);
  for (const q of ['s3', 's2', 's1']) {
    await doStep(SWAMP, [A.page, B.page], q, q === 's1' ? 1 : 99);
    await expect.poll(async () => (await view(B.page)).q, { timeout: 15_000 }).toEqual((await view(A.page)).q);
    await expect.poll(() => goalText(B.page), { timeout: 15_000 }).toBe(await goalText(A.page));
  }
  expect(await goalText(B.page), 'chữ thật có tiến độ đèn').toContain('Thắp 3 đèn trụ · 1/3');
  expect((await purse(A.page, SWAMP.story)).done, 'còn 2 đèn thì chưa xong').toBe(false);
  await doStep(SWAMP, [A.page, B.page], 's1');
  await rewarded(A.page, before, SWAMP.story);
  expect(errorsOf(A, B)).toEqual([]);
});

test('AC-103N-2-4: Gương — hai đĩa chỉ mở sau gương, đèn, then; cùng một đĩa không xong, hai đĩa khác nhau thì xong', async ({ browser }) => {
  const { team } = await zoneTeam(browser, CASTLE.region, 2);
  const [A, B] = team as [P, P];
  const before = await purse(A.page, CASTLE.story);
  await pullDiscs(A.page, [A.page, B.page], [0, 1]);
  expect(await progress(A.page, 's4')).toBe(0);
  await doStep(CASTLE, [A.page, B.page], 's1');
  await shot(A.page, 'n15_guong-dung-ky-hieu');
  for (const q of ['s2', 's3']) await doStep(CASTLE, [A.page, B.page], q);
  await pullDiscs(A.page, [A.page, B.page], [0, 1], [0, 0]);
  await A.page.waitForTimeout(2000);
  expect(await progress(A.page, 's4')).toBeLessThan(2);
  expect((await purse(A.page, CASTLE.story)).done).toBe(false);
  await doStep(CASTLE, [A.page, B.page], 's4');
  await rewarded(A.page, before, CASTLE.story);
  expect(errorsOf(A, B)).toEqual([]);
});

type R = { x: number; y: number; w: number; h: number };
const overlap = (a: R, b: R) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** Khung mục tiêu không đè nút cảm ứng nào và không đè cần ảo (cùng phép đo với hud_goals.spec). */
async function clear(p: Page, tag: string) {
  const { obj, btns, rest, lines } = await p.evaluate(() => {
    const h = window.__mca!.hud() as any;
    return { obj: h.panelRects().find((r: any) => r.id === 'objective').r, btns: h.touchUi.buttonRects() as { id: string; r: any }[], rest: h.touchUi.geometry().rest, lines: (h.objective.text as string).split('\n').length };
  });
  for (const b of btns.filter((x) => x.id !== 'touch-objective' && x.id !== 'touch-map')) expect(overlap(obj, b.r), `${tag}: khung mục tiêu đè ${b.id}`).toBe(0);
  expect(overlap(obj, rest), `${tag}: khung mục tiêu đè cần ảo`).toBe(0);
  return lines;
}

for (const size of [SMALL, BIG])
  test(`AC-103N-2-10: Gương ${size.width}×${size.height}, chừa dưới 21 px, giảm chuyển động — khung mục tiêu bốn dòng việc không che cần và nút`, async ({ browser }) => {
    // Chồng lấn, cuộn và đổi hình đo bằng máy; «không nhấp nháy» và «nhận ra không cần màu» chỉ soát được trên ảnh.
    test.skip(!process.env['SHOTS'], 'AC này còn phần soát ảnh: đặt SHOTS=<thư mục>');
    const { team } = await zoneTeam(browser, CASTLE.region, 2, { size, query: '&sa=0,0,21,0' });
    const [A, B] = team as [P, P];
    for (const p of team) await p.page.evaluate(() => window.__mca!.app.updateSettings({ reduceMotion: true, fullGoalText: true }));
    for (const p of team) {
      // Màn nhỏ mặc định thu gọn, màn lớn có thể mở sẵn: chỉ chạm khi đang thu.
      if ((await clear(p.page, 'lúc vào')) < 5) await p.page.getByTestId('touch-objective').tap();
      await p.page.waitForTimeout(500);
      expect(await clear(p.page, 'mở hết'), 'tên nhiệm vụ + 4 dòng việc').toBeGreaterThanOrEqual(5);
      expect(await noScroll(p.page)).toBe(true);
    }
    // Vật đổi HÌNH khi xong (không chỉ đổi màu): khung hình của đèn trước và sau khác tên.
    const [lamp] = await zoneObjs(A.page, 's2');
    const frame = () => A.page.evaluate((id) => (window.__mca!.maze() as any).levelView.questImgs.get(id).frame.name as string, lamp!.id);
    const off = await frame();
    await turnOn(A.page, A.page, 0, lamp!.id);
    await expect.poll(frame).not.toBe(off);
    await shot(A.page, 'n15_guong_muc-tieu_doi-truong');
    await shot(B.page, 'n15_guong_muc-tieu_khach');
    expect(errorsOf(A, B)).toEqual([]);
  });

for (const n of [2, 3])
  for (const z of ZONES)
    test(`AC-103N-4-5: màn thắng «${z.title}» ${n} bé có ${n} huy hiệu vai theo ghế`, async ({ browser }) => {
      const { team } = await zoneTeam(browser, z.region, n);
      const pages = team.map((p) => p.page);
      await finishZone(z, pages);
      await win(pages[0]!);
      const want = pages.map((_, i) => `${i}:${z.roles[i % 2]}`);
      for (const [i, p] of pages.entries()) {
        await expect(p.locator('.vic-role')).toHaveCount(n, { timeout: 60_000 });
        expect(await p.locator('.vic-role').evaluateAll((els) => els.map((e) => `${e.getAttribute('data-no')}:${e.getAttribute('data-role')}`))).toEqual(want);
        await expect(p.getByTestId(`vic-role-${i}`)).toHaveClass(/me/);
        for (const b of await p.locator('.vic-role').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(await noScroll(p)).toBe(true);
      }
      await shot(pages[1]!, `n15_huy-hieu_${z.story}_${n}be`);
      expect(errorsOf(...team)).toEqual([]);
    });

/** Nối lại / tải lại: việc làm trước khi bạn rớt, và bước vai của bạn (ghế 1) phải hạ về một người. Tường: s3 chỉ mở sau đủ hai neo. */
const HALF: Record<string, { q: string; count: number; solo: string }> = { coop_swamp: { q: 's1', count: 1, solo: 's2' }, coop_citadel: { q: 's1', count: 2, solo: 's3' }, coop_castle: { q: 's1', count: 1, solo: 's3' } };

for (const z of ZONES)
  test(`AC-103N-3-3, 3-6: «${z.title}» đứt mạng rồi tải lại giữa ván → đúng ghế, đúng tiến độ, dạng một người giữ nguyên`, async ({ browser }) => {
    const { team } = await zoneTeam(browser, z.region, 2);
    const [A, B] = team as [P, P];
    const half = HALF[z.story]!;
    await doStep(z, [A.page, B.page], half.q, half.count);
    await B.page.evaluate(() => window.__mca!.partyDrop(12_000));
    await expect.poll(async () => (await view(A.page)).q[half.solo]![2], { timeout: 40_000 }).toBe(true);
    await expect.poll(async () => (await view(A.page)).heroes[1]!.removed, { timeout: 60_000 }).toBe(false);
    const same = async () => {
      expect((await view(B.page)).seat).toBe(1);
      await expect.poll(async () => [(await view(B.page)).q, (await view(B.page)).done], { timeout: 30_000 }).toEqual([(await view(A.page)).q, (await view(A.page)).done]);
    };
    await same();
    const gold = (await purse(B.page, z.story)).gold;
    await B.page.goto(`/?res=1&lobby&coop&nocount&lan=127.0.0.1:${relay.port}`);
    await B.page.getByTestId('net-pick-lan').click();
    await B.page.getByTestId('lobby-rejoin').click();
    await inMatch(B.page);
    await same();
    expect((await purse(B.page, z.story)).gold).toBe(gold);
    expect(errorsOf(A)).toEqual([]);
  });

for (const z of ZONES)
  test(`AC-103N-3-4: «${z.title}» bé mới vào giữa ván thấy đúng vật đã xong và nhận vai theo ghế`, async ({ browser }) => {
    const { team, code } = await zoneTeam(browser, z.region, 2);
    const [A, B] = team as [P, P];
    const C = await player(browser, 'Kem', { query: '&coop' });
    // Gương: 3 gương + 1 đèn; Tường: đủ 2 neo; Cầu: 2 đèn.
    if (z.story === 'coop_castle') {
      await doStep(z, [A.page, B.page], 's1');
      await doStep(z, [A.page, B.page], 's2', 1);
    } else await doStep(z, [A.page, B.page], 's1', 2);
    await join(C.page, code);
    await A.page.locator('[data-testid^="party-invite-"]').tap({ timeout: 60_000 });
    await C.page.getByTestId('req-accept').tap();
    await inMatch(C.page);
    await calm(A.page);
    expect((await view(C.page)).seat).toBe(2);
    await expect.poll(async () => [(await view(C.page)).q, (await view(C.page)).done], { timeout: 30_000 }).toEqual([(await view(A.page)).q, (await view(A.page)).done]);
    if (z.story === 'coop_citadel') {
      expect((await walls(C.page)).some(([anchored]) => anchored)).toBe(true);
      await expect.poll(() => walls(C.page), { timeout: 30_000 }).toEqual(await walls(A.page));
    }
    if (z.story === 'coop_castle') expect(await mirrors(C.page)).toEqual(await mirrors(A.page));
    // Ghế 3 cùng vai với ghế 1 (vai đầu): làm được một vật của vai đó.
    const first = z.story === 'coop_swamp' ? 's1' : 's2';
    const done = (await view(A.page)).done;
    await turnOn(A.page, C.page, 2, (await zoneObjs(A.page, first)).find((o) => !done.includes(o.id))!.id);
    await shot(C.page, `n15_vao-giua_${z.story}`);
    expect(errorsOf(A, B, C)).toEqual([]);
  });

test('AC-103N-3-5, 4-2: đội trưởng rời giữa ván Gương lúc đang gạt dở → nấc gương, dạng một người giữ, hai đĩa chưa bật; thưởng một lần', async ({ browser }) => {
  const { team } = await zoneTeam(browser, CASTLE.region, 3);
  const [A, B, C] = team as [P, P, P];
  await doStep(CASTLE, [A.page, B.page], 's1', 2);
  // Ghế 1 (vai Giữ Cửa) vắng > 5 s → then hạ về một người.
  await B.page.evaluate(() => window.__mca!.partyDrop(12_000));
  await expect.poll(async () => (await view(A.page)).q['s3']![2], { timeout: 40_000 }).toBe(true);
  await expect.poll(async () => (await view(A.page)).heroes[1]!.removed, { timeout: 60_000 }).toBe(false);
  for (const q of ['s1', 's2', 's3']) await doStep(CASTLE, [A.page, B.page], q);
  const kept = await view(A.page);
  const notch = await mirrors(A.page);
  // Bé ở ghế 1 gạt một đĩa rồi đội trưởng rời ngay. Đổi chủ lâu hơn cửa sổ 1,5 s nên việc «bỏ dấu gạt» do bài vitest coopCastle đo.
  const [disc] = await zoneObjs(A.page, 's4');
  await A.page.evaluate(([x, y]) => window.__mca!.partyMove(1, x!, y!), [disc!.tx, disc!.ty] as const);
  await B.page.waitForTimeout(800);
  await B.page.keyboard.press('e');
  await A.page.context().close();
  await expect.poll(async () => [await role(B.page), await role(C.page)].filter((r) => r === 'host').length, { timeout: 90_000 }).toBe(1);
  const H = (await role(B.page)) === 'host' ? B.page : C.page;
  const R = H === B.page ? C.page : B.page;
  await calm(H);
  expect(await mirrors(H)).toEqual(notch);
  expect((await view(H)).q['s3']).toEqual(kept.q['s3']);
  expect((await view(H)).done).toEqual(kept.done);
  const before = await purse(R, CASTLE.story);
  const pair = [B.page, C.page] as [Page, Page];
  await expect(async () => {
    await pullDiscs(H, pair, [1, 2]);
    await expect.poll(() => progress(H, 's4'), { timeout: 3000 }).toBe(2);
  }).toPass({ timeout: 90_000 });
  const after = await rewarded(R, before, CASTLE.story);
  await H.context().close();
  await expect.poll(() => role(R), { timeout: 90_000 }).toBe('host');
  await R.waitForTimeout(5000);
  expect((await purse(R, CASTLE.story)).gold).toBe(after.gold);
  expect(errorsOf(B, C)).toEqual([]);
});

for (const z of ZONES)
  test(`AC-103N-4-2, 4-3: «${z.title}» khách đứt lúc xong nhận một lần; tải lại, thêm tab, chơi lại không nhận thêm`, async ({ browser }) => {
    const { team } = await zoneTeam(browser, z.region, 2);
    const [A, B] = team as [P, P];
    const before = await purse(B.page, z.story);
    const steps = Object.keys(z.count);
    for (const q of steps.slice(0, -1)) await doStep(z, [A.page, B.page], q);
    // Bạn đứt ngay trước việc cuối; đội trưởng làm nốt một mình (bước hai đĩa hạ một người sau 5 s).
    await B.page.evaluate(() => window.__mca!.partyDrop(30_000));
    await expect.poll(async () => (await view(A.page)).heroes[1]!.removed, { timeout: 30_000 }).toBe(true);
    await A.page.waitForTimeout(6000);
    for (const o of await zoneObjs(A.page, steps.at(-1)!)) await turnOn(A.page, A.page, 0, o.id);
    expect((await purse(B.page, z.story)).done).toBe(false);
    const got = await rewarded(B.page, before, z.story);

    await B.page.goto('/?res=1');
    await B.page.waitForFunction(() => !!window.__mca?.app.character, undefined, { timeout: 90_000 });
    const tab = await B.page.context().newPage();
    await tab.goto('/?res=1');
    await tab.waitForTimeout(5000);
    expect((await purse(B.page, z.story)).gold).toBe(got.gold);

    // Chơi lại một mình từ bảng nhiệm vụ: làm đủ, không thêm vàng.
    await tab.close();
    await openRegions(B.page);
    await B.page.evaluate(async (r) => {
      await window.__mca!.app.endMaze();
      window.__mca!.app.openJourneys(r);
    }, z.region);
    await B.page.getByTestId('journey-side').click();
    await enterSolo(B.page, z);
    const paid = (await purse(B.page, z.story)).gold;
    await finishZone(z, [B.page]);
    await B.page.waitForTimeout(5000);
    expect((await purse(B.page, z.story)).gold).toBe(paid);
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

    test('AC-103N-3-7: trước ván, cả ba nhiệm vụ đều 🚀 mờ 🔒 + 🔒🔄', async ({ browser }) => {
      const A = await player(browser, 'Bơ', { query: '&coop', setup: openRegions });
      const B = await player(browser, 'Sữa', { base, query: '&coop' });
      await join(B.page, await create(A.page));
      for (const z of ZONES) {
        await choose(A.page, z.region);
        await expect(A.page.getByTestId('lobby-pick')).toContainText(z.title);
        await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'true');
        await expect(A.page.getByTestId('member-mode-lock-1')).toHaveText('🔒🔄');
      }
      await shot(A.page, `n15_may-${ver}_truoc-van`);
      expect([...A.errors, ...own(B)]).toEqual([]);
    });

    test('AC-103N-3-7: xin vào giữa ván Cầu Gãy thì đứng ngoài, ván không đổi', async ({ browser }) => {
      const { team, code } = await zoneTeam(browser, SWAMP.region, 2);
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
      await shot(C.page, `n15_may-${ver}_giua-van`);
      expect([...A.errors, ...B.errors, ...own(C)]).toEqual([]);
    });
  });

// ---- K-260101-354 · TC-103-NHIEM-VU-DOI v1.03: 7 ca «Phải viết (e2e)» của ba vùng (M4-103 v1.05 mục 4.2). ----
const SAYS: Record<string, string> = {
  coop_swamp: 'Bạn thắp đèn, bạn giữ chốt cầu, rồi cùng đóng cổng quái.',
  coop_citadel: 'Cùng giữ tường đứng yên. Bạn giữ then, bạn dẫn đường.',
  coop_castle: 'Xoay gương, thắp đèn, rồi hai bạn cùng gạt một lúc!',
};
const arts = (story: string) => [1, 2, 3].map((i) => `${story}_step_${i}`);
/** Nhiệm vụ chọn trước đó, để chắc hình không lẫn. */
const BEFORE = ['crystal_mine', 'mist_swamp', 'gear_citadel'];

async function zoomHost(browser: Browser, extra = '') {
  const A = await player(browser, 'Bơ', { query: `&coop${extra}`, setup: openRegions });
  await create(A.page);
  await listen(A.page);
  return A;
}

for (const [i, z] of ZONES.entries())
  test(`TC-103N-1-6-${i + 1}: «${z.title}» đổi từ nhiệm vụ khác, ba hình đúng, đọc tên trước câu sau`, async ({ browser }) => {
    const A = await zoomHost(browser, '&sa=0,59,21,59');
    for (const size of [SMALL, BIG]) {
      await A.page.setViewportSize(size);
      await choose(A.page, BEFORE[i]!);
      await openZoom(A.page);
      await closeZoom(A.page);
      await choose(A.page, z.region);
      const got = await openZoom(A.page);
      expect(got.name).toContain(z.title);
      expect(got.text).toContain(SAYS[z.story]!);
      expect(got.arts).toEqual(arts(z.story));
      expect(got.cards, 'không thẻ to').toBe(0);
      await zoomFits(A.page);
      await listen(A.page);
      await A.page.getByTestId('mode-say').last().tap();
      await expect.poll(async () => (await said(A.page)).filter(([, ok]) => ok).map(([t]) => t).slice(0, 2), { timeout: 30_000 }).toEqual([z.title, SAYS[z.story]]);
      await shot(A.page, `k354_N-1-6-${i + 1}`);
      await closeZoom(A.page);
    }
    expect(errorsOf(A)).toEqual([]);
  });

test('TC-103N-1-6-4: tắt tiếng — cả ba nhiệm vụ không có tiếng, vẫn in đúng tên và câu', async ({ browser }) => {
  const A = await zoomHost(browser);
  await A.page.evaluate(() => window.__mca!.app.updateSettings({ muted: true }));
  for (const z of ZONES) {
    await choose(A.page, z.region);
    await listen(A.page);
    const got = await openZoom(A.page);
    expect(got.name).toContain(z.title);
    expect(got.text).toContain(SAYS[z.story]!);
    expect(got.arts).toEqual(arts(z.story));
    await A.page.getByTestId('mode-say').last().tap({ force: true });
    await A.page.waitForTimeout(1500);
    expect((await said(A.page)).filter(([, ok]) => ok), 'không có tiếng').toEqual([]);
    await zoomFits(A.page);
    await shot(A.page, `k354_N-1-6-4_${z.story}`);
    await closeZoom(A.page);
  }
  expect(errorsOf(A)).toEqual([]);
});

/** Chữ đang vẽ trong khung mục tiêu (gồm số tiến độ từng bước); `aria-label` chỉ mang câu chính nên không đổi khi bật vật. */
const goal = (p: Page) => p.evaluate(() => (window.__mca!.hud() as any).objective.text as string);
/**
 * Đồng hồ trong trang (cùng một máy thật nên so được). K-260101-405: ghi theo từng khung hình lúc tiến độ / khung mục tiêu đổi, lúc chủ GỬI ảnh mang
 * tiến độ mới, lúc khách NHẬN ảnh đó, số khung hình mỗi máy vẽ giữa các mốc và độ trễ vẽ của máy khách.
 */
const stamp = (p: Page) =>
  p.evaluate(() => {
    const w = window as any;
    const maze = window.__mca!.maze() as any;
    const party = (window.__mca!.app as any).party;
    const q = () => JSON.stringify(maze.world.quests.map((x: any) => x.progress));
    const g = () => (window.__mca!.hud() as any).objective.text as string;
    const [q0, g0] = [q(), g()];
    const at: any = (w.__at = { q: 0, goal: 0, send: 0, recv: 0, frames: [] as number[], interp: 0, behind: 0 });
    const moved = (data: unknown) => {
      if (typeof data !== 'string' || !data.includes('"snap"')) return false;
      const recs = JSON.parse(data)?.d?.d?.q;
      return !!recs && Object.values(recs).some((r: any) => r.p > 0);
    };
    const ws = party.session.conn.ws as WebSocket;
    const send = ws.send.bind(ws);
    ws.send = (d: any) => {
      if (!at.send && moved(d)) at.send = Date.now();
      return send(d);
    };
    ws.addEventListener('message', (e: MessageEvent) => {
      if (at.recv || !moved(e.data)) return;
      at.recv = Date.now();
      const l = party.link as any;
      if (l.jitter) {
        at.interp = Math.round(l.jitter.interpMs());
        at.behind = Math.round(l.newest.t - l.renderT);
      }
    });
    const tick = () => {
      const now = Date.now();
      at.frames.push(now);
      if (!at.q && q() !== q0) at.q = now;
      if (!at.goal && g() !== g0) at.goal = now;
      if (!at.q || !at.goal) requestAnimationFrame(tick);
    };
    tick();
  });
type At = { q: number; goal: number; send: number; recv: number; frames: number[]; interp: number; behind: number };
const stamped = (p: Page) => p.evaluate(() => (window as any).__at as At);
/** Số khung hình và khoảng hở dài nhất trong đoạn [từ, đến]. */
const between = (a: At, from: number, to: number) => {
  const f = [from, ...a.frames.filter((t) => t > from && t <= to)];
  return `${f.length - 1} khung / ${to - from} ms, hở dài nhất ${Math.max(0, ...f.slice(1).map((t, i) => t - f[i]!))} ms`;
};
for (const z of ZONES)
  test(`TC-103N-2-11-1: «${z.title}» máy A bật một vật, máy B thấy cùng tiến độ trong ≤ 2 s`, async ({ browser }) => {
    const { team } = await zoneTeam(browser, z.region, 2);
    const [A, B] = team as [P, P];
    // K-260101-404: thẻ thu gọn đã vẽ sẵn dòng từng việc (chạm khung trên điện thoại là mở bảng nhiệm vụ, không phải mở thẻ).
    for (const p of [A, B]) await expect.poll(async () => await goal(p.page)).toContain('◇ ');
    expect(await goal(B.page)).toBe(await goal(A.page));
    await stamp(A.page);
    await stamp(B.page);
    await doStep(z, [A.page, B.page], 's1', 1);
    await expect.poll(async () => (await stamped(B.page)).goal, { timeout: 60_000 }).toBeGreaterThan(0);
    const [a, b] = [await stamped(A.page), await stamped(B.page)];
    console.log(`[N-2-11] ${z.story}: tiến độ máy B trễ ${b.q - a.q} ms, khung mục tiêu trễ ${b.goal - a.q} ms so với máy A`);
    console.log(`[N-2-11] ${z.story}: chủ đổi→gửi ${a.send - a.q} ms; dây ${b.recv - a.send} ms; khách nhận→áp ${b.q - b.recv} ms (${between(b, b.recv, b.q)}; interp ${b.interp} ms, đang sau ${b.behind} ms); áp→vẽ chữ ${b.goal - b.q} ms`);
    console.log(`[N-2-11] ${z.story}: nhịp chủ ${between(a, a.frames[0]!, a.frames.at(-1)!)} · nhịp khách ${between(b, b.frames[0]!, b.frames.at(-1)!)}`);
    expect(b.q - a.q).toBeLessThanOrEqual(2000);
    expect(b.goal - a.q).toBeLessThanOrEqual(2000);
    expect([(await view(B.page)).q, (await view(B.page)).done]).toEqual([(await view(A.page)).q, (await view(A.page)).done]);
    expect(await goal(B.page)).toBe(await goal(A.page));
    await shot(B.page, `k354_N-2-11_${z.story}_may-B`);
    expect(errorsOf(A, B)).toEqual([]);
  });

const back = async (p: Page) => {
  await p.goto(`/?res=1&lobby&coop&nocount&lan=127.0.0.1:${relay.port}`);
  await p.getByTestId('net-pick-lan').click();
  await p.getByTestId('lobby-rejoin').click();
  await inMatch(p);
};

for (const z of ZONES)
  test(`TC-103N-3-6-1: «${z.title}» tải lại trang giữa ván → đúng ghế, đúng tiến độ, vàng không mất`, async ({ browser }) => {
    const { team } = await zoneTeam(browser, z.region, 2);
    const [A, B] = team as [P, P];
    await doStep(z, [A.page, B.page], 's1', z.story === 'coop_citadel' ? 2 : 1);
    const had = await purse(B.page, z.story);
    await back(B.page);
    expect((await view(B.page)).seat).toBe(1);
    await expect.poll(async () => [(await view(B.page)).q, (await view(B.page)).done], { timeout: 30_000 }).toEqual([(await view(A.page)).q, (await view(A.page)).done]);
    expect((await purse(B.page, z.story)).gold).toBe(had.gold);
    await calm(A.page);
    await finishZone(z, [A.page, B.page]);
    await rewarded(B.page, had, z.story);
    await shot(B.page, `k354_N-3-6_${z.story}`);
    expect(errorsOf(A)).toEqual([]);
  });

// Gương: ba bé để bé đứt là bé thứ ba, hai đĩa vẫn cần hai bạn cùng gạt (bước cuối `together`).
for (const [z, n] of [[SWAMP, 2], [CASTLE, 3]] as const)
  test(`TC-103N-4-3-1: «${z.title}» đứt đúng lúc xong, nối lại trong 150 s → nhận đúng một lần`, async ({ browser }) => {
    const { team } = await zoneTeam(browser, z.region, n);
    const pages = team.map((p) => p.page);
    const A = pages[0]!;
    const lost = pages[n - 1]!;
    const before = await purse(lost, z.story);
    const steps = Object.keys(z.count);
    for (const q of steps.slice(0, -1)) await doStep(z, pages, q);
    await lost.evaluate(() => window.__mca!.partyDrop(20_000));
    await doStep(z, pages, steps.at(-1)!);
    await expect.poll(() => progress(A, steps.at(-1)!), { timeout: 10_000 }).toBe((z.count as Record<string, number>)[steps.at(-1)!]);
    expect((await purse(lost, z.story)).done, 'lúc đứt chưa nhận').toBe(false);
    const got = await rewarded(lost, before, z.story);
    await lost.waitForTimeout(8000);
    expect((await purse(lost, z.story)).gold).toBe(got.gold);
    await back(lost);
    await lost.waitForTimeout(5000);
    expect((await purse(lost, z.story)).gold).toBe(got.gold);
    expect(errorsOf(team[0]!, team[1]!)).toEqual([]);
  });
