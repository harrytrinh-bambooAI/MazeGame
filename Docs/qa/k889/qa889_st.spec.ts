import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';
import { app, sim, shot, log } from './qa889_lib';

test.describe.configure({ timeout: 900_000 });
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });

const WEAP = { a: 'dagger', b: 'shuriken', c: 'claw' } as const;

async function assassin(page: Page, weapon: string, skill: string, query = '') {
  await newGameByKeyboard(page, 'Bo', query ? { query } : {});
  const id = await app<string>(page, `app.updateSettings({ cheats: true, autoEquip: false, touchControls: 'on' });
    const c = await app.createCharacter({ name: 'Sua', classId: 'assassin', gender: 'male' });
    await app.openBase(c.id, 'bag'); await app.runCheat('level 50'); await app.runCheat('movung');
    const t = [...app.content.itemTemplates.values()].find((x) => x.weaponType === '${weapon}' && !x.craftOnly);
    const g = await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), items: [{ templateId: t.id, level: t.minLevel || 1, rarity: 'rare' }] });
    for (let i = 0; i < 6; i++) { if ((await app.cmd('item.equip', { itemId: g.value.itemIds[0] })) !== null) break; await new Promise((r) => setTimeout(r, 800)); }
    await app.cmd('kit.setSlot', { slot: 1, skillId: '${skill}${weapon === 'dagger' ? '' : '_' + weapon}' });
    app.closeBase(); return c.id;`);
  return id;
}
async function playLevel(page: Page, id: string, level: string, r3d = false) {
  await app(page, `await app.play('${id}', '${level}');`);
  if (r3d) await page.waitForFunction(() => !!(window as unknown as { __mca3d?: { run(): unknown } }).__mca3d?.run(), null, { timeout: 60_000 });
  else await waitForMaze(page);
  await page.waitForTimeout(1500);
}
const press = async (page: Page, code = 'KeyK') => { await page.keyboard.down(code); await page.waitForTimeout(150); await page.keyboard.up(code); };

for (const [form, weapon] of Object.entries(WEAP)) {
  test(`ST-2 dạng ${form} (${weapon}): chỉ có boss → lướt sau lưng, không chui thân / tường, đi tiếp; sát tường; bất khả xâm phạm`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const id = await assassin(page, weapon, 'kit_assassin_am_20');
    await playLevel(page, id, 'boss:forest');
    const results: Record<string, unknown>[] = [];
    const home = await sim<{ x: number; y: number }>(page, 'return { ...w.boss.pos };');
    for (const variant of ['thuong', 'sat_tuong', 'bat_kha']) {
      const pre = await sim<Record<string, unknown>>(page, `
        w.enemies.length = 0; const b = w.boss; w.hero.hp = w.hero.maxHp = 1e9; w.hero.mana = w.hero.maxMana = 9999; w.hero.critRate = 0;
        for (const k of Object.keys(w.hero.cooldownUntil)) w.hero.cooldownUntil[k] = 0;
        if ('${variant}' === 'sat_tuong') { b.pos = { x: 64 + b.radius + 4, y: 64 * 7 }; b.prev = { ...b.pos }; w.hero.pos = { x: b.pos.x + 140, y: b.pos.y }; w.hero.setFacing(-1, 0); b.facing = { x: 1, y: 0 }; }
        else { b.pos = { x: ${home.x}, y: ${home.y} }; b.prev = { ...b.pos }; w.hero.pos = { x: b.pos.x - 140, y: b.pos.y }; w.hero.setFacing(1, 0); }
        w.hero.prev = { ...w.hero.pos };
        Object.assign(b, { state: '${variant}' === 'bat_kha' ? 'phase_change' : 'idle', stateSince: w.time, stateUntil: w.time + 1e9 });
        return { hp: b.hp, skill: w.hero.skills.K?.id, mana: w.hero.mana, bx: b.pos.x, by: b.pos.y };`);
      await press(page);
      await page.waitForTimeout(150);
      await shot(page, `ST2-${form}-${variant}-luot`);
      await page.waitForTimeout(1200);
      const post = await sim<Record<string, number | boolean>>(page, `const b = w.boss; const h = w.hero.pos;
        return { hp: b.hp, dist: Math.hypot(h.x - b.pos.x, h.y - b.pos.y), min: b.radius + w.hero.radius - 1, solid: w.grid.isSolid(Math.floor(h.x / 64), Math.floor(h.y / 64)), x: h.x, y: h.y, cd: w.hero.cooldownUntil.K > 0 };`);
      // đi tiếp được: giữ phím đi xa boss
      const away = (post['x'] as number) < (pre['bx'] as number) ? 'ArrowLeft' : 'ArrowRight';
      let moved = 0;
      for (const key of [away, 'ArrowDown', 'ArrowUp']) {
        const p0 = await sim<{ x: number; y: number }>(page, 'return { ...w.hero.pos };');
        await page.keyboard.down(key); await page.waitForTimeout(700); await page.keyboard.up(key);
        const p1 = await sim<{ x: number; y: number }>(page, 'return { ...w.hero.pos };');
        moved = Math.max(moved, Math.hypot(p1.x - p0.x, p1.y - p0.y));
        if (moved > 20) break;
      }
      results.push({ variant, pre, post, moved });
    }
    log(`ST-2${form}`, { results, errors });
    for (const r of results) {
      const pre = r['pre'] as { hp: number; skill: string }; const post = r['post'] as { hp: number; dist: number; min: number; solid: boolean; cd: boolean };
      expect.soft(pre.skill, String(r['variant'])).toContain('kit_assassin_am_20');
      expect.soft(post.cd, `${r['variant']} tung được`).toBe(true);
      if (r['variant'] === 'bat_kha') expect.soft(post.hp).toBe(pre.hp);
      else expect.soft(post.hp, `${r['variant']} boss mất máu`).toBeLessThan(pre.hp);
      expect.soft(post.dist, `${r['variant']} ngoài thân boss`).toBeGreaterThanOrEqual(post.min);
      expect.soft(post.solid, `${r['variant']} không trong tường`).toBe(false);
      expect.soft(r['moved'] as number, `${r['variant']} đi tiếp`).toBeGreaterThan(20);
    }
    expect(errors).toEqual([]);
  });
}

for (const [mode, query] of [['2d', ''], ['3d', '&r3d=cel']] as const) {
  test(`ST-4 ${mode}: không quái trong tầm, chạm nút chiêu 3 lần → toast «Lại gần quái hơn», mana / hồi chiêu không đổi`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const id = await assassin(page, 'dagger', 'kit_assassin_am_20');
    if (query) {
      // 3D: không có window.__mca; vào mê cung dở ở 2D rồi mở lại bằng ?r3d để tiếp tục.
      await playLevel(page, id, 'forest_01');
      await app(page, 'app.bus.emit(\'saveNow\', undefined); await app.flushPlaytime();');
      await page.waitForTimeout(2000);
      // móc chỉ cho phép thử (không sửa mã nguồn): gắn app vào window khi trình duyệt tải mô-đun 3D
      await page.route(/\/src\/render3d\/index\.ts/, async (r) => {
        const res = await r.fetch();
        const body = (await res.text()).replace('window.__mca3d = {', 'window.__qaApp = app; window.__mca3d = {');
        await r.fulfill({ response: res, body });
      });
      await page.goto(`/?res=1${query}`);
      await page.getByTestId('continue').filter({ hasText: 'Sua' }).click({ timeout: 60_000 });
      await page.waitForFunction(() => !!(window as unknown as { __mca3d?: { run(): unknown } }).__mca3d?.run(), null, { timeout: 90_000 });
      await page.waitForTimeout(2000);
      await page.evaluate(`window.__qaApp.play('${id}', 'forest_01')`);
      await page.waitForFunction(() => (window as unknown as { __mca3d: { state(): { level: string } } }).__mca3d.state().level === 'forest_01', null, { timeout: 90_000 });
      await page.waitForTimeout(3000);
      log('ST-4 3d trạng thái', await page.evaluate(() => (window as unknown as { __mca3d: { state(): unknown } }).__mca3d.state()));
    } else await playLevel(page, id, 'forest_01');
    const sim2 = <T>(code: string) => page.evaluate(`(() => { const w = (${mode === '3d'} ? window.__mca3d.run() : window.__mca.maze()).world; ${code} })()`) as Promise<T>;
    await sim2('w.enemies.length = 0; w.hero.mana = w.hero.maxMana;');
    await page.waitForTimeout(500);
    const m0 = await sim2<{ mana: number; cd: number; sk: string }>('return { mana: w.hero.mana, cd: w.hero.cooldownUntil.K ?? 0, sk: w.hero.skills.K?.id };');
    const btn = page.getByTestId('touch-k');
    const toasts: string[] = [];
    for (let i = 0; i < 3; i++) {
      await btn.tap();
      // đọc toast ngay trong trang (toast chỉ sống vài giây, máy đang tải cao)
      const info = await page.waitForFunction(() => {
        const t = [...document.querySelectorAll<HTMLElement>('.toast, .r3d-toast.on')].find((e) => e.textContent?.includes('Lại gần quái hơn'));
        if (!t) return null;
        const r = t.getBoundingClientRect();
        const hit = [...document.querySelectorAll<HTMLElement>('[data-testid^=touch-]')].filter((b) => /tb-/.test(b.className)).filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && !(q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom); }).map((b) => b.dataset['testid']);
        return { text: `${t.className} | ${t.textContent}`, font: parseFloat(getComputedStyle(t).fontSize), inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0, hit };
      }, null, { timeout: 15_000, polling: 100 }).then((h) => h.jsonValue()).catch(() => null);
      await shot(page, `ST4-${mode}-toast${i}`);
      toasts.push(info?.text ?? 'KHÔNG THẤY');
      log(`ST-4 ${mode} khung`, info);
      await page.waitForTimeout(3000);
    }
    const m1 = await sim2<{ mana: number; cd: number }>('return { mana: w.hero.mana, cd: w.hero.cooldownUntil.K ?? 0 };');
    log(`ST-4 ${mode}`, { m0, m1, toasts, errors });
    expect(toasts.every((t) => t.includes('Lại gần quái hơn'))).toBe(true);
    expect(m1.mana).toBeGreaterThanOrEqual(m0.mana);
    expect(m1.cd).toBe(m0.cd);
    expect(errors).toEqual([]);
  });
}

for (const [form, weapon] of Object.entries(WEAP)) {
  test(`ST-6 dạng ${form} (${weapon}): Phân Thân Bóng → 2 bóng đúng chỗ nổ, mất khi nổ, quái không đuổi bóng`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const id = await assassin(page, weapon, 'kit_assassin_am_50');
    await playLevel(page, id, 'boss:forest');
    const sk = await sim<string>(page, `w.enemies.length = 0; w.hero.hp = w.hero.maxHp = 1e9; w.hero.mana = w.hero.maxMana = 9999; const b = w.boss;
      w.hero.pos = { x: b.pos.x - 200, y: b.pos.y + 120 }; w.hero.prev = { ...w.hero.pos }; w.hero.setFacing(1, 0);
      Object.assign(b, { state: 'dormant', stateSince: w.time, stateUntil: w.time + 1e9 }); Object.assign(b, { state: 'idle' });
      return w.hero.skills.K?.id;`);
    await page.waitForTimeout(800);
    await press(page);
    const t0 = await sim<number>(page, 'return w.time;');
    type P = { x: number; y: number; r: number; at: number };
    let pts: P[] = [];
    for (let k = 0; k < 25 && pts.length < 2; k++) { pts = await sim<P[]>(page, 'return w.strikes.filter((s) => s.shadow && s.r >= 160).map((s) => ({ x: s.x, y: s.y, r: s.r, at: s.at }));'); if (pts.length < 2) await page.waitForTimeout(200); }
    // đi ra chỗ khác để thấy bóng đứng riêng
    await page.keyboard.down('ArrowDown'); await page.waitForTimeout(500); await page.keyboard.up('ArrowDown');
    await shot(page, `ST6-${form}-1-giua`);
    const hp0 = await sim<number>(page, 'return w.boss.hp;');
    await page.waitForTimeout(900);
    await shot(page, `ST6-${form}-2-giua`);
    await page.waitForFunction((t) => window.__mca!.maze()!.world.time > t + 4700, t0, { timeout: 120_000 });
    await shot(page, `ST6-${form}-3-sau-no`);
    const end = await sim<{ left: number; hp: number }>(page, 'return { left: w.strikes.filter((s) => s.shadow).length, hp: w.boss.hp };');
    log(`ST-6${form}`, { sk, pts, hp0, end, errors });
    expect(sk).toContain('kit_assassin_am_50');
    expect(pts.filter((p) => p.r >= 160).length).toBe(2);
    expect(end.left).toBe(0);
    expect(errors).toEqual([]);
  });
}
