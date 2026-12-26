import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// EQ-AUTO-04: công tắc Tự mặc đồ bật → quét balo tự mặc khi lên cấp / bật công tắc / ra khỏi ván. Chạy: PW_PORT=5233 npx playwright test auto_equip_sweep --project=chromium
test.setTimeout(120_000);
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const worn = (page: Page) => app<number>(page, 'const v = app.service.view(app.store.get().charId); return Object.keys(v.character.equipment).length;');

/** Cởi hết đồ, tắt tự mặc, phát đồ cấp 20 (bé đang cấp thấp → chưa mặc được). */
async function setup(page: Page) {
  await newGameByKeyboard(page, 'Bo');
  await app(page, `app.updateSettings({ autoEquip: false });
    const id = app.store.get().charId;
    for (const s of Object.keys(app.service.view(id).character.equipment)) await app.service.dispatch({ type: 'item.unequip', charId: id, requestId: 'un-' + s, slot: s });
    const ids = [...app.content.itemTemplates.values()].filter((t) => t.slot !== 'pet').map((t) => t.id).slice(0, 45);
    await app.service.dispatch({ type: 'cheat.apply', charId: id, requestId: 'g-1', ops: ids.map((t) => ({ op: 'item', templateId: t, level: 20, rarity: 'common', count: 1 })) });`);
  expect(await worn(page)).toBe(0);
}

test('EQ-AUTO-04 · công tắc bật: lên cấp → món đủ cấp trong balo tự mặc', async ({ page }) => {
  await setup(page);
  await app(page, "app.updateSettings({ autoEquip: true });");
  await page.waitForTimeout(1200);
  const w1 = await worn(page); // chỉ những món đủ cấp lúc này
  await app(page, "await app.service.dispatch({ type: 'cheat.apply', charId: app.store.get().charId, requestId: 'lv-1', ops: [{ op: 'level', value: 20 }] });");
  await expect.poll(() => worn(page), { timeout: 8000 }).toBeGreaterThan(w1);
});

test('EQ-AUTO-04 · công tắc tắt: lên cấp không mặc', async ({ page }) => {
  await setup(page);
  await app(page, "await app.service.dispatch({ type: 'cheat.apply', charId: app.store.get().charId, requestId: 'lv-2', ops: [{ op: 'level', value: 20 }] });");
  await page.waitForTimeout(2500);
  expect(await worn(page)).toBe(0);
});

test('EQ-AUTO-04 · bật công tắc → quét balo tự mặc; coach chưa xong bước Mặc thì chưa mặc', async ({ page }) => {
  await setup(page);
  await app(page, "await app.service.dispatch({ type: 'cheat.apply', charId: app.store.get().charId, requestId: 'lv-3', ops: [{ op: 'level', value: 20 }] });");
  expect(await worn(page)).toBe(0);
  await app(page, "app.autoEquipPaused = () => true; app.updateSettings({ autoEquip: true });");
  await page.waitForTimeout(1500);
  expect(await worn(page), 'coach đang dạy Mặc → chưa tự mặc').toBe(0);
  await app(page, "delete app.autoEquipPaused; app.updateSettings({ autoEquip: false });");
  await page.waitForTimeout(200);
  await app(page, "app.updateSettings({ autoEquip: true });");
  await expect.poll(() => worn(page), { timeout: 8000 }).toBeGreaterThan(0);
});
