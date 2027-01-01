import { mkdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// K-251231-995 (GT-11): chụp những chỗ đổi từ hình mượn sang hình của Người Gọi Thú (dàn cảnh như beast_fx_099).
// Chạy: PW_PORT=5376 SHOTS=<thư mục> npx playwright test --project=chromium --workers=1 tests/e2e/beast_art_gt11.spec.ts
const SHOTS = process.env['SHOTS'] ?? 'test-results/beastart';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(1_200_000);

type Talent = { id: string; skill?: Record<string, unknown> & { id: string } };
const talents = JSON.parse(readFileSync('src/content/data/talents.json', 'utf8'));
const aux: Record<string, unknown> = {};
const find = (o: unknown) => {
  if (!o || typeof o !== 'object') return;
  const t = o as Talent;
  if (t.skill?.id?.startsWith('tal_beastmaster_')) aux[t.skill.id] = t.skill;
  Object.values(o as object).forEach(find);
};
find(talents);

const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const m = window.__mca.maze(); const w = m.world; const h = w.hero; ${body} })()`) as Promise<T>;

const SETUP = `m.god = true; h.setFacing(1, 0);
  let t = performance.now();
  window.__step = (n = 1) => { for (let i = 0; i < n; i++) m.game.step((t += 1000 / 60), 1000 / 60); };
  // Bước tìm khung không vẽ (nhanh hơn nhiều khi máy tải); thấy rồi mới vẽ một khung để chụp.
  window.__until = (cond, max = 600) => { for (let i = 0; i < max; i++) { m.game.headlessStep((t += 1000 / 60), 1000 / 60); if (cond()) { window.__step(); return i + 1; } } return 0; };
  // Giảm chuyển động: hình đứng không có anim, suy khoá clip từ tên khung.
  window.__keyOf = (o) => o.anims?.currentAnim?.key ?? (o.anims && o.frame?.name?.includes?.('/') ? o.texture.key.replace(/-\\d+$/, '') + '.' + o.frame.name.split('/')[0].replace(/_(side|down|up)$/, '.$1') : '');
  window.__on = (re) => m.children.list.filter((o) => o.active && o.visible && o.alpha > 0.3 && re.test(window.__keyOf(o)));
  window.__far = (re, d = 60) => window.__on(re).filter((o) => Math.hypot(o.x - h.pos.x, o.y - 16 - h.pos.y) > d);
  window.__foes = (dx = 130) => { const live = w.enemies.filter((x) => x.alive); live.slice(4).forEach((e) => { e.pos.x = e.prev.x = -4000; e.stunUntil = e.freezeUntil = w.time + 600000; }); const list = live.slice(0, 4); list.forEach((e, i) => { e.hp = e.maxHp = 1e9; e.pos.x = e.prev.x = h.pos.x + dx + (i % 2) * 50; e.pos.y = e.prev.y = h.pos.y + (i - 1.5) * 34; e.stunUntil = e.freezeUntil = w.time + 600000; }); };
  window.__reset = () => { w.beasts.length = 0; w.heroShots.length = 0; w.strikes.length = 0; for (let i = 0; i < 200; i++) m.game.headlessStep((t += 1000 / 60), 1000 / 60); h.setFacing(1, 0); h.mana = h.maxMana = 999; h.cooldownUntil = {}; };
  window.__settle = async (n = 60) => { for (let i = 0; i < n; i++) { await new Promise((r) => setTimeout(r, 25)); window.__step(); } };
  window.__key = (k, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key: k, code: 'Key' + k.toUpperCase(), keyCode: k.toUpperCase().charCodeAt(0), bubbles: true }));
  window.__cast = (skill) => { window.__reset(); h.skills = { ...h.skills, K: skill }; window.__key('k', true); const ok = window.__until(() => (h.cooldownUntil.K ?? 0) > 0, 120); window.__key('k', false); return ok; };
  window.__kit = (id) => { const k = window.__mca.app.content.classKit; return [...k.skills, ...k.weaponSkills].find((s) => s.id === 'kit_beastmaster_' + id); };
  m.game.loop.sleep();
  // Dời bé tới chỗ trống nhất (đo số ô không tường bên phải, rộng 3 ô) để thú có đường chạy và hình không bị tường che.
  { let best = null;
    for (let ty = 2; ty < w.grid.h - 2; ty++) for (let tx = 2; tx < w.grid.w - 2; tx++) {
      let n = 0; const free = (x) => [-1, 0, 1].every((dy) => !w.grid.isSolid(x, ty + dy));
      if (!free(tx - 1) || !free(tx)) continue;
      while (n < 8 && free(tx + n + 1)) n++;
      const score = n * 1e5 - Math.hypot((tx + 0.5) * 64 - h.pos.x, (ty + 0.5) * 64 - h.pos.y);
      if (!best || score > best.score) best = { n, score, x: (tx + 0.5) * 64, y: (ty + 0.5) * 64 };
    }
    window.__open = best; if (best) { h.pos.x = h.prev.x = best.x; h.pos.y = h.prev.y = best.y; } }`;

async function register(page: Page) {
  await page.goto('/?res=1&cls4');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 90_000 });
  await page.locator('.class-card', { has: page.getByTestId('head-beastmaster') }).click();
  await page.getByTestId('register-name').fill('Bo');
  await page.keyboard.press('Enter');
  await waitForMaze(page);
}

async function enter(page: Page) {
  await skipTutorials(page);
  await register(page);
  await page.evaluate("window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:ch970-1')");
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:ch970-1' && !!window.__mca?.hud(), null, { timeout: 90_000 });
  await page.waitForFunction("['beasts.wolf_run.side','fx_beastmaster.beaststaff_bolt.side','fx_beastmaster.vinewhip_bloom.side'].every((k) => window.__mca.maze().anims.exists(k))", null, { timeout: 120_000 });
  await run(page, SETUP);
  console.log('bãi trống', await run<string>(page, 'window.__step(240); return JSON.stringify(window.__open);'));
}


/** [tên ô, giảm chuyển động, dựng cảnh, điều kiện "đã tới lúc chụp", số khung thêm]. */
const CELLS: [string, boolean, string, string, number][] = [
  ['day_siet', false, `window.__foes(); window.__cast(${JSON.stringify(aux['tal_beastmaster_he1_f1'])});`, "window.__on(/tal_beastmaster_he1_f1/).length", 24],
  ['roi_trung', false, "window.__foes(80); window.__reset(); h.weapon = 'vinewhip'; window.__hp = w.enemies.reduce((a, e) => a + e.hp, 0); window.__key('j', true);", "w.enemies.reduce((a, e) => a + e.hp, 0) < window.__hp", 8],
  ['roi_hoa_giam_cd', true, "window.__foes(60); window.__reset(); m.god = false; h.weapon = 'vinewhip'; h.bloomPct = 0.02; h.bloomReadyAt = 0; h.hp = Math.round(h.maxHp / 2); window.__key('j', true);", "window.__on(/vinewhip_bloom/).length", 0],
];

for (const vp of [{ name: '667x375', width: 667, height: 375 }, { name: '932x430', width: 932, height: 430 }]) {
  test.describe(`GT-11 hình Gọi Thú · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });

    for (const [name, reduce, setup, cond, more] of CELLS) {
      test(`trong ván: ${name}`, async ({ page }) => {
        await enter(page);
        if (reduce) await run(page, 'window.__mca.app.store.set((s) => ({ settings: { ...s.settings, reduceMotion: true } })); window.__step(10);');
        const got = await run<number>(page, `${setup} return window.__until(() => ${cond});`);
        await run(page, `window.__key('j', false); for (let i = 0; i < ${more}; i++) window.__step(); window.__step();`);
        const p = await run<{ x: number; y: number }>(page, 'const c = m.cameras.main; const s = m.game.canvas.getBoundingClientRect(); const k = s.width / m.game.canvas.width; return { x: s.x + (h.pos.x - c.worldView.x) * c.zoom * k, y: s.y + (h.pos.y - c.worldView.y) * c.zoom * k };');
        await page.screenshot({ path: `${SHOTS}/${vp.name}-${name}.png`, clip: { x: Math.max(0, Math.min(vp.width - 240, p.x - 70)), y: Math.max(0, Math.min(vp.height - 160, p.y - 90)), width: 240, height: 160 } });
        expect.soft(got, name).toBeGreaterThan(0);
      });
    }

    test('Đường đua: dấu nghề của đối thủ', async ({ page }) => {
      await skipTutorials(page);
      await register(page);
      const app = <T,>(body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
      const finish = async () => {
        await page.evaluate(() => { window.__mca!.god(true); window.__mca!.autoplay(true); window.__mca!.speed(4); });
        await expect(page.getByTestId('race-result')).toBeVisible({ timeout: 600_000 });
        await page.evaluate(() => { window.__mca!.autoplay(false); window.__mca!.speed(1); });
      };
      const a = await app<string>('return app.store.get().charId;');
      await app(`await app.enterVillage('${a}');`);
      await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true, null, { timeout: 90_000 });
      await app(`await app.play('${a}', 'race:forest:2');`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'race:forest:2', null, { timeout: 90_000 });
      await finish();
      const b = await app<string>("const c = await app.createCharacter({ name: 'Sua', classId: 'ranger', gender: 'female' }); return c.id;");
      await app(`await app.enterVillage('${b}');`);
      await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true, null, { timeout: 90_000 });
      await app("app.openJourneys('forest');");
      await page.getByTestId('journey-race').tap();
      await expect(page.getByTestId('race-track-2').locator('.race-rivals')).toBeVisible();
      await page.waitForTimeout(1500);
      await page.getByTestId('race-track-2').screenshot({ path: `${SHOTS}/${vp.name}-dua_o_duong.png` });
      await page.getByTestId('race-track-2').tap();
      await page.waitForFunction(() => (window.__mca?.maze() as unknown as { race?: { ghosts: unknown[] } })?.race?.ghosts.length === 1, null, { timeout: 90_000 });
      await page.waitForTimeout(1500);
      // Bóng ma của đối thủ đứng ở vạch xuất phát: cắt quanh nó.
      const g = await page.evaluate(() => { const m = window.__mca!.maze() as any; const t = m.race.ghosts[0].tag; const c = m.cameras.main; const s = m.game.canvas.getBoundingClientRect(); const k = s.width / m.game.canvas.width; return { x: s.x + (t.x - c.worldView.x) * c.zoom * k, y: s.y + (t.y - c.worldView.y) * c.zoom * k }; });
      await page.screenshot({ path: `${SHOTS}/${vp.name}-dua_bong_ma.png`, clip: { x: Math.max(0, Math.min(vp.width - 160, g.x - 80)), y: Math.max(0, Math.min(vp.height - 110, g.y - 30)), width: 160, height: 110 } });
      await finish();
      await expect(page.getByTestId('race-rivals')).toBeVisible();
      await page.getByTestId('race-rivals').screenshot({ path: `${SHOTS}/${vp.name}-dua_ket_qua.png` });
    });
  });
}
