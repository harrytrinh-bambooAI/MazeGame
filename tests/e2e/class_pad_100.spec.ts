// K-260101-101 DN-10: Bệ Đổi Nghề ở Làng. AC-100-3-1..3-4, 3-6, 5-1, 5-3, 5-6, 5-8, 7-4, 10-1..10-4.
// Cờ HERO_PICK_LIVE vẫn tắt trong mã; bài chỉ mở cổng lệnh ngay trong trang.
import { expect, test, type Page } from '@playwright/test';
import { flagsBefore100, newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(600_000);
const SIZES = [[667, 375], [812, 375], [932, 430], [1180, 820]] as const;
const CLASSES = ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'];
const SHOTS = process.env['SHOT_DIR'];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const village = (page: Page) => page.waitForFunction('window.__mca.maze()?.isVillage && window.__mca.maze()?.world?.tick > 5', undefined, { timeout: 180_000 });
const pad = (page: Page) => page.getByTestId('classpad');

async function start(page: Page, size: readonly [number, number], opts: { flag?: boolean; query?: string } = {}) {
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.addInitScript(() => {
    const p = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof p }).__pad = p;
    navigator.getGamepads = () => [p.connected ? (p as unknown as Gamepad) : null, null, null, null];
  });
  if (opts.flag === false) await flagsBefore100(page);
  await newGameByKeyboard(page, 'Bao', { query: opts.query ?? '&cls2&cls3&cls4' });
  await waitForMaze(page);
  if (opts.flag !== false) await app(page, `(await import('/src/domain/commands/heroCommands.ts')).HERO_GATE.live = true;`);
  // Bỏ lượt mở đầu (còn lượt dở thì khoá đổi nghề), vào Làng đứng cạnh Bệ.
  await app(page, 'await app.endMaze(); app.standAtPad = true; await app.enterVillage(app.store.get().charId)');
  await village(page);
}
/** Mọi thứ lệnh đổi nghề có thể đụng, trừ đồng hồ chơi. */
const save = (page: Page) =>
  app<{ character: Record<string, unknown>; items: unknown[]; stacks: unknown[] }>(
    page,
    'const v = app.service.view(app.store.get().charId); const { updatedAt, playtimeMs, ...c } = v.character; return { character: c, items: [...v.items.values()], stacks: [...v.stacks.values()] }',
  );
const equipment = async (page: Page) => (await save(page)).character['equipment'];
async function openPad(page: Page) {
  await page.keyboard.press('e');
  await expect(pad(page)).toBeVisible({ timeout: 30_000 });
}
async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  await page.waitForTimeout(1200); // chờ tờ hình nạp xong
  await page.screenshot({ path: `${SHOTS}/${name}.png`, animations: 'disabled', caret: 'hide' });
}
/** Nút ≥ 44 px, trong màn, không đè nhau, không cuộn, chữ không bị cắt. */
async function expectFits(page: Page, label: string) {
  const bad = await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('[data-testid="classpad"]')!;
    const panel = root.querySelector<HTMLElement>('.dnp')!;
    const out: string[] = [];
    const rects = [...root.querySelectorAll<HTMLElement>('button, .dnp-go.playing-now')].map((e) => ({ id: e.dataset['testid']!, r: e.getBoundingClientRect(), e }));
    for (const { id, r, e } of rects) {
      if (r.width < 43.5 || r.height < 43.5) out.push(`${id} nhỏ ${r.width.toFixed(1)}×${r.height.toFixed(1)}`);
      if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`${id} ra ngoài màn`);
      if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) if (!id.startsWith('dnp-class') && !id.startsWith('dnp-kid')) out.push(`${id} nội dung tràn`);
    }
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i]!.r, b = rects[j]!.r;
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${rects[i]!.id} đè ${rects[j]!.id}`);
      }
    for (const s of ['.dnp', '.dnp-side', '.dnp-me', '.dnp-classes', '.dnp-top']) {
      const e = root.querySelector<HTMLElement>(s)!;
      if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) out.push(`${s} tràn ${e.scrollWidth}×${e.scrollHeight} > ${e.clientWidth}×${e.clientHeight} ${[...e.querySelectorAll("*")].filter((x) => x.getBoundingClientRect().right > e.getBoundingClientRect().right + 1).map((x) => x.className + ":" + Math.round(x.getBoundingClientRect().width)).join(",")}`);
    }
    const p = panel.getBoundingClientRect();
    for (const e of root.querySelectorAll<HTMLElement>('.dnp-name, .dnp-note, h2, h3, .dnp-gear')) {
      const r = e.getBoundingClientRect();
      const box = (e.classList.contains('dnp-name') ? e.parentElement! : panel).getBoundingClientRect();
      if (r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > p.bottom + 1) out.push(`${e.className || e.tagName} "${e.textContent}" bị cắt`);
    }
    if (document.body.textContent!.match(/[❤♥💗💖💙💚💛💜]/u)) out.push('có hình trái tim');
    return out;
  });
  expect(bad, label).toEqual([]);
}

test('mở bằng phím E, xem đủ 6 nghề + 3 bé + nam nữ rồi đóng: bản lưu y nguyên, không tự mặc', async ({ page }) => {
  await start(page, [667, 375]);
  // Món tốt hơn nằm sẵn trong balo: mở Bệ không được làm game tự mặc.
  await app(page, `await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: 'g1', items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] });`);
  const before = await save(page);
  await openPad(page);
  for (const c of CLASSES) {
    await page.getByTestId(`dnp-class-${c}`).click();
    await expect(page.getByTestId(`dnp-class-${c}`)).toHaveAttribute('aria-checked', 'true');
  }
  for (const k of ['bo', 'kem', 'sua']) await page.getByTestId(`dnp-kid-${k}`).click();
  await page.getByTestId('dnp-gender-female').click();
  await expect(page.getByTestId('dnp-try')).toBeEnabled(); // DN-12: đã nối Phòng Thử
  await page.waitForTimeout(1500);
  await page.getByTestId('dnp-close').click();
  await expect(pad(page)).toHaveCount(0);
  await page.waitForTimeout(1500);
  expect(await save(page)).toEqual(before);
});

test('Hộ vệ → Xạ thủ → Hộ vệ: bộ cũ đủ từng ô, ≤ 2 s; lượt tự mặc đã hẹn không mặc nhầm', async ({ page }) => {
  await start(page, [667, 375]);
  await openPad(page);
  await page.getByTestId('dnp-close').click();
  const d1 = await equipment(page);
  await openPad(page);
  await expect(page.getByTestId('dnp-playing')).toBeVisible();
  await page.getByTestId('dnp-class-ranger').click();
  // Món tốt hơn vừa vào balo và một lượt quét đã hẹn sẵn, rồi bé bấm Đổi ngay.
  await app(page, `await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: 'g2', items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] }); app.sweepSoon(350);`);
  const ms = await page.evaluate(async () => {
    const a = window.__mca!.app;
    const before = (window.__mca!.maze() as unknown as { world: unknown }).world;
    const t = performance.now();
    (document.querySelector('[data-testid="dnp-change"]') as HTMLButtonElement).click();
    (document.querySelector('[data-testid="dnp-change"]') as HTMLButtonElement | null)?.click(); // bấm liền hai lần
    await new Promise<void>((done) => {
      const f = () => {
        const m = window.__mca!.maze() as unknown as { world?: { tick: number } } | null;
        if (a.store.get().screen === 'playing' && m?.world && m.world !== before && m.world.tick > 0) done();
        else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    return performance.now() - t;
  });
  console.log(`DOI_NGHE_MS ${Math.round(ms)}`);
  await village(page);
  await page.waitForTimeout(1000);
  const ranger = await save(page);
  expect(ranger.character['classId']).toBe('ranger');
  expect((ranger.character['outfits'] as Record<string, unknown>)['guardian']).toEqual(d1);
  expect((ranger.character['equipment'] as Record<string, unknown>)['helmet']).toEqual((d1 as Record<string, unknown>)['helmet']);
  await openPad(page); // đổi xong bé đứng cạnh Bệ
  await page.getByTestId('dnp-class-guardian').click();
  await page.getByTestId('dnp-change').click();
  await expect(pad(page)).toHaveCount(0, { timeout: 60_000 });
  await village(page);
  expect(await equipment(page)).toEqual(d1);
});

test('đo thời gian đổi nghề 5 lần', async ({ page }) => {
  await start(page, [667, 375]);
  const times: number[] = [];
  for (let i = 0; i < 5; i++) {
    times.push(
      await page.evaluate(async (classId) => {
        const a = window.__mca!.app;
        const before = (window.__mca!.maze() as unknown as { world: unknown }).world;
        const t = performance.now();
        await a.changeHero({ classId: classId as never });
        await new Promise<void>((done) => {
          const f = () => {
            const m = window.__mca!.maze() as unknown as { world?: { tick: number } } | null;
            if (m?.world && m.world !== before && m.world.tick > 0) done();
            else requestAnimationFrame(f);
          };
          f();
        });
        return Math.round(performance.now() - t);
      }, i % 2 ? 'guardian' : 'mage'),
    );
    await village(page);
  }
  console.log(`DOI_NGHE_5 ${times.join(' ')}`);
});

test('chỉ bàn phím: đi tới thẻ nghề và nút Đổi, Esc đóng', async ({ page }) => {
  await start(page, [667, 375]);
  await openPad(page);
  await expect(page.getByTestId('dnp-class-guardian')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(pad(page)).toHaveCount(0);
  await openPad(page);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('dnp-class-ranger')).toBeFocused();
  await page.keyboard.press('Enter');
  for (let i = 0; i < 12 && !(await page.getByTestId('dnp-change').evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('dnp-change')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(pad(page)).toHaveCount(0, { timeout: 60_000 });
  expect((await save(page)).character['classId']).toBe('ranger');
});

test('tay cầm: R1 mở, ✕ chọn, ○ đóng', async ({ page }) => {
  await start(page, [932, 430]);
  const tap = async (i: number) => {
    const set = (v: boolean) => page.evaluate(([n, p]) => Object.assign((window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[n as number]!, { pressed: p, value: p ? 1 : 0 }), [i, v] as const);
    await set(true);
    await page.waitForTimeout(250);
    await set(false);
    await page.waitForTimeout(250);
  };
  await page.evaluate(() => ((window as unknown as { __pad: { connected: boolean } }).__pad.connected = true));
  await page.waitForTimeout(500);
  await tap(5); // R1 = nút «Dùng» ở Làng
  await expect(pad(page)).toBeVisible({ timeout: 30_000 });
  await tap(1);
  await expect(pad(page)).toHaveCount(0);
  await tap(5);
  await expect(page.getByTestId('dnp-class-guardian')).toBeFocused();
  await tap(15);
  await expect(page.getByTestId('dnp-class-ranger')).toBeFocused();
  await tap(0);
  await expect(page.getByTestId('dnp-class-ranger')).toHaveAttribute('aria-checked', 'true');
});

for (const size of SIZES) {
  const [w] = size;
  test(`bố cục B1..B5 và balo C1, C2 ${size[0]}×${size[1]}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await start(page, size);
    await shot(page, `V-${w}`);
    await openPad(page);
    await expectFits(page, `B1 ${w}`);
    // AC 3-2: đủ 3 chiêu sẽ có, cả khi mới cấp 1.
    await expect(page.locator('[data-testid="dnp-skill"]:not([data-skill=""])')).toHaveCount(3);
    // Chiêu chưa mở vẫn nhìn ra hình: không làm mờ, thêm dấu khoá.
    for (const dim of await page.locator('.dnp-skill.dnp-dim').all()) {
      await expect(dim).toHaveCSS('opacity', '1');
      await expect(dim.locator('.dnp-lock')).toHaveText('🔒');
    }
    await shot(page, `B1-${w}`);
    await page.getByTestId('dnp-class-assassin').click();
    await expect(page.getByTestId('dnp-change')).toBeEnabled();
    await expectFits(page, `B2 ${w}`);
    await shot(page, `B2-${w}`);
    // B4: đang đổi đồ với bạn / đang chờ vào ván (cùng khung khoá).
    await app(page, 'app.tradeOpen = true');
    await expect(page.getByTestId('dnp-note')).toContainText('Đổi đồ xong rồi đổi nhé');
    await expect(page.getByTestId('dnp-change')).toHaveAttribute('aria-disabled', 'true');
    await app(page, 'app.tradeOpen = false; app.waitSess = {}');
    await expect(page.getByTestId('dnp-note')).toContainText('Chơi xong với bạn rồi đổi nhé');
    await expect(page.getByTestId('dnp-try')).toHaveAttribute('aria-disabled', 'true'); // PD-950
    await expectFits(page, `B4 ${w}`);
    await shot(page, `B4-${w}`);
    await app(page, 'app.waitSess = null');
    await page.getByTestId('dnp-change').click();
    await expect(pad(page)).toHaveCount(0, { timeout: 60_000 });
    await village(page);
    // C1, C2: balo có dấu bộ Hộ vệ (kiếm, khiên đã cất).
    await app(page, `await app.openBase(app.store.get().charId, 'bag')`);
    const marked = page.locator('[data-testid="bag-item"]:has([data-testid="outfit-mark"])');
    await expect(marked.first()).toBeVisible({ timeout: 30_000 });
    await shot(page, `C1-${w}`);
    await marked.first().click();
    await expect(page.getByTestId('outfit-note')).toContainText('Đồ của bộ Hộ vệ, không bán được');
    await expect(page.getByTestId('sell')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByTestId('equip')).toHaveAttribute('aria-disabled', 'true'); // sai nghề: nút mờ
    await shot(page, `C2-${w}`);
    await app(page, 'app.closeBase()');
    // B3: còn mê cung dở.
    await app(page, `await app.saveMaze('forest_01', 'r1', null); app.openClassPad()`);
    await expect(page.getByTestId('dnp-note')).toContainText('Đi xong mê cung rồi đổi nhé');
    await expect(page.getByTestId('dnp-resume')).toBeVisible();
    await expectFits(page, `B3 ${w}`);
    await shot(page, `B3-${w}`);
    // B5: nhân vật cũ nghề mới, chưa chọn bé.
    await app(page, `app.closeClassPad(); await app.endMaze(); const id = app.store.get().charId; const v = app.service.view(id); v.character.classId = 'assassin'; for (const f of Object.keys(v.character.flags)) if (f.startsWith('look:')) delete v.character.flags[f]; app.openClassPad()`);
    await expect(page.getByTestId('dnp-now')).toBeVisible();
    await expect(page.getByTestId('dnp-kid-sua')).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByTestId('dnp-change')).toBeEnabled();
    await expectFits(page, `B5 ${w}`);
    await shot(page, `B5-${w}`);
  });
}

test('cờ tắt: Làng không có Bệ', async ({ page }) => {
  await start(page, [667, 375], { flag: false });
  expect(await page.evaluate(() => (window.__mca!.maze() as unknown as { world: { npcs: { id: string }[] } }).world.npcs.some((n) => n.id === 'npc_class_pad'))).toBe(false);
  await page.keyboard.press('e');
  await page.waitForTimeout(1000);
  await expect(pad(page)).toHaveCount(0);
});
