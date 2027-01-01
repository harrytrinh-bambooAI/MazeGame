import { expect, test, type BrowserContext } from '@playwright/test';

// PD-838: kho lưu bị cửa sổ game cũ giữ → bảo bố mẹ đóng cửa sổ kia (không nút Tải lại); đóng xong game tự vào.
const ASK = '🪟 Bố mẹ ơi, đóng cửa sổ game kia giúp con nhé!';

/** Cửa sổ kia: mở kho đúng số cấu trúc 2 của mã 0.9.x và KHÔNG tự đóng khi bị hỏi (bị máy cho ngủ). */
async function holdStorage(ctx: BrowserContext) {
  await ctx.route('**/__hold', (r) => r.fulfill({ contentType: 'text/html', body: '<p>giữ kho</p>' }));
  const old = await ctx.newPage();
  await old.goto('/__hold');
  await old.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('me-cung-anh-sang', 2);
        open.onupgradeneeded = () => {
          for (const s of ['characters', 'items', 'stacks', 'ledger', 'grants', 'meta', 'backups', 'sales', 'shops', 'mazes']) {
            const os = open.result.createObjectStore(s);
            if (!['characters', 'meta', 'backups'].includes(s)) os.createIndex('charId', 'charId');
          }
        };
        open.onsuccess = () => {
          (window as unknown as { __db: IDBDatabase }).__db = open.result;
          resolve();
        };
        open.onerror = () => reject(open.error);
      }),
  );
  return () => old.evaluate(() => (window as unknown as { __db: IDBDatabase }).__db.close());
}

for (const v of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test(`PD-838 · kho bị giữ ở ${v.width}: đúng câu, không nút Tải lại, đóng cửa sổ kia thì tự vào`, async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ baseURL, viewport: v, hasTouch: true, isMobile: true });
    const close = await holdStorage(ctx);
    const page = await ctx.newPage();
    await page.goto('/');
    const notice = page.getByTestId('notice-error');
    await expect(notice).toContainText(ASK);
    await page.waitForTimeout(5500); // quá mốc "tải chậm" 5 giây: câu không bị thay bằng câu cũ
    await expect(notice.locator('span')).toHaveText(ASK);
    await expect(notice.getByRole('button', { name: 'Tải lại' })).toHaveCount(0);
    await page.screenshot({ path: `test-results/old-tab-hold-${v.width}.png` });
    await close();
    await page.waitForFunction(() => !!window.__mca);
    await expect(notice).toHaveCount(0);
    await expect(page.locator('.loading')).toHaveCount(0);
    await ctx.close();
  });
}

test('PD-838 · tải chậm mà không bị chặn: giữ câu và nút cũ', async ({ page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => ({}) as IDBOpenDBRequest; // mở kho treo, không báo gì
  });
  await page.goto('/');
  const notice = page.getByTestId('notice-error');
  await expect(notice).toContainText('game gặp trục trặc nhỏ', { timeout: 20_000 });
  await expect(notice.getByRole('button', { name: 'Tải lại' })).toBeVisible();
});
