// K-260101-190 / PD-1010: máy không đọc được thì 🔇 mở màn phóng to có chữ; chữ đọc được, không đẩy nút; ba hình cân giữa; phông chưa tải không xê dịch.
// Ảnh: SHOTS=<thư mục>.
import { expect, test, type Page } from '@playwright/test';

const SHOTS = process.env['SHOTS'];
const SIZES = [
  [667, 375, '0,0,21,0'],
  [932, 430, '0,59,21,59'],
  [1024, 768, '0,0,0,0'],
] as const;
const MODES = ['story', 'free', 'coop', 'gate', 'lamp'];
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle', 'village'];
const GATE = 'Cùng giữ cổng! Quái đi theo đường, đừng cho chúng phá cổng.';
const MIST = 'Bật đèn xua sương, nhặt mảnh cầu sáng để nối cầu gãy.';

const open = async (page: Page, query: string) => {
  await page.goto(`/tests/e2e/fixtures/mode_ui.html?${query}`);
  await expect(page.getByTestId('preview')).toBeVisible({ timeout: 120_000 });
};
const ready = async (page: Page, icon: string) => {
  await expect(page.getByTestId('mode-say')).toHaveText(icon, { timeout: 60_000 });
  await page.evaluate(() => document.fonts.ready);
};
const shot = async (page: Page, name: string) => {
  if (!SHOTS) return;
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
const rects = (page: Page, sel: string) =>
  page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length > 0).map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }), sel);
const drift = (a: number[][], b: number[][]) => (a.length !== b.length ? 999 : Math.max(0, ...a.flatMap((r, i) => r.map((v, k) => Math.abs(v - b[i]![k]!)))));

const noVoice = async (page: Page) => {
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
  await page.route('**/audio/voice/**', (r) => r.abort());
};
const CAUSES: [string, string, (page: Page) => Promise<void>, (page: Page) => Promise<void>][] = [
  ['may-khong-doc', '', noVoice, async () => {}],
  ['mat-mang', '', async () => {}, (page) => page.context().setOffline(true)],
  ['tat-tieng', '&off=1', async () => {}, async () => {}],
];

for (const [name, query, before, after] of CAUSES) {
  test(`AC-2-4 · ${name}: 🔇 cùng chỗ, chạm mở màn phóng to có chữ; màn chọn không in câu`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 667, height: 375 });
    await before(page);
    for (const [q, back, line] of [[`v=gate`, 'mode-how', GATE], [`view=regions&region=mist_swamp`, 'region-zoom', MIST]] as const) {
      await open(page, `${q}&sa=0,0,21,0${query}`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState('networkidle');
      await after(page);
      const say = page.getByTestId('mode-say');
      await expect(say).toHaveText('🔇', { timeout: 60_000 });
      await expect(say).toBeEnabled();
      const text = await page.locator('.lobby').innerText();
      expect(text).not.toContain(line);
      if (name === 'may-khong-doc') await shot(page, `loa-tat_667x375_${back}`);
      await say.click();
      await expect(page.getByTestId('mode-zoom-text')).toContainText(line);
      await expect(page.getByTestId('speech-note')).toHaveCount(0);
      await page.getByTestId('mode-zoom-ok').click();
      await expect(page.getByTestId(back)).toBeFocused();
      await page.context().setOffline(false);
    }
    expect(errors).toEqual([]);
  });
}

test('AC-2-6 · đọc được mà máy gạt im lặng: chạm hình to ở màn chọn vùng cũng mở màn phóng to', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, 'view=regions&region=village&sa=0,0,21,0');
  await ready(page, '🔊');
  await page.getByTestId('region-zoom').click();
  await expect(page.getByTestId('mode-zoom-text')).toContainText('Căn cứ an toàn quanh Đèn Trụ');
  await expect(page.getByTestId('mode-zoom-ok')).toBeFocused(); // effect gắn phím chạy sau khi vẽ
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('region-zoom')).toBeFocused();
});

for (const [w, h, sa] of SIZES) {
  test(`màn phóng to ${w}×${h}: chữ ≥ 15 px, không tràn, không đẩy nút; ba hình giữa màn và đứng yên khi đổi trò / vùng`, async ({ page }) => {
    test.setTimeout(600_000);
    await page.setViewportSize({ width: w, height: h });
    const states = [...MODES.filter((m) => m !== 'free').map((m) => `v=${m}`), ...REGIONS.map((r) => `v=free&region=${r}`)];
    let base: number[][] | null = null;
    const [, right, , left] = sa.split(',').map(Number) as [number, number, number, number];
    for (const q of states) {
      await open(page, `view=zoom&${q}&sa=${sa}`);
      await ready(page, '🔊');
      const now = await rects(page, '.mp-zoom h3, .mp-zoom-row .mp-step, .mp-zoom .mp-say, [data-testid=mode-zoom-ok], .mp-zoom-cap');
      base ??= now;
      expect.soft(drift(base, now), `lệch ở ${q}`).toBeLessThan(0.5);
      const steps = await rects(page, '.mp-zoom-row .mp-step');
      expect.soft(steps.length).toBe(3);
      expect.soft(Math.abs((steps[0]![0]! + steps[2]![0]! + steps[2]![2]!) / 2 - (left + (w - right)) / 2), `ba hình giữa màn ở ${q}`).toBeLessThan(1);
      const fit = await page.getByTestId('mode-zoom-text').evaluate((e) => ({ font: parseFloat(getComputedStyle(e).fontSize), over: e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1, page: (() => { const l = document.querySelector('.lobby')!; return l.scrollHeight > l.clientHeight + 1 || l.scrollWidth > l.clientWidth + 1; })() }));
      expect.soft(fit.font, q).toBeGreaterThanOrEqual(15);
      expect.soft([fit.over, fit.page], `tràn ở ${q}`).toEqual([false, false]);
      if (/region=(sun_moon_castle|village)|v=gate/.test(q)) await shot(page, `phong-to_${w}x${h}_${q.replace(/^v=/, '').replace(/[=&]/g, '-')}`);
    }
  });

  test(`phông chữ chưa tải xong ${w}×${h}: phần cố định lệch 0 px so với lúc đã tải`, async ({ page }) => {
    test.setTimeout(600_000);
    await page.setViewportSize({ width: w, height: h });
    const sel = '.mp-card, .mp-steps, .mp-step, .mp-say, .mp-big, .mp-zoom h3, .lb-top button, .mp-foot button, .mp-zoom button, [data-testid=mode-zoom-text]';
    for (const q of ['v=free', 'view=regions&region=forest', 'view=zoom&v=free&region=forest']) {
      await page.unrouteAll({ behavior: 'ignoreErrors' });
      let held = 0;
      await page.route(/\.(woff2?|ttf)(\?|$)/, () => void held++); // giữ mãi: trang vẽ bằng phông dự phòng
      await page.goto(`/tests/e2e/fixtures/mode_ui.html?${q}&sa=${sa}`, { waitUntil: 'domcontentloaded' });
      await expect(page.getByTestId('mode-say')).toHaveText('🔊', { timeout: 60_000 });
      const before = await rects(page, sel);
      expect(held, 'có giữ được tệp phông').toBeGreaterThan(0);
      await page.unrouteAll({ behavior: 'ignoreErrors' });
      await open(page, `${q}&sa=${sa}`);
      await ready(page, '🔊');
      const after = await rects(page, sel);
      const d = drift(before, after);
      console.log(`PHONG ${w}x${h} ${q}: ${d.toFixed(1)} px ${d > 0.4 ? JSON.stringify(before.map((r, i) => r.map((v, k) => +(after[i]?.[k]! - v).toFixed(1))).filter((r) => r.some((v) => v))) : ''}`);
      expect.soft(d, `lệch ở ${q}`).toBeLessThan(0.5);
    }
  });
}
