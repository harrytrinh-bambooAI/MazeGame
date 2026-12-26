// Màn đổi đồ giữa các bé (PD-477, DES-BAG-01 §7, AC-PARTY-23) qua relay Internet cục bộ: 2–3 trình duyệt, 667×375 và 932×430.
// Chạy: VITE_RELAY_URL=ws://localhost:5263/lan PW_PORT=5262 RELAY_PORT=5263 npx playwright test trade --project=chromium --output=/tmp/will-t3
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5263);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://localhost:5263/lan (cùng cổng relay) rồi chạy lại');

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
  { width: 667, height: 375 },
  { width: 932, height: 430 },
] as const;
const SA = { r: 47, l: 47, t: 0, b: 21 };
const ev = <T,>(p: Page, body: string) => p.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const goldOf = (p: Page) => ev<number>(p, 'return (await app.service.openCharacter(app.store.get().characters[0].id), app.service.view(app.store.get().characters[0].id)).character.gold;');
const ownedHelmets = (p: Page) => ev<number>(p, "return [...(await app.service.openCharacter(app.store.get().characters[0].id), app.service.view(app.store.get().characters[0].id)).items.values()].filter((i) => i.state === 'OWNED' && i.templateId === 'forest_helmet').length;");
const holding = (p: Page) => ev<number>(p, 'const t = (await app.service.openCharacter(app.store.get().characters[0].id), app.service.view(app.store.get().characters[0].id)).character.trades ?? {}; return Object.values(t).filter((x) => x.state === "prep").length;');

/** Bọc WebSocket để mô phỏng rớt mạng đúng lúc: `__eat` = regex tin nhận bị nuốt, `__drop()` ngắt + chặn nối lại, `__restore()` cho nối lại. */
const WS_SCRIPT = `(() => {
  const O = window.WebSocket;
  window.__ws = []; window.__block = false; window.__eat = null; window.__eaten = 0;
  class W extends O {
    constructor(u, p) { if (window.__block && /\\/lan/.test(String(u))) super('ws://127.0.0.1:9/'); else if (p) super(u, p); else super(u); if (/\\/lan/.test(String(u))) window.__ws.push(this); }
    set onmessage(f) { super.onmessage = f ? (e) => { const s = typeof e.data === 'string' ? e.data : ''; if (window.__eat && new RegExp(window.__eat).test(s)) { window.__eaten++; return; } f.call(this, e); } : f; }
    get onmessage() { return super.onmessage; }
  }
  window.WebSocket = W;
  window.__drop = () => { window.__block = true; for (const w of window.__ws) { try { w.close(); } catch (e) {} } };
  window.__restore = () => { window.__block = false; };
})();`;

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }, grant: string, ws = false): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (ws) await ctx.addInitScript(WS_SCRIPT);
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate((sa) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), SA);
  await ev(page, `await app.cmd('dev.grant', ${grant});`);
  await page.goto('/?res=1&lobby');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-internet').click(); // DES-NET-01: màn chọn cách chơi (A) luôn hiện trước sảnh
  await page.evaluate((sa) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), SA);
  await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 15_000 });
  return { ctx, page };
}

const SELLER = "{ gold: 100, items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }, { templateId: 'forest_helmet', level: 1, rarity: 'common' }] }";
const BUYER = '{ gold: 2000 }';
// Balo đầy (BAG_CAPACITY = 200 món, TRD-02): đầy sẵn từ lúc vào phòng.
const BUYER_FULL = "{ gold: 2000, items: Array.from({ length: 200 }, () => ({ templateId: 'forest_helmet', level: 1, rarity: 'common' })) }";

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

/** Không cuộn dọc/ngang ở màn đổi (trừ lưới món), nút ≥ 44 px và trong vùng an toàn. */
async function audit(p: Page, label: string) {
  const r = await p.evaluate((sa) => {
    const root = document.querySelector<HTMLElement>('[data-testid="trade"]')!;
    const bad: string[] = [];
    if (root.scrollHeight > root.clientHeight + 1) bad.push(`scrollY ${root.scrollHeight}>${root.clientHeight}`);
    if (root.scrollWidth > root.clientWidth + 1) bad.push(`scrollX ${root.scrollWidth}>${root.clientWidth}`);
    for (const b of root.querySelectorAll<HTMLElement>('button')) {
      const q = b.getBoundingClientRect();
      if (q.width === 0) continue;
      const id = b.dataset.testid ?? b.textContent;
      if (q.width < 44 - 0.5 || q.height < 44 - 0.5) bad.push(`small ${id} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.left < sa.l - 0.5 || q.right > innerWidth - sa.r + 0.5 || q.top < sa.t - 0.5 || q.bottom > innerHeight - sa.b + 0.5) bad.push(`outside ${id} ${Math.round(q.left)},${Math.round(q.top)},${Math.round(q.right)},${Math.round(q.bottom)}`);
    }
    return bad;
  }, SA);
  expect(r, label).toEqual([]);
}

const step = (p: Page, s: string, t = 15_000) => expect(p.getByTestId('trade')).toHaveAttribute('data-step', s, { timeout: t });
const lastPrice = (p: Page) => p.locator('[data-testid^="trade-price-"]').last();
const priceOf = async (loc: ReturnType<Page['locator']>) => Number(((await loc.getAttribute('aria-label')) ?? '').replace(/\D/g, ''));

/** Bé bán mở màn, chọn món theo độ hiếm (`rare` hoặc `common`) và bậc giá, bấm gửi. Trả về giá. */
async function offer(a: Page, rarity: 'rare' | 'common', tier: 'first' | 'last', label: string): Promise<number> {
  await a.locator('[data-testid^="trade-open-"]').first().tap();
  await step(a, 'pick');
  await audit(a, `${label} khung 1`);
  await a.locator(`[data-testid="trade-item"][aria-label$=", ${rarity === 'rare' ? 'Hiếm' : 'Thường'}"]`).first().tap();
  await a.getByTestId('trade-next').tap();
  await step(a, 'price');
  await audit(a, `${label} khung 2`);
  const btn = tier === 'last' ? lastPrice(a) : a.getByTestId('trade-price-1');
  const g = await priceOf(btn);
  await btn.tap();
  await a.getByTestId('trade-send').tap();
  return g;
}

for (const size of SIZES) {
  test.describe(`${size.width}x${size.height}`, () => {
    test('đổi xong: gửi → bạn ✔ → xác nhận → đếm 5 s → vàng và món đổi chỗ', async ({ browser }) => {
      test.setTimeout(180_000);
      const A = await newPlayer(browser, 'Bơ', size, SELLER);
      const B = await newPlayer(browser, 'Sữa', size, BUYER);
      await join(A.page, B.page);
      const [gA, gB, hA, hB] = [await goldOf(A.page), await goldOf(B.page), await ownedHelmets(A.page), await ownedHelmets(B.page)];
      const price = await offer(A.page, 'common', 'last', 'A');
      await step(B.page, 'invite');
      await audit(B.page, 'B khung 3');
      await expect(B.page.getByTestId('trade-offer')).toBeVisible();
      await B.page.getByTestId('trade-accept').tap();
      await step(A.page, 'confirm');
      await audit(A.page, 'A khung 4');
      await expect(A.page.getByTestId('trade-warn')).toHaveCount(0);
      await A.page.getByTestId('trade-accept').tap();
      await step(A.page, 'count');
      await step(B.page, 'count');
      await audit(A.page, 'A khung 5');
      await expect(A.page.getByTestId('trade-countdown')).toHaveAttribute('aria-label', /Còn \d giây/);
      await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 20_000 });
      await expect(B.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 20_000 });
      await audit(B.page, 'B khung 6');
      expect(await goldOf(A.page)).toBe(gA + price);
      expect(await goldOf(B.page)).toBe(gB - price);
      expect(await ownedHelmets(A.page)).toBe(hA - 1);
      expect(await ownedHelmets(B.page)).toBe(hB + 1);
      expect(await holding(A.page)).toBe(0);
      expect(await holding(B.page)).toBe(0);
      await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 6000 }); // tự đóng sau 2 s
      await A.ctx.close();
      await B.ctx.close();
    });

    test('balo bạn đầy: cả hai thấy 🎒✖ \"Balo đầy\", không ai mất vàng hay món (TRD-02)', async ({ browser }) => {
      test.setTimeout(180_000);
      const A = await newPlayer(browser, 'Bơ', size, SELLER);
      const B = await newPlayer(browser, 'Sữa', size, BUYER_FULL);
      await join(A.page, B.page);
      const [gA, gB, hA, hB] = [await goldOf(A.page), await goldOf(B.page), await ownedHelmets(A.page), await ownedHelmets(B.page)];
      await offer(A.page, 'common', 'last', 'A');
      await step(B.page, 'invite');
      await B.page.getByTestId('trade-accept').tap();
      await step(A.page, 'confirm');
      await A.page.getByTestId('trade-accept').tap();
      await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'full', { timeout: 25_000 });
      await expect(B.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'full', { timeout: 25_000 });
      await expect(A.page.getByTestId('trade-result')).toContainText('🎒✖');
      await expect(B.page.getByTestId('trade-result')).toContainText('🎒✖');
      await audit(B.page, 'B balo đầy');
      expect(await goldOf(A.page)).toBe(gA);
      expect(await goldOf(B.page)).toBe(gB);
      expect(await ownedHelmets(A.page)).toBe(hA);
      expect(await ownedHelmets(B.page)).toBe(hB);
      expect(await holding(A.page)).toBe(0);
      expect(await holding(B.page)).toBe(0);
      await A.ctx.close();
      await B.ctx.close();
    });

    test('huỷ: bạn ✖ ở lời mời, rồi ✖ trong lúc đếm — không ai mất gì', async ({ browser }) => {
      test.setTimeout(180_000);
      const A = await newPlayer(browser, 'Bơ', size, SELLER);
      const B = await newPlayer(browser, 'Sữa', size, BUYER);
      await join(A.page, B.page);
      const [gA, gB, hA] = [await goldOf(A.page), await goldOf(B.page), await ownedHelmets(A.page)];
      // 1) bạn ✖ ở lời mời → bé bán thấy "Chưa đổi"
      await offer(A.page, 'common', 'last', 'A');
      await step(B.page, 'invite');
      await B.page.getByTestId('trade-cancel').tap();
      await expect(B.page.getByTestId('trade')).toHaveCount(0);
      await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'no');
      await A.page.getByTestId('trade-result').tap();
      await expect(A.page.getByTestId('trade')).toHaveCount(0);
      // 2) cả hai ✔ rồi bé bán ✖ trong lúc đếm → bạn thấy "Chưa đổi"
      await offer(A.page, 'common', 'last', 'A2');
      await step(B.page, 'invite');
      await B.page.getByTestId('trade-accept').tap();
      await step(A.page, 'confirm');
      await A.page.getByTestId('trade-accept').tap();
      await step(B.page, 'count');
      await B.page.getByTestId('trade-cancel').tap(); // ai chạm cũng huỷ
      await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'no');
      expect(await goldOf(A.page)).toBe(gA);
      expect(await goldOf(B.page)).toBe(gB);
      expect(await ownedHelmets(A.page)).toBe(hA);
      expect(await holding(A.page)).toBe(0);
      expect(await holding(B.page)).toBe(0);
      await A.ctx.close();
      await B.ctx.close();
    });

    test('⚠ món Hiếm giá thấp: phải GIỮ nút 1,5 s (chạm nhanh / nhả sớm không tác dụng)', async ({ browser }) => {
      test.setTimeout(180_000);
      const A = await newPlayer(browser, 'Bơ', size, SELLER);
      const B = await newPlayer(browser, 'Sữa', size, BUYER);
      await join(A.page, B.page);
      await offer(A.page, 'rare', 'first', 'A');
      await step(B.page, 'invite');
      await B.page.getByTestId('trade-accept').tap();
      await step(A.page, 'confirm');
      await audit(A.page, 'A khung 4 ⚠');
      await expect(A.page.getByTestId('trade-warn')).toBeVisible();
      const acc = A.page.getByTestId('trade-accept');
      await expect(acc).toHaveAttribute('aria-label', 'Giữ để đồng ý');
      // chạm nhanh: không tác dụng
      await acc.tap();
      await A.page.waitForTimeout(400);
      await step(A.page, 'confirm', 1000);
      // giữ 0,5 s rồi nhả: về 0, không tác dụng
      const box = (await acc.boundingBox())!;
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      await A.page.mouse.move(cx, cy);
      await A.page.mouse.down();
      await A.page.waitForTimeout(500);
      expect(Number(await acc.evaluate((e) => (e as HTMLElement).style.getPropertyValue('--hold')))).toBeGreaterThan(0.1);
      await A.page.mouse.up();
      await A.page.waitForTimeout(300);
      expect(Number(await acc.evaluate((e) => (e as HTMLElement).style.getPropertyValue('--hold') || '0'))).toBe(0);
      await step(A.page, 'confirm', 1000);
      // giữ đủ 1,5 s
      await A.page.mouse.down();
      await A.page.waitForTimeout(1800);
      await A.page.mouse.up();
      await step(A.page, 'count');
      await A.page.getByTestId('trade-cancel').tap(); // huỷ để khỏi chờ 5 s
      await expect(A.page.getByTestId('trade')).toHaveCount(0);
      await expect(B.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'no');
      expect(await holding(A.page)).toBe(0);
      await A.ctx.close();
      await B.ctx.close();
    });

    test('giao dịch thứ hai bị chặn: bạn đang có lời mời mở → bé thứ ba thấy "Bạn đang đổi"', async ({ browser }) => {
      test.setTimeout(240_000);
      const A = await newPlayer(browser, 'Bơ', size, SELLER);
      const B = await newPlayer(browser, 'Sữa', size, BUYER);
      const C = await newPlayer(browser, 'Kem', size, SELLER);
      await join(A.page, B.page);
      // C vào cùng phòng bằng mã của A
      const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      await C.page.getByTestId('lobby-enter-code').tap();
      for (const d of code) await C.page.getByTestId(`key-${d}`).tap();
      await C.page.getByTestId('key-ok').tap();
      await expect(C.page.getByTestId('lobby-code')).toBeVisible({ timeout: 15_000 });
      await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(2, { timeout: 15_000 });
      await expect(C.page.locator('[data-testid^="trade-open-"]')).toHaveCount(2, { timeout: 15_000 });
      await offer(A.page, 'common', 'last', 'A');
      await step(B.page, 'invite'); // B có lời mời mở
      // C (chỗ 2) gửi lời mời cho B (chỗ 1) → host chặn vì B đang có lời mời mở
      await C.page.getByTestId('trade-open-1').tap();
      await step(C.page, 'pick');
      await expect(C.page.getByTestId('trade-friend-1')).toHaveAttribute('aria-pressed', 'true');
      await C.page.locator('[data-testid="trade-item"]').first().tap();
      await C.page.getByTestId('trade-next').tap();
      await step(C.page, 'price');
      await lastPrice(C.page).tap();
      await C.page.getByTestId('trade-send').tap();
      await expect(C.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'busy', { timeout: 15_000 });
      await audit(C.page, 'C khung 6 busy');
      expect(await holding(C.page)).toBe(0);
      // lời mời của A với B vẫn còn
      await step(B.page, 'invite', 2000);
      await B.page.getByTestId('trade-cancel').tap();
      await A.ctx.close();
      await B.ctx.close();
      await C.ctx.close();
    });
  });
}

// BUG-041-08 (TC-PARTY-23-8-3/4/5, 23-10-3): mất tin tDo khi rớt mạng → nối lại bên mua tự hỏi host (tAsk) và hoàn tất; mời lại được.
for (const mode of ['nối lại', 'tải lại'] as const)
test(`rớt mạng lúc chốt (tDo bị mất), ${mode}: bên mua tự hoàn tất, không lệch vàng/món, mời lại được`, async ({ browser }) => {
  test.setTimeout(240_000);
  const size = SIZES[0]!;
  const A = await newPlayer(browser, 'Bơ', size, SELLER);
  const B = await newPlayer(browser, 'Sữa', size, BUYER, true);
  await join(A.page, B.page);
  const [gA, gB, hA, hB] = [await goldOf(A.page), await goldOf(B.page), await ownedHelmets(A.page), await ownedHelmets(B.page)];
  const price = await offer(A.page, 'common', 'last', 'A');
  await step(B.page, 'invite');
  await B.page.getByTestId('trade-accept').tap();
  await step(A.page, 'confirm');
  await A.page.getByTestId('trade-accept').tap();
  await step(B.page, 'count');
  await B.page.evaluate(`window.__eat = '"k":"tDo"'`);
  await expect.poll(() => B.page.evaluate('window.__eaten'), { timeout: 20_000 }).toBeGreaterThan(0); // B đã bị mất tDo
  expect(await holding(B.page)).toBe(1); // còn giữ escrow
  expect(await holding(A.page)).toBe(1); // hai pha: bên bán CHƯA commit khi bên mua chưa xong (bug cũ: A đã commit, B treo)
  expect(await goldOf(A.page)).toBe(gA);
  await B.page.evaluate(`window.__drop()`);
  await B.page.waitForTimeout(3000);
  if (mode === 'nối lại') {
    await B.page.evaluate(`window.__eat = null; window.__restore()`);
    await expect(B.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 60_000 });
  } else {
    await B.page.goto('/?res=1&lobby'); // tải lại trang: bản lưu còn giao dịch `prep`
    await B.page.getByTestId('net-pick-internet').click();
    await B.page.getByTestId('lobby-rejoin').tap({ timeout: 20_000 }).catch(() => undefined); // nếu có thẻ "vào lại đội"
    await expect(B.page.getByTestId('lobby-code')).toBeVisible({ timeout: 30_000 });
  }
  await expect.poll(() => holding(B.page), { timeout: 60_000 }).toBe(0);
  expect(await goldOf(A.page)).toBe(gA + price);
  expect(await goldOf(B.page)).toBe(gB - price);
  expect(await ownedHelmets(A.page)).toBe(hA - 1);
  expect(await ownedHelmets(B.page)).toBe(hB + 1);
  await A.ctx.close();
  await B.ctx.close();
});

// BUG-041-08 (TC-PARTY-23-8-5): rớt lâu, phòng đóng → bên mua KHÔNG treo escrow trong khi bên bán đã giữ vàng: bên bán chưa commit.
test('rớt lúc chốt rồi phòng đóng: bên bán chưa commit, bên mua giữ chỗ, tổng vàng và món bảo toàn; gặp lại thì hoàn tất đúng một lần', async ({ browser }) => {
  test.setTimeout(240_000);
  const size = SIZES[0]!;
  const A = await newPlayer(browser, 'Bơ', size, SELLER);
  const B = await newPlayer(browser, 'Sữa', size, BUYER, true);
  await join(A.page, B.page);
  const [gA, gB, hA, hB] = [await goldOf(A.page), await goldOf(B.page), await ownedHelmets(A.page), await ownedHelmets(B.page)];
  const price = await offer(A.page, 'common', 'last', 'A');
  await step(B.page, 'invite');
  await B.page.getByTestId('trade-accept').tap();
  await step(A.page, 'confirm');
  await A.page.getByTestId('trade-accept').tap();
  await step(B.page, 'count');
  await B.page.evaluate(`window.__eat = '"k":"tDo"'`);
  await expect.poll(() => B.page.evaluate('window.__eaten'), { timeout: 20_000 }).toBeGreaterThan(0);
  await B.page.evaluate(`window.__drop()`);
  // Phòng đóng: bên bán rời phòng (về sảnh chính), bên mua tải lại một mình.
  await A.page.goto('/?res=1&lobby');
  await B.page.waitForTimeout(3000);
  await B.page.goto('/?res=1&lobby');
  await expect(B.page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  expect(await holding(B.page)).toBe(1);
  expect(await holding(A.page)).toBe(1);
  expect(await goldOf(B.page)).toBe(gB - price); // vàng nằm trong escrow của bên mua
  expect(await goldOf(A.page)).toBe(gA); // bên bán KHÔNG giữ vàng (bug cũ: gA + price → nhân đôi khi bên mua hoàn)
  expect(await ownedHelmets(B.page)).toBe(hB);
  expect(await ownedHelmets(A.page)).toBe(hA); // món bên bán vẫn của bên bán (chỉ bị giữ chỗ, chưa SOLD)
  await A.ctx.close();
  await B.ctx.close();
});

// BUG-041-08 (phần còn mở, TC-PARTY-23-8-5): phòng đóng, hai bên vào PHÒNG MỚI cùng nhau → giao dịch không treo: hoàn trả cả hai.
test('rớt lúc chốt, phòng đóng, hai bên vào phòng mới: không treo, hoàn trả cả hai, tổng vàng và món bảo toàn', async ({ browser }) => {
  test.setTimeout(300_000);
  const size = SIZES[0]!;
  const A = await newPlayer(browser, 'Bơ', size, SELLER);
  const B = await newPlayer(browser, 'Sữa', size, BUYER, true);
  await join(A.page, B.page);
  const [gA, gB, hA, hB] = [await goldOf(A.page), await goldOf(B.page), await ownedHelmets(A.page), await ownedHelmets(B.page)];
  await offer(A.page, 'common', 'last', 'A');
  await step(B.page, 'invite');
  await B.page.getByTestId('trade-accept').tap();
  await step(A.page, 'confirm');
  await A.page.getByTestId('trade-accept').tap();
  await step(B.page, 'count');
  await B.page.evaluate(`window.__eat = '"k":"tDo"'`);
  await expect.poll(() => B.page.evaluate('window.__eaten'), { timeout: 45_000 }).toBeGreaterThan(0);
  await B.page.evaluate(`window.__drop()`);
  await A.page.goto('/?res=1&lobby');
  await B.page.waitForTimeout(3000);
  await B.page.goto('/?res=1&lobby');
  await expect(B.page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await expect(A.page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  expect(await holding(B.page)).toBe(1);
  expect(await holding(A.page)).toBe(1);
  for (const pg of [A.page, B.page]) {
    const pick = pg.getByTestId('net-pick-internet');
    if (await pick.isVisible().catch(() => false)) await pick.tap();
    await expect(pg.getByTestId('conn-ping')).toContainText('ms', { timeout: 30_000 });
  }
  await join(A.page, B.page); // PHÒNG MỚI (A tạo, B vào bằng mã)
  await expect.poll(async () => (await holding(A.page)) + (await holding(B.page)), { timeout: 60_000 }).toBe(0);
  expect(await goldOf(B.page)).toBe(gB);
  expect(await goldOf(A.page)).toBe(gA);
  expect(await ownedHelmets(B.page)).toBe(hB);
  expect(await ownedHelmets(A.page)).toBe(hA);
  await A.ctx.close();
  await B.ctx.close();
});

// BUG-041-16 (TC-PARTY-23-10-3): bên mua rớt lúc đếm → màn đếm không treo, nhận được lời mời mới.
test('bên mua rớt lúc đếm: màn đếm tự đóng, nối lại nhận lời mời mới', async ({ browser }) => {
  test.setTimeout(240_000);
  const size = SIZES[0]!;
  const A = await newPlayer(browser, 'Bơ', size, SELLER);
  const B = await newPlayer(browser, 'Sữa', size, BUYER, true);
  await join(A.page, B.page);
  const [gB, hB] = [await goldOf(B.page), await ownedHelmets(B.page)];
  await offer(A.page, 'common', 'last', 'A');
  await step(B.page, 'invite');
  await B.page.getByTestId('trade-accept').tap();
  await step(A.page, 'confirm');
  await A.page.getByTestId('trade-accept').tap();
  await step(B.page, 'count');
  await B.page.evaluate(`window.__eat = '"k":"tStop"'`); // tin huỷ của host cũng mất
  await B.page.evaluate(`window.__drop()`);
  await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 20_000 }); // bên bán thấy huỷ
  await B.page.waitForTimeout(3000);
  await B.page.evaluate(`window.__eat = null; window.__restore()`);
  await expect(B.page.getByTestId('trade')).toHaveCount(0, { timeout: 20_000 }); // không treo ở bước đếm: tự huỷ → kết quả → đóng
  await expect(B.page.getByTestId('conn-ping')).toContainText('ms', { timeout: 40_000 });
  await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 10_000 });
  await offer(A.page, 'common', 'last', 'A2');
  await step(B.page, 'invite', 30_000); // lời mời mới hiện, không phải bấm ✕ trước
  expect(await goldOf(B.page)).toBe(gB);
  expect(await ownedHelmets(B.page)).toBe(hB);
  expect(await holding(B.page)).toBe(0);
  await A.ctx.close();
  await B.ctx.close();
});
