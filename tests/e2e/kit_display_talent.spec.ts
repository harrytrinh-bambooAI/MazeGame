import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-541 · số chí mạng hiện ở Balo (búp bê) và Sách kỹ năng = số sim dùng (`kitCombat` + `talentEffectsOf`): có / không nút Trấn Phái vk1.1 Cung (+4,5 % chí mạng).
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

for (const sz of SIZES)
  test(`số chí mạng hiển thị = số sim, có / không nút vk1.1 · ${sz.w}`, async ({ page }) => {
    await page.setViewportSize({ width: sz.w, height: sz.h });
    await newGameByKeyboard(page, 'Bo');
    await app<string>(
      page,
      `app.updateSettings({ cheats: true });
       const c = await app.createCharacter({ name: 'Bơ', classId: 'ranger', gender: 'male' });
       app.content.talents.live = true;
       await app.openBase(c.id, 'bag'); await app.runCheat('level 40');
       const w = [...app.content.itemTemplates.values()].find((x) => x.weaponType === 'bow' && !x.craftOnly);
       const r = await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), items: [{ templateId: w.id, level: Math.max(1, w.minLevel), rarity: 'rare' }] });
       await app.cmd('item.equip', { itemId: r.value.itemIds[0] });
       for (const f of ['story:TL-ranger-10']) await app.runCheat('flag ' + f);
       return c.id;`,
    );
    const crit = async (tid: string) => parseFloat(((await page.getByTestId(tid).first().innerText()).match(/[\d.,]+/) ?? ['NaN'])[0].replace(',', '.'));
    const none = await crit('kit-crit');
    await app(page, `await app.runCheat('flag tal:ranger:vk1.1');`);
    await page.waitForTimeout(600);
    const pd = await crit('kit-crit');
    expect(Math.abs(pd - none - 4.5), `búp bê: ${none} → ${pd}`).toBeLessThanOrEqual(1);
    await page.getByLabel('Sách kỹ năng').first().click();
    await expect(page.getByTestId('kit-vault')).toBeVisible();
    const kv = parseFloat(((await page.getByTestId('kit-combat').innerText()).match(/💥\s*([\d.,]+)/) ?? ['', 'NaN'])[1].replace(',', '.'));
    expect(kv, 'Sách = búp bê').toBe(pd);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
  });
