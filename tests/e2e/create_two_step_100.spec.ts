// K-260101-100 · DN-9: màn tạo hai bước (A1 chọn bé, A2 chọn nghề). AC-100-1-1, 1-3, 1-4, 1-5, 1-7, 10-1..10-3.
// Cờ HERO_PICK_LIVE vẫn tắt trong mã (PD-863): bài chỉ đổi dòng đó trong tệp vite trả về cho trang.
import { expect, test, type Page } from '@playwright/test';

test.setTimeout(400_000);
const SIZES = [[667, 375], [812, 375], [932, 430], [1180, 820]] as const;
const SHOTS = process.env['SHOT_DIR'];

async function flagOn(page: Page) {
  await page.route('**/src/app/App.ts*', async (route) => {
    const res = await route.fetch();
    const body = await res.text();
    const on = body.replace(/HERO_PICK_LIVE = false/, 'HERO_PICK_LIVE = true');
    expect(on, 'không thấy dòng cờ trong App.ts').not.toBe(body);
    await route.fulfill({ response: res, body: on });
  });
}
async function open(page: Page, query = '') {
  await page.goto(`/?res=1${query}`);
  await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 120_000 });
}
async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  await page.emulateMedia({ reducedMotion: 'reduce' }); // hết nhiễu chuyển động khi so điểm ảnh
  await page.waitForTimeout(1500); // chờ tờ hình nạp xong
  await page.screenshot({ path: `${SHOTS}/${name}.png`, animations: 'disabled', caret: 'hide' });
}
/** Mọi nút / ô nhập hiện: ≥ 44 px, trong khung, không đè nhau; trang không cuộn; chữ trong thẻ không tràn. */
async function expectFits(page: Page, label: string) {
  const bad = await page.evaluate(() => {
    const els = [...document.querySelectorAll<HTMLElement>('.lobby-reg button, .lobby-reg input, .reload-chip')].filter((e) => e.getClientRects().length);
    const rects = els.map((e) => ({ id: e.dataset['testid'] ?? e.getAttribute('aria-label') ?? e.textContent!.trim(), r: e.getBoundingClientRect(), e }));
    const out: string[] = [];
    for (const { id, r, e } of rects) {
      if (r.width < 43.5 || r.height < 43.5) out.push(`${id} nhỏ ${r.width.toFixed(1)}×${r.height.toFixed(1)}`);
      if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`${id} tràn`);
      if (e.tagName === 'BUTTON' && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) out.push(`${id} nội dung tràn`);
    }
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i]!.r, b = rects[j]!.r;
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${rects[i]!.id} đè ${rects[j]!.id}`);
      }
    const o = document.querySelector<HTMLElement>('.lobby-reg')!;
    if (o.scrollHeight > o.clientHeight + 1) out.push(`cuộn dọc ${o.scrollHeight}>${o.clientHeight}`);
    return out;
  });
  expect(bad, label).toEqual([]);
}
const pressed = (page: Page, id: string) => expect(page.getByTestId(id)).toHaveAttribute('aria-checked', 'true');
const hero = (page: Page) =>
  page.evaluate(() => {
    const app = window.__mca!.app;
    const c = app.store.get().characters[0]!;
    return { name: c.name, classId: c.classId, gender: c.gender, look: Object.keys(c.flags).filter((f) => f.startsWith('look:')) };
  });

test('DN-9 · 667×375: chọn Bơ nữ + Pháp sư, vào Làng đúng bé và nghề', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await flagOn(page);
  await open(page);
  // AC 1-1, 1-3: bước 1 có 3 bé + nam / nữ; chọn sẵn Sữa, nam
  await expect(page.locator('[data-testid^="kid-"]')).toHaveCount(3);
  await pressed(page, 'kid-sua');
  await pressed(page, 'gender-male');
  await expect(page.getByTestId('register-name')).toHaveValue('Sữa');
  await expect(page.locator('[data-testid^="class-"]')).toHaveCount(0);
  // AC 1-3: Kem đặt sẵn nữ, Bơ đặt sẵn nam; AC 1-4: tên đi theo bé
  await page.getByTestId('kid-kem').click();
  await pressed(page, 'gender-female');
  await expect(page.getByTestId('register-name')).toHaveValue('Kem');
  await page.getByTestId('kid-bo').click();
  await pressed(page, 'gender-male');
  await expect(page.getByTestId('register-name')).toHaveValue('Bơ');
  await page.getByTestId('gender-female').click();
  await page.getByTestId('next-step').click();
  // Bước 2: chỉ nghề đang mở, chọn sẵn Hộ vệ; quay lại giữ lựa chọn
  await expect(page.locator('[data-testid^="class-"]')).toHaveCount(3);
  await pressed(page, 'class-guardian');
  await page.getByTestId('class-mage').click();
  await page.getByTestId('step-back').click();
  await pressed(page, 'kid-bo');
  await pressed(page, 'gender-female');
  await expect(page.getByTestId('register-name')).toHaveValue('Bơ');
  await page.getByTestId('next-step').click();
  await pressed(page, 'class-mage');
  await expect(page.locator('.ts-who')).toContainText('Bơ'); // đổi nghề không đổi tên
  await page.getByTestId('start').click();
  await page.waitForFunction('!!window.__mca.maze()', undefined, { timeout: 120_000 });
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.endMaze();
    await app.enterVillage(app.store.get().charId!);
  });
  await page.waitForFunction('window.__mca.maze()?.isVillage && window.__mca.maze()?.world?.tick > 5', undefined, { timeout: 120_000 });
  expect(await hero(page)).toEqual({ name: 'Bơ', classId: 'mage', gender: 'female', look: ['look:bo'] });
  await shot(page, 'after-village-667');
});

test('DN-9 · bàn phím: Enter, Enter vào game; Esc quay lại bước 1; tên đã gõ được giữ khi đổi bé', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await flagOn(page);
  await open(page);
  await expect(page.getByTestId('register-name')).toBeFocused();
  await page.keyboard.type('Tí');
  await page.getByTestId('kid-kem').click();
  await expect(page.getByTestId('register-name')).toHaveValue('Tí');
  await page.getByTestId('register-name').press('Enter');
  await expect(page.getByTestId('class-guardian')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('register-name')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('class-guardian')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter'); // chọn Xạ thủ
  await pressed(page, 'class-ranger');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('start')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.waitForFunction('!!window.__mca.maze()', undefined, { timeout: 120_000 });
  expect(await hero(page)).toEqual({ name: 'Tí', classId: 'ranger', gender: 'female', look: ['look:kem'] });
});

for (const [w, h] of SIZES) {
  test(`DN-9 · bố cục ${w}×${h}: 3, 5, 6 nghề; nút ≥ 44 px, không đè, không cuộn`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await flagOn(page);
    for (const [q, n] of [['', 3], ['&cls2&cls3', 5], ['&cls2&cls3&cls4', 6]] as const) {
      await open(page, q);
      await expectFits(page, `A1 ${w}×${h} ${n}`);
      if (n === 3) await shot(page, `after-A1-${w}`);
      await page.getByTestId('next-step').click();
      await expect(page.locator('[data-testid^="class-"]')).toHaveCount(n);
      await expectFits(page, `A2 ${w}×${h} ${n}`);
      if (n !== 5) await shot(page, `after-A2-${n}-${w}`);
    }
  });

  test(`cờ tắt ${w}×${h}: màn tạo như hôm nay (AC 1-7)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await open(page);
    await expect(page.locator('[data-testid^="kid-"]')).toHaveCount(0);
    await expect(page.getByTestId('next-step')).toHaveCount(0);
    await shot(page, `off-${w}`);
  });
}

test('cờ tắt 667×375, ?cls2&cls3 không cls4: 5 thẻ nghề không bẹp, không đè (K-251231-966)', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, '&cls2&cls3');
  await expectFits(page, 'màn cũ 5 nghề');
  await shot(page, 'old-5-667');
});

for (const on of [false, true]) {
  test(`bàn phím ảo (cờ ${on ? 'bật' : 'tắt'}): ô tên và nút chính còn thấy (K-260101-43)`, async ({ page }) => {
    for (const [w, h, vv] of [[667, 375, 175], [844, 390, 190], [932, 430, 220], [1180, 820, 420]] as const) {
      await page.setViewportSize({ width: w, height: h });
      if (on && w === 667) await flagOn(page);
      await open(page);
      // Bàn phím ảo qua đúng đường thật (viewport.ts): phần nhìn thấy còn `vv` px.
      await page.evaluate((v) => {
        Object.defineProperty(window.visualViewport!, 'height', { get: () => v, configurable: true });
        window.visualViewport!.dispatchEvent(new Event('resize'));
      }, vv);
      const main = page.getByTestId(on ? 'next-step' : 'start');
      for (const el of [page.getByTestId('register-name'), main]) {
        const b = (await el.boundingBox())!;
        expect(b.y, `${w}×${h} cờ ${on}`).toBeGreaterThanOrEqual(0);
        expect(b.y + b.height, `${w}×${h} còn ${vv}px, cờ ${on}`).toBeLessThanOrEqual(vv + 0.5);
      }
      await shot(page, `kbd-${on ? 'on' : 'off'}-${w}`);
    }
  });
}
