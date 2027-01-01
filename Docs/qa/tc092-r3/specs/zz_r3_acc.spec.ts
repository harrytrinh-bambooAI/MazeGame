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

test('ACC-ID · ✖ gỡ khỏi máy này (máy chủ còn) + máy bị đá nhập lại ID nhận bản máy chủ', async ({ browser }) => {
  test.skip(!(process.env['VITE_RELAY_URL'] ?? '').includes(':5432'), 'cần VITE_RELAY_URL=ws://localhost:5432/lan');
  const { spawn } = await import('node:child_process');
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const relay = spawn('node', ['tools/relay/relay-server.mjs'], { env: { ...process.env, PORT: '5432', ACCOUNTS_DIR: mkdtempSync(join(tmpdir(), 'acc-')) }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 50; i++) {
      if (await fetch('http://localhost:5432/api/accounts/K0000').then((r) => r.status === 404, () => false)) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    const mk = async () => {
      const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } });
      const page = await ctx.newPage();
      await skipTutorials(page);
      return { ctx, page };
    };
    const serverGold = async (id: string) => JSON.stringify((await (await fetch(`http://localhost:5432/api/accounts/${id}`)).json()).save).match(/"gold":(\d+)/)?.[1];
    const A = await mk();
    await A.page.goto(URL);
    await A.page.getByTestId('register-name').fill('Kem');
    await A.page.keyboard.press('Enter');
    await expect(A.page.getByTestId('user-id')).toHaveText(/^K\d{4}$/);
    const id = (await A.page.getByTestId('user-id').innerText()).trim();
    await A.page.getByTestId('id-continue').click();
    await waitForMaze(A.page);
    await A.page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId!, requestId: crypto.randomUUID(), gold: 777 });
    });
    await A.page.reload();
    await A.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    await expect.poll(() => serverGold(id)).toBe('777');

    await bigEnough(A.page, ['account-delete']);
    await A.page.getByTestId('account-delete').click();
    await A.page.getByTestId('delete-confirm-name').fill('kem');
    await A.page.getByTestId('delete-confirm').click();
    await expect(A.page.getByTestId('continue')).toHaveCount(0);
    for (const t of [0,1500,4000]) { await A.page.waitForTimeout(t); console.log('R3CHARS t='+t, JSON.stringify(await A.page.evaluate(() => window.__mca!.app.store.get().characters.map((c:any)=>({id:c.id,name:c.name}))))); }
    await A.page.screenshot({ path: '/Users/harry/.claude/jobs/51cfd598/tmp/h399ev/acc-after-delete.png' });
    expect(await A.page.evaluate(() => window.__mca!.app.store.get().characters.length)).toBe(0);
    expect(await serverGold(id)).toBe('777'); // máy chủ còn nguyên
    await A.page.getByTestId('login-by-id').click();
    await keys(A.page, id);
    await A.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
    expect(await gold(A.page)).toBe(777); // lấy lại từ máy chủ

    // B đăng nhập → A (đang ở màn chọn người) bị đá.
    await A.page.reload();
    await A.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    const B = await mk();
    await B.page.goto(URL);
    await B.page.getByTestId('login-by-id').click();
    await keys(B.page, id);
    await B.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
    await A.page.evaluate(() => window.__mca!.app.syncAccounts());
    await expect.poll(() => A.page.evaluate(() => window.__mca!.app.store.get().toasts.some((t) => t.text.includes('🔒')))).toBe(true);
    await A.ctx.close();
    await B.ctx.close();
  } finally {
    relay.kill();
  }
});

