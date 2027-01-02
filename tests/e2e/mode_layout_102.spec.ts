// K-260101-181: bố cục màn chọn trò (A), chọn vùng (B) và phóng to (C) đứng yên khi đổi mục; câu dài chỉ nằm sau nút 🔊. Ảnh: SHOTS=<thư mục>.
import { expect, test, type Page } from '@playwright/test';

const SHOTS = process.env['SHOTS'];
const SIZES = [
  [667, 375, '0,0,21,0'],
  [932, 430, '0,59,21,59'],
  [1024, 768, '0,0,0,0'],
] as const;
const MODES = ['story', 'free', 'coop', 'gate', 'lamp'];
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle', 'village'];

const open = async (page: Page, query: string, icon = '🔊') => {
  await page.goto(`/tests/e2e/fixtures/mode_ui.html?${query}`);
  await expect(page.getByTestId('preview')).toBeVisible({ timeout: 120_000 });
  await expect(page.getByTestId('mode-say')).toHaveText(icon, { timeout: 60_000 }); // sổ giọng nạp xong mới đổi từ 🔇 sang 🔊
  await page.evaluate(() => document.fonts.ready);
};

/** Toạ độ mọi phần cố định của màn, theo thứ tự trong trang. */
const boxes = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.mp-card, .mp-steps, .mp-step, .mp-say, .mp-zoom h3, .mp-big, .lb-top button, [data-testid=create-ok], [data-testid=region-ok], [data-testid=region-back], [data-testid=mode-zoom-ok]')]
      .filter((e) => e.getClientRects().length > 0 && !e.closest('.mp-region')) // hình vùng chỉ có ở 🌀, đứng ở khối dưới
      .map((e, i, all) => {
        const r = e.getBoundingClientRect();
        const key = (x: Element) => (x as HTMLElement).dataset['testid']?.replace(/^(mode-card|region)-(?!ok|back).*/, '$1') ?? x.className.split(' ')[0]!;
        return { key: `${key(e)}#${all.slice(0, i).filter((x) => key(x) === key(e)).length}`, r: [r.x, r.y, r.width, r.height] };
      }),
  );
type Box = { key: string; r: number[] };
/** Lệch lớn nhất (px) giữa các phần cùng tên; phần mất / thêm báo riêng. */
const drift = (a: Box[], b: Box[]) => Math.max(0, ...a.flatMap((x) => { const y = b.find((o) => o.key === x.key); return y ? x.r.map((v, k) => Math.abs(v - y.r[k]!)) : []; }));
const missing = (a: Box[], b: Box[]) => [...a.filter((x) => !b.some((y) => y.key === x.key)), ...b.filter((x) => !a.some((y) => y.key === x.key))].map((x) => x.key);

/** Chữ bị tràn / cắt / xuống hai dòng. */
const badText = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.mp-lb, .mp-n, .mp-zoom h3, .lb-btn')]
      .filter((e) => e.getClientRects().length > 0)
      .filter((e) => {
        if (e.tagName === 'H3') return e.clientHeight > 40 || e.scrollWidth > e.clientWidth + 1;
        const range = document.createRange();
        range.selectNodeContents(e);
        const tops = [...range.getClientRects()].filter((r) => r.width > 1).map((r) => r.top + r.height / 2);
        return e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 || Math.max(...tops) - Math.min(...tops) > 10;
      })
      .map((e) => e.textContent),
  );
/** Không còn câu dài nào in trên màn (câu = có dấu chấm và hơn 4 từ). */
const sentences = (page: Page) => page.evaluate(() => document.querySelector<HTMLElement>('.lobby')!.innerText.split('\n').filter((t) => t.includes('.') && t.split(' ').length > 4));
const noScroll = (page: Page) => page.evaluate(() => { const l = document.querySelector<HTMLElement>('.lobby')!; return l.scrollHeight <= l.clientHeight + 1 && l.scrollWidth <= l.clientWidth + 1; });

type Screen = { name: string; states: string[] };
const SCREENS: Screen[] = [
  { name: 'chon-tro', states: MODES.map((m) => `v=${m}`) },
  { name: 'chon-vung', states: REGIONS.map((r) => `view=regions&region=${r}`) },
  { name: 'phong-to', states: [...MODES.filter((m) => m !== 'free').map((m) => `view=zoom&v=${m}`), ...REGIONS.map((r) => `view=zoom&v=free&region=${r}`)] },
];

for (const [w, h, sa] of SIZES) {
  for (const { name, states } of SCREENS) {
    test(`${name} ${w}×${h}: đổi mục, hình đang tải / lỗi đều lệch 0 px; chữ gọn`, async ({ page }) => {
      test.setTimeout(900_000);
      await page.setViewportSize({ width: w, height: h });
      let base: Box[] | null = null;
      let worst = 0;
      const check = async (label: string) => {
        const now = await boxes(page);
        base ??= now;
        const d = drift(base, now);
        if (d > worst) worst = d;
        expect.soft(missing(base, now), `thiếu / thừa phần ở ${label}`).toEqual([]);
        expect.soft(d, `lệch ở ${label}`).toBeLessThan(0.5);
      };
      for (const q of states) {
        await open(page, `${q}&sa=${sa}`);
        await check(q);
        expect.soft(await badText(page), `chữ ở ${q}`).toEqual([]);
        if (name !== 'phong-to') expect.soft(await sentences(page), `câu dài in ở ${q}`).toEqual([]); // PD-1010: màn phóng to là chỗ in chữ
        expect.soft(await noScroll(page), `cuộn ở ${q}`).toBe(true);
        if (SHOTS) {
          await page.waitForFunction(() => [...document.images].every((i) => i.complete));
          await page.screenshot({ path: `${SHOTS}/${name}_${w}x${h}_${q.replace(/view=\w+&?/, '').replace(/[=&]/g, '-')}.png` });
        }
      }
      // Hình đang tải (treo) rồi tải lỗi.
      await page.route('**/ui/{modes,regions}/**', () => {});
      await page.goto(`/tests/e2e/fixtures/mode_ui.html?${states[0]}&sa=${sa}`, { waitUntil: 'domcontentloaded' });
      await expect(page.getByTestId('mode-say')).toBeVisible({ timeout: 120_000 });
      await page.evaluate(() => document.fonts.ready); // đổi phông lúc mở trang lần đầu không tính (game thật nạp phông từ đầu)
      await check('đang tải');
      await page.unrouteAll({ behavior: 'ignoreErrors' });
      await page.route('**/ui/{modes,regions}/**', (r) => r.abort());
      await open(page, `${states.at(-1)}&sa=${sa}`);
      await check('tải lỗi');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await check('ô đang đứng bằng phím');
      console.log(`LECH ${name} ${w}x${h}: ${worst.toFixed(1)} px`);
    });
  }
}

test('🔊: aria-label đủ câu; chọn mục khác thì câu cũ dừng; tắt đọc vẫn còn nút, chạm thì đọc; máy thiếu giọng thì 🔇, chạm mở màn phóng to', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  const said = () => page.evaluate(() => (window as unknown as { __said: string[] }).__said);
  const say = page.getByTestId('mode-say');
  await open(page, 'view=regions&region=forest&mute=1');
  await expect(say).toHaveAttribute('aria-label', /Rừng Đom Đóm.*Tìm chìa khoá hình lá mở cửa, nhớ tránh bẫy gai\./);
  await page.getByTestId('region-crystal_mine').click();
  expect(await said()).toEqual([]);
  await say.click();
  expect((await said())[0]).toBe('Mỏ Pha Lê');
  await open(page, 'view=zoom&v=free&region=mist_swamp');
  await expect(say).toHaveAttribute('aria-label', /Chọn một vùng rồi cùng khám phá mê cung\. Đầm Lầy Sương Bật đèn xua sương/);
  await open(page, 'v=story&mute=1');
  await expect(say).toHaveAttribute('aria-label', /Cùng đi tiếp chuyện của Làng Đom Đóm\./);
  await say.click();
  expect(await said()).toEqual(['Cùng đi tiếp chuyện của Làng Đom Đóm.']);
  await page.route('**/audio/voice/**', (r) => r.abort());
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [], speak() {}, cancel() {} } }));
  await open(page, 'v=story', '🔇');
  await expect(say).toHaveAttribute('aria-label', /^Xem chữ: Cùng đi tiếp chuyện/);
  await say.click();
  await expect(page.getByTestId('mode-zoom-text')).toContainText('Cùng đi tiếp chuyện của Làng Đom Đóm.');
});
