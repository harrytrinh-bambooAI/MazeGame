import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// GT-9 (K-251231-970): hình thú, đạn ba vũ khí và hiệu ứng chiêu Người Gọi Thú (?cls4) trên bản đồ.
// Chạy: PW_PORT=5376 npx playwright test --project=chromium --workers=1 tests/e2e/beast_view_099.spec.ts
const SHOTS = process.env['SHOTS'] ?? 'test-results/beast099';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(900_000);
const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const m = window.__mca.maze(); const w = m.world; const h = w.hero; ${body} })()`) as Promise<T>;

for (const vp of [{ name: '667x375', width: 667, height: 375 }, { name: '932x430', width: 932, height: 430 }]) {
  test.describe(`GT-9 Gọi Thú · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });

    test('ba vũ khí, vật thú và chiêu; thú rời danh sách thì hết hình', async ({ page }) => {
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(e.message));
      const shot = async (n: string) => {
        await run(page, 'm.game.loop.sleep();');
        await page.screenshot({ path: `${SHOTS}/${vp.name}-${n}.png` });
        await run(page, 'm.game.loop.wake();');
      };
      await skipTutorials(page);
      await page.goto('/?res=1&cls4');
      await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 90_000 });
      await page.locator('.class-card', { has: page.getByTestId('head-beastmaster') }).click();
      await page.getByTestId('register-name').fill('Bo');
      await page.keyboard.press('Enter');
      await waitForMaze(page);
      await page.evaluate("window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:ch970-1')");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:ch970-1' && !!window.__mca?.hud(), null, { timeout: 90_000 });
      await run(page, `m.god = true; h.setFacing(1, 0);
        window.__clips = new Set(); const fx = m.fx; const sc = fx.skillClip.bind(fx); fx.skillClip = (c, ...a) => { window.__clips.add(c); return sc(c, ...a); };
        window.__iv = setInterval(() => { for (const s of fx.shots.values()) window.__clips.add(s.anims.currentAnim?.key); }, 16);
        window.__foes = () => { const list = w.enemies.filter((x) => x.alive).slice(0, 4); list.forEach((e, i) => { e.hp = e.maxHp = 1e9; e.pos.x = e.prev.x = h.pos.x + 130 + (i % 2) * 60; e.pos.y = e.prev.y = h.pos.y + (i - 1.5) * 34; e.stunUntil = w.time + 600000; }); };`);
      await page.waitForFunction("window.__mca.maze().anims.exists('beasts.wolf_run.side') && window.__mca.maze().anims.exists('fx_beastmaster.whistle_wave.side')", null, { timeout: 120_000 });

      for (const weapon of ['whistle', 'beaststaff', 'vinewhip']) {
        await run(page, `h.weapon = '${weapon}'; h.setFacing(1, 0); window.__foes(); ${weapon === 'vinewhip' ? "w.enemies.filter((x) => x.alive).slice(0, 4).forEach((e, i) => { e.pos.x = e.prev.x = h.pos.x + 90 + (i % 2) * 40; });" : ''}`);
        await page.keyboard.down('j');
        await page.waitForTimeout(weapon === 'vinewhip' ? 520 : 480);
        await shot(`1-vu-khi-${weapon}`);
        await page.waitForTimeout(1500);
        await page.keyboard.up('j');
        await page.waitForTimeout(600);
      }
      const clips = (await page.evaluate('[...window.__clips]')) as string[];
      console.log(vp.name, 'vũ khí', JSON.stringify(clips));
      for (const c of ['fx_beastmaster.whistle_wave.side', 'vinewhip_lash']) expect(clips).toContain(c);

      await run(page, "h.weapon = 'whistle';");
      for (const id of ['sinhvat_10', 'sinhvat_40', 'sinhvat_20', 'sinhvat_30', 'sinhvat_50', 'thucvat_10', 'thucvat_20', 'thucvat_30', 'thucvat_40', 'thucvat_50']) {
        const full = `kit_beastmaster_${id}`;
        await run(page, `w.beasts.length = 0; window.__foes(); h.setFacing(1, 0); const k = window.__mca.app.content.classKit; h.skills = { ...h.skills, K: [...k.skills, ...k.weaponSkills].find((s) => s.id === '${full}') }; h.mana = h.maxMana = 999; h.cooldownUntil = {}; window.__clips.clear();`);
        // Máy tải cao: giữ phím tới khi chiêu vào hồi; đạn thì chờ thấy đạn, vật thú thì chờ diễn một nhịp.
        await expect(async () => {
          await page.keyboard.up('k');
          await page.keyboard.down('k');
          await page.waitForFunction('(window.__mca.maze().world.hero.cooldownUntil.K ?? 0) > 0', null, { timeout: 10_000 });
        }).toPass({ timeout: 90_000 });
        await page.keyboard.up('k');
        if (/sinhvat_[14]0|thucvat_20/.test(id)) await run(page, `for (let i = 0; i < 600 && !w.heroShots.length; i++) await new Promise((r) => setTimeout(r, 16)); await new Promise((r) => setTimeout(r, 90));`);
        else await page.waitForTimeout(/thucvat_10/.test(id) ? 500 : 900);
        await shot(`2-${id}`);
        console.log(vp.name, id, await run<string>(page, 'return JSON.stringify({ thu: w.beasts.map((b) => b.kind), hinh: m.beasts.count(), clip: [...window.__clips] });'));
        await page.waitForTimeout(700);
      }
      // Rời danh sách thì hết hình (AC-099-2-4).
      await run(page, 'w.beasts.length = 0; w.heroShots.length = 0;');
      await page.waitForFunction('window.__mca.maze().beasts.count() === 0', null, { timeout: 30_000 });
      expect(errs).toEqual([]);
    });
    test('thú chạy và chim nhìn rõ, không có quái che', async ({ page }) => {
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(e.message));
      const shot = async (n: string) => {
        await run(page, 'm.game.loop.sleep();');
        await page.screenshot({ path: `${SHOTS}/${vp.name}-${n}.png` });
        await run(page, 'm.game.loop.wake();');
      };
      await skipTutorials(page);
      await page.goto('/?res=1&cls4');
      await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 90_000 });
      await page.locator('.class-card', { has: page.getByTestId('head-beastmaster') }).click();
      await page.getByTestId('register-name').fill('Bo');
      await page.keyboard.press('Enter');
      await waitForMaze(page);
      await page.evaluate("window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:ch970-1')");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:ch970-1' && !!window.__mca?.hud(), null, { timeout: 90_000 });
      await run(page, `m.god = true; h.setFacing(1, 0);
        window.__clips = new Set(); const fx = m.fx; const sc = fx.skillClip.bind(fx); fx.skillClip = (c, ...a) => { window.__clips.add(c); return sc(c, ...a); };
        window.__iv = setInterval(() => { for (const s of fx.shots.values()) window.__clips.add(s.anims.currentAnim?.key); }, 16);
        window.__foes = () => { const list = w.enemies.filter((x) => x.alive).slice(0, 4); list.forEach((e, i) => { e.hp = e.maxHp = 1e9; e.pos.x = e.prev.x = h.pos.x + 130 + (i % 2) * 60; e.pos.y = e.prev.y = h.pos.y + (i - 1.5) * 34; e.stunUntil = w.time + 600000; }); };`);
      await page.waitForFunction("window.__mca.maze().anims.exists('beasts.wolf_run.side') && window.__mca.maze().anims.exists('fx_beastmaster.whistle_wave.side')", null, { timeout: 120_000 });

      await run(page, "w.enemies.forEach((e) => { e.pos.x = e.prev.x = -4000; e.stunUntil = w.time + 600000; });");
      for (const [name, id] of [['soi', 'sinhvat_10'], ['ba-soi', 'sinhvat_40'], ['chim', 'sinhvat_20']]) {
        await run(page, `w.beasts.length = 0; h.setFacing(1, 0); const k = window.__mca.app.content.classKit; h.skills = { ...h.skills, K: k.skills.find((s) => s.id === 'kit_beastmaster_${id}') }; h.mana = h.maxMana = 999; h.cooldownUntil = {};`);
        // Dừng vòng lặp ngay trong trang khi thú vừa hiện, rồi mới chụp.
        const seen = page.waitForFunction("(() => { const m = window.__mca.maze(); const w = m.world; const on = w.beasts.length ? m.beasts.count() > 0 : w.heroShots.some((p) => Math.hypot(p.pos.x - w.hero.pos.x, p.pos.y - w.hero.pos.y) > 60); if (on) m.game.loop.sleep(); return on; })()", null, { timeout: 90_000, polling: 'raf' });
        await expect(async () => {
          await page.keyboard.up('k');
          await page.keyboard.down('k');
          await page.waitForFunction('(window.__mca.maze().world.hero.cooldownUntil.K ?? 0) > 0', null, { timeout: 10_000 });
        }).toPass({ timeout: 60_000 });
        await seen;
        await page.keyboard.up('k');
        await shot(`3-${name}`);
        await page.waitForTimeout(1500);
      }
      expect(errs).toEqual([]);
    });
  });
}
