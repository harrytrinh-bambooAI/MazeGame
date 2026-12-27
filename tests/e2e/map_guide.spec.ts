import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251227-191 · Cẩm nang đi map: nút ❓📖 trong menu Tạm dừng → lớp phủ Map/Quái, số khớp world, ván dừng khi mở.
// Chạy: PW_PORT=5258 npx playwright test map_guide --project=chromium
test.setTimeout(150_000);
const SIZES = [
  { w: 667, h: 375, touch: true },
  { w: 932, h: 430, touch: true },
  { w: 1920, h: 1080, touch: false },
];
const IDX = { cross: 0, circle: 1, options: 9, down: 13 } as const;
const ev = <T,>(page: Page, body: string) => page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; ${body} })()`) as Promise<T>;

async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}
async function tapPad(page: Page, b: keyof typeof IDX) {
  const set = (v: boolean) => page.evaluate(([i, p]) => { const bt = (window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[i as number]!; bt.pressed = p as boolean; bt.value = p ? 1 : 0; }, [IDX[b], v]);
  await set(true);
  await page.waitForTimeout(120);
  await set(false);
  await page.waitForTimeout(120);
}
const noScroll = (page: Page) =>
  page.evaluate(() => {
    const els = [...document.querySelectorAll<HTMLElement>('.mg-panel, .mg-panel *')];
    return els.filter((e) => e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).overflowY !== 'visible' && e.clientHeight > 0).map((e) => e.className);
  });

async function openGuide(page: Page, touch: boolean) {
  const btn = page.getByTestId('pause-guide');
  await expect(btn).toBeVisible();
  const box = (await btn.boundingBox())!;
  expect(box.width, 'nút ≥44px').toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  if (touch) await btn.tap();
  else await btn.click();
  await expect(page.getByTestId('map-guide')).toBeVisible();
}

for (const { w, h, touch } of SIZES) {
  test.describe(`${w}×${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    test.beforeEach(async ({ page }) => {
      await installPad(page);
      await newGameByKeyboard(page, 'Bo');
      expect(await page.evaluate(() => window.__mca!.load('gen:forest:s1', 'guardian'))).toBe(true);
      await page.waitForTimeout(400);
    });

    test('mở Cẩm nang: tab Map đúng màn, tab Quái khớp world, ván dừng, đóng thì chơi tiếp', async ({ page }) => {
      await page.evaluate(() => window.__mca!.app.pause());
      await expect(page.getByTestId('resume')).toBeVisible();
      await page.screenshot({ path: `Docs/qa/map-guide/pause-${w}x${h}.png` });
      await openGuide(page, touch);
      // Ván dừng: đồng hồ world đứng yên khi Cẩm nang mở.
      const t0 = await ev<number>(page, 'return w.time;');
      await page.waitForTimeout(700);
      expect(await ev<number>(page, 'return w.time;')).toBe(t0);
      // Tab Map
      await expect(page.getByTestId('guide-map-name')).toContainText('Rừng Đom Đóm');
      await expect(page.getByTestId('guide-map-badge')).toContainText('Màn 1');
      const lvl = await ev<number>(page, 'return w.level.level;');
      await expect(page.getByTestId('guide-map-level')).toContainText(String(lvl));
      const total = await ev<number>(page, 'return w.enemies.length;');
      await expect(page.getByTestId('guide-map-total')).toContainText(String(total));
      await page.screenshot({ path: `Docs/qa/map-guide/map-${w}x${h}.png` });
      expect(await noScroll(page), 'tab Map không cuộn dọc').toEqual([]);
      // Tab Quái
      await (touch ? page.getByTestId('guide-tab-foe').tap() : page.getByTestId('guide-tab-foe').click());
      const kinds = await ev<string[]>(page, 'return [...new Set(w.enemies.map((e) => e.def.id + (e.elite ? "*" : "")))];');
      expect(kinds.length).toBeGreaterThan(0);
      for (const k of kinds) {
        const th = page.getByTestId(`guide-foe-${k}`);
        await expect(th, `thiếu loại ${k}`).toBeVisible();
        await (touch ? th.tap() : th.click());
        const real = await ev<{ hp: number; atk: number; def: number }>(page, `const [id, el] = ${JSON.stringify(k)}.split('*'); const e = w.enemies.find((x) => x.def.id === id && x.elite === ${JSON.stringify(k)}.endsWith('*')); return { hp: e.maxHp, atk: e.atk, def: e.defense };`);
        const num = async (id: string) => Number((await page.getByTestId(id).innerText()).replace(/[^\d]/g, ''));
        expect(await num('guide-hp'), `máu ${k}`).toBe(real.hp);
        expect(await num('guide-atk'), `công ${k}`).toBe(real.atk);
        expect(await num('guide-def'), `thủ ${k}`).toBe(real.def);
        const spd = await ev<number>(page, `const [id] = ${JSON.stringify(k)}.split('*'); const e = w.enemies.find((x) => x.def.id === id && x.elite === ${JSON.stringify(k)}.endsWith('*')); return e.def.chaseSpeed * e.speedMul;`);
        const band = spd / 200 < 0.4 ? 'slow' : spd / 200 < 0.55 ? 'mid' : 'fast';
        await expect(page.getByTestId('guide-spd'), `tốc ${k}`).toHaveAttribute('data-band', band);
        await expect(page.getByTestId('guide-spd')).toContainText(band === 'slow' ? 'Chậm' : band === 'mid' ? 'Vừa' : 'Nhanh');
        await expect(page.getByTestId('guide-tip')).not.toBeEmpty();
        expect(await page.getByTestId('guide-tip').innerText(), `tip ${k} theo MAP-GUIDE-TEXT`).not.toMatch(/→|áp sát|tỏa/);
        expect(await noScroll(page), `quái ${k} không cuộn dọc`).toEqual([]);
        await page.screenshot({ path: `Docs/qa/map-guide/foe-${w}x${h}-${k.replace('*', '-elite')}.png` });
      }
      expect(await page.locator('.mg-thumb').count()).toBe(kinds.length);
      // Đóng → vẫn ở menu Tạm dừng; Tiếp tục → ván chạy lại.
      await page.getByTestId('guide-close').click({ force: true });
      await expect(page.getByTestId('map-guide')).toBeHidden();
      await expect(page.getByTestId('resume')).toBeVisible();
      await page.getByTestId('resume').click({ force: true });
      await expect(page.getByTestId('resume')).toBeHidden();
      await expect.poll(() => ev<number>(page, 'return w.time;')).toBeGreaterThan(t0);
    });

    if (!touch) {
      test('phím: Esc tạm dừng, Enter mở, Esc đóng Cẩm nang (menu còn), Esc lần nữa tiếp tục', async ({ page }) => {
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('resume')).toBeVisible();
        await page.getByTestId('pause-guide').focus();
        await page.keyboard.press('Enter');
        await expect(page.getByTestId('map-guide')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('map-guide')).toBeHidden();
        await expect(page.getByTestId('resume')).toBeVisible();
        await expect(page.getByTestId('pause-guide')).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(page.getByTestId('resume')).toBeHidden();
      });
    }

    test('tay cầm: Options tạm dừng, ✕ mở Cẩm nang, ○ đóng', async ({ page }) => {
      await page.evaluate(() => ((window as unknown as { __pad: { connected: boolean } }).__pad.connected = true));
      await tapPad(page, 'options');
      await expect(page.getByTestId('resume')).toBeVisible();
      await page.getByTestId('pause-guide').focus();
      await tapPad(page, 'cross');
      await expect(page.getByTestId('map-guide')).toBeVisible();
      await tapPad(page, 'circle');
      await expect(page.getByTestId('map-guide')).toBeHidden();
      await expect(page.getByTestId('resume')).toBeVisible();
    });
  });
}

test('boss: tab Quái có boss, máu/công khớp world.boss', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  expect(await page.evaluate(() => window.__mca!.load('boss:forest', 'guardian'))).toBe(true);
  await page.waitForTimeout(400);
  await page.evaluate(() => window.__mca!.app.pause());
  await page.getByTestId('pause-guide').click();
  await page.getByTestId('guide-tab-foe').click();
  const real = await ev<{ id: string; hp: number; atk: number }>(page, 'return { id: w.boss.id, hp: w.boss.maxHp, atk: w.boss.atk };');
  await page.getByTestId(`guide-foe-boss:${real.id}`).click();
  expect(Number((await page.getByTestId('guide-hp').innerText()).replace(/\D/g, ''))).toBe(real.hp);
  expect(Number((await page.getByTestId('guide-atk').innerText()).replace(/\D/g, ''))).toBe(real.atk);
  await expect(page.getByTestId('guide-tip')).toContainText('Né vòng cam. Nửa máu, có thể có quân phụ.');
  await page.screenshot({ path: 'Docs/qa/map-guide/boss-1280x720.png' });
});
