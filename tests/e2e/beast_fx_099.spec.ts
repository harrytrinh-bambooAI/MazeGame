import { mkdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// K-251231-987: chụp hiệu ứng Người Gọi Thú ĐÚNG KHUNG. Vòng lặp game ngủ, bài tự bước từng khung 1/60 s tới khi hình của chiêu
// hiện ra rồi mới chụp (không chờ giờ cố định, không phụ thuộc máy tải). Kèm giảm chuyển động và số đo khung hình.
// Chạy: PW_PORT=5376 SHOTS=<thư mục> npx playwright test --project=chromium --workers=1 tests/e2e/beast_fx_099.spec.ts
const SHOTS = process.env['SHOTS'] ?? 'test-results/beastfx099';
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

async function enter(page: Page) {
  await skipTutorials(page);
  await page.goto('/?res=1&cls4');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 90_000 });
  await page.locator('.class-card', { has: page.getByTestId('head-beastmaster') }).click();
  await page.getByTestId('register-name').fill('Bo');
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate("window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:ch970-1')");
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:ch970-1' && !!window.__mca?.hud(), null, { timeout: 90_000 });
  await page.waitForFunction("['beasts.wolf_run.side','fx_beastmaster.beaststaff_bolt.side','fx_beastmaster.vinewhip_bloom.side'].every((k) => window.__mca.maze().anims.exists(k))", null, { timeout: 120_000 });
  await run(page, SETUP);
  console.log('bãi trống', await run<string>(page, 'window.__step(240); return JSON.stringify(window.__open);'));
}

const KIT = (id: string) => `window.__cast(window.__kit('${id}'))`;
const AUX = (id: string) => `window.__cast(${JSON.stringify(aux[id])})`;
/** [tên ô, dựng cảnh, điều kiện "đã thấy hiệu ứng", số khung thêm để clip bung]. */
const CELLS: [string, string, string, number][] = [
  ['sinhvat_10', `window.__foes(260); ${KIT('sinhvat_10')};`, "window.__far(/wolf_run/, 45).length && window.__on(/kit_beastmaster_sinhvat_10\\.side/).length", 0],
  ['sinhvat_40', `window.__foes(260); ${KIT('sinhvat_40')};`, "window.__far(/wolf_run/, 45).length >= 3", 0],
  ['sinhvat_20', `window.__foes(); ${KIT('sinhvat_20')};`, "window.__on(/beasts\\.bird/).length && window.__on(/kit_beastmaster_sinhvat_20/).length", 40],
  ['thucvat_20', `window.__foes(260); ${KIT('thucvat_20')};`, "window.__far(/kit_beastmaster_thucvat_20\\.side/, 70).length", 2],
  ['thucvat_30', `window.__foes(); ${KIT('thucvat_30')};`, "window.__on(/kit_beastmaster_thucvat_30/).length && window.__on(/beasts\\.treant/).length", 70],
  ['thucvat_50', `window.__foes(); ${KIT('thucvat_50')};`, "window.__on(/kit_beastmaster_thucvat_50/).length && window.__on(/beasts\\.lifetree/).length", 70],
  // Quái gần nhất còn 1 máu: sói cắn chết, sói con đẻ ra phải chạy sang con ở xa → thấy được nó giữa đường.
  ['soi-con', `window.__foes(250); window.__reset(); const a = w.enemies.find((e) => e.alive); a.hp = a.maxHp = 1; a.pos.x = a.prev.x = h.pos.x + 120; a.pos.y = a.prev.y = h.pos.y; ${KIT('sinhvat_40')};`, "window.__far(/cub_run/, 125).length", 0],
  ['soc', "window.__foes(230); window.__reset(); h.weapon = 'whistle'; h.whistleHits = 99; window.__key('j', true);", "window.__far(/squirrel_run/, 60).length", 0],
  ['ba-soi-gan', `window.__foes(320); ${KIT('sinhvat_40')};`, "window.__far(/wolf_run/, 20).length >= 3", 12],
  ['beaststaff_bolt', "window.__foes(230); window.__reset(); h.weapon = 'beaststaff'; window.__key('j', true);", "window.__far(/beaststaff_bolt/, 70).length", 2],
  ['gau_chan', `window.__foes(); ${AUX('tal_beastmaster_he1_f0')};`, "window.__on(/tal_beastmaster_he1_f0/).length && window.__on(/beasts\\.bear/).length", 40],
  ['day_siet', `window.__foes(); ${AUX('tal_beastmaster_he1_f1')};`, "window.__on(/tal_beastmaster_he1_f1/).length", 24],
  ['roi_hoa', "window.__foes(60); window.__reset(); m.god = false; h.weapon = 'vinewhip'; h.bloomPct = 0.02; h.bloomReadyAt = 0; h.hp = Math.round(h.maxHp / 2); window.__key('j', true);", "window.__on(/vinewhip_bloom/).length", 0],
];

for (const vp of [{ name: '667x375', width: 667, height: 375 }, { name: '932x430', width: 932, height: 430 }]) {
  test.describe(`K-987 hiệu ứng Gọi Thú · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });

    const shot = async (page: Page, n: string) => {
      const p = await run<{ x: number; y: number }>(page, "const c = m.cameras.main.worldView; return { x: (h.pos.x - c.x) / c.width, y: (h.pos.y - c.y) / c.height };");
      const W = 400;
      const H = 250;
      const x = Math.max(0, Math.min(vp.width - W, p.x * vp.width - 150));
      const y = Math.max(0, Math.min(vp.height - H, p.y * vp.height - H / 2));
      await page.screenshot({ path: `${SHOTS}/${vp.name}-${n}.png`, clip: { x, y, width: W, height: H } });
    };

    test('mỗi chiêu chụp đúng lúc hình hiện', async ({ page }) => {
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(e.message));
      await enter(page);
      const missing: string[] = [];
      for (const [name, set, cond, extra] of CELLS.filter((c) => !process.env['ONLY'] || process.env['ONLY'].split(',').includes(c[0]))) {
        const at = await run<number>(page, `${set} const n = window.__until(() => ${cond}, 400); if (n) window.__step(${extra}); return n && (${cond} ? n : -n);`);
        // Roi Hoa nở đúng lúc khựng đòn (nhịp anim trả lại theo giờ thật) → cho trôi giờ thật rồi mới chụp.
        if (name === 'roi_hoa') await run(page, 'for (let i = 0; i < 30 && (window.__on(/vinewhip_bloom/)[0]?.anims.currentFrame?.index ?? 9) < 4; i++) await window.__settle(1);');
        await shot(page, name);
        const seen = await run<string>(page, "return JSON.stringify([...new Set(window.__on(/fx_beastmaster|beasts\\./).map((o) => window.__keyOf(o).split('.').slice(0, 2).join('.')))]);");
        console.log(vp.name, name, at, seen);
        if (!at) missing.push(name);
        await run(page, "window.__key('j', false); m.god = true; await window.__settle();");
      }
      await run(page, 'w.beasts.length = 0; w.heroShots.length = 0; window.__step(120);');
      expect(await run(page, 'return m.beasts.count();')).toBe(0);
      expect(missing).toEqual([]);
      expect(errs).toEqual([]);
    });

    test('giảm chuyển động: hình đứng một khung, thú chớp không chạy', async ({ page }) => {
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(e.message));
      await enter(page);
      await run(page, 'window.__mca.app.store.set((s) => ({ settings: { ...s.settings, reduceMotion: true } })); window.__step(10);');
      const pick = ['beaststaff_bolt', 'gau_chan', 'day_siet', 'roi_hoa', 'sinhvat_20', 'thucvat_30'];
      for (const [name, set, cond] of CELLS.filter((c) => pick.includes(c[0]))) {
        const re = name === 'beaststaff_bolt' ? '/beaststaff_bolt/' : name === 'roi_hoa' ? '/vinewhip_bloom/' : '/fx_beastmaster|beasts\\./';
        // Đạn đổi chỗ nên chỉ xét khung hình; hoa và đạn sống ngắn nên lấy 4 bước.
        const r = await run<{ at: number; frames: string[][] }>(page, `${set} const at = window.__until(() => ${cond}, 400); const frames = []; for (let i = 0; i < 4; i++) { frames.push(window.__on(${re}).filter((o) => !/vanish/.test(window.__keyOf(o))).map((o) => window.__keyOf(o) + '#' + o.frame.name).sort()); window.__step(2); } return { at, frames };`);
        await shot(page, `gcd-${name}`);
        console.log(vp.name, 'giảm', name, r.at, JSON.stringify(r.frames[0]));
        expect(r.at, name).toBeGreaterThan(0);
        expect(r.frames[0]!.length, name).toBeGreaterThan(0);
        for (const f of r.frames) expect(f, name).toEqual(r.frames[0]);
        await run(page, "window.__key('j', false); m.god = true; window.__step(30);");
      }
      const wolf = await run<number>(page, `window.__foes(260); ${KIT('sinhvat_10')}; let max = 0; for (let i = 0; i < 60; i++) { window.__step(); max = Math.max(max, window.__on(/wolf_run/).length); } return max;`);
      expect(wolf).toBe(0);
      expect(errs).toEqual([]);
    });

    test('số khung hình: cảnh đông thú so với cảnh không thú', async ({ page }) => {
      await enter(page);
      // Đo cả hai: thời gian CPU một bước (bước tay) và fps thật của vòng lặp trong 8 giây.
      const measure = async (label: string) => {
        const cpu = await run<number>(page, 'const a = performance.now(); window.__step(300); return (performance.now() - a) / 300;');
        const fps = await run<number>(page, "m.game.loop.wake(); let n = 0; const c = () => n++; m.game.events.on('postrender', c); const a = performance.now(); await new Promise((r) => setTimeout(r, 8000)); m.game.events.off('postrender', c); const f = n / ((performance.now() - a) / 1000); m.game.loop.sleep(); return f;");
        const beasts = await run<number>(page, 'return m.beasts.count();');
        console.log(vp.name, 'ĐO', label, JSON.stringify({ msMoiBuoc: +cpu.toFixed(2), fps: +fps.toFixed(1), hinhThu: beasts }));
      };
      await run(page, 'window.__foes();');
      await measure('không thú');
      // Đông nhất đúng luật: 4 thú cả ván (BEAST_CAPS.perGame) + Rừng Thú (không tính trần, 4 thú cây). Một bé chỉ giữ 2 nên gom từng con rồi trả lại.
      await run(page, `const all = []; for (const id of ['thucvat_40', 'sinhvat_20', 'sinhvat_30', 'sinhvat_50', 'thucvat_30']) { window.__cast(window.__kit(id)); window.__until(() => w.beasts.length > 0, 200); all.push(...w.beasts); }
        w.beasts.length = 0; w.beasts.push(...all); for (const b of all) b.until = w.time + 600000; window.__step(90);`);
      console.log(vp.name, 'thú', await run<string>(page, 'return JSON.stringify(w.beasts.map((b) => b.kind));'));
      await measure('đông thú');
    });
  });
}
