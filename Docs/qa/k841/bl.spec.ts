// K-251231-841 (Helen) · TC-098-BL-6, 7, 8: máy chủ tài khoản CỤC BỘ (cổng 5387) giữ bản mới hơn (saveVersion 6).
// Chạy: VITE_ACCOUNT_BASE=http://localhost:5387 PW_PORT=5383 npx playwright test --project=chromium --workers=1 tests/e2e/k841/bl.spec.ts
import { createServer, type Server } from 'node:http';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from '../helpers';
// @ts-expect-error mjs không có kiểu
import { createAccountApi } from '../../../tools/relay/accounts.mjs';

const ACC = 'http://localhost:5387';
let server: Server;
test.beforeAll(async () => {
  const api = createAccountApi({ originAllowed: () => true, clientIp: () => '10.0.0.1', registerPerMin: 100 });
  server = createServer((req, res) => void api.handle(req, res, (req.url ?? '').split('?')[0]!));
  await new Promise<void>((ok) => server.listen(5387, ok));
});
test.afterAll(() => new Promise((ok) => server.close(ok)));

/* eslint-disable @typescript-eslint/no-explicit-any */
const call = async (path: string, token?: string, body?: unknown) => {
  const r = await fetch(ACC + path, { method: body ? 'PUT' : 'GET', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, j: (await r.json()) as any };
};
const local = (page: Page) =>
  page.evaluate(async () => {
    const app = (window as any).__mca.app;
    const c = (await app.service.listCharacters())[0];
    const s = JSON.parse(await app.service.exportCharacter(c.id));
    const { name, level, exp, gold } = s.character;
    return { name, level, exp, gold, saveVersion: s.saveVersion, items: s.items?.length, hasMark: JSON.stringify(s).includes('TU_MAY_CHU') };
  });

/** Đăng ký trên trang, chờ bản lưu lên máy chủ. Trả ID và token của máy này (chỉ dùng trong test cục bộ, không in). */
async function register(page: Page) {
  await skipTutorials(page);
  await page.goto('/?res=1&id');
  await page.getByTestId('register-name').fill('Kem', { timeout: 60_000 });
  await page.getByTestId('start').click();
  await expect(page.getByTestId('user-id')).toHaveText(/^K\d{4}$/, { timeout: 60_000 }); // lúc mới hiện thẻ còn '…'
  const id = (await page.getByTestId('user-id').innerText()).trim();
  await page.getByTestId('id-continue').click();
  await waitForMaze(page);
  await page.evaluate(async () => {
    const app = (window as any).__mca.app;
    await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: crypto.randomUUID(), gold: 77 });
    await app.quitToTitle();
  });
  const token = () => page.evaluate((i) => JSON.parse(localStorage.getItem('mca.acc.token') ?? '{}')[i] as string, id);
  await expect.poll(async () => { const t = await token(); const r = await call(`/api/accounts/${id}`, t); const g = r.j.save?.character?.gold; if (g !== 77) console.log('WAIT', r.status, r.j.error ?? '', 'save=', !!r.j.save, 'gold=', g, 'token=', !!t); return g; }, { timeout: 60_000, intervals: [1000, 2000, 5000] }).toBe(77);
  return { id, token: await token() };
}
/** «Máy bản mới hơn» ghi đè máy chủ: saveVersion 6, vàng 9999. */
async function makeNewer(id: string, token: string) {
  const cur = (await call(`/api/accounts/${id}`, token)).j;
  const save = { ...cur.save, saveVersion: 6, TU_MAY_CHU: 1, character: { ...cur.save.character, gold: 9999, level: 30 } };
  const w = await call(`/api/accounts/${id}`, token, { save, updatedAt: cur.updatedAt + 1000 });
  expect(w.j.saved).toBe(true);
  return JSON.stringify((await call(`/api/accounts/${id}`, token)).j.save);
}
const watch = (page: Page) => {
  const seen = { errors: [] as string[], puts: 0 };
  page.on('pageerror', (e) => seen.errors.push(String(e)));
  page.on('request', (r) => void (r.url().startsWith(ACC) && r.method() === 'PUT' && seen.puts++));
  return seen;
};
const spy = (page: Page) =>
  page.evaluate(async () => {
    const path = '/src/app/swUpdate.ts';
    const m = await import(/* @vite-ignore */ path);
    const w = window as any;
    w.__checks = 0;
    w.__toasts = [] as string[];
    w.__bad = false;
    const orig = m.updateActions.check;
    m.updateActions.check = () => (w.__checks++, orig());
    new MutationObserver(() => {
      for (const t of document.querySelectorAll('.toast')) if (!w.__toasts.includes(t.textContent)) w.__toasts.push(t.textContent);
      if (document.body.textContent?.includes('❓')) w.__bad = true;
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
const seenUi = (page: Page) => page.evaluate(() => ({ checks: (window as any).__checks, toasts: (window as any).__toasts, bad: (window as any).__bad }));
const noScroll = (page: Page) => page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight + 1 && document.scrollingElement!.scrollWidth <= innerWidth + 1);

for (const [w, h] of [[667, 375], [932, 430]] as const) {
  test(`TC-098-BL-6 · chọn nhân vật · ${w}x${h}`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: w, height: h });
    const seen = watch(page);
    const { id, token } = await register(page);
    const before = await local(page);
    const server0 = await makeNewer(id, token);
    await page.reload();
    await expect(page.getByTestId('continue')).toBeVisible({ timeout: 60_000 });
    await page.waitForTimeout(11_000); // qua khoảng gộp 10 s của lần nhắc lúc mở app
    await spy(page);
    seen.puts = 0;
    const t0 = Date.now();
    await page.getByTestId('continue').click();
    await waitForMaze(page);
    const ms = Date.now() - t0;
    await page.waitForTimeout(1500);
    const ui = await seenUi(page);
    await page.screenshot({ path: `test-results/k841-bl6-${w}.png` });
    const after = await local(page);
    const server1 = JSON.stringify((await call(`/api/accounts/${id}`, token)).j.save);
    console.log('BL6', JSON.stringify({ w, ms, ...ui, puts: seen.puts, errors: seen.errors, before, after, serverSame: server0 === server1, noScroll: await noScroll(page) }));
    expect(seen.errors).toEqual([]);
    expect(ui.checks).toBeGreaterThanOrEqual(1);
    expect(ui.toasts).toContain('🔄');
    expect(server1).toBe(server0);
    expect(seen.puts).toBe(0);
    expect(after).toMatchObject({ name: before.name, level: before.level, gold: before.gold, saveVersion: 5, hasMark: false });
    expect(await noScroll(page)).toBe(true);
    expect.soft(ms).toBeLessThanOrEqual(3000);
  });
}

for (const kicked of [false, true]) {
  test(`TC-098-BL-7 · nhập ID · ${kicked ? 'máy từng bị đá' : 'máy chưa bị đá'}`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 667, height: 375 });
    const seen = watch(page);
    const reg = await register(page);
    const { id } = reg;
    let token = reg.token;
    if (kicked) token = (await call(`/api/accounts/${id}?login=1`)).j.token; // máy khác đăng nhập: token của trang bị thu hồi
    const server0 = await makeNewer(id, token);
    await page.reload();
    await expect(page.getByTestId('login-by-id')).toBeVisible({ timeout: 60_000 });
    if (kicked) await expect.poll(() => page.evaluate((i) => JSON.parse(localStorage.getItem('mca.acc.kicked') ?? '{}')[i], id), { timeout: 30_000 }).toBe(true);
    await page.waitForTimeout(11_000);
    await spy(page);
    seen.puts = 0;
    await page.getByTestId('login-by-id').click();
    for (const c of id.slice(0, -1)) await page.getByTestId(`id-key-${c}`).click();
    await expect(page.getByTestId('id-slots')).toHaveAttribute('data-filled', '4');
    const t0 = Date.now();
    await page.getByTestId(`id-key-${id.slice(-1)}`).click();
    await page.waitForFunction(() => !document.querySelector('[data-testid="id-login"]'), null, { timeout: 20_000 });
    const msOut = Date.now() - t0;
    await waitForMaze(page);
    await page.waitForTimeout(1500);
    const ui = await seenUi(page);
    const after = await local(page);
    const server1 = JSON.stringify((await call(`/api/accounts/${id}`, token)).j.save);
    console.log('BL7', JSON.stringify({ kicked, msOut, ...ui, puts: seen.puts, errors: seen.errors, after, serverSame: server0 === server1 }));
    expect(seen.errors).toEqual([]);
    expect(ui.bad).toBe(false);
    expect(server1).toBe(server0);
    expect(after).toMatchObject({ name: 'Kem', gold: 77, saveVersion: 5, hasMark: false });
    expect.soft(msOut).toBeLessThanOrEqual(1000);
  });
}

test('TC-098-BL-8 · máy trống B nhập ID 6 lần, máy A không bị đá', async ({ page, browser }: { page: Page; browser: Browser }) => {
  test.setTimeout(240_000);
  const seenA = watch(page);
  const { id, token } = await register(page);
  const server0 = await makeNewer(id, token); // A = bản mới hơn: cùng token của A ghi saveVersion 6
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, baseURL: `http://localhost:${process.env['PW_PORT']}` });
  const b = await ctx.newPage();
  const seen = watch(b);
  await skipTutorials(b);
  await b.goto('/?res=1&id');
  await b.getByTestId('login-by-id').click({ timeout: 60_000 });
  await spy(b);
  const msgs: string[] = [];
  for (let i = 0; i < 6; i++) {
    for (const c of id) await b.getByTestId(`id-key-${c}`).click();
    await expect(b.getByTestId('id-slots')).toHaveAttribute('data-filled', '0', { timeout: 20_000 });
    await expect(b.getByTestId('id-msg')).toHaveText('🔄');
    msgs.push(await b.getByTestId('id-msg').innerText());
    await expect(b.getByTestId('id-wait')).toHaveCount(0);
  }
  await b.screenshot({ path: 'test-results/k841-bl8-B.png' });
  const chars = await b.evaluate(async () => (await (window as any).__mca.app.service.listCharacters()).length);
  const ui = await seenUi(b);
  // A còn phiên: token cũ vẫn đọc và ghi được.
  const g = await call(`/api/accounts/${id}`, token);
  const put = await call(`/api/accounts/${id}`, token, { save: { ...g.j.save, TU_MAY_CHU: 2 }, updatedAt: g.j.updatedAt + 1000 });
  console.log('BL8', JSON.stringify({ msgs, chars, ...ui, errorsA: seenA.errors, errorsB: seen.errors, putsB: seen.puts, aGet: g.status, aPutSaved: put.j.saved, serverSameBeforeAPut: JSON.stringify(g.j.save) === server0 }));
  expect(chars).toBe(0);
  expect(ui.bad).toBe(false);
  expect(seen.errors).toEqual([]);
  expect(seen.puts).toBe(0);
  expect(g.status).toBe(200);
  expect(put.j.saved).toBe(true);
  await ctx.close();
});
