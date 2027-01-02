// TC-103-GON-MAT v1.03 · ngăn chi tiết món phủ từ phải (AC-103G-57, 62). Mã ca trong tên bài, bỏ «TC-103».
// Chạy: PW_PORT=5382 RELAY_PORT=5491 npx playwright test --project=chromium --workers=1 tests/e2e/drawer_103.spec.ts
//   ảnh: SHOTS=<thư mục> · số đo: RESULTS=<tệp jsonl>
import { appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
import { closeAll, create, join, player, startRelay, stopRelay, win } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);
test.setTimeout(240_000);

const SHOTS = process.env['SHOTS'];
const RESULTS = process.env['RESULTS'];
function tc(id: string, ok: boolean, note: unknown = '') {
  const line = JSON.stringify({ tc: id, ok, note, test: test.info().title.slice(0, 60) });
  console.log(line);
  if (RESULTS) appendFileSync(RESULTS, line + '\n');
  expect.soft(ok, `${id}: ${JSON.stringify(note)}`).toBe(true);
}
const snap = async (page: Page, name: string) => {
  if (!SHOTS) return;
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
const id = (page: Page, t: string) => page.getByTestId(t);
const run = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const SA = '&sa=0,44,21,44';
const SIZES = [[667, 375], [932, 430]] as const;
type Tab = 'bag' | 'shop' | 'craft';
const TABS: Tab[] = ['bag', 'shop', 'craft'];
const CARD: Record<Tab, string> = { bag: '[data-testid=bag-item]', shop: '[data-testid=shop-offers] .item-line', craft: '[data-testid=recipes] .item-line' };

/** Cấp đủ đồ thật (lệnh dev.grant): vàng, nguyên liệu, mỗi ô vài món thường + món bộ tên dài nhất, mở Xưởng. */
const stock = (page: Page) => run<{ set: string | null }>(page, `
  const c = app.store.get().charId;
  const all = [...app.content.itemTemplateList].filter((t) => !t.quest && !t.questOnly);
  const longest = (list) => list.sort((a, b) => b.name.length - a.name.length)[0];
  const slots = [...new Set(all.map((t) => t.slot))];
  const items = [];
  for (const s of slots) { const p = longest(all.filter((t) => t.slot === s && !t.setId)); if (p) items.push({ templateId: p.id, level: 1, rarity: 'common' }, { templateId: p.id, level: 2, rarity: 'common' }); }
  const set = longest(all.filter((t) => !!t.setId && t.slot === 'armor')) ?? longest(all.filter((t) => !!t.setId));
  if (set) items.push({ templateId: set.id, level: 1, rarity: 'mythic' });
  const stacks = {};
  for (const m of app.content.materials.values()) stacks['mat:' + m.id] = 999;
  await app.service.dispatch({ type: 'dev.grant', charId: c, requestId: crypto.randomUUID(), exp: 5000000, gold: 500000, stacks, flags: ['workshop_unlocked', ...[...app.content.recipes.values()].flatMap((r) => (r.unlockFlag ? [r.unlockFlag] : []))], items });
  return { set: set?.id ?? null };
`);
async function boot(page: Page, w: number, h: number, query = '', motion: 'reduce' | 'no-preference' = 'reduce') {
  await page.emulateMedia({ reducedMotion: motion }); // máy tải nặng: hiệu ứng làm phần tử «chưa đứng yên»
  await page.setViewportSize({ width: w, height: h });
  page.setDefaultTimeout(20_000);
  await newGameByKeyboard(page, 'Mi', { query });
  await page.waitForFunction('!!window.__mca.maze()', undefined, { timeout: 60_000 });
  await run(page, 'await app.endMaze();');
  const out = await stock(page);
  // K-260101-457: đồ cấp thêm được tự mặc ở nền; đọc danh sách Balo khi đang mặc dở thì món biến mất giữa chừng. Chờ số món đang mặc đứng yên.
  let worn = -1;
  await expect.poll(async () => { const n = await run<number>(page, 'return Object.keys(app.service.view(app.store.get().charId).character.equipment).length;'); const still = n === worn; worn = n; return still; }, { intervals: [600], timeout: 30_000 }).toBe(true);
  return out;
}
async function openTab(page: Page, tab: Tab) {
  await run(page, `app.store.set({ screen: 'title' }); await new Promise((r) => setTimeout(r, 150)); await app.openBase(app.store.get().charId, '${tab}'); app.store.set({ toasts: [] });`);
  await expect(page.locator(CARD[tab]).first()).toBeVisible({ timeout: 30_000 });
}
/** Ô lưới lệch nhiều nhất bao nhiêu px (≤ 2 px là làm tròn, không phải xếp lại). */
const movedBy = (a: number[][], b: number[][]) => (a.length !== b.length ? 999 : Math.max(0, ...a.flatMap((r, i) => r.map((v, j) => Math.abs(v - b[i]![j]!)))));
const drawer = (page: Page) => page.locator('[data-testid="detail-pane"].drawer');
const card = (page: Page, tab: Tab, i = 0) => page.locator(CARD[tab]).nth(i);
/** Đóng ngăn đang mở (nó che lưới), cuộn tới thẻ rồi chạm. */
async function pickCard(page: Page, loc: ReturnType<typeof card>) {
  if (await drawer(page).count()) await id(page, 'detail-back').tap();
  await expect(drawer(page)).toHaveCount(0);
  await page.waitForTimeout(400);
  await loc.evaluate((e) => e.scrollIntoView({ block: 'nearest' }));
  await loc.tap();
}
const boxes = (page: Page, tab: Tab) => page.locator(CARD[tab]).evaluateAll((es) => es.slice(0, 9).map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; }));
const inside = (page: Page) => page.evaluate(() => {
  const d = document.querySelector<HTMLElement>('[data-testid="detail-pane"].drawer');
  if (!d) return { n: 0, bad: ['không có ngăn'] };
  const cs = getComputedStyle(document.documentElement);
  const sa = (k: string) => parseFloat(cs.getPropertyValue(`--sa-${k}`)) || 0;
  const btns = [...d.querySelectorAll<HTMLElement>('.actions button, .craft-go, .drawer-x, [data-testid="set-row"]')];
  const bad: string[] = [];
  for (const b of btns) {
    const r = b.getBoundingClientRect();
    const name = b.dataset['testid'] ?? b.textContent!.trim();
    if (r.width < 43.5 || r.height < 43.5) bad.push(`${name} nhỏ ${r.width.toFixed(0)}x${r.height.toFixed(0)}`);
    if (r.left < sa('left') - 1 || r.top < sa('top') - 1 || r.right > innerWidth - sa('right') + 1 || r.bottom > innerHeight - sa('bottom') + 1) bad.push(`${name} ra ngoài ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (top && !b.contains(top)) bad.push(`${name} bị che bởi ${top.className}`);
  }
  return { n: btns.length, bad };
});
/** Tiêu điểm đang ở đâu: trong ngăn, bị ngăn che (cấm), hay phần còn thấy. */
const where = (page: Page) => page.evaluate(() => {
  const a = document.activeElement as HTMLElement | null;
  const d = document.querySelector<HTMLElement>('[data-testid="detail-pane"].drawer');
  if (!a || a === document.body) return 'body';
  if (!d) return a.dataset['testid'] ?? a.className;
  if (d.contains(a)) return 'ngăn';
  const r = a.getBoundingClientRect(), q = d.getBoundingClientRect();
  return r.right > q.left + 1 && r.bottom > q.top + 1 && r.top < q.bottom - 1 ? `BỊ CHE ${a.dataset['testid'] ?? a.className}` : `thấy ${a.dataset['testid'] ?? a.className}`;
});
const money = (page: Page) => run<{ gold: number; items: number }>(page, 'const v = app.service.view(app.store.get().charId); return { gold: v.character.gold, items: v.items.size };');
const PAD = `(() => {
  const btn = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }));
  const pad = { id: 'fake', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: btn, timestamp: 0 };
  navigator.getGamepads = () => [pad];
  window.__press = (i, on) => { btn[i] = { pressed: on, touched: on, value: on ? 1 : 0 }; pad.timestamp = performance.now(); };
})()`;
const press = async (page: Page, i: number) => {
  await page.evaluate((i) => (window as unknown as { __press: (i: number, on: boolean) => void }).__press(i, true), i);
  await page.waitForTimeout(110);
  await page.evaluate((i) => (window as unknown as { __press: (i: number, on: boolean) => void }).__press(i, false), i);
  await page.waitForTimeout(110);
};

test.describe('ngăn chi tiết', () => {
  test.use({ hasTouch: true });

  for (const [w, h] of SIZES) {
    test(`G-57-1-1, G-57-2-1 ${w}x${h} tai thỏ: chưa chọn danh sách hết bề ngang; ngăn từ phải, nút trọn màn`, async ({ page }) => {
      await boot(page, w, h, SA, 'no-preference'); // ca này đo hiệu ứng trượt vào
      for (const tab of TABS) {
        await openTab(page, tab);
        const m = await page.evaluate((sel) => {
          const first = document.querySelector<HTMLElement>(sel)!;
          const body = first.closest<HTMLElement>('.base-body')!;
          const col = body.querySelector<HTMLElement>(':scope > .bag-right, :scope > .list-col')!;
          const b = body.getBoundingClientRect(), c = col.getBoundingClientRect();
          const cards = [...document.querySelectorAll<HTMLElement>(sel)].map((e) => e.getBoundingClientRect());
          const row = cards.filter((r) => Math.abs(r.top - cards[0]!.top) < 4).length;
          return { gap: Math.round(b.right - c.right), cols: row, pane: !!body.querySelector('.detail-col'), empty: document.body.innerText.includes('Chạm một món') };
        }, CARD[tab]);
        const wantCols = tab === 'shop' ? (w === 667 ? 3 : 4) : null;
        tc('G-57-1-1', !m.pane && !m.empty && m.gap <= 60 && (wantCols === null || m.cols === wantCols), { w, tab, ...m, wantCols });
        await snap(page, `G-57-1-1_${tab}_${w}`);
        const before = await boxes(page, tab);
        await card(page, tab).tap();
        await expect(drawer(page)).toBeVisible();
        const anim = await drawer(page).evaluate((e) => getComputedStyle(e).animationName);
        await page.waitForTimeout(700);
        const pos = await drawer(page).evaluate((e) => { const d = e.getBoundingClientRect(), host = e.parentElement!.getBoundingClientRect(); return { right: Math.round(host.right - d.right), left: Math.round(d.left - host.left), wd: Math.round(d.width) }; });
        const after = await boxes(page, tab);
        const fit = await inside(page);
        tc('G-57-2-1', anim !== 'none' && Math.abs(pos.right) <= 2 && pos.left > 40 && fit.n >= 2 && !fit.bad.length && movedBy(before, after) <= 2, { w, tab, anim, pos, fit, moved: movedBy(before, after) > 2, lech: movedBy(before, after), dau: before.slice(0, 3), sau: after.slice(0, 3) });
        await snap(page, `G-57-2-1_${tab}_${w}`);
      }
    });
  }

  test('G-57-1-1 không tai thỏ: cột quầy 667 = 3, 932 = 4; không khung «Chạm một món»', async ({ page }) => {
    await boot(page, 667, 375);
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      await openTab(page, 'shop');
      const m = await page.evaluate(() => { const c = [...document.querySelectorAll('[data-testid=shop-offers] .item-line')].map((e) => e.getBoundingClientRect()); return { cols: c.filter((r) => Math.abs(r.top - c[0]!.top) < 4).length, empty: document.body.innerText.includes('Chạm một món') }; });
      tc('G-57-1-1', m.cols === (w === 667 ? 3 : 4) && !m.empty, { at: 'không tai thỏ', w, ...m });
      await snap(page, `G-57-1-1_khong-tai-tho_shop_${w}`);
    }
  });

  test('G-57-2-2 bấm từng nút trong ngăn: Mặc, Bán, Mua, Chế đúng món; hết món thì ngăn đóng', async ({ page }) => {
    await boot(page, 667, 375);
    const equipped = () => run<string[]>(page, 'return Object.values(app.service.view(app.store.get().charId).character.equipment);');
    const settle = async (ok: () => Promise<boolean>) => { const t0 = Date.now(); while (!(await ok())) { if (Date.now() - t0 > 12_000) return { ok: false, ms: 12_000 }; await page.waitForTimeout(200); } return { ok: true, ms: Date.now() - t0 }; };
    const tapBtn = async (t: string) => { await page.waitForTimeout(700); await id(page, t).tap(); }; // đợi ngăn trượt vào xong rồi mới chạm
    await openTab(page, 'bag');
    const worn = await equipped();
    let a: string | null = null;
    for (const x of await page.locator(CARD.bag).evaluateAll((es) => es.map((e) => e.getAttribute('data-item')!))) {
      if (worn.includes(x)) continue;
      await pickCard(page, page.locator(`${CARD.bag}[data-item="${x}"]`));
      if ((await id(page, 'equip').count()) && (await id(page, 'equip').getAttribute('aria-disabled')) !== 'true' && !(await drawer(page).innerText()).includes('Chưa đủ cấp')) { a = x; break; }
    }
    await tapBtn('equip');
    const e = await settle(async () => (await equipped()).includes(a!));
    const info = () => page.evaluate(() => ({ toasts: (window.__mca!.app as unknown as { store: { get(): { toasts: { text?: string; message?: string }[] } } }).store.get().toasts.map((t) => t.text ?? t.message), ngan: document.querySelector<HTMLElement>('[data-testid="detail-pane"]')?.innerText.replace(/\s+/g, ' ').slice(0, 160) ?? null }));
    tc('G-57-2-2', e.ok, { at: 'Mặc vào', a, ms: e.ms, nut: await id(page, 'equip').count(), ...(await info()) });
    await openTab(page, 'bag');
    // K-260101-457: đồ hiếm / ưa thích hỏi lại trước khi bán (Playwright tự bấm «Huỷ»): chọn đúng một món THƯỜNG chưa mặc.
    const commons = await run<string[]>(page, `const v = app.service.view(app.store.get().charId); const on = new Set(Object.values(v.character.equipment)); return [...v.items.values()].filter((i) => i.rarity === 'common' && !on.has(i.id) && !i.favorite).map((i) => i.id);`);
    const shown = await page.locator(CARD.bag).evaluateAll((es) => es.map((e) => e.getAttribute('data-item')!));
    const bid = shown.find((x) => commons.includes(x))!;
    expect(bid, 'có món thường trong Balo để bán').toBeTruthy();
    const cardB = page.locator(`${CARD.bag}[data-item="${bid}"]`);
    await pickCard(page, cardB);
    const truoc = (await drawer(page).innerText()).replace(/\s+/g, ' ').slice(0, 70);
    const m0 = await money(page);
    await tapBtn('sell');
    const sold = await settle(async () => (await money(page)).gold > m0.gold);
    await settle(async () => (await drawer(page).count()) === 0);
    tc('G-57-2-2', sold.ok && (await page.locator(`${CARD.bag}[data-item="${bid}"]`).count()) === 0 && (await drawer(page).count()) === 0, { at: 'Bán', bid, truoc, ms: sold.ms, drawer: await drawer(page).count(), conTrongLuoi: await page.locator(`${CARD.bag}[data-item="${bid}"]`).count(), trangThai: await run(page, `return app.service.view(app.store.get().charId).items.get('${bid}')?.state ?? 'đã xoá';`), ...(await info()) });
    await openTab(page, 'shop');
    await card(page, 'shop').tap();
    const s0 = await money(page);
    await tapBtn('buy');
    const bought = await settle(async () => (await money(page)).items === s0.items + 1);
    const s1 = await money(page);
    tc('G-57-2-2', bought.ok && s1.gold < s0.gold, { at: 'Mua', s0, s1, ms: bought.ms });
    await openTab(page, 'craft');
    let made = false;
    for (let i = 0; i < 12 && !made; i++) {
      await pickCard(page, card(page, 'craft', i));
      if (await id(page, 'craft').isEnabled()) {
        const k0 = await money(page);
        await tapBtn('craft');
        const done = await settle(async () => (await money(page)).items === k0.items + 1);
        tc('G-57-2-2', done.ok, { at: 'Chế tạo', i, ms: done.ms });
        made = true;
      }
    }
    if (!made) tc('G-57-2-2', false, { at: 'Chế tạo', why: 'không công thức nào chế được với đồ đã cấp' });
    await snap(page, 'G-57-2-2_che');
  });

  test('G-57-3-1 ✖ / Esc / ○ tay cầm đóng đúng ngăn, tiêu điểm về món đang chọn; G-57-3-3 tay cầm', async ({ page }) => {
    await page.addInitScript(PAD);
    await boot(page, 667, 375);
    for (const tab of TABS) {
      await openTab(page, tab);
      for (const how of ['✖', 'Esc', '○'] as const) {
        await card(page, tab, 1).tap();
        await expect(drawer(page)).toBeVisible();
        if (how === '✖') await id(page, 'detail-back').tap();
        else if (how === 'Esc') await page.keyboard.press('Escape');
        else await press(page, 1);
        await page.waitForTimeout(500);
        const st = await page.evaluate(() => { const a = document.activeElement as HTMLElement | null; return { open: !!document.querySelector('[data-testid="detail-pane"].drawer'), base: !!document.querySelector('.base-body'), focus: a?.className ?? '', outline: a ? getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).boxShadow.slice(0, 40) : '' }; });
        tc(how === '○' ? 'G-57-3-3' : 'G-57-3-1', !st.open && st.base && /selected/.test(st.focus), { tab, how, ...st });
      }
      // G-57-3-3: d-pad 4 hướng 30 lần, tiêu điểm không vào lưới bị che, không mua bán.
      await card(page, tab, 1).tap();
      const m0 = await money(page);
      const seen: string[] = [];
      for (let i = 0; i < 32; i++) {
        await press(page, [12, 13, 14, 15][i % 4 === 0 ? 1 : i % 7 === 0 ? 3 : i % 5 === 0 ? 2 : 1]!);
        seen.push(await where(page));
      }
      const bad = seen.filter((s) => s.startsWith('BỊ CHE') || s === 'body');
      const m1 = await money(page);
      tc('G-57-3-3', !bad.length && seen.includes('ngăn') && JSON.stringify(m0) === JSON.stringify(m1), { tab, bad: [...new Set(bad)], kinds: [...new Set(seen)] });
      await press(page, 1);
      await page.waitForTimeout(500);
      const one = { open: await drawer(page).count(), base: await page.locator('.base-body').count() };
      await press(page, 1);
      await page.waitForTimeout(700);
      const two = await page.locator('.base-body').count();
      tc('G-57-3-3', one.open === 0 && one.base === 1 && two === 0, { tab, at: '○ hai lần', one, two });
    }
  });

  test('G-57-3-2 bàn phím: Tab, Shift+Tab, 4 mũi tên 30 lần không vào lưới bị che', async ({ page }) => {
    test.setTimeout(600_000); // 6 phím × 30 lần × 3 màn, máy tải nặng
    await boot(page, 667, 375);
    for (const tab of (process.env['TABS']?.split(',') as Tab[] | undefined) ?? TABS) {
      await openTab(page, tab);
      await card(page, tab, 1).tap();
      await expect(drawer(page)).toBeVisible();
      await page.waitForTimeout(600);
      const m0 = await money(page);
      for (const key of ['Tab', 'Shift+Tab', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight']) {
        const seen: string[] = [];
        for (let i = 0; i < 30; i++) {
          await page.keyboard.press(key);
          seen.push(await where(page));
        }
        const bad = seen.filter((s) => s.startsWith('BỊ CHE') || s === 'body');
        tc('G-57-3-2', !bad.length, { tab, key, bad: [...new Set(bad)].slice(0, 4), kinds: new Set(seen).size });
      }
      const open = await drawer(page).count();
      await id(page, 'detail-back').focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(600);
      const m1 = await money(page);
      tc('G-57-3-2', open === 1 && (await drawer(page).count()) === 0 && (await page.locator('.base-body').count()) === 1 && JSON.stringify(m0) === JSON.stringify(m1), { tab, at: 'Enter trên ✖', open, m0, m1 });
    }
  });

  test('G-57-4-1 chạm món khác khi ngăn mở: đổi tại chỗ, không đóng mở lại', async ({ page }) => {
    await boot(page, 932, 430);
    for (const tab of TABS) {
      await openTab(page, tab);
      await card(page, tab, 0).tap();
      await expect(drawer(page)).toBeVisible();
      await page.waitForTimeout(700);
      await drawer(page).evaluate((e) => ((e as unknown as { __same: number }).__same = 1));
      const t0 = (await drawer(page).innerText()).slice(0, 80);
      const free = await page.locator(CARD[tab]).evaluateAll((es) => {
        const left = document.querySelector('[data-testid="detail-pane"].drawer')!.getBoundingClientRect().left;
        return es.map((e, i) => ({ i, r: e.getBoundingClientRect() })).filter((x) => x.i > 0 && x.r.right <= left && x.r.bottom <= innerHeight).map((x) => x.i);
      });
      if (!free.length && tab === 'bag') { console.log('G-57-4-1 bag: ngăn che hết lưới, không còn món thấy được (C-5 không áp dụng)'); continue; }
      if (!free.length) { tc('G-57-4-1', false, { tab, why: 'không còn món nào không bị che' }); continue; }
      const i = free.at(-1)!;
      await card(page, tab, i).tap();
      await page.waitForTimeout(60);
      const st = await drawer(page).evaluate((e) => ({ same: (e as unknown as { __same?: number }).__same === 1, running: e.getAnimations().filter((x) => x.playState === 'running').length }));
      const t1 = (await drawer(page).innerText()).slice(0, 80);
      const sel = await card(page, tab, i).getAttribute('class');
      tc('G-57-4-1', st.same && st.running === 0 && /selected/.test(sel!) && (await drawer(page).count()) === 1, { tab, i, ...st, doiChu: t0 !== t1 });
    }
  });

  test('G-57-7-1 giảm chuyển động: mở, đổi món, đóng hiện / ẩn ngay', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await boot(page, 932, 430);
    for (const tab of TABS) {
      await openTab(page, tab);
      await card(page, tab, 0).tap();
      const probe = () => drawer(page).evaluate((e) => ({ run: e.getAnimations().filter((a) => a.playState === 'running' && Number(a.effect?.getTiming().duration ?? 0) > 20).length, x: Math.round(e.getBoundingClientRect().x), css: getComputedStyle(e).animationName + ' ' + getComputedStyle(e).animationDuration + ' ' + getComputedStyle(e).transitionDuration }));
      const a = await probe();
      await page.waitForTimeout(500);
      const b = await probe();
      tc('G-57-7-1', a.run === 0 && a.x === b.x, { tab, at: 'mở', a, b });
      await id(page, 'detail-back').tap();
      await page.waitForTimeout(40);
      tc('G-57-7-1', (await drawer(page).count()) === 0, { tab, at: 'đóng' });
    }
  });

  test('G-57-5-2 Trấn Phái: mở từ Balo đang có ngăn, và mở thẳng: không ngăn, không khoá sót', async ({ page }) => {
    await boot(page, 667, 375);
    const talent = async (at: string) => {
      await page.waitForTimeout(1500);
      const s = await page.evaluate(() => ({ drawer: document.querySelectorAll('.detail-col.drawer').length, empty: document.body.innerText.includes('Chạm một món'), inert: document.querySelectorAll('[inert]').length, ring: !!document.querySelector('[data-testid="talent-ring"], [data-testid^="talent-node-"]'), host: document.querySelectorAll('.drawer-host > .detail-col').length }));
      tc('G-57-5-2', s.drawer === 0 && !s.empty && s.inert === 0 && s.ring && s.host === 0, { at, ...s });
      await snap(page, `G-57-5-2_${at.replace(/\W+/g, '-')}`);
    };
    await openTab(page, 'bag');
    await card(page, 'bag').tap();
    await expect(drawer(page)).toBeVisible();
    // Ngăn che hàng nhóm của Balo: bấm bằng lệnh DOM để giữ nguyên ngăn đang mở khi đổi nhóm.
    await page.getByLabel('Sách kỹ năng').first().evaluate((e) => (e as HTMLElement).click());
    await id(page, 'book-sub-talent').evaluate((e) => (e as HTMLElement).click());
    await talent('từ Balo đang mở ngăn');
    const node = page.locator('[data-testid^=talent-node-]').first();
    await node.tap();
    await page.waitForTimeout(500);
    await page.keyboard.press('Tab');
    tc('G-57-5-2', (await where(page)) !== 'body', { at: 'Tab trong Trấn Phái', focus: await where(page) });
    await openTab(page, 'bag');
    await page.getByLabel('Sách kỹ năng').first().tap();
    await id(page, 'book-sub-talent').tap();
    await talent('mở thẳng');
  });

  test('G-62-2-1 dòng bộ: chạm, Enter, A tay cầm mở / gọn; đổi món về gọn', async ({ page }) => {
    await page.addInitScript(PAD);
    const { set } = await boot(page, 667, 375);
    await openTab(page, 'bag');
    const setId = await run<string>(page, `return [...app.service.view(app.store.get().charId).items.values()].find((i) => i.templateId === '${set}')?.id ?? '';`);
    const other = page.locator(`${CARD.bag}:not([data-item="${setId}"])`).first();
    const row = id(page, 'set-row');
    const state = () => row.getAttribute('aria-expanded');
    const pickSet = async () => { const c = page.locator(`${CARD.bag}[data-item="${setId}"]`); await pickCard(page, c); await expect(row).toBeVisible(); };
    await pickSet();
    const hb = (await row.boundingBox())!;
    tc('G-62-2-1', hb.height >= 43.5 && (await state()) === 'false', { at: 'mới mở', h: hb.height, st: await state() });
    for (const how of ['chạm', 'Enter', 'A'] as const) {
      const act = async () => { if (how === 'chạm') await row.tap(); else { await row.focus(); if (how === 'Enter') await page.keyboard.press('Enter'); else await press(page, 0); } await page.waitForTimeout(400); };
      await act();
      const open = await state();
      const geo = await page.evaluate(() => {
        const d = document.querySelector('[data-testid="detail-pane"].drawer')!;
        const tip = d.querySelector('[data-testid="set-tip"]');
        const act = d.querySelector('.actions')!.getBoundingClientRect();
        const sc = tip?.parentElement as HTMLElement | undefined;
        const s = sc?.getBoundingClientRect();
        return { tip: !!tip, overAction: s ? Math.round(s.bottom - act.top) : null, drawerScroll: (d as HTMLElement).scrollHeight - (d as HTMLElement).clientHeight, scroll: sc ? sc.scrollHeight - sc.clientHeight : 0 };
      });
      if (how === 'chạm') await snap(page, 'G-62-2-1_mo');
      const fit = await inside(page);
      tc('G-62-2-1', open === 'true' && geo.tip && geo.overAction! <= 1 && geo.drawerScroll <= 1 && !fit.bad.length, { how, open, ...geo, fit: fit.bad });
      await act();
      tc('G-62-2-1', (await state()) === 'false' && (await id(page, 'set-tip').count()) === 0, { how, at: 'gọn lại', st: await state() });
    }
    await row.tap();
    await other.scrollIntoViewIfNeeded();
    const free = await other.boundingBox();
    const left = (await drawer(page).boundingBox())!.x;
    if (free && free.x + free.width <= left) await other.tap();
    else { await id(page, 'detail-back').tap(); await other.tap(); }
    await page.waitForTimeout(300);
    await id(page, 'detail-back').tap();
    await pickSet();
    tc('G-62-2-1', (await state()) === 'false', { at: 'đổi món rồi quay lại', st: await state() });
  });

  test('G-62-4-1 667x375 tai thỏ, món bộ tên dài: tên, chip, dòng bộ, hàng nút thấy ngay ở 3 màn', async ({ page }) => {
    const { set } = await boot(page, 667, 375, SA);
    // Cửa hàng / Xưởng không chắc có món bộ: đặt đúng món bộ tên dài vào quầy (chỉ lớp đọc), công thức giữ thật.
    await run(page, `const svc = app.service, orig = svc.view.bind(svc); svc.view = (i) => { const v = orig(i); if (!v?.shop) return v; const it = [...v.items.values()].find((x) => x.templateId === '${set}'); if (!it) return v; return { ...v, shop: { ...v.shop, offers: [{ ...it, offerId: 'off-set', price: 10, purchased: false }, ...v.shop.offers.slice(1)] } }; };`);
    for (const tab of TABS) {
      await openTab(page, tab);
      let c = card(page, tab, 0);
      if (tab === 'bag') {
        const setId = await run<string>(page, `return [...app.service.view(app.store.get().charId).items.values()].find((i) => i.templateId === '${set}')?.id ?? '';`);
        c = page.locator(`${CARD.bag}[data-item="${setId}"]`);
      }
      if (tab === 'craft') {
        const n = await page.locator(CARD.craft).count();
        let best = 0, len = 0;
        for (let i = 0; i < n; i++) { const t = (await card(page, 'craft', i).locator('b').first().innerText()).length; if (t > len) { len = t; best = i; } }
        c = card(page, 'craft', best);
      }
      await pickCard(page, c);
      await expect(drawer(page)).toBeVisible();
      await page.waitForTimeout(700);
      const s = await drawer(page).evaluate((d) => {
        const vis = (e: Element | null) => { if (!e) return null; const r = e.getBoundingClientRect(), p = d.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + Math.min(r.width / 2, 20), r.top + r.height / 2); return r.top >= p.top - 1 && r.bottom <= Math.min(p.bottom, innerHeight - 21) + 1 && !!hit && (e.contains(hit) || hit.contains(e)); };
        return { name: vis([...d.querySelectorAll<HTMLElement>('h3, h4, b, strong, .dt-name')].find((e) => e.textContent!.trim() === (d as HTMLElement).innerText.split('\n').map((l) => l.trim()).filter((l) => l && l !== '✖')[0]) ?? null), chip: vis([...d.querySelectorAll<HTMLElement>('*')].find((e) => !e.children.length && /^\+?\s*(Thường|Hiếm|Sử thi|Huyền thoại|Thần thoại)$/.test(e.textContent!.trim())) ?? null), row: vis(d.querySelector('[data-testid="set-row"]')), actions: vis(d.querySelector('.actions, .craft-go')), scroll: (d as HTMLElement).scrollHeight - (d as HTMLElement).clientHeight, classes: [...d.querySelectorAll('.dt-top *')].map((e) => e.tagName + '.' + e.className).slice(0, 12), text: (d as HTMLElement).innerText.slice(0, 120) };
      });
      const fit = await inside(page);
      const needSet = tab !== 'craft';
      tc('G-62-4-1', s.name === true && s.actions === true && s.scroll <= 1 && !fit.bad.length && (!needSet || s.row === true), { tab, ...s, fit: fit.bad });
      await snap(page, `G-62-4-1_${tab}`);
    }
  });
});

// ───────────── G-57-3-4: ngăn mở khi đội bắt đầu / thắng ván, rớt mạng rồi nối lại ─────────────
test('G-57-3-4 hai bé: Balo có ngăn mở lúc đội trưởng 🚀 / thắng / rớt mạng: đóng được, không khoá chết', async ({ browser }) => {
  test.setTimeout(400_000);
  const size = { width: 667, height: 375 };
  const A = await player(browser, 'Bo', { size });
  const B = await player(browser, 'Kem', { size });
  const code = await create(A.page);
  await join(B.page, code);
  const openBagB = async () => {
    await B.page.evaluate(() => { const app = window.__mca!.app as unknown as { store: { get(): { charId: string } }; openBag(): void }; app.openBag(); });
    await expect(B.page.locator('[data-testid=bag-body]')).toBeVisible({ timeout: 20_000 });
    await B.page.locator('[data-testid^=doll-slot-]').first().tap();
    if (!(await drawer(B.page).count())) {
      const it = B.page.locator(CARD.bag).first();
      if (await it.count()) await it.tap();
    }
    return (await drawer(B.page).count()) === 1;
  };
  const after = async (at: string) => {
    await B.page.waitForTimeout(1500);
    const s = await B.page.evaluate(() => ({ drawer: document.querySelectorAll('.detail-col.drawer').length, bag: !!document.querySelector('[data-testid=bag-body]'), inert: [...document.querySelectorAll('[inert]')].filter((e) => e.getClientRects().length).length, screen: (window.__mca!.app as unknown as { store: { get(): { screen: string } } }).store.get().screen }));
    if (s.drawer) await id(B.page, 'detail-back').tap();
    await B.page.waitForTimeout(500);
    const closed = (await drawer(B.page).count()) === 0;
    tc('G-57-3-4', closed && s.inert === 0, { at, ...s, dongDuoc: closed });
    await B.page.keyboard.press('Escape');
    await B.page.waitForTimeout(800);
  };
  const opened = await openBagB().catch((e) => String(e).slice(0, 100));
  tc('G-57-3-4', opened === true, { at: 'mở ngăn ở sảnh', opened });
  await id(A.page, 'lobby-start').tap();
  await A.page.waitForFunction(() => !!window.__mca?.party(), undefined, { timeout: 90_000 });
  await B.page.waitForTimeout(3000);
  await after('đội trưởng 🚀 khi ngăn đang mở');
  await B.page.waitForFunction(() => !!window.__mca?.party() && !!window.__mca?.hud(), undefined, { timeout: 60_000 });
  const inMaze = await openBagB().catch((e) => String(e).slice(0, 100));
  tc('G-57-3-4', inMaze === true, { at: 'mở ngăn trong ván', inMaze });
  await B.page.context().setOffline(true);
  await B.page.waitForTimeout(4000);
  await B.page.context().setOffline(false);
  await after('rớt mạng rồi nối lại');
  if (await openBagB().catch(() => false)) {
    await win(A.page);
    await B.page.waitForTimeout(3000);
    await after('ván kết thúc khi ngăn đang mở');
  }
  await snap(B.page, 'G-57-3-4_sau');
});
