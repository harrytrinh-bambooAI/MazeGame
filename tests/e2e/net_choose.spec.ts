// NET-7 (DES-NET-01): màn chọn cách chơi (A) ở 667×375 và 932×430: 5 trạng thái, không cuộn, nút ≥ 44, trong --sa-*;
// máy chủ ở nhà hỏng → đổi sang Internet không kẹt (N2). Cần relay Internet cục bộ (như internet_party.spec):
//   VITE_RELAY_URL=ws://localhost:5301/lan RELAY_PORT=5301 PW_PORT=5302 npx playwright test net_choose --workers=1 --output=/tmp/will-k27
// Ảnh sau làm: Docs/design-art/des-net-01/after-*.png
import { mkdirSync } from 'node:fs';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5253);
const OUT = 'Docs/design-art/des-net-01';
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
];
const SA = { t: 0, r: 47, b: 21, l: 47 };
const SA_QS = `sa=${SA.t},${SA.r},${SA.b},${SA.l}`;

let relay: Awaited<ReturnType<typeof startRelayServer>> | null = null;
test.beforeAll(async () => {
  if (RELAY_URL) relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 });
});
test.afterAll(async () => {
  await relay?.close();
});

async function register(ctx: BrowserContext, name: string): Promise<Page> {
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  return page;
}

/** Không cuộn, mọi nút ≥ 44 px (trừ ô số bàn phím), trong vùng an toàn. */
async function audit(page: Page, label: string) {
  const bad = await page.evaluate((sa) => {
    const root = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
    const out: string[] = [];
    if (root.scrollHeight > root.clientHeight + 1) out.push(`scrollY ${root.scrollHeight}>${root.clientHeight}`);
    if (root.scrollWidth > root.clientWidth + 1) out.push(`scrollX ${root.scrollWidth}>${root.clientWidth}`);
    if (document.documentElement.scrollHeight > innerHeight + 1) out.push('doc scrollY');
    for (const b of root.querySelectorAll<HTMLElement>('button')) {
      const q = b.getBoundingClientRect();
      if (q.width === 0) continue;
      const id = b.dataset.testid ?? b.textContent ?? '?';
      if (q.width < 43.5 || q.height < 43.5) out.push(`small ${id} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.left < sa.l - 0.5 || q.right > innerWidth - sa.r + 0.5 || q.top < sa.t - 0.5 || q.bottom > innerHeight - sa.b + 0.5) out.push(`outside ${id} ${Math.round(q.left)},${Math.round(q.top)},${Math.round(q.right)},${Math.round(q.bottom)}`);
    }
    for (const c of root.querySelectorAll<HTMLElement>('.nc-card')) {
      const q = c.getBoundingClientRect();
      if (q.height < 150) out.push(`card ${c.dataset.testid} cao ${Math.round(q.height)}`);
    }
    return out;
  }, SA);
  expect(bad, label).toEqual([]);
}

const ping = async (page: Page, status: number) => {
  await page.unroute('**/lan/ping').catch(() => {});
  await page.route('**/lan/ping', (r) => r.fulfill({ status, body: '' }));
};
const open = async (page: Page, extra = '') => {
  await page.goto(`/?res=1&lobby&${SA_QS}${extra}`);
  await expect(page.getByTestId('net-choose')).toBeVisible({ timeout: 30_000 });
};

for (const size of SIZES) {
  const tag = `${size.width}x${size.height}`;
  test.describe(tag, () => {
    test('A: 5 trạng thái (ok / noserver / parent / nobuild / offline), không cuộn, nút ≥ 44, trong vùng an toàn', async ({ browser }) => {
      
      test.setTimeout(300_000);
      const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const page = await register(ctx, 'Bơ');
      const shot = (n: string) => page.screenshot({ path: `${OUT}/after-${n}-${tag}.png` });

      if (RELAY_URL) {
        await test.step('ok: cả hai dùng được, nhớ cách lần trước', async () => {
          await ping(page, 204);
          await open(page);
          await expect(page.getByTestId('net-pick-lan')).toHaveAttribute('data-state', 'ok');
          await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('data-state', 'ok');
          await expect(page.getByTestId('net-pick-lan')).toHaveAttribute('aria-label', 'Ở nhà, cùng Wi-Fi');
          await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('aria-label', 'Qua Internet, bạn ở xa');
          await expect(page.getByTestId('net-pick-lan')).toBeFocused(); // chưa có cách lần trước → ưu tiên Ở nhà
          await audit(page, 'ok');
          await shot('chon-ok');
          await page.getByTestId('net-pick-internet').click(); // nhớ Internet
          await expect(page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'internet');
          await audit(page, 'sảnh Internet');
          await shot('sanh-internet');
          await page.getByTestId('lobby-switch').click(); // ⇄ về (A)
          await expect(page.getByTestId('net-choose')).toBeVisible();
          await page.reload();
          await expect(page.getByTestId('net-choose')).toBeVisible(); // KHÔNG tự bỏ qua (DQ-NET-02)
          await expect(page.getByTestId('net-pick-internet')).toBeFocused(); // chỉ focus sẵn cách lần trước
        });
      }

      await test.step('noserver: Ở nhà mờ 💻✖, chạm chỉ rung + đọc, không vào sảnh', async () => {
        await ping(page, 404);
        await open(page);
        await expect(page.getByTestId('net-pick-lan')).toHaveAttribute('data-state', 'noserver');
        await expect(page.getByTestId('net-pick-lan')).toHaveAttribute('aria-disabled', 'true');
        await expect(page.getByTestId('net-pick-lan')).toHaveAttribute('aria-label', 'Ở nhà: cần máy chủ ở nhà');
        await expect(page.getByTestId('net-parent-note')).toBeVisible();
        await page.getByTestId('net-pick-lan').click({ force: true }); // thẻ mờ vẫn chạm được (aria-disabled, không phải disabled)
        await expect(page.getByTestId('net-choose')).toBeVisible();
        await page.waitForTimeout(600); // rung xong (0,35 s)
        await audit(page, 'noserver');
        await shot('chon-noserver');
      });

      if (RELAY_URL) {
        await test.step('parent: phụ huynh tắt Internet → 🌐 mờ 🔒👪, chạm không mở góc phụ huynh', async () => {
          await ping(page, 204);
          await open(page);
          await page.evaluate(() => (window as unknown as { __mca: { app: { updateSettings: (s: object) => void } } }).__mca.app.updateSettings({ internetPlay: false }));
          await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('data-state', 'parent');
          await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('aria-label', 'Qua Internet: bố mẹ đã tắt');
          await expect(page.getByTestId('net-pick-lan')).toBeFocused();
          await page.getByTestId('net-pick-internet').click({ force: true });
          await expect(page.getByTestId('net-choose')).toBeVisible();
          await expect(page.getByTestId('parent-corner')).toHaveCount(0);
          await page.waitForTimeout(600);
          await audit(page, 'parent');
          await shot('chon-parent');
          await page.evaluate(() => (window as unknown as { __mca: { app: { updateSettings: (s: object) => void } } }).__mca.app.updateSettings({ internetPlay: true }));
        });
      }

      await test.step('nobuild: bản build không có máy chủ Internet → 🌐 mờ 🌐✖', async () => {
        await ping(page, 204);
        await open(page, '&norelay');
        await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('data-state', 'nobuild');
        await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('aria-label', 'Qua Internet: chưa có');
        await expect(page.getByTestId('net-pick-lan')).toHaveAttribute('data-state', 'ok');
        await audit(page, 'nobuild');
        await shot('chon-nobuild');
      });

      if (RELAY_URL) {
        await test.step('offline: mất mạng, cả hai mờ → 🔄 thử lại; có mạng + 🔄 → Internet dùng lại được', async () => {
          await ping(page, 404);
          await open(page);
          await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('data-state', 'ok');
          await ctx.setOffline(true);
          await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('data-state', 'offline');
          await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('aria-label', 'Qua Internet: mất mạng');
          await expect(page.getByTestId('net-pick-lan')).toHaveAttribute('data-state', 'noserver');
          await expect(page.getByTestId('lobby-retry')).toBeVisible();
          await expect(page.getByTestId('lobby-retry')).toBeFocused();
          await expect(page.getByTestId('lobby-back-maze')).toHaveCount(0); // chỉ khi vào từ Tạm dừng
          await audit(page, 'offline');
          await shot('chon-offline');
          await page.getByTestId('lobby-retry').click(); // vẫn mất mạng → vẫn mờ, không treo
          await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('data-state', 'offline');
          await ctx.setOffline(false); // có mạng lại → tự sáng, hàng 🔄 biến mất
          await expect(page.getByTestId('net-pick-internet')).toHaveAttribute('data-state', 'ok');
          await expect(page.getByTestId('lobby-retry')).toHaveCount(0);
        });
      }
      await ctx.close();
    });

    test('N2: máy chủ ở nhà hỏng → ⇄ đổi sang Internet, không kẹt ⏳', async ({ browser }) => {
      
      test.skip(!RELAY_URL, 'cần VITE_RELAY_URL + RELAY_PORT');
      test.setTimeout(150_000);
      const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const page = await register(ctx, 'Sữa');
      const deadLan = `/?res=1&lobby&${SA_QS}&lan=127.0.0.1:1`; // ?lan= trỏ cổng chết: máy chủ ở nhà "có" nhưng hỏng
      await page.goto(deadLan);
      await page.getByTestId('net-pick-lan').click();
      await expect(page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'lan');
      await expect(page.getByTestId('lobby-switch')).toBeVisible(); // ⇄ có ngay từ lúc ⏳ (lỗi N2 cũ: không có lối ra)
      await audit(page, 'sảnh Ở nhà đang nối');
      await page.getByTestId('lobby-switch').click();
      await expect(page.getByTestId('net-choose')).toBeVisible();
      await page.getByTestId('net-pick-internet').click();
      await expect(page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'internet');
      await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 15_000 });
      await expect(page.getByTestId('lobby-create')).toBeVisible();
      await audit(page, 'sảnh Internet sau khi đổi');

      // Sau 3 lần nối hỏng: khung 8 có 🔄 / ⇄ / (◀🗺️ khi từ Tạm dừng); ⇄ sáng vì Internet dùng được.
      await page.goto(deadLan);
      await page.getByTestId('net-pick-lan').click();
      await expect(page.getByTestId('lobby-offline')).toBeVisible({ timeout: 45_000 });
      await expect(page.getByTestId('lobby-retry')).toBeVisible();
      await expect(page.getByTestId('lobby-offline-switch')).toBeEnabled();
      await audit(page, 'khung 8');
      await page.screenshot({ path: `${OUT}/after-mat-mang-${tag}.png` });
      await page.getByTestId('lobby-offline-switch').click();
      await page.getByTestId('net-pick-internet').click();
      await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 15_000 });
      await ctx.close();
    });
  });
}
