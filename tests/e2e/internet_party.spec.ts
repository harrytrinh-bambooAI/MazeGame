// Sảnh theo bản đồ qua relay Internet cục bộ (INTERNET-PLAY §3, C3): 3 trình duyệt, mã 6 số.
// Cần trang build với VITE_RELAY_URL trỏ relay này, ví dụ:
//   VITE_RELAY_URL=ws://localhost:5253/lan PW_PORT=5252 npx playwright test internet_party --output=/tmp/will-c3
// (relay chạy trong tiến trình test bằng startRelayServer, cổng RELAY_PORT mặc định 5253; không đặt biến thì bỏ qua.)
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5253);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://localhost:5253/lan (cùng cổng relay) rồi chạy lại');

let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => {
  relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 });
});
test.afterAll(async () => {
  await relay.close();
});

interface Player {
  ctx: BrowserContext;
  page: Page;
  name: string;
  size: { width: number; height: number };
}
const PHONE = { width: 667, height: 375 };
const PHONE_L = { width: 932, height: 430 };

async function newPlayer(browser: Browser, name: string, size = PHONE, unlockAll = false): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  if (unlockAll) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); })()`);
  await page.goto('/?res=1&lobby'); // không có ?lan= → đường Internet (VITE_RELAY_URL)
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-internet').click(); // DES-NET-01: màn chọn cách chơi (A) luôn hiện trước sảnh
  await expect(page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'internet');
  await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 15_000 });
  return { ctx, page, name, size };
}

/** Không cuộn dọc/ngang, nút ≥ 44 px (trừ nút trong thẻ phòng), mọi nút trong khung nhìn. */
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
    for (const i of lobby.querySelectorAll<HTMLElement>('.lb-digits.big i')) {
      const rc = i.getBoundingClientRect();
      if (rc.width < 44 - 0.5) bad.push(`digit ${Math.round(rc.width)}`);
      if (rc.right > innerWidth + 0.5) bad.push('digit outside');
    }
    return { sh: lobby.scrollHeight, ch: lobby.clientHeight, sw: lobby.scrollWidth, cw: lobby.clientWidth, bad };
  });
  expect(r.sh, `${label} scrollHeight`).toBeLessThanOrEqual(r.ch + 1);
  expect(r.sw, `${label} scrollWidth`).toBeLessThanOrEqual(r.cw + 1);
  expect(r.bad, label).toEqual([]);
}

const tap = (p: Player, id: string) => p.page.getByTestId(id).tap();
async function typeCode(p: Player, code: string, ok = true) {
  await tap(p, 'lobby-enter-code');
  await expect(p.page.getByTestId('keypad')).toBeVisible();
  for (const d of code) await tap(p, `key-${d}`);
  if (ok) await tap(p, 'key-ok');
}
const codeOf = async (p: Player) => (await p.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');

test('Internet: 3 bé cùng bản đồ vào chung phòng (mã 6 số), đếm 3-2-1, cả 3 vào ván', async ({ browser }) => {
  test.setTimeout(240_000);
  const A = await newPlayer(browser, 'Bơ', PHONE);
  const B = await newPlayer(browser, 'Sữa', PHONE_L);
  const C = await newPlayer(browser, 'Kem', PHONE);
  const all = [A, B, C];
  await audit(A, 'A browse');
  await tap(A, 'lobby-create');
  await tap(A, 'create-ok'); // ROOM-LOCK-01: màn tạo phòng (mặc định 🔓 Mở)
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  const code = await codeOf(A);
  expect(code).toMatch(/^\d{6}$/);
  await audit(A, 'A room');
  await typeCode(B, code, false);
  await audit(B, 'B keypad 6 ô');
  await tap(B, 'key-ok');
  await expect(B.page.getByTestId('lobby-code')).toBeVisible();
  await typeCode(C, code);
  for (const p of all) {
    await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(3);
    await expect(p.page.getByTestId('lobby-code')).toHaveText(code);
    // cùng bản đồ mặc định: ai cũng thấy cùng vùng, không có 🔀
    await expect(p.page.locator('[data-testid^="member-split-"]')).toHaveCount(0);
    await audit(p, `${p.name} room`);
  }
  await expect(A.page.getByTestId('lobby-count')).toHaveCount(0); // chưa bấm 🚀 thì không đếm
  await tap(A, 'lobby-start');
  for (const p of all) await expect(p.page.getByTestId('lobby-count')).toBeVisible({ timeout: 10_000 });
  for (const p of all) await waitForMaze(p.page);
  for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
  for (const p of all) await p.ctx.close();
});

test('Internet: khách tự theo bản đồ đội trưởng, 🚀 → vào; vào phòng đang chơi → ở dạng chờ ⏳', async ({ browser }) => {
  test.setTimeout(240_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, true);
  const B = await newPlayer(browser, 'Sữa', PHONE, true);
  const C = await newPlayer(browser, 'Kem', PHONE);
  await tap(A, 'lobby-create');
  await tap(A, 'create-ok'); // ROOM-LOCK-01: màn tạo phòng (mặc định 🔓 Mở)
  const code = await codeOf(A);
  await typeCode(B, code);
  await expect(B.page.getByTestId('lobby-code')).toBeVisible();
  await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(2);
  const ids = (await A.page.locator('[data-testid^="lobby-region-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid!.replace('lobby-region-', ''))));
  expect(ids.length).toBeGreaterThan(1);
  const [mapA, mapB] = [ids[0]!, ids[1]!];
  await tap(A, `lobby-region-${mapA}`);

  await test.step('B tự theo bản đồ của đội trưởng A (chip 🔒, chạm không đổi); A đổi bản đồ → B đổi theo, không còn 🔀', async () => {
    await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', mapA, { timeout: 5_000 });
    await expect(B.page.getByTestId('lobby-ready')).toHaveCount(0);
    await expect(B.page.locator('[data-testid^="lobby-region-"]')).toHaveCount(0); // khách không có dãy chọn
    await B.page.getByTestId('lobby-follow').tap();
    await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', mapA);
    await tap(A, `lobby-region-${mapB}`);
    for (const p of [A, B]) await expect(p.page.getByTestId('member-map-1')).toHaveAttribute('data-region', mapB, { timeout: 5_000 });
    await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', mapB, { timeout: 5_000 });
    await expect(A.page.locator('[data-testid^="member-split-"]')).toHaveCount(0);
    await audit(A, 'A captain');
    await audit(B, 'B follow chip');
  });

  await test.step('A bấm 🚀 (B chưa bấm gì) → đếm 3-2-1 → cả hai vào ván', async () => {
    await tap(A, 'lobby-start');
    for (const p of [A, B]) await expect(p.page.getByTestId('lobby-count')).toBeVisible({ timeout: 10_000 });
    for (const p of [A, B]) await waitForMaze(p.page);
    for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
  });

  await test.step('C vào phòng đang chơi: ở sảnh dạng chờ ⏳ kèm bản đồ của đội (không phải lỗi)', async () => {
    await typeCode(C, code);
    await expect(C.page.getByTestId('lobby-waiting')).toBeVisible({ timeout: 15_000 });
    await expect(C.page.getByTestId('lobby-waiting')).toHaveAttribute('data-region', mapB); // đội trưởng đã đổi sang mapB trước khi 🚀
    await expect(C.page.getByTestId('lobby-error')).toHaveCount(0);
    await expect(C.page.getByTestId('member-status-0')).toHaveText('🟢');
    await expect(C.page.getByTestId('lobby-start')).toHaveCount(0);
    await audit(C, 'C waiting');
  });
  for (const p of [A, B, C]) await p.ctx.close();
});

test('Internet: nhập sai mã 6 số liên tiếp → ⏳ kèm số giây, không lách bằng tải lại', async ({ browser }) => {
  test.setTimeout(180_000);
  const A = await newPlayer(browser, 'Bơ');
  const wrong = ['100001', '100002', '100003', '100004', '100005'];
  for (const c of wrong) {
    await typeCode(A, c);
    await expect(A.page.getByTestId('lobby-error')).toContainText('Không thấy phòng');
    await expect(A.page.getByTestId('lobby-create')).toBeVisible();
  }
  // lần 6: relay đã khoá theo địa chỉ → ⏳ + số giây (mã đúng hay sai đều bị từ chối)
  await typeCode(A, '100006');
  await expect(A.page.getByTestId('lobby-wait')).toBeVisible();
  const secs = Number(await A.page.getByTestId('lobby-wait-secs').textContent());
  expect(secs).toBeGreaterThan(0);
  expect(secs).toBeLessThanOrEqual(20);
  // DES-NET-01 khung 7: bàn phím mở lại phủ mờ + ⏳, mã đã gõ giữ nguyên, ✅ khoá
  await expect(A.page.getByTestId('key-ok')).toBeDisabled();
  await expect(A.page.getByTestId('keypad').locator('.lb-digits.big i').first()).toHaveText('1');
  await audit(A, 'A ⏳');
  // tải lại trang / máy khác cùng địa chỉ vẫn bị khoá
  const B = await newPlayer(browser, 'Sữa');
  await typeCode(B, '100007');
  await expect(B.page.getByTestId('lobby-wait')).toBeVisible();
  // hết khoá → vào lại được (mã sai thì báo không thấy phòng như thường)
  await expect(A.page.getByTestId('lobby-wait')).toHaveCount(0, { timeout: 30_000 });
  await expect(A.page.getByTestId('key-ok')).toBeEnabled();
  await A.ctx.close();
  await B.ctx.close();
});

/** Bơ (host) + Sữa vào ván cùng bản đồ; Kem vào muộn → ⏳ chờ. */
async function twoPlayingOneWaiting(browser: Browser) {
  const A = await newPlayer(browser, 'Bơ', PHONE);
  const B = await newPlayer(browser, 'Sữa', PHONE);
  const C = await newPlayer(browser, 'Kem', PHONE);
  await tap(A, 'lobby-create');
  await tap(A, 'create-ok'); // ROOM-LOCK-01: màn tạo phòng (mặc định 🔓 Mở)
  const code = await codeOf(A);
  await typeCode(B, code);
  await expect(B.page.getByTestId('lobby-code')).toBeVisible();
  await tap(A, 'lobby-start');
  for (const p of [A, B]) await waitForMaze(p.page);
  for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
  await typeCode(C, code);
  await expect(C.page.getByTestId('lobby-waiting')).toBeVisible({ timeout: 15_000 });
  return { A, B, C };
}

/** Bé C ở sảnh, đã hết chờ: thấy đủ 3 bé đang nối (🟢), có nút sẵn sàng, không có "Đội nghỉ". */
async function expectBackInLobby(C: Player, allOnline = true) {
  await expect(C.page.getByTestId('lobby-waiting')).toHaveCount(0, { timeout: 20_000 });
  await expect(C.page.getByTestId('lobby-follow').or(C.page.getByTestId('lobby-start'))).toBeVisible();
  await expect(C.page.getByTestId('lobby-closed')).toHaveCount(0);
  if (allOnline) await expect(C.page.locator('[data-testid^="member-"][data-away="0"]')).toHaveCount(3);
}

test('Internet: xong ván (thắng) → bé đang chờ về sảnh, nhóm cũ ở lại phòng (không "Đội nghỉ")', async ({ browser }) => {
  test.setTimeout(240_000);
  const { A, B, C } = await twoPlayingOneWaiting(browser);
  await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.hostLink.end('win'); void window.__mca.app.completeLevel(m.runFacts()); })()`);
  await expectBackInLobby(C);
  await audit(C, 'C về sảnh');
  for (const p of [A, B]) {
    // App giữ phiên cho sảnh: vẫn trong phòng, về sảnh, hết khoá.
    await p.page.waitForFunction(() => { const s = (window.__mca!.app as any).lobbySess; return s?.room.phase === 'lobby' && !s.room.locked && s.room.members.length === 3; }, null, { timeout: 20_000 });
  }
  for (const p of [A, B, C]) await p.ctx.close();
});

test('Internet: host và nhóm đang chơi rớt mạng, bé chờ được relay giao quyền → về sảnh; nhóm cũ nối lại cũng về sảnh', async ({ browser }) => {
  test.setTimeout(240_000);
  const { A, B, C } = await twoPlayingOneWaiting(browser);
  for (const p of [A, B]) await p.page.evaluate(() => window.__mca!.partyDrop(12_000));
  await expectBackInLobby(C, false); // A, B còn mất sóng (💤)
  for (const p of [A, B]) {
    await p.page.waitForFunction(() => { const s = (window.__mca!.app as any).lobbySess; return s?.room.phase === 'lobby' && !s.room.locked; }, null, { timeout: 60_000 });
  }
  for (const p of [A, B, C]) await p.ctx.close();
});
