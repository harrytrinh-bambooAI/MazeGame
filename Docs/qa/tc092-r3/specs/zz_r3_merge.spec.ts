import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// ACC-02/03 (bản chạy trên máy): đăng ký → nhận User ID (chữ đầu + 4 số) → thoát → nhập ID vào đúng nhân vật;
// save cũ tự được cấp ID mà không mất dữ liệu; ID sai báo trung tính, sai nhiều bị chặn tạm. `?id` bật luồng ID trong trình duyệt tự động hóa.
const URL = '/?res=1&id';

const keys = async (page: Page, id: string) => {
  for (const c of id) await page.getByTestId(`id-key-${c}`).click();
};
const noScroll = (page: Page) => page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight + 1 && document.scrollingElement!.scrollWidth <= innerWidth + 1);
const bigEnough = async (page: Page, ids: string[]) => {
  for (const id of ids) {
    const b = (await page.getByTestId(id).first().boundingBox())!;
    expect(b.width, id).toBeGreaterThanOrEqual(44);
    expect(b.height, id).toBeGreaterThanOrEqual(44);
  }
};
const gold = (page: Page) => page.evaluate(() => window.__mca!.app.character!.gold);


test('R3-5 · A cấp 12 / B cấp 10 lệch sẵn: máy bị đá nhập lại ID luôn nhận bản máy chủ (không đè)', async ({ browser }) => {
  test.skip(!(process.env['VITE_RELAY_URL'] ?? '').includes(':5432'), 'cần VITE_RELAY_URL=ws://localhost:5432/lan');
  const { spawn } = await import('node:child_process');
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const relay = spawn('node', ['tools/relay/relay-server.mjs'], { env: { ...process.env, PORT: '5432', ACCOUNTS_DIR: mkdtempSync(join(tmpdir(), 'acc-')) }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 50; i++) { if (await fetch('http://localhost:5432/api/accounts/K0000').then((r) => r.status === 404, () => false)) break; await new Promise((r) => setTimeout(r, 200)); }
    const mk = async () => { const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } }); const page = await ctx.newPage(); await skipTutorials(page); return { ctx, page }; };
    const serverLv = async (id: string) => { const j = (await (await fetch(`http://localhost:5432/api/accounts/${id}`)).json()).save; const c = j?.character ?? j?.characters?.[0] ?? null; if (!c) console.log('R3KEYS', Object.keys(j ?? {}).join(',')); return Number(c?.level); };
    const lv = (p: Page) => p.evaluate(() => window.__mca!.app.character!.level);
    const toLevel = (p: Page, target: number) => p.evaluate(async (t) => {
      const app = window.__mca!.app;
      for (let i = 0; i < 200 && app.character!.level < t; i++) await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().characters[0]!.id, requestId: crypto.randomUUID(), exp: 300 });
      await app.syncAccounts();
      return app.character!.level;
    }, target);
    const A = await mk();
    await A.page.goto(URL);
    await A.page.getByTestId('register-name').fill('Kem');
    await A.page.keyboard.press('Enter');
    await expect(A.page.getByTestId('user-id')).toHaveText(/^K\d{4}$/);
    const id = (await A.page.getByTestId('user-id').innerText()).trim();
    await A.page.getByTestId('id-continue').click();
    await waitForMaze(A.page);
    await A.page.reload();
    await A.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    // B nhập ID (A bị thay phiên), B lên cấp 10 rồi đồng bộ → máy chủ cấp 10
    const B = await mk();
    await B.page.goto(URL);
    await B.page.getByTestId('login-by-id').click();
    await keys(B.page, id);
    await B.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
    const lvB = await toLevel(B.page, 10);
    console.log('R3-5 B lên cấp', lvB);
    await B.page.reload();
    await B.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    await expect.poll(() => serverLv(id), { timeout: 15000 }).toBe(lvB);
    // A (bị đá, bản cục bộ cấp 1) nhập lại ID → nhận cấp B (10), rồi lên cấp 12 → máy chủ 12
    await A.page.reload();
    await A.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    await A.page.getByTestId('continue').first().click();
    await expect(A.page.getByTestId('id-login')).toBeVisible();
    await keys(A.page, id);
    await A.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
    const lvA1 = await lv(A.page);
    console.log('R3-5 A sau nhập lại ID: cấp', lvA1, '(B =', lvB, ')');
    expect(lvA1).toBe(lvB);
    const lvA = await toLevel(A.page, 12);
    console.log('R3-5 A lên cấp', lvA);
    await A.page.reload();
    await A.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    await expect.poll(() => serverLv(id), { timeout: 15000 }).toBe(lvA);
    // B (cục bộ cấp 10, đã bị đá) về màn chọn: không đè máy chủ; nhập lại ID → nhận cấp 12
    await B.page.reload();
    await B.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    await B.page.waitForTimeout(3000);
    expect(await serverLv(id), 'máy chủ không bị B (cấp 10) đè').toBe(lvA);
    await B.page.getByTestId('continue').first().click();
    await expect(B.page.getByTestId('id-login')).toBeVisible();
    await keys(B.page, id);
    await B.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
    expect(await lv(B.page), 'B nhận bản máy chủ cấp 12').toBe(lvA);
    expect(await serverLv(id)).toBe(lvA);
    await A.ctx.close(); await B.ctx.close();
  } finally { relay.kill(); }
});
