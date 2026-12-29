import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251229-315 · US-091-12 (tab Trấn Phái ⭐ trong Balo → Sách, SPEC-091 v1.00). Kho giả `__mca.talent` (TẠM, thay bằng dữ liệu B-314).
// Ở 667×375 và 932×430: không cuộn dọc, nút ≥ 44 px, không ra ngoài khung, `--sa-*`, giảm chuyển động.
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/m315shots';
const OUT_C = '/Users/harry/.claude/jobs/51cfd598/tmp/c351shots'; // K-251229-351 (US-092-4, 092-5)

const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

const LANE: Record<string, string> = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong' };
const QLV = [0, 10, 20, 30, 40];

/** Dựng nhân vật `cls` cấp `level`, bật cờ `content.talents.live`, đặt cờ (⭐, Thử Luyện xong, tầng đã mua), mở Căn cứ (ngoài ván = ở Làng) hoặc Balo trong ván. */
async function open(page: Page, cls: string, level: number, patch: { stars?: number; quests?: number[]; bought?: number[] } = {}, where: 'base' | 'maze' = 'base', query = '') {
  // TẠM (K-351): icon Lối thứ 2 (`<lane>_loi.svg`, `_t0..t4`) chưa có trong public/icons/talent (việc Designer, ART-SYNC); thiếu thì HudScene.load.svg ném lỗi → thông báo 'game trục trặc' chặn nút. Trả hình rỗng cho tệp 404.
  await page.route('**/icons/talent/*.svg', async (route) => {
    const r = await route.fetch();
    if (r.status() === 404 || !(r.headers()['content-type'] ?? '').includes('svg')) await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><circle cx="24" cy="24" r="16" fill="#888"/></svg>' });
    else await route.fulfill({ response: r });
  });
  await newGameByKeyboard(page, 'Bo', query ? { query } : undefined);
  const lane = LANE[cls]!;
  const flags = [
    ...(patch.quests ?? []).map((i) => `story:TL-${cls}-${QLV[i]}`),
    ...(patch.bought ?? []).map((i) => `tal:${cls}:${lane}.t${i}`),
    ...(patch.stars ? [`mastery:${cls}:${lane}:${patch.stars}`] : []),
  ];
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = true; return c.id;`);
  if (where === 'base') await app(page, `await app.openBase('${id}', 'bag');`);
  else {
    await app(page, `await app.play('${id}', 'gen:forest:b315-e2e');`);
    await page.waitForFunction(() => !!window.__mca?.maze());
  }
  await app(page, `await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  if (where === 'maze') await app(page, `app.openBag();`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-tree')).toBeVisible();
  return id;
}

const MEASURE = `(() => {
  const bad = [];
  const els = [...document.querySelectorAll('[data-testid^="talent-"], [data-testid^="book-sub-"]')].filter((e) => e.tagName === 'BUTTON');
  for (const el of els) {
    const r = el.getBoundingClientRect();
    const n = el.getAttribute('data-testid');
    if (r.width < 43.5 || r.height < 43.5) bad.push(n + ' nhỏ ' + Math.round(r.width) + 'x' + Math.round(r.height));
    if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push(n + ' ra ngoài màn');
    let L = 0, T = 0, R = innerWidth, B = innerHeight;
    for (let p = el.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p);
      if (o.overflowX !== 'visible' || o.overflowY !== 'visible') { const q = p.getBoundingClientRect(); L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom); }
    }
    if (r.left < L - 0.5 || r.top < T - 0.5 || r.right > R + 0.5 || r.bottom > B + 0.5) bad.push(n + ' ngoài khung cắt');
  }
  for (const el of document.querySelectorAll('.tp-loi-tx small, .tp-detail .tx b, .tp-detail .tx small, .tp-loi-tx b')) if (el.scrollWidth > el.clientWidth + 0.5) bad.push('chữ bị cắt: ' + el.textContent);
  const right = document.querySelector('.bag-right');
  if (right && right.scrollHeight > right.clientHeight + 1) bad.push('.bag-right tràn ' + right.scrollHeight + '>' + right.clientHeight);
  if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('trang cuộn');
  return { n: els.length, bad };
})()`;
const fit = async (page: Page, label: string) => {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  const r = (await page.evaluate(MEASURE)) as { n: number; bad: string[] };
  expect(r.n, `${label}: có nút để đo`).toBeGreaterThan(5);
  if (r.bad.length) await page.screenshot({ path: `${OUT_C}/fail-${label.replace(/\W+/g, '_')}.png` });
  expect(r.bad, label).toEqual([]);
};

for (const { w, h } of SIZES) {
  test.describe(`Tab Trấn Phái ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    for (const [cls, tag] of [['guardian', 'khien'], ['mage', 'set'], ['ranger', 'dau']] as const) {
      test(`TC-091-12-1/12-8 · ${tag}: Lối + 5 tầng + ô điểm, mô tả 6–10 chữ, ⭐ 0–5, ≤ 3 lựa chọn`, async ({ page }) => {
        await open(page, cls, 1, { stars: cls === 'ranger' ? 5 : 0 });
        await expect(page.getByTestId('talent-loi')).toHaveCount(1);
        await expect(page.locator('[data-testid^="talent-node-t"]')).toHaveCount(5);
        await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', 'Điểm Trấn Phái: đã dùng 0 trên 8, còn 8 điểm mở được');
        const words = (await page.locator('.tp-loi-tx small').innerText()).trim().split(/\s+/).length;
        expect(words).toBeGreaterThanOrEqual(6);
        expect(words).toBeLessThanOrEqual(10);
        await expect(page.locator('.tp-loi .tp-stars')).toHaveAttribute('aria-label', `Thuần thục ${cls === 'ranger' ? 5 : 0} trên 5 sao`);
        const actions = await page.locator('[data-testid="talent-buy"], [data-testid="talent-reset"]').count();
        expect(actions).toBeLessThanOrEqual(2); // nút mua + Tẩy (Đổi Lối ở hàng chi tiết là nút thứ 3, đo riêng ở TC-092-5)
        await fit(page, `${tag} ${w}x${h}`);
        await page.screenshot({ path: `${OUT}/m315-01-${tag}-${w}x${h}.png` });
      });
    }

    test('TC-091-12-2 · đủ nút + nút Tẩy ở Làng: không cuộn dọc, nút ≥ 44, trong khung', async ({ page }) => {
      await open(page, 'guardian', 22, { stars: 2, quests: [1, 2], bought: [1] });
      await fit(page, `mua được ${w}x${h}`);
      await page.screenshot({ path: `${OUT}/m315-02-tab-mua-duoc-${w}x${h}.png` });
      await page.getByTestId('talent-node-t4').click();
      await fit(page, `T4 ${w}x${h}`);
    });

    test('TC-091-12-3 · --sa-* và giảm chuyển động', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, 'guardian', 22, { stars: 2, quests: [1, 2], bought: [1] });
      await page.evaluate(() => {
        const s = document.documentElement.style;
        s.setProperty('--sa-l', '59px');
        s.setProperty('--sa-r', '59px');
        s.setProperty('--sa-b', '21px');
      });
      await page.waitForTimeout(200);
      const box = await page.evaluate(() => {
        const r = (document.querySelector('.tp-tree') as HTMLElement).getBoundingClientRect();
        const t = (document.querySelector('[data-testid="talent-node-t1"]') as HTMLElement);
        return { l: r.left, r: innerWidth - r.right, inPanel: (document.querySelector('[data-testid="talent-detail"]') as HTMLElement).getBoundingClientRect().bottom <= (document.querySelector('.bag-right') as HTMLElement).getBoundingClientRect().bottom + 0.5, trans: getComputedStyle(t).transitionDuration };
      });
      expect(box.l).toBeGreaterThanOrEqual(59 - 0.5);
      expect(box.r).toBeGreaterThanOrEqual(59 - 0.5);
      expect(box.inPanel).toBe(true); // không chui ra ngoài khung Balo (khung Balo có sẵn tự chừa lề dưới)
      expect(box.trans).toBe('0s');
    });

    test('TC-091-12-4 · 🔒 cấp / 📜 nhiệm vụ: chạm hiện lý do ngắn, không có nút mua', async ({ page }) => {
      await open(page, 'guardian', 9);
      await expect(page.getByTestId('talent-node-t1')).toHaveAttribute('aria-label', /cần cấp 10/);
      await page.getByTestId('talent-node-t1').click();
      await expect(page.getByTestId('talent-detail')).toContainText('🔒 Cấp 10');
      await expect(page.getByTestId('talent-buy')).toHaveCount(0);
      await app(page, `await app.runCheat('level 10');`);
      await expect(page.getByTestId('talent-node-t1')).toHaveAttribute('aria-label', /cần Thử Gan/);
      await page.getByTestId('talent-node-t1').click();
      await expect(page.getByTestId('talent-detail')).toContainText('📜 Thử Gan');
      await expect(page.getByTestId('talent-buy')).toHaveCount(0);
    });

    test('TC-091-12-5 · mua T1: điểm trừ đúng giá, ô đổi sang đã mua', async ({ page }) => {
      await open(page, 'guardian', 10, { quests: [1] });
      await page.getByTestId('talent-node-t1').click();
      await page.getByTestId('talent-buy').click();
      await expect(page.getByTestId('talent-node-t1')).toHaveAttribute('aria-label', /đã mở/);
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 1 trên 8, còn 7/);
    });

    test('TC-091-12-6 · từ chối: thiếu tầng trước, và hết điểm; trạng thái không đổi', async ({ page }) => {
      await open(page, 'ranger', 40, { stars: 1, quests: [1, 2, 3, 4] });
      await page.getByTestId('talent-node-t2').click();
      await page.getByTestId('talent-buy').click();
      await expect(page.getByTestId('talent-reject')).toContainText('Mở tầng trước đã');
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 0 trên 8/);
      await page.screenshot({ path: `${OUT}/m315-08-tu-choi-${w}x${h}.png` });
      // Dữ liệu thử: 7 điểm đã tiêu rồi mua T1 (giá 1) → còn 1, mua T4 (giá 3) khi đã có T1..T3 sẽ hết điểm.
      await app(page, `app.content.talents.budget = 5; for (const i of [1, 2, 3]) await app.runCheat('flag tal:ranger:dau_chong.t' + i);`);
      await page.getByTestId('talent-node-t4').click();
      await page.getByTestId('talent-buy').click();
      await expect(page.getByTestId('talent-reject')).toContainText('Hết điểm');
      await expect(page.getByTestId('talent-node-t4')).toHaveAttribute('aria-label', /mở được/);
    });

    test('TC-091-12-7 · Tẩy: ở Làng 1 bước xác nhận, ngoài Làng không có nút; Đổi Lối nằm cạnh', async ({ page }) => {
      await open(page, 'guardian', 22, { stars: 2, quests: [1, 2], bought: [1, 2] });
      await expect(page.getByTestId('talent-reset')).toBeVisible();
      await page.getByTestId('talent-reset').click();
      await expect(page.getByTestId('talent-reset-confirm')).toBeVisible();
      await page.screenshot({ path: `${OUT}/m315-07-tay-diem-xac-nhan-${w}x${h}.png` });
      const dlg = await page.evaluate(() => {
        const out: string[] = [];
        for (const b of document.querySelectorAll('[data-testid^="talent-reset-"]')) {
          if (b.tagName !== 'BUTTON') continue;
          const r = b.getBoundingClientRect();
          if (r.width < 43.5 || r.height < 43.5 || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(b.getAttribute('data-testid') + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
        }
        return out;
      });
      expect(dlg, `hộp tẩy ${w}x${h}`).toEqual([]);
      await page.getByTestId('talent-reset-cancel').click();
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 2 trên 8/);
      await page.getByTestId('talent-reset').click();
      await page.getByTestId('talent-reset-ok').click();
      await expect(page.getByTestId('talent-reset-confirm')).toHaveCount(0);
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 0 trên 8, còn 8/);
      await expect(page.getByTestId('talent-node-t0')).toHaveAttribute('aria-label', /đã mở/);
      await expect(page.locator('.tp-stars i.on')).toHaveCount(2); // ⭐ giữ nguyên
      await expect(page.getByTestId('talent-swap')).toBeVisible(); // 0.9.2: Đổi Lối nằm cạnh Tẩy (AC-092-5-2)
    });

    test('TC-091-12-7b · ngoài Làng (trong ván): không nút Tẩy; mua bị từ chối "Mở ở Làng"', async ({ page }) => {
      await open(page, 'guardian', 22, { stars: 2, quests: [1, 2] }, 'maze');
      await expect(page.getByTestId('talent-reset')).toHaveCount(0);
      await expect(page.getByText('Đổi Lối')).toHaveCount(0);
      await page.getByTestId('talent-node-t1').click();
      await page.getByTestId('talent-buy').click();
      await expect(page.getByTestId('talent-reject')).toContainText('Mở ở Làng');
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 0 trên 8/);
      await fit(page, `trong ván ${w}x${h}`);
    });

    test('TC-092-4 · 2 Lối: chip Lối, xem Lối kia, mua T1 Lối kia không cần đổi Lối, điểm 8 dùng chung', async ({ page }) => {
      await open(page, 'guardian', 22, { quests: [1, 2], bought: [1] });
      await expect(page.locator('[data-testid^="talent-lane-"]')).toHaveCount(2);
      await expect(page.getByTestId('talent-lane-khien_day_len')).toHaveAttribute('data-chosen', 'true');
      await expect(page.getByTestId('talent-lane-giao_xuyen_nay')).toHaveAttribute('data-chosen', 'false');
      await fit(page, `2 Lối ${w}x${h}`);
      await page.screenshot({ path: `${OUT_C}/c351-01-2loi-lane-chinh-${w}x${h}.png` });
      await page.getByTestId('talent-lane-giao_xuyen_nay').click();
      await expect(page.getByTestId('talent-lane-giao_xuyen_nay')).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByTestId('talent-node-t0')).toHaveAttribute('aria-label', /Đổi Lối/);
      await expect(page.getByTestId('talent-node-t1')).toHaveAttribute('aria-label', /mở được/);
      await page.getByTestId('talent-node-t1').click();
      await page.getByTestId('talent-buy').click();
      await expect(page.getByTestId('talent-node-t1')).toHaveAttribute('aria-label', /đã mở/);
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 2 trên 8, còn 6/);
      await page.getByTestId('talent-node-t2').click();
      await page.getByTestId('talent-buy').click(); // T2 cần Thử Luyện cấp 20 (đã xong, quests [1,2]) và T1 cùng Lối: mua được
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 3 trên 8/);
      await fit(page, `Lối kia ${w}x${h}`);
      await page.screenshot({ path: `${OUT_C}/c351-02-2loi-xem-loi-kia-${w}x${h}.png` });
      await page.getByTestId('talent-lane-khien_day_len').click(); // Lối cũ vẫn đúng, T1 giữ
      await expect(page.getByTestId('talent-node-t1')).toHaveAttribute('aria-label', /đã mở/);
    });

    test('TC-092-5 · Đổi Lối ở Làng: 1 bước xác nhận, không phạt; tầng + ⭐ giữ; ngoài Làng không có', async ({ page }) => {
      await open(page, 'guardian', 22, { stars: 2, quests: [1, 2], bought: [1, 2] });
      await expect(page.getByTestId('talent-reset')).toBeVisible();
      await expect(page.getByTestId('talent-swap')).toHaveAttribute('aria-disabled', 'true'); // đang xem Lối đang chọn
      await page.getByTestId('talent-swap').click({ force: true });
      await expect(page.getByTestId('talent-swap-confirm')).toHaveCount(0);
      await page.getByTestId('talent-lane-giao_xuyen_nay').click();
      await expect(page.getByTestId('talent-swap')).toHaveAttribute('aria-disabled', 'false');
      await fit(page, `nút Đổi Lối ${w}x${h}`);
      await page.getByTestId('talent-swap').click();
      await expect(page.getByTestId('talent-swap-confirm')).toBeVisible();
      await page.screenshot({ path: `${OUT_C}/c351-03-doi-loi-xac-nhan-${w}x${h}.png` });
      const dlg = await page.evaluate(() => {
        const out: string[] = [];
        for (const b of document.querySelectorAll('[data-testid^="talent-swap-"]')) {
          if (b.tagName !== 'BUTTON') continue;
          const r = b.getBoundingClientRect();
          if (r.width < 43.5 || r.height < 43.5 || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(b.getAttribute('data-testid') + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
        }
        return out;
      });
      expect(dlg, `hộp đổi Lối ${w}x${h}`).toEqual([]);
      await page.getByTestId('talent-swap-cancel').click();
      await expect(page.getByTestId('talent-lane-khien_day_len')).toHaveAttribute('data-chosen', 'true');
      await page.getByTestId('talent-swap').click();
      await page.getByTestId('talent-swap-ok').click();
      await expect(page.getByTestId('talent-swap-confirm')).toHaveCount(0);
      await expect(page.getByTestId('talent-lane-giao_xuyen_nay')).toHaveAttribute('data-chosen', 'true');
      await expect(page.getByTestId('talent-lane-khien_day_len')).toHaveAttribute('data-chosen', 'false');
      await expect(page.getByTestId('talent-node-t0')).toHaveAttribute('aria-label', /đã mở/);
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 2 trên 8/); // điểm Lối cũ không hoàn, không mất
      await page.getByTestId('talent-lane-khien_day_len').click();
      await expect(page.getByTestId('talent-node-t2')).toHaveAttribute('aria-label', /đã mở/); // tầng Lối cũ giữ
      await expect(page.locator('.tp-stars i.on')).toHaveCount(2); // ⭐ Lối cũ giữ
      await page.screenshot({ path: `${OUT_C}/c351-04-sau-doi-loi-${w}x${h}.png` });
      await fit(page, `sau đổi Lối ${w}x${h}`);
      // đổi lại không giới hạn, không phạt vàng / đồ
      await page.getByTestId('talent-swap').click();
      await page.getByTestId('talent-swap-ok').click();
      await expect(page.getByTestId('talent-lane-khien_day_len')).toHaveAttribute('data-chosen', 'true');
    });

    test('TC-092-5 · trong ván (ngoài Làng): không Tẩy, không Đổi Lối; chip Lối vẫn xem được', async ({ page }) => {
      await open(page, 'guardian', 22, { quests: [1, 2] }, 'maze');
      await expect(page.getByTestId('talent-swap')).toHaveCount(0);
      await expect(page.getByTestId('talent-reset')).toHaveCount(0);
      await page.getByTestId('talent-lane-giao_xuyen_nay').click();
      await expect(page.getByTestId('talent-swap')).toHaveCount(0);
      await fit(page, `trong ván 2 Lối ${w}x${h}`);
    });

    test('TC-091-12-10 · không giá tiền / may rủi / streak / xếp hạng / ô nhập chữ', async ({ page }) => {
      await open(page, 'guardian', 22, { stars: 2, quests: [1, 2] });
      const txt = (await page.locator('.tp-book').innerText()).toLowerCase();
      for (const bad of ['giá', 'mua điểm', 'nạp', 'may rủi', 'hộp quà', 'streak', 'điểm danh', 'xếp hạng', 'đồng hồ đếm']) expect(txt, bad).not.toContain(bad);
      await expect(page.locator('.tp-book input, .tp-book textarea')).toHaveCount(0);
    });

    test('Trạng thái T4 sớm (⭐4, cấp 36) và trọn Lối: ô điểm đúng, không cuộn', async ({ page }) => {
      await open(page, 'mage', 36, { stars: 4, quests: [1, 2, 3, 4], bought: [1, 2, 3] });
      await expect(page.getByTestId('talent-node-t4')).toHaveAttribute('aria-label', /mở được/);
      await page.screenshot({ path: `${OUT}/m315-04-tab-t4-som-${w}x${h}.png` });
      await fit(page, `T4 sớm ${w}x${h}`);
      await page.getByTestId('talent-buy').click();
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 6 trên 8, còn 2 điểm mở được/);
      await page.screenshot({ path: `${OUT}/m315-05-tab-tron-loi-${w}x${h}.png` });
      await fit(page, `trọn Lối ${w}x${h}`);
    });

    test('Dữ liệu Lối hỏng / cờ tắt: ẩn tab, Sách về kho chiêu (DQ-7, AC-091-1-1)', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); app.content.talents.live = false; return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag');`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId('kit-vault')).toBeVisible();
      expect(await app(page, `return app.content.talents.live;`)).toBe(false);
      await expect(page.getByTestId('book-sub-talent')).toHaveCount(0);
      await expect(page.getByTestId('book-sub-kit')).toHaveCount(0);
    });
  });
}

// B-K-251229-334 · BUG-H-091-R2-01: vùng an toàn dưới thật (?sa=) 0 / 20 / 21 / 34 px ở 3 khổ: tab Lối và hộp Tẩy không cuộn dọc, nút ≥ 44.
for (const { w, h } of [...SIZES, { w: 812, h: 375 }]) {
  for (const b of [0, 20, 21, 34]) {
    test.describe(`Vùng an toàn dưới ${b} px · ${w}x${h}`, () => {
      test.use({ viewport: { width: w, height: h }, hasTouch: true });
      test('tab Lối + hộp Tẩy không cuộn dọc', async ({ page }) => {
        await open(page, 'guardian', 22, { stars: 2, quests: [1, 2], bought: [1, 2] }, 'base', `&sa=0,59,${b},59`);
        await page.getByTestId('talent-node-t3').click();
        await fit(page, `tab Lối ${w}x${h} sa-b ${b}`);
        await page.getByTestId('talent-reset').click();
        await expect(page.getByTestId('talent-reset-confirm')).toBeVisible();
        await page.mouse.move(0, 0);
        await page.waitForTimeout(300);
        const dlg = await page.evaluate(() => {
          const right = document.querySelector('.bag-right') as HTMLElement;
          return { over: right.scrollHeight - right.clientHeight, small: [...document.querySelectorAll('[data-testid^="talent-reset-"]')].filter((e) => e.tagName === 'BUTTON').map((e) => e.getBoundingClientRect()).filter((r) => r.width < 43.5 || r.height < 43.5).length, page: document.documentElement.scrollHeight - innerHeight };
        });
        expect(dlg.over, `hộp Tẩy ${w}x${h} sa-b ${b}: .bag-right cuộn dọc`).toBeLessThanOrEqual(1);
        expect(dlg.small).toBe(0);
        expect(dlg.page).toBeLessThanOrEqual(1);
      });
      test('K-351 · 2 Lối: xem Lối kia + hộp Đổi Lối (AC-092-5-6) không cuộn dọc, nút ≥ 44', async ({ page }) => {
        await open(page, 'guardian', 22, { stars: 2, quests: [1, 2], bought: [1, 2] }, 'base', `&sa=0,59,${b},59`);
        await page.getByTestId('talent-lane-giao_xuyen_nay').click();
        await page.getByTestId('talent-node-t1').click();
        await fit(page, `2 Lối ${w}x${h} sa-b ${b}`);
        await page.getByTestId('talent-swap').click();
        await expect(page.getByTestId('talent-swap-confirm')).toBeVisible();
        await page.mouse.move(0, 0);
        await page.waitForTimeout(300);
        const dlg = await page.evaluate(() => {
          const right = document.querySelector('.bag-right') as HTMLElement;
          return { over: right.scrollHeight - right.clientHeight, small: [...document.querySelectorAll('[data-testid^="talent-swap-"]')].filter((e) => e.tagName === 'BUTTON').map((e) => e.getBoundingClientRect()).filter((r) => r.width < 43.5 || r.height < 43.5 || r.bottom > innerHeight - 0.5).length, page: document.documentElement.scrollHeight - innerHeight };
        });
        expect(dlg.over, `hộp Đổi Lối ${w}x${h} sa-b ${b}: .bag-right cuộn dọc`).toBeLessThanOrEqual(1);
        expect(dlg.small).toBe(0);
        expect(dlg.page).toBeLessThanOrEqual(1);
        if (b === 21) await page.screenshot({ path: `${OUT_C}/c351-05-doi-loi-sa21-${w}x${h}.png` });
      });
    });
  }
}
