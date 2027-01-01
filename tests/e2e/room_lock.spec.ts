// ROOM-LOCK-01: phòng 🔓 Mở / 🔒 Khoá qua relay Internet cục bộ, 667×375 và 932×430.
//   VITE_RELAY_URL=ws://localhost:5255/lan RELAY_PORT=5255 PW_PORT=5254 SHOT_DIR=<thư mục ảnh> npx playwright test room_lock --workers=1 --output=<thư mục>
// Phòng Mở hiện thẻ không khoá; phòng Khoá hiện thẻ 🔒, bấm → nhập mật khẩu 4 số (sai → 🔒✖, đúng → vào). Không cuộn dọc, nút ≥ 44 px.
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5255);
const SHOT = process.env['SHOT_DIR'] ?? 'Docs/qa/room-lock-01';
mkdirSync(SHOT, { recursive: true });
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://localhost:5255/lan (cùng cổng relay) rồi chạy lại');

let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => {
  relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 });
});
test.afterAll(async () => {
  await relay.close();
});

const SIZES = [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
];

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await page.goto('/?res=1&lobby');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-internet').click();
  await expect(page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'internet');
  await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 15_000 });
  return { ctx, page };
}

/** Không cuộn dọc/ngang, nút ≥ 44 px, mọi nút trong khung nhìn. */
async function audit(page: Page, label: string) {
  const r = await page.evaluate(() => {
    const lobby = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
    const bad: string[] = [];
    for (const b of lobby.querySelectorAll<HTMLElement>('button')) {
      const rc = b.getBoundingClientRect();
      if (rc.width === 0) continue;
      const id = b.dataset.testid ?? b.textContent ?? '?';
      if (!id.startsWith('room-card') && (rc.height < 43.5 || rc.width < 43.5)) bad.push(`small ${id} ${Math.round(rc.width)}x${Math.round(rc.height)}`);
      if (rc.bottom > innerHeight + 0.5 || rc.right > innerWidth + 0.5 || rc.left < -0.5 || rc.top < -0.5) bad.push(`outside ${id}`);
    }
    return { sh: lobby.scrollHeight, ch: lobby.clientHeight, sw: lobby.scrollWidth, cw: lobby.clientWidth, doc: document.documentElement.scrollHeight, ih: innerHeight, bad };
  });
  expect(r.sh, `${label} scrollHeight`).toBeLessThanOrEqual(r.ch + 1);
  expect(r.sw, `${label} scrollWidth`).toBeLessThanOrEqual(r.cw + 1);
  expect(r.doc, `${label} doc scrollHeight`).toBeLessThanOrEqual(r.ih + 1);
  expect(r.bad, label).toEqual([]);
}

const digits = async (page: Page, s: string) => {
  for (const d of s) await page.getByTestId(`key-${d}`).tap();
};
const codeOf = async (page: Page) => (await page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');

for (const size of SIZES) {
  const tag = `${size.width}x${size.height}`;
  test(`${tag}: tạo phòng Mở/Khoá, danh sách Internet, vào phòng Khoá bằng mật khẩu`, async ({ browser }) => {
    test.setTimeout(240_000);
    const shot = (page: Page, n: string) => page.screenshot({ path: `${SHOT}/${n}-${tag}.png` });
    const A = await newPlayer(browser, 'Bơ', size); // phòng Mở
    const C = await newPlayer(browser, 'Sữa', size); // phòng Khoá
    const B = await newPlayer(browser, 'Kem', size); // người xem danh sách

    // A: mặc định 🔓 Mở, chưa có ô mật khẩu
    await A.page.getByTestId('lobby-create').tap();
    await expect(A.page.getByTestId('create-room')).toBeVisible();
    await expect(A.page.getByTestId('create-open')).toHaveAttribute('aria-checked', 'true');
    await expect(A.page.getByTestId('create-pin')).toHaveCount(0);
    await expect(A.page.getByTestId('key-1')).toHaveCount(0);
    await audit(A.page, 'tạo phòng · Mở');
    await shot(A.page, 'create-open');
    await A.page.getByTestId('create-ok').tap();
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    const openCode = await codeOf(A.page);
    expect(openCode).toMatch(/^\d{6}$/);

    // C: 🔒 Khoá → ô mật khẩu 4 số + bàn phím; ✓ mờ tới khi đủ 4 số
    await C.page.getByTestId('lobby-create').tap();
    await C.page.getByTestId('create-lock').tap();
    await expect(C.page.getByTestId('create-lock')).toHaveAttribute('aria-checked', 'true');
    await expect(C.page.getByTestId('create-pin')).toBeVisible();
    await expect(C.page.getByTestId('create-ok')).toBeDisabled();
    await digits(C.page, '135');
    await expect(C.page.getByTestId('create-ok')).toBeDisabled();
    await digits(C.page, '7');
    await expect(C.page.getByTestId('create-ok')).toBeEnabled();
    await audit(C.page, 'tạo phòng · Khoá');
    await shot(C.page, 'create-lock');
    await C.page.getByTestId('create-ok').tap();
    await expect(C.page.getByTestId('lobby-code')).toBeVisible();
    const lockCode = await codeOf(C.page);

    // B: thấy cả hai thẻ; Mở không 🔒, Khoá có 🔒
    await expect(B.page.getByTestId(`room-card-${openCode}`)).toBeVisible({ timeout: 10_000 });
    await expect(B.page.getByTestId(`room-card-${lockCode}`)).toBeVisible({ timeout: 10_000 });
    await expect(B.page.getByTestId(`room-card-${openCode}`)).toHaveAttribute('data-lk', '0');
    await expect(B.page.getByTestId(`room-lock-${openCode}`)).toHaveCount(0);
    await expect(B.page.getByTestId(`room-card-${lockCode}`)).toHaveAttribute('data-lk', '1');
    await expect(B.page.getByTestId(`room-lock-${lockCode}`)).toBeVisible();
    await audit(B.page, 'danh sách Internet');
    await shot(B.page, 'list');

    // B bấm thẻ Khoá: nhập sai → 🔒✖ + hỏi lại; nhập đúng → vào phòng của C
    await B.page.getByTestId(`room-card-${lockCode}`).tap();
    await expect(B.page.getByTestId('pin-keypad')).toBeVisible();
    await audit(B.page, 'nhập mật khẩu');
    await shot(B.page, 'pin');
    await digits(B.page, '0000');
    await B.page.getByTestId('key-ok').tap();
    await expect(B.page.getByTestId('lobby-error')).toBeVisible();
    await expect(B.page.getByTestId('pin-keypad')).toBeVisible();
    await shot(B.page, 'pin-wrong');
    await digits(B.page, '1357');
    await B.page.getByTestId('key-ok').tap();
    await expect(B.page.getByTestId('lobby-code')).toBeVisible({ timeout: 10_000 });
    expect(await codeOf(B.page)).toBe(lockCode);

    // Vào bằng mã phòng Khoá cũng đòi mật khẩu (D dùng khung gõ mã)
    const D = await newPlayer(browser, 'Mứt', size);
    await D.page.getByTestId('lobby-enter-code').tap();
    await digits(D.page, lockCode);
    await D.page.getByTestId('key-ok').tap();
    await expect(D.page.getByTestId('pin-keypad')).toBeVisible({ timeout: 10_000 });
    await digits(D.page, '1357');
    await D.page.getByTestId('key-ok').tap();
    await expect(D.page.getByTestId('lobby-code')).toBeVisible({ timeout: 10_000 });
    expect(await codeOf(D.page)).toBe(lockCode);
    for (const p of [A, B, C, D]) await p.ctx.close();
  });
}
