// S96-07 (K-251231-556): chọn nghề có Sát Thủ khi bật ?cls2; tắt thì 3 nghề như 0.9.5. 4 thẻ không cuộn dọc, nút >= 44 px.
// Chạy: PW_PORT=5394 npx playwright test --project=chromium --workers=1 tests/e2e/cls2_pick.spec.ts
import { expect, test } from '@playwright/test';
import { flagsBefore100, skipTutorials } from './helpers';

type Mca = { __mca: { app: any } }; // eslint-disable-line @typescript-eslint/no-explicit-any
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }, { w: 812, h: 375, sa: [0, 47, 21, 47] }]; // 812 sa21 = tai thỏ (--sa-*)

for (const s of SIZES) {
  test.describe(`cls2 chọn nghề · ${s.w}x${s.h}`, () => {
    for (const on of [false, true]) {
      test(`?cls2 ${on ? 'bật: 4' : 'tắt: 3'} thẻ nghề, không cuộn, nút >= 44`, async ({ page }) => {
        await page.setViewportSize({ width: s.w, height: s.h });
        await skipTutorials(page);
        await flagsBefore100(page);
        await page.goto(on ? '/?res=1&cls2' : '/?res=1');
        await page.waitForFunction(() => (window as unknown as Mca).__mca?.app.store.get().screen === 'title');
        if (s.sa) await page.evaluate((a) => (window as unknown as { __mcaSafeArea?: (...n: number[]) => void }).__mcaSafeArea?.(a[0]!, a[1]!, a[2]!, a[3]!), s.sa);
        const cards = page.locator('.class-card');
        await expect(cards).toHaveCount(on ? 4 : 3);
        for (const c of await cards.all()) {
          const b = (await c.boundingBox())!;
          expect(b.height).toBeGreaterThanOrEqual(44);
          expect(b.width).toBeGreaterThanOrEqual(44);
        }
        const sc = await page.evaluate(() => {
          const e = document.querySelector('.overlay.center') as HTMLElement;
          return { dy: e.scrollHeight - e.clientHeight, doc: document.documentElement.scrollHeight - document.documentElement.clientHeight };
        });
        expect(sc.dy).toBeLessThanOrEqual(0);
        expect(sc.doc).toBeLessThanOrEqual(0);
        if (on) {
          await expect(cards.nth(3)).toContainText('Sát Thủ');
          // AC-096-1-3: phụ đề, icon 🌙🗡 đứng trước chữ trong DOM, màu #8676EA (K-599, tương phản ≥ 4,5), hình đầu là atlas thật (không phải hình Xạ thủ)
          await expect(cards.nth(3).locator('.class-sub')).toHaveText('Ninja Bóng Đêm');
          await expect(cards.nth(3).locator('.class-ico')).toHaveText('🌙🗡');
          const order = await cards.nth(3).evaluate((e) => [...e.children].map((c) => c.className));
          expect(order.indexOf('class-ico')).toBeGreaterThanOrEqual(0);
          expect(order.indexOf('class-ico')).toBeLessThan(order.indexOf('class-name'));
          expect(order.indexOf('class-ico')).toBeLessThan(order.indexOf('class-sub'));
          expect(await cards.nth(3).evaluate((e) => getComputedStyle(e).getPropertyValue('--class-color').trim().toLowerCase())).toBe('#8676ea');
          // K-600: chữ tên 3 nghề cũ sáng hơn (≥ 4,5:1), màu nhận diện (--class-color) giữ nguyên
          const names = await cards.evaluateAll((es) => es.map((e) => [getComputedStyle(e).getPropertyValue('--class-color').trim().toLowerCase(), getComputedStyle(e.querySelector('.class-name')!).color]));
          expect(names.slice(0, 3)).toEqual([['#2f6bff', 'rgb(84, 133, 255)'], ['#2e8b57', 'rgb(52, 158, 99)'], ['#6a3de8', 'rgb(151, 119, 239)']]);
          expect(names[3]![1]).toBe('rgb(134, 118, 234)');
          await expect(cards.nth(3)).not.toBeDisabled();
          await expect(cards.nth(3)).not.toContainText('Sắp có');
          await expect(cards.nth(3).getByTestId('head-assassin').locator('.asprite:not(.ph)')).toBeVisible();
          expect(await cards.nth(3).locator('.head-pic').evaluate((e) => getComputedStyle(e).backgroundImage)).not.toContain('ranger');
          await cards.nth(3).click();
          await expect(cards.nth(3)).toHaveClass(/selected/);
          await expect(page.getByTestId('lobby-hero-assassin').locator('span:not(.ph)').first()).toBeVisible(); // hình lớn Sát Thủ từ atlas thật
          await expect(page.getByTestId('start')).toBeEnabled();
          await page.screenshot({ path: `${process.env['SHOTS'] ?? '/tmp'}/pick-${s.w}${s.sa ? '-sa21' : ''}.png` });
        } else {
          await expect(page.locator('.lobby-reg, .overlay.center')).not.toContainText('Sát Thủ');
        }
      });
    }
  });
}
