import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, newGameByKeyboard, waitForMaze, submitCreate } from './helpers';

// Charlie K-251227-199: chiêu khóa theo vũ khí. Cầm Kiếm không gắn / không tung được chiêu Búa (cảm ứng 667×375, phím + tay cầm 1920×1080);
// mặc vũ khí trong ván qua Balo (đường thường) → hero.weapon + ô chiêu đổi ngay (BUG-K184-01).
const OUT = 'Docs/qa/weapon-skill-lock';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const heroKeys = (page: Page) => page.evaluate(`(() => { const s = window.__mca.maze().world.hero.skills; return ['K','L','SPACE'].map((k) => s[k] ? s[k].id : null); })()`) as Promise<(string | null)[]>;
const untilKeys = (page: Page, hammer: boolean) =>
  page.waitForFunction(`(() => { const w = window.__mca.maze().world; const ids = ['K','L','SPACE'].map((k) => w.hero.skills[k] && w.hero.skills[k].id); return w.hero.weapon === '${hammer ? 'hammer' : 'sword'}' && ids.every((i) => i && i.endsWith('_hammer') === ${hammer}); })()`, null, { timeout: 8_000 });

/** Vào ván Hộ vệ cấp 50, có Kiếm (đang mặc) + Búa trong balo. Trả tên 2 món. */
async function setup(page: Page) {
  await newGameByKeyboard(page, 'Bo');
  return app<{ sword: string; hammer: string; swordName: string; hammerName: string }>(
    page,
    `app.updateSettings({ cheats: true }); await app.runCheat('level 50'); const id = app.store.get().charId;
     const find = (t) => [...app.content.itemTemplates.values()].find((x) => x.weaponType === t && x.minLevel <= 1 && !x.craftOnly);
     const s = find('sword'), h = find('hammer');
     const r = await app.service.dispatch({ type: 'dev.grant', charId: id, requestId: crypto.randomUUID(), items: [{ templateId: s.id, level: 1, rarity: 'rare' }, { templateId: h.id, level: 1, rarity: 'rare' }] });
     await app.cmd('item.equip', { itemId: r.value.itemIds[0] });
     return { sword: r.value.itemIds[0], hammer: r.value.itemIds[1], swordName: s.name, hammerName: h.name };`,
  );
}

/** Mặc món trong Balo của ván bằng thao tác thường: mở Balo → chọn món → "Mặc vào" → đóng. */
async function equipViaBag(page: Page, name: string) {
  await app(page, 'app.openBag();');
  // Khổ điện thoại: ô lưới `bag-item`; khổ rộng: dòng `.item-line` trong danh sách.
  await page.locator(`[data-testid="bag-item"][aria-label*="${name}"]`).or(page.locator(`[data-testid="bag-list"] .item-line`, { hasText: name })).first().click();
  await page.getByTestId('equip').click();
  await app(page, 'app.closeBag();');
}

/** Gắn chiêu Búa vào ô K (giả lập chiêu sót lại), bấm bằng `fire`, trả các sự kiện tung/chặn. */
async function pressWithForeign(page: Page, fire: () => Promise<void>) {
  await page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const s = window.__mca.app.content.classKit.weaponSkills.find((x) => x.id === 'kit_guardian_tho_10_hammer');
    w.hero.skills.K = { ...s, key: 'K' }; w.hero.maxMana = 999; w.hero.mana = 999; w.hero.cooldownUntil.K = 0;
    window.__ev = []; if (!w.__o) { w.__o = w.emit.bind(w); w.emit = (e) => { if (e.type === 'skillCast' || e.type === 'skillFail') window.__ev.push(e.type + ':' + (e.skillId || e.reason)); return w.__o(e); }; } })()`);
  await fire();
  await page.waitForTimeout(700);
  return page.evaluate(`window.__ev`) as Promise<string[]>;
}
/** Bấm lại với bộ chiêu thật (sau khi dựng lại từ hồ sơ): phải tung chiêu Kiếm. */
async function pressReal(page: Page, fire: () => Promise<void>) {
  await page.evaluate(`(() => { window.__mca.app.emitCharacter(); const w = window.__mca.maze().world; w.hero.mana = 999; w.hero.cooldownUntil.K = 0; window.__ev = []; })()`);
  await fire();
  await page.waitForTimeout(700);
  return page.evaluate(`window.__ev`) as Promise<string[]>;
}

async function check(page: Page, names: { hammerName: string; swordName: string }, fire: () => Promise<void>, shot: string) {
  await equipViaBag(page, names.hammerName); // Búa trước → chiêu Búa có thật trong ô, rồi đổi về Kiếm
  await untilKeys(page, true);
  await equipViaBag(page, names.swordName);
  await untilKeys(page, false);
  expect((await heroKeys(page)).some((k) => k?.endsWith('_hammer'))).toBe(false); // ô chiêu không nhận chiêu Búa
  const ev = await pressWithForeign(page, fire);
  expect(ev.some((e) => e.endsWith('_hammer') && e.startsWith('skillCast')), ev.join()).toBe(false);
  expect(ev).toContain('skillFail:locked');
  const real = await pressReal(page, fire);
  expect(real.some((e) => e.startsWith('skillCast:kit_guardian_') && !e.endsWith('_hammer')), real.join()).toBe(true);
  await page.screenshot({ path: `${OUT}/${shot}.png` });
}

test.describe('phím 1920×1080', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  test('cầm Kiếm: chiêu Búa không tung được', async ({ page }) => {
    const n = await setup(page);
    await check(page, n, () => page.keyboard.press('k'), 'phim-1920');
  });
});

test.describe('tay cầm 1920×1080', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  test('cầm Kiếm: chiêu Búa không tung được', async ({ page }) => {
    await page.addInitScript(() => {
      const pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
      (window as any).__pad = pad;
      navigator.getGamepads = () => [pad as unknown as Gamepad, null, null, null];
    });
    const n = await setup(page);
    const tap = async () => {
      await page.evaluate(() => { const b = (window as any).__pad.buttons[1]; b.pressed = true; b.value = 1; });
      await page.waitForTimeout(150);
      await page.evaluate(() => { const b = (window as any).__pad.buttons[1]; b.pressed = false; b.value = 0; });
    };
    await check(page, n, tap, 'tay-cam-1920');
  });
});

test('cảm ứng 667×375: cầm Kiếm, chiêu Búa không tung được', async ({ browser }: { browser: Browser }) => {
  const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
  void _d;
  const vp = { width: 667, height: 375 };
  const ctx = await browser.newContext({ ...IPAD, baseURL: test.info().project.use.baseURL, viewport: vp, screen: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Bo');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  const n = await app<{ hammerName: string; swordName: string }>(
    page,
    `app.updateSettings({ cheats: true }); await app.runCheat('level 50'); const id = app.store.get().charId;
     const find = (t) => [...app.content.itemTemplates.values()].find((x) => x.weaponType === t && x.minLevel <= 1 && !x.craftOnly);
     const s = find('sword'), h = find('hammer');
     const r = await app.service.dispatch({ type: 'dev.grant', charId: id, requestId: crypto.randomUUID(), items: [{ templateId: s.id, level: 1, rarity: 'rare' }, { templateId: h.id, level: 1, rarity: 'rare' }] });
     await app.cmd('item.equip', { itemId: r.value.itemIds[0] });
     return { swordName: s.name, hammerName: h.name };`,
  );
  await check(page, n, () => page.getByTestId('touch-k').tap(), 'cam-ung-667');
  await ctx.close();
});

test.describe('đổi vũ khí trong ván qua Balo (BUG-K184-01)', () => {
  test.use({ viewport: { width: 667, height: 375 } });
  test('Búa ↔ Kiếm: hero.weapon và ô chiêu đổi ngay, 2 lần liền', async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    const n = await setup(page);
    await equipViaBag(page, n.swordName);
    await untilKeys(page, false);
    const sword = await heroKeys(page);
    for (let i = 0; i < 2; i++) {
      await equipViaBag(page, n.hammerName);
      await untilKeys(page, true);
      const hammer = await heroKeys(page);
      expect(hammer.map((k) => k!.replace('_hammer', ''))).toEqual(sword); // ô map sang chiêu cùng hệ cùng mốc
      await equipViaBag(page, n.swordName);
      await untilKeys(page, false);
      expect(await heroKeys(page)).toEqual(sword);
    }
    await page.screenshot({ path: `${OUT}/doi-vu-khi.png` });
    expect(errs, errs.join('\n')).toEqual([]);
  });
});
