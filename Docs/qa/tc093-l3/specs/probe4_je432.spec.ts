// PROBE 4 Jennie K-251230-432 (KHÔNG commit): bổ khổ B/C cho 3-3..3-6, Làng không chip (3-12), X-6 có C, R-8 chữ tắt @1920.
import { mkdirSync, appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, skipTutorials, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/je432out/shots';
const LOG = SHOTS + '/probe4.log';
mkdirSync(SHOTS, { recursive: true });
const say = (s: string) => { console.log('P4| ' + s); appendFileSync(LOG, s + '\n'); };
type R = { x: number; y: number; w: number; h: number };
const hud = <T,>(page: Page, f: (h: any) => T) => page.evaluate(`(${f.toString()})(window.__mca.hud())`) as Promise<T>; // eslint-disable-line
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const sim = <T = unknown>(page: Page, code: string) => page.evaluate(`(() => { const w = window.__mca.maze().world; ${code} })()`) as Promise<T>;
const SIZES = [
  { n: 'B932', w: 932, h: 430, q: '' },
  { n: 'C812sa21', w: 812, h: 375, q: '&sa=0,47,21,47' },
] as const;

async function annotate(page: Page, file: string, items: { r: R; note: string }[]) {
  await page.evaluate((its) => {
    const root = document.createElement('div'); root.id = '__ann';
    root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999;font:bold 10px sans-serif';
    for (const it of its) {
      const b = document.createElement('div'); b.style.cssText = `position:absolute;left:${it.r.x}px;top:${it.r.y}px;width:${it.r.w}px;height:${it.r.h}px;border:2px solid #f00;box-sizing:border-box`;
      const t = document.createElement('div'); t.textContent = '↘ ' + it.note; t.style.cssText = `position:absolute;left:${Math.max(0, it.r.x - 2)}px;top:${Math.max(0, it.r.y - 12)}px;color:#f00;background:#fffa;white-space:nowrap`;
      root.append(b, t);
    }
    document.body.append(root);
  }, items);
  await page.screenshot({ path: `${SHOTS}/${file}.png` });
  await page.evaluate(() => document.getElementById('__ann')?.remove());
}

for (const sz of SIZES) {
  test.describe(`probe4 ${sz.n}`, () => {
    test.use({ viewport: { width: sz.w, height: sz.h }, hasTouch: true, isMobile: true });

    test(`${sz.n} · 3-3/3-4/3-5/3-6 đồng hồ cỗ máy`, async ({ page }) => {
      test.setTimeout(200_000);
      await page.setViewportSize({ width: sz.w, height: sz.h });
      await newGameByKeyboard(page, 'Bo', { query: sz.q });
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); app.content.talents.live = true; return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 12'); await app.runCheat('flag mastery:mage:set_nhay:3');`);
      await app(page, `await app.play('${id}', 'gen:forest:p4${sz.n}');`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
      await sim(page, `window.__mca.god(true); window.__mca.stress(5);`);
      await page.waitForTimeout(300);
      await sim(page, `const l = w.enemies.filter((x) => x.alive); const e = l[0]; const n = l[1]; n.pos = { x: e.pos.x + 48, y: e.pos.y }; n.prev = { ...n.pos }; w.hitEnemy(e, 5, { x: e.pos.x - 30, y: e.pos.y }, 0, 0, { seat: 0 });`);
      await expect.poll(async () => (await hud(page, (h) => h.gaugeInfo()))?.label ?? '', { timeout: 30_000 }).toMatch(/Cỗ máy Sét Nhảy: nhảy \d+ lần, 3 sao/);
      const texts = await hud(page, (h) => (h.children.list as { text?: string }[]).map((o) => o.text ?? '').filter(Boolean));
      const stars = texts.filter((t) => /[★☆]/.test(t)).length;
      const btn = page.getByTestId('machine-gauge');
      const aria = await btn.getAttribute('aria-label');
      const bb = (await btn.boundingBox())!;
      const rs = await hud(page, (h) => h.panelRects() as { id: string; r: R }[]);
      const st = rs.find((r) => r.id === 'status')!.r;
      const g = (await hud(page, (h) => h.gaugeInfo()))!;
      const stripBottom = g.rect.y + g.rect.h - st.y;
      const lim = (147 * st.h) / 128;
      const scroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      say(`GAUGE ${sz.n}: ★/☆=${stars} · aria="${aria}" · hotspot ${bb.width.toFixed(0)}×${bb.height.toFixed(0)} · đáy dải ${stripBottom.toFixed(1)} ≤ ${lim.toFixed(1)} (0.9.2) · cuộn ${scroll}`);
      await btn.tap();
      const tip = page.getByTestId('machine-gauge-tip');
      await expect(tip).toBeVisible();
      const line = (await tip.textContent())!;
      await annotate(page, `gauge-${sz.n}`, [{ r: { x: bb.x, y: bb.y, w: bb.width, h: bb.height }, note: 'machine-gauge ≥44' }, { r: g.rect, note: 'dải' }]);
      await page.mouse.click(sz.w / 2 - 30, sz.h - 40);
      const closed = await tip.isHidden();
      say(`GAUGE ${sz.n}: hộp="${line}" (${line.length} ký tự) · chạm ngoài đóng=${closed}`);
      expect(stars).toBe(0); expect(bb.width).toBeGreaterThanOrEqual(43.5); expect(bb.height).toBeGreaterThanOrEqual(43.5);
      expect(stripBottom).toBeLessThanOrEqual(lim + 1); expect(line.length).toBeLessThanOrEqual(60); expect(scroll).toBeLessThanOrEqual(1); expect(closed).toBe(true);
    });
  });
}

test.describe('probe4 A667', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });
  test('3-12 · Làng không chip 👾; rừng có chip; không "Quái Lv"', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 667, height: 375 });
    await newGameByKeyboard(page, 'Kem');
    await page.waitForFunction(() => !!window.__mca?.hud());
    await page.waitForTimeout(800);
    const forest = await hud(page, (h) => ({ chip: (h.children.list as { text?: string }[]).filter((o) => /^👾\d+$/.test(o.text ?? '')).length, old: (h.children.list as { text?: string }[]).filter((o) => /Quái Lv/.test(o.text ?? '')).length }));
    const mob = await page.evaluate(() => { const e = document.querySelector('[data-testid="mob-level"]') as HTMLElement | null; return !!e && !e.hidden && e.getBoundingClientRect().width > 0; });
    await page.evaluate(async () => window.__mca!.load('village', 'guardian', 'p4v'));
    await page.waitForTimeout(1200);
    const village = await hud(page, (h) => ({ chip: (h.children.list as { text?: string }[]).filter((o) => /👾/.test(o.text ?? '') && !(o as { visible?: boolean }).visible === false).length, old: (h.children.list as { text?: string }[]).filter((o) => /Quái Lv/.test(o.text ?? '')).length }));
    const mobV = await page.evaluate(() => { const e = document.querySelector('[data-testid="mob-level"]') as HTMLElement | null; return !!e && !e.hidden && e.getBoundingClientRect().width > 0; });
    const mobT = await hud(page, (h) => (h.mobLv ? { text: h.mobLv.text as string, vis: h.mobLv.visible as boolean } : null));
    say(`CHIP: mê cung chip=${forest.chip} hotspot=${mob} "Quái Lv"=${forest.old} · Làng chip(text 👾 đang hiện)=${village.chip} hotspot=${mobV} mobLv=${JSON.stringify(mobT)} "Quái Lv"=${village.old}`);
    await annotate(page, 'chip-lang', [{ r: { x: 0, y: 0, w: 667, h: 120 }, note: 'Làng: không chip 👾' }]);
    expect(forest.chip).toBeGreaterThan(0); expect(mobV).toBe(false); expect(village.old).toBe(0);
  });

  test('X-6 · đổi A → B → C giữa ván (C = 812 + vùng an toàn sa21): hotspot trùng hình vẽ', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 667, height: 375 });
    await newGameByKeyboard(page, 'Kem');
    await page.waitForFunction(() => !!window.__mca?.hud());
    await page.waitForTimeout(800);
    const bad: string[] = [];
    for (const [n, w, h, sa] of [['B932', 932, 430, [0, 0, 0, 0]], ['C812sa21', 812, 375, [0, 47, 21, 47]], ['A667', 667, 375, [0, 0, 0, 0]]] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate((s) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(...(s as unknown as number[])), sa);
      await page.waitForTimeout(1200);
      const rs = await hud(page, (hh) => hh.panelRects() as { id: string; r: R }[]);
      for (const [pid, tid] of [['objective', 'touch-objective'], ['clock', 'clock']] as const) {
        const pr = rs.find((r) => r.id === pid)?.r;
        const el = await page.getByTestId(tid).boundingBox();
        if (!pr || !el) { bad.push(`${n} ${pid}: thiếu`); continue; }
        const d = Math.hypot(pr.x + pr.w / 2 - (el.x + el.width / 2), pr.y + pr.h / 2 - (el.y + el.height / 2));
        say(`RESIZE2 ${n} ${pid}: panel(${pr.x.toFixed(0)},${pr.y.toFixed(0)},${pr.w.toFixed(0)}×${pr.h.toFixed(0)}) hotspot(${el.x.toFixed(0)},${el.y.toFixed(0)},${el.width.toFixed(0)}×${el.height.toFixed(0)}) lệch tâm ${d.toFixed(1)}px`);
        if (d > 12) bad.push(`${n} ${pid} lệch ${d.toFixed(1)}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

test.describe('probe4 PC', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  test('R-8b · 1920×1080: khung mục tiêu chữ bật ≈ 232, chữ tắt ≈ 132 (±10 %)', async ({ page }) => {
    test.setTimeout(150_000);
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.getByTestId('register-name').waitFor();
    await page.keyboard.type('Kem');
    await page.keyboard.press('Enter');
    await waitForMaze(page);
    const out: Record<string, number> = {};
    for (const full of [true, false]) {
      await app(page, `app.updateSettings({ touchControls: 'off', goalTextV2: true, fullGoalText: ${full} });`);
      await page.waitForTimeout(1500);
      const o = (await hud(page, (h) => h.panelRects() as { id: string; r: R }[])).find((r) => r.id === 'objective')!.r;
      out[full ? 'full' : 'icon'] = o.h;
      say(`PC1920 chữ ${full ? 'bật' : 'tắt'}: khung ${o.w.toFixed(0)}×${o.h.toFixed(0)}`);
      await annotate(page, `pc1920-${full ? 'bat' : 'tat'}`, [{ r: o, note: `khung mục tiêu cao ${o.h.toFixed(0)}` }]);
    }
    const f = out['full']!, i = out['icon']!;
    say(`PC1920: bật ${f.toFixed(0)} vs 232 (${((f / 232 - 1) * 100).toFixed(1)} %) · tắt ${i.toFixed(0)} vs 132 (${((i / 132 - 1) * 100).toFixed(1)} %)`);
    expect(Math.abs(f / 232 - 1)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(i / 132 - 1)).toBeLessThanOrEqual(0.1);
  });
});
