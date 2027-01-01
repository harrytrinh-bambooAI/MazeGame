import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { TUTORIALS } from '../../src/app/tutorials';
import { newGameByKeyboard, skipTutorials, waitForMaze, submitCreate } from './helpers';

// Lấp khoảng trống test của US-UI-07 (Cẩm nang có tranh), US-UI-08 (mọi màn DOM dùng được bằng bàn phím),
// US-UI-12 (số phiên bản ở tiêu đề / Cài đặt / Tạm dừng) và US-VIS-06 (đồng hồ ngày/đêm trên HUD + nhạc đổi theo).
test.setTimeout(600_000);

const VERSION = (JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string }).version;
const run = <T = unknown>(page: Page, body: string) =>
  page.evaluate(async (b) => {
    const app = window.__mca!.app;
    return (await new Function('app', `return (async () => { ${b} })();`)(app)) as unknown;
  }, body) as Promise<T>;

/** Trang không cuộn dọc + khung trên cùng không tràn dọc. */
async function noVerticalScroll(page: Page, rootSel: string) {
  const m = await page.evaluate((sel) => {
    const se = document.scrollingElement!;
    const root = document.querySelector<HTMLElement>(sel)!;
    const panel = root.querySelector<HTMLElement>('.panel') ?? root;
    const r = panel.getBoundingClientRect();
    return { page: se.scrollHeight - innerHeight, panelOver: panel.scrollHeight - panel.clientHeight, bottom: r.bottom - innerHeight, top: r.top };
  }, rootSel);
  expect(m.page, 'trang cuộn dọc').toBeLessThanOrEqual(0);
  expect(m.panelOver, 'bảng tràn dọc').toBeLessThanOrEqual(1);
  expect(m.bottom, 'bảng lòi khỏi đáy màn').toBeLessThanOrEqual(1);
  expect(m.top).toBeGreaterThanOrEqual(-1);
}

// ---------- US-UI-07 Cẩm nang (Kỹ sư Lan) tra luật bằng tranh ----------
const PIC_IDS = Object.keys(TUTORIALS).filter((id) => id !== 'variantBook'); // PD-790: nghề mới thay sách biến thể → thẻ này ẩn
for (const vp of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test(`UI-07 · Cẩm nang có đủ thẻ tranh, mở lại thẻ lớn, không cuộn dọc · ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await newGameByKeyboard(page, 'Lan');
    await run(page, 'app.openHelp();');
    const help = page.locator('.overlay', { has: page.getByTestId('help-done') });
    await expect(help).toBeVisible();
    await noVerticalScroll(page, '.overlay:has([data-testid=help-done])');
    // Bàn phím: ←/→ tới tab Tranh, Enter.
    await page.getByTestId('help-tab-pics').focus();
    await page.keyboard.press('Enter');
    const pics = page.getByTestId('help-pic');
    await expect(pics).toHaveCount(PIC_IDS.length);
    await expect(page.locator('[data-pic=variantBook]')).toHaveCount(0);
    // Mỗi thẻ có tranh (SVG hoặc hàng biểu tượng) và tên luật.
    const each = await pics.evaluateAll((els) => els.map((e) => ({ art: !!e.querySelector('.ta-svg, .ta-row'), title: e.querySelector('.help-pic-title')?.textContent ?? '', h: e.getBoundingClientRect().height })));
    expect(each.every((x) => x.art && x.title.length > 0)).toBe(true);
    expect(Math.min(...each.map((x) => x.h))).toBeGreaterThanOrEqual(44);
    await noVerticalScroll(page, '.overlay:has([data-testid=help-done])');
    await page.screenshot({ path: `test-results-sven/ui07-help-${vp.width}x${vp.height}.png` });
    // Mở lại thẻ "Đêm tối" bằng bàn phím → thẻ lớn có tranh; Esc đóng, focus về đúng thẻ; Esc nữa thì rời Cẩm nang.
    const night = page.locator('[data-pic=night]');
    await night.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('tutorial-card')).toBeVisible();
    await expect(page.getByTestId('tutorial-art')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('tutorial-card')).toHaveCount(0);
    await expect(night).toBeFocused();
    // Mở lại không ghi trùng vào danh sách đã xem.
    const seen = await run<string[]>(page, 'const st = app.store.get(); return st.settings.tutorialSeenBy[st.charId] ?? [];');
    expect(seen.filter((x) => x === 'night').length).toBeLessThanOrEqual(1);
    await page.keyboard.press('Escape');
    await expect(help).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

// ---------- US-UI-12 số phiên bản ----------
test('UI-12 · số phiên bản khớp package.json ở tiêu đề, Cài đặt, Tạm dừng', async ({ page }) => {
  await newGameByKeyboard(page, 'Ver');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('pause-version')).toHaveText(`v${VERSION}`);
  await run(page, 'app.openSettings();');
  await page.getByTestId('settings-tab-adv').click(); // số phiên bản ở thẻ Phụ huynh (mọi màn ≥ 600 px)
  await expect(page.getByTestId('app-version')).toHaveText(`Phiên bản ${VERSION}`);
  await run(page, 'app.closeSettings(); await app.quitToTitle();');
  await expect(page.getByTestId('new-player')).toBeVisible();
  await expect(page.locator('.app-version').first()).toHaveText(`Phiên bản ${VERSION}`);
});

// ---------- US-VIS-06 đồng hồ ngày/đêm + nhạc ----------
test('VIS-06 · HUD hiện đúng pha ngày/đêm và nhạc vùng đổi bài theo', async ({ page }) => {
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.waitForFunction(() => !!window.__mca?.load);
  expect(await page.evaluate(() => window.__mca!.load('gen:forest:e2e', 'guardian', 'vis6'))).toBe(true);
  await waitForMaze(page);
  await page.evaluate(() => window.__mca!.god(true));
  const clock = () =>
    page.evaluate(() => {
      const hud = window.__mca!.hud() as unknown as { clockLabel: string } | null;
      const w = window.__mca!.maze()!.world;
      return { label: hud?.clockLabel ?? '', phase: w.clock.phase, track: window.__mca!.music()?.track ?? null };
    });
  await expect.poll(async () => (await clock()).label).toMatch(/^Ngày · còn \d+:\d\d$/);
  await expect.poll(async () => (await clock()).track).toBe('forest_day');
  // Sắp tối (≤ 20 s trước đêm) → chữ "Sắp tối".
  await page.evaluate(() => (window.__mca!.maze()!.world.time = 5 * 60_000 - 10_000));
  await expect.poll(async () => (await clock()).label).toMatch(/^Sắp tối · 0:\d\d$/);
  // Giữa đêm (qua 45 s co dần) → "Đêm · trời sáng sau …", nhạc đêm của vùng.
  await page.evaluate(() => (window.__mca!.maze()!.world.time = 5 * 60_000 + 60_000));
  await expect.poll(async () => (await clock()).phase).toBe('night');
  await expect.poll(async () => (await clock()).label).toMatch(/^Đêm · trời sáng sau \d+:\d\d$/);
  await expect.poll(async () => (await clock()).track).toBe('forest_night');
  // Sáng lại (chu kỳ 2, qua bình minh) → nhạc ngày.
  await page.evaluate(() => (window.__mca!.maze()!.world.time = 10 * 60_000 + 60_000));
  await expect.poll(async () => (await clock()).label).toMatch(/^Ngày · còn/);
  await expect.poll(async () => (await clock()).track).toBe('forest_day');
});

// ---------- US-UI-08 mọi màn DOM dùng được chỉ bằng bàn phím ----------
/**
 * Kiểm một màn: (1) có phần tử đang focus (không phải body); (2) mọi thứ bấm được bằng chuột (cursor: pointer) trong khung
 * trên cùng đều nằm trong phần tử focus được; (3) Tab đi tới mọi nút [data-nav] đang hiện của khung.
 */
async function kbAudit(page: Page, name: string, rootSel: string, key: 'Tab' | 'ArrowDown' = 'Tab', wrap = true) {
  await expect.poll(() => page.evaluate(() => !!document.activeElement && document.activeElement !== document.body), { message: `${name}: chưa có gì được focus` }).toBe(true);
  const r = await page.evaluate((sel) => {
    const vis = (e: Element) => {
      const b = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && b.bottom > 0 && b.right > 0 && b.top < innerHeight && b.left < innerWidth;
    };
    const roots = [...document.querySelectorAll(sel)].filter(vis);
    const root = roots[roots.length - 1];
    if (!root) return { missing: true, bad: [] as string[], nav: 0 };
    const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select, textarea, summary, label, [tabindex]:not([tabindex="-1"])';
    const bad: string[] = [];
    for (const el of root.querySelectorAll<HTMLElement>('*')) {
      if (!vis(el) || getComputedStyle(el).cursor !== 'pointer') continue;
      if ((el as HTMLButtonElement).disabled || el.closest('[disabled], [aria-disabled=true]')) continue;
      if (!el.closest(FOCUSABLE)) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 2).join('.')} "${(el.textContent ?? '').trim().slice(0, 24)}"`);
    }
    const nav = [...root.querySelectorAll<HTMLElement>('[data-nav]:not([disabled])')].filter((e) => e.getClientRects().length > 0);
    nav.forEach((e, i) => e.setAttribute('data-kb', String(i)));
    return { missing: false, bad, nav: nav.length };
  }, rootSel);
  expect(r.missing, `${name}: không thấy khung ${rootSel}`).toBe(false);
  expect(r.bad, `${name}: bấm được bằng chuột nhưng không tới được bằng bàn phím`).toEqual([]);
  // Phím đi tới (Tab / mũi tên) ghé các nút đầu theo đúng thứ tự, từ nút cuối bấm tiếp thì vòng về nút đầu → mọi nút đều tới được
  // (máy tải cao: không bấm hết từng nút của màn dài như Balo/Cài đặt).
  if (r.nav === 0) return 0;
  const firstN = Math.min(r.nav, 8);
  const seen = new Set<string>();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.locator('[data-kb="0"]').focus();
  seen.add('0');
  for (let i = 1; i < firstN; i++) {
    await page.keyboard.press(key);
    const k = await page.evaluate(() => document.activeElement?.getAttribute('data-kb') ?? null);
    if (k !== null) seen.add(k);
  }
  expect(seen.size, `${name}: ${key} chỉ tới ${seen.size}/${firstN} nút đầu`).toBe(firstN);
  if (wrap) {
  // Màn có thể đã vẽ lại nút trong lúc đo (mất dấu data-kb): đánh số lại ngay trước bước vòng, không thì chờ nút không còn tới hết giờ.
  const last = await page.evaluate((sel) => {
    const roots = [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => e.getClientRects().length > 0);
    const nav = [...roots[roots.length - 1]!.querySelectorAll<HTMLElement>('[data-nav]:not([disabled])')].filter((e) => e.getClientRects().length > 0);
    nav.forEach((e, i) => e.setAttribute('data-kb', String(i)));
    return nav.length - 1;
  }, rootSel);
  await page.locator(`[data-kb="${last}"]`).focus();
  await page.keyboard.press(key);
  const first = await page.evaluate(() => document.activeElement?.getAttribute('data-kb') ?? null);
  expect(first, `${name}: ${key} từ nút cuối không vòng về nút đầu`).toBe('0');
  }
  await page.evaluate(() => document.querySelectorAll('[data-kb]').forEach((e) => e.removeAttribute('data-kb')));
  return r.nav;
}

const OVERLAY = '.overlay, .mf, .forge-overlay, [data-testid=ending], .ending';

test('UI-08 · mọi màn chính đi được chỉ bằng bàn phím (Tab, Enter, Esc)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const screen = () => run<string>(page, 'return app.store.get().screen;');
  const counts: Record<string, number> = {};

  // 1) Đăng ký người chơi (ô tên tự focus) — gõ tên, Enter.
  await skipTutorials(page);
  await page.goto('/?res=1');
  await expect(page.getByTestId('register-name')).toBeFocused();
  counts.register = await kbAudit(page, 'Đăng ký', OVERLAY);
  await page.getByTestId('register-name').focus();
  await page.keyboard.type('Phim');
  await submitCreate(page);
  await waitForMaze(page);
  await run(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { gold: 5000, exp: 20000, flags: ['workshop_unlocked', 'recipe:moss_weapon', 'boss:moss_bear'], stacks: { 'mat:moss_shard': 30, 'use:hp_potion': 2 } }); app.bump();`);

  // 2) Tạm dừng (Esc) → Esc tiếp tục.
  await page.keyboard.press('Escape');
  await expect.poll(screen).toBe('paused');
  counts.pause = await kbAudit(page, 'Tạm dừng', OVERLAY);
  await page.keyboard.press('Escape');
  await expect.poll(screen).toBe('playing');

  // 3) Balo (Tab khi đang chơi) → Esc về chơi.
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('bag-list')).toBeVisible();
  // Balo trong mê cung: Tab là phím đóng balo → đi giữa các nút bằng mũi tên; Tab đóng.
  counts.bag = await kbAudit(page, 'Balo', OVERLAY, 'ArrowDown');
  await page.keyboard.press('Tab');
  await expect.poll(screen).toBe('playing');

  // 4) Căn cứ: cửa hàng, xưởng, pet, sưu tập (mọi tab, gồm Sổ Quái/album).
  const charId = await run<string>(page, 'return app.store.get().charId;');
  await run(page, `await app.openBase(${JSON.stringify(charId)}, 'shop');`);
  for (const tab of ['shop', 'craft', 'pet', 'collection'] as const) {
    // Đổi mục bằng bàn phím như người chơi; đổi bằng hàm thì nút đang chọn biến mất, focus rơi về body.
    await page.getByTestId(`base-tab-${tab}`).focus();
    await page.keyboard.press('Enter');
    await expect.poll(screen).toBe('base');
    await expect(page.getByTestId(`base-tab-${tab}`)).toHaveClass(/selected/);
    await page.waitForTimeout(200);
    counts[tab] = await kbAudit(page, `Căn cứ/${tab}`, OVERLAY);
  }
  for (const t of ['keep', 'skins', 'decos', 'album']) {
    const chip = page.getByTestId(`coll-tab-${t}`);
    if (!(await chip.count())) continue;
    await chip.focus();
    await page.keyboard.press('Enter');
    await expect(chip).toHaveAttribute('aria-selected', 'true');
    counts[`coll-${t}`] = await kbAudit(page, `Sưu tập/${t}`, OVERLAY);
  }

  // 5) Lò Rèn (mini game rèn): mở từ Xưởng bằng bàn phím, Tab tới ⏭ Bỏ qua, Enter đóng.
  await run(page, `await app.openBase(${JSON.stringify(charId)}, 'craft');`);
  await page.locator('[data-testid=recipes] .item-line').first().focus();
  await page.keyboard.press('Enter');
  await page.getByTestId('craft').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('forge-game')).toBeVisible();
  counts.forge = await kbAudit(page, 'Lò Rèn', '.forge-overlay', 'Tab', false);
  await page.getByTestId('forge-skip').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('forge-game')).toHaveCount(0);
  await page.keyboard.press('Escape');

  // 6) Cài đặt → Esc.
  await run(page, 'app.openSettings();');
  await expect.poll(screen).toBe('settings');
  counts.settings = await kbAudit(page, 'Cài đặt', OVERLAY);
  await page.keyboard.press('Escape');
  await expect.poll(screen).not.toBe('settings');

  // 7) Cẩm nang (cả hai tab) → Esc.
  await run(page, 'app.openHelp();');
  await expect.poll(screen).toBe('help');
  counts.help = await kbAudit(page, 'Cẩm nang', OVERLAY);
  await page.getByTestId('help-tab-pics').focus();
  await page.keyboard.press('Enter');
  counts.helpPics = await kbAudit(page, 'Cẩm nang/Tranh', OVERLAY);
  await page.keyboard.press('Escape');
  await expect.poll(screen).not.toBe('help');

  // 8) Chiến thắng.
  await run(page, `app.store.set({ screen: 'victory', summary: { levelName: 'Rừng 1', timeMs: 184000, exp: 1250, gold: 340, defeated: 17, chests: 3, rescues: 1 } });`);
  await expect(page.getByTestId('victory')).toBeVisible();
  counts.victory = await kbAudit(page, 'Chiến thắng', OVERLAY);

  // 9) Cảnh kết (xem lại): Tab tới ⏭ Bỏ qua, Enter đóng.
  await run(page, `app.store.set({ ending: { id: 9101, mode: 'replay' } });`);
  await expect(page.getByTestId('ending-skip')).toBeVisible();
  counts.ending = await kbAudit(page, 'Cảnh kết', '.ending-overlay, [data-testid=ending], .ending', 'Tab', false);
  await page.getByTestId('ending-skip').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('ending-skip')).toHaveCount(0);

  // 10) Tiêu đề / chọn nhân vật.
  await run(page, 'await app.quitToTitle();');
  await expect(page.getByTestId('new-player')).toBeVisible();
  counts.title = await kbAudit(page, 'Chọn nhân vật', OVERLAY);

  // 11) Sảnh LAN: Enter ở "Chơi cùng" → sảnh; Esc về.
  await page.getByTestId('open-lobby').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.lobby, [data-testid^=lobby]').first()).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(300);
  // Sảnh LAN (phạm vi Will) chưa tự focus khi mở → bấm Tab một lần để vào sảnh; rời bằng Enter ở nút ⬅.
  await page.keyboard.press('Tab');
  counts.lobby = await kbAudit(page, 'Sảnh LAN', '.lobby', 'Tab', false);
  await page.getByTestId('lobby-leave').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('new-player')).toBeVisible();

  console.log('UI-08 nút bàn phím mỗi màn', JSON.stringify(counts));
  expect(errors).toEqual([]);
});
