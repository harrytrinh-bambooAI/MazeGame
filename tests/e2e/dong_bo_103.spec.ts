// TC-103S-2-2, 2-3 (K-416-V2, K-260101-467): đồng bộ không nuốt việc bé đang chơi vừa làm.
// Cần dev server đặt VITE_RELAY_URL=ws://localhost:<RELAY_PORT>/lan; bài tự bật relay CỤC BỘ (kho tệp tạm, chỉ ID thử). Thiếu thì BỎ QUA.
// Việc «bán / rèn / nhận thưởng» được thay bằng lệnh ghi dev.grant dồn liên tục (cùng đường ghi save).
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { skipTutorials, submitCreate, waitForMaze } from './helpers';

const PORT = process.env['RELAY_PORT'] ?? '';
const URL = '/?res=1&id';
const api = (id: string) => `http://localhost:${PORT}/api/accounts/${id}`;
const serverGold = async (id: string) => Number(JSON.stringify(((await (await fetch(api(id))).json()) as { save: unknown }).save).match(/"gold":(\d+)/)?.[1] ?? -1);
let relay: ChildProcess | undefined;

test.skip(!(process.env['VITE_RELAY_URL'] ?? '').includes(`:${PORT}/`), 'cần VITE_RELAY_URL=ws://localhost:<RELAY_PORT>/lan');
test.describe.configure({ mode: 'default' });
test.beforeAll(async () => {
  relay = spawn('node', ['tools/relay/relay-server.mjs'], { env: { ...process.env, PORT, ACCOUNTS_DIR: mkdtempSync(join(process.env['SHOTS'] ?? tmpdir(), 'acc-')) }, stdio: 'ignore' });
  await expect.poll(() => fetch(api('K0000')).then((r) => r.status, () => 0)).toBe(404);
});
test.afterAll(() => void relay?.kill());

async function machine(browser: Browser) {
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('console', (m) => void (m.type() === 'error' && errors.push(m.text())));
  page.on('pageerror', (e) => void errors.push(String(e)));
  await skipTutorials(page);
  await page.goto(URL);
  return { ctx, page, errors };
}
async function newKid(page: Page, name: string) {
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await expect(page.getByTestId('user-id')).toHaveText(/^[A-Z]\d{4}$/);
  const id = (await page.getByTestId('user-id').innerText()).trim();
  await page.getByTestId('id-continue').click();
  await waitForMaze(page);
  return id;
}
const grant = (page: Page, gold: number) => page.evaluate(async (g) => {
  const app = window.__mca!.app as any;
  return (await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: crypto.randomUUID(), gold: g })).ok as boolean;
}, gold);
const kids = (page: Page) => page.evaluate(() => (window.__mca!.app as any).store.get().characters.map((c: any) => `${c.name}:${c.gold}`).sort() as string[]);
const reload = async (page: Page) => {
  await page.reload();
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
};

/** Máy 1 có bé A (Kem) và bé B (Na), đang chơi B; máy 2 vào ID của A, chơi thêm 500 vàng rồi đồng bộ. */
async function setup(browser: Browser) {
  const M1 = await machine(browser);
  const idA = await newKid(M1.page, 'Kem');
  expect(await grant(M1.page, 10)).toBe(true);
  await M1.page.evaluate(() => (window.__mca!.app as any).syncAccounts());
  await M1.page.evaluate(() => window.__mca!.app.switchPlayer());
  await M1.page.getByTestId('new-player').click();
  const idB = await newKid(M1.page, 'Na');
  const M2 = await machine(browser);
  await M2.page.getByTestId('login-by-id').click();
  for (const c of idA) await M2.page.getByTestId(`id-key-${c}`).click();
  await M2.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
  expect(await grant(M2.page, 500)).toBe(true);
  await M2.page.evaluate(() => (window.__mca!.app as any).syncAccounts());
  await reload(M2.page);
  await expect.poll(() => serverGold(idA), { timeout: 60_000, message: 'máy chủ nhận bản bé A của máy 2' }).toBe(510);
  // «đang chơi bé B ở Căn cứ»: đồng bộ chỉ ghi đè ở sảnh / Căn cứ, không giữa ván.
  await M1.page.evaluate(() => (window.__mca!.app as any).openBase((window.__mca!.app as any).store.get().charId));
  await M1.page.waitForFunction(() => window.__mca!.app.store.get().screen === 'base');
  return { M1, M2, idA, idB };
}

/** Bé B còn đủ; bé A: phiên trên máy 1 đã bị máy 2 thay («mỗi ID một phiên») nên bé chọn lại A và nhập ID thì nhận bản mới. */
async function openA(page: Page, idA: string, n: number) {
  await expect.poll(() => kids(page), { message: 'bé B còn đủ, không nhân đôi bé' }).toContain(`Na:${n}`);
  console.log(`bé A trên máy 1 trước khi nhập lại ID: ${JSON.stringify(await kids(page))}`);
  await page.getByTestId('continue').filter({ hasText: 'Kem' }).click();
  await expect(page.getByTestId('id-login'), 'bé A bị máy khác thay phiên: hỏi lại ID').toBeVisible();
  for (const c of idA) await page.getByTestId(`id-key-${c}`).click();
  await page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
  await expect.poll(() => kids(page), { timeout: 90_000, message: 'A đúng bản máy 2, B đủ, không nhân đôi' }).toEqual(['Kem:510', `Na:${n}`]);
}

/** Bé B ghi dồn trong `ms`; `during` chạy xen giữa. Trả về số vàng đã ghi được. */
async function busy(page: Page, ms: number, during: (n: number) => Promise<unknown> = async () => {}) {
  let n = 0;
  for (const end = Date.now() + ms; Date.now() < end; ) {
    if (await grant(page, 1)) n++;
    await during(n);
    await page.waitForTimeout(250);
  }
  return n;
}

test('TC-103S-2-2 hai bé một máy: đồng bộ tự chạy trong lúc bé B ghi liên tục 2 phút; bé B không mất việc, bé A nhận bản mới', async ({ browser }) => {
  test.setTimeout(600_000);
  const { M1, M2, idA, idB } = await setup(browser);
  const gets: number[] = [];
  M1.page.on('request', (r) => void (r.url().includes('/api/accounts/') && gets.push(Date.now())));
  const t0 = Date.now();
  const n = await busy(M1.page, 125_000);
  const calls = gets.filter((t) => t > t0 + 20_000).length;
  console.log(`S-2-2: ${n} lệnh ghi, ${gets.length} lượt gọi /api trong ${Math.round((Date.now() - t0) / 1000)} s`);
  expect(calls, 'đồng bộ tự chạy trong lúc ghi').toBeGreaterThan(0);
  expect(await M1.page.evaluate(() => window.__mca!.app.character!.gold), 'bé B đủ mọi việc trước khi tải lại').toBe(n);
  await reload(M1.page);
  await openA(M1.page, idA, n);
  await expect.poll(() => serverGold(idB), { timeout: 90_000, message: 'máy chủ có bản bé B' }).toBe(n);
  expect(await serverGold(idA), 'bản bé A trên máy chủ không bị máy 1 đè').toBe(510);
  expect(M1.errors, '0 lỗi console').toEqual([]);
  await M1.ctx.close();
  await M2.ctx.close();
});

test('TC-103S-2-3 hai máy: máy 1 đồng bộ trong lúc bé B đang ghi; bé B không mất, bé A đúng bản máy 2, không nhân đôi', async ({ browser }) => {
  test.setTimeout(600_000);
  const { M1, M2, idA, idB } = await setup(browser);
  let syncs = 0;
  const n = await busy(M1.page, 40_000, async (k) => {
    if (k % 10 === 1) { syncs++; await M1.page.evaluate(() => void (window.__mca!.app as any).syncAccounts()); }
  });
  console.log(`S-2-3: ${n} lệnh ghi, ${syncs} lần đồng bộ xen giữa`);
  await M1.page.evaluate(() => (window.__mca!.app as any).syncAccounts());
  expect(await M1.page.evaluate(() => window.__mca!.app.character!.gold), 'không việc nào của bé B bị nuốt').toBe(n);
  await reload(M1.page);
  await openA(M1.page, idA, n);
  await expect.poll(() => serverGold(idB), { timeout: 90_000 }).toBe(n);
  expect(await serverGold(idA), 'bản bé A trên máy chủ không bị máy 1 đè').toBe(510);
  expect(M1.errors, '0 lỗi console').toEqual([]);
  await M1.ctx.close();
  await M2.ctx.close();
});
