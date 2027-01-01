// Cửa sổ giao dịch (SOC-6, US-SOC-4, LAN-SOCIAL-UI Màn 3) qua relay cục bộ: 2 trình duyệt ngầm.
// Chạy: VITE_RELAY_URL=ws://localhost:5334/lan PW_PORT=5333 RELAY_PORT=5334 npx playwright test trade_window --project=chromium --workers=1
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5334);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://localhost:5334/lan (cùng cổng relay) rồi chạy lại');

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
}
const SIZES = [
  { width: 932, height: 430 },
  { width: 667, height: 375 },
  { width: 1180, height: 820 },
] as const;
const SA = { r: 47, l: 47, t: 0, b: 21 };
const ev = <T,>(p: Page, body: string) => p.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const goldOf = (p: Page) => ev<number>(p, 'return (await app.service.openCharacter(app.store.get().characters[0].id), app.service.view(app.store.get().characters[0].id)).character.gold;');
const owned = (p: Page, tpl: string) => ev<number>(p, `return [...(await app.service.openCharacter(app.store.get().characters[0].id), app.service.view(app.store.get().characters[0].id)).items.values()].filter((i) => i.state === 'OWNED' && i.templateId === '${tpl}').length;`);

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }, grant: string): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await page.evaluate((sa) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), SA);
  await ev(page, `await app.cmd('dev.grant', ${grant});`);
  await page.goto('/?res=1&lobby');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-internet').click(); // DES-NET-01: màn chọn cách chơi luôn hiện trước sảnh
  await page.evaluate((sa) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), SA);
  await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 15_000 });
  return { ctx, page };
}

const GRANT_A = "{ gold: 100, items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }, { templateId: 'forest_helmet', level: 1, rarity: 'common' }] }";
const GRANT_B = "{ gold: 2000, items: [{ templateId: 'forest_armor', level: 1, rarity: 'common' }, { templateId: 'forest_armor', level: 1, rarity: 'rare' }] }";
const SHOTS = '/Users/harry/.claude/jobs/51cfd598/tmp/soc6-shots';

async function join(a: Page, b: Page) {
  await a.getByTestId('lobby-create').tap();
  await a.getByTestId('create-ok').tap(); // ROOM-LOCK-01
  await expect(a.getByTestId('lobby-code')).toBeVisible();
  const code = (await a.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await b.getByTestId('lobby-enter-code').tap();
  for (const d of code) await b.getByTestId(`key-${d}`).tap();
  await b.getByTestId('key-ok').tap();
  await expect(b.getByTestId('lobby-code')).toBeVisible({ timeout: 15_000 });
  await expect(a.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 15_000 });
}

/** Không cuộn dọc/ngang, mọi nút ≥ 44 px (nút chính ≥ 56), trong vùng an toàn. */
async function audit(p: Page, label: string) {
  const r = await p.evaluate((sa) => {
    const root = document.querySelector<HTMLElement>('[data-testid="trade"]')!;
    const bad: string[] = [];
    if (document.documentElement.scrollHeight > innerHeight + 1) bad.push(`pageScrollY ${document.documentElement.scrollHeight}>${innerHeight}`);
    if (root.scrollHeight > root.clientHeight + 1) bad.push(`scrollY ${root.scrollHeight}>${root.clientHeight}`);
    if (root.scrollWidth > root.clientWidth + 1) bad.push(`scrollX ${root.scrollWidth}>${root.clientWidth}`);
    const main = new Set(['trade-confirm', 'trade-cancel', 'trade-unlock']);
    for (const b of root.querySelectorAll<HTMLElement>('button, [data-testid$="-slot-0"], .tw-half')) {
      const q = b.getBoundingClientRect();
      if (q.width === 0) continue;
      const id = b.dataset.testid ?? b.className;
      const min = b.tagName === 'BUTTON' && main.has(b.dataset.testid ?? '') ? 56 : b.tagName === 'BUTTON' ? 44 : 0;
      if (q.width < min - 0.5 || q.height < min - 0.5) bad.push(`small ${id} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.left < sa.l - 0.5 || q.right > innerWidth - sa.r + 0.5 || q.top < sa.t - 0.5 || q.bottom > innerHeight - sa.b + 0.5) bad.push(`outside ${id} ${Math.round(q.left)},${Math.round(q.top)},${Math.round(q.right)},${Math.round(q.bottom)}`);
    }
    return bad;
  }, SA);
  expect(r, label).toEqual([]);
}

const shot = (p: Page, size: { width: number }, name: string) => p.screenshot({ path: `${SHOTS}/${name}-${size.width}.png` });

/** Đặt một món của loại ô `filter` (1 = mũ, 2 = áo) từ bộ chọn Balo vào ô trống đầu tiên. */
async function putItem(p: Page, filter: number, label: string, size: { width: number }) {
  await p.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
  await expect(p.getByTestId('trade-picker')).toBeVisible();
  await audit(p, `${label} picker`);
  if (size.width === 932) await shot(p, size, 'picker');
  await p.getByTestId(`pick-filter-${filter}`).tap();
  const items = p.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])');
  expect(await items.count(), `${label} món đặt được`).toBeGreaterThan(0);
  await items.first().tap();
  await expect(p.getByTestId('trade-picker')).toHaveCount(0);
}

async function putGold(p: Page, digits: number[], label: string) {
  await p.getByTestId('trade-my-gold').tap();
  await expect(p.getByTestId('trade-keypad')).toBeVisible();
  await audit(p, `${label} bàn số`);
  for (const d of digits) await p.getByTestId(`key-${d}`).tap();
  await p.getByTestId('key-ok').tap();
  await expect(p.getByTestId('trade-keypad')).toHaveCount(0);
}

async function open(a: Page, b: Page, size: { width: number }) {
  await a.locator('[data-testid^="trade-open-"]').first().tap();
  await expect(b.getByTestId('req-accept')).toBeVisible({ timeout: 15_000 });
  await b.getByTestId('req-accept').tap();
  await expect(a.getByTestId('trade-window')).toBeVisible({ timeout: 15_000 });
  await expect(b.getByTestId('trade-window')).toBeVisible({ timeout: 15_000 });
  void size;
}

for (const size of SIZES) {
  test(`${size.width}x${size.height}: mở cửa sổ, mỗi bên thêm đồ + vàng, khóa, đếm 10 s, đồ và vàng đổi đúng`, async ({ browser }) => {
    test.setTimeout(240_000);
    const A = await newPlayer(browser, 'Bơ', size, GRANT_A);
    const B = await newPlayer(browser, 'Sữa', size, GRANT_B);
    await join(A.page, B.page);
    const [gA, gB] = [await goldOf(A.page), await goldOf(B.page)];
    const [hA, hB, aA, aB] = [await owned(A.page, 'forest_helmet'), await owned(B.page, 'forest_helmet'), await owned(A.page, 'forest_armor'), await owned(B.page, 'forest_armor')];
    await open(A.page, B.page, size);
    for (const [P, n] of [[A.page, 'A'], [B.page, 'B']] as const) {
      await expect(P.locator('[data-testid^="trade-my-slot-"]')).toHaveCount(20);
      await expect(P.locator('[data-testid^="trade-your-slot-"]')).toHaveCount(20);
      await expect(P.getByTestId('trade-confirm')).toBeDisabled(); // hai bên rỗng → ✔ xám
      await expect(P.getByTestId('trade-close')).toBeVisible();
      await audit(P, `${n} rỗng`);
    }
    await shot(A.page, size, 'empty');
    // A: mũ + vàng (kẹp về vàng khả dụng rồi nhập lại 30); B: áo + 50
    await putItem(A.page, 1, 'A', size);
    await A.page.getByTestId('trade-my-gold').tap();
    for (const d of [9, 9, 9]) await A.page.getByTestId(`key-${d}`).tap();
    await expect(A.page.getByTestId('keypad-value')).toHaveAttribute('aria-label', '100 vàng'); // kẹp về 100
    if (size.width === 932) await shot(A.page, size, 'gold');
    await A.page.getByTestId('key-clear').tap();
    for (const d of [3, 0]) await A.page.getByTestId(`key-${d}`).tap();
    await A.page.getByTestId('key-ok').tap();
    await putItem(B.page, 2, 'B', size);
    await putGold(B.page, [5, 0], 'B');
    await expect(A.page.getByTestId('trade-my-gold')).toHaveAttribute('aria-label', 'Vàng của mình 30');
    await expect(A.page.getByTestId('trade-your-gold')).toHaveAttribute('aria-label', 'Vàng của bạn 50');
    await expect(A.page.getByTestId('trade-your-slot-0')).toHaveAttribute('aria-label', /cấp 1/);
    await expect(B.page.getByTestId('trade-your-slot-0')).toHaveAttribute('aria-label', /cấp 1/);
    await audit(A.page, 'A đang chỉnh');
    await shot(A.page, size, 'edit');
    // A khóa → nửa mình xám, giữa ⏳ + ✖; B thấy nửa A khóa, không còn 🚪
    await A.page.getByTestId('trade-confirm').tap();
    await expect(A.page.getByTestId('trade-my-state')).toHaveAttribute('aria-label', 'đã khóa');
    await expect(B.page.getByTestId('trade-your-state')).toHaveAttribute('aria-label', 'đã khóa');
    await expect(A.page.getByTestId('trade-unlock')).toBeVisible();
    await expect(B.page.getByTestId('trade-close')).toHaveCount(0);
    await audit(A.page, 'A đã khóa');
    await shot(A.page, size, 'melock');
    await B.page.getByTestId('trade-confirm').tap();
    await expect(A.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    await expect(B.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    const t0 = Date.now();
    await expect(A.page.getByTestId('trade-count')).toHaveAttribute('aria-label', /còn \d+ giây/);
    await audit(A.page, 'A đếm');
    await shot(A.page, size, 'count');
    await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 25_000 });
    await expect(B.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 25_000 });
    expect(Date.now() - t0, 'đếm ~10 s').toBeGreaterThan(7000);
    await audit(B.page, 'B kết quả');
    expect(await goldOf(A.page)).toBe(gA - 30 + 50);
    expect(await goldOf(B.page)).toBe(gB + 30 - 50);
    expect([await owned(A.page, 'forest_helmet'), await owned(A.page, 'forest_armor')]).toEqual([hA - 1, aA + 1]);
    expect([await owned(B.page, 'forest_helmet'), await owned(B.page, 'forest_armor')]).toEqual([hB + 1, aB - 1]);
    await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 6000 }); // tự đóng sau 2 s
    await A.ctx.close();
    await B.ctx.close();
  });
}

test('hủy trong 10 s mở khóa; bên kia đổi đồ thì ✔ của mình bị bỏ; 🚪 đóng cả hai', async ({ browser }) => {
  test.setTimeout(240_000);
  const size = SIZES[0];
  const A = await newPlayer(browser, 'Bơ', size, GRANT_A);
  const B = await newPlayer(browser, 'Sữa', size, GRANT_B);
  await join(A.page, B.page);
  const [gA, gB, hA, aB] = [await goldOf(A.page), await goldOf(B.page), await owned(A.page, 'forest_helmet'), await owned(B.page, 'forest_armor')];
  await open(A.page, B.page, size);
  await putItem(A.page, 1, 'A', size);
  await putItem(B.page, 2, 'B', size);
  // A ✔ rồi B đổi đồ (thêm vàng) → ✔ của A bị bỏ, toast ✏️🔓, món/vàng mới của B viền sáng
  await A.page.getByTestId('trade-confirm').tap();
  await expect(A.page.getByTestId('trade-my-state')).toHaveAttribute('aria-label', 'đã khóa');
  await putGold(B.page, [7], 'B');
  await expect(A.page.getByTestId('trade-my-state')).toHaveAttribute('aria-label', 'đang chỉnh');
  await expect(A.page.getByTestId('trade-reset')).toBeVisible();
  await expect(A.page.getByTestId('trade-confirm')).toBeEnabled();
  await expect(A.page.getByTestId('trade-confirm')).toBeVisible();
  await expect(A.page.getByTestId('trade-reset')).toHaveCount(0, { timeout: 5000 }); // toast tự tắt
  // cả hai ✔ → đếm → A ✖ Hủy trong 10 s → cả hai mở khóa, không ai mất gì
  await A.page.getByTestId('trade-confirm').tap();
  await B.page.getByTestId('trade-confirm').tap();
  await expect(A.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
  await expect(B.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
  await A.page.getByTestId('trade-cancel').tap();
  for (const P of [A.page, B.page]) {
    await expect(P.getByTestId('trade-count')).toHaveCount(0, { timeout: 8000 });
    await expect(P.getByTestId('trade-my-state')).toHaveAttribute('aria-label', 'đang chỉnh');
    await expect(P.getByTestId('trade-your-state')).toHaveAttribute('aria-label', 'đang chỉnh');
    await expect(P.getByTestId('trade-confirm')).toBeEnabled();
  }
  await expect(A.page.getByTestId('trade-cancelled')).toBeVisible();
  await A.page.waitForTimeout(11_000); // qua hạn 10 s: không có giao dịch ngầm
  await expect(A.page.getByTestId('trade-result')).toHaveCount(0);
  expect([await goldOf(A.page), await goldOf(B.page), await owned(A.page, 'forest_helmet'), await owned(B.page, 'forest_armor')]).toEqual([gA, gB, hA, aB]);
  // 🚪 khi chưa ai khóa: đóng cả hai
  await A.page.getByTestId('trade-close').tap();
  await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 8000 });
  await expect(B.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'no', { timeout: 8000 });
  await A.ctx.close();
  await B.ctx.close();
});
