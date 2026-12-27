import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Charlie K-251227-152 · IN-59 pha 1: Hộ vệ đổi Kiếm ↔ Búa thì bộ chiêu đổi (trong trận và ở Balo → Sách), ô chọn giữ nguyên (map sang chiêu tương ứng).
test.use({ viewport: { width: 667, height: 375 } });
const OUT = 'Docs/qa/weapon-skill';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const heroKeys = (page: Page) => page.evaluate(`(() => { const s = window.__mca.maze().world.hero.skills; return ['K','L','SPACE'].map((k) => s[k] ? s[k].id : null); })()`) as Promise<(string | null)[]>;
const untilKeys = (page: Page, hammer: boolean) =>
  page.waitForFunction(`(() => { const s = window.__mca.maze().world.hero.skills; const ids = ['K','L','SPACE'].map((k) => s[k] && s[k].id); return ids.every((i) => i && i.endsWith('_hammer') === ${hammer}); })()`, null, { timeout: 20_000 });

test('đổi Kiếm ↔ Búa: bộ chiêu đổi, ô chọn giữ nguyên', async ({ page }) => {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await newGameByKeyboard(page, 'Bo');
  const ids = await app<{ sword: string; hammer: string; id: string }>(
    page,
    `app.updateSettings({ cheats: true }); await app.runCheat('level 50'); const id = app.store.get().charId;
     const find = (t) => [...app.content.itemTemplates.values()].find((x) => x.weaponType === t && x.minLevel <= 1 && !x.craftOnly).id;
     const r = await app.service.dispatch({ type: 'dev.grant', charId: id, requestId: crypto.randomUUID(), items: [{ templateId: find('sword'), level: 1, rarity: 'rare' }, { templateId: find('hammer'), level: 1, rarity: 'rare' }] });
     return { id, sword: r.value.itemIds[0], hammer: r.value.itemIds[1] };`,
  );
  await app(page, `await app.cmd('item.equip', { itemId: '${ids.sword}' });`);
  await untilKeys(page, false);
  const swordKeys = await heroKeys(page);
  await app(page, `await app.cmd('item.equip', { itemId: '${ids.hammer}' });`);
  await untilKeys(page, true);
  const hammerKeys = await heroKeys(page);
  console.log('kiếm', swordKeys, 'búa', hammerKeys);
  expect(hammerKeys.map((k) => k!.replace('_hammer', ''))).toEqual(swordKeys); // map đúng chiêu tương ứng, không mất lựa chọn

  // Nỏ / Pháo là loại riêng trong sim: bắn được đạn, không lỗi.
  for (const w of ['crossbow', 'beam_cannon']) {
    const shots = await page.evaluate(`(async () => { const m = window.__mca.maze(); const h = m.world.hero; h.weapon = '${w}'; h.state === 'attack' && h.setState('idle', m.world.time); h.attackBufferedAt = m.world.time; let n = 0; const t0 = m.world.time; while (m.world.time < t0 + 1500 && n === 0) { await new Promise((r) => setTimeout(r, 50)); n = m.world.heroShots.length; } return n; })()`) as number;
    expect(shots, `${w} bắn được`).toBeGreaterThan(0);
  }

  // Balo → Sách đang cầm búa: ô và kho hiện bộ búa.
  await app(page, `await app.openBase('${ids.id}', 'bag');`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await expect(page.getByTestId('kit-vault')).toBeVisible();
  await page.waitForTimeout(6000);
  for (const n of [1, 2, 3]) await expect(page.getByTestId(`kit-slot-${n}`)).toHaveAttribute('data-skill', /_hammer$/);
  await expect(page.getByTestId('kit-skill-kit_guardian_tho_20_hammer')).toBeVisible();
  await expect(page.getByTestId('kit-skill-kit_guardian_tho_20')).toHaveCount(0);
  await page.screenshot({ path: `${OUT}/sach-bua.png` });

  // Đổi lại kiếm khi Balo đang mở: kho + ô về bộ gốc.
  await app(page, `await app.cmd('item.equip', { itemId: '${ids.sword}' });`);
  for (const n of [1, 2, 3]) await expect(page.getByTestId(`kit-slot-${n}`)).toHaveAttribute('data-skill', /^kit_guardian_(kim|tho)_\d+$/);
  await expect(page.getByTestId('kit-skill-kit_guardian_tho_20')).toBeVisible();
  await page.screenshot({ path: `${OUT}/sach-kiem.png` });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('Phù thuỷ: gậy 1 tay = bộ gốc, quyền trượng = bộ riêng (Balo → Sách), ô chọn giữ nguyên', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  const ids = await app<{ id: string; wand: string; scepter: string }>(
    page,
    `app.updateSettings({ cheats: true });
     const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' });
     await app.openBase(c.id, 'bag'); await app.runCheat('level 50');
     const find = (t) => [...app.content.itemTemplates.values()].find((x) => x.weaponType === t && !x.craftOnly);
     const w = find('wand'), s = find('scepter');
     const r = await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), items: [{ templateId: w.id, level: Math.max(1, w.minLevel), rarity: 'rare' }, { templateId: s.id, level: Math.max(1, s.minLevel), rarity: 'rare' }] });
     return { id: c.id, wand: r.value.itemIds[0], scepter: r.value.itemIds[1] };`,
  );
  await app(page, `await app.cmd('item.equip', { itemId: '${ids.wand}' });`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await expect(page.getByTestId('kit-vault')).toBeVisible();
  await page.waitForTimeout(6000);
  await expect(page.getByTestId('kit-skill-kit_mage_lua_50')).toBeVisible();
  const gocs = await Promise.all([1, 2, 3].map((n) => page.getByTestId(`kit-slot-${n}`).getAttribute('data-skill')));
  await page.screenshot({ path: `${OUT}/sach-gay1tay.png` });
  await app(page, `await app.cmd('item.equip', { itemId: '${ids.scepter}' });`);
  for (const [i, g] of gocs.entries()) await expect(page.getByTestId(`kit-slot-${i + 1}`)).toHaveAttribute('data-skill', `${g}_scepter`);
  await expect(page.getByTestId('kit-skill-kit_mage_lua_50_scepter')).toBeVisible();
  await expect(page.getByTestId('kit-skill-kit_mage_lua_50')).toHaveCount(0);
  await page.screenshot({ path: `${OUT}/sach-gay2tay.png` });
});

test('Xạ thủ: cung = bộ gốc, súng = bộ riêng (Balo → Sách), ô chọn giữ nguyên', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  const ids = await app<{ bow: string; gun: string; xb: string; bc: string }>(
    page,
    `app.updateSettings({ cheats: true });
     const c = await app.createCharacter({ name: 'Bơ', classId: 'ranger', gender: 'male' });
     await app.openBase(c.id, 'bag'); await app.runCheat('level 50');
     const find = (t) => [...app.content.itemTemplates.values()].find((x) => x.weaponType === t && !x.craftOnly);
     const w = find('bow'), s = find('gun'), x = find('crossbow'), y = find('beam_cannon');
     const r = await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), items: [w, s, x, y].map((t) => ({ templateId: t.id, level: Math.max(1, t.minLevel), rarity: 'rare' })) });
     return { bow: r.value.itemIds[0], gun: r.value.itemIds[1], xb: r.value.itemIds[2], bc: r.value.itemIds[3] };`,
  );
  await app(page, `await app.cmd('item.equip', { itemId: '${ids.bow}' });`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await expect(page.getByTestId('kit-vault')).toBeVisible();
  await page.waitForTimeout(6000);
  await expect(page.getByTestId('kit-skill-kit_ranger_gio_50')).toBeVisible();
  const gocs = await Promise.all([1, 2, 3].map((n) => page.getByTestId(`kit-slot-${n}`).getAttribute('data-skill')));
  await page.screenshot({ path: `${OUT}/sach-cung.png` });
  await app(page, `await app.cmd('item.equip', { itemId: '${ids.gun}' });`);
  for (const [i, g] of gocs.entries()) await expect(page.getByTestId(`kit-slot-${i + 1}`)).toHaveAttribute('data-skill', `${g}_gun`);
  await expect(page.getByTestId('kit-skill-kit_ranger_gio_50_gun')).toBeVisible();
  await page.screenshot({ path: `${OUT}/sach-sung.png` });
  await app(page, `await app.cmd('item.equip', { itemId: '${ids.xb}' });`);
  for (const [i, g] of gocs.entries()) await expect(page.getByTestId(`kit-slot-${i + 1}`)).toHaveAttribute('data-skill', `${g}_crossbow`);
  await page.screenshot({ path: `${OUT}/sach-no.png` });
  await app(page, `await app.cmd('item.equip', { itemId: '${ids.bc}' });`);
  for (const [i, g] of gocs.entries()) await expect(page.getByTestId(`kit-slot-${i + 1}`)).toHaveAttribute('data-skill', `${g}_beam_cannon`);
  await page.screenshot({ path: `${OUT}/sach-phao.png` });
});
