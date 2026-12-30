import { test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// B-K-251227-200-1: clip hiệu ứng riêng của Búa K (khiên), Súng L (mưa đạn), Nỏ SPACE (đạn nổ) phải hiện MỖI lần tung ở phím / tay cầm / cảm ứng 667.
// Gốc lỗi cũ: quái đánh trúng anh hùng trong lúc vung (castMs) → chiêu bị ngắt (sim), nên spec đặt khung bất tử (iframes) để chỉ kiểm phần hiển thị.
const CASES = [
  { cls: 'guardian', weapon: 'hammer', slot: 0, id: 'kit_guardian_kim_50_hammer' },
  { cls: 'ranger', weapon: 'gun', slot: 1, id: 'kit_ranger_gio_50_gun' },
  { cls: 'ranger', weapon: 'crossbow', slot: 2, id: 'kit_ranger_thucvat_40_crossbow' },
] as const;
const MODES = [
  { mode: 'keyboard', w: 1920, h: 1080 },
  { mode: 'gamepad', w: 1920, h: 1080 },
  { mode: 'touch', w: 667, h: 375 },
] as const;
const TOUCH = ['touch-k', 'touch-l', 'touch-space'];
const KEYB = ['k', 'l', ' '];
const PAD = [1, 2, 3];
const SLOT = ['K', 'L', 'SPACE'] as const;
async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}
const padSet = (page: Page, on: boolean) => page.evaluate((c) => ((window as unknown as { __pad: { connected: boolean } }).__pad.connected = c), on);
async function padPress(page: Page, idx: number) {
  const set = (v: boolean) => page.evaluate(([i, p]) => { const b = (window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[i as number]!; b.pressed = p as boolean; b.value = p ? 1 : 0; }, [idx, v] as const);
  await set(true);
  await page.waitForTimeout(150);
  await set(false);
}
const simWait = async (page: Page, ms: number) => {
  const t0 = (await page.evaluate(`window.__mca.maze().world.time`)) as number;
  await page.waitForFunction(`window.__mca.maze().world.time >= ${t0 + ms}`, null, { timeout: 40_000 });
};
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

/** Tạo nhân vật cấp 50 + vũ khí (+ cờ biến thể), mặc vũ khí đầu tiên. Trả id. */
async function mkChar(page: Page, cls: string, name: string, weapons: string[], extra = '') {
  return app<string>(
    page,
    `const c = await app.createCharacter({ name: '${name}', classId: '${cls}', gender: 'male' });
     const find = (t) => [...app.content.itemTemplates.values()].find((x) => x.weaponType === t && !x.craftOnly);
     const ws = ${JSON.stringify(weapons)}.map(find);
     await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), exp: 50_000_000, items: ws.map((t) => ({ templateId: t.id, level: Math.max(1, t.minLevel), rarity: 'rare' })) ${extra} });
     return c.id;`,
  );
}
async function equip(page: Page, charId: string, weapon: string) {
  for (let i = 0; i < 8; i++) {
    const r = await app<{ ok: boolean }>(page, `const v = app.service.view('${charId}'); const it = [...v.items.values()].find((i) => app.content.itemTemplates.get(i.templateId).weaponType === '${weapon}'); const r = await app.service.dispatch({ type: 'item.equip', charId: '${charId}', requestId: crypto.randomUUID(), itemId: it.id }); return { ok: r.ok };`);
    if (r.ok) return;
    await page.waitForTimeout(800);
  }
  throw new Error('không mặc được ' + weapon);
}
const heroKeys = (page: Page) => page.evaluate(`(() => { const s = window.__mca.maze().world.hero.skills; return ['K','L','SPACE'].map((k) => s[k] ? s[k].id : null); })()`) as Promise<(string | null)[]>;
/** Mặc lại vũ khí trong ván tới khi `pred` (JS, biến i = id chiêu) đúng ở cả ba ô; trả số lần phải mặc lại (0 = đúng ngay khi vào ván). */
async function settle(page: Page, charId: string, weapon: string, pred: string, slot1?: string) {
  const good = () => page.evaluate(`(() => { const s = window.__mca.maze().world.hero.skills; const ids = ['K','L','SPACE'].map((k) => s[k] && s[k].id); return window.__mca.maze().world.hero.weapon === '${weapon}' && ids.every((i) => i && (${pred})); })()`) as Promise<boolean>;
  if (await good()) return 0;
  for (let n = 1; n <= 5; n++) {
    await equip(page, charId, weapon);
    if (slot1) await app(page, `await app.service.dispatch({ type: 'kit.setSlot', charId: '${charId}', requestId: crypto.randomUUID(), slot: 1, skillId: '${slot1}' });`);
    for (let t = 0; t < 8; t++) {
      await page.waitForTimeout(500);
      if (await good()) return n;
    }
  }
  throw new Error(`ô chiêu sau 5 lần mặc lại = ${JSON.stringify(await heroKeys(page))}, vũ khí hero = ${await page.evaluate(`window.__mca.maze().world.hero.weapon`)} (cần ${weapon})`);
}
async function enter(page: Page, charId: string, level: string) {
  await app(page, `await app.play('${charId}', '${level}');`);
  await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, level, { timeout: 30_000 });
  await waitForMaze(page);
  await page.evaluate(`window.__hooked = false`);
}
/** Cài vòng ghi tên mọi clip thân anh hùng + clip hiệu ứng đã phát. */
async function hook(page: Page) {
  await page.evaluate(`(() => { const m = window.__mca.maze(); window.__seen = new Set(); window.__fx = new Set();
    const visit = (o, d) => { const k = o.anims && o.anims.currentAnim && o.anims.currentAnim.key;
      if (k) { if (/^(guardian|mage|ranger)_[mf]\\./.test(k)) window.__seen.add(k.replace(/^\\w+_[mf]\\./, '').replace(/\\.\\w+$/, '')); if (k.startsWith('fx_skills')) window.__fx.add(k); }
      if (d < 4 && o.list) for (const c of o.list) visit(c, d + 1); };
    const scan = () => { for (const o of window.__mca.maze().children.list) visit(o, 0); };
    m.events.on('postupdate', scan); m.events.on('update', scan);
    window.__quiet = () => { let busy = false; const v = (o, d) => { const k = o.anims && o.anims.currentAnim && o.anims.currentAnim.key; if (k && k.startsWith('fx_skills') && o.visible !== false && o.anims.isPlaying !== false) busy = true; if (d < 4 && o.list) for (const c of o.list) v(c, d + 1); }; for (const o of window.__mca.maze().children.list) v(o, 0); return !busy; };
    window.__mca.god(true); })()`);
}

for (const { mode, w, h } of MODES) {
  test.describe(`skill fx ${mode} ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: mode === 'touch' });
    test.setTimeout(240_000);
    for (const c of CASES) {
      test(`${c.weapon} ${SLOT[c.slot]} hiện clip riêng 3 lần liền`, async ({ page }) => {
        await skipTutorials(page);
        if (mode === 'gamepad') await installPad(page);
        await page.goto('/?res=1');
        await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title'); // chờ boot xong: boot đặt screen='title' sau cùng, play sớm bị đè mất 'playing'
        const id = await mkChar(page, c.cls, `Fx${c.weapon.slice(0, 3)}${mode.slice(0, 3)}`, [c.weapon]);
        await equip(page, id, c.weapon);
        await enter(page, id, `gen:forest:b2001-${c.weapon}-${mode}`);
        if (mode === 'touch') await app(page, `app.updateSettings({ touchControls: 'on' });`);
        if (mode === 'gamepad') await padSet(page, true);
        await hook(page);
        await page.waitForTimeout(1200);
        await settle(page, id, c.weapon, `i.endsWith('_${c.weapon}')`);
        await page.waitForTimeout(800);
        const key = SLOT[c.slot];
        for (let n = 1; n <= 3; n++) {
          await page.waitForFunction(`window.__quiet()`, null, { timeout: 14_000 }).catch(() => undefined);
          await page.evaluate(`(() => { const m = window.__mca.maze(); const h = m.world.hero; h.maxMana = 999; h.mana = 999; h.hp = h.maxHp; h.iframesUntil = m.world.time + 8000; h.state !== 'idle' && h.setState('idle', m.world.time); h.cooldownUntil.${key} = 0; window.__fx.clear(); })()`);
          await simWait(page, 250);
          if (mode === 'touch') await page.getByTestId(TOUCH[c.slot]!).tap();
          else if (mode === 'keyboard') await page.keyboard.press(KEYB[c.slot]!);
          else await padPress(page, PAD[c.slot]!);
          await simWait(page, 1900);
          const fx = (await page.evaluate(`[...window.__fx]`)) as string[];
          if (!fx.some((k) => new RegExp(`^fx_skills(_ranger)?\\.${c.id}(_hit|_shield)?\\.`).test(k))) throw new Error(`lần ${n}: ${key} ${c.id} không có clip riêng, thấy [${fx.join(',')}]`);
        }
      });
    }
  });
}
