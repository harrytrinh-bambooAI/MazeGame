import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Helen K-251227-116 · KIT-ST / KIT-SL phần giao diện (Balo, phím K/L/Space, tải lại). Ảnh: Docs/qa/class-kit-run/img.
const OUT = 'Docs/qa/class-kit-run/img';
test.setTimeout(120_000);
test.use({ viewport: { width: 667, height: 375 } });
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const sim = <T = unknown>(page: Page, code: string) => page.evaluate(`(() => { const w = window.__mca.maze().world; ${code} })()`) as Promise<T>;
const rows = (page: Page) => page.locator('.char-stats li').allInnerTexts();

async function bagStats(page: Page, id: string, shot: string) {
  await app(page, `await app.openBase('${id}', 'bag');`);
  await page.waitForTimeout(800);
  const r = await rows(page);
  await page.screenshot({ path: `${OUT}/${shot}.png` });
  return r.map((s) => s.replace(/\s+/g, ' '));
}

test('ST UI: Balo Sữa cấp 1 và 50', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, 'return app.store.get().charId;');
  const l1 = await bagStats(page, id, 'ST01-balo-L1');
  console.log('ST-01 UI L1', JSON.stringify(l1));
  await app(page, 'app.closeBase();'); await page.waitForTimeout(300);
  await app(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 50');");
  await page.waitForTimeout(6500);
  const l50 = await bagStats(page, id, 'ST02-balo-L50');
  console.log('ST-02 UI L50', JSON.stringify(l50));
});

test('SL UI: ô khoá trong ván, lưu sau F5, phím K/L/Space, ô trống', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 30'); return app.store.get().charId;");
  await page.waitForTimeout(6500);
  // SL-08: Balo trong ván
  await app(page, 'app.openBag();'); await page.waitForTimeout(500);
  console.log('screen', await app(page, 'return app.store.get().screen;'));
  await page.getByLabel('Sách kỹ năng').first().click();
  await expect(page.getByTestId('kit-vault')).toBeVisible();
  const slot = (n: number) => page.getByTestId(`kit-slot-${n}`).getAttribute('data-skill');
  const before = [await slot(1), await slot(2), await slot(3)];
  const sk = page.getByTestId('kit-skill-kit_guardian_tho_10'); await sk.scrollIntoViewIfNeeded(); await sk.click();
  await page.getByTestId('kit-slot-2').click({ force: true });
  const after = [await slot(1), await slot(2), await slot(3)];
  const hint = await page.getByTestId('kit-hint').innerText();
  const dis = await page.getByTestId('kit-slot-2').getAttribute('aria-disabled');
  const flags = await app<string[]>(page, `return Object.keys(app.service.view('${id}').character.flags).filter(k=>k.startsWith('kitslot'));`);
  console.log('SL-08', JSON.stringify({ before, after, hint, dis, flags }));
  await page.screenshot({ path: `${OUT}/SL08-trong-van.png` });
  await app(page, 'app.closeBag();'); await page.waitForTimeout(500);
  // SL-17 / SL-09: đổi ở căn cứ rồi F5
  await app(page, `await app.openBase('${id}', 'bag');`); await page.waitForTimeout(500);
  await page.getByLabel('Sách kỹ năng').first().click();
  const ids = ['kit_guardian_tho_10', 'kit_guardian_kim_20', 'kit_guardian_tho_30'];
  for (const [i, s] of ids.entries()) { const b = page.getByTestId(`kit-skill-${s}`); await b.scrollIntoViewIfNeeded(); await b.click(); await page.getByTestId(`kit-slot-${i + 1}`).click(); }
  const set = [await slot(1), await slot(2), await slot(3)];
  console.log('SL-17 căn cứ', JSON.stringify(set));
  await page.screenshot({ path: `${OUT}/SL17-can-cu.png` });
  await page.waitForTimeout(1500);
  await page.reload(); await page.waitForTimeout(3000);
  console.log('screen sau F5', await app(page, 'return app.store.get().screen;'));
  const f2 = await app<Record<string, boolean>>(page, `const c = app.service.view('${id}')?.character ?? app.character; return Object.keys(c.flags).filter(k=>k.startsWith('kitslot'));`).catch((e) => String(e));
  console.log('SL-09 cờ sau F5', JSON.stringify(f2));
});

test('SL ván: K/L/Space ra đúng ô (L30); ô 3 trống (L10)', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app<string>(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 30'); return app.store.get().charId;");
  await page.waitForTimeout(6500);
  await app(page, `await app.cmd('kit.setSlot', { slot: 1, skillId: 'kit_guardian_tho_10' }); await app.cmd('kit.setSlot', { slot: 2, skillId: 'kit_guardian_kim_20' }); await app.cmd('kit.setSlot', { slot: 3, skillId: 'kit_guardian_tho_20' });`);
  await sim(page, 'w.hero.mana = w.hero.maxMana; w.hero.hp = w.hero.maxHp;');
  const cd = () => sim<Record<string, number>>(page, 'return { ...w.hero.cooldownUntil, mana: w.hero.mana, now: w.time };');
  const out: string[] = [];
  for (const [key, code] of [['K', 'KeyK'], ['L', 'KeyL'], ['SPACE', 'Space']] as const) {
    await sim(page, 'for (const k of Object.keys(w.hero.cooldownUntil)) w.hero.cooldownUntil[k] = 0; w.hero.mana = w.hero.maxMana;');
    const b = await cd();
    await page.keyboard.down(code); await page.waitForTimeout(120); await page.keyboard.up(code); await page.waitForTimeout(300);
    const a = await cd();
    const fired = Object.keys(a).filter((k) => k !== 'mana' && k !== 'now' && a[k]! > a.now!);
    out.push(`${key}: cooldown set=${JSON.stringify(fired)} mana ${b.mana}->${a.mana}`);
  }
  console.log('SL-12', out.join(' | '));
  await page.screenshot({ path: `${OUT}/SL12-van.png` });
});

test('SL-11: Sữa cấp 10, ô 3 trống, bấm Space', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 10');");
  await page.waitForTimeout(6500);
  console.log('skills L10', await sim(page, 'return Object.entries(w.hero.skills).map(([k,s])=>k+"="+s.id);'));
  await sim(page, 'w.hero.mana = w.hero.maxMana; for (const k of Object.keys(w.hero.cooldownUntil)) w.hero.cooldownUntil[k] = 0;');
  const snap = () => sim<string>(page, 'return JSON.stringify({ cd: w.hero.cooldownUntil, mana: Math.round(w.hero.mana*10)/10 });');
  const b = await snap();
  const errs: string[] = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.keyboard.down('Space'); await page.waitForTimeout(150); await page.keyboard.up('Space'); await page.waitForTimeout(300);
  console.log('SL-11', b, '=>', await snap(), 'errors', JSON.stringify(errs));
  await page.screenshot({ path: `${OUT}/SL11-o3-trong.png` });
});

test('ST UI: tìm chỉ số Balo', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, 'return app.store.get().charId;');
  await app(page, `await app.openBase('${id}', 'bag');`); await page.waitForTimeout(800);
  console.log('BALO L1 text', JSON.stringify((await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 700)));
  await page.screenshot({ path: `${OUT}/ST01-balo-L1.png` });
  await app(page, 'app.closeBase();'); await page.waitForTimeout(300);
  await app(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 50');"); await page.waitForTimeout(6500);
  await app(page, `await app.openBase('${id}', 'bag');`); await page.waitForTimeout(800);
  console.log('BALO L50 text', JSON.stringify((await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 700)));
  await page.screenshot({ path: `${OUT}/ST02-balo-L50.png` });
});

for (const [cls, lv] of [['guardian', 1], ['guardian', 50], ['mage', 50], ['ranger', 50], ['ranger', 1]] as const) {
  test(`ST UI combat ${cls} L${lv}`, async ({ page }) => {
    await newGameByKeyboard(page, 'Bo');
    const id = await app<string>(page, `const c = await app.service.createCharacter({ name: 'T${cls}', classId: '${cls}', gender: 'female' }); await app.service.openCharacter(c.id); await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), exp: ${lv === 1 ? 0 : 50_000_000}, stacks: {} }); return c.id;`);
    const info = await app<string>(page, `const v = app.service.view('${id}'); return JSON.stringify({ level: v.character.level, cls: v.character.classId, equip: v.character.equipment });`);
    console.log(`INFO ${cls} L${lv}`, info);
    await app(page, `await app.openBase('${id}', 'bag');`); await page.waitForTimeout(800);
    console.log(`BALO ${cls} L${lv}`, (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160));
    await page.getByLabel('Sách kỹ năng').first().click();
    await expect(page.getByTestId('kit-vault')).toBeVisible();
    const combat = (await page.getByTestId('kit-combat').innerText()).replace(/\s+/g, ' ');
    console.log(`COMBAT ${cls} L${lv}`, combat);
    await page.screenshot({ path: `${OUT}/combat-${cls}-L${lv}.png` });
  });
}
