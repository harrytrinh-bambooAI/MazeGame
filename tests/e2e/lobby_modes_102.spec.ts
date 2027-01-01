// US-102 M3 (K-260101-84): màn chọn trò / chọn vùng trong sảnh thật, hai máy qua relay LAN cục bộ.
// Chạy: PW_PORT=5376 npx playwright test --project=chromium --workers=1 tests/e2e/lobby_modes_102.spec.ts  (ảnh: SHOTS=<thư mục>)
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, submitCreate, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS'];
const NO_CHANGE = 'Chờ đội trưởng chọn nhé.';
const NEW_MODE = 'Cách chơi mới, con cần cập nhật game.';
const SHUT = 'Có bạn chưa vào được. Chọn cách chơi khác nhé.';

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

type Size = { width: number; height: number };
const SMALL: Size = { width: 667, height: 375 };
const BIG: Size = { width: 932, height: 430 };
interface Opts { size?: Size; query?: string; before?: (page: Page) => Promise<unknown> }

/** Một máy: bé mới (chỉ mở Rừng), vào sảnh LAN. `sent` = các tin máy này gửi lên máy chủ. */
async function player(browser: Browser, name: string, o: Opts = {}) {
  const ctx = await browser.newContext({ viewport: o.size ?? SMALL, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors: string[] = [];
  const sent: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('websocket', (ws) => ws.url().includes(`:${relay.port}`) && ws.on('framesent', (f) => sent.push(String(f.payload))));
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'], readAloud: true }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, [...ALL_TUTORIALS, 'partyHelp', 'partyRevive']);
  await o.before?.(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await page.goto(`/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}${o.query ?? ''}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('net-pick-lan').click();
  await expect(page.getByTestId('lobby-create')).toBeVisible();
  return { page, errors, sent };
}
type P = Awaited<ReturnType<typeof player>>;

/** Ghi lại mọi câu game định đọc (cả câu phát từ tệp): đọc chữ trong `speech.text`. */
const spy = (page: Page) =>
  page.evaluate(async () => {
    const w = window as unknown as { __said: string[] };
    const path = '/src/app/speech.ts'; // vite dev: đúng bản mô-đun game đang dùng
    const { speech: sp } = (await import(/* @vite-ignore */ path)) as typeof import('../../src/app/speech');
    w.__said = [];
    const speak = sp.speak.bind(sp);
    sp.speak = (t: string) => (w.__said.push(t), speak(t));
  });
const heard = (page: Page) => page.evaluate(() => (window as unknown as { __said: string[] }).__said);

const codeOf = async (A: Page) => (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
async function create(A: Page) {
  await A.getByTestId('lobby-create').tap();
  await A.getByTestId('create-ok').tap();
  await expect(A.getByTestId('lobby-code')).toBeVisible();
  return codeOf(A);
}
async function join(B: Page, code: string) {
  await B.getByTestId(`room-card-${code}`).click();
  await expect(B.getByTestId('lobby-code')).toBeVisible();
}
async function pick(A: Page, id: string) {
  await A.getByTestId('lobby-pick').tap();
  await A.getByTestId(`mode-card-${id}`).tap();
  await A.getByTestId('mode-ok').tap();
}
const picks = (p: P) => p.sent.filter((f) => f.includes('"pick"'));

/** Không cuộn, không tràn; mọi nút đang hiện ≥ 44 px và nằm trong khung. */
async function fits(page: Page, tag: string) {
  const bad = await page.evaluate(() => {
    const l = document.querySelector<HTMLElement>('.lobby')!;
    const out: string[] = [];
    if (l.scrollHeight > l.clientHeight + 1 || l.scrollWidth > l.clientWidth + 1) out.push(`cuộn ${l.scrollWidth}×${l.scrollHeight} trong ${l.clientWidth}×${l.clientHeight}`);
    for (const b of l.querySelectorAll<HTMLElement>('.lb-panel button, .lb-bottom button:not(.lb-diff), .lb-panel .mp-step')) {
      const r = b.getBoundingClientRect();
      if (!r.width) continue;
      const name = b.dataset['testid'] ?? b.className;
      if (b.tagName === 'BUTTON' && (r.width < 43.5 || r.height < 43.5)) out.push(`${name} ${r.width}×${r.height}`);
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`${name} ra ngoài ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
    }
    const foot = l.querySelector('.lb-panel .mp-foot')?.getBoundingClientRect();
    if (foot?.height) for (const s of l.querySelectorAll('.lb-panel .mp-step, .lb-panel .mp-card')) if (s.getBoundingClientRect().height && s.getBoundingClientRect().bottom > foot.top + 1) out.push('đè hàng nút dưới');
    return out;
  });
  expect.soft(bad, tag).toEqual([]);
}
const shot = async (page: Page, name: string) => {
  if (!SHOTS) return;
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.screenshot({ path: `${SHOTS}/${name}_${page.viewportSize()!.width}x${page.viewportSize()!.height}.png` });
};

test('1-1 · 1-3 · 1-7: màn tạo phòng là bảng thẻ; không chọn gì thì ✔ ra phòng 🌀 như cũ; trò khoá không có thẻ', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await player(browser, 'Bơ');
  await A.page.getByTestId('lobby-create').tap();
  await expect(A.page.getByTestId('create-room')).toBeVisible();
  for (const id of ['story', 'free']) await expect(A.page.getByTestId(`mode-card-${id}`)).toBeVisible();
  for (const id of ['coop', 'gate', 'lamp']) await expect(A.page.getByTestId(`mode-card-${id}`)).toHaveCount(0);
  await expect(A.page.getByTestId('mode-card-free')).toHaveAttribute('aria-checked', 'true');
  await expect(A.page.getByTestId('lobby-code')).toHaveCount(0); // chưa tạo phòng
  await expect(A.page.getByTestId('mode-card-story').locator('.mp-n')).toHaveText('👤 2–3'); // trần phòng thật là 3 (PD-993)
  await fits(A.page, 'tạo phòng');
  await shot(A.page, 'tao-phong');
  await A.page.getByTestId('create-ok').tap();
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'free');
  await expect(A.page.getByTestId('lobby-place')).toHaveAttribute('data-region', 'forest');
  // Không còn lối chọn cũ.
  await expect(A.page.locator('[data-testid="lobby-modes"], [data-testid="lobby-regions"], [data-testid^="lobby-mode-"]')).toHaveCount(0);
  // Cờ trò tắt: tin gửi đi không có trường chế độ mới.
  expect(picks(A).length).toBeGreaterThan(0);
  for (const f of picks(A)) expect(f).not.toContain('"md"');
  expect(A.errors).toEqual([]);
});

test('1-4: chọn 📜, khoá 4 số, ✖ ở bàn phím về màn thẻ vẫn giữ 📜; phòng mở ra đúng 📜', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await player(browser, 'Bơ');
  await A.page.getByTestId('lobby-create').tap();
  await A.page.getByTestId('mode-card-story').tap();
  await A.page.getByTestId('create-lock').tap();
  await expect(A.page.getByTestId('create-ok')).toBeDisabled();
  await A.page.getByTestId('create-close').tap();
  await expect(A.page.getByTestId('mode-card-story')).toHaveAttribute('aria-checked', 'true');
  await A.page.getByTestId('create-lock').tap();
  for (const d of '1234') await A.page.getByTestId(`key-${d}`).tap();
  await A.page.getByTestId('create-ok').tap();
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'story');
  expect(A.sent.find((f) => f.includes('"create"'))).toContain('"1234"');
  // ✖ ở màn thẻ: không tạo phòng, mở lại thì 🌀.
  await A.page.getByTestId('lobby-leave').tap();
  await A.page.getByTestId('lobby-create').tap();
  await expect(A.page.getByTestId('mode-card-free')).toHaveAttribute('aria-checked', 'true');
  await A.page.getByTestId('create-close').tap();
  await expect(A.page.getByTestId('lobby-create')).toBeVisible();
  expect(A.errors).toEqual([]);
});

test('3-1 · 3-4 · 2-7: khách thấy trò đội trưởng chọn trong 2 giây, không đổi được; bé một vùng vẫn có màn chọn vùng', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ', { query: '&coop' });
  const B = await player(browser, 'Sữa', { size: BIG, query: '&coop' });
  const code = await create(A.page);
  await join(B.page, code);
  const follow = B.page.getByTestId('lobby-follow');
  await expect(follow).toHaveAttribute('data-pick', 'free', { timeout: 10_000 });
  await expect(follow).toContainText('👑 🌀 Tự do');
  await expect(follow.locator('img')).toHaveAttribute('src', 'ui/modes/free_card.webp');
  await expect(B.page.getByTestId('follow-region').locator('img')).toHaveAttribute('src', 'ui/regions/forest.webp');
  // Khách: không có nút đổi, chạm vùng / khoá không gửi gì, được đọc câu chờ.
  await expect(B.page.getByTestId('lobby-pick')).toHaveCount(0);
  await expect(B.page.getByTestId('lobby-place')).toHaveCount(0);
  await spy(B.page);
  const before = B.sent.filter((f) => f.includes('"pick"')).length;
  await B.page.getByTestId('follow-region').tap();
  await B.page.getByTestId('follow-lock').tap();
  expect(await heard(B.page)).toEqual([NO_CHANGE, NO_CHANGE]);
  expect(picks(B).length).toBe(before);
  await fits(B.page, 'khách');
  await shot(B.page, 'phong-khach');

  // 2-7: đúng một vùng, đã ✓; mở màn thì đọc tên + câu vùng.
  await fits(A.page, 'đội trưởng 🌀');
  await shot(A.page, 'phong-doi-truong');
  await spy(A.page);
  await A.page.getByTestId('lobby-place').tap();
  await expect(A.page.locator('[data-testid^="lobby-region-"]')).toHaveCount(1);
  await expect(A.page.getByTestId('lobby-region-forest')).toHaveAttribute('aria-checked', 'true');
  await expect.poll(async () => (await heard(A.page))[0]).toBe('Rừng Đom Đóm');
  await fits(A.page, 'chọn vùng');
  await shot(A.page, 'chon-vung');
  await A.page.getByTestId('region-back').tap();
  await expect(A.page.getByTestId('mode-card-free')).toHaveAttribute('aria-checked', 'true');
  await fits(A.page, 'đổi trò trong phòng');
  await shot(A.page, 'doi-tro');
  // ✖ giữ trò cũ: chọn nháp 📜 rồi huỷ.
  await A.page.getByTestId('mode-card-story').tap();
  await A.page.getByTestId('mode-cancel').tap();
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'free');
  await expect(A.page.getByTestId('lobby-pick')).toBeFocused();

  for (const id of ['story', 'coop', 'free']) {
    await pick(A.page, id);
    const t0 = Date.now();
    await expect(follow).toHaveAttribute('data-pick', id, { timeout: 2_000 });
    expect(Date.now() - t0).toBeLessThan(2_000);
    if (id === 'story') await expect(B.page.getByTestId('lobby-follow-stage')).toContainText('/');
    if (id === 'story') await shot(A.page, 'phong-doi-truong-truyen');
    await fits(A.page, `đội trưởng ${id}`);
    await fits(B.page, `khách ${id}`);
  }

  // 3-3: chạm thẻ phóng to, không đổi lựa chọn.
  const n = picks(A).length;
  await follow.tap();
  await expect(B.page.getByTestId('mode-zoom-text')).toContainText('Chọn một vùng rồi cùng khám phá mê cung.');
  await expect(B.page.getByTestId('mode-zoom-text')).toContainText('Rừng Đom Đóm');
  await shot(B.page, 'khach-phong-to');
  await B.page.getByTestId('mode-zoom-ok').tap();
  await expect(follow).toBeFocused();
  expect(picks(A).length).toBe(n);

  // Bàn phím: mở bảng, đi tới thẻ 📜 bằng mũi tên, Enter, ✔; Esc đóng bảng không rời phòng.
  await A.page.getByTestId('lobby-pick').focus();
  await A.page.keyboard.press('Enter');
  await expect(A.page.getByTestId('mode-ok')).toBeFocused();
  for (let i = 0; i < 20 && !(await A.page.getByTestId('mode-card-story').evaluate((e) => e === document.activeElement)); i++) await A.page.keyboard.press('ArrowRight');
  await A.page.keyboard.press('Enter');
  await A.page.getByTestId('mode-ok').focus();
  await A.page.keyboard.press('Enter');
  await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'story');
  await expect(A.page.getByTestId('lobby-pick')).toBeFocused(); // focus đã về nút mở
  await A.page.keyboard.press('Enter');
  await expect(A.page.getByTestId('mode-ok')).toBeFocused();
  await A.page.keyboard.press('Escape');
  await expect(A.page.getByTestId('lobby-panel')).toHaveCount(0);
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  expect([...A.errors, ...B.errors]).toEqual([]);
});

test('3-2: chưa nhận được lựa chọn thì ⏳, không đoán trò', async ({ browser }) => {
  test.setTimeout(400_000);
  let release = () => {};
  const held = new Promise<void>((r) => (release = r));
  const A = await player(browser, 'Bơ');
  const B = await player(browser, 'Sữa', {
    before: (page) =>
      page.routeWebSocket(new RegExp(`:${relay.port}`), (ws) => {
        const server = ws.connectToServer();
        ws.onMessage((m) => server.send(m));
        // Giữ các tin mang lựa chọn của đội trưởng cho tới khi bài cho qua.
        server.onMessage((m) => (String(m).includes('"pick"') ? void held.then(() => ws.send(m)) : ws.send(m)));
      }),
  });
  await join(B.page, await create(A.page));
  const follow = B.page.getByTestId('lobby-follow');
  await expect(follow).toHaveText('⏳');
  await expect(follow).toHaveAttribute('data-pick', '');
  await expect(follow).toHaveAttribute('data-mode', '');
  await expect(B.page.getByTestId('follow-region')).toHaveCount(0);
  await B.page.waitForTimeout(1500);
  await expect(follow).toHaveText('⏳');
  await shot(B.page, 'khach-cho');
  release();
  await expect(follow).toHaveAttribute('data-pick', 'free', { timeout: 10_000 });
});

/** Máy «bản mới»: thêm một trò giả `thu` (đang mở, cần mã `thu`) vào dữ liệu; máy không sửa = bản cũ không biết trò đó. */
const newerBuild = async (page: Page) => {
  await page.route(/\/content\/data\/modes\.json/, async (route) => {
    const res = await route.fetch();
    const body = await res.text();
    const patched = body.replace(/(export default\s*\[)/, '$1{"id":"thu","icon":"⭐","name":"Trò thử","line":"Trò thử.","card":"free_card","steps":["free_step_1","free_step_2","free_step_3"],"open":true,"app":null,"peer":"thu","min":2,"max":3,"region":false,"boss":false},');
    expect(patched, 'chèn được trò giả').not.toBe(body);
    await route.fulfill({ response: res, body: patched });
  });
};

test('bạn máy cũ: 🚀 mờ 🔒 + 🔒🔄, đổi trò thì sáng lại; khách thấy 🔄; làm chủ mới vẫn đổi được, không kẹt', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ', { before: newerBuild });
  const B = await player(browser, 'Sữa');
  await join(B.page, await create(A.page));
  await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
  await pick(A.page, 'thu');
  const go = A.page.getByTestId('lobby-start');
  await expect(go).toHaveAttribute('aria-disabled', 'true');
  await expect(go.locator('.lb-need')).toHaveText('🔒');
  await expect(A.page.getByTestId('member-mode-lock-1')).toHaveText('🔒🔄');
  await spy(A.page);
  await go.tap({ force: true });
  expect(await heard(A.page)).toEqual([SHUT]);
  await expect(A.page.getByTestId('lobby-count')).toHaveCount(0);
  await fits(A.page, 'khoá vì bạn máy cũ');
  await shot(A.page, 'may-cu_doi-truong');
  const follow = B.page.getByTestId('lobby-follow');
  await expect(follow).toHaveText('🔄');
  await spy(B.page);
  await follow.tap();
  expect(await heard(B.page)).toEqual([NEW_MODE]);
  await shot(B.page, 'may-cu_khach');
  await pick(A.page, 'free');
  await expect(go).toHaveAttribute('aria-disabled', 'false');
  await expect(A.page.getByTestId('member-mode-lock-1')).toHaveCount(0);
  // Đội trưởng rời khi đang chọn trò lạ: máy cũ lên làm chủ, thấy 🔄 + 🔒, chọn trò khác là chơi được.
  await pick(A.page, 'thu');
  await expect(follow).toHaveText('🔄');
  await A.page.getByTestId('lobby-leave').tap();
  await expect(B.page.getByTestId('lobby-pick')).toHaveText('🔄', { timeout: 30_000 });
  await expect(B.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'true');
  await pick(B.page, 'free');
  await expect(B.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'free');
  await expect(B.page.getByTestId('lobby-place')).toBeVisible();
  expect(B.errors).toEqual([]);
});

test('máy thiếu cqh (iOS < 16): ba hình và hình vùng vẫn vừa màn, không đè nút', async ({ browser }) => {
  test.setTimeout(600_000);
  for (const size of [SMALL, BIG]) {
    let patched = 0;
    const A = await player(browser, 'Bơ', {
      size,
      before: (page) =>
        page.route(/modePicker\.css/, async (route) => {
          const res = await route.fetch();
          const body = await res.text();
          patched += body.includes('cqh') ? 1 : 0;
          await route.fulfill({ response: res, body: body.replaceAll('cqh', 'zzqh') });
        }),
    });
    await A.page.getByTestId('lobby-create').tap();
    expect(patched).toBeGreaterThan(0);
    for (const id of ['free', 'story']) {
      await A.page.getByTestId(`mode-card-${id}`).tap();
      await fits(A.page, `thiếu cqh · tạo phòng ${id}`);
    }
    await shot(A.page, 'thieu-cqh_tao-phong');
    await A.page.getByTestId('mode-how').tap();
    await fits(A.page, 'thiếu cqh · phóng to');
    await shot(A.page, 'thieu-cqh_phong-to');
    await A.page.getByTestId('mode-zoom-ok').tap();
    await A.page.getByTestId('mode-card-free').tap();
    await A.page.getByTestId('create-ok').tap();
    await A.page.getByTestId('lobby-place').tap();
    await fits(A.page, 'thiếu cqh · chọn vùng');
    await shot(A.page, 'thieu-cqh_chon-vung');
    await A.page.context().close();
  }
});
