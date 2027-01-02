// K-251231-902 · S98-37..40 (PD-813, 815, 816, 818). 667×375 và 932×430. Ảnh: đặt PO_SHOTS=<thư mục>.
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, skipTutorials, waitForMaze, submitCreate } from './helpers';

test.setTimeout(400_000);
const SHOTS = process.env['PO_SHOTS'];
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` });
};
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const noScroll = (page: Page) => page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight + 1);

for (const vp of SIZES) {
  test(`S98-37 · màn Dừng: Học chơi / Đọc to là hình, nhóm một bước không số · ${vp.w}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    await newGameByKeyboard(page, 'Bao');
    await waitForMaze(page);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('pause-bar')).toBeVisible();
    await expect(page.getByTestId('map-canvas')).toBeVisible();
    await expect(page.locator('.mf-paged.measuring')).toHaveCount(0);
    await shot(page, 's37-pause');
    for (const id of ['replay-coach', 'read-aloud-toggle']) {
      const b = page.getByTestId(id);
      await expect(b.locator('.icon:not(.ph)')).toBeVisible();
      expect(await b.innerText()).not.toMatch(/❓|🔊|🔇/);
      const r = (await b.boundingBox())!;
      expect(Math.min(r.width, r.height), id).toBeGreaterThanOrEqual(44);
    }
    for (const g of await page.getByTestId('map-group').all()) expect(await g.innerText()).not.toMatch(/\b0\/1\b|\b1\/1\b/);
    expect(await noScroll(page)).toBe(true);
  });

  test(`S98-38 · nhập ID: mất mạng báo «chưa có mạng», 404 vẫn «ID chưa đúng» · ${vp.w}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    await skipTutorials(page);
    let mode: 'off' | '404' = 'off';
    await page.route('**/fake-acc/**', (r) => (mode === 'off' ? r.abort('internetdisconnected') : r.fulfill({ status: 404, body: '{"error":"not_found"}' })));
    await page.goto('/?res=1&id');
    await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 60_000 });
    await page.keyboard.type('Kem');
    await submitCreate(page);
    await page.getByTestId('id-continue').click();
    await waitForMaze(page);
    await page.reload();
    await expect(page.getByTestId('login-by-id')).toBeVisible({ timeout: 60_000 });
    // Bản thử không có relay: gắn kho máy chủ thật của app vào một đường giả (bị chặn bằng page.route).
    await page.evaluate(async () => {
      const load = (p: string) => import(/* @vite-ignore */ p);
      const [server, local] = await Promise.all([load('/src/app/accountServer.ts'), load('/src/app/accountId.ts')]);
      const kv = { get: (k: string) => localStorage.getItem(k), set: (k: string, v: string) => localStorage.setItem(k, v) };
      const store = new server.SyncedAccountStore(new local.LocalAccountStore(kv), new server.HttpAccountApi(`${location.origin}/fake-acc`), { exportSave: async () => null, importSave: async () => null }, kv);
      Object.assign(window.__mca!.app, { accounts: store });
    });
    await page.getByTestId('login-by-id').click();
    const keys = async (id: string) => {
      for (const c of id) await page.getByTestId(`id-key-${c}`).click();
    };
    await keys('Z0000');
    await expect(page.getByTestId('id-msg')).not.toHaveText('');
    await shot(page, 's38-offline');
    await expect(page.getByTestId('id-msg')).toHaveText('📶 Chưa có mạng');
    expect(await noScroll(page)).toBe(true);
    mode = '404';
    await keys('Z0000');
    await expect(page.getByTestId('id-msg')).toHaveText('❓ ID chưa đúng');
  });

  test(`S98-39 · bản lưu hỏng: câu cho bé / bố mẹ, không tiếng Anh, chi tiết ở console · ${vp.w}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    const logs: string[] = [];
    page.on('console', (m) => logs.push(m.text()));
    await newGameByKeyboard(page, 'Bao');
    await waitForMaze(page);
    // PD-806 (K-251231-861): bản ghi mồ côi là rác, bị bỏ êm; muốn không khôi phục được thì phải hỏng đồ của chính bé.
    await page.evaluate(
      () =>
        new Promise<void>((done, fail) => {
          const open = indexedDB.open('me-cung-anh-sang');
          open.onerror = () => fail(open.error);
          open.onsuccess = () => {
            const tx = open.result.transaction(['characters', 'stacks', 'backups'], 'readwrite');
            tx.objectStore('backups').clear();
            const ids = tx.objectStore('characters').getAll();
            ids.onsuccess = () => {
              const charId = (ids.result as { id: string }[])[0]!.id;
              tx.objectStore('stacks').put({ charId, key: 'mat:moss_shard', qty: -1 }, `${charId}:mat:moss_shard`);
            };
            tx.oncomplete = () => (open.result.close(), done());
          };
        }),
    );
    await page.reload();
    const banner = page.locator('.banner');
    await expect(banner).toBeVisible({ timeout: 60_000 });
    await shot(page, 's39-banner');
    await expect(banner).toHaveText('🛠️ Bản lưu bị lỗi. Nhờ bố mẹ bật mạng rồi mở lại game.');
    await expect(page.getByText('đã được khôi phục từ bản sao lưu')).toHaveCount(0); // khôi phục không được thì không báo đã khôi phục
    expect(logs.join('\n')).toMatch(/qty|✖/);
    expect(await noScroll(page)).toBe(true);
  });

  for (const [cls, name] of [['guardian', 'Hộ Vệ'], ['mage', 'Pháp Sư'], ['ranger', 'Xạ Thủ'], ['assassin', 'Sát Thủ'], ['alchemist', 'Dược Sĩ']] as const) {
    test(`S98-40 · cây kỹ năng ${name} không còn trái tim · ${vp.w}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await newGameByKeyboard(page, 'Bo', { query: '&cls2&cls3' });
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40'); for (const m of [10, 20, 30, 40]) await app.runCheat('flag story:TL-${cls}-' + m);`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await page.getByTestId('book-sub-talent').click();
      const ring = page.getByTestId('talent-ring');
      await expect(ring).toBeVisible();
      await expect(page.getByTestId('talent-node-loi1.1').or(page.locator('[data-testid^="talent-node-"]').first()).first()).toBeVisible();
      await page.waitForTimeout(800);
      await shot(page, `s40-${cls}`);
      expect(await ring.innerText()).not.toMatch(/❤|💖|♥/);
      expect(await noScroll(page)).toBe(true);
    });
  }
}
