// K-260101-377 · TC-103-NUT-VAT-PHAM v1.00 (AC-VP, US-NUT-VAT-PHAM v1.02): ca trình duyệt của hai ô vật phẩm.
// Viết theo mã `origin/wip/103-next` @ e884b108. K-260101-381: +1-5-1..4 ([H-e] viết theo chung 25 s, chọn tách thì viết lại), +3-5-1/2 (TC v1.01).
// Chờ theo trạng thái game (thuộc tính nút, số lượng, world.time), không theo số giây; chỗ có giây là luật của game (giữ 0,5 s, nghỉ chạm 0,6 s, rời chuột 0,35 s).
// Chạy: PW_PORT=5383 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/item_slots_103.spec.ts ; ảnh: SHOTS=<thư mục>.
// Ca 4-2-2 cần OLD102_SRC=<thư mục nguồn v1.0.2> (dựng như coop_mine_103.spec.ts); thiếu thì ca đó BỎ QUA (không đạt).
import { spawn, type ChildProcess } from 'node:child_process';
import { devices, expect, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate, waitForMaze } from './helpers';
import { closeAll, create, join, player, relay, shot, startRelay, stopRelay, type P } from './lobby102';

/* eslint-disable @typescript-eslint/no-explicit-any */
const E = ['touch-potion', 'touch-lantern'] as const;
const NAMES = ['hp', 'mana', 'lantern', 'wind_boots', 'bubble_shield'] as const;
const ITEMS = ['hp_potion', 'mana_potion', 'lantern', 'wind_boots', 'bubble_shield'] as const;
type Item = (typeof ITEMS)[number];
type Slot = 0 | 1;
const pickId = (it: Item) => `touch-potion-pick-${it.replace('_potion', '')}`;
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;

test.use({ trace: 'off', video: 'off' });
test.beforeEach(() => test.setTimeout(420_000));
const slow = expect.configure({ timeout: 60_000 });

interface Start { vp?: { width: number; height: number }; touch?: boolean; query?: string; name?: string; pad?: boolean; reducedMotion?: boolean }

async function start(browser: Browser, o: Start = {}) {
  const vp = o.vp ?? { width: 667, height: 375 };
  const touch = o.touch ?? true;
  const ctx = await browser.newContext({
    ...(touch ? { ...IPAD, screen: vp, isMobile: true, hasTouch: true } : {}),
    baseURL: test.info().project.use.baseURL,
    viewport: vp,
    deviceScaleFactor: 1,
    reducedMotion: o.reducedMotion ? 'reduce' : 'no-preference',
  });
  await ctx.addInitScript((ids) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  if (o.pad) await ctx.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as any).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?res=1${o.query ?? ''}`);
  await page.getByTestId('register-name').fill(o.name ?? 'Kem');
  await submitCreate(page);
  await ready(page);
  return { ctx, page, errors };
}
async function ready(page: Page) {
  await waitForMaze(page);
  await page.waitForFunction(() => window.__mca!.maze()!.world.time > 1500, null, { timeout: 60_000 });
  await slow(page.getByTestId(E[1])).toHaveAttribute('data-item', /.+/);
}

const quiet = (p: Page) => p.evaluate(() => void ((window.__mca!.maze() as any).world.enemies.length = 0));
const qty = (p: Page, it: Item) =>
  p.evaluate((id) => { const app = window.__mca!.app as any; return (app.service.view(app.store.get().charId)?.stacks.get(`use:${id}`)?.qty ?? 0) as number; }, it);
/** Đặt đúng `n` món (cấp thêm hoặc dùng bớt bằng lệnh kho, không qua luật trong ván). */
async function setQty(p: Page, want: Partial<Record<Item, number>>) {
  await p.evaluate(async (w) => {
    const app = window.__mca!.app as any;
    const charId = app.store.get().charId;
    const have = (id: string) => (app.service.view(charId)?.stacks.get(`use:${id}`)?.qty ?? 0) as number;
    for (const [id, n] of Object.entries(w)) {
      for (let i = 0; i < 200 && have(id) > n!; i++) await app.cmd('inventory.useConsumable', { consumableId: id });
      if (have(id) < n!) await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), stacks: { [`use:${id}`]: n! - have(id) } });
    }
  }, want);
  for (const [id, n] of Object.entries(want)) await slow.poll(() => qty(p, id as Item)).toBe(n);
}
const hurt = (p: Page) => p.evaluate(() => { const h = (window.__mca!.maze() as any).world.hero; h.hp = Math.max(1, Math.floor(h.maxHp * 0.2)); h.mana = Math.floor(h.maxMana * 0.1); });
const items = (p: Page) => p.evaluate((ids) => ids.map((id) => (document.querySelector(`[data-testid="${id}"]`) as HTMLElement).dataset['item']), [...E]);
const pickBox = (p: Page) => p.getByTestId('touch-potion-pick');

/** Sự kiện con trỏ cảm ứng tổng hợp lên một nút (không phụ thuộc độ trễ của ngón CDP khi máy tải). */
const pointer = (p: Page, id: string, type: 'pointerdown' | 'pointerup', pointerId = 7) =>
  p.evaluate(([i, t, n]) => {
    const el = document.querySelector(`[data-testid="${i}"]`) as HTMLElement;
    const r = el.getBoundingClientRect();
    el.dispatchEvent(new PointerEvent(t as string, { pointerId: n as number, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  }, [id, type, pointerId] as const);
/** Chạm (xuống + nhấc trong cùng một khung) lần lượt các nút. */
const taps = (p: Page, ids: string[]) =>
  p.evaluate((list) => {
    list.forEach((id, n) => {
      const el = document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
      const r = el.getBoundingClientRect();
      const o = { pointerId: 20 + n, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      el.dispatchEvent(new PointerEvent('pointerdown', o));
      el.dispatchEvent(new PointerEvent('pointerup', o));
    });
  }, ids);
/** Giữ ô cho tới khi bảng mở rồi nhấc. */
async function holdOpen(p: Page, i: Slot) {
  await pointer(p, E[i], 'pointerdown');
  await slow(pickBox(p)).toBeVisible();
  await pointer(p, E[i], 'pointerup');
}
async function choose(p: Page, i: Slot, it: Item) {
  await holdOpen(p, i);
  await p.getByTestId(pickId(it)).click();
  await slow(pickBox(p)).toBeHidden();
  await slow(p.getByTestId(E[i])).toHaveAttribute('data-item', it);
}
/** Đóng bảng bằng một chạm ra ngoài. */
async function closeOutside(p: Page) {
  await p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 30, pointerType: 'touch', bubbles: true })));
  await slow(pickBox(p)).toBeHidden();
}

// --- bàn phím: sự kiện tổng hợp; xuống + lên trong cùng một khung = «bấm», không thành «giữ» khi máy giật.
const KEY = { h: 72, u: 85, left: 37, right: 39 } as const;
const keyEv = (p: Page, type: 'keydown' | 'keyup', code: number) => p.evaluate(([t, c]) => void window.dispatchEvent(new KeyboardEvent(t as string, { keyCode: c as number, bubbles: true } as KeyboardEventInit)), [type, code] as const);
const tapKey = (p: Page, code: number) =>
  p.evaluate((c) => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { keyCode: c, bubbles: true } as KeyboardEventInit)); }, code);
async function holdKey(p: Page, code: number) {
  await keyEv(p, 'keydown', code);
  await slow(pickBox(p)).toBeVisible();
}

// --- tay cầm giả
const PAD = { l1: 4, l2: 6, left: 14, right: 15 } as const;
const frames = (p: Page, n = 2) => p.evaluate(async (k) => { for (let i = 0; i < k; i++) await new Promise((r) => requestAnimationFrame(r)); }, n);
async function press(p: Page, b: number, on: boolean) {
  await p.evaluate(([k, v]) => { const x = (window as any).__pad.buttons[k as number]; x.pressed = v; x.value = v ? 1 : 0; }, [b, on] as const);
  await frames(p);
}
const tapPad = async (p: Page, b: number) => { await press(p, b, true); await press(p, b, false); };
async function plugPad(p: Page) {
  await p.evaluate(() => ((window as any).__pad.connected = true));
  await slow(p.getByTestId('touch-controls')).toHaveAttribute('data-mode', 'pad');
}

const cooling = (p: Page) => p.evaluate((ids) => ids.map((id) => document.querySelector(`[data-testid="${id}"]`)!.classList.contains('cooling')), [...E]);
const resetCd = (p: Page) => p.evaluate(() => void (window.__mca!.maze() as any).potionCd.clear());

type R = { x: number; y: number; w: number; h: number };
const overlap = (a: R, b: R) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const rects = (p: Page, ids: string[]) =>
  p.evaluate((list) => Object.fromEntries(list.map((id) => {
    const el = document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    const r = el?.getBoundingClientRect();
    return [id, r && r.width ? { x: r.x, y: r.y, w: r.width, h: r.height } : null];
  })), ids) as Promise<Record<string, R | null>>;

/** Bảng: đúng 5 món theo thứ tự, số đúng, món 0 mờ, món đang gắn được đánh dấu. */
async function checkPick(p: Page, i: Slot) {
  await slow(pickBox(p)).toBeVisible();
  const got = await p.locator('[data-testid^="touch-potion-pick-"]').evaluateAll((els) => els.map((e) => ({ id: (e as HTMLElement).dataset['testid'], n: e.querySelector('.tb-badge')!.textContent, dim: e.classList.contains('dim'), on: e.classList.contains('on') })));
  expect(got.map((g) => g.id)).toEqual(NAMES.map((n) => `touch-potion-pick-${n}`));
  const cur = (await items(p))[i];
  for (const [k, it] of ITEMS.entries()) {
    const n = await qty(p, it);
    expect(got[k], it).toEqual({ id: pickId(it), n: String(n), dim: n === 0, on: it === cur });
  }
}

test.describe('một máy', () => {
  test('TC-103V-1-1-1: nhân vật mới → ô 1 máu, ô 2 năng lượng, mỗi ô 1 hình + 1 số, không chữ', async ({ browser }) => {
    const { ctx, page, errors } = await start(browser);
    await setQty(page, { hp_potion: 2, mana_potion: 2 });
    await slow.poll(() => items(page)).toEqual(['hp_potion', 'mana_potion']);
    for (const id of E) {
      const b = page.getByTestId(id);
      await expect(b).toBeVisible();
      await slow(b.locator('.tb-badge')).toHaveText('2');
      await expect(b.locator('.tb-key .icon:not(.ph)')).toHaveCount(1);
      expect(await b.innerText(), id).not.toMatch(/Máu|Năng lượng/i);
    }
    await shot(page, 'vp-1-1-1');
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test('TC-103V-1-3-1: cả hai món số 0 → mờ, vẫn hiện; chạm / H U / L2 L1 không trừ, không lỗi; bảng vẫn mở', async ({ browser }) => {
    const { ctx, page, errors } = await start(browser, { pad: true });
    await quiet(page);
    await setQty(page, { hp_potion: 0, mana_potion: 0 });
    await hurt(page);
    for (const id of E) {
      await slow(page.getByTestId(id)).toHaveClass(/dim/);
      await expect(page.getByTestId(id).locator('.tb-badge')).toHaveText('0');
      await expect(page.getByTestId(id)).toBeVisible();
    }
    await taps(page, [...E]);
    await tapKey(page, KEY.h);
    await tapKey(page, KEY.u);
    await frames(page, 4);
    await plugPad(page);
    await tapPad(page, PAD.l2);
    await tapPad(page, PAD.l1);
    for (const it of ['hp_potion', 'mana_potion'] as const) expect(await qty(page, it)).toBe(0);
    expect(await cooling(page)).toEqual([false, false]);
    await page.waitForTimeout(700); // nghỉ chạm 0,6 s của nút
    await holdOpen(page, 0);
    await checkPick(page, 0);
    await shot(page, 'vp-1-3-1');
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test('TC-103V-1-4-1: máu + khiên, bấm liền hai ô → cả hai tác dụng, mỗi món trừ 1', async ({ browser }) => {
    const { ctx, page } = await start(browser);
    await quiet(page);
    await setQty(page, { hp_potion: 2, bubble_shield: 2 });
    await choose(page, 1, 'bubble_shield');
    await hurt(page);
    const hp = await page.evaluate(() => window.__mca!.maze()!.world.hero.hp);
    await taps(page, [...E]);
    await slow.poll(() => qty(page, 'hp_potion')).toBe(1);
    await slow.poll(() => qty(page, 'bubble_shield')).toBe(1);
    expect(await page.evaluate(() => window.__mca!.maze()!.world.hero.hp)).toBeGreaterThan(hp);
    await ctx.close();
  });

  test('TC-103V-1-4-2: đèn + năng lượng ở màn tối, hai ngón liền nhau → nhìn xa hơn và hồi mana, mỗi món trừ 1', async ({ browser }) => {
    const { ctx, page } = await start(browser);
    await page.evaluate(async () => { const app = window.__mca!.app as any; await app.play(app.store.get().charId, 'gen:crystal_mine:vp142'); });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:crystal_mine:vp142', null, { timeout: 90_000 });
    await ready(page);
    await quiet(page);
    await setQty(page, { lantern: 2, mana_potion: 2 });
    await choose(page, 0, 'lantern');
    await hurt(page);
    const before = await page.evaluate(() => { const w = window.__mca!.maze()!.world as any; return { v: w.visionRadius as number, m: w.hero.mana as number }; });
    await taps(page, [...E]);
    await slow.poll(() => qty(page, 'lantern')).toBe(1);
    await slow.poll(() => qty(page, 'mana_potion')).toBe(1);
    await slow.poll(() => page.evaluate(() => (window.__mca!.maze()!.world as any).visionRadius as number)).toBeGreaterThan(before.v);
    expect(await page.evaluate(() => window.__mca!.maze()!.world.hero.mana)).toBeGreaterThan(before.m);
    await ctx.close();
  });

  test('TC-103V-1-5-6: ô 1 bình đang hồi → ô 2 khiên dùng bình thường, không có vòng hồi', async ({ browser }) => {
    const { ctx, page } = await start(browser);
    await quiet(page);
    await setQty(page, { hp_potion: 2, bubble_shield: 2 });
    await choose(page, 1, 'bubble_shield');
    await hurt(page);
    await taps(page, [E[0]]);
    await slow.poll(() => cooling(page)).toEqual([true, false]);
    await taps(page, [E[1]]);
    await slow.poll(() => qty(page, 'bubble_shield')).toBe(1);
    expect(await cooling(page)).toEqual([true, false]);
    await ctx.close();
  });

  test('TC-103V-2-1-1: chuột rê ô 1 rồi ô 2 → bảng 5 món đúng số, mờ, đánh dấu', async ({ browser }) => {
    const { ctx, page } = await start(browser, { touch: false, vp: { width: 1280, height: 720 } });
    await setQty(page, { hp_potion: 2, mana_potion: 1, lantern: 1, wind_boots: 0, bubble_shield: 0 });
    for (const i of [0, 1] as const) {
      await page.getByTestId(E[i]).hover();
      await checkPick(page, i);
      await shot(page, `vp-2-1-1-o${i + 1}`);
      await page.mouse.move(5, 5);
      await slow(pickBox(page)).toBeHidden();
    }
    await ctx.close();
  });

  test('TC-103V-2-1-2: cảm ứng giữ ô 1 rồi ô 2 → bảng như trên, giữ không dùng món', async ({ browser }) => {
    const { ctx, page } = await start(browser);
    await quiet(page);
    await setQty(page, { hp_potion: 2, mana_potion: 2 });
    await hurt(page);
    for (const i of [0, 1] as const) {
      await holdOpen(page, i);
      await checkPick(page, i);
      await closeOutside(page);
    }
    expect([await qty(page, 'hp_potion'), await qty(page, 'mana_potion')]).toEqual([2, 2]);
    await ctx.close();
  });

  test('TC-103V-2-1-3: giữ phím H rồi U → bảng như trên', async ({ browser }) => {
    const { ctx, page } = await start(browser, { touch: false, vp: { width: 1280, height: 720 } });
    await quiet(page);
    await setQty(page, { hp_potion: 2, mana_potion: 2 });
    await hurt(page);
    for (const [i, code] of [[0, KEY.h], [1, KEY.u]] as const) {
      await holdKey(page, code);
      await checkPick(page, i);
      await keyEv(page, 'keyup', code);
      await slow(pickBox(page)).toBeHidden();
    }
    expect([await qty(page, 'hp_potion'), await qty(page, 'mana_potion')]).toEqual([2, 2]);
    await ctx.close();
  });

  test('TC-103V-2-1-4: tay cầm giữ L2 rồi L1 → bảng như trên', async ({ browser }) => {
    const { ctx, page } = await start(browser, { pad: true });
    await quiet(page);
    await setQty(page, { hp_potion: 2, mana_potion: 2 });
    await hurt(page);
    await plugPad(page);
    for (const [i, b] of [[0, PAD.l2], [1, PAD.l1]] as const) {
      await press(page, b, true);
      await checkPick(page, i);
      await press(page, b, false);
      await slow(pickBox(page)).toBeHidden();
    }
    expect([await qty(page, 'hp_potion'), await qty(page, 'mana_potion')]).toEqual([2, 2]);
    await ctx.close();
  });

  test('TC-103V-2-2-1: cả món số 0, chọn bằng chạm, chuột, phím ← →, D-pad → đổi ngay, đóng bảng, không trừ', async ({ browser }) => {
    const { ctx, page, errors } = await start(browser, { pad: true });
    await quiet(page);
    await setQty(page, { hp_potion: 0, mana_potion: 0, lantern: 0, wind_boots: 0, bubble_shield: 0 });
    const e1 = page.getByTestId(E[0]);
    await holdOpen(page, 0); // chạm
    await page.getByTestId(pickId('wind_boots')).tap();
    await slow(e1).toHaveAttribute('data-item', 'wind_boots');
    await expect(pickBox(page)).toBeHidden();
    await e1.hover(); // chuột
    await page.getByTestId(pickId('bubble_shield')).click();
    await slow(e1).toHaveAttribute('data-item', 'bubble_shield');
    await expect(pickBox(page)).toBeHidden();
    await page.mouse.move(5, 5);
    await holdKey(page, KEY.h); // phím: từ khiên, ← một nấc là giày
    await tapKey(page, KEY.left);
    await slow(page.getByTestId(pickId('wind_boots'))).toHaveClass(/cur/);
    await keyEv(page, 'keyup', KEY.h);
    await slow(e1).toHaveAttribute('data-item', 'wind_boots');
    await expect(pickBox(page)).toBeHidden();
    await plugPad(page); // tay cầm: D-pad → một nấc là khiên
    await press(page, PAD.l2, true);
    await slow(pickBox(page)).toBeVisible();
    await tapPad(page, PAD.right);
    await slow(page.getByTestId(pickId('bubble_shield'))).toHaveClass(/cur/);
    await press(page, PAD.l2, false);
    await slow(e1).toHaveAttribute('data-item', 'bubble_shield');
    await expect(pickBox(page)).toBeHidden();
    await expect(e1.locator('.tb-badge')).toHaveText('0');
    for (const it of ITEMS) expect(await qty(page, it), it).toBe(0);
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test('TC-103V-2-3-2: đèn ở ô 2, chọn đèn ở ô 1 → hai hình đổi chỗ', async ({ browser }) => {
    const { ctx, page } = await start(browser);
    await choose(page, 1, 'lantern');
    const frame = (i: Slot) => page.getByTestId(E[i]).locator('.tb-key').innerHTML();
    const [a, b] = [await frame(0), await frame(1)];
    await choose(page, 0, 'lantern');
    await slow.poll(() => items(page)).toEqual(['lantern', 'hp_potion']);
    expect([await frame(0), await frame(1)]).toEqual([b, a]);
    await ctx.close();
  });

  test('TC-103V-2-4-2: chạm, phím, tay cầm: nhả sớm dùng đúng một, giữ thì không dùng, bấm dồn chỉ một', async ({ browser }) => {
    const { ctx, page } = await start(browser, { pad: true });
    await quiet(page);
    await setQty(page, { hp_potion: 9 });
    let left = 9;
    const ways: [string, () => Promise<unknown>, () => Promise<unknown>][] = [
      ['chạm', () => taps(page, [E[0]]), async () => { await holdOpen(page, 0); await closeOutside(page); }],
      ['phím', () => tapKey(page, KEY.h), async () => { await holdKey(page, KEY.h); await keyEv(page, 'keyup', KEY.h); }],
      ['tay cầm', () => tapPad(page, PAD.l2), async () => { await press(page, PAD.l2, true); await slow(pickBox(page)).toBeVisible(); await press(page, PAD.l2, false); }],
    ];
    for (const [how, short, long] of ways) {
      if (how === 'tay cầm') await plugPad(page);
      await hurt(page);
      await resetCd(page);
      await page.waitForTimeout(700); // nghỉ chạm 0,6 s của nút
      await short();
      await slow.poll(() => qty(page, 'hp_potion'), how).toBe(--left);
      await hurt(page);
      await resetCd(page);
      await page.waitForTimeout(700);
      await long();
      await slow(pickBox(page)).toBeHidden();
      await frames(page, 4);
      expect(await qty(page, 'hp_potion'), `${how}: giữ không dùng`).toBe(left);
    }
    // Hai lần chạm cách nhau 0,2 s (bỏ lượt chờ ở giữa để chỉ còn cửa nghỉ chạm của nút chặn).
    await hurt(page);
    await resetCd(page);
    await page.waitForTimeout(700);
    await page.evaluate((id) => {
      const el = document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
      const r = el.getBoundingClientRect();
      const o = { pointerId: 40, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      const tap = () => { el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); };
      tap();
      const t = performance.now();
      while (performance.now() - t < 200);
      (window.__mca!.maze() as any).potionCd.clear();
      tap();
    }, E[0]);
    await slow.poll(() => qty(page, 'hp_potion')).toBe(left - 1);
    await frames(page, 6);
    expect(await qty(page, 'hp_potion'), 'bấm dồn').toBe(left - 1);
    await ctx.close();
  });

  test('TC-103V-2-5-1: bảng mở (chuột / giữ chạm / phím), ván vẫn chạy, quái đánh, bé đi và đánh; ← → chỉ chọn món', async ({ browser }) => {
    const { ctx, page } = await start(browser, { vp: { width: 932, height: 430 } });
    const hero = () => page.evaluate(() => { const w = window.__mca!.maze()!.world as any; return { x: w.hero.pos.x as number, y: w.hero.pos.y as number, hp: w.hero.hp as number, t: w.time as number }; });
    // Giữ một con quái sát bé, giữ máu đủ để không ngã.
    const near = () => page.evaluate(() => { const w = window.__mca!.maze()!.world as any; const h = w.hero; h.hp = h.maxHp; h.iframesUntil = 0; const e = w.enemies.find((x: any) => x.alive); e.pos.x = h.pos.x + 36; e.pos.y = h.pos.y; e.hp = e.maxHp; h.setFacing(1, 0); });
    const opens: [string, () => Promise<unknown>][] = [
      ['chuột', () => page.getByTestId(E[0]).hover()],
      ['giữ chạm', () => holdOpen(page, 0)],
      ['phím', () => holdKey(page, KEY.h)],
    ];
    for (const [how, open] of opens) {
      await open();
      await slow(pickBox(page)).toBeVisible();
      await near();
      const before = await hero();
      await page.waitForFunction((t) => (window.__mca!.maze()!.world as any).time >= t, before.t + 5000, { timeout: 120_000 });
      expect((await hero()).hp, `${how}: quái đánh`).toBeLessThan(before.hp);
      // J: quái sát bên mất máu.
      await near();
      await page.keyboard.down('j');
      await slow.poll(() => page.evaluate(() => (window.__mca!.maze()!.world as any).enemies.some((e: any) => e.hp < e.maxHp)), `${how}: bé đánh được`).toBe(true);
      await page.keyboard.up('j');
      await quietKeepOne(page);
      // WASD đi được (thử cả bốn hướng, có hướng là tường).
      const at = await hero();
      for (const k of ['a', 'd', 'w', 's']) {
        await page.keyboard.down(k);
        await frames(page, 10);
        await page.keyboard.up(k);
        const now = await hero();
        if (Math.hypot(now.x - at.x, now.y - at.y) > 4) break;
      }
      const moved = await hero();
      expect(Math.hypot(moved.x - at.x, moved.y - at.y), `${how}: bé đi được`).toBeGreaterThan(4);
      await expect(pickBox(page), `${how}: bảng còn mở`).toBeVisible();
      if (how === 'phím') {
        const p0 = await hero();
        await tapKeyHeld(page, KEY.right);
        const p1 = await hero();
        expect(Math.hypot(p1.x - p0.x, p1.y - p0.y), '→ không làm bé đi').toBeLessThan(1);
        await slow(page.getByTestId(pickId('mana_potion'))).toHaveClass(/cur/);
        await keyEv(page, 'keyup', KEY.h);
        await slow.poll(() => items(page)).toEqual(['mana_potion', 'hp_potion']);
      } else {
        await page.mouse.move(5, 5);
        if (await pickBox(page).isVisible()) await closeOutside(page);
      }
    }
    await ctx.close();
  });

  test('TC-103V-2-5-2: tay cầm, bảng mở: cần trái vẫn đi; D-pad ← → chỉ đổi món', async ({ browser }) => {
    const { ctx, page } = await start(browser, { pad: true });
    await quiet(page);
    await plugPad(page);
    const pos = () => page.evaluate(() => { const h = window.__mca!.maze()!.world.hero; return { x: h.pos.x, y: h.pos.y }; });
    await press(page, PAD.l2, true);
    await slow(pickBox(page)).toBeVisible();
    const at = await pos();
    for (const axes of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      await page.evaluate((a) => ((window as any).__pad.axes = [a[0], a[1], 0, 0]), axes);
      await frames(page, 10);
      const now = await pos();
      if (Math.hypot(now.x - at.x, now.y - at.y) > 4) break;
    }
    await page.evaluate(() => ((window as any).__pad.axes = [0, 0, 0, 0]));
    const moved = await pos();
    expect(Math.hypot(moved.x - at.x, moved.y - at.y), 'cần trái đi được').toBeGreaterThan(4);
    await frames(page, 4);
    const p0 = await pos();
    await press(page, PAD.right, true);
    await frames(page, 10);
    await press(page, PAD.right, false);
    const p1 = await pos();
    expect(Math.hypot(p1.x - p0.x, p1.y - p0.y), 'D-pad không làm bé đi').toBeLessThan(1);
    await slow(page.getByTestId(pickId('mana_potion'))).toHaveClass(/cur/);
    await press(page, PAD.l2, false);
    await slow.poll(() => items(page)).toEqual(['mana_potion', 'hp_potion']);
    await ctx.close();
  });

  test('TC-103V-2-6-1: chạm ra ngoài / rời chuột / Balo / Tạm dừng / bé ngã đều đóng bảng, không đổi, không dùng', async ({ browser }) => {
    const { ctx, page } = await start(browser);
    await quiet(page);
    await setQty(page, { hp_potion: 2, mana_potion: 2 });
    const same = async (how: string) => {
      await slow(pickBox(page), how).toBeHidden();
      expect(await items(page), how).toEqual(['hp_potion', 'mana_potion']);
      expect([await qty(page, 'hp_potion'), await qty(page, 'mana_potion')], how).toEqual([2, 2]);
    };
    await holdOpen(page, 0);
    await closeOutside(page);
    await same('chạm ra ngoài');
    await page.getByTestId(E[0]).hover();
    await slow(pickBox(page)).toBeVisible();
    await page.mouse.move(5, 5);
    await same('rời chuột');
    for (const [how, openIt, closeIt] of [['Balo', 'touch-bag', 'base-close'], ['Tạm dừng', 'touch-pause', 'resume']] as const) {
      await hurt(page);
      await holdOpen(page, 0);
      await taps(page, [openIt]);
      await slow(page.getByTestId(closeIt)).toBeVisible();
      await same(how);
      await page.getByTestId(closeIt).click();
      await slow(page.getByTestId(E[0])).toBeVisible();
    }
    await holdOpen(page, 0);
    await page.evaluate(() => { const w = window.__mca!.maze()!.world as any; w.hero.iframesUntil = 0; w.hero.starShieldUntil = 0; w.damageHero(1e9, { x: w.hero.pos.x, y: w.hero.pos.y + 1 }, 0, w.hero); });
    await slow(pickBox(page), 'bé ngã').toBeHidden();
    expect([await qty(page, 'hp_potion'), await qty(page, 'mana_potion')]).toEqual([2, 2]);
    await ctx.close();
  });

  const SIZES: [string, { width: number; height: number }][] = [
    ['3-1-1', { width: 667, height: 375 }],
    ['3-1-2', { width: 932, height: 430 }],
    ['3-1-3', { width: 1024, height: 768 }],
    ['3-1-3', { width: 1180, height: 820 }],
  ];
  for (const [tc, vp] of SIZES)
    test(`TC-103V-${tc}: ${vp.width}×${vp.height} + vùng an toàn, hai tay: ô ≥ 52 px, không đè nút, bảng trọn màn`, async ({ browser }) => {
      const { ctx, page } = await start(browser, { vp, query: '&sa=0,44,21,44' });
      await page.evaluate(async () => { const app = window.__mca!.app as any; app.updateSettings({ cheats: true }); await app.runCheat('level 15'); });
      await quiet(page);
      const others = ['touch-j', 'touch-k', 'touch-l', 'touch-space', 'touch-e', 'touch-help', 'touch-bag', 'touch-pause'];
      const noCover = ['touch-j', 'touch-k', 'touch-l', 'touch-space', 'touch-e'];
      for (const lefty of [false, true]) {
        const tag = `${vp.width}${lefty ? '-trai' : ''}`;
        await page.evaluate((l) => (window.__mca!.app as any).updateSettings({ touchLefty: l }), lefty);
        await ready(page);
        await quiet(page);
        await slow.poll(async () => { const r = (await rects(page, [E[0]]))[E[0]]; return !!r && (r.x + r.w / 2 < vp.width / 2) === lefty; }, tag).toBe(true);
        const r = await rects(page, [...E, ...others]);
        for (const id of ['touch-j', 'touch-k', 'touch-l', 'touch-space', 'touch-bag', 'touch-pause']) expect(r[id], `${tag} thiếu ${id}`).not.toBeNull();
        for (const id of E) {
          expect(Math.min(r[id]!.w, r[id]!.h), `${tag} ${id}`).toBeGreaterThanOrEqual(52);
          for (const o of [...others, ...E]) if (o !== id && r[o]) expect(overlap(r[id]!, r[o]!), `${tag}: ${id} đè ${o}`).toBe(false);
        }
        // PD-1199: vùng nhận cần trong suốt không tính; chỉ vòng cần đang vẽ, và phải đang được vẽ lúc đo.
        const rings = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.tj-hint, .tj-base')].map((e) => e.getBoundingClientRect()).filter((q) => q.width).map((q) => ({ x: q.x, y: q.y, w: q.width, h: q.height })));
        expect(rings.length, `${tag}: vòng cần đang được vẽ`).toBeGreaterThan(0);
        for (const id of E) for (const q of rings) expect(overlap(r[id]!, q), `${tag}: ${id} đè vòng cần`).toBe(false);
        for (const i of [0, 1] as const) {
          await holdOpen(page, i);
          const box = (await rects(page, ['touch-potion-pick']))['touch-potion-pick']!;
          expect(box.x, tag).toBeGreaterThanOrEqual(0);
          expect(box.y, tag).toBeGreaterThanOrEqual(0);
          expect(box.x + box.w, tag).toBeLessThanOrEqual(vp.width);
          expect(box.y + box.h, tag).toBeLessThanOrEqual(vp.height);
          for (const o of noCover) if (r[o]) expect(overlap(box, r[o]!), `${tag}: bảng ô ${i + 1} đè ${o}`).toBe(false);
          await shot(page, `vp-${tc}-${tag}-o${i + 1}`);
          await closeOutside(page);
        }
        expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), `${tag}: không cuộn`).toBe(true);
      }
      await ctx.close();
    });

  test('TC-103V-3-2-1: máy tính không cảm ứng ghi H, U; cắm tay cầm ghi L2, L1; bấm và rê được', async ({ browser }) => {
    const { ctx, page } = await start(browser, { touch: false, pad: true, vp: { width: 1280, height: 720 } });
    await quiet(page);
    await setQty(page, { hp_potion: 2 });
    const key = (i: Slot) => page.getByTestId(E[i]).locator('.tb-kb');
    await slow(key(0)).toHaveText('H');
    await expect(key(1)).toHaveText('U');
    await hurt(page);
    await page.getByTestId(E[0]).click();
    await slow.poll(() => qty(page, 'hp_potion')).toBe(1);
    await page.mouse.move(5, 5);
    await page.getByTestId(E[1]).hover();
    await slow(pickBox(page)).toBeVisible();
    await page.mouse.move(5, 5);
    await shot(page, 'vp-3-2-1-phim');
    await plugPad(page);
    await slow(key(0)).toHaveText('L2');
    await expect(key(1)).toHaveText('L1');
    await ctx.close();
  });

  test('TC-103V-3-4-1: giảm chuyển động → bảng hiện / tắt thẳng, hai khung cách 0,1 s giống nhau', async ({ browser }) => {
    const { ctx, page } = await start(browser, { reducedMotion: true });
    await quiet(page);
    await holdOpen(page, 0);
    const moving = () => pickBox(page).evaluate((b) => [b, ...b.querySelectorAll('*')].flatMap((e) => e.getAnimations()).filter((a) => a.playState === 'running').length);
    expect(await moving()).toBe(0);
    const one = await pickBox(page).screenshot({ animations: 'allow' });
    await page.waitForTimeout(100); // đúng khoảng cách hai khung của ca
    const two = await pickBox(page).screenshot({ animations: 'allow' });
    expect(one.equals(two), 'hai khung giống nhau').toBe(true);
    await closeOutside(page);
    await ctx.close();
  });

  test('TC-103V-4-1-2: hai nhân vật cùng máy, tải lại và đổi qua lại → mỗi bé đúng hai món đã chọn', async ({ browser }) => {
    const { ctx, page } = await start(browser, { name: 'Bơ' });
    await choose(page, 0, 'lantern');
    await choose(page, 1, 'bubble_shield');
    await page.evaluate(async () => {
      const app = window.__mca!.app as any;
      const c = await app.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'female' });
      await app.play(c.id, 'gen:forest:vp412');
    });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:vp412', null, { timeout: 90_000 });
    await ready(page);
    await slow.poll(() => items(page)).toEqual(['hp_potion', 'mana_potion']);
    await choose(page, 0, 'wind_boots');
    for (const [name, want] of [['Bơ', ['lantern', 'bubble_shield']], ['Sữa', ['wind_boots', 'mana_potion']], ['Bơ', ['lantern', 'bubble_shield']]] as const) {
      await page.reload();
      await page.getByTestId('continue').filter({ hasText: name }).click();
      await ready(page);
      await slow.poll(() => items(page), name).toEqual(want);
    }
    await ctx.close();
  });

  const BANNED: [string, string][] = [
    ['đua', 'race:forest:1'],
    ['xe mỏ một mình', 'race:crystal_mine:1|t=cart'],
    ['đố vui', 'quiz:forest:vp441'],
    ['phòng thử', 'practice'],
  ];
  for (const [how, level] of BANNED)
    test(`TC-103V-4-4-1: ${how} — hai ô cùng ẩn hoặc cùng không dùng được (H, U, L2, L1, chạm)`, async ({ browser }) => {
      const { ctx, page } = await start(browser, { pad: true });
      await setQty(page, { hp_potion: 2, mana_potion: 2 });
      await page.evaluate(async (l) => { const app = window.__mca!.app as any; await app.play(app.store.get().charId, l); }, level);
      await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, level, { timeout: 90_000 });
      await page.waitForFunction(() => window.__mca!.maze()!.world.time > 1500, null, { timeout: 60_000 });
      await quiet(page);
      await hurt(page);
      const shown = [await page.getByTestId(E[0]).isVisible(), await page.getByTestId(E[1]).isVisible()];
      expect(shown[0], 'hai ô cùng ẩn hoặc cùng hiện').toBe(shown[1]);
      await tapKey(page, KEY.h);
      await tapKey(page, KEY.u);
      await frames(page, 4);
      if (shown[0]) await taps(page, [...E]);
      await plugPad(page);
      await tapPad(page, PAD.l2);
      await tapPad(page, PAD.l1);
      await frames(page, 6);
      await shot(page, `vp-4-4-1-${level.split(':')[0]}`);
      expect([await qty(page, 'hp_potion'), await qty(page, 'mana_potion')]).toEqual([2, 2]);
      await ctx.close();
    });

  /** Phần còn lại (0..1) của lượt hồi riêng từng loại bình. */
  const fracOf = (p: Page, kind: string) => p.evaluate((k) => (window.__mca!.maze() as any).potionCdFrac(k) as number, kind);

  test('TC-103V-1-5-1: uống máu (ô 1) rồi ngay năng lượng (ô 2): cả hai trừ 1, mỗi ô một vòng hồi riêng', async ({ browser }) => {
    const { ctx, page } = await start(browser);
    await quiet(page);
    await setQty(page, { hp_potion: 3, mana_potion: 3 });
    await hurt(page);
    await taps(page, [E[0]]);
    await slow.poll(() => cooling(page), 'chỉ ô máu hồi').toEqual([true, false]);
    await page.waitForFunction(() => (window.__mca!.maze() as any).potionCdFrac('hp_potion') < 0.9, null, { timeout: 60_000 });
    await taps(page, [E[1]]);
    await slow.poll(() => cooling(page)).toEqual([true, true]);
    expect([await qty(page, 'hp_potion'), await qty(page, 'mana_potion')]).toEqual([2, 2]);
    const [hp, mana] = [await fracOf(page, 'hp_potion'), await fracOf(page, 'mana_potion')];
    expect(mana, `vòng năng lượng đếm từ lúc uống năng lượng (máu còn ${hp}, năng lượng còn ${mana})`).toBeGreaterThan(hp);
    await shot(page, 'vp-1-5-1');
    await ctx.close();
  });

  for (const vp of [{ width: 667, height: 375 }, { width: 1280, height: 720 }]) {
    const off = async (browser: Browser) => {
      const got = await start(browser, { touch: false, vp });
      await got.page.evaluate(() => (window.__mca!.app as any).updateSettings({ touchControls: 'off' }));
      await slow(got.page.getByTestId(E[0])).toBeHidden();
      await quiet(got.page);
      return got;
    };
    test(`TC-103V-3-5-1: ${vp.width}×${vp.height}, «Nút cảm ứng: Tắt»: giữ H / U vẫn hiện bảng, ← → chọn, thả là chốt, không dùng món`, async ({ browser }) => {
      const { ctx, page } = await off(browser);
      await setQty(page, { hp_potion: 2, mana_potion: 2, lantern: 1 });
      await hurt(page);
      const real: Record<number, string> = { [KEY.h]: 'h', [KEY.u]: 'u' };
      for (const [i, code, want] of [[0, KEY.h, 'mana_potion'], [1, KEY.u, 'lantern']] as const) {
        await page.keyboard.down(real[code]!); await slow(pickBox(page)).toBeVisible();
        await checkPick(page, i);
        const from = ITEMS.indexOf((await items(page))[i] as Item);
        for (let n = 1; n <= 5; n++) { // trỏ đủ 5 món
          await page.keyboard.press('ArrowRight', { delay: 80 });
          await slow(page.getByTestId(pickId(ITEMS[(from + n) % 5]!))).toHaveClass(/cur/);
        }
        for (let n = 0; n < (ITEMS.indexOf(want) - from + 5) % 5; n++) await page.keyboard.press('ArrowRight', { delay: 80 });
        await slow(page.getByTestId(pickId(want))).toHaveClass(/cur/);
        await page.keyboard.up(real[code]!);
        await slow(pickBox(page)).toBeHidden();
        await page.keyboard.down(real[code]!); await slow(pickBox(page)).toBeVisible(); // mở lại: dấu «đang gắn» và ô trên HUD theo món mới
        await slow(page.getByTestId(pickId(want))).toHaveClass(/\bon\b/);
        await slow.poll(async () => (await items(page))[i]).toBe(want);
        await page.keyboard.up(real[code]!);
        await slow(pickBox(page)).toBeHidden();
      }
      expect([await qty(page, 'hp_potion'), await qty(page, 'mana_potion'), await qty(page, 'lantern')]).toEqual([2, 2, 1]);
      await ctx.close();
    });
    test(`TC-103V-3-5-2: ${vp.width}×${vp.height}, «Nút cảm ứng: Tắt»: nhả H ở 0,3 s dùng đúng một, không mở bảng; bật lại thì như thường`, async ({ browser }) => {
      const { ctx, page } = await off(browser);
      await setQty(page, { hp_potion: 2, mana_potion: 2 });
      await hurt(page);
      await page.evaluate(async (c) => {
        const ev = (t: string) => window.dispatchEvent(new KeyboardEvent(t, { keyCode: c, bubbles: true } as KeyboardEventInit));
        ev('keydown');
        await new Promise((r) => setTimeout(r, 300)); // ca: nhả ở 0,3 s
        ev('keyup');
      }, KEY.h);
      await slow.poll(() => qty(page, 'hp_potion')).toBe(1);
      await frames(page, 6);
      await expect(pickBox(page)).toBeHidden();
      expect(await qty(page, 'hp_potion')).toBe(1);
      await page.evaluate(() => (window.__mca!.app as any).updateSettings({ touchControls: 'on' }));
      await slow(page.getByTestId(E[0])).toBeVisible();
      await page.getByTestId(E[0]).hover();
      await checkPick(page, 0);
      await page.getByTestId(pickId('lantern')).click();
      await slow(page.getByTestId(E[0])).toHaveAttribute('data-item', 'lantern');
      await ctx.close();
    });
  }
});

/** Bỏ hết quái trừ một con, đưa con đó ra xa (còn quái cho lượt mở bảng sau). */
const quietKeepOne = (p: Page) =>
  p.evaluate(() => { const w = window.__mca!.maze()!.world as any; const e = w.enemies.find((x: any) => x.alive); w.enemies.length = 0; if (e) { e.pos.x = w.hero.pos.x + 640; e.hp = e.maxHp; w.enemies.push(e); } w.hero.hp = w.hero.maxHp; });
/** Nhấn một phím vài khung rồi nhả (đang giữ phím khác). */
async function tapKeyHeld(p: Page, code: number) {
  await keyEv(p, 'keydown', code);
  await frames(p, 10);
  await keyEv(p, 'keyup', code);
}

// ---------- nhiều máy ----------

async function inRun(p: Page) {
  await p.waitForFunction(() => !!window.__mca?.party() && window.__mca.party()!.net === 'ok' && (window.__mca.maze() as any)?.world.level.id !== 'village', undefined, { timeout: 180_000 });
  await slow(p.getByTestId(E[1])).toHaveAttribute('data-item', /.+/);
}
async function team(browser: Browser, n: number, guestBefore?: (p: Page) => Promise<unknown>) {
  const names = ['Bơ', 'Sữa', 'Kem', 'Na', 'Bí', 'Su'];
  const q = n > 3 ? '&party=6' : '';
  const ps: P[] = [];
  for (let i = 0; i < n; i++) ps.push(await player(browser, names[i]!, { query: q, before: i ? guestBefore : undefined }));
  const code = await create(ps[0]!.page);
  for (const p of ps.slice(1)) await join(p.page, code);
  await slow(ps[0]!.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false');
  await ps[0]!.page.getByTestId('lobby-start').tap();
  for (const p of ps) await inRun(p.page);
  await ps[0]!.page.evaluate(() => window.__mca!.partyCalm());
  return ps;
}
/** Máu / năng lượng của bé ở ghế `seat` do máy chủ phòng `H` giữ: hạ ở đó rồi chờ máy `P` của bé thấy. */
async function hurtSeat(H: Page, P: Page, seat: number) {
  await H.evaluate((s) => { const h = (window.__mca!.maze() as any).world.heroes[s]; h.hp = Math.max(1, Math.floor(h.maxHp * 0.2)); h.mana = Math.floor(h.maxMana * 0.1); }, seat);
  await P.waitForFunction(() => { const h = (window.__mca!.maze() as any).world.hero; return h.hp < h.maxHp; }, null, { timeout: 60_000 });
}
const kinds = (list: string[]) => new Set(list.flatMap((s) => [...s.matchAll(/"(?:k|t)":"(\w+)"/g)].map((m) => m[1]!)));

test.describe('nhiều máy', () => {
  test.beforeAll(startRelay);
  test.afterEach(closeAll);
  test.afterAll(stopRelay);
  test.beforeEach(() => test.setTimeout(900_000));

  /** Trễ khứ hồi `ms` giữa máy này và máy chuyển tiếp (gắn trước khi vào phòng). */
  const lag = (p: Page, ms: number) => p.routeWebSocket(new RegExp(`:${process.env['RELAY_PORT']}`), (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((m) => void setTimeout(() => server.send(m), ms / 2));
    server.onMessage((m) => void setTimeout(() => ws.send(m), ms / 2));
  });
  const cdOver = (p: Page) => p.waitForFunction(() => { const m = window.__mca!.maze() as any; return m.potionCdFrac('hp_potion') === 0 && m.potionCdFrac('mana_potion') === 0; }, null, { timeout: 180_000 });

  test('TC-103V-1-5-2: chủ phòng uống máu rồi năng lượng; bấm lại trong 25 s không trừ; hai vòng riêng; khách không có vòng hồi, uống được ngay', async ({ browser }) => {
    const [A, B] = (await team(browser, 2)) as [P, P];
    await setQty(A.page, { hp_potion: 2, mana_potion: 2 });
    await setQty(B.page, { hp_potion: 2 });
    await hurtSeat(A.page, A.page, 0);
    await taps(A.page, [E[0]]);
    await slow.poll(() => cooling(A.page), 'chỉ vòng máu').toEqual([true, false]);
    await taps(A.page, [E[1]]);
    await slow.poll(() => cooling(A.page)).toEqual([true, true]);
    await hurtSeat(A.page, A.page, 0);
    for (const i of [0, 1] as const) await taps(A.page, [E[i]]);
    await frames(A.page, 6);
    expect([await qty(A.page, 'hp_potion'), await qty(A.page, 'mana_potion')], 'chủ trừ đúng 1 mỗi loại').toEqual([1, 1]);
    expect(await cooling(B.page), 'khách không có vòng hồi').toEqual([false, false]);
    await hurtSeat(A.page, B.page, 1);
    await taps(B.page, [E[0]]);
    await slow.poll(() => qty(B.page, 'hp_potion'), 'khách uống được ngay').toBe(1);
  });

  for (const ms of [0, 220])
    test(`TC-103V-1-5-3: khách (trễ ${ms} ms) uống máu, năng lượng; bấm dồn mỗi ô 10 lần trong 25 s không trừ; giây 26 uống được; chủ áp đúng một lần`, async ({ browser }) => {
      const [A, B] = (await team(browser, 2, ms ? (p) => lag(p, ms) : undefined)) as [P, P];
      await setQty(B.page, { hp_potion: 3, mana_potion: 3 });
      await hurtSeat(A.page, B.page, 1);
      const drinks = () => B.sent.filter((m) => m.includes('"k":"potion"')).length;
      await taps(B.page, [E[0]]);
      await slow.poll(() => cooling(B.page), 'chỉ vòng máu').toEqual([true, false]);
      await taps(B.page, [E[1]]);
      await slow.poll(() => cooling(B.page)).toEqual([true, true]);
      for (let i = 0; i < 20; i++) {
        await hurtSeat(A.page, B.page, 1);
        await taps(B.page, [E[i % 2]!]);
      }
      await frames(B.page, 6);
      expect([await qty(B.page, 'hp_potion'), await qty(B.page, 'mana_potion')], 'mỗi loại trừ đúng 1').toEqual([2, 2]);
      expect(drinks(), 'chủ nhận đúng một lần mỗi món').toBe(2);
      await cdOver(B.page);
      await B.page.waitForTimeout(1000);
      await hurtSeat(A.page, B.page, 1);
      await taps(B.page, [E[0]]);
      await slow.poll(() => qty(B.page, 'hp_potion'), 'sau 25 s uống được').toBe(1);
      await slow.poll(drinks).toBe(3);
    });

  test('TC-103V-1-5-4: khách và chủ cùng bấm ô 1: mỗi bé một lượt chờ riêng, cả hai đều uống được', async ({ browser }) => {
    const [A, B] = (await team(browser, 2)) as [P, P];
    for (const p of [A, B]) await setQty(p.page, { hp_potion: 2 });
    await hurtSeat(A.page, A.page, 0);
    await hurtSeat(A.page, B.page, 1);
    await Promise.all([taps(A.page, [E[0]]), taps(B.page, [E[0]])]);
    for (const p of [A, B]) {
      await slow.poll(() => qty(p.page, 'hp_potion')).toBe(1);
      await slow.poll(async () => (await cooling(p.page))[0]).toBe(true);
    }
  });

  for (const n of [2, 6])
    test(`TC-103V-4-2-1: ${n} bé — một bé mở bảng, đổi, dùng; bạn không thấy bảng, không loại tin mới`, async ({ browser }) => {
      const ps = await team(browser, n);
      const [A, B] = ps as [P, P];
      await setQty(B.page, { mana_potion: 2, bubble_shield: 1 });
      // Nền: các loại tin khi chơi bình thường (đi, đánh).
      for (const p of [A, B]) for (const k of ['a', 'd', 'j']) await p.page.keyboard.press(k, { delay: 200 });
      await frames(B.page, 30);
      const base = kinds([...A.sent, ...B.sent]);
      const from = { a: A.sent.length, b: B.sent.length };
      await choose(B.page, 0, 'bubble_shield');
      for (const p of ps) if (p !== B) await expect(p.page.getByTestId('touch-potion-pick')).toBeHidden();
      await frames(B.page, 30);
      const during = kinds([...A.sent.slice(from.a), ...B.sent.slice(from.b)]);
      expect([...during].filter((k) => !base.has(k) && /pick|slot|item/i.test(k)), 'loại tin mới do đổi món').toEqual([]);
      await hurtSeat(A.page, B.page, 1);
      await taps(B.page, [E[1]]); // ô 2: bình năng lượng, đi đường đang có
      await slow.poll(() => qty(B.page, 'mana_potion')).toBe(1);
      await taps(B.page, [E[0]]);
      await slow.poll(() => qty(B.page, 'bubble_shield')).toBe(0);
      expect(ps.flatMap((p) => p.errors)).toEqual([]);
    });

  test('TC-103V-4-5-2: hai ô không gắn máu → «Giúp bạn» vẫn dùng bình hồi phục; Balo khoá trong ván đội', async ({ browser }) => {
    const [A, B] = (await team(browser, 2)) as [P, P];
    await setQty(B.page, { hp_potion: 2, mana_potion: 1, lantern: 2 });
    await choose(B.page, 0, 'lantern'); // ô 1 đèn, ô 2 năng lượng
    // Bé chủ phòng thiếu máu, đứng cạnh bé khách.
    await A.page.evaluate(() => {
      const h = (window.__mca!.maze() as any).world.heroes;
      h[0].hp = Math.max(1, Math.floor(h[0].maxHp * 0.2));
      window.__mca!.partyMove(0, Math.floor(h[1].pos.x / 64), Math.floor(h[1].pos.y / 64));
    });
    const hpA = () => A.page.evaluate(() => window.__mca!.maze()!.world.hero.hp);
    const low = await hpA();
    await slow(B.page.getByTestId('touch-help')).toHaveClass(/ready/);
    await taps(B.page, ['touch-help']);
    await slow.poll(() => qty(B.page, 'hp_potion')).toBe(1);
    await slow.poll(hpA).toBeGreaterThan(low);
    await taps(B.page, ['touch-bag']);
    // PD-1201 / K-545: trong ván đội chạm Balo chỉ hiện 🔒 — không mở, không trừ món. Phần (a) một mình chưa có bài ở đây.
    await frames(B.page, 30);
    await expect(B.page.getByTestId('bag-groups')).toHaveCount(0);
    expect([await qty(B.page, 'lantern'), await qty(B.page, 'hp_potion')]).toEqual([2, 1]);
    expect(await items(B.page)).toEqual(['lantern', 'mana_potion']);
    expect([...A.errors, ...B.errors]).toEqual([]);
  });

  test('TC-103V-4-3-1: khách, chủ phòng mất sóng; ô 1 bình, ô 2 đèn → «Chờ chủ phòng», món còn, không lượt chờ', async ({ browser }) => {
    const [A, B] = (await team(browser, 2)) as [P, P];
    await setQty(B.page, { hp_potion: 2, lantern: 2 });
    await choose(B.page, 1, 'lantern');
    await hurtSeat(A.page, B.page, 1);
    // Chủ phòng ẩn trang (như chuyển app): máy chủ đánh dấu «vắng».
    await A.page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await B.page.waitForFunction(() => !(window.__mca!.maze() as any).clientLink.hostReachable(), null, { timeout: 60_000 });
    for (const id of E) {
      await taps(B.page, [id]);
      await slow(B.page.getByText(/Chờ chủ phòng/).first()).toBeVisible();
    }
    await frames(B.page, 6);
    expect([await qty(B.page, 'hp_potion'), await qty(B.page, 'lantern')]).toEqual([2, 2]);
    expect(await cooling(B.page)).toEqual([false, false]);
    await shot(B.page, 'vp-4-3-1');
  });
});

// AC-VP-4-2 với bản 1.0.2 thật, hai chiều. Dựng thư mục: git archive v1.0.2 src index.html vite.config.ts tsconfig.json package.json tools | tar -x -C <thư mục>,
// liên kết node_modules và public vào đó.
test.describe('máy 1.0.2 thật', () => {
  const dir = process.env['OLD102_SRC'] ?? '';
  const port = 5482;
  const base = `http://localhost:${port}`;
  test.skip(!dir, 'đặt OLD102_SRC = thư mục nguồn v1.0.2');
  let vite: ChildProcess | undefined;
  test.beforeAll(async () => {
    if (!dir) return;
    await startRelay();
    vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: dir, env: { ...process.env, VITE_LAN: '1' }, stdio: 'ignore' });
    for (let i = 0; i < 240; i++) {
      if (await fetch(base).then((r) => r.ok, () => false)) return;
      await new Promise((r) => setTimeout(r, 500));
    }
    throw new Error('bản 1.0.2 không mở được');
  });
  test.afterEach(closeAll);
  test.afterAll(async () => {
    vite?.kill();
    if (dir) await stopRelay();
  });
  // Bản cũ chạy từ thư mục tạm: Vite chặn (403) tệp qua liên kết, bỏ đúng loại lỗi đó ở máy cũ.
  const own = (p: P) => p.errors.filter((e) => !e.includes('status of 403'));

  for (const oldHost of [false, true])
    test(`TC-103V-4-2-2: ${oldHost ? 'chủ phòng 1.0.2, khách bản mới' : 'chủ phòng bản mới, khách 1.0.2'} — đổi món, dùng món, chơi chung bình thường`, async ({ browser }) => {
      test.setTimeout(900_000);
      expect(relay).toBeTruthy();
      const A = await player(browser, 'Bơ', oldHost ? { base } : {});
      const B = await player(browser, 'Sữa', oldHost ? {} : { base });
      await join(B.page, await create(A.page));
      await A.page.getByTestId('lobby-start').tap();
      for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca?.party() && window.__mca.party()!.net === 'ok' && (window.__mca.maze() as any)?.world.level.id !== 'village', undefined, { timeout: 180_000 });
      await A.page.evaluate(() => window.__mca!.partyCalm());
      const neu = oldHost ? B : A;
      const old = oldHost ? A : B;
      await slow(neu.page.getByTestId(E[1])).toHaveAttribute('data-item', /.+/);
      await setQty(neu.page, { hp_potion: 2, mana_potion: 2, bubble_shield: 1 });
      await setQty(old.page, { hp_potion: 2 });
      await hurtSeat(A.page, neu.page, oldHost ? 1 : 0);
      await taps(neu.page, [E[0]]);
      await slow.poll(() => qty(neu.page, 'hp_potion')).toBe(1);
      await choose(neu.page, 1, 'bubble_shield');
      await taps(neu.page, [E[1]]);
      await slow.poll(() => qty(neu.page, 'bubble_shield')).toBe(0);
      await hurtSeat(A.page, old.page, oldHost ? 0 : 1);
      await taps(old.page, ['touch-potion']);
      await slow.poll(() => qty(old.page, 'hp_potion')).toBe(1);
      for (const p of [A, B]) expect(await p.page.evaluate(() => window.__mca!.party()?.net)).toBe('ok');
      expect([...own(neu), ...own(old)]).toEqual([]);
    });
});
