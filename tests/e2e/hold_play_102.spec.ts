// K-260101-226 (US-102 thẻ C16): chơi trọn ván «Giữ Cổng» qua sảnh, công tắc thử `?gate`, relay LAN cục bộ.
// Ván chạy bằng luật thật: đội trưởng bấm ▶, bài chỉ hạ quái hộ trên máy đội trưởng.
// Chạy: PW_PORT=5376 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/hold_play_102.spec.ts  (ảnh: SHOTS=<thư mục>)
import { expect, test, type Browser, type Page } from '@playwright/test';
import { BIG, closeAll, create, join, pick, player, shot, startRelay, stopRelay, type P, type Size } from './lobby102';

/* eslint-disable @typescript-eslint/no-explicit-any */
test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

const kid = (browser: Browser, name: string, query = '&gate', size?: Size) => player(browser, name, { query, ...(size ? { size } : {}) });

const hold = <T>(page: Page, body: string): Promise<T> =>
  page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const h = w.mechs.find((x) => x.id === 'hold').inst; ${body} })()`) as Promise<T>;

/** Đã ở trong ván Giữ Cổng (cảnh + HUD dựng xong). */
async function inGame(page: Page) {
  await page.waitForFunction(() => !!(window as any).__mca?.party() && !!(window as any).__mca.hud() && !!(window as any).__mca.maze()?.world.level.id.startsWith('hold:gate:'), undefined, { timeout: 120_000 });
  await expect(page.getByTestId('hold-gate')).toBeVisible({ timeout: 60_000 });
}
const god = (page: Page) => page.evaluate(() => (window as any).__mca.god(true));
const phase = (page: Page) => hold<string>(page, 'return h.ph');

/** Đội trưởng bấm ▶ rồi (tuỳ chọn) chờ quái ra. */
async function go(captain: Page) {
  await expect.poll(() => phase(captain), { timeout: 60_000 }).toBe('prep');
  await captain.locator('.hg-go').tap();
  await expect.poll(() => phase(captain), { timeout: 60_000 }).not.toBe('prep');
}

/** Đánh tới khi đạt `until` (pha của máy đội trưởng): ▶ khi đang chuẩn bị, hạ mọi quái đang sống. */
async function fight(captain: Page, until: 'won' | 'boss' | 'prep2', ms = 420_000) {
  const end = Date.now() + ms;
  for (;;) {
    const [ph, wave] = await hold<[string, number]>(captain, 'return [h.ph, h.wave]');
    if (ph === until || (until === 'prep2' && ph === 'prep' && wave > 0)) return;
    expect(ph, 'không được thua').not.toBe('lost');
    if (Date.now() > end) throw new Error(`quá giờ: đang ${ph} đợt ${wave}`);
    if (ph === 'prep') await captain.locator('.hg-go').tap({ timeout: 5_000 }).catch(() => {});
    else await hold(captain, 'for (const e of w.enemies.filter((x) => x.alive)) { e.hp = 0; w.hitEnemy(e, 1e9, { x: e.pos.x, y: e.pos.y + 1 }, 0, 0); }');
    await captain.waitForTimeout(700);
  }
}

const lose = (captain: Page) => hold(captain, 'h.hp = 0');
const gold = (page: Page) => page.evaluate(() => (window as any).__mca.app.character.gold as number);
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

/** Về Làng bằng 🏠 rồi mở lại sảnh. */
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
  for (const [i, n] of names.entries()) all.push(await kid(browser, n, '&gate', i === 1 ? BIG : undefined));
  const code = await create(all[0]!.page);
  await pick(all[0]!.page, 'gate');
  for (const p of all.slice(1)) await join(p.page, code);
  for (const p of all.slice(1)) await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', 'gate', { timeout: 30_000 });
  return all;
}

test('1 máy: sảnh → 🚀 → thắng (thưởng một lần) → 🏠, phòng giữ thẻ → chơi lại: thua → 🔁 → thua → 🏠', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await kid(browser, 'Bơ');
  await create(A.page);
  const start = A.page.getByTestId('lobby-start');
  await expect(start).toHaveAttribute('aria-disabled', 'true'); // 🌀 một mình: 👤+
  await pick(A.page, 'gate');
  await expect(start).toHaveAttribute('aria-disabled', 'false');
  await shot(A.page, '1may-01-sanh');
  await start.tap();
  await inGame(A.page);
  await god(A.page);
  await shot(A.page, '1may-02-chuan-bi');
  const before = await gold(A.page);
  await go(A.page);
  await shot(A.page, '1may-03-dot');
  await fight(A.page, 'won');
  await paidOnce(A.page, before);
  await shot(A.page, '1may-04-thang');
  await home(A.page);
  await reopenLobby(A.page);
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'gate', { timeout: 30_000 });
  await shot(A.page, '1may-05-phong-giu-the');
  await expect(start).toHaveAttribute('aria-disabled', 'false');
  await start.tap();
  await inGame(A.page);
  await god(A.page);
  await go(A.page);
  const mid = await gold(A.page);
  await lose(A.page);
  await board(A.page, '0');
  await shot(A.page, '1may-06-thua');
  await A.page.getByTestId('hold-again').tap();
  await expect.poll(() => hold(A.page, 'return [h.ph, h.wave, h.hp]')).toEqual(['prep', 0, 100]);
  await go(A.page);
  await lose(A.page);
  await board(A.page, '0');
  await home(A.page);
  expect(await gold(A.page), 'thua không mất, không được gì').toBe(mid);
  clean(A);
});

test('2 máy: thắng → 🔁 cả đội (ván mới) → thua → 🔁 → thắng → đội trưởng 🏠, phòng giữ thẻ', async ({ browser }) => {
  test.setTimeout(1_200_000);
  const [A, B] = (await room(browser, ['Bơ', 'Sữa'])) as [P, P];
  await shot(B.page, '2may-01-khach-sanh');
  await A.page.getByTestId('lobby-start').tap();
  for (const p of [A, B]) {
    await inGame(p.page);
    await god(p.page);
    await shot(p.page, '2may-02-chuan-bi');
  }
  let before = [await gold(A.page), await gold(B.page)];
  await go(A.page);
  await fight(A.page, 'boss');
  for (const p of [A, B]) await shot(p.page, '2may-03-trum');
  await fight(A.page, 'won');
  for (const [i, p] of [A, B].entries()) {
    await paidOnce(p.page, before[i]!);
    await shot(p.page, '2may-04-thang');
  }
  await expect(B.page.getByTestId('hold-again')).toHaveAttribute('aria-disabled', 'true');
  await A.page.getByTestId('hold-again').tap();
  for (const p of [A, B]) {
    await expect(p.page.getByTestId('hold-result')).toHaveCount(0, { timeout: 90_000 });
    await inGame(p.page);
    await god(p.page);
  }
  before = [await gold(A.page), await gold(B.page)];
  await go(A.page);
  await lose(A.page);
  for (const p of [A, B]) {
    await board(p.page, '0');
    await shot(p.page, '2may-05-thua');
  }
  await A.page.getByTestId('hold-again').tap();
  for (const p of [A, B]) await expect(p.page.getByTestId('hold-result')).toHaveCount(0, { timeout: 60_000 });
  await expect.poll(() => hold(B.page, 'return [h.ph, h.wave, h.hp]'), { timeout: 30_000 }).toEqual(['prep', 0, 100]);
  await fight(A.page, 'won');
  for (const [i, p] of [A, B].entries()) await paidOnce(p.page, before[i]!);
  await home(A.page);
  await reopenLobby(A.page);
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'gate', { timeout: 30_000 });
  await shot(A.page, '2may-06-phong-giu-the');
  clean(A, B);
});

test('3 máy, đội trưởng đi mất giữa ván: bạn lên thay, đánh tới thắng, mỗi máy còn lại nhận một lần', async ({ browser }) => {
  test.setTimeout(900_000);
  const [A, B, C] = (await room(browser, ['Bơ', 'Sữa', 'Kem'])) as [P, P, P];
  await A.page.getByTestId('lobby-start').tap();
  for (const p of [A, B, C]) {
    await inGame(p.page);
    await god(p.page);
  }
  await go(A.page);
  await fight(A.page, 'prep2');
  const before = new Map([[B, await gold(B.page)], [C, await gold(C.page)]]);
  await A.page.context().close();
  const captainOf = async () => {
    for (const p of [B, C]) if (await p.page.evaluate(() => (window as any).__mca.maze().holdCaptain)) return p;
    return null;
  };
  await expect.poll(async () => !!(await captainOf()), { timeout: 90_000 }).toBe(true);
  const captain = (await captainOf())!;
  await god(captain.page);
  expect(await hold<number>(captain.page, 'return h.wave'), 'giữ đúng đợt đang chơi').toBeGreaterThan(0);
  await shot(captain.page, '3may-01-doi-truong-moi');
  await fight(captain.page, 'won');
  for (const p of [B, C]) {
    await paidOnce(p.page, before.get(p)!);
    await shot(p.page, '3may-02-thang');
  }
  clean(B, C);
});

test('một máy không có trò: 🚀 khoá 🔒 và không vào ván; đổi 🌀 thì mở; app không bật công tắc thì sảnh không có dấu vết', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await kid(browser, 'Bơ');
  const B = await kid(browser, 'Sữa', '', BIG);
  // Máy không bật: tạo phòng, mở bảng chọn → không có thẻ 🏰.
  await create(B.page);
  await B.page.getByTestId('lobby-pick').tap();
  await expect(B.page.getByTestId('mode-card-free')).toBeVisible();
  await expect(B.page.getByTestId('mode-card-gate')).toHaveCount(0);
  await expect(B.page.getByTestId('lobby')).not.toContainText('Giữ Cổng');
  await shot(B.page, 'khoa-01-bang-chon');
  await B.page.getByTestId('mode-cancel').tap();
  await B.page.getByTestId('lobby-leave').tap();
  const code = await create(A.page);
  await pick(A.page, 'gate');
  await join(B.page, code);
  const start = A.page.getByTestId('lobby-start');
  await expect(A.page.locator('[data-testid^="member-mode-lock-"]')).toHaveCount(1, { timeout: 30_000 });
  await expect(start).toHaveAttribute('aria-disabled', 'true');
  await shot(A.page, 'khoa-02-doi-truong');
  await shot(B.page, 'khoa-02-khach');
  await start.tap({ force: true });
  await A.page.waitForTimeout(5_000);
  for (const p of [A, B]) {
    await expect(p.page.getByTestId('lobby')).toBeVisible();
    expect(await p.page.evaluate(() => (window as any).__mca.party())).toBeFalsy();
  }
  await pick(A.page, 'free');
  await expect(start).toHaveAttribute('aria-disabled', 'false');
  clean(A, B);
});

test('⏸ khi bạn chỉ vắng tạm (PD-1043): ván dừng được; bạn nối lại thì ván tự chạy lại', async ({ browser }) => {
  test.setTimeout(600_000);
  const [A, B] = (await room(browser, ['Bơ', 'Sữa'])) as [P, P];
  await A.page.getByTestId('lobby-start').tap();
  for (const p of [A, B]) {
    await inGame(p.page);
    await god(p.page);
  }
  await go(A.page);
  const time = () => hold<number>(A.page, 'return w.time');
  // Bạn còn nối: ⏸ không dừng ván.
  await A.page.evaluate(() => (window as any).__mca.app.pause());
  const t0 = await time();
  await expect.poll(time, { timeout: 20_000 }).toBeGreaterThan(t0);
  // Bạn mất sóng: ván đang ⏸ dừng lại.
  await B.page.evaluate(() => (window as any).__mca.app.party.session.conn.rest(20_000));
  await expect.poll(() => A.page.evaluate(() => (window as any).__mca.maze().holdAlone()), { timeout: 30_000 }).toBe(true);
  await A.page.waitForTimeout(500);
  const t1 = await time();
  await A.page.waitForTimeout(2_000);
  expect(await time(), 'đứng yên lúc bạn vắng').toBe(t1);
  await shot(A.page, 'dung-01-ban-vang');
  // Bạn nối lại: ván chạy tiếp, không cần bấm gì.
  await expect.poll(() => A.page.evaluate(() => (window as any).__mca.maze().holdAlone()), { timeout: 90_000 }).toBe(false);
  await expect.poll(time, { timeout: 30_000 }).toBeGreaterThan(t1);
  await shot(A.page, 'dung-02-ban-ve');
  clean(A, B);
});

/** Khung ▶ và mọi thông báo đang hiện: giao với ▶ / nút nào không, chữ có bị cắt không. */
const toastFit = (page: Page) =>
  page.evaluate(() => {
    const box = (e: Element) => e.getBoundingClientRect();
    const toasts = [...document.querySelectorAll<HTMLElement>('.toasts .toast')].filter((t) => box(t).width);
    const buttons = [...document.querySelectorAll<HTMLElement>('button, [role="button"], .tb')].filter((b) => !b.closest('.toast') && box(b).width && getComputedStyle(b).visibility !== 'hidden');
    const out: string[] = [];
    for (const t of toasts) {
      const r = box(t);
      for (const b of buttons) {
        const q = box(b);
        if (q.left < r.right && r.left < q.right && q.top < r.bottom && r.top < q.bottom) out.push(`đè ${b.className}`);
      }
      if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push('ra ngoài màn');
      if (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1) out.push('cắt chữ');
      if (r.height > 40 || r.width > 290.5) out.push(`không trọn một dòng ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    const g = document.querySelector('.hg-go');
    const go = g ? box(g) : null;
    const t = toasts[0] ? box(toasts[0]) : null;
    return { out, go: go && [go.x, go.y, go.width, go.height], gap: go && t ? Math.round(go.top - t.bottom) : null, off: go && t ? Math.round(t.x + t.width / 2 - go.x - go.width / 2) : null, edge: toasts[0] ? getComputedStyle(toasts[0]).borderTopColor : null };
  });

async function checkToast(page: Page, text: string, go: unknown, name: string) {
  await expect(page.locator('.toasts .toast', { hasText: text })).toBeVisible({ timeout: 45_000 });
  await page.waitForTimeout(300); // hết hiệu ứng trượt vào
  await shot(page, name);
  const m = await toastFit(page);
  expect(m.out, name).toEqual([]);
  expect(m.go, '▶ không bị dời hay ẩn').toEqual(go);
  expect([m.gap, Math.abs(m.off!)], 'đáy trên ▶ 8 px, cùng tâm').toEqual([8, 0]);
  expect(m.edge).toBe('rgb(143, 150, 216)');
}

test('thông báo trong ván giữ đứng ngay trên ▶, không đè nút (PD-1049, TC-102-7-4-5)', async ({ browser }) => {
  test.setTimeout(600_000);
  const [A, B, C] = (await room(browser, ['Bơ', 'Sữa', 'Kem'])) as [P, P, P];
  await A.page.getByTestId('lobby-start').tap();
  for (const p of [A, B, C]) {
    await inGame(p.page);
    await god(p.page);
  }
  await expect(B.page.locator('.hg-go')).toBeVisible({ timeout: 60_000 });
  // Giữ thông báo 30 s thay vì 3,2 s để kịp đo và chụp trên máy chậm (chỉ đổi thời gian, không đổi bố cục).
  for (const p of [A, B])
    await p.page.evaluate(() => {
      const st = window.setTimeout.bind(window);
      (window as any).setTimeout = (fn: TimerHandler, ms?: number, ...a: unknown[]) => st(fn, ms === 3200 ? 30_000 : ms, ...a);
    });
  for (const p of [A, B]) await expect(p.page.locator('.toasts .toast')).toHaveCount(0, { timeout: 30_000 });
  const goA = (await toastFit(A.page)).go;
  const goB = (await toastFit(B.page)).go;
  await C.page.evaluate(() => (window as any).__mca.app.party.session.conn.rest(110_000));
  await Promise.all([checkToast(A.page, 'Một bạn mất sóng', goA, 'toast-mat-song'), checkToast(B.page, 'Một bạn mất sóng', goB, 'toast-mat-song')]);
  await expect(B.page.locator('.toasts .toast')).toHaveCount(0, { timeout: 60_000 });
  await A.page.context().close();
  await checkToast(B.page, 'Bạn dẫn đội', goB, 'toast-doi-truong'); // 932
  await B.page.setViewportSize({ width: 667, height: 375 });
  await expect.poll(async () => (await toastFit(B.page)).gap, { timeout: 5_000 }).toBe(8);
  await expect(B.page.locator('.toasts .toast', { hasText: 'Bạn dẫn đội' }), '667 vẫn còn câu đội trưởng').toBeVisible();
  await shot(B.page, 'toast-doi-truong');
  expect((await toastFit(B.page)).out).toEqual([]);
  // Chạm ▶ lúc thông báo còn hiện vẫn ra đợt.
  await expect(B.page.locator('.toasts .toast')).not.toHaveCount(0);
  await B.page.locator('.hg-go').tap();
  await expect.poll(() => phase(B.page), { timeout: 30_000 }).not.toBe('prep');
  clean(B);
});

const titled = (page: Page) => page.evaluate(() => !!(window as any).__mca.app.character.flags['title:nguoi_giu_cong']);
const cut = (page: Page, ms: number) => page.evaluate((t) => (window as any).__mca.app.party.session.conn.rest(t), ms);

for (const [rest, label] of [[45_000, 'giây 45'], [135_000, 'giây 135']] as const)
  test(`đứt mạng đúng lúc thắng, nối lại ở ${label}: vẫn nhận thưởng đúng một lần (PD-1058)`, async ({ browser }) => {
    test.setTimeout(900_000);
    const [A, B] = (await room(browser, ['Bơ', 'Sữa'])) as [P, P];
    await A.page.getByTestId('lobby-start').tap();
    for (const p of [A, B]) {
      await inGame(p.page);
      await god(p.page);
    }
    await go(A.page);
    await fight(A.page, 'boss');
    const before = [await gold(A.page), await gold(B.page)];
    expect(await titled(B.page)).toBe(false);
    const at = Date.now();
    await cut(B.page, rest);
    await expect.poll(() => A.page.evaluate(() => (window as any).__mca.maze().holdAlone()), { timeout: 30_000 }).toBe(true);
    await fight(A.page, 'won');
    await paidOnce(A.page, before[0]!);
    expect(Date.now() - at, 'bạn còn đang đứt lúc đội thắng').toBeLessThan(rest);
    await expect(B.page.getByTestId('hold-result')).toHaveCount(0);
    expect(await gold(B.page)).toBe(before[1]);
    await B.page.waitForTimeout(Math.max(0, at + rest - Date.now())); // bạn tự nối lại đúng mốc
    await paidOnce(B.page, before[1]!);
    await expect(B.page.getByTestId('hold-title')).toBeVisible();
    expect(await titled(B.page)).toBe(true);
    await shot(B.page, `thang-khi-dut-${rest / 1000}s`);
    const after = await gold(B.page);
    // Nối lại lần nữa rồi tải lại trang: không cộng thêm.
    await B.page.evaluate(() => (window as any).__mca.app.party?.session.conn.rest(2_000));
    await B.page.waitForTimeout(8_000);
    expect(await gold(B.page)).toBe(after);
    await B.page.reload();
    // Tải lại thì về màn tiêu đề, chưa chọn bé: đọc bản lưu trong danh sách bé.
    await B.page.waitForFunction(() => !!(window as any).__mca?.app.store.get().characters.length, undefined, { timeout: 120_000 });
    const saved = await B.page.evaluate(() => {
      const c = (window as any).__mca.app.store.get().characters[0];
      return [c.gold, !!c.flags['title:nguoi_giu_cong']];
    });
    expect(saved).toEqual([after, true]);
    clean(A, B);
  });
