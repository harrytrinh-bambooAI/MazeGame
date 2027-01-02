// K-260101-413 · hai ô vật phẩm, luật mới (TC-103-NUT-VAT-PHAM v1.03, docs/tc-093 36ca2708):
// AC-VP-5 lượt chờ theo loại bình · AC-VP-6 món còn tác dụng không trừ, ở Làng không dùng · AC-VP-3-6, 4-4, 4-6, 4-7, 4-8.
// Bài viết từ ca. Ca trái yêu cầu thì để ĐỎ, không đổi kỳ vọng cho khớp game. Mã ca trong tên bài, bỏ «TC-103V-».
// Chạy: PW_PORT=5382 RELAY_PORT=5491 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/item_rules_103.spec.ts  (ảnh: SHOTS=<thư mục>)
/* eslint-disable @typescript-eslint/no-explicit-any */
import { devices, expect, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate, waitForMaze } from './helpers';
import { closeAll, create, join, pick, player, startRelay, stopRelay, type P } from './lobby102';

test.use({ trace: 'off', video: 'off' });
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;

const E = ['touch-potion', 'touch-lantern'] as const;
type Slot = 0 | 1;
const SHORT = { hp_potion: 'hp', mana_potion: 'mana', lantern: 'lantern', wind_boots: 'wind_boots', bubble_shield: 'bubble_shield' } as const;
type Item = keyof typeof SHORT;
const ALL = Object.keys(SHORT) as Item[];
const KEY = { h: 72, u: 85 } as const;
const slow = expect.configure({ timeout: 60_000 });

const shot = async (p: Page, name: string) => {
  if (process.env['SHOTS']) await p.screenshot({ path: `${process.env['SHOTS']}/${name}.png` });
};
const run = <T = unknown>(p: Page, body: string) => p.evaluate(`(async () => { const mca = window.__mca; const app = mca.app; const m = mca.maze(); const w = m?.world; ${body} })()`) as Promise<T>;
const until = (p: Page, expr: string, timeout = 90_000) => p.waitForFunction(`(() => { const mca = window.__mca; const app = mca?.app; const m = mca?.maze?.(); const w = m?.world; return !!(${expr}); })()`, undefined, { timeout });
const ticks = async (p: Page, ms: number) => {
  const at = await run<number>(p, 'return w.time;');
  await until(p, `w.time >= ${at + ms}`);
};
const frames = (p: Page, n = 3) => p.evaluate(async (k) => { for (let i = 0; i < k; i++) await new Promise((r) => requestAnimationFrame(r)); }, n);

const qty = (p: Page, it: Item) => run<number>(p, `return app.service.view(app.store.get().charId)?.stacks.get('use:${it}')?.qty ?? 0;`);
const all = (p: Page) => Promise.all(ALL.map((i) => qty(p, i)));
const grant = (p: Page, stacks: Partial<Record<Item, number>>) =>
  run(p, `await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: crypto.randomUUID(), stacks: ${JSON.stringify(Object.fromEntries(Object.entries(stacks).map(([k, v]) => [`use:${k}`, v])))} });`);
const hurt = (p: Page) => run(p, 'const h = w.hero; h.hp = Math.max(1, Math.floor(h.maxHp * 0.2)); h.mana = 0;');
const quiet = (p: Page) => run(p, 'w.enemies.length = 0;');
const cd = (p: Page, kind: 'hp_potion' | 'mana_potion') => run<number>(p, `return m.potionCdFrac('${kind}');`);
const clearCd = (p: Page) => run(p, 'm.potionCd.clear();');
const cooling = (p: Page, i: Slot) => p.getByTestId(E[i]).evaluate((e) => e.classList.contains('cooling'));

const pointer = (p: Page, id: string, type: 'pointerdown' | 'pointerup') =>
  p.evaluate(([i, t]) => {
    const el = document.querySelector(`[data-testid="${i}"]`) as HTMLElement;
    const r = el.getBoundingClientRect();
    el.dispatchEvent(new PointerEvent(t as string, { pointerId: 7, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  }, [id, type] as const);
/** Chạm nhanh: xuống và nhấc trong cùng một khung. */
const tap = async (p: Page, i: Slot) => {
  if (!(await p.getByTestId(E[i]).isVisible())) return void console.log(`chạm: ô ${i + 1} đang ẩn, người chơi không bấm được`);
  await p.evaluate((id) => {
    const el = document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    const r = el.getBoundingClientRect();
    const o = { pointerId: 9, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    el.dispatchEvent(new PointerEvent('pointerdown', o));
    el.dispatchEvent(new PointerEvent('pointerup', o));
  }, E[i]);
};
/** Chuột: nút đang ẩn thì không có gì để bấm (ghi log), coi như không dùng được bằng chuột. */
const click = async (p: Page, i: Slot) => {
  const b = p.getByTestId(E[i]);
  if (await b.isVisible()) await b.click();
  else console.log(`chuột: ô ${i + 1} đang ẩn, không bấm`);
};
const key = (p: Page, i: Slot) =>
  p.evaluate((c) => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { keyCode: c, bubbles: true } as KeyboardEventInit)); }, i ? KEY.u : KEY.h);
/** Tay cầm giả: nhấn và nhả trong một lượt chạy trong trang (L2 = ô 1, L1 = ô 2). */
const pad = (p: Page, i: Slot) =>
  p.evaluate(async (b) => {
    const g = (window as any).__pad;
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    if (!g.connected) { g.connected = true; await frame(); await frame(); }
    g.buttons[b] = { pressed: true, value: 1 }; g.timestamp++;
    await frame(); await frame();
    g.buttons[b] = { pressed: false, value: 0 }; g.timestamp++;
    await frame(); await frame();
  }, i ? 4 : 6);
const PRESS = { 'chạm': tap, 'chuột': click, 'phím': key, 'tay cầm': pad } as const;

/** Giữ ô cho bảng mở rồi chọn món. */
async function choose(p: Page, i: Slot, it: Item) {
  await pointer(p, E[i], 'pointerdown');
  await slow(p.getByTestId('touch-potion-pick')).toBeVisible();
  await pointer(p, E[i], 'pointerup');
  await p.getByTestId(`touch-potion-pick-${SHORT[it]}`).click();
  await slow(p.getByTestId(E[i])).toHaveAttribute('data-item', it);
  await p.waitForTimeout(700); // nút nghỉ 0,6 s sau lần chạm (giữ) vừa rồi; bấm sớm hơn thì không tính, ca «không trừ» sẽ đạt giả
}
/** Mở Balo rồi bấm «Dùng» món `it`; trả false nếu không có nút. Đóng Balo. */
async function fromBag(p: Page, it: Item) {
  await run(p, 'app.openBag();');
  await p.getByTestId('bag-groups').getByRole('button', { name: 'Vật phẩm dùng' }).click({ timeout: 60_000 });
  const use = p.getByTestId(`use-${it}`);
  const has = (await use.count()) > 0;
  if (has) await use.click();
  await frames(p);
  if ((await run<string>(p, 'return app.store.get().screen;')) !== 'playing') await p.keyboard.press('Escape');
  await until(p, `app.store.get().screen === 'playing'`);
  return has;
}

interface Start { vp?: { width: number; height: number }; query?: string; level?: string; pad?: boolean; lefty?: boolean }
async function enter(p: Page, level: string) {
  await run(p, `await app.play(app.store.get().charId, '${level}');`);
  await until(p, `w && w.level.id === '${level}' && w.time > 800`);
  await slow(p.getByTestId(E[0])).toHaveAttribute('data-item', /.+/);
}
async function start(browser: Browser, o: Start = {}) {
  const vp = o.vp ?? { width: 667, height: 375 };
  const ctx = await browser.newContext({ ...IPAD, baseURL: test.info().project.use.baseURL, viewport: vp, screen: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript(([ids, lefty]) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'], touchLefty: lefty }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, [ALL_TUTORIALS, !!o.lefty] as const);
  if (o.pad) await ctx.addInitScript(() => {
    const g = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })), timestamp: 0 };
    (window as any).__pad = g;
    navigator.getGamepads = () => [g.connected ? (g as any) : null, null, null, null];
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?res=1${o.query ?? ''}`);
  await page.getByTestId('register-name').fill('Kem');
  await submitCreate(page);
  await waitForMaze(page);
  await until(page, 'w && w.time > 800');
  await run(page, 'app.updateSettings({ cheats: true });');
  if (o.level) await enter(page, o.level);
  else await slow(page.getByTestId(E[0])).toHaveAttribute('data-item', /.+/);
  return { ctx, page, errors };
}

test.describe('một máy', () => {
  test.beforeEach(() => test.setTimeout(420_000));

  test('5-1-1 (và 1-5-1): máu và năng lượng mỗi loại 25 s riêng, cả hai thứ tự; bấm sớm không trừ và báo giây của loại đó', async ({ browser }) => {
    const { page: p, errors } = await start(browser);
    await grant(p, { hp_potion: 6, mana_potion: 6 });
    await quiet(p);
    for (const [a, b] of [[0, 1], [1, 0]] as [Slot, Slot][]) {
      const kind = (['hp_potion', 'mana_potion'] as const)[a];
      const other = (['hp_potion', 'mana_potion'] as const)[b];
      await clearCd(p);
      await hurt(p);
      const before = [await qty(p, kind), await qty(p, other)];
      const t0 = Date.now();
      await tap(p, a);
      await slow.poll(() => qty(p, kind)).toBe(before[0]! - 1);
      await slow.poll(() => cooling(p, a)).toBe(true);
      expect(await cooling(p, b), `${other} chưa uống thì không có vòng hồi`).toBe(false);
      await ticks(p, 10_000);
      await hurt(p);
      // Ghi mọi thông báo hiện ra (máy tải thì thông báo có thể tắt trước lúc bài kịp nhìn).
      await p.evaluate(() => {
        const g = window as any;
        g.__toasts = [];
        g.__obs?.disconnect();
        g.__obs = new MutationObserver(() => document.querySelectorAll('.toast').forEach((e) => g.__toasts.push(e.textContent ?? '')));
        g.__obs.observe(document.body, { subtree: true, childList: true, characterData: true });
      });
      await tap(p, a);
      const word = kind === 'hp_potion' ? 'máu' : 'năng lượng';
      await expect.poll(() => p.evaluate(() => ((window as any).__toasts as string[]).join(' | ')), { timeout: 10_000, message: 'báo số giây còn lại của loại đó' }).toMatch(new RegExp(`${word}.*\\d+ giây`, 'i'));
      expect(await qty(p, kind), `bấm lại ${kind} trong 25 s`).toBe(before[0]! - 1);
      await tap(p, b);
      await slow.poll(() => qty(p, other), `${other} uống được khi ${kind} đang chờ`).toBe(before[1]! - 1);
      await until(p, `m.potionCdFrac('${kind}') === 0`, 120_000);
      expect(Date.now() - t0, 'không hết chờ sớm hơn 23 s giờ thật').toBeGreaterThanOrEqual(23_000);
      expect(await cd(p, other), `${other} còn chờ riêng`).toBeGreaterThan(0);
      await hurt(p);
      await tap(p, a);
      await slow.poll(() => qty(p, kind)).toBe(before[0]! - 2);
    }
    await shot(p, '5-1-1');
    expect(errors).toEqual([]);
  });

  test('5-1-2: Tạm dừng và Balo 30 s không tính vào lượt chờ', async ({ browser }) => {
    const { page: p } = await start(browser);
    await grant(p, { hp_potion: 3 });
    await quiet(p);
    await hurt(p);
    await tap(p, 0);
    await slow.poll(() => cd(p, 'hp_potion')).toBeGreaterThan(0);
    await ticks(p, 10_000);
    for (const [how, open] of [['Tạm dừng', () => p.getByTestId('touch-pause').click()], ['Balo', () => p.getByTestId('touch-bag').click()]] as const) {
      await open();
      await until(p, `app.store.get().screen !== 'playing'`);
      const before = await cd(p, 'hp_potion');
      await p.waitForTimeout(30_000); // ca đòi dừng đúng 30 s
      await p.keyboard.press('Escape');
      await until(p, `app.store.get().screen === 'playing'`);
      const after = await cd(p, 'hp_potion');
      expect((before - after) * 25, `${how}: giây bị trừ khi đang dừng`).toBeLessThan(5);
    }
  });

  test('5-4-1: vòng hồi đi theo bình máu khi gỡ, chuyển ô, đổi chỗ, gắn lại', async ({ browser }) => {
    const { page: p } = await start(browser);
    await grant(p, { hp_potion: 4, bubble_shield: 2 });
    await quiet(p);
    await hurt(p);
    await tap(p, 0);
    await slow.poll(() => cooling(p, 0)).toBe(true);
    const left = await qty(p, 'hp_potion');
    const steps: [string, Slot, Item, Slot | null][] = [
      ['gỡ máu', 0, 'bubble_shield', null],
      ['gắn máu vào ô 2', 1, 'hp_potion', 1],
      ['đổi chỗ', 0, 'hp_potion', 0],
      ['chuyển lại ô 2', 1, 'hp_potion', 1],
      ['gắn lại ô 1', 0, 'hp_potion', 0],
    ];
    let last = await cd(p, 'hp_potion');
    for (const [name, slot, item, at] of steps) {
      await choose(p, slot, item);
      if (name === 'gỡ máu') await ticks(p, 3000);
      const now = await cd(p, 'hp_potion');
      expect(now, `${name}: số giây chỉ giảm`).toBeLessThanOrEqual(last);
      last = now;
      if (now === 0) break;
      if (at !== null) {
        expect(await cooling(p, at), `${name}: ô có máu có vòng hồi`).toBe(true);
        await hurt(p);
        await tap(p, at);
        await frames(p, 6);
        expect(await qty(p, 'hp_potion'), `${name}: không uống thêm`).toBe(left);
      } else expect(await cooling(p, 0), `${name}: khiên không có vòng hồi`).toBe(false);
    }
    await shot(p, '5-4-1');
  });

  test('5-4-2: máu đang chờ, dùng Bình hồi phục từ Balo không lấy thêm lượt', async ({ browser }) => {
    const { page: p } = await start(browser);
    await grant(p, { hp_potion: 4 });
    await quiet(p);
    await hurt(p);
    await tap(p, 0);
    await slow.poll(() => cd(p, 'hp_potion')).toBeGreaterThan(0);
    const left = await qty(p, 'hp_potion');
    await hurt(p);
    const had = await fromBag(p, 'hp_potion');
    test.info().annotations.push({ type: 'balo', description: had ? 'có nút Dùng' : 'không có nút Dùng' });
    console.log(`5-4-2 Balo ${had ? 'có' : 'không có'} nút Dùng bình hồi phục`);
    await tap(p, 0);
    await frames(p, 6);
    expect(await qty(p, 'hp_potion')).toBe(left);
    expect(await cd(p, 'hp_potion')).toBeGreaterThan(0);
  });

  for (const [id, hows] of [['6-1-3', ['chạm', 'chuột']], ['6-1-4', ['phím']], ['6-1-5', ['tay cầm']]] as const)
    test(`${id}: giày và khiên còn tác dụng, bấm lại ở 0, 50, 600, 3000 ms bằng ${hows.join(' + ')} → mỗi món chỉ trừ 1`, async ({ browser }) => {
      const { page: p, errors } = await start(browser, { pad: hows[0] === 'tay cầm' });
      await grant(p, { wind_boots: 3, bubble_shield: 3 });
      await quiet(p);
      await choose(p, 0, 'wind_boots');
      await choose(p, 1, 'bubble_shield');
      for (const [i, it] of [[0, 'wind_boots'], [1, 'bubble_shield']] as const) {
        const n = await qty(p, it);
        await PRESS[hows[0]](p, i);
        await slow.poll(() => qty(p, it), `${it}: lần đầu dùng được`).toBe(n - 1);
        for (const how of hows) {
          for (const gap of [0, 50, 600, 3000]) {
            if (gap) await p.waitForTimeout(gap); // khoảng cách của ca
            await PRESS[how](p, i);
          }
        }
        await ticks(p, 500);
        expect(await qty(p, it), `${it}: chỉ trừ 1 cả chuỗi`).toBe(n - 1);
      }
      await shot(p, id);
      expect(errors).toEqual([]);
    });

  test('6-1-6: dùng từ Balo rồi trộn Balo / nút / phím → giày và khiên chỉ trừ 1 khi còn tác dụng', async ({ browser }) => {
    const { page: p } = await start(browser);
    await grant(p, { wind_boots: 3, bubble_shield: 3 });
    await quiet(p);
    await choose(p, 0, 'wind_boots');
    await choose(p, 1, 'bubble_shield');
    for (const [i, it] of [[0, 'wind_boots'], [1, 'bubble_shield']] as const) {
      const n = await qty(p, it);
      expect(await fromBag(p, it), `${it}: Balo có nút Dùng`).toBe(true);
      await slow.poll(() => qty(p, it)).toBe(n - 1);
      await tap(p, i);
      await key(p, i);
      await fromBag(p, it);
      await tap(p, i);
      await ticks(p, 500);
      expect(await qty(p, it), `${it}: chỉ trừ 1 dù dùng đường nào`).toBe(n - 1);
    }
  });

  test('6-1-10: đang chạy 👟 nhặt trên map thì bấm ô giày không trừ; nhặt lại trên map vẫn làm mới', async ({ browser }) => {
    const { page: p } = await start(browser);
    await grant(p, { wind_boots: 3 });
    await quiet(p);
    await choose(p, 0, 'wind_boots');
    const n = await qty(p, 'wind_boots');
    await run(p, "w.applyBuff(w.hero, 'speed');"); // như nhặt trên map
    const first = await run<number>(p, "return w.hero.buffUntil.speed;");
    await tap(p, 0);
    await ticks(p, 1000);
    expect(await qty(p, 'wind_boots'), '(a) không trừ').toBe(n);
    await run(p, "w.applyBuff(w.hero, 'speed');");
    const again = await run<number>(p, "return w.hero.buffUntil.speed;");
    const dur = first - (await run<number>(p, 'return w.time;'));
    expect(again, '(c) nhặt lại làm mới, không cộng dồn').toBeGreaterThan(first);
    expect(again - first, '(c) không cộng dồn').toBeLessThan(dur + 2000);
  });

  test('6-3-2: đèn còn sáng, bấm lại bằng nút, chuột, phím, tay cầm, Balo → không trừ thêm', async ({ browser }) => {
    const { page: p } = await start(browser, { pad: true, level: 'gen:crystal_mine:vp142' }); // màn tối như ca 1-4-2
    await grant(p, { lantern: 3 });
    await quiet(p);
    for (const i of [0, 1] as Slot[]) {
      await choose(p, i, 'lantern');
      const n = await qty(p, 'lantern');
      if (i === 0) {
        await tap(p, 0);
        await slow.poll(() => qty(p, 'lantern')).toBe(n - 1);
      }
      const lit = await qty(p, 'lantern');
      for (const how of ['chạm', 'chuột', 'phím', 'tay cầm'] as const) {
        await PRESS[how](p, i);
        await ticks(p, 300);
        expect(await qty(p, 'lantern'), `ô ${i + 1}, ${how}`).toBe(lit);
      }
      await fromBag(p, 'lantern');
      await ticks(p, 300);
      expect(await qty(p, 'lantern'), `ô ${i + 1}, Balo`).toBe(lit);
    }
    await shot(p, '6-3-2');
  });

  test('6-4-2: ở Làng đèn, giày, khiên không dùng, không trừ (nút, chuột, phím, tay cầm, Balo); bảng đổi món vẫn mở; vào ván dùng được', async ({ browser }) => {
    const { page: p, errors } = await start(browser, { pad: true });
    await grant(p, { lantern: 2, wind_boots: 2, bubble_shield: 2 });
    await run(p, 'await app.enterVillage(app.store.get().charId);');
    await until(p, `w && w.level.id === 'village' && w.time > 800`);
    for (const it of ['lantern', 'wind_boots', 'bubble_shield'] as const) {
      await choose(p, 1, it);
      const n = await qty(p, it);
      for (const how of ['chạm', 'chuột', 'phím', 'tay cầm'] as const) {
        await PRESS[how](p, 1);
        await ticks(p, 300);
        expect(await qty(p, it), `Làng · ${it} · ${how}`).toBe(n);
      }
      const had = await fromBag(p, it);
      console.log(`6-4-2 Balo ở Làng ${had ? 'có' : 'không có'} nút Dùng ${it}`);
      await ticks(p, 300);
      expect(await qty(p, it), `Làng · ${it} · Balo`).toBe(n);
    }
    await shot(p, '6-4-2_lang');
    await enter(p, 'gen:crystal_mine:r413v');
    await quiet(p);
    const n = await qty(p, 'bubble_shield');
    await tap(p, 1);
    await slow.poll(() => qty(p, 'bubble_shield'), 'vào ván dùng được ngay').toBe(n - 1);
    expect(errors).toEqual([]);
  });

  test('4-4-1: Phòng Thử không món nào dùng được (nút, chuột, phím, tay cầm)', async ({ browser }) => {
    const { page: p, errors } = await start(browser, { pad: true });
    await grant(p, { hp_potion: 2, mana_potion: 2, lantern: 2, wind_boots: 2, bubble_shield: 2 });
    await enter(p, 'practice');
    for (const [a, b] of [['hp_potion', 'mana_potion'], ['lantern', 'wind_boots'], ['bubble_shield', 'hp_potion']] as const) {
      await choose(p, 0, a);
      await choose(p, 1, b);
      await hurt(p);
      const before = await all(p);
      for (const how of ['chạm', 'chuột', 'phím', 'tay cầm'] as const) for (const i of [0, 1] as Slot[]) await PRESS[how](p, i);
      await ticks(p, 500);
      expect(await all(p), `${a} + ${b}`).toEqual(before);
    }
    await shot(p, '4-4-1');
    expect(errors).toEqual([]);
  });

  for (const [where, level] of [['đường đua', 'race:forest:1'], ['Xe Mỏ', 'race:crystal_mine:1|t=cart'], ['Đố Vui một mình', 'quiz:forest:r413']] as const)
    test(`4-6-2 ${where}: uống được cả hai loại bình, theo lượt chờ (PD-1200)`, async ({ browser }) => {
      const { page: p } = await start(browser);
      await grant(p, { hp_potion: 3, mana_potion: 3 });
      await enter(p, level);
      await quiet(p);
      await hurt(p);
      const before = [await qty(p, 'hp_potion'), await qty(p, 'mana_potion')];
      // Màn ẩn nút ô thì dùng phím H / U.
      for (const i of [0, 1] as Slot[]) await ((await p.getByTestId(E[i]).isVisible()) ? tap(p, i) : key(p, i));
      console.log(`4-6-2 ${level}: nút ô ${(await p.getByTestId(E[0]).isVisible()) ? 'hiện' : 'ẩn'}`);
      await slow.poll(async () => [await qty(p, 'hp_potion'), await qty(p, 'mana_potion')]).toEqual([before[0]! - 1, before[1]! - 1]);
      await shot(p, `4-6-2_${level.split(':')[0]}`);
    });

  for (const [where, level] of [['đường đua', 'race:forest:1'], ['Xe Mỏ', 'race:crystal_mine:1|t=cart']] as const)
    test(`4-7-2 ${where}: giày gió không dùng, không trừ trong màn tính giờ; ra ván thường dùng được`, async ({ browser }) => {
      const { page: p } = await start(browser, { pad: true });
      await grant(p, { wind_boots: 2 });
      await choose(p, 1, 'wind_boots');
      await enter(p, level);
      const n = await qty(p, 'wind_boots');
      console.log(`4-7-2 ${where}: nút ô 2 ${(await p.getByTestId(E[1]).isVisible()) ? 'hiện' : 'ẩn'}`);
      for (const how of ['phím', 'tay cầm', 'chạm', 'chuột'] as const) {
        await PRESS[how](p, 1);
        await ticks(p, 300);
        expect.soft(await qty(p, 'wind_boots'), `${where} · ${how}`).toBe(n);
      }
      await fromBag(p, 'wind_boots');
      await ticks(p, 300);
      expect.soft(await qty(p, 'wind_boots'), `${where} · Balo`).toBe(n);
      await shot(p, `4-7-2_${level.includes('cart') ? 'cart' : 'race'}`);
      await enter(p, 'gen:forest:r413');
      await quiet(p);
      const m = await qty(p, 'wind_boots');
      await tap(p, 1);
      await slow.poll(() => qty(p, 'wind_boots'), 'đối chứng ván thường').toBe(m - 1);
    });

  for (const vp of [{ width: 1024, height: 768 }, { width: 1180, height: 820 }])
    for (const lefty of [false, true]) {
      const tag = `${vp.width}${lefty ? ' tay trái' : ' tay phải'}`;
      const ready = async (browser: Browser) => {
        const a = await start(browser, { vp, query: '&sa=0,44,21,44', lefty });
        await grant(a.page, { mana_potion: 5 });
        await quiet(a.page);
        await slow(a.page.getByTestId('touch-joystick')).toBeVisible();
        const side = (await a.page.getByTestId('touch-joystick').boundingBox())!;
        expect(side.x > vp.width / 4, 'tay trái thì vùng cần ở nửa phải').toBe(lefty);
        const box = (await a.page.getByTestId(E[1]).boundingBox())!;
        const zone = await a.page.getByTestId('touch-joystick').boundingBox();
        const cdp = await a.ctx.newCDPSession(a.page);
        const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number, y?: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y: y! }] });
        const at = () => run<[number, number]>(a.page, 'return [w.hero.pos.x, w.hero.pos.y];');
        return { ...a, box, zone, touch, at };
      };
      test(`3-6-1 ${tag}: CHẠM THẬT phần ô 2 trong vùng cần → ô nhận (chạm dùng một, giữ mở bảng), bé không đi`, async ({ browser }) => {
        const { page: p, box, zone, touch, at } = await ready(browser);
        const x0 = zone ? Math.max(box.x, zone.x) : 0;
        const x1 = zone ? Math.min(box.x + box.width, zone.x + zone.width) : 0;
        const inZone = x1 - x0 > 2;
        const x = inZone ? (x0 + x1) / 2 : box.x + box.width / 2;
        const y = box.y + box.height / 2;
        console.log(`3-6-1 ${tag}: ô ${JSON.stringify(box)} vùng ${JSON.stringify(zone)} chồng ${inZone ? Math.round(x1 - x0) : 0} px`);
        await hurt(p);
        const n = await qty(p, 'mana_potion');
        const from = await at();
        await touch('touchStart', x, y);
        await touch('touchEnd');
        await slow.poll(() => qty(p, 'mana_potion'), 'chạm dùng đúng một').toBe(n - 1);
        await ticks(p, 500);
        expect(await qty(p, 'mana_potion')).toBe(n - 1);
        await touch('touchStart', x, y);
        await slow(p.getByTestId('touch-potion-pick')).toBeVisible();
        await shot(p, `3-6-1_${vp.width}${lefty ? '_trai' : ''}`);
        await touch('touchEnd');
        expect(await qty(p, 'mana_potion'), 'giữ không dùng').toBe(n - 1);
        const to = await at();
        expect(Math.hypot(to[0] - from[0], to[1] - from[1]), 'bé không đi').toBeLessThan(2);
      });
      test(`3-6-2 ${tag}: chạm-kéo ngoài mép ô 2 px → cần khởi động, bé đi, không dùng món; ô cách vòng cần ≥ 16 px`, async ({ browser }) => {
        const { page: p, box, zone, touch, at } = await ready(browser);
        const ring = await p.evaluate(() => (window as any).__mca.hud().touchUi.geometry().rest as { x: number; y: number; w: number; h: number });
        const gap = Math.hypot(Math.max(ring.x - (box.x + box.width), box.x - (ring.x + ring.w), 0), Math.max(ring.y - (box.y + box.height), box.y - (ring.y + ring.h), 0));
        expect.soft(gap, 'ô cách vòng cần đang vẽ').toBeGreaterThanOrEqual(16);
        const n = await qty(p, 'mana_potion');
        const cx = box.x + box.width / 2;
        const cy = box.y + box.height / 2;
        const drag = async (x: number, y: number) => {
          let moved = 0;
          const from = await at();
          await touch('touchStart', x, y);
          for (const [dx, dy] of [[-60, 0], [0, 60], [60, 0], [0, -60]]) {
            await touch('touchMove', x + dx!, y + dy!);
            await ticks(p, 400);
            const to = await at();
            moved = Math.hypot(to[0] - from[0], to[1] - from[1]);
            if (moved > 4) break;
          }
          await touch('touchEnd');
          return moved;
        };
        expect(await drag(ring.x + ring.w / 2, ring.y + ring.h / 2), 'đối chứng: kéo giữa vòng cần thì bé đi').toBeGreaterThan(4);
        for (const [edge, x, y] of [['trái', box.x - 2, cy], ['phải', box.x + box.width + 2, cy], ['trên', cx, box.y - 2], ['dưới', cx, box.y + box.height + 2]] as const) {
          const under = await p.evaluate(([a, b]) => (document.elementFromPoint(a!, b!) as HTMLElement | null)?.closest('[data-testid]')?.getAttribute('data-testid') ?? '', [x, y]);
          const moved = await drag(x, y);
          console.log(`3-6-2 ${tag} mép ${edge}: dưới ngón=${under} trong vùng=${!!zone && x >= zone.x && x <= zone.x + zone.width} đi=${Math.round(moved)}`);
          expect.soft(moved, `mép ${edge} (dưới ngón: ${under}): bé đi`).toBeGreaterThan(4);
        }
        await ticks(p, 500);
        expect(await qty(p, 'mana_potion'), 'không dùng món').toBe(n);
      });
    }
});

test.describe('hai máy', () => {
  test.beforeAll(startRelay);
  test.afterEach(closeAll);
  test.afterAll(stopRelay);
  test.beforeEach(() => test.setTimeout(600_000));

  /** Chủ + khách vào cùng một ván; mỗi bé được cấp món, đứng yên không có quái. */
  async function team(browser: Browser, mode: 'free' | 'gate' | 'quiz' | 'village' = 'free') {
    const query = mode === 'gate' || mode === 'quiz' ? `&${mode}` : '';
    const A = await player(browser, 'Bơ', { query });
    const B = await player(browser, 'Sữa', { query });
    await join(B.page, await create(A.page));
    if (mode !== 'free') await pick(A.page, mode);
    await A.page.getByTestId('lobby-start').tap();
    for (const p of [A, B]) {
      await until(p.page, `mca.party() && mca.party().net === 'ok' && w && w.level.id !== 'village' && w.time > 800`, 240_000);
      await run(p.page, 'app.updateSettings({ cheats: true });');
      await grant(p.page, { hp_potion: 5, mana_potion: 5, lantern: 3, wind_boots: 3, bubble_shield: 3 });
    }
    await run(A.page, 'mca.partyCalm();');
    return [A, B] as [P, P];
  }
  /** Máu / năng lượng do chủ phòng giữ: hạ ở chủ rồi chờ máy kia thấy. */
  async function low(A: P, B: P, who: P) {
    const seat = await run<number>(who.page, 'return mca.party().seat;');
    await run(A.page, `const h = w.heroes[${seat}]; h.hp = Math.max(1, Math.floor(h.maxHp * 0.2)); h.mana = 0;`);
    await until(who.page, 'w.hero.hp < w.hero.maxHp');
    void B;
  }
  const two = async (p: Page) => [await qty(p, 'hp_potion'), await qty(p, 'mana_potion')];
  const errs = (...ps: P[]) => ps.flatMap((p) => p.errors);

  test('1-5-2: chủ phòng uống máu rồi năng lượng, bấm lại không trừ; khách không có vòng hồi và uống được ngay', async ({ browser }) => {
    const [A, B] = await team(browser);
    await low(A, B, A);
    const a = await two(A.page);
    await tap(A.page, 0);
    await tap(A.page, 1);
    await slow.poll(() => two(A.page)).toEqual([a[0]! - 1, a[1]! - 1]);
    await low(A, B, A);
    await tap(A.page, 0);
    await tap(A.page, 1);
    await ticks(A.page, 800);
    expect(await two(A.page)).toEqual([a[0]! - 1, a[1]! - 1]);
    expect([await cooling(B.page, 0), await cooling(B.page, 1)]).toEqual([false, false]);
    await low(A, B, B);
    const b = await two(B.page);
    await tap(B.page, 0);
    await slow.poll(() => qty(B.page, 'hp_potion')).toBe(b[0]! - 1);
    expect(errs(A, B)).toEqual([]);
  });

  test('1-5-3: khách uống cả hai, bấm dồn 10 lần mỗi ô: mỗi loại trừ đúng 1; hết 25 s uống lại được (không giả trễ 220 ms)', async ({ browser }) => {
    const [A, B] = await team(browser);
    await low(A, B, B);
    const b = await two(B.page);
    const host = await two(A.page);
    await tap(B.page, 0);
    await tap(B.page, 1);
    for (let i = 0; i < 10; i++) {
      await tap(B.page, 0);
      await tap(B.page, 1);
      await B.page.waitForTimeout(650); // qua khoảng nghỉ chạm của nút
    }
    await slow.poll(() => two(B.page)).toEqual([b[0]! - 1, b[1]! - 1]);
    expect(await two(A.page), 'không trừ nhầm bình của chủ').toEqual(host);
    await until(B.page, `m.potionCdFrac('hp_potion') === 0 && m.potionCdFrac('mana_potion') === 0`, 180_000);
    await low(A, B, B);
    await tap(B.page, 0);
    await slow.poll(() => qty(B.page, 'hp_potion')).toBe(b[0]! - 2);
    expect(errs(A, B)).toEqual([]);
  });

  test('1-5-4: chủ uống máu, khách uống máu và năng lượng trong 1 s: không ai khoá lượt của ai', async ({ browser }) => {
    const [A, B] = await team(browser);
    await low(A, B, A);
    await low(A, B, B);
    const a = await two(A.page);
    const b = await two(B.page);
    await Promise.all([tap(A.page, 0), tap(B.page, 0).then(() => tap(B.page, 1))]);
    await slow.poll(() => two(A.page)).toEqual([a[0]! - 1, a[1]]);
    await slow.poll(() => two(B.page)).toEqual([b[0]! - 1, b[1]! - 1]);
    expect(await cooling(A.page, 1), 'chủ chưa uống năng lượng').toBe(false);
  });

  for (const [id, mode] of [['4-6-3 trận thường', 'free'], ['4-6-3 Giữ Cổng', 'gate']] as const)
    test(`${id}: chủ và khách uống được hai loại, trừ đúng 1 mỗi loại`, async ({ browser }) => {
      const [A, B] = await team(browser, mode);
      for (const p of [A, B]) {
        await low(A, B, p);
        const n = await two(p.page);
        await tap(p.page, 0);
        await tap(p.page, 1);
        await slow.poll(() => two(p.page)).toEqual([n[0]! - 1, n[1]! - 1]);
      }
    });

  test('4-8-2: Đố Vui 2 bé: đèn, giày, khiên không dùng, không trừ; bình không bị cấm', async ({ browser }) => {
    const [A, B] = await team(browser, 'quiz');
    for (const p of [A, B]) console.log(`4-8-2 màn: ${await run(p.page, 'return w.level.id;')}`);
    for (const p of [A, B]) {
      for (const it of ['lantern', 'wind_boots', 'bubble_shield'] as const) {
        await choose(p.page, 1, it);
        const n = await qty(p.page, it);
        await tap(p.page, 1);
        await key(p.page, 1);
        await ticks(p.page, 800);
        expect.soft(await qty(p.page, it), `${it}`).toBe(n);
      }
      await low(A, B, p);
      const h = await qty(p.page, 'hp_potion');
      await tap(p.page, 0);
      await slow.poll(() => qty(p.page, 'hp_potion'), 'bình vẫn dùng được').toBe(h - 1);
    }
  });

  for (const [id, who] of [['6-1-7 chủ phòng', 0], ['6-1-8 khách (không giả trễ 220 ms)', 1]] as const)
    test(`${id}: giày và khiên dồn ở 0, 50, 600, 3000 ms bằng nút và phím → mỗi món trừ đúng 1`, async ({ browser }) => {
      const pair = await team(browser);
      const p = pair[who];
      await choose(p.page, 0, 'wind_boots');
      await choose(p.page, 1, 'bubble_shield');
      for (const [i, it] of [[0, 'wind_boots'], [1, 'bubble_shield']] as const) {
        const n = await qty(p.page, it);
        const other = await qty(pair[1 - who]!.page, it);
        await tap(p.page, i);
        for (const gap of [0, 50, 600, 3000]) {
          if (gap) await p.page.waitForTimeout(gap);
          await tap(p.page, i);
          await key(p.page, i);
        }
        await ticks(p.page, 1500);
        expect(await qty(p.page, it), it).toBe(n - 1);
        expect(await qty(pair[1 - who]!.page, it), `${it} của bé kia`).toBe(other);
      }
      expect(errs(...pair)).toEqual([]);
    });

  test('6-1-9: giữa ván đội, mở Balo (nút, Tab): cả hai máy không mở được, số món không đổi', async ({ browser }) => {
    const [A, B] = await team(browser);
    for (const p of [A, B]) {
      const n = await all(p.page);
      await p.page.getByTestId('touch-bag').tap();
      await p.page.keyboard.press('Tab');
      await ticks(p.page, 800);
      expect(await run<string>(p.page, 'return app.store.get().screen;')).toBe('playing');
      expect(await all(p.page)).toEqual(n);
    }
  });

  test('6-2-2: khiên bị đánh vỡ sớm thì bấm dùng được ngay (khách)', async ({ browser }) => {
    const [A, B] = await team(browser);
    await choose(B.page, 1, 'bubble_shield');
    const seat = await run<number>(B.page, 'return mca.party().seat;');
    const n = await qty(B.page, 'bubble_shield');
    await tap(B.page, 1);
    await slow.poll(() => qty(B.page, 'bubble_shield')).toBe(n - 1);
    await ticks(A.page, 3000);
    await run(A.page, `const h = w.heroes[${seat}]; h.gearShield = 0;`); // như quái đánh hết khiên
    await until(B.page, 'w.hero.gearShield <= 0');
    await tap(B.page, 1);
    await slow.poll(() => qty(B.page, 'bubble_shield')).toBe(n - 2);
    await until(A.page, `w.heroes[${seat}].gearShield > 0`);
  });

  test('6-3-3: đèn còn sáng, chủ và khách bấm lại bằng nút và phím: không trừ thêm', async ({ browser }) => {
    const pair = await team(browser);
    for (const p of pair) {
      await choose(p.page, 1, 'lantern');
      const n = await qty(p.page, 'lantern');
      await tap(p.page, 1);
      await slow.poll(() => qty(p.page, 'lantern')).toBe(n - 1);
      await ticks(p.page, 1500);
      await tap(p.page, 1);
      await key(p.page, 1);
      await ticks(p.page, 1000);
      expect(await qty(p.page, 'lantern')).toBe(n - 1);
    }
  });

  test('6-4-3: Làng chung 2 bé: ba món bằng nút, phím: không máy nào trừ', async ({ browser }) => {
    const ids: string[] = ['', ''];
    const keep = (k: number) => async (p: Page) => { ids[k] = await run<string>(p, 'return app.store.get().charId;'); };
    const A = await player(browser, 'Bơ', { setup: keep(0) });
    const B = await player(browser, 'Sữa', { setup: keep(1) });
    const code = await create(A.page);
    await join(B.page, code);
    for (const [k, p] of [A, B].entries()) {
      await run(p.page, `await app.enterVillage('${ids[k]}');`);
      await until(p.page, `w && w.level.id === 'village' && w.time > 800`, 180_000);
      console.log(`6-4-3 ở Làng, số bé trong phòng thấy: ${await run(p.page, 'return mca.party()?.n ?? null;')}`);
      await grant(p.page, { lantern: 2, wind_boots: 2, bubble_shield: 2 });
      for (const it of ['lantern', 'wind_boots', 'bubble_shield'] as const) {
        await choose(p.page, 1, it);
        const n = await qty(p.page, it);
        await tap(p.page, 1);
        await key(p.page, 1);
        await ticks(p.page, 800);
        expect(await qty(p.page, it), it).toBe(n);
      }
    }
  });
});
