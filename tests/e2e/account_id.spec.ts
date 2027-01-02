import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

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

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test(`ACC-ID · đăng ký thấy ID, thoát, nhập ID vào đúng nhân vật, ID sai, chặn tạm · ${vp.width}×${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await skipTutorials(page);
    await page.goto(URL);
    await expect(page.getByTestId('register-name')).toBeFocused();
    await page.keyboard.type('Kem');
    await submitCreate(page);

    // Màn "nhớ ID này": ID to, có 🔊, nút ≥ 44 px, không cuộn.
    const idEl = page.getByTestId('user-id');
    await expect(idEl).toHaveText(/^K\d{4}$/);
    const id = (await idEl.innerText()).trim();
    await bigEnough(page, ['id-speak', 'id-continue']);
    expect(await noScroll(page)).toBe(true);
    await page.screenshot({ path: `test-results/account-id-reveal-${vp.width}.png` });
    await page.getByTestId('id-continue').click();
    await waitForMaze(page);
    await page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId!, requestId: crypto.randomUUID(), gold: 77 });
    });

    // Xem lại ID ở Cài đặt.
    await page.evaluate(() => window.__mca!.app.openSettings());
    await expect(page.getByTestId('settings-id-value')).toHaveText(id);

    // Thoát (tải lại) → vào bằng ID.
    await page.reload();
    await page.getByTestId('login-by-id').click();
    await expect(page.getByTestId('id-login')).toBeVisible();
    await bigEnough(page, ['id-key-A', 'id-key-Z', 'id-cancel']);
    expect(await noScroll(page)).toBe(true);
    await page.screenshot({ path: `test-results/account-id-letters-${vp.width}.png` });

    // ID sai: báo trung tính (không nói "không tồn tại"), gõ lại được.
    await keys(page, 'Z0000');
    await expect(page.getByTestId('id-msg')).toContainText('ID chưa đúng');
    await expect(page.getByTestId('id-slots')).toHaveAttribute('data-filled', '0');
    await bigEnough(page, ['id-key-A']);
    // ID đúng → đúng nhân vật, đúng save.
    await keys(page, id);
    await page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
    expect(await gold(page)).toBe(77);

    // Sai nhiều lần → chặn tạm ⏳ (còn sau khi tải lại), phím tắt.
    await page.evaluate(() => window.__mca!.app.switchPlayer());
    await page.getByTestId('login-by-id').click();
    for (let i = 0; i < 5; i++) {
      await keys(page, 'Z0000');
      await expect(page.getByTestId('id-msg')).toContainText(i < 4 ? 'ID chưa đúng' : 'Chờ');
      if (i < 4) await expect(page.getByTestId('id-slots')).toHaveAttribute('data-filled', '0');
    }
    await expect(page.getByTestId('id-wait')).toBeVisible();
    const secs = Number(await page.getByTestId('id-wait-secs').innerText());
    expect(secs).toBeGreaterThan(50);
    expect(secs).toBeLessThanOrEqual(60);
    await expect(page.getByTestId('id-key-A')).toBeDisabled();
    expect(await noScroll(page)).toBe(true);
    await page.screenshot({ path: `test-results/account-id-lock-${vp.width}.png` });
    await page.reload();
    await page.getByTestId('login-by-id').click();
    await page.getByTestId('id-cancel').click();
    await page.getByTestId('login-by-id').click();
    await expect(page.getByTestId('id-wait')).toHaveCount(0); // chưa gõ: chưa biết khoá
    await keys(page, id); // đang khoá: ID đúng cũng chưa vào
    await expect(page.getByTestId('id-wait')).toBeVisible();
  });
}

// K-260101-432: 5432 thường là PostgreSQL trên máy dùng chung — đổi cổng relay thử bằng ACC_PORT (mặc định như cũ).
const ACC = process.env['ACC_PORT'] ?? '5432';

test('ACC-ID · save cũ (chưa ID) được cấp ID, hiện cho bé, dữ liệu giữ nguyên', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await skipTutorials(page);
  await page.goto(URL);
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const c = await app.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'male' });
    await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), gold: 55 });
    localStorage.removeItem('mca.userIds.v1'); // như bản cũ: chưa có ID
  });
  await page.reload();
  await page.getByTestId('continue').filter({ hasText: 'Sữa' }).click();
  await expect(page.getByTestId('id-reveal')).toBeVisible();
  await expect(page.getByTestId('user-id')).toHaveText(/^S\d{4}$/); // ID cấp bất đồng bộ: lúc mới hiện thẻ còn '…'
  const id = (await page.getByTestId('user-id').innerText()).trim();
  await page.getByTestId('id-continue').click();
  await page.waitForFunction(() => window.__mca?.app.character?.name === 'Sữa');
  expect(await gold(page)).toBe(55);
  // Lần sau không hiện lại; ID giữ nguyên ở Cài đặt.
  await page.evaluate(() => window.__mca!.app.openSettings());
  await expect(page.getByTestId('settings-id-value')).toHaveText(id);
  await page.reload();
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('id-reveal')).toHaveCount(0);
  await page.waitForFunction(() => window.__mca?.app.character?.name === 'Sữa');
});

// Máy chủ thật (relay cục bộ): chạy khi đặt VITE_RELAY_URL=ws://localhost:5432/lan trước khi bật dev server (xem ghi chú cuối spec).
test('ACC-ID · máy chủ: đăng ký ở máy A, nhập ID ở máy B (trình duyệt mới) ra đúng nhân vật + save', async ({ browser }) => {
  test.skip(!(process.env['VITE_RELAY_URL'] ?? '').includes(`:${ACC}`), `cần VITE_RELAY_URL=ws://localhost:${ACC}/lan`);
  const { spawn } = await import('node:child_process');
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const relay = spawn('node', ['tools/relay/relay-server.mjs'], { env: { ...process.env, PORT: ACC, ACCOUNTS_DIR: mkdtempSync(join(tmpdir(), 'acc-')) }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 50; i++) {
      if (await fetch(`http://localhost:${ACC}/api/accounts/K0000`).then((r) => r.status === 404, () => false)) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    const mk = async () => {
      const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } });
      const page = await ctx.newPage();
      await skipTutorials(page);
      return { ctx, page };
    };
    const A = await mk();
    await A.page.goto(URL);
    await A.page.getByTestId('register-name').fill('Kem');
    await submitCreate(A.page);
    await expect(A.page.getByTestId('user-id')).toHaveText(/^K\d{4}$/);
    const id = (await A.page.getByTestId('user-id').innerText()).trim();
    expect((await fetch(`http://localhost:${ACC}/api/accounts/${id}`)).status).toBe(200); // máy chủ đã có tài khoản
    await A.page.getByTestId('id-continue').click();
    await waitForMaze(A.page);
    await A.page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId!, requestId: crypto.randomUUID(), gold: 77 });
    });
    await A.page.reload(); // mở lại app → đồng bộ save mới lên máy chủ
    await A.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    await expect.poll(async () => JSON.stringify(await (await fetch(`http://localhost:${ACC}/api/accounts/${id}`)).json()).includes('"gold":77')).toBe(true);

    const B = await mk(); // máy khác: chưa có nhân vật nào
    await B.page.goto(URL);
    await B.page.getByTestId('login-by-id').click();
    await keys(B.page, id);
    await B.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
    expect(await gold(B.page)).toBe(77);
    await A.ctx.close();
    await B.ctx.close();
  } finally {
    relay.kill();
  }
});

// K-251229-383: một phiên mỗi ID — B nhập ID thì A bị đá về màn đăng nhập, A không ghi đè được nữa, nhập lại ID thì vào lại.
test('ACC-ID · một phiên mỗi ID: B đăng nhập cùng ID → A bị đá về màn nhập ID, không ghi đè được', async ({ browser }) => {
  test.skip(!(process.env['VITE_RELAY_URL'] ?? '').includes(`:${ACC}`), `cần VITE_RELAY_URL=ws://localhost:${ACC}/lan`);
  const { spawn } = await import('node:child_process');
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const relay = spawn('node', ['tools/relay/relay-server.mjs'], { env: { ...process.env, PORT: ACC, ACCOUNTS_DIR: mkdtempSync(join(tmpdir(), 'acc-')) }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 50; i++) {
      if (await fetch(`http://localhost:${ACC}/api/accounts/K0000`).then((r) => r.status === 404, () => false)) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    const mk = async () => {
      const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } });
      const page = await ctx.newPage();
      await skipTutorials(page);
      return { ctx, page };
    };
    const serverGold = async (id: string) => JSON.stringify((await (await fetch(`http://localhost:${ACC}/api/accounts/${id}`)).json()).save).match(/"gold":(\d+)/)?.[1];
    const A = await mk();
    await A.page.goto(URL);
    await A.page.getByTestId('register-name').fill('Kem');
    await submitCreate(A.page);
    await expect(A.page.getByTestId('user-id')).toHaveText(/^K\d{4}$/);
    const id = (await A.page.getByTestId('user-id').innerText()).trim();
    await A.page.getByTestId('id-continue').click();
    await waitForMaze(A.page);
    await A.page.reload();
    await A.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');

    const B = await mk(); // máy B nhập cùng ID → thay phiên của A
    await B.page.goto(URL);
    await B.page.getByTestId('login-by-id').click();
    await keys(B.page, id);
    await B.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
    const goldB = await gold(B.page);

    // A thêm vàng rồi đồng bộ: bị đá (toast 🔒 📱), máy chủ KHÔNG nhận vàng của A.
    await A.page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().characters[0]!.id, requestId: crypto.randomUUID(), gold: 5000 });
      await app.syncAccounts();
    });
    await expect.poll(() => A.page.evaluate(() => window.__mca!.app.store.get().toasts.some((t) => t.text.includes('🔒')))).toBe(true);
    expect(await serverGold(id)).toBe(String(goldB));
    // Chọn nhân vật ở A → bắt nhập lại ID (màn đăng nhập), không vào thẳng.
    await A.page.getByTestId('continue').first().click();
    await expect(A.page.getByTestId('id-login')).toBeVisible();
    await bigEnough(A.page, ['id-key-A', 'id-cancel']);
    // Nhập lại ID → vào lại, A thay phiên của B.
    await keys(A.page, id);
    await A.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');
    await A.ctx.close();
    await B.ctx.close();
  } finally {
    relay.kill();
  }
});

// K-251229-389: ✖ gỡ khỏi máy này: bản cục bộ mất, máy chủ còn nguyên; nhập ID lấy lại được. Máy bị đá nhập lại ID nhận bản máy chủ.
test('ACC-ID · ✖ gỡ khỏi máy này (máy chủ còn) + máy bị đá nhập lại ID nhận bản máy chủ', async ({ browser }) => {
  test.skip(!(process.env['VITE_RELAY_URL'] ?? '').includes(`:${ACC}`), `cần VITE_RELAY_URL=ws://localhost:${ACC}/lan`);
  const { spawn } = await import('node:child_process');
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const relay = spawn('node', ['tools/relay/relay-server.mjs'], { env: { ...process.env, PORT: ACC, ACCOUNTS_DIR: mkdtempSync(join(tmpdir(), 'acc-')) }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 50; i++) {
      if (await fetch(`http://localhost:${ACC}/api/accounts/K0000`).then((r) => r.status === 404, () => false)) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    const mk = async () => {
      const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } });
      const page = await ctx.newPage();
      await skipTutorials(page);
      return { ctx, page };
    };
    const serverGold = async (id: string) => JSON.stringify((await (await fetch(`http://localhost:${ACC}/api/accounts/${id}`)).json()).save).match(/"gold":(\d+)/)?.[1];
    const A = await mk();
    await A.page.goto(URL);
    await A.page.getByTestId('register-name').fill('Kem');
    await submitCreate(A.page);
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
    await expect.poll(() => A.page.evaluate(() => window.__mca!.app.store.get().characters.length)).toBe(0); // xoá xong về 0 sau < 1,5 s (BUG-R3-01)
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

// ACC-06: trang https trên tên miền thật (giả bằng route) → app gọi /api CÙNG domain, không cần relay.
test('ACC-ID · host công khai: đăng ký gọi /api cùng domain, hiện ID máy chủ cấp', async ({ page }) => {
  const ORIGIN = 'https://mca-test.example.com';
  const local = `http://localhost:${process.env['PW_PORT'] ?? 5199}`;
  const apiCalls: string[] = [];
  await page.route(`${ORIGIN}/**`, async (route) => {
    const u = new globalThis.URL(route.request().url());
    if (u.pathname.startsWith('/api/')) {
      apiCalls.push(`${route.request().method()} ${u.pathname}`);
      const body = route.request().method() === 'POST' ? { id: 'K4821', name: 'Kem', updatedAt: 1, token: 't' } : { error: 'not_found' };
      return route.fulfill({ status: route.request().method() === 'POST' ? 201 : 404, contentType: 'application/json', body: JSON.stringify(body) });
    }
    return route.fulfill({ response: await route.fetch({ url: local + u.pathname + u.search }) });
  });
  await skipTutorials(page);
  await page.goto(`${ORIGIN}/?res=1&id`);
  await expect(page.getByTestId('register-name')).toBeFocused();
  await page.keyboard.type('Kem');
  await submitCreate(page);
  await expect(page.getByTestId('user-id')).toHaveText('K4821');
  expect(apiCalls).toContain('POST /api/accounts');
  await page.unrouteAll({ behavior: 'ignoreErrors' }); // K-260101-432: tệp còn đang tải khi bài kết thúc làm route.fulfill ném lỗi
});
