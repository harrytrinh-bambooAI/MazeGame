// K-260101-252 (US-102 «Giữ Đèn», Đ12): ván trọn qua sảnh trên 1, 2, 3 máy, công tắc thử `?lamp`, relay LAN cục bộ.
// Ván chạy bằng luật thật: đội trưởng bấm ▶, bài chỉ hạ quái hộ trên máy đội trưởng. Máy thiếu trò / 0.9.6: `lamp_old_tab.spec.ts`.
// Chạy: PW_PORT=5377 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/lamp_party.spec.ts ; ảnh: SHOTS=…
import { expect, test, type Browser, type Page } from '@playwright/test';
import { BIG, closeAll, create, join, pick, player, shot, startRelay, stopRelay, type P } from './lobby102';

/* eslint-disable @typescript-eslint/no-explicit-any */
test.use({ trace: 'off', video: 'off' });
test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

const hold = <T>(page: Page, body: string): Promise<T> =>
  page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const h = w.mechs.find((x) => x.id === 'hold').inst; ${body} })()`) as Promise<T>;
const god = (page: Page) => page.evaluate(() => (window as any).__mca.god(true));
const phase = (page: Page) => hold<string>(page, 'return h.ph');
const time = (page: Page) => hold<number>(page, 'return w.time');
const state = (page: Page) => hold<[string, number, number]>(page, 'return [h.ph, h.wave, h.hp]');
const gold = (page: Page) => page.evaluate(() => (window as any).__mca.app.character.gold as number);
const titled = (page: Page) => page.evaluate(() => !!(window as any).__mca.app.character.flags['title:nguoi_giu_den']);

/** Đã ở trong ván Giữ Đèn (cảnh + HUD dựng xong). */
async function inGame(page: Page) {
  await page.waitForFunction(() => !!(window as any).__mca?.party() && !!(window as any).__mca.hud() && !!(window as any).__mca.maze()?.world.level.id.startsWith('hold:lamp:'), undefined, { timeout: 180_000 });
  await expect(page.getByTestId('hold-gate')).toBeVisible({ timeout: 60_000 });
}
const enter = async (...ps: P[]) => {
  for (const p of ps) {
    await inGame(p.page);
    await god(p.page);
  }
};

/** Đội trưởng bấm ▶ rồi chờ quái ra. */
async function go(captain: Page) {
  await expect.poll(() => phase(captain), { timeout: 60_000 }).toBe('prep');
  await captain.locator('.hg-go').tap();
  await expect.poll(() => phase(captain), { timeout: 60_000 }).not.toBe('prep');
}

/** Đánh tới khi đạt `until` (pha của máy đội trưởng): ▶ khi đang chuẩn bị, hạ mọi quái đang sống. */
async function fight(captain: Page, until: 'won' | 'boss' | 'prep2', ms = 420_000) {
  const end = Date.now() + ms;
  for (;;) {
    const [ph, wave] = await state(captain);
    if (ph === until || (until === 'prep2' && ph === 'prep' && wave > 0)) return;
    expect(ph, 'không được thua').not.toBe('lost');
    if (Date.now() > end) throw new Error(`quá giờ: đang ${ph} đợt ${wave}`);
    if (ph === 'prep') await captain.locator('.hg-go').tap({ timeout: 5_000 }).catch(() => {});
    else await hold(captain, 'for (const e of w.enemies.filter((x) => x.alive)) { e.hp = 0; w.hitEnemy(e, 1e9, { x: e.pos.x, y: e.pos.y + 1 }, 0, 0); }');
    await captain.waitForTimeout(700);
  }
}

const lose = (captain: Page) => hold(captain, 'h.hp = 0');
const board = (page: Page, won: '0' | '1') => expect(page.locator(`[data-testid="hold-result"][data-won="${won}"]`)).toBeVisible({ timeout: 60_000 });

/** Bảng thắng hiện số vàng; bản lưu tăng ĐÚNG số đó (nhận một lần), kể cả sau khi chờ thêm. */
async function paidOnce(page: Page, before: number) {
  await board(page, '1');
  const cell = page.getByTestId('hold-gold');
  await expect(cell).toContainText(/\+[\d.]+/, { timeout: 60_000 });
  const got = Number((await cell.textContent())!.replace(/\D/g, ''));
  expect(got).toBeGreaterThan(0);
  await page.waitForTimeout(1_500);
  expect((await gold(page)) - before, 'vàng nhận đúng một lần').toBe(got);
}

async function home(page: Page) {
  await page.getByTestId('hold-home').tap();
  await page.waitForFunction(() => (window as any).__mca.maze()?.world.level.id === 'village', undefined, { timeout: 90_000 });
}
const reopenLobby = async (page: Page) => {
  await page.evaluate(() => (window as any).__mca.app.store.set({ screen: 'journeys', partyAutoOpen: true }));
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
};
/** Không lỗi trang; lỗi console của mạng bị cắt có chủ ý (đóng máy) không tính. */
const clean = (...ps: P[]) => expect(ps.flatMap((p) => p.errors)).toEqual([]);

async function room(browser: Browser, names: string[]) {
  const all: P[] = [];
  for (const [i, n] of names.entries()) all.push(await player(browser, n, { query: '&lamp', ...(i === 1 ? { size: BIG } : {}) }));
  const code = await create(all[0]!.page);
  await pick(all[0]!.page, 'lamp');
  for (const p of all.slice(1)) await join(p.page, code);
  for (const p of all.slice(1)) await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', 'lamp', { timeout: 30_000 });
  return all;
}
const cut = (page: Page, ms: number) => page.evaluate((t) => (window as any).__mca.app.party.session.conn.rest(t), ms);
const alone = (page: Page) => page.evaluate(() => (window as any).__mca.maze().holdAlone() as boolean);
/** Trang bị ẩn / hiện lại (chuyển app, khoá máy). */
const hide = (page: Page, hidden: boolean) =>
  page.evaluate((h) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
const still = async (page: Page) => {
  await page.waitForTimeout(500);
  const t = await time(page);
  await page.waitForTimeout(2_000);
  expect(await time(page), 'ván đứng yên').toBe(t);
  return t;
};
const moving = async (page: Page, from: number) => expect.poll(() => time(page), { timeout: 30_000 }).toBeGreaterThan(from);

test('1 máy: sảnh → 🚀 → thắng (thưởng một lần) → 🏠, phòng giữ thẻ 💡 → thua → 🔁 → ⏸ → tải lại trang về Làng', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await player(browser, 'Bơ', { query: '&lamp' });
  await create(A.page);
  const start = A.page.getByTestId('lobby-start');
  await pick(A.page, 'lamp');
  await expect(start).toHaveAttribute('aria-disabled', 'false');
  await shot(A.page, '1may-01-sanh');
  await start.tap();
  await enter(A);
  await shot(A.page, '1may-02-chuan-bi');
  const before = await gold(A.page);
  expect(await titled(A.page)).toBe(false);
  await go(A.page);
  await shot(A.page, '1may-03-dot');
  await fight(A.page, 'won');
  await paidOnce(A.page, before);
  await expect(A.page.getByTestId('hold-title')).toContainText('Người Giữ Đèn');
  expect(await titled(A.page)).toBe(true);
  await shot(A.page, '1may-04-thang');
  await home(A.page);
  await reopenLobby(A.page);
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'lamp', { timeout: 30_000 });
  await shot(A.page, '1may-05-phong-giu-the');
  await expect(start).toHaveAttribute('aria-disabled', 'false');
  await start.tap();
  await enter(A);
  await go(A.page);
  const mid = await gold(A.page);
  await lose(A.page);
  await board(A.page, '0');
  await shot(A.page, '1may-06-thua');
  await A.page.getByTestId('hold-again').tap();
  await expect.poll(() => state(A.page)).toEqual(['prep', 0, 100]);
  await go(A.page);
  // Một mình: ⏸ dừng ván, chơi tiếp đúng chỗ (AC-102D-8-1).
  const at = await state(A.page);
  await A.page.evaluate(() => (window as any).__mca.app.pause());
  const t = await still(A.page);
  await shot(A.page, '1may-07-dung');
  await A.page.evaluate(() => (window as any).__mca.app.resume());
  await moving(A.page, t);
  expect((await state(A.page)).slice(0, 2)).toEqual(at.slice(0, 2));
  // Tải lại giữa ván: về Làng, không lượt dở, không «↩ Về đội», không mất gì (AC-102D-8-4).
  await A.page.reload();
  await A.page.waitForFunction(() => !!(window as any).__mca?.app.store.get().characters.length, undefined, { timeout: 120_000 });
  const saved = await A.page.evaluate(() => (window as any).__mca.app.store.get().characters[0].gold as number);
  expect(saved).toBe(mid);
  await A.page.evaluate(async () => {
    const app = (window as any).__mca.app;
    await app.enterVillage(app.store.get().characters[0].id);
  });
  await A.page.waitForFunction(() => (window as any).__mca.maze()?.world.level.id === 'village', undefined, { timeout: 120_000 });
  await reopenLobby(A.page);
  await A.page.getByTestId('net-pick-lan').click({ timeout: 60_000 }).catch(() => {});
  await expect(A.page.getByTestId('lobby-create')).toBeVisible({ timeout: 60_000 });
  await expect(A.page.getByTestId('lobby-rejoin')).toHaveCount(0);
  await shot(A.page, '1may-08-sau-tai-lai');
  clean(A);
});

test('2 máy: khách rớt / tải lại rồi về đội, khách ⏸, chủ ẩn trang; thắng → 🔁 cả đội → thua → 🔁', async ({ browser }) => {
  test.setTimeout(1_500_000);
  const [A, B] = (await room(browser, ['Bơ', 'Sữa'])) as [P, P];
  await shot(B.page, '2may-01-khach-sanh');
  await A.page.getByTestId('lobby-start').tap();
  await enter(A, B);
  for (const p of [A, B]) await shot(p.page, '2may-02-chuan-bi');
  await fight(A.page, 'prep2');
  await go(A.page);
  await hold(A.page, 'h.hp = 70');
  await expect.poll(() => state(B.page).then((s) => s.slice(1)), { timeout: 30_000 }).toEqual([1, 70]);
  // Khách ⏸: ván không dừng (AC-102D-8-2).
  await B.page.evaluate(() => (window as any).__mca.app.pause());
  await moving(A.page, await time(A.page));
  await B.page.evaluate(() => (window as any).__mca.app.resume());
  // Chủ ẩn trang (như chuyển app: ẩn rồi trình duyệt đóng băng trang): ván dừng cho cả đội, hiện lại thì chạy tiếp (AC-102D-8-3).
  const cdp = await A.page.context().newCDPSession(A.page);
  await hide(A.page, true);
  await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
  await B.page.waitForTimeout(3_000);
  const seen = () => hold<[string, number, number, [number, number][]]>(B.page, 'return [h.ph, h.wave, h.hp, w.enemies.filter((e) => e.alive).map((e) => [e.pos.x, e.pos.y])]');
  const frozen = await seen();
  await B.page.waitForTimeout(3_000);
  const later = await seen();
  expect(later.slice(0, 3), 'Đèn và đợt đứng yên').toEqual(frozen.slice(0, 3));
  // Máy khách còn nhích vài điểm ảnh cho khớp ảnh cuối; quái đang đi thì 3 giây đi hàng trăm điểm.
  expect(Math.max(0, ...later[3].map(([x, y], i) => Math.hypot(x - frozen[3][i]![0], y - frozen[3][i]![1]))), 'quái đứng yên').toBeLessThan(16);
  await shot(B.page, '2may-03-chu-an-trang');
  await cdp.send('Page.setWebLifecycleState', { state: 'active' });
  await hide(A.page, false);
  await A.page.evaluate(() => (window as any).__mca.app.resume()); // ẩn trang mở sẵn bảng ⏸: đóng lại, kẻo bước «bạn vắng» bị ⏸ đó dừng
  await moving(A.page, await time(A.page));
  // Khách rớt giữa đợt: đợt và Đèn chạy tiếp; nối lại đúng chỗ (AC-102D-7-1, 7-2).
  await cut(B.page, 45_000); // đủ dài để đo hai lần trong lúc bạn còn vắng, máy tải cao
  await expect.poll(() => alone(A.page), { timeout: 30_000 }).toBe(true);
  await moving(A.page, await time(A.page));
  // ⏸ lúc bạn vắng thì dừng, bạn nối lại thì tự chạy lại (PD-1055).
  await A.page.evaluate(() => (window as any).__mca.app.pause());
  const t1 = await still(A.page);
  await shot(A.page, '2may-04-dung-ban-vang');
  await expect.poll(() => alone(A.page), { timeout: 90_000 }).toBe(false);
  await moving(A.page, t1);
  await A.page.evaluate(() => (window as any).__mca.app.resume());
  // Khách tải lại trang: «↩ Về đội», đúng đợt và máu Đèn (AC-102D-8-5).
  const [, wave, hp] = await state(A.page);
  await B.page.reload();
  await B.page.waitForFunction(() => !!(window as any).__mca?.app.store.get().characters.length, undefined, { timeout: 120_000 });
  await B.page.evaluate(async () => {
    const app = (window as any).__mca.app;
    await app.enterVillage(app.store.get().characters[0].id);
  });
  await B.page.waitForFunction(() => (window as any).__mca.maze()?.world.level.id === 'village', undefined, { timeout: 120_000 });
  await reopenLobby(B.page);
  await B.page.getByTestId('net-pick-lan').click({ timeout: 60_000 }).catch(() => {});
  await B.page.getByTestId('lobby-rejoin').click({ timeout: 60_000 });
  await enter(B);
  await expect.poll(() => state(B.page).then((s) => s.slice(1)), { timeout: 30_000 }).toEqual([wave, hp]);
  await shot(B.page, '2may-05-ve-doi');
  let before = [await gold(A.page), await gold(B.page)];
  await fight(A.page, 'boss');
  for (const p of [A, B]) await shot(p.page, '2may-06-trum');
  await fight(A.page, 'won');
  for (const [i, p] of [A, B].entries()) {
    await paidOnce(p.page, before[i]!);
    await shot(p.page, '2may-07-thang');
  }
  await expect(B.page.getByTestId('hold-again')).toHaveAttribute('aria-disabled', 'true');
  await A.page.getByTestId('hold-again').tap();
  for (const p of [A, B]) await expect(p.page.getByTestId('hold-result')).toHaveCount(0, { timeout: 90_000 });
  await enter(A, B);
  before = [await gold(A.page), await gold(B.page)];
  await go(A.page);
  await lose(A.page);
  for (const p of [A, B]) {
    await board(p.page, '0');
    await shot(p.page, '2may-08-thua');
  }
  await A.page.getByTestId('hold-again').tap();
  for (const p of [A, B]) await expect(p.page.getByTestId('hold-result')).toHaveCount(0, { timeout: 60_000 });
  await expect.poll(() => state(B.page), { timeout: 30_000 }).toEqual(['prep', 0, 100]);
  expect([await gold(A.page), await gold(B.page)], 'thua không mất, không được gì').toEqual(before);
  clean(A, B);
});

test('3 máy, đội trưởng đi mất giữa ván: bạn lên thay đúng đợt và máu Đèn, đánh tới thắng, mỗi máy nhận một lần', async ({ browser }) => {
  test.setTimeout(900_000);
  const [A, B, C] = (await room(browser, ['Bơ', 'Sữa', 'Kem'])) as [P, P, P];
  await A.page.getByTestId('lobby-start').tap();
  await enter(A, B, C);
  await fight(A.page, 'prep2');
  await hold(A.page, 'h.hp = 60');
  for (const p of [B, C]) await expect.poll(() => state(p.page), { timeout: 30_000 }).toEqual(['prep', 1, 60]);
  const before = new Map([[B, await gold(B.page)], [C, await gold(C.page)]]);
  await A.page.context().close();
  const captainOf = async () => {
    for (const p of [B, C]) if (await p.page.evaluate(() => (window as any).__mca.maze().holdCaptain)) return p;
    return null;
  };
  await expect.poll(async () => !!(await captainOf()), { timeout: 90_000 }).toBe(true);
  const captain = (await captainOf())!;
  await god(captain.page);
  expect((await state(captain.page)).slice(1), 'giữ đúng đợt và máu Đèn').toEqual([1, 60]);
  await expect(captain.page.locator('.hg-go')).toBeVisible();
  await shot(captain.page, '3may-01-doi-truong-moi');
  await fight(captain.page, 'won');
  for (const p of [B, C]) {
    await paidOnce(p.page, before.get(p)!);
    await shot(p.page, '3may-02-thang');
  }
  clean(B, C);
});

test('đứt mạng đúng lúc thắng, nối lại ở giây 45: vẫn nhận thưởng đúng một lần, tải lại không cộng thêm (PD-1058)', async ({ browser }) => {
  test.setTimeout(900_000);
  const [A, B] = (await room(browser, ['Bơ', 'Sữa'])) as [P, P];
  await A.page.getByTestId('lobby-start').tap();
  await enter(A, B);
  await go(A.page);
  await fight(A.page, 'boss');
  const before = [await gold(A.page), await gold(B.page)];
  const rest = 45_000;
  const at = Date.now();
  await cut(B.page, rest);
  await expect.poll(() => alone(A.page), { timeout: 30_000 }).toBe(true);
  await fight(A.page, 'won');
  await paidOnce(A.page, before[0]!);
  expect(Date.now() - at, 'bạn còn đang đứt lúc đội thắng').toBeLessThan(rest);
  await expect(B.page.getByTestId('hold-result')).toHaveCount(0);
  expect(await gold(B.page)).toBe(before[1]);
  await B.page.waitForTimeout(Math.max(0, at + rest - Date.now()));
  await paidOnce(B.page, before[1]!);
  await expect(B.page.getByTestId('hold-title')).toContainText('Người Giữ Đèn');
  await shot(B.page, 'thang-khi-dut');
  const after = await gold(B.page);
  await B.page.reload();
  await B.page.waitForFunction(() => !!(window as any).__mca?.app.store.get().characters.length, undefined, { timeout: 120_000 });
  const saved = await B.page.evaluate(() => {
    const c = (window as any).__mca.app.store.get().characters[0];
    return [c.gold, !!c.flags['title:nguoi_giu_den']];
  });
  expect(saved).toEqual([after, true]);
  clean(A, B);
});
