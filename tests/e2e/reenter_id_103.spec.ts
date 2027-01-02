// K-260101-480 · TC-103-NHAP-ID v1.00: TC-103I-1-1-3, 1-1-5, 1-4-1, 1-4-2, 1-5-1. Viết từ ca, không đổi kỳ vọng cho khớp game.
// Chỉ máy chủ tài khoản CỤC BỘ (relay trong repo), ID thử. Trễ / mất mạng dựng bằng chặn đường gọi `/api/accounts`.
// Chạy: ACC_PORT=5497 VITE_RELAY_URL=ws://localhost:5497/lan PW_PORT=5387 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/reenter_id_103.spec.ts
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { skipTutorials, submitCreate, waitForMaze } from './helpers';
import { heard, spy } from './lobby102';

const ACC = process.env['ACC_PORT'] ?? '5497';
const URL = '/?res=1&id';
const SIZES = [{ width: 667, height: 375 }, { width: 932, height: 430 }];
const NET = '📶 Chưa có mạng';

let relay: ChildProcess | undefined;
const ready = () => (process.env['VITE_RELAY_URL'] ?? '').includes(`:${ACC}`);
test.beforeAll(async () => {
  if (!ready()) return;
  relay = spawn('node', ['tools/relay/relay-server.mjs'], { env: { ...process.env, PORT: ACC, ACCOUNTS_DIR: mkdtempSync(join(tmpdir(), 'acc-')) }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    if (await fetch(`http://localhost:${ACC}/api/accounts/K0000`).then((r) => r.status === 404, () => false)) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('relay không mở được');
});
test.afterAll(() => void relay?.kill());
test.beforeEach(() => {
  test.skip(!ready(), `cần VITE_RELAY_URL=ws://localhost:${ACC}/lan`);
  test.setTimeout(420_000);
});

const api = async (ctx: BrowserContext) => {
  const net = { delay: 0, off: false };
  await ctx.route(/\/api\/accounts/, async (route) => {
    if (net.delay) await new Promise((r) => setTimeout(r, net.delay));
    if (net.off) return route.abort('internetdisconnected');
    return route.continue().catch(() => {});
  });
  return net;
};
const open = async (ctx: BrowserContext) => {
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  await skipTutorials(page);
  await page.goto(URL);
  return page;
};
const type = async (page: Page, id: string) => {
  for (const c of id) await page.getByTestId(`id-key-${c}`).click();
};
const level = (p: Page) => p.evaluate(() => window.__mca!.app.character?.level ?? null);
async function register(page: Page, name: string) {
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await expect(page.getByTestId('user-id')).toHaveText(/^[A-Z]\d{4}$/);
  const id = (await page.getByTestId('user-id').innerText()).trim();
  await page.getByTestId('id-continue').click();
  await waitForMaze(page);
  return id;
}

/** Máy A: bé cấp 1. Máy B nhập ID, chơi lên cấp 9 → A bị đá. Trả về trang A đang ở màn chọn bé. */
async function owed(browser: Browser, size = SIZES[0]!, second = false) {
  const a = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
  const net = await api(a);
  const page = await open(a);
  const id = await register(page, 'Bơ');
  if (second) {
    await page.evaluate(async () => {
      const app = window.__mca!.app;
      const c = await app.createCharacter({ name: 'Sữa', classId: 'ranger', gender: 'female' });
      await app.accounts.ensure(c.id, c.name);
      await app.accounts.markShown(c.id);
    });
  }
  const b = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
  const other = await open(b);
  await other.getByTestId('login-by-id').click();
  await type(other, id);
  await waitForMaze(other);
  await other.evaluate(async () => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    for (let i = 0; i < 40 && app.character!.level < 9; i++) await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 500 });
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), gold: 4321 });
    await app.syncAccounts();
  });
  const want = { level: (await level(other))!, gold: await other.evaluate(() => window.__mca!.app.character!.gold) };
  expect(want.level).toBeGreaterThanOrEqual(9);
  await b.close();
  await page.reload();
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
  await page.evaluate(() => window.__mca!.app.syncAccounts());
  return { ctx: a, page, id, net, want };
}
const pickKid = (p: Page, name: string) => p.getByTestId('continue').filter({ hasText: name }).click();
/** Nhìn trong `ms`: không lúc nào được thấy Làng bằng bé cấp thấp hơn bản máy chủ. */
async function neverOld(p: Page, want: number, ms: number) {
  const seen: number[] = [];
  for (let t = 0; t < ms; t += 250) {
    const now = await p.evaluate(() => (window.__mca!.app.store.get().screen === 'title' ? null : (window.__mca!.app.character?.level ?? null)));
    if (now !== null) seen.push(now);
    await p.waitForTimeout(250);
  }
  expect(seen.filter((l) => l < want), 'thấy Làng bằng bé cũ').toEqual([]);
}
const entered = async (p: Page, want: { level: number; gold: number }) => {
  await p.waitForFunction((l) => window.__mca?.app.character?.level === l, want.level, { timeout: 60_000 });
  expect(await p.evaluate(() => window.__mca!.app.character!.gold)).toBe(want.gold);
};

for (const ms of [1700, 2500])
  test(`TC-103I-1-1-3: chậm ${ms} ms, 667×375 → giữ màn nhập ID, 📶 hiện và đọc, quay lại nhập lại được bản máy chủ`, async ({ browser }) => {
    const s = await owed(browser);
    await pickKid(s.page, 'Bơ');
    await expect(s.page.getByTestId('id-login')).toBeVisible();
    await spy(s.page);
    s.net.delay = ms;
    await type(s.page, s.id);
    await neverOld(s.page, s.want.level, 15_000);
    if (await s.page.getByTestId('id-login').isVisible()) {
      await expect(s.page.getByTestId('id-msg')).toHaveText(NET);
      expect((await heard(s.page)).join(' ')).toContain('Chưa có mạng');
      await s.page.getByTestId('id-cancel').click();
      s.net.delay = 0;
      await pickKid(s.page, 'Bơ');
      await type(s.page, s.id);
    }
    await entered(s.page, s.want);
  });

test('TC-103I-1-1-5: mất mạng giữa lúc nhập → 📶, không vào; có lại → nhận bản máy chủ rồi mới vào', async ({ browser }) => {
  const s = await owed(browser);
  await pickKid(s.page, 'Bơ');
  await type(s.page, s.id.slice(0, 3));
  s.net.off = true;
  await type(s.page, s.id.slice(3));
  await expect(s.page.getByTestId('id-msg')).toHaveText(NET);
  await expect(s.page.getByTestId('id-login')).toBeVisible();
  await neverOld(s.page, s.want.level, 3_000);
  s.net.off = false;
  await type(s.page, s.id);
  await entered(s.page, s.want);
});

test('TC-103I-1-4-1: đóng hẳn app, mở lại khi mạng chậm, chọn bé còn nợ → không cho chơi, về nhập ID', async ({ browser }) => {
  const s = await owed(browser);
  await s.page.close();
  s.net.delay = 2500;
  const page = await open(s.ctx);
  await pickKid(page, 'Bơ');
  await expect(page.getByTestId('id-login')).toBeVisible();
  await type(page, s.id);
  await neverOld(page, s.want.level, 15_000);
});

test('TC-103I-1-4-2: mở lại khi mất mạng → vẫn không cho chơi, 📶; có mạng → bản máy chủ rồi vào', async ({ browser }) => {
  const s = await owed(browser);
  await s.page.close();
  s.net.off = true;
  const page = await open(s.ctx);
  await pickKid(page, 'Bơ');
  await expect(page.getByTestId('id-login')).toBeVisible();
  await type(page, s.id);
  await expect(page.getByTestId('id-msg')).toHaveText(NET);
  await neverOld(page, s.want.level, 3_000);
  s.net.off = false;
  await type(page, s.id);
  await entered(page, s.want);
});

for (const size of SIZES)
  test(`TC-103I-1-5-1 · ${size.width}×${size.height}: quay lại từ màn chờ của bé A, bé B chơi và lưu bình thường, A vẫn chờ`, async ({ browser }) => {
    const s = await owed(browser, size, true);
    await pickKid(s.page, 'Bơ');
    s.net.delay = 2500;
    await type(s.page, s.id);
    const back = s.page.getByTestId('id-cancel');
    await expect(back).toBeVisible();
    const box = (await back.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    await back.click();
    s.net.delay = 0;
    await pickKid(s.page, 'Sữa');
    await waitForMaze(s.page);
    const mine = await s.page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId!, requestId: crypto.randomUUID(), gold: 55 });
      return { gold: app.character!.gold, id: (await app.accounts.idOf(app.store.get().charId!))! };
    });
    await s.page.evaluate(() => window.__mca!.app.syncAccounts());
    const onServer = (await (await fetch(`http://localhost:${ACC}/api/accounts/${mine.id}`)).json()) as { save: { character: { gold: number } } };
    expect(onServer.save.character.gold).toBe(mine.gold);
    await s.page.evaluate(() => window.__mca!.app.switchPlayer());
    s.net.off = true;
    await pickKid(s.page, 'Bơ');
    await expect(s.page.getByTestId('id-login')).toBeVisible();
    await neverOld(s.page, s.want.level, 3_000);
  });
