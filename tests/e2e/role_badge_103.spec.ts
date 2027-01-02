import { spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { newGameByKeyboard, pickMode, skipTutorials, submitCreate } from './helpers';
import { closeAll, create, join, player, relay, startRelay, stopRelay, type Opts, type P } from './lobby102';

// K-260101-265 · US-103H-1: hàng huy hiệu vai ở màn thắng đội, 2/3/4/6 bé. Một trình duyệt, dựng bảng thắng + phiên phòng giả cục bộ (không relay).
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/IdeaProjects/MazeGame/.claude/boards/K-265';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(150_000);

const ROLES = ['hold_door', 'light', 'guide', 'guard'];
/** Bảng thắng đội `n` bé (ghế 0 = máy này, đội trưởng); `roles` rỗng = ván không có huy hiệu (bản cũ, một bé). */
const win = (page: Page, n: number, roles: readonly string[] = ROLES) =>
  page.evaluate(
    async ([n, roles]) => {
      const app = window.__mca!.app as unknown as { store: { set(p: unknown): void; get(): { charId: string } }; lobbySess: unknown };
      await import('/src/ui/lobby.tsx' as string); // như ván thật: lobby.css đã nạp từ sảnh
      const { roleBadges } = await import('/src/party/roleBadge.ts' as string);
      const { teamCard } = await import('/src/party/teamCard.ts' as string);
      const { speech } = await import('/src/app/speech.ts' as string);
      const said: string[] = ((window as unknown as { said: string[] }).said = []);
      speech.speak = (t: string) => (said.push(t), true);
      const cls = ['guardian', 'ranger', 'mage'];
      const heroes = Array.from({ length: n as number }, (_, i) => ({ cls: cls[i % 3]!, g: i % 2 ? 'f' : 'm', n: `Bạn ${'ABCDEF'[i]}`, lv: 5 }));
      const card = { ...teamCard(heroes), party: heroes.map((_, i) => i) };
      const badges = roleBadges(roles, card, 0);
      const room = { me: 0, host: 0, phase: 'lobby', code: '1234', homeCall: 0, picks: {}, story: {}, elig: {}, party: card.party, waiting: false, members: heroes.map((h, seat) => ({ seat, hero: h, away: false, f: ['g6', 'rseat'] })) };
      app.lobbySess = (n as number) > 1 ? new Proxy({ room, leftSeats: new Set(), subscribe: () => () => {} } as Record<string, unknown>, { get: (t, k) => (k in t ? t[k as string] : () => undefined) }) : null;
      app.store.set({ screen: 'victory', summary: null });
      app.store.set({ screen: 'victory', summary: { levelName: 'Rừng · Hai Đèn', timeMs: 95_000, exp: 40, gold: 39, defeated: 12, chests: 2, rescues: 0, team: card, ...(badges.length ? { roles: badges } : {}), fireflies: { goals: [{ id: 'exit', ok: true }, { id: 'nodown', ok: true }, { id: 'chest', ok: false }], earned: 2, total: 9 } } });
    },
    [n, roles] as const,
  );

const box = (page: Page, sel: string) => page.locator(sel).evaluate((e) => e.getBoundingClientRect().toJSON() as { x: number; y: number; width: number; height: number; top: number; bottom: number; left: number; right: number });

for (const vp of [
  { name: '667x375', width: 667, height: 375, sa: 21 },
  { name: '932x430', width: 932, height: 430, sa: 0 },
]) {
  test.describe(`US-103H · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });
    test.beforeEach(async ({ page }) => {
      await newGameByKeyboard(page, 'Bo', { query: vp.sa ? `&sa=0,0,${vp.sa},0` : '' });
    });

    test('AC-103H-1-1/-3/-4/-7/-9 · 2, 3, 4, 6 bé: đủ ô, cỡ, không cuộn, nút tiếp tục thấy, chạm đọc tên vai', async ({ page }) => {
      for (const n of [2, 3, 4, 6]) {
        await win(page, n);
        const cells = page.locator('.vic-role');
        await expect(cells).toHaveCount(n);
        // Hình đã vẽ (atlas props_quest nạp xong), không còn ô trống.
        await expect(page.locator('.vic-role .icon.ph')).toHaveCount(0);
        await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished)).catch(() => {}));
        await page.screenshot({ path: `${SHOTS}/huy-hieu-${n}be-${vp.name}.png` });
        const rects = await cells.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as { width: number; height: number; top: number; left: number; right: number; bottom: number }));
        expect(new Set(rects.map((r) => Math.round(r.top))).size, 'một hàng').toBe(1);
        expect(Math.max(...rects.map((r) => r.width)) - Math.min(...rects.map((r) => r.width)), 'ô cùng cỡ').toBeLessThanOrEqual(1);
        const pics = await page.locator('.vic-role-pic > .icon').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
        for (const w of pics) expect(w).toBeGreaterThanOrEqual(n <= 3 ? 56 : 44);
        // Chữ không bị cắt trong ô.
        expect(await cells.evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length)).toBe(0);
        const safe = vp.height - vp.sa;
        const panel = await box(page, '[data-testid="victory"]');
        expect(panel.top, `bảng ${n} bé`).toBeGreaterThanOrEqual(-0.5);
        expect(panel.bottom, `bảng ${n} bé`).toBeLessThanOrEqual(safe + 0.5);
        const scroll = await page.evaluate(() => {
          const p = document.querySelector('[data-testid="victory"]')!;
          return [p.scrollHeight - p.clientHeight, document.documentElement.scrollHeight - document.documentElement.clientHeight];
        });
        expect(Math.max(...scroll), `không cuộn dọc ${n} bé`).toBeLessThanOrEqual(1);
        for (const id of ['new-maze', 'victory-village']) {
          const b = await box(page, `[data-testid="${id}"]`);
          expect(b.bottom, `${id} ${n} bé`).toBeLessThanOrEqual(panel.bottom + 0.5);
          expect(b.height).toBeGreaterThanOrEqual(44);
        }
        expect(await page.getByTestId('vic-roles').textContent()).not.toMatch(/nhất|thua|MVP|điểm|hạng/i);
        await expect(page.getByTestId('vic-role-0')).toHaveClass(/me/);
        await expect(page.getByTestId('vic-role-1')).not.toHaveClass(/me/);
        await page.getByTestId('vic-role-1').tap();
        await expect.poll(() => page.evaluate(() => (window as unknown as { said: string[] }).said)).toEqual(['Thắp Đèn']);
      }
    });

    test('AC-103H-1-5/-8/-9/-2-8 · một bé / bản cũ không có hàng; giảm chuyển động đứng yên; tắt tiếng không đọc', async ({ page }) => {
      await win(page, 1, []); // một bé: teamRoles (cổng ≥ 2 bé) trả null nên bảng thắng không nhận huy hiệu
      await expect(page.getByTestId('victory')).toBeVisible();
      await expect(page.getByTestId('vic-roles')).toHaveCount(0);
      expect(await page.getByTestId('victory').textContent()).not.toMatch(/rủ bạn/i);
      await win(page, 2, []);
      await expect(page.getByTestId('victory')).toBeVisible();
      await expect(page.getByTestId('vic-roles')).toHaveCount(0);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await win(page, 3);
      await expect(page.locator('.vic-role')).toHaveCount(3);
      expect(await page.getByTestId('vic-roles').evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
      // Tắt tiếng bằng cài đặt: AudioDirector đặt lại speech.volume theo cài đặt mỗi khi store đổi.
      await page.evaluate(() => (window.__mca!.app as unknown as { updateSettings(p: unknown): void }).updateSettings({ muted: true }));
      await page.getByTestId('vic-role-2').tap();
      expect(await page.evaluate(() => (window as unknown as { said: string[] }).said)).toEqual([]);
      await expect(page.getByTestId('vic-role-2')).toContainText('Dẫn Đường');
    });
  });
}

// ───────── K-260101-351 · M4-103 §4.5: chín ca còn thiếu (TC-103-NHIEM-VU-DOI, mã bỏ «TC-103») ─────────
const SEEN = (page: Page) => page.locator('.vic-role').evaluateAll((els) => els.map((e) => `${e.getAttribute('data-no')}:${e.getAttribute('data-role')}`).join(' '));
const said = (page: Page) => page.evaluate(() => (window as unknown as { said: string[] }).said);
const VPS = [
  { name: '667x375', width: 667, height: 375, sa: 21 },
  { name: '932x430', width: 932, height: 430, sa: 0 },
];
const newKid = async (page: Page, vp: (typeof VPS)[number]) => {
  await page.setViewportSize({ width: vp.width, height: vp.height });
  await newGameByKeyboard(page, 'Bo', { query: vp.sa ? `&sa=0,0,${vp.sa},0` : '' });
};

test.describe('US-103H · ca thêm, một máy', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });

  test('H-1-3-1 · 3 bé, 2 bé cùng vai: 3 ô riêng, cùng hình cùng chữ', async ({ page }) => {
    await newKid(page, VPS[0]!);
    await win(page, 3, ['hold_door', 'light']);
    const cells = page.locator('.vic-role');
    await expect(cells).toHaveCount(3);
    await expect(page.locator('.vic-role .icon.ph')).toHaveCount(0);
    expect(await SEEN(page)).toBe('0:hold_door 1:light 2:hold_door');
    const pic = (i: number) => page.getByTestId(`vic-role-${i}`).locator('.vic-role-pic > .icon').evaluate((e) => (e.outerHTML.match(/style="[^"]*"/)?.[0] ?? e.outerHTML));
    expect(await pic(2), 'cùng vai cùng hình').toBe(await pic(0));
    expect(await pic(1)).not.toBe(await pic(0));
    await expect(page.getByTestId('vic-role-2')).toContainText('Giữ Cửa');
    await page.screenshot({ path: `${SHOTS}/H-1-3-1_3be-cung-vai-667x375.png` });
  });

  test('H-1-4-1 · 4, 5, 6 bé ở 667×375 (chừa dưới 21) và 932×430: 1–2 hàng, ≥ 44, không cuộn, nút tiếp tục bấm được', async ({ browser, baseURL }) => {
    test.setTimeout(400_000);
    for (const vp of VPS) {
      // Mỗi cỡ một máy mới: bé đã tạo thì không còn màn đăng ký.
      const ctx = await browser.newContext({ baseURL: baseURL!, viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });
      const page = await ctx.newPage();
      await newKid(page, vp);
      for (const n of [4, 5, 6]) {
        await win(page, n);
        await expect(page.locator('.vic-role')).toHaveCount(n);
        await expect(page.locator('.vic-role .icon.ph')).toHaveCount(0);
        await page.screenshot({ path: `${SHOTS}/H-1-4-1_${n}be-${vp.name}.png` });
        const m = await page.evaluate(() => {
          const p = document.querySelector('[data-testid=victory]')!;
          const cells = [...p.querySelectorAll('.vic-role')].map((e) => e.getBoundingClientRect());
          const go = p.querySelector('[data-testid=new-maze]')!;
          const g = go.getBoundingClientRect();
          const hit = document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2);
          return {
            rows: new Set(cells.map((r) => Math.round(r.top))).size,
            small: cells.filter((r) => r.width < 43.5 || r.height < 43.5).length,
            scroll: Math.max(p.scrollHeight - p.clientHeight, document.documentElement.scrollHeight - document.documentElement.clientHeight),
            bottom: g.bottom,
            reach: !!hit && go.contains(hit),
          };
        });
        const tag = `${n} bé ${vp.name}`;
        expect(m.rows, tag).toBeLessThanOrEqual(2);
        expect(m.small, tag).toBe(0);
        expect(m.scroll, tag).toBeLessThanOrEqual(1);
        expect(m.bottom, tag).toBeLessThanOrEqual(vp.height - vp.sa + 0.5);
        expect(m.reach, `${tag}: nút tiếp tục không bị che`).toBe(true);
      }
      await ctx.close();
    }
  });

  test('H-1-8-1 · giảm chuyển động: huy hiệu hiện thẳng, không bay, không nhấp nháy', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await newKid(page, VPS[0]!);
    await win(page, 4);
    await expect(page.locator('.vic-role')).toHaveCount(4);
    const look = () => page.getByTestId('vic-roles').evaluate((e) => ({
      anims: e.getAnimations({ subtree: true }).length,
      boxes: [...e.querySelectorAll('.vic-role, .vic-role img, .vic-role .icon')].map((x) => { const r = x.getBoundingClientRect(); const s = getComputedStyle(x); return `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)} ${s.opacity} ${s.visibility}`; }),
    }));
    const a = await look();
    for (let i = 0; i < 5; i++) {
      await page.waitForTimeout(170);
      expect(await look()).toEqual(a);
    }
    expect(a.anims).toBe(0);
  });

  test('H-1-9-1 · chạm huy hiệu của mình, của bạn: đọc đúng tên vai, 1 lần mỗi chạm; tắt tiếng thì không đọc, chữ còn', async ({ page }) => {
    await newKid(page, VPS[0]!);
    await win(page, 4);
    const names = ['Giữ Cửa', 'Thắp Đèn', 'Dẫn Đường', 'Canh Gác'];
    const want: string[] = [];
    for (const i of [0, 1, 2, 3]) {
      await page.getByTestId(`vic-role-${i}`).tap();
      want.push(names[i]!);
      await page.waitForTimeout(400);
      expect(await said(page)).toEqual(want);
    }
    await page.evaluate(() => (window.__mca!.app as unknown as { updateSettings(p: unknown): void }).updateSettings({ muted: true }));
    for (const i of [0, 1]) await page.getByTestId(`vic-role-${i}`).tap();
    await page.waitForTimeout(400);
    expect(await said(page)).toEqual(want);
    for (const [i, n] of names.entries()) await expect(page.getByTestId(`vic-role-${i}`)).toContainText(n);
  });
});

// ───────── Nhiều máy: ván Hai Đèn thật qua relay LAN cục bộ ─────────
type Q = { progress: number; target: number; mark?: string };
const quests = (A: Page) => A.evaluate(() => (window.__mca!.maze()!.world.quests as unknown as Q[]).map((q) => ({ progress: q.progress, target: q.target, mark: q.mark })));
const inMaze = (p: Page) => p.waitForFunction(() => !!window.__mca?.party() && !!window.__mca.maze() && window.__mca.maze()!.world.level.id !== 'village' && window.__mca.party()!.net === 'ok', undefined, { timeout: 120_000 });
const beacons = (A: Page) => A.evaluate(() => window.__mca!.maze()!.world.level.spawns.filter((s) => s.kind === 'beacon').map((s) => ({ id: s.id, role: String(s.data?.['role']) })));
/** Chủ phòng đưa ghế `seat` tới vật `id` rồi giữ E ở máy của ghế đó. */
async function pressAt(host: Page, p: Page, seat: number, id: string) {
  await host.evaluate(([s, i]) => {
    const w = window.__mca!.maze()!.world;
    const sp = w.level.spawns.find((x) => x.id === i)!;
    window.__mca!.partyMove(s as number, sp.tx, sp.ty);
  }, [seat, id] as const);
  await host.waitForFunction(([s, i]) => {
    const m = window.__mca!.maze()!;
    const sp = m.world.level.spawns.find((x) => x.id === i)!;
    const h = m.world.heroes[s as number];
    return !!h && Math.floor(h.pos.x / 64) === sp.tx && Math.floor(h.pos.y / 64) === sp.ty;
  }, [seat, id] as const, { timeout: 15_000 });
  await p.keyboard.down('e');
  await p.waitForTimeout(500);
  await p.keyboard.up('e');
}
/** Giữ E tới khi bước `mark` đạt `n` (máy tải cao thì một lần giữ có khi chưa đủ nhịp mô phỏng). */
async function until(A: Page, p: Page, seat: number, id: string, mark: string, n: number) {
  for (let i = 0; i < 4; i++) {
    await pressAt(A, p, seat, id);
    if (await expect.poll(async () => (await quests(A)).find((q) => q.mark === mark)!.progress, { timeout: 5_000 }).toBeGreaterThanOrEqual(n).then(() => true, () => false)) return;
  }
  throw new Error(`giữ E bốn lần vẫn chưa đạt ${mark} ${n}: ${JSON.stringify(await quests(A))}`);
}
const lamps = async (A: Page, B: Page) => {
  for (const [i, l] of (await beacons(A)).filter((b) => b.role === 'light').entries()) await until(A, B, 1, l.id, 'light', i + 1);
};
const door = async (A: Page) => until(A, A, 0, (await beacons(A)).find((b) => b.role === 'hold_door')!.id, 'hold_door', 1);
const done = (A: Page) => expect.poll(async () => (await quests(A)).every((q) => q.progress >= q.target), { timeout: 20_000 }).toBe(true);
const exit = (A: Page) => A.evaluate(() => {
  const w = window.__mca!.maze()!.world;
  const e = w.exits[0]!;
  w.heroes.forEach((_, seat) => window.__mca!.partyMove(seat, e.tx, e.ty));
});
const wallet = (p: Page) => p.evaluate(() => { const c = window.__mca!.app.character as unknown as { exp: number; gold: number; level: number }; return { exp: c.exp, gold: c.gold, level: c.level }; });
const lobbyUrl = () => `/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}`;
/** Đội trưởng mở Hai Đèn, chọn thẻ, cả đội vào ván. */
/** Cả hai máy bật `?coop`: bạn không có cờ thì ván Hai Đèn không khởi động được ở bản chưa mở. */
async function haiDen(browser: Browser, a: Opts = {}, b: Opts = {}) {
  const A = await player(browser, 'Bơ', { query: '&coop', ...a });
  const B = await player(browser, 'Sữa', { query: '&coop', ...b });
  await join(B.page, await create(A.page));
  await pickMode(A.page, 'coop');
  await A.page.getByTestId('lobby-start').tap();
  await inMaze(A.page);
  await inMaze(B.page);
  await A.page.evaluate(() => window.__mca!.partyCalm());
  // Bé mới: hộp thoại giao nhiệm vụ «Hai Đèn» che phím giữ; đóng ở cả hai máy.
  for (const m of [A, B]) {
    const later = m.page.getByRole('button', { name: 'Để sau' });
    if (await later.waitFor({ timeout: 8_000 }).then(() => true, () => false)) await later.click();
  }
  expect((await quests(A.page)).length, 'ván Hai Đèn').toBe(2);
  return [A, B] as const;
}
async function finish(A: P, B: P) {
  await door(A.page);
  await lamps(A.page, B.page);
  await done(A.page);
  await exit(A.page);
  for (const m of [A, B]) await expect(m.page.getByTestId('victory')).toBeVisible({ timeout: 60_000 });
}
const ROW = '0:hold_door 1:light';
const own403 = (p: P) => p.errors.filter((e) => !e.includes('status of 403'));

test.describe('US-103H · ca thêm, nhiều máy', () => {
  test.beforeAll(startRelay);
  test.afterEach(closeAll);
  test.afterAll(stopRelay);

  test('H-2-2-2 · bé cắt mạng trước bước cuối, nối lại sau lúc xong, ra cổng: có màn thắng kèm huy hiệu của mình', async ({ browser }) => {
    test.setTimeout(400_000);
    const [A, B] = await haiDen(browser);
    await lamps(A.page, B.page);
    // Cắt: tải lại trang máy bạn (đứt kết nối), bước cuối làm khi bạn đang vắng.
    await B.page.goto(lobbyUrl());
    await door(A.page);
    await done(A.page).catch(async (e) => {
      console.log('H-2-2-2 bước khi bạn vắng', JSON.stringify(await quests(A.page)));
      throw e;
    });
    await B.page.getByTestId('net-pick-lan').click({ timeout: 60_000 });
    await B.page.getByTestId('lobby-rejoin').click({ timeout: 60_000 });
    await inMaze(B.page);
    await A.page.waitForTimeout(2000);
    await exit(A.page);
    await expect(B.page.getByTestId('victory')).toBeVisible({ timeout: 60_000 });
    await expect(B.page.locator('.vic-role')).toHaveCount(2);
    await expect(B.page.getByTestId('vic-role-1')).toHaveClass(/me/);
    expect(await SEEN(B.page)).toBe(ROW);
    await B.page.screenshot({ path: `${SHOTS}/H-2-2-2_may-noi-lai.png` });
    expect(A.errors).toEqual([]);
  });

  test('H-2-6-1 · đổi đội trưởng đúng lúc thắng: huy hiệu mỗi ghế như cũ, hai máy giống nhau', async ({ browser }) => {
    test.setTimeout(400_000);
    const [A, B] = await haiDen(browser);
    await finish(A, B);
    const rows = [await SEEN(A.page), await SEEN(B.page)];
    await A.page.context().close();
    await expect(B.page.getByTestId('replay'), 'máy bạn nhận quyền').toBeVisible({ timeout: 150_000 });
    expect([...rows, await SEEN(B.page)]).toEqual([ROW, ROW, ROW]);
    await expect(B.page.getByTestId('vic-role-1')).toHaveClass(/me/);
    await B.page.screenshot({ path: `${SHOTS}/H-2-6-1_may-nhan-quyen.png` });
    expect(B.errors).toEqual([]);
  });

  test('H-2-7-1 · tải lại trang ở màn thắng: không lỗi, thưởng không đổi', async ({ browser }) => {
    test.setTimeout(400_000);
    const [A, B] = await haiDen(browser);
    await finish(A, B);
    await B.page.waitForTimeout(3000);
    const before = await wallet(B.page);
    const name = await B.page.evaluate(() => window.__mca!.app.character!.id);
    await B.page.goto('/?res=1');
    await B.page.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading', undefined, { timeout: 60_000 });
    await B.page.evaluate(async (cid) => { await window.__mca!.app.openBase(cid, 'bag'); }, name);
    expect(await wallet(B.page)).toEqual(before);
    expect(B.errors).toEqual([]);
  });

  test('H-3-2-1 · chơi lại nhiệm vụ đã xong: huy hiệu vẫn hiện, EXP / vàng nhiệm vụ không thêm', async ({ browser }) => {
    test.setTimeout(500_000);
    const [A, B] = await haiDen(browser);
    const w0 = [await wallet(A.page), await wallet(B.page)];
    await finish(A, B);
    await A.page.waitForTimeout(3000);
    const w1 = [await wallet(A.page), await wallet(B.page)];
    await A.page.getByTestId('replay').click();
    for (const m of [A, B]) {
      await expect(m.page.getByTestId('victory')).toHaveCount(0, { timeout: 90_000 });
      await inMaze(m.page);
    }
    await A.page.evaluate(() => window.__mca!.partyCalm());
    const n = (await quests(A.page)).length;
    console.log('H-3-2-1 ván chơi lại có bước:', n);
    expect(n, 'chơi lại vẫn là Hai Đèn').toBe(2);
    await finish(A, B);
    await A.page.waitForTimeout(3000);
    const w2 = [await wallet(A.page), await wallet(B.page)];
    console.log('H-3-2-1', JSON.stringify({ w0, w1, w2 }));
    for (const m of [A, B]) expect(await SEEN(m.page)).toBe(ROW);
    await B.page.screenshot({ path: `${SHOTS}/H-3-2-1_choi-lai.png` });
    for (const i of [0, 1]) {
      expect(w1[i]!.gold - w0[i]!.gold, 'lần đầu có thưởng').toBeGreaterThan(0);
      expect(w2[i], 'lần hai không thêm').toEqual(w1[i]);
    }
    expect([...A.errors, ...B.errors]).toEqual([]);
  });

  const dir = process.env['OLD102_SRC'] ?? '';
  const port = Number(process.env['OLD_PORT'] ?? 5384);
  test.describe('với máy 1.0.2 thật', () => {
    test.skip(!dir, 'đặt OLD102_SRC = thư mục nguồn 1.0.2');
    let vite: ChildProcess | undefined;
    const base = `http://localhost:${port}`;
    test.beforeAll(async () => {
      if (!dir) return;
      vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: dir, env: { ...process.env, VITE_LAN: '1' }, stdio: 'ignore' });
      for (let i = 0; i < 240; i++) {
        if (await fetch(base).then((r) => r.ok, () => false)) return;
        await new Promise((r) => setTimeout(r, 500));
      }
      throw new Error('bản 1.0.2 không mở được');
    });
    test.beforeAll(async ({ browser }) => {
      if (!dir) return;
      test.setTimeout(400_000);
      const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } });
      const page = await ctx.newPage();
      await skipTutorials(page);
      await page.goto(`${base}/?res=1`);
      await page.getByTestId('register-name').fill('Am');
      await submitCreate(page);
      await page.waitForFunction(() => !!window.__mca?.maze(), undefined, { timeout: 300_000 });
      await ctx.close();
    });
    test.afterAll(() => { vite?.kill(); });

    test('H-2-8-1 · đội trưởng mới + khách 1.0.2 và ngược lại: máy mới đủ ô, máy cũ màn thắng cũ, không lỗi, vào được ván', async ({ browser }) => {
      test.setTimeout(600_000);
      for (const [tag, a, b] of [['doi-truong-moi', {}, { base }], ['doi-truong-cu', { base }, {}]] as const) {
        const [A, B] = await haiDen(browser, a, b);
        await finish(A, B);
        const [neu, old] = tag === 'doi-truong-moi' ? [A, B] : [B, A];
        const counts = { moi: await neu.page.locator('.vic-role').count(), cu: await old.page.locator('.vic-role').count() };
        console.log('H-2-8-1', tag, JSON.stringify(counts));
        await neu.page.screenshot({ path: `${SHOTS}/H-2-8-1_${tag}_may-moi.png` });
        await old.page.screenshot({ path: `${SHOTS}/H-2-8-1_${tag}_may-cu.png` });
        // Đội trưởng cũ không gửi vai: máy khách mới tự tính từ thế giới của ván (US: máy có huy hiệu hiện đủ ô).
        expect.soft(counts.moi, `${tag}: máy mới đủ ô`).toBe(2);
        expect.soft(counts.cu, `${tag}: máy cũ thấy màn thắng cũ`).toBe(0);
        expect.soft([...own403(A), ...own403(B)], tag).toEqual([]);
        await closeAll({ browser });
      }
    });
  });
});
