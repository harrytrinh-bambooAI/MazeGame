// K-260101-84 M1: bảng chọn trò trên trang xem thử (AC-102A-1-2, 1-6, 2-1, 2-5, 4-7, 6-1, 6-2, 6-3). Ảnh: SHOTS=<thư mục>.
import { expect, test, type Page } from '@playwright/test';

const SHOTS = process.env['SHOTS'];
const SIZES = [
  [667, 375, '0,0,21,0'],
  [667, 375, '0,47,21,47'],
  [740, 360, '0,0,0,0'],
  [932, 430, '0,59,21,59'],
  [1180, 820, '0,0,0,0'],
] as const;

const open = async (page: Page, query: string) => {
  await page.goto(`/tests/e2e/fixtures/mode_ui.html?${query}`);
  await expect(page.getByTestId('preview')).toBeVisible({ timeout: 120_000 });
};

/** Nút dưới 44 px, ra ngoài vùng an toàn, chồng nhau, và trang có cuộn không. */
const layout = (page: Page, sa: string) =>
  page.evaluate((sa) => {
    const [t, r, b, l] = sa.split(',').map(Number) as [number, number, number, number];
    const box = [...document.querySelectorAll<HTMLElement>('#ui button')].filter((e) => e.getClientRects().length).map((e) => ({ id: e.dataset['testid'] ?? e.textContent!, r: e.getBoundingClientRect() }));
    const small = box.filter((x) => x.r.width < 43.9 || x.r.height < 43.9).map((x) => `${x.id} ${x.r.width.toFixed(0)}×${x.r.height.toFixed(0)}`);
    const out = box.filter((x) => x.r.left < l - 1 || x.r.top < t - 1 || x.r.right > innerWidth - r + 1 || x.r.bottom > innerHeight - b + 1).map((x) => x.id);
    const over: string[] = [];
    box.forEach((a, i) =>
      box.slice(i + 1).forEach((c) => {
        const w = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left);
        const h = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
        if (w > 1 && h > 1) over.push(`${a.id} × ${c.id}`);
      }),
    );
    const d = document.scrollingElement!;
    const lobby = document.querySelector<HTMLElement>('.lobby')!;
    return { small, out, over, scroll: d.scrollHeight > d.clientHeight || d.scrollWidth > d.clientWidth || lobby.scrollHeight > lobby.clientHeight + 1 || lobby.scrollWidth > lobby.clientWidth + 1 };
  }, sa);

for (const [w, h, sa] of SIZES) {
  test(`AC-6-1 · ${w}×${h} sa=${sa}: 1–7 thẻ, nút ≥ 44, trong vùng an toàn, không chồng, không cuộn`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    for (const n of [1, 3, 5, 7]) {
      await open(page, `n=${n}&sa=${sa}`);
      expect(await layout(page, sa), `${n} thẻ`).toEqual({ small: [], out: [], over: [], scroll: false });
      await expect(page.getByRole('radio')).toHaveCount(Math.min(n, 5));
      if (SHOTS && n > 1) await page.screenshot({ path: `${SHOTS}/picker_${n}_${w}x${h}${sa === '0,47,21,47' ? '_tai' : ''}.png` });
    }
  });
}

test('AC-1-2 · chạm thẻ: đúng một thẻ chọn, có ✓', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, 'n=5');
  for (const id of ['story', 'coop', 'gate']) {
    await page.getByTestId(`mode-card-${id}`).click();
    await expect(page.locator('[role=radio][aria-checked=true]')).toHaveAttribute('data-testid', `mode-card-${id}`);
    await expect(page.locator('.mp-badge')).toHaveCount(1);
  }
});

test('AC-2-5 · chặn hình: thẻ hiện icon to, vẫn chọn được', async ({ page }) => {
  await page.route('**/ui/modes/**', (r) => r.abort());
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, 'n=5');
  await expect.poll(() => page.locator('.mp-pic img').evaluateAll((a) => a.filter((e) => getComputedStyle(e).display !== 'none').length)).toBe(0);
  await expect(page.getByTestId('mode-card-story').locator('.mp-ph')).toHaveText('📜');
  await expect(page.getByTestId('mode-card-story').locator('.mp-ph')).toBeVisible();
  await page.getByTestId('mode-card-story').click();
  await expect(page.getByTestId('preview')).toHaveAttribute('data-value', 'story');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/picker_khonghinh_667x375.png` });
});

test('AC-6-2 / 6-3 · thẻ thứ sáu ở trang 2, lựa chọn giữ qua lật trang, không hiệu ứng', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, 'n=7');
  await page.getByTestId('mode-page-next').click();
  await expect(page.getByRole('radio')).toHaveCount(2);
  await expect(page.locator('[role=radio][aria-checked=true]')).toHaveCount(0);
  await page.getByTestId('mode-page-prev').click();
  await expect(page.getByTestId('mode-card-free')).toHaveAttribute('aria-checked', 'true');
  expect(await page.locator('.mp, .mp *').evaluateAll((a) => a.filter((e) => { const s = getComputedStyle(e); return s.animationName !== 'none' || parseFloat(s.transitionDuration) > 0; }).map((e) => e.className))).toEqual([]);
  await open(page, 'n=7&v=thu2');
  await expect(page.getByTestId('mode-card-thu2')).toHaveAttribute('aria-checked', 'true');
});

test('AC-1-6 · bàn phím: đi hết thẻ, ◀ ▶, 🔓 / 🔒, ✔, ✖; Enter chọn; lật tới trang cuối không mất focus; Esc đóng', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 430 });
  await open(page, 'n=7');
  const at = () => page.evaluate(() => (document.activeElement as HTMLElement).dataset['testid'] ?? '');
  const seen = new Set<string>();
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('ArrowRight');
    seen.add(await at());
  }
  for (const id of ['story', 'free', 'coop', 'gate', 'lamp'].map((m) => `mode-card-${m}`).concat(['mode-page-prev', 'mode-page-next', 'create-open', 'create-lock', 'create-ok', 'create-close'])) expect(seen, id).toContain(id);
  await page.getByTestId('mode-card-coop').focus();
  expect(await page.getByTestId('mode-card-coop').evaluate((e) => getComputedStyle(e).outlineStyle)).toBe('solid');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('preview')).toHaveAttribute('data-value', 'coop');
  await page.getByTestId('mode-page-next').focus();
  await page.keyboard.press('Enter');
  expect(await at()).toBe('mode-page-next');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('preview')).toHaveAttribute('data-closed', '1');
});

test('AC-1-6 · tay cầm giả: cần phải sang thẻ kế, ✕ chọn, ○ đóng', async ({ page }) => {
  await page.addInitScript(() => {
    const pressed = new Set<number>();
    (window as unknown as { __pad: (i: number, on: boolean) => void }).__pad = (i, on) => void (on ? pressed.add(i) : pressed.delete(i));
    navigator.getGamepads = () => [{ id: 'Wireless Controller', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.has(i), value: pressed.has(i) ? 1 : 0 })) } as unknown as Gamepad];
  });
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, 'n=5');
  const tap = async (i: number) => {
    await page.evaluate((i) => (window as unknown as { __pad: (i: number, on: boolean) => void }).__pad(i, true), i);
    await page.waitForTimeout(80);
    await page.evaluate((i) => (window as unknown as { __pad: (i: number, on: boolean) => void }).__pad(i, false), i);
    await page.waitForTimeout(80);
  };
  await page.getByTestId('mode-card-story').focus();
  await tap(15); // D-pad phải
  await tap(0); // ✕
  await expect(page.getByTestId('preview')).toHaveAttribute('data-value', 'free');
  await tap(15);
  await tap(0);
  await expect(page.getByTestId('preview')).toHaveAttribute('data-value', 'coop');
  await tap(1); // ○
  await expect(page.getByTestId('preview')).toHaveAttribute('data-closed', '1');
});
