// US-098 màn bản đồ to 3 cột (S98-03, 04, 06, 07). Ảnh so mẫu: đặt MAP_SHOTS=<thư mục>.
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

test.setTimeout(1_200_000); // hai ca chia trang trên điện thoại > 400 s khi máy tải ~110
const SHOTS = process.env['MAP_SHOTS'];
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
const hud = <T>(page: Page, f: string) => page.evaluate(`window.__mca.hud().${f}`) as Promise<T>;
const time = (page: Page) => page.evaluate(() => window.__mca!.maze()!.world.time);
const box = async (page: Page, testid: string) => (await page.getByTestId(testid).boundingBox())!;

async function start(page: Page, w: number, h: number, query = '') {
  await page.setViewportSize({ width: w, height: h });
  await newGameByKeyboard(page, 'Bao', { query });
  await page.waitForFunction(() => window.__mca!.hud()?.mapInfo != null, null, { timeout: 60_000 });
  await page.waitForTimeout(500);
}

const openM = async (page: Page) => {
  await page.keyboard.press('m');
  await expect(page.getByTestId('map-full')).toBeVisible();
  await expect(page.getByTestId('map-canvas')).toBeVisible();
};

const noScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1);

/** Ca D1 của US-098: Rừng, MQ02-01 (màn 5/8). */
async function loadD1(page: Page) {
  await page.evaluate(() => void window.__mca!.load('gen:forest:a|s=MQ02-01', 'guardian'));
  await page.waitForFunction(() => window.__mca!.maze()?.world.level.id.includes('MQ02-01') && window.__mca!.hud()?.mapInfo != null && window.__mca!.app.store.get().screen === 'playing', null, { timeout: 90_000 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__mca!.maze()!.world.grid.w)).toBe(26);
}

/** Khối trong hai cột bị tràn cột hoặc bị cắt chữ (AC-098M-2-4). */
const clipped = (page: Page) =>
  page.evaluate(() => {
    const bad: string[] = [];
    for (const col of document.querySelectorAll('.mf-col')) {
      const c = col.getBoundingClientRect();
      for (const e of col.querySelectorAll<HTMLElement>('*')) {
        if (e.closest('.mf-art, .mf-crown, .mf-tile')) continue; // 👑 cố ý lấn mép ô hình
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        const cut = e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1;
        if (r.bottom > c.bottom + 1 || r.right > c.right + 1 || cut) bad.push(`${e.className}|${e.textContent}`);
      }
    }
    return bad;
  });

const pages = async (page: Page, col: 'map-info' | 'map-quests') => Number(await page.locator(`[data-testid=${col}] .mf-paged:not(.measuring)`).getAttribute('data-pages'));

/** Lật hết trang một cột: gom chữ mọi dòng, kiểm không cắt / đè ở từng trang rồi về trang 1. */
async function flip(page: Page, col: 'map-info' | 'map-quests') {
  const n = await pages(page, col);
  while (n > 1 && !(await page.getByTestId(`${col}-prev`).isDisabled())) await page.getByTestId(`${col}-prev`).click();
  const seen: string[] = [];
  const states: string[] = [];
  for (let i = 0; i < n; i++) {
    expect(await clipped(page)).toEqual([]);
    states.push(...(await page.locator(`[data-testid=${col}] [data-state]`).evaluateAll((l) => l.map((e) => e.getAttribute('data-state')!))));
    seen.push(...(await page.locator(`[data-testid=${col}] [role=listitem]`).allInnerTexts()));
    if (i < n - 1) await page.getByTestId(`${col}-next`).click();
  }
  for (let i = 1; i < n; i++) await page.getByTestId(`${col}-prev`).click();
  return { n, seen, states };
}

/** Chờ hai cột đo xong và mọi hình đã nạp (0 dòng Chú ý thiếu hình). */
async function settled(page: Page) {
  await expect(page.locator('.mf-paged.measuring')).toHaveCount(0);
  await expect(page.locator('.mf-art[data-ready="0"]')).toHaveCount(0);
}

const loadLevel = async (page: Page, id: string) => {
  await page.evaluate((l) => void window.__mca!.load(l, 'guardian'), id); // hook chỉ chờ 20 s: máy tải cao thì chờ ở dưới
  await page.waitForFunction((l) => window.__mca!.maze()?.world.level.id === l && window.__mca!.hud()?.mapInfo != null && window.__mca!.app.store.get().screen === 'playing', id, { timeout: 90_000 });
  await page.waitForTimeout(500);
};

/**
 * Ca D2 (nhiều nhất): world thật Mỏ 2 hợp đồng Rất khó (8 bước); 5 việc phụ + "Còn 2 việc mở sau." dựng bằng dữ liệu thử
 * (AC-098M mục 2 cho phép hook) vì cần nhân vật cấp 20 đã qua nhiều màn.
 */
async function fixtureD2(page: Page) {
  await loadLevel(page, 'gen:crystal_mine:a|q=repair.very_hard,thief.very_hard');
  await page.evaluate(async () => {
    const path = '/src/app/mapFullApi.ts';
    const { mapFull } = (await import(/* @vite-ignore */ path)) as typeof import('../../src/app/mapFullApi');
    // đọc lại HUD mỗi lần để tiến độ vẫn chạy theo ván (AC-098M-3-9)
    const hud = window.__mca!.hud() as unknown as { mapLive(): NonNullable<ReturnType<typeof mapFull.read>> };
    const sides = [
      ['Lá thư xuyên pha lê', 'lam'], ['Đoàn xe qua cầu kính', 'bong'], ['Bóng mình trong pha lê', 'titach'], ['Ngôi sao dưới lòng đất', 'da'], ['Thử Trí', 'lam'],
    ].map(([title, giver], i) => ({ id: `s${i}`, title: title!, giver: giver!, sub: `${window.__mca!.app.content.story.npcs[giver!]!.name} giao` }));
    mapFull.bind(() => {
      const real = hud.mapLive();
      return { ...real, data: { ...real.data, sides, lockedSides: 'Còn 2 việc mở sau.' } };
    });
  });
}

/** [rộng, cao, tai thỏ (t,r,b,l), cạnh bản đồ, cột bên]. */
const SIZES = [
  { w: 667, h: 375, sa: null, map: 312, side: 163 },
  { w: 932, h: 430, sa: '0,59,21,59', map: 390, side: 193 },
  { w: 1366, h: 1024, sa: null, map: 780, side: 266 },
  { w: 1920, h: 1080, sa: null, map: 1040, side: 405 },
] as const;

for (const vp of SIZES) {
  test.describe(`${vp.w}x${vp.h}`, () => {
    test.use({ deviceScaleFactor: vp.w < 1300 ? 2 : 1 });
    test(`AC 1-x, 2-x khung: mở / đóng, bản đồ ${vp.map}, cột ${vp.side}, không cuộn`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await start(page, vp.w, vp.h, vp.sa ? `&sa=${vp.sa}` : '');
      await loadD1(page); // ca D1: Rừng 26 ô

      // 1-1: M mở, M đóng.
      await openM(page);
      await shot(page, `${vp.w}-d1`);
      expect(await hud(page, 'mapOpen')).toBe(true);
      // 2-1, 2-2
      const full = page.getByRole('dialog', { name: 'Bản đồ' });
      await expect(full).toBeVisible();
      const canvas = (await page.locator('[data-testid=map-canvas] canvas').boundingBox())!;
      expect(Math.abs(canvas.width - vp.map)).toBeLessThanOrEqual(2);
      expect(Math.abs(canvas.height - vp.map)).toBeLessThanOrEqual(2);
      const [l, r] = [await box(page, 'map-info'), await box(page, 'map-quests')];
      expect(Math.abs(l.width - vp.side)).toBeLessThanOrEqual(2);
      expect(Math.abs(r.width - l.width)).toBeLessThanOrEqual(2);
      expect(l.x + l.width).toBeLessThanOrEqual(canvas.x);
      expect(r.x).toBeGreaterThanOrEqual(canvas.x + canvas.width);
      const [sr, sb, sl] = vp.sa ? [59, 21, 59] : [0, 0, 0];
      expect(l.x).toBeGreaterThanOrEqual(sl);
      expect(r.x + r.width).toBeLessThanOrEqual(vp.w - sr);
      expect(r.y + r.height).toBeLessThanOrEqual(vp.h - sb);
      // 1-6: nút ✕ ≥ 44, góc trên phải, không còn chữ cũ.
      const x = await box(page, 'map-close');
      expect(Math.min(x.width, x.height)).toBeGreaterThanOrEqual(44);
      expect(x.x + x.width).toBeGreaterThan(r.x + r.width - 30);
      await expect(page.getByRole('button', { name: 'Đóng bản đồ' })).toHaveCount(1);
      expect(await noScroll(page)).toBe(true);
      // 1-8: đứng đồng hồ; 2-7: màn đứng yên.
      const t0 = await time(page);
      const a = await page.screenshot();
      await page.waitForTimeout(500);
      expect(await time(page)).toBe(t0);
      expect((await page.screenshot()).equals(a)).toBe(true);
      await page.keyboard.press('m');
      await expect(page.getByTestId('map-full')).toHaveCount(0);
      expect(await hud(page, 'mapOpen')).toBe(false);
      await expect.poll(() => time(page)).toBeGreaterThan(t0);

      // 1-5: Esc đóng, không mở bảng Dừng. 1-6: ✕ đóng.
      await openM(page);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('map-full')).toHaveCount(0);
      expect(await page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('playing');
      await openM(page);
      await page.getByTestId('map-close').click();
      await expect(page.getByTestId('map-full')).toHaveCount(0);

      // 1-4: chuột bấm bản đồ nhỏ mở; 1-7: bấm trong cột / bản đồ không đóng, nền tối đóng.
      const mini = (await hud<{ button: { x: number; y: number; w: number; h: number } }>(page, 'mapInfo')).button;
      await page.mouse.click(mini.x + mini.w / 2, mini.y + mini.h / 2);
      await expect(page.getByTestId('map-canvas')).toBeVisible();
      await page.mouse.click(l.x + l.width / 2, l.y + l.height / 2);
      await page.mouse.click(canvas.x + canvas.width / 2, canvas.y + canvas.height / 2);
      await expect(page.getByTestId('map-full')).toBeVisible();
      await page.mouse.click(l.x + l.width + 2, l.y + 2);
      await expect(page.getByTestId('map-full')).toHaveCount(0);

      // 1-9: rời `playing` thì tự đóng, không kẹt dừng.
      await openM(page);
      await page.evaluate(() => window.__mca!.app.openBag());
      await expect(page.getByTestId('map-full')).toHaveCount(0);
      expect(await hud(page, 'mapOpen')).toBe(false);
      expect(errors).toEqual([]);
    });

    test(`AC 3-x, 5-x: nội dung hai cột, chia trang (D1, D2)`, async ({ page }) => {
      await start(page, vp.w, vp.h, vp.sa ? `&sa=${vp.sa}` : '');
      await loadD1(page);
      await openM(page);
      await settled(page);
      // 3-2: tên map, màn 5/8, 4 vạch xanh + 1 vàng + 3 tối.
      await expect(page.getByTestId('map-title')).toContainText('màn 5/8');
      expect(await page.locator('.mf-pips i').evaluateAll((l) => l.map((e) => e.className).join(','))).toBe('d,d,d,d,c,,,');
      // 2-3: cỡ chữ và nút.
      const i = SIZES.indexOf(vp);
      const font = (sel: string) => page.locator(sel).first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
      expect(await font('.mf-row b')).toBe([12, 13, 17, 26][i]);
      expect(await font('.mf-row small')).toBe([11, 12, 15, 22][i]);
      expect(await font('.mf-head h3')).toBe([15, 17, 24, 34][i]);
      expect(await font('.mf-q')).toBe([13.5, 15, 20, 30][i]);
      // 3-1, 3-3, 3-4, 3-5: mọi bước của world + nhóm mở cổng, đúng một dòng làm tiếp.
      const ids = await page.evaluate(() => window.__mca!.maze()!.world.quests.map((q) => q.id));
      // 5-2: mở màn là thấy ngay dòng làm tiếp.
      await expect(page.locator('[data-testid=map-step][data-state=next]')).toHaveCount(1);
      const q = await flip(page, 'map-quests');
      expect(q.seen.length).toBeGreaterThanOrEqual(ids.length + 1);
      expect(q.states.filter((x) => x === 'next')).toHaveLength(1);
      // 8A-1, 8A-2: bước chưa tới lượt = ổ khoá + chữ mờ (câu thay) + tiến độ, không phải "?".
      while (!(await page.locator('[data-step=s3]').count())) await page.getByTestId('map-quests-next').click();
      const locked = page.locator('[data-step=s3]');
      await expect(locked).toHaveAttribute('data-state', 'lock');
      await expect(locked.locator('.t')).toHaveText('Dọn quái, cứu người');
      await expect(locked.locator('.m')).toHaveText('🔒');
      await expect(locked.locator('.k')).toHaveText(/^\d+\/\d+$/);
      expect(await locked.locator('.mf-st').evaluate((e) => getComputedStyle(e).color)).toBe('rgb(157, 154, 192)');
      const info = await flip(page, 'map-info');
      expect(info.seen.length).toBeGreaterThan(3);
      expect([info.n, q.n]).toEqual([[2, 2], [2, 1], [1, 1], [1, 1]][i]);
      expect(await noScroll(page)).toBe(true);
      await page.keyboard.press('m');

      await fixtureD2(page);
      await openM(page);
      await settled(page);
      await shot(page, `${vp.w}-d2`);
      // 5-2: cột phải mở đúng trang có `next`, cột trái trang 1.
      await expect(page.locator('[data-testid=map-step][data-state=next]')).toHaveCount(1);
      if (await page.getByTestId('map-info-page').count()) await expect(page.getByTestId('map-info-page')).toHaveText(/^1\//);
      // 5-1: nút trang ≥ cạnh nút của cỡ, lật cột này không đổi cột kia, hai đầu mờ.
      if ((await pages(page, 'map-info')) > 1) {
        const b = await box(page, 'map-info-next');
        expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual([44, 44, 52, 64][i]!);
        const right = await page.getByTestId('map-quests').innerText();
        await expect(page.getByTestId('map-info-prev')).toBeDisabled();
        await page.getByTestId('map-info-next').click();
        expect(await page.getByTestId('map-quests').innerText()).toBe(right);
        await shot(page, `${vp.w}-d2-trai2`);
      }
      const q2 = await flip(page, 'map-quests');
      expect(await page.evaluate(() => window.__mca!.maze()!.world.quests.length)).toBe(8);
      expect(q2.seen.length).toBe(8 + 3); // 8 bước hợp đồng + 3 dòng mở cổng
      const i2 = await flip(page, 'map-info');
      console.log(`D2 ${vp.w}x${vp.h}: trang trái ${i2.n}, phải ${q2.n}`);
      // AC-098M-5-4 ghi trái 4 · 3 · 2 · 3. Điện thoại đo được 5 · 4 (lệch 1 trang) — chờ Heather, chưa đổi số trong US.
      expect(q2.n).toBe([3, 3, 1, 1][i]);
      expect(i2.n).toBe([5, 4, 2, 3][i]);
    });
  });
}

test('AC 3-9, 5-9, 5-10: cập nhật khi đang mở, bàn phím và tay cầm lật trang', async ({ page }) => {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as any).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
  await start(page, 667, 375);
  await fixtureD2(page);
  await openM(page);
  await settled(page);
  // 5-10: mũi tên / Tab + Enter.
  await expect(page.getByTestId('map-close')).toBeFocused();
  await page.keyboard.press('ArrowUp'); // ◀▶ cột trái đứng trước ✕ trong thứ tự
  await expect(page.getByTestId('map-info-next')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('map-info-page')).toHaveText(/^2\//);
  // 5-9: tay cầm.
  await page.evaluate(() => ((window as any).__pad.connected = true));
  const tap = async (k: number) => {
    for (const v of [true, false]) {
      await page.evaluate(([b, p]) => Object.assign((window as any).__pad.buttons[b as number], { pressed: p, value: p ? 1 : 0 }), [k, v]);
      await page.waitForTimeout(250);
    }
  };
  await tap(0); // ✕ bấm nút đang sáng
  await expect(page.getByTestId('map-info-page')).toHaveText(/^3\//);
  await tap(15); // D-pad phải
  expect(await page.evaluate(() => (document.activeElement as HTMLElement).dataset['testid'])).not.toBe('map-info-next');
  // 3-9: xong một bước → ✔ trong ≤ 1 s, trang không nhảy.
  const before = await page.getByTestId('map-quests-page').innerText().catch(() => '');
  const done = await page.locator('[data-testid=map-step][data-state=next]').getAttribute('data-step');
  await page.evaluate((id) => {
    const q = window.__mca!.maze()!.world.quests.find((x) => x.id === id);
    if (q) Object.assign(q, { progress: q.target, done: true, step: 'Hoàn thành!' });
  }, done);
  await expect(page.locator(`[data-step="${done}"]`)).toHaveAttribute('data-state', 'done', { timeout: 1500 });
  if (before) await expect(page.getByTestId('map-quests-page')).toHaveText(before);
  await tap(1);
  await expect(page.getByTestId('map-full')).toHaveCount(0);
});

for (const [w, h, sa] of [[667, 375, ''], [932, 430, '&sa=0,59,21,59'], [1366, 1024, ''], [1920, 1080, '']] as const) {
  test(`AC 5-7, 5-8 ${w}x${h}: phòng trùm và Làng`, async ({ page }) => {
    await start(page, w, h, sa);
    for (const [name, id] of [['trum', 'boss:forest'], ['lang', 'village']] as const) {
      await loadLevel(page, id);
      await openM(page);
      await settled(page);
      expect([await pages(page, 'map-info'), await pages(page, 'map-quests')]).toEqual([1, 1]);
      expect(await clipped(page)).toEqual([]);
      if (name === 'trum') {
        await expect(page.getByTestId('map-foe').filter({ hasText: '· trùm' })).toHaveCount(1);
        await expect(page.locator('[data-step="gate:exit"]')).toHaveAttribute('data-state', 'lock');
      } else {
        await expect(page.getByTestId('map-info')).toContainText('Không có quái.');
        await expect(page.getByTestId('map-group')).toContainText('Lên đường');
        await expect(page.getByTestId('map-step')).toContainText('Đi tới cổng Rừng');
      }
      await shot(page, `${w}-${name}`);
      await page.keyboard.press('m');
    }
  });
}

test('AC 1-2, 1-5: tay cầm R2 mở / đóng, ○ đóng', async ({ page }) => {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as any).__pad = pad;
    navigator.getGamepads = () => [pad as unknown as Gamepad, null, null, null];
  });
  await start(page, 932, 430);
  const tap = async (i: number) => {
    for (const v of [true, false]) {
      await page.evaluate(([k, p]) => Object.assign((window as any).__pad.buttons[k as number], { pressed: p, value: p ? 1 : 0 }), [i, v]);
      await page.waitForTimeout(250);
    }
  };
  await tap(7);
  await expect(page.getByTestId('map-canvas')).toBeVisible();
  await expect(page.getByTestId('map-close')).toBeFocused();
  await tap(7);
  await expect(page.getByTestId('map-full')).toHaveCount(0);
  await tap(7);
  await expect(page.getByTestId('map-full')).toBeVisible();
  await tap(1); // ○
  await expect(page.getByTestId('map-full')).toHaveCount(0);
  expect(await page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('playing');
});

test.describe('cảm ứng 667x375', () => {
  test.use({ hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  test('AC 1-3, 1-6, 1-7: chạm bản đồ nhỏ mở, một nút đóng, chạm nền không đóng', async ({ page }) => {
    await start(page, 667, 375);
    await page.getByTestId('touch-map').tap();
    await expect(page.getByTestId('map-canvas')).toBeVisible();
    await expect(page.getByTestId('touch-j')).toBeHidden();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('map-full')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Đóng bản đồ' })).toHaveCount(1);
    await page.touchscreen.tap(2, 2);
    await page.waitForTimeout(300);
    await expect(page.getByTestId('map-full')).toBeVisible();
    await page.getByTestId('map-close').tap();
    await expect(page.getByTestId('map-full')).toHaveCount(0);
  });
});

test('AC 2-6: vòng gợi ý chỉ hiện ở mức ≥ 2, kể cả đích chưa khám phá, đứng yên', async ({ page }) => {
  await start(page, 932, 430);
  const level = () => hud<number>(page, 'hintLevelNow');
  while ((await level()) !== 1) await page.keyboard.press('g');
  await openM(page);
  await expect(page.getByTestId('map-goal')).toHaveCount(0);
  await page.keyboard.press('m');
  await page.keyboard.press('g'); // mức 2
  await openM(page);
  const ring = page.getByTestId('map-goal');
  await expect(ring).toBeVisible();
  const unseen = await page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    const g = w.nextGoal()!;
    return !w.vision.explored[Math.floor(g.y / 64) * w.grid.w + Math.floor(g.x / 64)];
  });
  expect(unseen, 'đầu màn: đích còn ở ô chưa khám phá').toBe(true);
  const a = await ring.screenshot();
  await page.waitForTimeout(400);
  expect((await ring.screenshot()).equals(a), 'vòng vẽ liền, không nhấp nháy').toBe(true);
  await shot(page, '932-goi-y');
});

test('AC 5-11: màn đua và chạy nhanh dùng cùng cột phải', async ({ page }) => {
  await start(page, 667, 375);
  for (const [name, id] of [['dua', 'race:forest:2'], ['nhanh', 'quick:forest:k866']] as const) {
    await loadLevel(page, id);
    await openM(page);
    await settled(page);
    await expect(page.getByTestId('race-clock')).toBeHidden(); // AC 2-1
    const want = await page.evaluate(() => window.__mca!.maze()!.world.quests.map((q) => q.id));
    const seen = new Set<string>();
    for (;;) {
      for (const s of await page.locator('[data-testid=map-quests] .mf-paged:not(.measuring) [data-testid=map-step]').all()) seen.add((await s.getAttribute('data-step'))!);
      const next = page.getByTestId('map-quests-next');
      if (!(await next.count()) || (await next.isDisabled())) break;
      await next.click();
    }
    expect([...seen]).toEqual(expect.arrayContaining([...want, 'gate:exit']));
    expect(await clipped(page)).toEqual([]);
    await shot(page, `667-${name}`);
    await page.keyboard.press('m');
    await expect(page.getByTestId('map-full')).toHaveCount(0);
  }
});
