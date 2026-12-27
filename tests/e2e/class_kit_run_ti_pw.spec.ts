import { test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Jennie R1 (K-251227-122): KIT-TI-06, TI-12 (giao diện), PW-04/06/07/09. Ảnh: Docs/qa/class-kit-run/img-jennie. Kết quả in ra dòng [EVID …].
const OUT = 'Docs/qa/class-kit-run/img-jennie';
test.setTimeout(180_000);
test.use({ viewport: { width: 667, height: 375 } });
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const ev = (tc: string, msg: unknown) => console.log(`[EVID ${tc}] ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`);
const mkChar = (page: Page, cls: string, exp: number, extra = 'stacks: {}') =>
  app<string>(page, `const c = await app.service.createCharacter({ name: 'T${cls}', classId: '${cls}', gender: 'female' }); await app.service.openCharacter(c.id); await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), exp: ${exp}, ${extra} }); return c.id;`);
/** Khung chữ nhật đỏ quanh phần tử (chú thích bằng chứng). */
const box = (page: Page, sel: string, label: string) =>
  page.evaluate(([s, l]) => {
    for (const el of document.querySelectorAll(s!)) {
      const r = el.getBoundingClientRect();
      const d = document.createElement('div');
      d.setAttribute('data-evid', '1');
      d.style.cssText = `position:fixed;left:${r.left - 2}px;top:${r.top - 2}px;width:${r.width + 4}px;height:${r.height + 4}px;border:2px solid #ff2d2d;z-index:99999;pointer-events:none;`;
      const t = document.createElement('span');
      t.textContent = '← ' + l;
      t.style.cssText = `position:absolute;left:100%;top:0;color:#ff2d2d;font:bold 10px sans-serif;white-space:nowrap;background:#fff8;`;
      d.appendChild(t);
      document.body.appendChild(d);
    }
  }, [sel, label]);
const unbox = (page: Page) => page.evaluate(() => document.querySelectorAll('[data-evid]').forEach((e) => e.remove()));

test('KIT-TI-06 Kem cấp 30: tab Sách có nâng bậc + ⭐ + chỗ gắn Ấn', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, 'app.updateSettings({ cheats: true });');
  const id = await mkChar(page, 'mage', 0);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 30'); await app.runCheat('trang 10'); await app.runCheat('an stun 1');`);
  await page.waitForTimeout(6500);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.waitForTimeout(500);
  await page.getByTestId('kit-skill-kit_mage_lua_30').click();
  const up = page.getByTestId('kit-upgrade');
  const before = await page.getByTestId('kit-book-tier').innerText();
  const hasHint = await page.getByText('Ô Ấn mở ở bậc 3').count();
  await box(page, '[data-testid="kit-book-tier"]', '⭐ bậc'); await box(page, '[data-testid="kit-upgrade"]', 'nâng bậc');
  await page.screenshot({ path: `${OUT}/TI06-bac1.png` }); await unbox(page);
  await up.click(); await up.click();
  await page.waitForTimeout(300);
  const after = await page.getByTestId('kit-book-tier').innerText();
  const runeTxt = await page.getByTestId('kit-rune').innerText();
  const runeBtns = await page.locator('[data-testid^="kit-rune-"]').count();
  await box(page, '[data-testid="kit-book-tier"]', '⭐ bậc 3'); await box(page, '[data-testid="kit-rune"]', 'chỗ gắn Ấn');
  await page.screenshot({ path: `${OUT}/TI06-bac3.png` }); await unbox(page);
  const slots = await page.locator('[data-testid^="kit-slot-"]').count();
  ev('KIT-TI-06', { bậc1: before.replace(/\s+/g, ' '), gợiÝỔẤn: hasHint, bậc3: after.replace(/\s+/g, ' '), ôẤn: runeTxt, nútẤn: runeBtns, ô3chiêu: slots });
});

test('KIT-TI-12 UI: tab Sách không còn mục học biến thể', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, 'app.updateSettings({ cheats: true });');
  for (const cls of ['mage', 'guardian', 'ranger']) {
    const id = await mkChar(page, cls, 50_000_000, "stacks: { 'page:skill': 10 }, flags: ['variant:fireball_1','skillform:fireball_1','variant:star_shield_1','variant:leaf_arrow_1']");
    await app(page, `await app.openBase('${id}', 'bag');`);
    await page.waitForTimeout(800);
    await page.getByLabel('Sách kỹ năng').first().click();
    await page.waitForTimeout(500);
    const txt = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
    const hit = ['biến thể', 'Biến thể', 'Học', 'dạng'].filter((k) => txt.includes(k));
    const vt = await page.locator('[data-testid*="variant"], [data-testid*="learn"]').count();
    await page.screenshot({ path: `${OUT}/TI12-${cls}.png` });
    ev('KIT-TI-12', { cls, từKhoáTrongTab: hit, nútBiếnThể: vt, vault: await page.getByTestId('kit-vault').count(), ý: txt.slice(0, 200) });
    await app(page, 'app.closeBase();');
    await page.waitForTimeout(300);
  }
});

test('KIT-PW-04 Chiến lực Balo = paper doll; không dùng chỉ số cũ', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, 'app.updateSettings({ cheats: true });');
  const id = await mkChar(page, 'guardian', 50_000_000);
  await app(page, `await app.openBase('${id}', 'bag');`);
  await page.waitForTimeout(1000);
  const powers = await page.locator('[data-testid="power"]').allInnerTexts();
  const stats = (await page.locator('.char-stats li').allInnerTexts()).map((s) => s.replace(/\s+/g, ' '));
  await box(page, '[data-testid="power"]', 'Chiến lực');
  await page.screenshot({ path: `${OUT}/PW04-balo.png` }); await unbox(page);
  const hp806 = (await page.locator('body').innerText()).includes('806');
  ev('KIT-PW-04', { chiếnLực: powers.map((s) => s.replace(/\s+/g, ' ')), chỉSố: stats, có806: hp806 });
});

test('KIT-PW-06 Bơ: dòng 💥 chí mạng 30% (cấp 50), 15% (cấp 1)', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, 'app.updateSettings({ cheats: true });');
  const id = await mkChar(page, 'ranger', 50_000_000);
  const read = async (tag: string) => {
    await app(page, `await app.openBase('${id}', 'bag');`);
    await page.waitForTimeout(900);
    const t = (await page.locator('[data-testid="kit-crit"]').allInnerTexts()).map((s) => s.replace(/\s+/g, ' '));
    await box(page, '[data-testid="kit-crit"]', 'chí mạng');
    await page.screenshot({ path: `${OUT}/PW06-${tag}.png` }); await unbox(page);
    return t;
  };
  const l50 = await read('L50');
  await app(page, 'app.closeBase();'); await page.waitForTimeout(300);
  await app(page, `app.updateSettings({ cheats: true }); await app.runCheat('level 1');`);
  await page.waitForTimeout(1500);
  const lv = await app<number>(page, `return app.service.view('${id}').character.level;`);
  const l1 = await read('L1');
  ev('KIT-PW-06', { cấp50: l50, cấp: lv, cấp1: l1 });
});

test('KIT-PW-07 chip kit-combat cấp 30 mỗi nghề', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, 'app.updateSettings({ cheats: true });');
  for (const [cls, tag] of [['ranger', 'Bơ'], ['mage', 'Kem'], ['guardian', 'Sữa']] as const) {
    const id = await mkChar(page, cls, 0);
    await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 30');`);
    await page.waitForTimeout(6500);
    await page.getByLabel('Sách kỹ năng').first().click();
    await page.waitForTimeout(500);
    const t = (await page.getByTestId('kit-combat').innerText()).replace(/\s+/g, ' ');
    const lv = await app<number>(page, `return app.service.view('${id}').character.level;`);
    await box(page, '[data-testid="kit-combat"]', 'chip chiến đấu');
    await page.screenshot({ path: `${OUT}/PW07-${tag}.png` }); await unbox(page);
    ev('KIT-PW-07', { nghề: tag, cấp: lv, chip: t });
    await app(page, 'app.closeBase();');
    await page.waitForTimeout(300);
  }
});

test('KIT-PW-09 Bơ cấp 50 trong ván: số chí mạng to, đỏ hồng, có "!"', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, 'app.updateSettings({ cheats: true });');
  const id = await mkChar(page, 'ranger', 50_000_000);
  await app(page, `await app.play('${id}', 'gen:forest:w1a-1');`);
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:w1a-1' && !!window.__mca?.maze()?.feel, null, { timeout: 30_000 });
  const m = (code: string) => page.evaluate(`(() => { const m = window.__mca.maze(); ${code} })()`);
  await m('m.god = true; window.__hits = []; const o = m.onSimEvent.bind(m); m.onSimEvent = (e) => { if (e.type === "enemyHit") window.__hits.push({ d: e.damage, c: !!e.crit, k: !!e.killed }); return o(e); };');
  const info = await m('return { cls: m.world.hero.classId ?? null, crit: m.world.hero.critRate, mul: m.world.hero.critMul, hp: m.world.hero.maxHp };');
  await m('m.world.hero.critRate = 1;'); // TC PW-09: chí mạng 100% (hook ván, chỉ thử hiển thị)
  const seen: { normal?: unknown; crit?: unknown; phase2?: boolean } = {};
  const snap = () => m(`return m.fx.numbers.filter((n) => n.active).map((n) => ({ t: n.text, c: n.style.color, s: n.style.fontSize }));`) as Promise<{ t: string; c: string; s: string }[]>;
  for (let i = 0; i < 80 && !seen.crit; i++) {
    // đặt một quái đứng im ngay cạnh anh hùng, rồi bấm đánh thường (J)
    await m(`const e = m.world.enemies.find((x) => x.alive); if (e) { e.hp = 1e9; e.cooldownUntil = 1e9; e.pos.x = m.world.hero.pos.x + 40; e.pos.y = m.world.hero.pos.y; }`);
    await page.keyboard.press('KeyJ');
    await page.waitForTimeout(110);
    const ns = await snap();
    for (const n of ns) {
      if (n.t.endsWith('!') && !seen.crit) {
        seen.crit = n;
        await m('m.tweens.pauseAll();');
        await page.screenshot({ path: `${OUT}/PW09-chi-mang.png` });
      }
    }
  }
  ev('KIT-PW-09', { info, ...seen, đònTrúng: await page.evaluate(() => { const h = (window as unknown as { __hits: { c: boolean }[] }).__hits; return { n: h.length, crit: h.filter((x) => x.c).length, mẫu: h.slice(0, 6) }; }) });
});
