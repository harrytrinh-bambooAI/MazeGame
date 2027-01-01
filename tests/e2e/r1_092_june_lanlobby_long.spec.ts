// June · TC-092 R1 · BẢN SAO NGUYÊN VĂN tests/e2e/lan_lobby.spec.ts chỉ đổi: mọi test.setTimeout → 1 500 000 ms, mọi `timeout:` ×4. Lý do: ca cổng đỏ do tải máy ≥ 8 (hết giờ 300 s / sảnh 30 s); bản nới giờ để biết logic đỏ thật hay hết giờ.
// Sảnh LAN thật: relay thật (tools/lan-server.mjs, cổng ngẫu nhiên) + 3 trình duyệt (2 cỡ điện thoại + 1 cỡ khác) + bạn thứ 4.
// Trang tải từ vite :5199, nối WebSocket sang relay qua ?lan=host:port. Ảnh ở test-results-touch/.
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';


let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

const SIZES = { a: { width: 667, height: 375 }, b: { width: 932, height: 430 }, c: { width: 667, height: 375 }, d: { width: 667, height: 375 } };

interface Player {
  ctx: BrowserContext;
  page: Page;
  name: string;
  size: { width: number; height: number };
}

// Chế độ đội trưởng (K-48): không còn ✅ Sẵn sàng; đội trưởng bấm 🚀 → đếm 3-2-1 → cả đội vào.
const lobbyUrl = () => `/?res=1&lobby&lan=127.0.0.1:${relay.port}`;

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.goto(lobbyUrl());
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('net-pick-lan').click(); // DES-NET-01: màn chọn cách chơi (A) luôn hiện trước sảnh
  return { ctx, page, name, size };
}

/** Không cuộn, nút ≥ 44px, mọi nút nằm trong khung nhìn. */
async function audit(p: Player, label: string) {
  const r = await p.page.evaluate(() => {
    const lobby = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
    const bad: string[] = [];
    for (const b of lobby.querySelectorAll<HTMLElement>('button')) {
      const rc = b.getBoundingClientRect();
      if (rc.width === 0) continue;
      const id = b.dataset.testid ?? b.textContent ?? '?';
      if (rc.height < 44 - 0.5 || rc.width < 44 - 0.5) bad.push(`small ${id} ${Math.round(rc.width)}x${Math.round(rc.height)}`);
      if (rc.bottom > innerHeight + 0.5 || rc.right > innerWidth + 0.5 || rc.left < -0.5 || rc.top < -0.5) bad.push(`outside ${id}`);
    }
    return { sh: lobby.scrollHeight, ch: lobby.clientHeight, sw: lobby.scrollWidth, cw: lobby.clientWidth, docH: document.documentElement.scrollHeight, bad };
  });
  expect(r.sh, `${label} scrollHeight`).toBeLessThanOrEqual(r.ch + 1);
  expect(r.sw, `${label} scrollWidth`).toBeLessThanOrEqual(r.cw + 1);
  expect(r.bad, label).toEqual([]);
}

const shot = (p: Player, name: string) => p.page.screenshot({ path: `test-results-touch/lan-lobby-${p.size.width}x${p.size.height}-${name}.png` });
const tap = (p: Player, id: string) => p.page.getByTestId(id).tap();

async function typeCode(p: Player, code: string) {
  await tap(p, 'lobby-enter-code');
  await expect(p.page.getByTestId('keypad')).toBeVisible();
  for (const d of code) await tap(p, `key-${d}`);
}

test('LAN: 3 bạn vào phòng (thẻ phòng + bàn phím số), sẵn sàng, bắt đầu, rớt/nối lại, bạn thứ 4 bị chặn', async ({ browser }) => {
  test.setTimeout(1_500_000);
  const A = await newPlayer(browser, 'Bơ', SIZES.a);
  const B = await newPlayer(browser, 'Sữa', SIZES.b);
  const C = await newPlayer(browser, 'Kem', SIZES.c);
  const all = [A, B, C];
  for (const p of all) await expect(p.page.getByTestId('conn-ping')).toContainText('ms', { timeout: 40_000 });

  await test.step('Sảnh trống + ảnh', async () => {
    await expect(B.page.getByTestId('rooms-empty')).toBeVisible();
    for (const p of all) await audit(p, `${p.name} browse`);
    await shot(A, '1-browse');
    await shot(B, '1-browse');
  });

  let code = '';
  await test.step('A tạo phòng, thấy mã lớn', async () => {
    await tap(A, 'lobby-create');
    await tap(A, 'create-ok'); // ROOM-LOCK-01: màn tạo phòng (mặc định 🔓 Mở)
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    expect(code).toMatch(/^[1-9]\d{3}$/);
    await audit(A, 'A lobby');
  });

  await test.step('B thấy thẻ phòng (host + 1/3) và bấm vào thẻ để vào', async () => {
    const card = B.page.getByTestId(`room-card-${code}`);
    await expect(card).toBeVisible();
    await expect(card).toContainText('Bơ');
    await expect(card).toContainText('👤⬜⬜');
    await audit(B, 'B browse with card');
    await shot(B, '2-card');
    await card.tap();
    await expect(B.page.getByTestId('lobby-code')).toHaveText(code.split('').join(''));
  });

  await test.step('C vào bằng bàn phím số (nhập sai trước rồi xóa)', async () => {
    await expect(C.page.getByTestId(`room-card-${code}`)).toContainText('👤👤⬜');
    await tap(C, 'lobby-enter-code');
    await tap(C, 'key-9');
    await tap(C, 'key-9');
    await tap(C, 'key-back');
    await tap(C, 'key-back');
    await audit(C, 'C keypad');
    await shot(C, '3-keypad');
    for (const d of code) await tap(C, `key-${d}`);
    await tap(C, 'key-ok');
    await expect(C.page.getByTestId('lobby-code')).toBeVisible();
  });

  await test.step('cả 3 thấy nhau; không có ✅ Sẵn sàng; 🚀 sáng khi đã có bạn', async () => {
    for (const p of all) await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(3);
    for (const p of all) await expect(p.page.getByTestId('lobby-ready')).toHaveCount(0);
    await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0');
    for (const p of [B, C]) await expect(p.page.getByTestId('lobby-follow')).toBeVisible();
    for (const p of all) await audit(p, `${p.name} captain mode`);
    await expect(C.page.getByTestId('member-0')).toContainText('Bơ');
    await expect(A.page.getByTestId('member-2')).toContainText('Kem');
    await shot(A, '4-ready');
    await shot(B, '4-ready');
    await shot(C, '4-ready');
  });

  await test.step('giữa sảnh: Kem đóng app → 📡 cho các bạn; mở lại → ↩ Về đội', async () => {
    await C.page.close();
    await expect(A.page.getByTestId('member-status-2')).toHaveAttribute('aria-label', 'Mất sóng'); // icon 📡 thay bằng icons_ui/net (K-57)
    await expect(B.page.getByTestId('member-status-2')).toHaveAttribute('aria-label', 'Mất sóng'); // icon 📡 thay bằng icons_ui/net (K-57)
    await shot(A, '5-away'); // bạn 📡 không chặn 🚀
    C.page = await C.ctx.newPage();
    await skipTutorials(C.page);
    await C.page.goto(lobbyUrl());
    await C.page.getByTestId('net-pick-lan').click(); // DES-NET-01: màn chọn luôn hiện
    await expect(C.page.getByTestId('lobby-rejoin')).toBeVisible();
    await expect(C.page.getByTestId('lobby-rejoin')).toContainText(code);
    await audit(C, 'C rejoin button');
    await shot(C, '6-rejoin-button');
    await tap(C, 'lobby-rejoin');
    await expect(C.page.getByTestId('lobby-code')).toBeVisible();
    await expect(A.page.getByTestId('member-status-2')).toHaveText('⏳'); // về đội (không cần bấm sẵn sàng)
    await expect(C.page.getByTestId('member-0')).toContainText('Bơ');
  });

  await test.step('đội trưởng bấm 🚀 → đếm 3-2-1 → cả 3 vào màn chơi (giai đoạn 2; chi tiết ván ở lan_party.spec.ts)', async () => {
    await tap(A, 'lobby-start');
    await expect(B.page.getByTestId('lobby-count')).toBeVisible();
    for (const p of all) await waitForMaze(p.page);
    for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 120_000 });
  });

  const D = await newPlayer(browser, 'Khách', SIZES.d);
  await test.step('phòng đã bắt đầu biến mất khỏi danh sách; bạn thứ 4 nhập mã bị 🚫', async () => {
    // 0.4.2 (K-48/49/50): thẻ phòng đang chơi vẫn hiện, đánh dấu 🎮 (data-playing) và khoá khi đủ 3 chỗ — không còn biến mất.
    await expect(D.page.getByTestId(`room-card-${code}`)).toHaveAttribute('data-playing', '1');
    await expect(D.page.getByTestId(`room-card-${code}`)).toBeDisabled();
    await typeCode(D, code);
    await tap(D, 'key-ok');
    await expect(D.page.getByTestId('lobby-error')).toContainText('🚫'); // phòng đã khoá và đủ 3 chỗ (v4: phòng đang chơi còn chỗ thì vào ở dạng chờ, xem internet_party.spec.ts)
    await audit(D, 'D refused');
    await shot(D, '8-refused');
    await expect(D.page.getByTestId('lobby-create')).toBeVisible(); // vẫn xem sảnh tiếp
  });

  // Rớt/nối lại giữa ván và host rời giữa ván: lan_party.spec.ts + src/party/link.test.ts.

  for (const p of [A, B, C, D]) await p.ctx.close();
});

// UI-08 (Sven): sảnh mở phải tự focus, Tab/mũi tên đi trong sảnh, Esc lùi từng bước (bàn phím số → xem phòng → đóng sảnh; trong phòng → rời phòng).
test('LAN sảnh bằng bàn phím: tự focus, Tab, Esc', async ({ browser }) => {
  test.setTimeout(1_500_000);
  const p = await newPlayer(browser, 'Bơ', SIZES.a);
  const page = p.page;
  const focused = () => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['testid'] ?? document.activeElement?.tagName ?? null);
  const inLobby = () => page.evaluate(() => !!document.activeElement && !!document.querySelector('[data-testid=lobby]')?.contains(document.activeElement));
  await expect.poll(focused, { timeout: 60_000 }).toBe('lobby-create');
  // Tab: focus đi sang nút khác nhưng vẫn trong sảnh.
  await page.keyboard.press('Tab');
  expect(await inLobby()).toBe(true);
  expect(await focused()).not.toBe('lobby-create');
  // ↓ cũng chuyển nút trong sảnh.
  await page.keyboard.press('ArrowDown');
  expect(await inLobby()).toBe(true);
  // Bàn phím số: Enter mở → focus phím 1; gõ mã bằng phím số trên màn; Esc đóng bàn phím số (sảnh vẫn mở, focus về nút chính).
  await page.getByTestId('lobby-enter-code').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('keypad')).toBeVisible();
  await expect.poll(focused).toBe('key-1');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('keypad')).toHaveCount(0);
  await expect(page.getByTestId('lobby')).toBeVisible();
  await expect.poll(focused).toBe('lobby-create');
  // Tạo phòng bằng Enter → trong phòng; Thẻ Đội mở/đóng bằng Esc không làm rời phòng; Esc lần nữa rời phòng về danh sách.
  await page.keyboard.press('Enter'); // ROOM-LOCK-01: màn tạo phòng (🔓 Mở sẵn) → focus ✓ rồi Enter
  await expect(page.getByTestId('create-room')).toBeVisible();
  await page.getByTestId('create-ok').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('lobby-code')).toBeVisible();
  await page.getByTestId('lobby-team').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('team-card')).toBeVisible();
  await expect.poll(focused).toBe('team-card-close');
  await page.keyboard.press('Tab'); // thẻ chỉ có một nút: Tab giữ focus trong thẻ (không nhảy ra sảnh phía sau)
  await expect.poll(focused).toBe('team-card-close');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('team-card')).toHaveCount(0);
  await expect.poll(focused).toBe('lobby-team'); // focus về nút đã mở thẻ
  await expect(page.getByTestId('lobby')).toHaveAttribute('data-phase', 'lobby');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('lobby')).toHaveAttribute('data-phase', 'browsing', { timeout: 40_000 });
  await expect.poll(focused).toBe('lobby-create');
  // Esc ở danh sách phòng → đóng sảnh.
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('lobby')).toHaveCount(0);
  await p.ctx.close();
});
