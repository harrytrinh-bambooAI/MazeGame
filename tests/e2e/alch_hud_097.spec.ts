import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// S97-16 (K-251231-706): Dược Sĩ (?cls3) hình thật trên thẻ nghề / HUD / đòn thường 3 vũ khí / Vạc bám bé / buff trên bé / dấu độc + 💤.
// Chạy: PW_PORT=5376 npx playwright test --project=chromium --workers=1 tests/e2e/alch_hud_097.spec.ts
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/ch706shots';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(240_000);
const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const m = window.__mca.maze(); const w = m.world; const h = w.hero; const wait = (ms) => new Promise((r) => setTimeout(r, ms)); ${body} })()`) as Promise<T>;
const noScroll = (page: Page) => page.evaluate(() => ({ dy: document.documentElement.scrollHeight - document.documentElement.clientHeight, dx: document.documentElement.scrollWidth - document.documentElement.clientWidth }));

for (const vp of [{ name: '667x375', width: 667, height: 375 }, { name: '932x430', width: 932, height: 430 }]) {
  test.describe(`S97-16 Dược Sĩ · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });

    test('thẻ nghề, HUD, 3 vũ khí, Vạc, buff, dấu trên quái', async ({ page }) => {
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(e.message));
      const shot = (n: string) => page.screenshot({ path: `${SHOTS}/${vp.name}-${n}.png` });
      await skipTutorials(page);
      await page.goto('/?res=1&cls3');
      await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 60_000 });
      // US-100-1: bước 1 chọn bé (gõ tên), bước 2 chọn nghề.
      await page.getByTestId('register-name').fill('Bo');
      await page.getByTestId('next-step').click();
      await page.getByTestId('class-alchemist').click();
      await expect(page.getByTestId('lobby-hero')).toBeVisible();
      await expect(page.locator('[data-testid=class-alchemist][aria-checked=true] .ts-name .icon:not(.ph)')).toHaveCount(1);
      await page.waitForTimeout(1500);
      expect(await noScroll(page)).toEqual({ dy: 0, dx: 0 });
      await shot('1-the-nghe');
      await page.getByTestId('start').press('Enter');
      await waitForMaze(page);
      await page.evaluate("window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:ch706-1')");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:ch706-1' && !!window.__mca?.hud(), null, { timeout: 60_000 });
      await run(page, 'm.god = true; h.setFacing(1, 0);');
      await page.waitForTimeout(1500);
      await shot('2-hud-chan-dung');

      const foe = `const e = w.enemies.find((x) => x.alive); e.hp = e.maxHp = 1e9; const put = (dx, dy = 0) => { e.pos.x = e.prev.x = h.pos.x + dx; e.pos.y = e.prev.y = h.pos.y + dy; e.stunUntil = w.time + 600000; };`;
      for (const weapon of ['flask', 'cauldron', 'bubbler']) {
        await run(page, `${foe} h.weapon = '${weapon}'; h.setFacing(1, 0); put(${weapon === 'cauldron' ? 70 : 170});
          window.__clips = new Set(); const fx = m.fx; window.__sc ??= fx.skillClip.bind(fx); fx.skillClip = (c, ...a) => { window.__clips.add(c); return window.__sc(c, ...a); };
          clearInterval(window.__iv); window.__iv = setInterval(() => { for (const s of fx.shots.values()) window.__clips.add(s.anims.currentAnim?.key); }, 16);`);
        await page.keyboard.down('j');
        await page.waitForTimeout(weapon === 'bubbler' ? 420 : 520);
        await shot(`3-don-thuong-${weapon}`);
        await page.keyboard.up('j');
        await page.waitForTimeout(900);
        const clips = (await page.evaluate('[...window.__clips]')) as string[];
        console.log(weapon, JSON.stringify(clips));
        expect(clips).toContain(weapon === 'cauldron' ? 'alc_bubble_pop' : `fx_weapons.${weapon === 'flask' ? 'flask_lob' : 'bubble_shot'}.side`);
      }

      // Buff 3 loại trên đầu bé.
      await run(page, `for (const k of ['damage', 'speed', 'def']) h.addAlchBuff('t:' + k, k, 0.2, w.time + 60000, w.time);`);
      await page.waitForTimeout(500);
      await shot('4-buff-tren-be');
      expect(await run<number>(page, 'const a = m.heroViews[w.mySeat ?? 0]?.alch ?? m.heroViews[0].alch; return a.icons.filter((i) => i?.visible).length * 10 + a.fx.filter((f) => f?.visible).length;')).toBe(33);
      await run(page, 'h.alchBuff = [];');

      // Dấu độc + 💤 trên quái. 💤 đến từ vùng THẬT của Bong Bóng Ngủ Gật dạng Vạc (U7), không gắn thẳng `slowUntil`.
      await run(page, `${foe} put(400); h.weapon = 'cauldron'; h.setFacing(1, 0); h.skills = { K: window.__mca.app.content.classKit.weaponSkills.find((x) => x.id === 'kit_alchemist_doc_10_cauldron') }; h.mana = h.maxMana = 999; h.cooldownUntil = {}; w.slowZones.length = 0;`);
      await page.keyboard.down('k'); // giữ phím: máy tải cao thì bấm-nhả có thể lọt giữa hai khung
      await page.waitForFunction('window.__mca.maze().world.slowZones.some((z) => z.drowsy)', null, { timeout: 60_000 });
      await page.keyboard.up('k');
      const mark = await run<{ marks: number; slow: boolean }>(page, `const z = w.slowZones.find((x) => x.drowsy); z.until = w.time + 60000;
        const e = w.enemies.find((x) => x.alive); e.pos.x = e.prev.x = z.x; e.pos.y = e.prev.y = z.y; e.stunUntil = w.time + 600000; e.slowUntil = 0;
        e.poisonStacks = 2; e.poisonUntil = w.time + 60000; e.poisonNextAt = w.time + 60000;
        await wait(500); return { marks: m.enemyViews.get(e.uid).marks.marks.filter((x) => x?.visible).length, slow: e.slowUntil > w.time };`);
      expect(mark).toEqual({ marks: 2, slow: false });
      await shot('5-doc-va-ngu');
      await run(page, 'w.slowZones.length = 0;');

      // Vùng Vạc Bong Bóng Lớn bám theo bé (REVIEW P10).
      await run(page, `h.weapon = 'cauldron'; const s = window.__mca.app.content.classKit.weaponSkills.find((x) => x.id === 'kit_alchemist_doc_40_cauldron'); h.skills = { K: s }; h.mana = h.maxMana = 999; h.cooldownUntil = {};
        window.__g = []; const ag = m.add.graphics.bind(m.add); m.add.graphics = (...a) => { const g = ag(...a); window.__g.push(g); return g; };`);
      await page.waitForTimeout(1500);
      await page.keyboard.down('k'); // giữ phím: máy tải cao thì bấm-nhả có thể lọt giữa hai khung
      // Máy tải cao: chụp ảnh lâu hơn thời gian vùng → dừng tween khi chụp.
      await page.waitForFunction('window.__g.some((g) => g.active && g.visible && window.__mca.maze().world.slowZones.some((z) => z.follow !== undefined))', null, { timeout: 60_000 });
      await page.keyboard.up('k');
      await run(page, 'await wait(300); m.tweens.pauseAll();');
      await shot('6-vung-vac');
      // Dời bé 3 ô rồi xem vòng có nằm quanh bé không.
      const off = await run<number>(page, `h.pos.x -= 190; h.prev.x = h.pos.x; m.tweens.resumeAll(); await wait(250); m.tweens.pauseAll();
        return Math.min(...window.__g.filter((g) => g.active).map((g) => Math.hypot(g.x - h.pos.x, g.y - h.pos.y)));`);
      await shot('7-vung-vac-di-theo');
      expect(off).toBeLessThan(24);
      await run(page, 'm.tweens.resumeAll();');
      // Hai vùng chiêu phụ Trấn Phái (T4, AC-097-5-8): Vạc Độc lime, Phước Hồng hồng.
      for (const [id, name, col] of [['tal_alchemist_loi1_f0', '8-vung-vac-doc', 0xb6f03c], ['tal_alchemist_loi1_f1', '9-vung-phuoc-hong', 0xff4f9a]] as const) {
        await run(page, `window.__g = []; const find = (x) => x && typeof x === 'object' ? (x.id === '${id}' && x.behavior ? x : Object.values(x instanceof Map ? Object.fromEntries(x) : x).map(find).find(Boolean)) : null;
          h.skills = { L: find(window.__mca.app.content.talents) }; h.mana = 999; h.cooldownUntil = {};
          window.__col = []; const g0 = m.add.graphics.bind(m.add); window.__g0 ??= g0; m.add.graphics = (...a) => { const g = window.__g0(...a); const f = g.fillStyle.bind(g); g.fillStyle = (c, al) => { window.__col.push(c); return f(c, al); }; window.__g.push(g); return g; };`);
        await page.keyboard.down('l');
        await page.waitForFunction(`window.__col.includes(${col})`, null, { timeout: 60_000 });
        await page.keyboard.up('l');
        await run(page, 'await wait(200); m.tweens.pauseAll();');
        await shot(name);
        await run(page, 'for (const g of window.__g) if (g.active) g.destroy(); m.tweens.resumeAll(); w.slowZones.length = 0; await wait(600);');
      }
      expect(await noScroll(page)).toEqual({ dy: 0, dx: 0 });
      expect(errs).toEqual([]);
    });
  });
}
