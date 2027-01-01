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
  // Ca này đo bộ chiêu theo vũ khí bé tự chọn nên tắt Tự mặc đồ: bật thì rời ván game thay món mạnh hơn (đúng yêu cầu EQ-AUTO-04, AUTOEQ-TOTAL), đè lên búa đang thử.
  const ids = await app<{ sword: string; hammer: string; id: string }>(
    page,
    `app.updateSettings({ cheats: true, autoEquip: false }); await app.runCheat('level 50'); const id = app.store.get().charId;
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

// Charlie K-251227-176: chiêu theo vũ khí phát đúng clip riêng (SKILL-VFX §5d/§5e). Đợi theo giờ mô phỏng; gán chiêu vào ô K như skill_vfx_lot2.
const VFX_OUT = 'Docs/qa/weapon-skill-vfx-wire';
async function castOwnClip(page: Page, weapon: string, id: string, shot: string) {
  await page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const s = window.__mca.app.content.classKit.weaponSkills.find((x) => x.id === '${id}'); w.hero.weapon = '${weapon}'; w.hero.skills.K = s; w.hero.maxMana = 999; w.hero.mana = 999; w.hero.hp = w.hero.maxHp; w.hero.state === 'cast' && w.hero.setState('idle', w.time); w.hero.cooldownUntil.K = 0; window.__seen = new Set(); m.events.on('postupdate', () => { for (const o of m.children.list) { const k = o.anims && o.anims.currentAnim && o.anims.currentAnim.key; if (k && k.startsWith('fx_skills')) window.__seen.add(k); } }); })()`);
  const t0 = (await page.evaluate(`window.__mca.maze().world.time`)) as number;
  const untilSim = (ms: number) => page.waitForFunction(`window.__mca.maze().world.time >= ${t0 + ms}`, null, { timeout: 40_000 });
  await page.keyboard.press('k');
  await untilSim(500);
  await page.screenshot({ path: `${VFX_OUT}/${shot}.png` });
  await untilSim(1800);
  return page.evaluate(() => [...(window as unknown as { __seen: Set<string> }).__seen]);
}

test('55 chiêu theo vũ khí: mỗi vũ khí tung ≥ 2 chiêu thấy clip riêng (atlas fx_skills / fx_skills_ranger)', async ({ page }) => {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await newGameByKeyboard(page, 'Bo');
  await page.evaluate(`(async () => { const a = window.__mca.app; a.updateSettings({ cheats: true }); await a.runCheat('level 50'); })()`);
  const cases: [string, string, string, string][] = [
    ['hammer', 'kit_guardian_tho_20_hammer', 'fx_skills', 'bua-chan-dia'],
    ['hammer', 'kit_guardian_kim_20_hammer', 'fx_skills', 'bua-lao'],
    ['hammer', 'kit_guardian_kim_30_hammer', 'fx_skills', 'bua-neo'],
    ['scepter', 'kit_mage_lua_10_scepter', 'fx_skills', 'gay2tay-cau-lua'],
    ['scepter', 'kit_mage_bang_20_scepter', 'fx_skills', 'gay2tay-vong-bang'],
    ['scepter', 'kit_mage_bang_30_scepter', 'fx_skills', 'gay2tay-tuong-bang'],
    ['gun', 'kit_ranger_gio_10_gun', 'fx_skills_ranger', 'sung-hai-vien'],
    ['gun', 'kit_ranger_thucvat_30_gun', 'fx_skills_ranger', 'sung-troi'],
    ['crossbow', 'kit_ranger_thucvat_20_crossbow', 'fx_skills_ranger', 'no-bay-rong'],
    ['crossbow', 'kit_ranger_gio_10_crossbow', 'fx_skills_ranger', 'no-mui-xa'],
    ['beam_cannon', 'kit_ranger_gio_10_beam_cannon', 'fx_skills_ranger', 'phao-no-lan'],
    ['beam_cannon', 'kit_ranger_thucvat_50_beam_cannon', 'fx_skills_ranger', 'phao-vung-rong'],
  ];
  // Trang clip fx_skills nạp theo nghề đang chơi (K-396): chiêu của nghề nào phải tung bằng anh hùng nghề đó (mặc định đang là Hộ vệ).
  let playing = 'guardian';
  for (const [weapon, id, atlas, shot] of cases) {
    const cls = id.split('_')[1]!;
    if (cls !== playing) {
      playing = cls;
      await app(page, `window.__oldWorld = window.__mca.maze().world; const c = await app.createCharacter({ name: '${cls}', classId: '${cls}', gender: 'male' }); await app.openBase(c.id, 'bag'); await app.runCheat('level 50'); await app.play(c.id, 'forest_01');`); // lên cấp trước khi vào màn: lên cấp giữa màn làm mới ô chiêu, đè chiêu vừa gán
      await page.waitForFunction(`!!window.__mca.maze() && window.__mca.maze().world !== window.__oldWorld`, null, { timeout: 60_000 });
    }
    const seen = await castOwnClip(page, weapon, id, shot);
    console.log(id, JSON.stringify(seen));
    // Đạn bay nhanh có thể chỉ kịp thấy clip trúng (_hit); chiêu vùng / tường / lao thấy chính clip chiêu.
    expect(seen.some((k) => k === `${atlas}.${id}.side` || k === `${atlas}.${id}_hit.side`), `${id} → ${seen.join(',')}`).toBe(true);
  }
  expect(errs, errs.join('\n')).toEqual([]);
});

// Charlie K-251227-183: 22 biến thể chiêu theo vũ khí (WEAPON-SKILL-VARIANTS). Với mỗi vũ khí có sách: học + đổi dạng ở làng (Balo → Sách), đặt vào ô 1 (K), rồi tung biến thể trong mê cung
// bằng CẢM ỨNG (667×375), BÀN PHÍM và TAY CẦM (1920×1080).
const VAR_OUT = 'Docs/qa/weapon-skill-variants';
type Case = { cls: 'guardian' | 'mage' | 'ranger'; weapon: string; base: string; book: string | null; slot: number };
// book = null: dạng đã học từ vũ khí khác cùng dòng/mốc (cờ khóa theo chiêu gốc) → chỉ đổi dạng.
const CASES: Case[] = [
  { cls: 'guardian', weapon: 'hammer', base: 'kit_guardian_kim_10_hammer', book: 'book:variant_1', slot: 1 },
  { cls: 'mage', weapon: 'scepter', base: 'kit_mage_lua_10_scepter', book: 'book:variant_1', slot: 1 },
  { cls: 'ranger', weapon: 'gun', base: 'kit_ranger_gio_10_gun', book: 'book:variant_1', slot: 1 },
  { cls: 'ranger', weapon: 'crossbow', base: 'kit_ranger_gio_10_crossbow', book: null, slot: 1 },
  { cls: 'ranger', weapon: 'beam_cannon', base: 'kit_ranger_gio_10_beam_cannon', book: null, slot: 1 },
];

// Ca dựng chạy với Tự mặc đồ tắt: bật thì game tự mặc món tốt hơn, đè lên vũ khí ca đang thử.
/** Làng: tạo nghề, cấp 50, cầm từng vũ khí, mở dạng biến thể bằng sách + đổi dạng + đặt ô 1 qua giao diện Balo → Sách. */
async function prepareVariants(page: Page, tag: string) {
  const ids: Record<string, string> = {};
  for (const cls of ['guardian', 'mage', 'ranger'] as const) {
    const cs = CASES.filter((c) => c.cls === cls);
    const r = await app<{ id: string; items: Record<string, string> }>(
      page,
      `app.updateSettings({ cheats: true, touchControls: 'on', autoEquip: false });
       const c = await app.createCharacter({ name: ({ guardian: 'Ba', mage: 'Kem', ranger: 'Sua' })['${cls}'], classId: '${cls}', gender: 'male' });
       await app.openBase(c.id, 'bag'); await app.runCheat('level 50');
       const find = (t) => [...app.content.itemTemplates.values()].find((x) => x.weaponType === t && !x.craftOnly);
       const ws = ${JSON.stringify(cs.map((c) => c.weapon))}.map(find);
       const g = await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), items: ws.map((t) => ({ templateId: t.id, level: Math.max(1, t.minLevel), rarity: 'rare' })), stacks: { 'book:variant_1': 3, 'book:variant_2': 3 } });
       return { id: c.id, items: Object.fromEntries(ws.map((t, i) => [t.weaponType, g.value.itemIds[i]])) };`,
    );
    ids[cls] = r.id;
    for (const k of cs) {
      // Mặc qua app.cmd (đường của giao diện): gọi thẳng service.dispatch thì Balo đang mở không vẽ lại, kho chiêu còn của vũ khí cũ.
      const okEq = await app<boolean>(page, `for (let i = 0; i < 6; i++) { if ((await app.cmd('item.equip', { itemId: '${r.items[k.weapon]}' })) !== null) return true; await new Promise((x) => setTimeout(x, 800)); } return false;`);
      expect(okEq, `mặc ${k.weapon}`).toBe(true);
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId('kit-vault')).toBeVisible();
      await page.waitForTimeout(4000); // như các ca trên: đợi Balo cập nhật theo vũ khí vừa mặc
      await expect(page.getByTestId(`kit-skill-${k.base}`)).toBeVisible({ timeout: 20_000 });
      await page.getByTestId(`kit-skill-${k.base}`).click();
      await page.mouse.move(1, 1); // bỏ rê chuột: pop-up mô tả chiêu che nút đổi dạng
      await page.waitForTimeout(400);
      if (k.book) {
        await page.getByTestId('kit-learn-book').click(); // học bằng sách: dùng luôn dạng mới
        await expect(page.getByTestId('kit-form-variant')).toHaveClass(/selected/);
        await page.mouse.move(1, 1);
        await page.getByTestId('kit-form-base').click(); // đổi dạng ở làng
        await expect(page.getByTestId('kit-form-base')).toHaveClass(/selected/);
      } else {
        await expect(page.getByTestId('kit-form-base')).toBeVisible(); // cờ dạng dùng chung theo chiêu gốc
      }
      await page.getByTestId('kit-form-variant').click();
      await expect(page.getByTestId('kit-form-variant')).toHaveClass(/selected/);
      await page.screenshot({ path: `${VAR_OUT}/${tag}-doi-dang-${k.weapon}.png` });
      await page.mouse.move(1, 1);
      await page.waitForTimeout(400);
      await page.getByTestId(`kit-slot-${k.slot}`).click();
      await expect(page.getByTestId(`kit-slot-${k.slot}`)).toHaveAttribute('data-skill', `${k.base}_v1`);
    }
  }
  return ids;
}

/** Vào mê cung bằng nhân vật `charId`, cầm vũ khí `weapon`; trả id chiêu ở ô K (phải là dạng biến thể). */
async function enterAs(page: Page, charId: string, cls: string, weapon: string, first: boolean) {
  if (first) {
    await page.evaluate(`(async () => { await window.__mca.app.play('${charId}', 'gen:forest:wsv-${cls}'); })()`);
    await page.waitForFunction(`window.__mca.maze() && window.__mca.maze().world.level.id === 'gen:forest:wsv-${cls}'`, null, { timeout: 30_000 });
  }
  // Ván vừa dựng có thể còn nhận vũ khí cũ: mặc lại tới khi ô K đúng dạng biến thể của vũ khí này.
  for (let i = 0; i < 4; i++) {
    await page.evaluate(`(async () => { const a = window.__mca.app; const v = a.service.view('${charId}'); const it = [...v.items.values()].find((i) => a.content.itemTemplates.get(i.templateId).weaponType === '${weapon}'); await a.cmd('item.equip', { itemId: it.id }); })()`);
    await page.waitForTimeout(1500);
    if (await page.evaluate(`(() => { const k = window.__mca.maze().world.hero.skills.K; return !!k && k.id.endsWith('${weapon}_v1'); })()`)) break;
  }
  return page.evaluate(`window.__mca.maze().world.hero.skills.K.id`) as Promise<string>;
}
async function castCheck(page: Page, expectId: string, press: () => Promise<void>) {
  await page.evaluate(`(() => { const m = window.__mca.maze(); const h = m.world.hero; h.maxMana = 999; h.mana = 999; h.hp = h.maxHp; h.state === 'cast' && h.setState('idle', m.world.time); h.cooldownUntil.K = 0; m.lastCastId = ''; })()`);
  await press();
  await page.waitForFunction(`window.__mca.maze().lastCastId !== ''`, null, { timeout: 20_000 });
  expect(await page.evaluate(`window.__mca.maze().lastCastId`)).toBe(expectId);
}
const stages = async (page: Page, ids: Record<string, string>, tag: string, press: (c: Case) => Promise<void>) => {
  const played = new Set<string>();
  for (const c of CASES) {
    const kid = await enterAs(page, ids[c.cls]!, c.cls, c.weapon, !played.has(c.cls));
    played.add(c.cls);
    expect(kid).toBe(`${c.base}_v1`);
    await castCheck(page, kid, () => press(c));
    await page.screenshot({ path: `${VAR_OUT}/${tag}-tung-${c.weapon}.png` });
  }
};

test.describe('biến thể theo vũ khí: cảm ứng 667×375', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
  test.setTimeout(600_000); // dựng 3 nghề + 5 vũ khí qua giao diện; máy tải cao mất hơn 4 phút
  test('Búa, Gậy 2 tay, Súng, Nỏ, Pháo: học sách → đổi dạng ở làng → chạm nút chiêu tung biến thể', async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    await newGameByKeyboard(page, 'Bo');
    const ids = await prepareVariants(page, 'mobile');
    await stages(page, ids, 'mobile', async () => {
      await expect(page.getByTestId('touch-k')).toBeVisible();
      const box = (await page.getByTestId('touch-k').boundingBox())!;
      expect(Math.min(box.width, box.height), 'nút chiêu ≥ 44 px').toBeGreaterThanOrEqual(44);
      await page.getByTestId('touch-k').tap();
    });
    expect(await page.evaluate(`document.documentElement.scrollHeight <= window.innerHeight + 1`), 'không cuộn dọc').toBe(true);
    expect(errs, errs.join('\n')).toEqual([]);
  });
});

test.describe('biến thể theo vũ khí: bàn phím + tay cầm 1920×1080', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  test.setTimeout(600_000); // dựng 3 nghề + 5 vũ khí qua giao diện; máy tải cao mất hơn 4 phút
  test('Búa, Gậy 2 tay, Súng, Nỏ, Pháo: phím K và nút ○ tay cầm tung đúng dạng biến thể', async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.addInitScript(() => {
      const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
      (window as unknown as { __pad: typeof pad }).__pad = pad;
      navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
    });
    await newGameByKeyboard(page, 'Bo');
    const ids = await prepareVariants(page, 'web');
    const setPad = (on: boolean) => page.evaluate((c) => ((window as unknown as { __pad: { connected: boolean } }).__pad.connected = c), on);
    const circle = async (hold = 120) => {
      const set = (v: boolean) => page.evaluate((p) => { const b = (window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[1]!; b.pressed = p; b.value = p ? 1 : 0; }, v);
      await set(true);
      await page.waitForTimeout(hold);
      await set(false);
    };
    await stages(page, ids, 'web-ban-phim', async () => {
      await page.keyboard.press('k');
    });
    await setPad(true);
    await stages(page, ids, 'web-tay-cam', async () => {
      await circle();
    });
    expect(errs, errs.join('\n')).toEqual([]);
  });
});
