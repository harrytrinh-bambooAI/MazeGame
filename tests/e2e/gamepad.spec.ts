import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251226-58 · PAD-01: tay cầm PS (Gamepad API chuẩn) — giả lập bằng cách ghi đè navigator.getGamepads. 667×375 và 932×430.
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
test.setTimeout(120_000);

const IDX = { cross: 0, circle: 1, square: 2, triangle: 3, l1: 4, r1: 5, share: 8, options: 9, up: 12, down: 13, left: 14, right: 15, touchpad: 17 } as const;
type Btn = keyof typeof IDX;

async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}
const connect = (page: Page, on = true) => page.evaluate((c) => ((window as unknown as { __pad: { connected: boolean } }).__pad.connected = c), on);
const stick = (page: Page, x: number, y: number) => page.evaluate(([a, b]) => ((window as unknown as { __pad: { axes: number[] } }).__pad.axes = [a!, b!, 0, 0]), [x, y]);
async function tap(page: Page, b: Btn, hold = 120) {
  const set = (v: boolean) => page.evaluate(([i, p]) => { const bt = (window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[i as number]!; bt.pressed = p as boolean; bt.value = p ? 1 : 0; }, [IDX[b], v]);
  await set(true);
  await page.waitForTimeout(hold);
  await set(false);
  await page.waitForTimeout(80);
}
const heroX = (page: Page) => page.evaluate(() => (window.__mca!.maze() as unknown as { world: { hero: { pos: { x: number } } } }).world.hero.pos.x);
/** Ghi lại mọi input mà mô phỏng đã tiêu thụ. */
async function spyInput(page: Page) {
  await page.evaluate(() => {
    const m = window.__mca!.maze() as unknown as { input2: { consume(): { attack: boolean; skill: string | null; interact: boolean } } };
    const w = window as unknown as { __seen: { attack: boolean; skill: string | null; interact: boolean }[] };
    w.__seen = [];
    const orig = m.input2.consume.bind(m.input2);
    m.input2.consume = () => { const o = orig(); w.__seen.push({ ...o }); return o; };
  });
}
const seen = (page: Page) => page.evaluate(() => (window as unknown as { __seen: { attack: boolean; skill: string | null; interact: boolean }[] }).__seen);

for (const { w, h } of SIZES) {
  test.describe(`${w}×${h}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await installPad(page);
      await newGameByKeyboard(page);
      await page.waitForTimeout(600);
    });

    test('cắm tay cầm → nút cảm ứng ẩn; rút → hiện lại', async ({ page }) => {
      await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'on' }));
      await expect(page.getByTestId('touch-controls')).toBeVisible();
      await connect(page);
      await expect(page.getByTestId('touch-controls')).toBeHidden();
      await connect(page, false);
      await expect(page.getByTestId('touch-controls')).toBeVisible();
    });

    test('cần trái đi được; trong vùng chết không trôi', async ({ page }) => {
      await connect(page);
      await page.waitForTimeout(200);
      await stick(page, 0.1, -0.1);
      const x0 = await heroX(page);
      await page.waitForTimeout(500);
      expect(Math.abs((await heroX(page)) - x0)).toBeLessThan(0.5);
      await stick(page, 1, 0);
      await page.waitForTimeout(700);
      await stick(page, 0, 0);
      expect(await heroX(page)).toBeGreaterThan(x0 + 5);
    });

    test('✕ đánh, ○ K, □ L, △ Space, R1 Dùng', async ({ page }) => {
      await connect(page);
      await spyInput(page);
      await tap(page, 'cross');
      await tap(page, 'circle');
      await tap(page, 'square');
      await tap(page, 'triangle');
      await tap(page, 'r1');
      await page.waitForTimeout(200);
      const s = await seen(page);
      expect(s.some((x) => x.attack)).toBe(true);
      for (const k of ['K', 'L', 'SPACE']) expect(s.some((x) => x.skill === k), k).toBe(true);
      expect(s.some((x) => x.interact)).toBe(true);
    });

    test('Touchpad mở balo; ○ đóng balo', async ({ page }) => {
      await connect(page);
      await tap(page, 'touchpad');
      await expect(page.getByTestId('base-close')).toBeVisible();
      await tap(page, 'circle');
      await expect(page.getByTestId('base-close')).toBeHidden();
    });

    test('menu: Options tạm dừng, D-pad đổi focus, ✕ chọn, ○ quay lại', async ({ page }) => {
      await connect(page);
      await tap(page, 'options');
      await expect(page.getByTestId('resume')).toBeVisible();
      const before = await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['testid'] ?? '');
      await tap(page, 'down');
      const after = await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['testid'] ?? '');
      expect(after).not.toBe(before);
      await tap(page, 'up');
      expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['testid'] ?? '')).toBe(before);
      await page.getByTestId('resume').focus();
      await tap(page, 'cross'); // ✕ chọn "Tiếp tục"
      await expect(page.getByTestId('resume')).toBeHidden();
      await tap(page, 'options');
      await expect(page.getByTestId('resume')).toBeVisible();
      await tap(page, 'circle'); // ○ quay lại
      await expect(page.getByTestId('resume')).toBeHidden();
    });
  });
}
