import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';
import { app, sim, shot, log } from './qa889_lib';

test.describe.configure({ timeout: 600_000 });
test.use({ actionTimeout: 90_000 });

/** Tạo bé nghề `cls`, đủ cấp + cờ tiền đề của các nhiệm vụ. */
async function hero(page: Page, cls: string, quests: string[]) {
  await newGameByKeyboard(page, 'Bo');
  return app<string>(
    page,
    `app.updateSettings({ cheats: true, autoEquip: false });
     const c = await app.createCharacter({ name: 'Sua', classId: '${cls}', gender: 'male' });
     await app.openBase(c.id, 'bag'); await app.runCheat('level 50'); await app.runCheat('movung');
     const flags = ${JSON.stringify(quests)}.flatMap((q) => app.content.storyById.get(q).prereq.map((p) => 'story:' + p)).filter((f) => !${JSON.stringify(quests)}.includes(f.slice(6)));
     await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), flags });
     return c.id;`,
  );
}
const stacks = (page: Page, id: string) =>
  app<Record<string, number>>(page, `const v = app.service.view('${id}'); return Object.fromEntries([...v.stacks.entries()].filter(([k]) => k.startsWith('book') || k === 'page:skill').map(([k, s]) => [k, s.qty]));`);

for (const cls of ['guardian', 'ranger', 'mage']) {
  test(`SB-2 ${cls}: xong SQ-THU-03 → +8 trang, 0 sách, không hộp Sách biến thể, tải lại không cộng`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 667, height: 375 });
    const id = await hero(page, cls, ['SQ-THU-03']);
    // bé cầm đúng vũ khí nghề cũ (kiếm / cung / gậy phép)
    const weapon = { guardian: 'sword', ranger: 'bow', mage: 'wand' }[cls]!;
    await app(page, `const t = [...app.content.itemTemplates.values()].find((x) => x.weaponType === '${weapon}' && !x.craftOnly);
      const g = await app.service.dispatch({ type: 'dev.grant', charId: '${id}', requestId: crypto.randomUUID(), items: [{ templateId: t.id, level: t.minLevel || 1, rarity: 'rare' }] });
      await app.cmd('item.equip', { itemId: g.value.itemIds[0] });`);
    const before = await stacks(page, id);
    await app(page, `await app.storyComplete('SQ-THU-03');`);
    await page.waitForTimeout(2500);
    const tut = await app<string | null>(page, 'return app.store.get().tutorial;');
    const after = await stacks(page, id);
    await shot(page, `SB2-${cls}-nhan-thuong`);
    const bookBox = await page.getByText('Sách biến thể', { exact: false }).count();
    await page.reload();
    await page.getByTestId('continue').filter({ hasText: 'Sua' }).click();
    await page.waitForTimeout(3000);
    await app(page, `app.closeBase && app.closeBase(); await app.openBase('${id}', 'bag');`);
    await page.waitForTimeout(1200);
    const reloaded = await stacks(page, id);
    await shot(page, `SB2-${cls}-balo-sau-tai-lai`);
    log('SB-2', { cls, weapon, before, after, reloaded, tut, bookBox, errors });
    expect((after['page:skill'] ?? 0) - (before['page:skill'] ?? 0)).toBe(8);
    expect(Object.entries(after).filter(([k, n]) => k.startsWith('book') && n > 0)).toEqual([]);
    expect(tut).not.toBe('variantBook');
    expect(bookBox).toBe(0);
    expect(reloaded).toEqual(after);
    expect(errors).toEqual([]);
  });
}

test('SB-4: chữ thưởng 5 nhiệm vụ ghi trang; rương SQ-BANDO-03 chọn trang (667×375)', async ({ page }) => {
  test.setTimeout(900_000);
  await page.setViewportSize({ width: 667, height: 375 });
  const ids = ['SQ-THU-03', 'SQ-THU-05', 'SQ-BANDO-03', 'SQ-BANDO-04', 'SQ-BANDO-05'];
  const id = await hero(page, 'guardian', ids);
  const texts = await app<Record<string, string>>(page, `return Object.fromEntries(${JSON.stringify(ids)}.map((q) => [q, app.content.storyById.get(q).rewardText]));`);
  log('SB-4 rewardText', texts);
  for (const region of ['mist_swamp', 'gear_citadel', 'sun_moon_castle']) {
    await page.reload();
    await page.getByTestId('continue').filter({ hasText: 'Sua' }).click({ timeout: 60_000 });
    await page.waitForTimeout(3000);
    await app(page, `await app.endMaze(); app.openJourneys('${region}');`);
    await page.getByTestId('journey-side').or(page.getByTestId('journey-side-panel')).first().waitFor({ timeout: 60_000 });
    if (!(await page.getByTestId('journey-side-panel').isVisible())) await page.getByTestId('journey-side').click();
    await expect(page.getByTestId('journey-side-panel')).toBeVisible();
    await page.waitForTimeout(700);
    await shot(page, `SB4-hang-${region}`);
    const m = await page.evaluate(() => {
      const p = document.querySelector<HTMLElement>('.jn-sub')!;
      return { scroll: Math.max(p.scrollHeight - p.clientHeight, document.documentElement.scrollHeight - innerHeight), oldText: /sách biến thể/i.test(document.body.innerText),
        aria: [...document.querySelectorAll('[data-testid=reward-row]')].map((e) => e.getAttribute('aria-label')) };
    });
    log(`SB-4 ${region}`, m);
    expect.soft(m.oldText, region).toBe(false);
    expect.soft(m.aria.join('|'), region).not.toMatch(/sách biến thể/i);
    expect.soft(m.scroll, region).toBeLessThanOrEqual(1);
  }
  await page.reload();
  await page.getByTestId('continue').filter({ hasText: 'Sua' }).click({ timeout: 60_000 });
  await page.waitForTimeout(3000);
  await app(page, `await app.openBase('${id}', 'bag');`);
  // rương SQ-BANDO-03
  const before = await stacks(page, id);
  await app(page, `await app.storyComplete('SQ-BANDO-03');`);
  await page.waitForTimeout(2000);
  await shot(page, 'SB4-ruong-BANDO-03');
  const dlg = await page.locator('body').innerText();
  log('SB-4 hộp rương', dlg.split('\n').filter((l) => /trang|sách|rương|Chọn/i.test(l)));
  expect.soft(dlg).not.toMatch(/sách biến thể/i);
  // hộp thoại có thể cần chạm qua câu dẫn mới tới lựa chọn
  const pick = page.getByRole('button', { name: /trang sách kỹ năng/i }).first();
  for (let i = 0; i < 6 && !(await pick.isVisible()); i++) { const next = page.getByRole('button', { name: /Tiếp/ }); if (await next.count()) await next.first().click(); await page.waitForTimeout(900); }
  await shot(page, 'SB4-ruong-lua-chon');
  const labels = await page.getByRole('button').allInnerTexts();
  log('SB-4 nút rương', labels);
  await pick.click();
  await page.waitForTimeout(1500);
  const after = await stacks(page, id);
  log('SB-4 rương kết quả', { before, after });
  await shot(page, 'SB4-ruong-da-chon');
  expect((after['page:skill'] ?? 0) - (before['page:skill'] ?? 0)).toBe(6);
  expect(Object.entries(after).filter(([k, n]) => k.startsWith('book') && n > 0)).toEqual([]);
});

const W = [
  { cls: 'guardian', weapon: 'hammer', a: 'kit_guardian_kim_10_hammer', b: 'kit_guardian_kim_20_hammer', c: 'kit_guardian_kim_30_hammer' },
  { cls: 'mage', weapon: 'scepter', a: 'kit_mage_lua_10_scepter', b: 'kit_mage_lua_20_scepter', c: 'kit_mage_lua_30_scepter' },
  { cls: 'ranger', weapon: 'crossbow', a: 'kit_ranger_gio_10_crossbow', b: 'kit_ranger_gio_20_crossbow', c: 'kit_ranger_gio_30_crossbow' },
  { cls: 'ranger', weapon: 'gun', a: 'kit_ranger_gio_10_gun', b: 'kit_ranger_gio_20_gun', c: 'kit_ranger_gio_30_gun' },
  { cls: 'ranger', weapon: 'beam_cannon', a: 'kit_ranger_gio_10_beam_cannon', b: 'kit_ranger_gio_20_beam_cannon', c: 'kit_ranger_gio_30_beam_cannon' },
];
for (const k of W) {
  test(`SB-7 ${k.weapon}: đổi 6 trang học dạng 2 (chiêu 10 và 20), thiếu trang thì không, vào ván tung ra dạng 2`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 667, height: 375 });
    await newGameByKeyboard(page, 'Bo');
    const id = await app<string>(page, `app.updateSettings({ cheats: true, autoEquip: false });
      const c = await app.createCharacter({ name: 'Sua', classId: '${k.cls}', gender: 'male' });
      await app.openBase(c.id, 'bag'); await app.runCheat('level 50'); await app.runCheat('trang 11');
      const t = [...app.content.itemTemplates.values()].find((x) => x.weaponType === '${k.weapon}' && !x.craftOnly);
      const g = await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), items: [{ templateId: t.id, level: t.minLevel || 1, rarity: 'rare' }] });
      for (let i = 0; i < 6; i++) { if ((await app.cmd('item.equip', { itemId: g.value.itemIds[0] })) !== null) break; await new Promise((r) => setTimeout(r, 800)); }
      return c.id;`);
    const pages = async () => (await stacks(page, id))['page:skill'] ?? 0;
    const flags = () => app<string[]>(page, `return Object.keys(app.service.view('${id}').character.flags).filter((f) => f.startsWith('variant:'));`);
    await page.getByLabel('Sách kỹ năng').first().click();
    const open = async (s: string) => { const el = page.getByTestId(`kit-skill-${s}`); await el.scrollIntoViewIfNeeded(); await el.click(); };
    const steps: unknown[] = [];
    const learn = async (s: string, tag: string) => {
      // chạm lại chiêu đang mở sẽ đóng bảng → chỉ mở khi chưa thấy nút học
      if (!(await page.getByTestId('kit-learn-pages').isVisible())) await open(s);
      const p0 = await pages();
      await page.getByTestId('kit-learn-pages').click();
      await expect(page.getByTestId('kit-form-variant')).toBeVisible();
      await page.waitForTimeout(400);
      steps.push({ s, p0, p1: await pages(), flags: await flags() });
      await shot(page, `SB7-${k.weapon}-${tag}-da-hoc`);
    };
    await learn(k.a, '10');
    // còn 5 trang: thiếu → nút khóa, bấm không học, không trừ
    await open(k.b);
    const dis = await page.getByTestId('kit-learn-pages').isDisabled({ timeout: 60_000 });
    await page.getByTestId('kit-learn-pages').click({ force: true });
    await page.waitForTimeout(500);
    const short = { pages: await pages(), flags: (await flags()).length };
    await shot(page, `SB7-${k.weapon}-thieu-trang`);
    await app(page, `await app.runCheat('trang 1');`);
    await learn(k.b, '20');
    const end = { pages: await pages(), flags: await flags() };
    log('SB-7 học', { weapon: k.weapon, steps, disabled: dis, short, end });
    expect(dis).toBe(true);
    expect(short).toEqual({ pages: 5, flags: 1 });
    expect(end.pages).toBe(0);
    expect(end.flags.length).toBe(2);
    // vào ván, gắn 2 chiêu vào ô, tung
    await app(page, `await app.cmd('kit.setSlot', { slot: 1, skillId: '${k.a}' }); await app.cmd('kit.setSlot', { slot: 2, skillId: '${k.b}' });
      await app.closeBase(); await app.play('${id}', 'forest_01');`);
    await waitForMaze(page);
    await page.waitForTimeout(1500);
    const skills = await sim<Record<string, string>>(page, 'return Object.fromEntries(Object.entries(w.hero.skills).map(([key, s]) => [key, s.id]));');
    const cast: unknown[] = [];
    for (const [key, code] of [['K', 'KeyK'], ['L', 'KeyL']] as const) {
      await sim(page, 'w.hero.mana = w.hero.maxMana = 9999; w.hero.hp = w.hero.maxHp; for (const k of Object.keys(w.hero.cooldownUntil)) w.hero.cooldownUntil[k] = 0;');
      // đặt một quái trước mặt để chiêu cần mục tiêu vẫn tung được
      await sim(page, 'const e = w.enemies.find((x) => x.alive); if (e) { e.pos = { x: w.hero.pos.x + 90 * (w.hero.facing.x || 1), y: w.hero.pos.y }; e.prev = { ...e.pos }; e.hp = 1e9; e.freezeUntil = 1e12; }');
      await page.keyboard.down(code); await page.waitForTimeout(200); await page.keyboard.up(code);
      await page.waitForTimeout(250);
      await shot(page, `SB7-${k.weapon}-tung-${key}`);
      cast.push({ key, cd: await sim<boolean>(page, `return (w.hero.cooldownUntil.${key} ?? 0) > w.time;`) });
      await page.waitForTimeout(1200);
    }
    log('SB-7 ván', { weapon: k.weapon, skills, cast, errors });
    for (const [key, s] of [['K', k.a], ['L', k.b]] as const) {
      const want = await app<string>(page, `const x = [...app.content.classKit.skills, ...app.content.classKit.weaponSkills].find((v) => v.variantOf === '${s}'); return x ? x.id : '?';`);
      log('SB-7 dạng 2 mong đợi', { key, goc: s, dang2: want, thay: skills[key] });
      expect.soft(skills[key], key).toBe(want);
    }
    expect.soft(cast.every((c) => (c as { cd: boolean }).cd)).toBe(true);
    expect(errors).toEqual([]);
  });
}
