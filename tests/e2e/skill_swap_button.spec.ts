import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

// Charlie K-251228-242: nút 📖 ở làng mở thẳng bảng chọn dạng chiêu (dùng lại bảng K-183); ẩn khi chưa học dạng 2; ngoài làng nằm ở màn Tạm dừng, mờ + "về làng để đổi".
const OUT = 'Docs/qa/skill-swap-button';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const BASE = 'kit_guardian_kim_10_hammer';
const keyK = (page: Page) => page.evaluate(`(() => { const s = window.__mca.maze().world.hero.skills.K; return s ? s.id : null; })()`) as Promise<string | null>;
const noScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1 && document.body.scrollHeight <= window.innerHeight + 1);

async function setup(page: Page, learn: boolean) {
  await newGameByKeyboard(page, 'Ba');
  const id = await app<string>(
    page,
    `app.updateSettings({ cheats: true, touchControls: 'on' }); await app.runCheat('level 50'); const id = app.store.get().charId;
     const h = [...app.content.itemTemplates.values()].find((x) => x.weaponType === 'hammer' && !x.craftOnly);
     const g = await app.service.dispatch({ type: 'dev.grant', charId: id, requestId: crypto.randomUUID(), items: [{ templateId: h.id, level: Math.max(1, h.minLevel), rarity: 'rare' }], stacks: { 'book:variant_1': 3 } });
     let r; for (let i = 0; i < 6; i++) { r = await app.service.dispatch({ type: 'item.equip', charId: id, requestId: crypto.randomUUID(), itemId: g.value.itemIds[0] }); if (r.ok) break; await new Promise((x) => setTimeout(x, 800)); }
     await app.cmd('kit.setSlot', { slot: 1, skillId: '${BASE}' });
     ${learn ? `await app.cmd('skill.learnVariant', { skillId: '${BASE}', using: 'book:variant_1' }); await app.cmd('skill.setForm', { skillId: '${BASE}', variant: false });` : ''}
     await app.play(id, 'village');
     return id;`,
  );
  await waitForMaze(page);
  await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'village', null, { timeout: 30_000 });
  return id;
}

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test(`ở làng: 1 nút 📖 → bảng chọn dạng → chọn dạng 2 → chiêu đổi (${vp.width}×${vp.height})`, async ({ page }) => {
    await page.setViewportSize(vp);
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    await setup(page, true);
    expect(await keyK(page)).toBe(BASE);
    const btn = page.getByTestId('touch-skillswap');
    await expect(btn).toBeVisible({ timeout: 20_000 });
    const box = (await btn.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(await noScroll(page)).toBe(true);
    await page.screenshot({ path: `${OUT}/lang-${vp.width}.png` });
    await btn.click(); // 1 nút
    await expect(page.getByTestId('kit-form')).toBeVisible();
    await expect(page.getByTestId('kit-form-base')).toHaveClass(/selected/);
    await page.mouse.move(1, 1);
    await page.getByTestId('kit-form-variant').click();
    await expect(page.getByTestId('kit-form-variant')).toHaveClass(/selected/);
    expect(await noScroll(page)).toBe(true);
    await page.screenshot({ path: `${OUT}/bang-${vp.width}.png` });
    await page.getByTestId('char-panel-close').click();
    await expect.poll(() => keyK(page), { timeout: 15_000 }).toBe(`${BASE}_v1`); // nút chiêu K đổi sang dạng 2
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('chưa học dạng 2: ở làng không có nút 📖, Tạm dừng cũng không', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await setup(page, false);
  await expect(page.getByTestId('touch-pause')).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(1500); // HUD cập nhật nút mỗi ~0,4 s
  await expect(page.getByTestId('touch-skillswap')).toBeHidden();
  await page.getByTestId('touch-pause').click();
  await expect(page.getByTestId('resume')).toBeVisible();
  await expect(page.getByTestId('pause-swap')).toHaveCount(0);
});

test('ngoài làng: nút 📖 ở màn Tạm dừng mờ kèm "về làng để đổi", HUD không có nút', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  const id = await setup(page, true);
  await app(page, `await app.play('${id}', 'forest_01');`);
  await page.waitForFunction(() => window.__mca!.maze()?.world.level.id !== 'village', null, { timeout: 30_000 });
  await page.waitForTimeout(1500);
  await expect(page.getByTestId('touch-skillswap')).toBeHidden();
  await app(page, `app.pause();`);
  const sw = page.getByTestId('pause-swap');
  await expect(sw).toBeVisible();
  await expect(sw).toBeDisabled();
  await expect(page.getByTestId('pause-swap-note')).toHaveText('về làng để đổi');
  expect((await sw.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await noScroll(page)).toBe(true);
  await page.screenshot({ path: `${OUT}/tam-dung-ngoai-lang.png` });
});
