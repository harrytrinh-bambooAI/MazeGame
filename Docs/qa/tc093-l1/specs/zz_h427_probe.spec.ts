// PROBE TẠM của Helen (K-251230-427) — KHÔNG commit. Lô 1 TC-093-D1.
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, skipTutorials, waitForMaze, newGameByKeyboard } from './helpers';

const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/h427shots';
mkdirSync(OUT, { recursive: true });
const LOG = `${OUT}/probe.jsonl`;
const rec = (tc: string, data: unknown) => appendFileSync(LOG, JSON.stringify({ tc, t: new Date().toISOString(), data }) + '\n');
test.setTimeout(180_000);
type Mca = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const A = { name: 'A667', width: 667, height: 375, sa: [0, 0, 0, 0] };
const B = { name: 'B932', width: 932, height: 430, sa: [0, 0, 0, 0] };
const C = { name: 'C812', width: 812, height: 375, sa: [0, 47, 21, 47] };
const SIZES = [A, B, C];
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;

async function title(page: Page, s: (typeof SIZES)[number], seed: string[] = [], query = '') {
  await page.setViewportSize({ width: s.width, height: s.height });
  await skipTutorials(page);
  await page.goto('/?res=1' + query);
  await page.waitForFunction(() => (window as Mca).__mca?.app.store.get().screen === 'title');
  await page.evaluate((sa) => (window as Mca).__mcaSafeArea(...sa), s.sa);
  if (seed.length) {
    await page.evaluate(async (names) => {
      const app = (window as Mca).__mca.app;
      const cls = ['guardian', 'ranger', 'mage'];
      for (const [i, n] of names.entries()) {
        await app.createCharacter({ name: n, classId: cls[i % 3], gender: i % 3 === 2 ? 'female' : 'male' });
        await new Promise((r) => setTimeout(r, 15));
      }
    }, seed);
    await page.reload();
    await page.waitForFunction(() => (window as Mca).__mca?.app.store.get().screen === 'title');
    await page.evaluate((sa) => (window as Mca).__mcaSafeArea(...sa), s.sa);
  }
}


test('1-9 bước 3-4: cả 3 tên trùng', async ({ page }) => {
  await title(page, A, ['Sữa', 'Bơ', 'Kem']);
  await page.getByTestId('new-player').click();
  const name = page.getByTestId('register-name');
  const v = await name.inputValue();
  const dis = await page.getByTestId('start').isDisabled();
  const msg = await page.getByTestId('register-msg').innerText().catch(() => '');
  const want = await page.evaluate((n) => (window as Mca).__mca.app.nameProblem(n), v);
  rec('1-9', { name: v, startDisabled: dis, msg, want });
  await page.screenshot({ path: `${OUT}/1-9-ba-ten-trung.png` });
});

for (const s of [A, B]) test('1-10 bước 3: 🎲 khi đã có Sữa ' + s.name, async ({ page }) => {
  {
    await title(page, s, ['Sữa']);
    await page.getByTestId('new-player').click();
    const seen: string[] = [];
    for (let i = 0; i < 20; i++) {
      await page.getByTestId('name-dice').click();
      seen.push(await page.getByTestId('register-name').inputValue());
    }
    const probs = await page.evaluate((ns) => ns.map((n: string) => (window as Mca).__mca.app.nameProblem(n)), seen);
    const dice = await page.getByTestId('name-dice').boundingBox();
    rec('1-10b-' + s.name, { seen: [...new Set(seen)], blocked: probs.filter((p: unknown) => p).length, dice, aria: await page.getByTestId('name-dice').getAttribute('aria-label') });
  }
});

test('1-11 + X-1: 🎲 có trong DOM, luồng ID', async ({ page }) => {
  await title(page, A);
  rec('1-11', { dice: await page.evaluate(() => document.querySelector('[data-testid=name-dice]') !== null) });
  await page.close();
});

test('X-1 luồng ID: đăng ký', async ({ page }) => {
  await page.addInitScript(() => {
    (window as Mca).__typed = 0;
    for (const t of ['keydown', 'input']) addEventListener(t, (e) => { if (e.isTrusted) (window as Mca).__typed++; }, true);
  });
  await title(page, A, [], '&id');
  const idOn = await page.evaluate(() => new URLSearchParams(location.search).has('id'));
  const name = page.getByTestId('register-name');
  const t0 = Date.now();
  await expect(name).toHaveValue('Sữa', { timeout: 3000 });
  const dt = Date.now() - t0;
  const dis1 = await page.getByTestId('start').isDisabled();
  const cards = page.locator('.class-card');
  await cards.nth(1).click();
  const v2 = await name.inputValue();
  await cards.nth(2).click();
  const v3 = await name.inputValue();
  const dis2 = await page.getByTestId('start').isDisabled();
  await page.reload();
  await expect(name).toHaveValue('Sữa');
  await page.evaluate(() => { (window as Mca).__typed = 0; });
  await page.getByTestId('start').click();
  await page.waitForTimeout(2500);
  const state = await page.evaluate(() => ({ screen: (window as Mca).__mca.app.store.get().screen, maze: !!(window as Mca).__mca.maze(), typed: (window as Mca).__typed, chars: (window as Mca).__mca.app.store.get().characters?.length ?? null }));
  const body = await page.evaluate(() => document.body.innerText.slice(0, 200));
  await page.screenshot({ path: `${OUT}/X-1-id-flow.png` });
  rec('X-1', { idOn, dt, dis1, v2, v3, dis2, state, body });
  const cont = page.getByRole('button').filter({ hasText: /Chơi|Vào|Tiếp|Đã nhớ/ });
  rec('X-1-buttons', { n: await cont.count(), texts: await cont.allInnerTexts() });
});

const NAMES = Array.from({ length: 14 }, (_, i) => `Bé${i + 1}`);
for (const s of SIZES) test('X-2 nhiều hồ sơ ' + s.name, async ({ page }) => {
  const names = NAMES;
  {
    await title(page, s, names);
    const m = await page.evaluate(() => {
      const hero = document.querySelector('.account.hero [data-testid=continue]') as HTMLElement | null;
      const r = hero?.getBoundingClientRect();
      const conts = [...document.querySelectorAll('[data-testid=continue]')].map((e) => { const q = e.getBoundingClientRect(); return { w: q.width, h: q.height }; });
      const ov = document.querySelector('.overlay.center') as HTMLElement;
      const scrollers = [...document.querySelectorAll('*')].filter((e) => { const cs = getComputedStyle(e); return (cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 1; }).map((e) => e.className || e.tagName);
      return { n: conts.length, hero: r ? { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height } : null, vw: innerWidth, vh: innerHeight, minCont: Math.min(...conts.map((c) => Math.min(c.w, c.h))), sh: ov.scrollHeight, ch: ov.clientHeight, doc: document.documentElement.scrollHeight - document.documentElement.clientHeight, scrollers };
    });
    rec('X-2-' + s.name, m);
    await page.screenshot({ path: `${OUT}/X-2-${s.name}.png` });
  }
});

for (const s of SIZES) test('1-13 + R-12: tab Căn cứ ' + s.name, async ({ page }) => {
  {
    await title(page, s);
    await page.getByTestId('start').click();
    await waitForMaze(page);
    await page.evaluate((sa) => (window as Mca).__mcaSafeArea(...sa), s.sa);
    await page.evaluate(async () => { const app = (window as Mca).__mca.app; await app.openBase(app.store.get().charId, 'bag'); });
    await expect(page.locator('.base-tab').first()).toBeVisible();
    await page.keyboard.press('Tab');
    const sel = page.locator('.base-tab.selected');
    const cnt = await sel.count();
    const other = page.locator('.base-tab:not(.selected)').first();
    await other.focus();
    const css = await page.evaluate(() => {
      const g = (e: Element) => { const q = getComputedStyle(e); return { o: q.outlineStyle, bg: q.backgroundColor }; };
      const tabs = [...document.querySelectorAll('.base-tab')] as HTMLElement[];
      return { sel: g(document.querySelector('.base-tab.selected')!), foc: g(document.activeElement!), aria: document.querySelector('.base-tab.selected')!.getAttribute('aria-selected'), count: document.querySelectorAll('.base-tab.selected').length, tabs: tabs.map((t) => { const r = t.getBoundingClientRect(); return { id: t.dataset.testid, w: r.width, h: r.height, nav: t.hasAttribute('data-nav') }; }) };
    });
    rec('1-13-' + s.name, { cnt, ...css });
    // R-12: duyệt tab, đo cuộn
    const ids: string[] = await page.evaluate(() => [...document.querySelectorAll('.base-tab')].map((t) => (t as HTMLElement).dataset.testid!));
    const per: unknown[] = [];
    for (const id of ids) {
      await page.evaluate((i) => (document.querySelector(`[data-testid="${i}"]`) as HTMLElement).click(), id);
      await page.waitForTimeout(350);
      per.push({ id, ...(await page.evaluate(() => {
        const p = (document.querySelector('.panel') ?? document.querySelector('.overlay')) as HTMLElement;
        const ov = document.querySelector('.overlay') as HTMLElement;
        const sc = [...document.querySelectorAll('.panel, .panel *')].filter((e) => { const cs = getComputedStyle(e); return (cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 1; }).map((e) => `${(e as HTMLElement).className}:${e.scrollHeight}>${e.clientHeight}`);
        return { panelSH: p.scrollHeight, panelCH: p.clientHeight, ovSH: ov.scrollHeight, ovCH: ov.clientHeight, doc: document.documentElement.scrollHeight - innerHeight, scrollers: sc };
      })) });
      if (id.endsWith('pet')) await page.screenshot({ path: `${OUT}/R-12-pet-${s.name}.png` });
    }
    rec('R-12-' + s.name, per);
  }
});

async function touchGame(browser: Browser, w: number, h: number, sa: readonly number[], extraInit?: (p: Page) => Promise<void>) {
  const ctx = await browser.newContext({ ...IPAD, baseURL: test.info().project.use.baseURL, viewport: { width: w, height: h }, screen: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  if (extraInit) await extraInit(page);
  await page.goto('/?res=1');
  await page.getByTestId('start').tap();
  await waitForMaze(page);
  await page.evaluate((s) => {
    const st = document.documentElement.style;
    st.setProperty('--sa-t', `${s[0]}px`); st.setProperty('--sa-r', `${s[1]}px`); st.setProperty('--sa-b', `${s[2]}px`); st.setProperty('--sa-l', `${s[3]}px`);
    window.dispatchEvent(new Event('resize'));
  }, sa);
  await page.waitForTimeout(700);
  return { ctx, page };
}
const keysOf = (page: Page) => page.evaluate(() => ['touch-j', 'touch-k', 'touch-l', 'touch-space'].map((id) => { const e = document.querySelector(`[data-testid="${id}"]`) as HTMLElement; return { id, key: e.querySelector('.tb-key')?.textContent, label: e.querySelector('.tb-label')?.textContent, locked: e.classList.contains('locked'), aria: e.getAttribute('aria-label'), mode: document.querySelector('[data-testid=touch-controls]')!.getAttribute('data-mode') }; }));

test('2-5 + X-3 + X-4 + X-5: cảm ứng', async ({ browser }) => {
  const { ctx, page } = await touchGame(browser, 667, 375, [0, 0, 0, 0]);
  const t0 = await keysOf(page);
  rec('2-5', t0);
  // X-4: so cấp mở với kitNextLevel
  const kit = await page.evaluate(async () => {
    const path = '/src/domain/character/classKit.ts';
    const { kitNextLevel } = (await import(/* @vite-ignore */ path)) as { kitNextLevel: (c: unknown, k: string, l: number) => number | null };
    const app = (window as Mca).__mca.app;
    const ch = app.character;
    return { cls: ch.classId, level: ch.level, next: kitNextLevel(app.content, ch.classId, ch.level), classKit: !!(window as Mca).__mca.maze().world.classKit };
  });
  rec('X-4', { kit, slots: t0 });
  // X-3: touch → keyboard (bấm phím) → touch (chạm)
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(500);
  const t1 = await keysOf(page);
  await page.touchscreen.tap(300, 200);
  await page.waitForTimeout(500);
  const t2 = await keysOf(page);
  rec('X-3', { touch0: t0, keyboard: t1, touch2: t2 });
  await ctx.close();
  // X-5 giảm chuyển động
  const ctx2 = await browser.newContext({ ...IPAD, baseURL: test.info().project.use.baseURL, viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await ctx2.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  const p2 = await ctx2.newPage();
  await p2.goto('/?res=1');
  await p2.getByTestId('start').tap();
  await waitForMaze(p2);
  await p2.waitForTimeout(800);
  const an = await p2.evaluate(() => ['touch-k', 'touch-l', 'touch-space'].map((id) => { const e = document.querySelector(`[data-testid="${id}"]`) as HTMLElement; const cs = getComputedStyle(e); return { id, locked: e.classList.contains('locked'), an: cs.animationName, tr: cs.transitionDuration, outline: cs.outlineStyle }; }));
  const shots1 = await p2.evaluate(() => (document.querySelector('[data-testid=touch-k]') as HTMLElement).getAnimations().length);
  rec('X-5', { an, animations: shots1 });
  await ctx2.close();
});

test('2-8 tay cầm', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.addInitScript(() => {
    const pad = { id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as Mca).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
  await newGameByKeyboard(page);
  await page.waitForTimeout(500);
  await page.evaluate(() => (window as Mca).__mca.app.updateSettings({ touchControls: 'on' }));
  await page.evaluate(() => ((window as Mca).__pad.connected = true));
  await expect(page.getByTestId('touch-controls')).toHaveAttribute('data-mode', 'pad');
  await page.waitForTimeout(500);
  rec('2-8', await keysOf(page));
  await page.screenshot({ path: `${OUT}/2-8-pad.png` });
});

// ===== E1-4 =====
const QSIZES = [{ w: 667, h: 375, sa: '' }, { w: 932, h: 430, sa: '' }, { w: 812, h: 375, sa: '0,50,21,50' }] as const;

async function openReal(page: Page, storyId: string) {
  await page.evaluate(async (sid) => {
    const app = (window as Mca).__mca.app;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 0, flags: [] });
    await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
    await app.play(charId, app.storyLevelId(app.content.storyById.get(sid)!));
  }, storyId);
  await page.waitForFunction((sid) => ((window as Mca).__mca.app.store.get().levelId ?? '').endsWith('|s=' + sid), storyId);
  await page.waitForFunction(() => !!(window as Mca).__mca?.maze()?.world);
  await page.waitForTimeout(700);
  await page.getByTestId('touch-objective').tap();
  await expect(page.getByTestId('quest-map')).toBeVisible();
}

for (const { w, h, sa } of QSIZES) {
  test.describe(`quest ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    test('4-12 + X-9 + 4-7 + 4-13 + 4-14', async ({ page }) => {
      const errs: string[] = [];
      page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
      await newGameByKeyboard(page, 'Bo', sa ? { query: `&sa=${sa}` } : {});
      await openReal(page, 'MQ01-01');
      const doors = await page.evaluate(() => {
        const app = (window as Mca).__mca.app;
        return [...document.querySelectorAll('[data-testid^=quest-door-]')].filter((e) => (e as HTMLElement).dataset.testid !== 'quest-door-go').map((b) => {
          const id = (b as HTMLElement).dataset.testid!.replace('quest-door-', '');
          const rg = app.content.regionById.get(id);
          const kids = [...b.children] as HTMLElement[];
          const r = b.getBoundingClientRect();
          return { id, firstAriaHidden: kids[0]?.getAttribute('aria-hidden'), iconText: kids[0]?.textContent, text: (b as HTMLElement).innerText.replace(/\s+/g, ' '), aria: b.getAttribute('aria-label'), regName: rg?.name, range: rg?.levelRange, w: r.width, h: r.height };
        });
      });
      rec(`4-12-${w}`, doors);
      const cols = await page.evaluate(() => {
        const q = (s: string) => document.querySelector<HTMLElement>(`[data-testid=${s}]`)!.getBoundingClientRect();
        const p = document.querySelector<HTMLElement>('.qb-panel')!;
        const pr = p.getBoundingClientRect();
        const st = getComputedStyle(document.documentElement);
        const sa = ['--sa-t', '--sa-r', '--sa-b', '--sa-l'].map((k) => parseFloat(st.getPropertyValue(k)) || 0);
        const d = q('quest-doors'), m = q('quest-map'), l = q('quest-list');
        return { vw: innerWidth, vh: innerHeight, sa, panel: { x: pr.x, r: pr.right, y: pr.y, b: pr.bottom, w: pr.width }, doors: { x: d.x, r: d.right }, map: { x: m.x, r: m.right, ratio: m.width / pr.width }, list: { x: l.x, r: l.right }, sh: p.scrollHeight, ch: p.clientHeight, doc: document.documentElement.scrollHeight - innerHeight };
      });
      rec(`X-9-${w}`, cols);
      rec(`canvas-${w}`, await page.evaluate(() => { const c = document.querySelector('[data-testid=quest-map] canvas') as HTMLCanvasElement; const m = document.querySelector('[data-testid=quest-map]') as HTMLElement; const l = document.querySelector('[data-testid=quest-list]') as HTMLElement; const r = (e: Element) => { const b = e.getBoundingClientRect(); return { x: b.x, r: b.right, w: b.width, h: b.height }; }; return { canvas: r(c), map: r(m), list: r(l), mapOverflowX: m.scrollWidth - m.clientWidth, cw: c.width, ch: c.height }; }));
      await page.screenshot({ path: `${OUT}/4-board-${w}x${h}.png` });
      if (w === 667) {
      // 4-7: ≥ 5 quest
      const ids = await page.evaluate(() => { const a = (window as Mca).__mca.app; return [...a.content.storyById.values()].filter((q: Mca) => q.exp > 0 || q.gold > 0).slice(0, 40).map((q: Mca) => q.id as string); });
      const picks = ['MQ01-01', ...ids.filter((i: string) => i !== 'MQ01-01')].slice(0, 5);
      const rows: unknown[] = [];
      for (const sid of picks) {
        await page.getByTestId('quest-board-close').tap().catch(() => {});
        await openReal(page, sid);
        rows.push(await page.evaluate((id) => {
          const a = (window as Mca).__mca.app;
          const q = a.content.storyById.get(id);
          const card = document.querySelector('[data-testid=quest-story]') as HTMLElement;
          const rw = card.querySelector('[data-testid=quest-reward]') as HTMLElement | null;
          const grants = Object.values(q.grants).some((v: unknown) => v != null && !(typeof v === 'object' && Object.keys(v as object).length === 0));
          return { id, exp: q.exp, gold: q.gold, grants, reward: rw?.innerText.replace(/\s+/g, ' '), hasGiftIcon: !!rw?.textContent?.includes('🎁'), hasRewardText: !!q.rewardText && card.innerText.includes(q.rewardText), rewardText: q.rewardText ?? null, step: [...card.querySelectorAll('.qb-step')].map((e) => (e as HTMLElement).innerText.slice(0, 12)), count: card.querySelector('[data-testid=quest-count]')?.textContent };
        }, sid));
      }
      rec('4-7', rows);
      }
      // 4-13 / 4-14 / X-10 synthetic
      await page.getByTestId('quest-board-close').tap().catch(() => {});
      await page.evaluate(() => (window as Mca).__mca.app.store.set({}));
      const synth = async (withMap: boolean, doorsN: number, steps: { done: boolean }[]) => {
        await page.evaluate(async ({ withMap, doorsN, steps }) => {
          const path = '/src/app/questBoardApi.ts';
          const { questBoard } = (await import(/* @vite-ignore */ path)) as { questBoard: { open: (d: unknown) => void; close: () => void } };
          questBoard.close();
          const px = new Uint8ClampedArray(40 * 30 * 4).fill(120);
          const all = [{ id: 'forest', label: 'Màn 1 · 1–5', name: 'Rừng' }, { id: 'crystal_mine', label: 'Màn 2 · 6–10', name: 'Mỏ' }];
          questBoard.open({
            fallback: '',
            stories: [{ id: 'S0', name: 'Quest thử', steps: steps.map((s, i) => ({ text: 'Bước ' + (i + 1), done: s.done, progress: s.done ? 1 : 0, target: 1 })), where: { icon: '🌲', name: 'Rừng' }, giver: 'Bác Lâm', reward: { exp: 150, gold: 10, grants: true } }],
            ...(withMap ? { map: { title: 'Màn thử', badge: 'Màn 1', gw: 40, gh: 30, pixels: px, hero: { x: 5, y: 5 }, exits: [], doors: all.slice(0, doorsN), onGo: () => {} } } : {}),
          });
        }, { withMap, doorsN, steps });
        await page.waitForTimeout(400);
      };
      await synth(true, 2, [{ done: true }, { done: false }, { done: false }]);
      const s13a = await page.evaluate(() => ({ marks: [...document.querySelectorAll('.qb-step')].map((e) => (e as HTMLElement).innerText.slice(0, 2)), count: document.querySelector('[data-testid=quest-count]')!.textContent, reward: (document.querySelector('[data-testid=quest-reward]') as HTMLElement).innerText }));
      await synth(true, 2, [{ done: true }, { done: true }, { done: false }]);
      const s13b = await page.evaluate(() => ({ marks: [...document.querySelectorAll('.qb-step')].map((e) => (e as HTMLElement).innerText.slice(0, 2)), count: document.querySelector('[data-testid=quest-count]')!.textContent }));
      await synth(true, 2, [{ done: true }, { done: true }, { done: true }]);
      const sX10 = await page.evaluate(() => ({ marks: [...document.querySelectorAll('.qb-step')].map((e) => (e as HTMLElement).innerText.slice(0, 2)), count: document.querySelector('[data-testid=quest-count]')!.textContent, reward: (document.querySelector('[data-testid=quest-reward]') as HTMLElement | null)?.innerText ?? null }));
      rec('4-13-' + w, { a: s13a, b: s13b });
      rec('X-10-synth-' + w, sX10);
      const meas = () => page.evaluate(() => {
        const p = document.querySelector<HTMLElement>('.qb-panel')!;
        const d = document.querySelector<HTMLElement>('[data-testid=quest-doors]');
        const m = document.querySelector<HTMLElement>('[data-testid=quest-map]');
        const l = document.querySelector<HTMLElement>('[data-testid=quest-list]')!;
        const dr = d?.getBoundingClientRect();
        return { doorsInDom: !!d, doorsW: dr?.width ?? null, doorsDisplay: d ? getComputedStyle(d).display : null, mapInDom: !!m, mapRatio: m ? m.getBoundingClientRect().width / p.getBoundingClientRect().width : null, listW: l.getBoundingClientRect().width, panelW: p.getBoundingClientRect().width, sh: p.scrollHeight, ch: p.clientHeight, doc: document.documentElement.scrollHeight - innerHeight };
      });
      await synth(true, 0, [{ done: false }]);
      rec('4-14a-' + w, await meas());
      await page.screenshot({ path: `${OUT}/4-14a-${w}.png` });
      await synth(false, 0, [{ done: false }]);
      rec('4-14b-' + w, await meas());
      await page.screenshot({ path: `${OUT}/4-14b-${w}.png` });
      rec('errs-' + w, errs);
    });
  });
}

test('X-3b đổi chế độ bằng Cài đặt (on ↔ auto ↔ on) trên PC', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await newGameByKeyboard(page);
  await page.waitForTimeout(500);
  const out: Record<string, unknown> = {};
  for (const [k, v] of [['on1', 'on'], ['auto', 'auto'], ['on2', 'on']] as const) {
    await page.evaluate((x) => (window as Mca).__mca.app.updateSettings({ touchControls: x }), v);
    await page.waitForTimeout(600);
    out[k] = await keysOf(page);
  }
  rec('X-3b', out);
});

for (const [w, h, sa] of [[667, 375, [0, 0, 0, 0]], [812, 375, [0, 47, 21, 47]], [932, 430, [0, 0, 0, 0]]] as const) {
  for (const lefty of [false, true]) {
    test(`3-14/3-15 DR-20 ${w}x${h} lefty=${lefty}`, async ({ browser }) => {
      const { ctx, page } = await touchGame(browser, w, h, sa);
      if (lefty) { await page.evaluate(() => (window as Mca).__mca.app.updateSettings({ touchLefty: true })); await page.waitForTimeout(800); }
      await page.evaluate(async () => { const app = (window as Mca).__mca.app; await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId!, requestId: crypto.randomUUID(), stacks: { 'use:lantern': 3 } }); });
      await page.waitForTimeout(700);
      const m = await page.evaluate(() => {
        const hud = (window as Mca).__mca.hud();
        const rects = hud.touchUi.buttonRects().filter((b: Mca) => b.r.w > 0) as { id: string; r: { x: number; y: number; w: number; h: number } }[];
        const pot = rects.find((b) => b.id.includes('potion') && !b.id.includes('pick'));
        return { ids: rects.map((b) => b.id), pot, rects };
      });
      const potion = m.rects.find((b) => b.id === 'touch-potion') ?? m.pot!;
      const pr = potion.r;
      const centre = { x: w * 0.25, y: h * 0.25, w: w * 0.5, h: h * 0.5 };
      const hit = (a: Mca, b: Mca) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      const circ = (a: Mca, b: Mca) => Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2) < (a.w + b.w) / 2 - 1;
      const overlaps = m.rects.filter((b) => b.id !== potion.id && circ(pr, b.r)).map((b) => b.id);
      rec(`3-14-${w}-${lefty ? 'L' : 'R'}`, { potion: pr, ids: m.ids, minSide: Math.min(pr.w, pr.h), hitCentre: hit(pr, centre), overlaps, saOk: { l: pr.x >= sa[3], r: pr.x + pr.w <= w - sa[1], b: pr.y + pr.h <= h - sa[2] }, sp: m.rects.find((b) => b.id === 'touch-space')?.r });
      await page.screenshot({ path: `${OUT}/3-14-${w}-${lefty ? 'L' : 'R'}.png` });
      await ctx.close();
    });
  }
}

for (const [w, h] of [[667, 375], [932, 430], [812, 375]] as const) {
  test.describe(`R-12 Pet ${w}x${h} sa21`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    test('tab Pet có bé đồng hành, vùng an toàn dưới 21', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo', { query: '&sa=0,59,21,59' });
      await page.evaluate(async () => { const app = (window as Mca).__mca.app; app.updateSettings({ cheats: true }); const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 200000 }); await app.cmd('pet.choose', { petId: 'titach' }); await app.openBase(id, 'pet'); });
      await page.waitForTimeout(1000);
      const r = await page.evaluate(() => {
        const de = document.documentElement; const t = document.querySelector('.pet-tab') as HTMLElement | null; const bad: string[] = [];
        if (t) for (const e of [t, ...Array.from(t.querySelectorAll<HTMLElement>('*'))]) { const cs = getComputedStyle(e); if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 1) bad.push(`${e.className} ${e.scrollHeight}>${e.clientHeight}`); }
        return { petTab: !!t, scrollY: de.scrollHeight - innerHeight, bad, bottom: t ? Math.round(t.getBoundingClientRect().bottom) : null, inner: innerHeight, petWith: document.querySelectorAll('[data-testid=pet-with]').length };
      });
      rec(`R-12-pet-${w}`, r);
      await page.screenshot({ path: `${OUT}/R-12-pet-sa21-${w}.png` });
    });
  });
}

test('1-3b lastPlayedAt bằng nhau / không có', async ({ page }) => {
  await title(page, A, ['Sữa', 'Bơ', 'Kem']);
  for (const mode of ['equal', 'missing'] as const) {
    await page.evaluate((md) => {
      const app = (window as Mca).__mca.app;
      const st = app.store.get();
      const acc: Record<string, unknown> = {};
      for (const c of st.characters) { const a = { ...(st.accounts[c.id] ?? {}) }; if (md === 'equal') a.lastPlayedAt = 1000; else delete a.lastPlayedAt; acc[c.id] = a; }
      app.store.set({ accounts: acc });
    }, mode);
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const names = [...document.querySelectorAll('.account')].map((e) => e.querySelector('.account-name')?.textContent);
      const hero = [...document.querySelectorAll('.account.hero')].map((e) => e.querySelector('.account-name')?.textContent);
      const small = [...document.querySelectorAll('[data-testid=continue]')].map((e) => e.getBoundingClientRect()).filter((b) => b.width < 44 || b.height < 44).length;
      return { names, hero, small, total: document.querySelectorAll('[data-testid=continue]').length };
    });
    rec('1-3b-' + mode, r);
  }
});

test('X-1b luồng ID: chạm ▶ sau Nhớ ID vào game', async ({ page }) => {
  await title(page, A, [], '&id');
  await page.getByTestId('start').click();
  await page.waitForTimeout(1500);
  const btns = await page.evaluate(() => [...document.querySelectorAll('button')].map((b) => ({ t: b.innerText.trim().slice(0, 12), id: b.dataset.testid ?? '' })));
  const go = page.locator('button', { hasText: '▶' }).first();
  await go.click();
  await page.waitForFunction(() => !!(window as Mca).__mca.maze(), null, { timeout: 30_000 }).catch(() => {});
  rec('X-1b', { btns, maze: await page.evaluate(() => !!(window as Mca).__mca.maze()) });
});

test('2-2 cỡ chữ số cấp + 2-6 lên cấp thật', async ({ browser }) => {
  const { ctx, page } = await touchGame(browser, 667, 375, [0, 0, 0, 0]);
  const fs = await page.evaluate(() => ['touch-k', 'touch-l', 'touch-space'].map((id) => {
    const e = document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    const all = [...e.querySelectorAll('*')].map((x) => ({ c: (x as HTMLElement).className, t: (x.textContent ?? '').trim().slice(0, 6), px: parseFloat(getComputedStyle(x).fontSize), vis: getComputedStyle(x).display !== 'none' && (x as HTMLElement).getBoundingClientRect().width > 0 }));
    return { id, all };
  }));
  rec('2-2', fs);
  const out = await page.evaluate(async () => {
    const app = (window as Mca).__mca.app;
    const read = () => ['touch-k', 'touch-l', 'touch-space'].map((id) => { const e = document.querySelector(`[data-testid="${id}"]`) as HTMLElement; return { id, locked: e.classList.contains('locked'), t: e.textContent, d: getComputedStyle(e).outlineStyle }; });
    const before = read();
    app.updateSettings({ cheats: true });
    const res = await app.runCheat('level 3');
    (window as Mca).__cheatRes = res;
    await new Promise((r) => setTimeout(r, 1500));
    const after = read();
    return { before, after, level: app.character.level, res: (window as Mca).__cheatRes };
  });
  rec('2-6', out);
  await page.screenshot({ path: `${OUT}/2-6-sau-level3.png` });
  await ctx.close();
});

for (const n of [2, 4, 6, 8, 10]) {
  test(`X-2c ngưỡng cuộn màn ở 812 sa21 n=${n}`, async ({ page }) => {
    await title(page, C, Array.from({ length: n }, (_, i) => `Bé${i + 1}`));
    const m = await page.evaluate(() => { const ov = document.querySelector('.overlay.center') as HTMLElement; const acc = document.querySelector('.accounts') as HTMLElement; return { sh: ov.scrollHeight, ch: ov.clientHeight, accSH: acc.scrollHeight, accCH: acc.clientHeight, ovPadB: getComputedStyle(ov).paddingBottom }; });
    rec('X-2c-' + n, m);
  });
}
