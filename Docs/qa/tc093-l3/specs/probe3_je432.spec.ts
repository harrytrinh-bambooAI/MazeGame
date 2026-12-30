// PROBE 3 Jennie K-251230-432 (KHÔNG commit): R-5 nút phụ + nút chiêu vẫn bấm được sau DR-08/DR-20; X-7 cờ tắt Lối.
import { mkdirSync, appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/je432out/shots';
const LOG = SHOTS + '/probe3.log';
mkdirSync(SHOTS, { recursive: true });
const say = (s: string) => { console.log('P3| ' + s); appendFileSync(LOG, s + '\n'); };
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const SIZES = [
  { n: 'A667', w: 667, h: 375, q: '' },
  { n: 'B932', w: 932, h: 430, q: '' },
  { n: 'C812sa21', w: 812, h: 375, q: '&sa=0,47,21,47' },
] as const;
const IDS = ['touch-j', 'touch-k', 'touch-l', 'touch-space', 'touch-e', 'touch-potion', 'touch-lantern', 'touch-pause', 'touch-bag', 'touch-hint'];

async function annotate(page: Page, file: string, items: { r: { x: number; y: number; w: number; h: number }; note: string }[]) {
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
  test.describe(`probe3 ${sz.n}`, () => {
    test.use({ viewport: { width: sz.w, height: sz.h }, hasTouch: true, isMobile: true });
    test(`${sz.n} · R-5: 10 nút chạm: hit-test, không giao, tác dụng`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.setViewportSize({ width: sz.w, height: sz.h });
      await newGameByKeyboard(page, 'Kem', { query: sz.q });
      await page.waitForFunction(() => !!window.__mca?.hud());
      await app(page, `app.updateSettings({ cheats: true }); await app.runCheat('level 25'); const c = app.store.get().charId; await app.service.dispatch({ type: 'dev.grant', charId: c, requestId: crypto.randomUUID(), stacks: { 'use:lantern': 3, 'use:hp_potion': 5 } }); await app.play(c, 'gen:forest:je432r5');`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world);
      await page.waitForTimeout(1500);
      // hit-test + giao nhau
      const geo = await page.evaluate((ids) => ids.map((id) => {
        const el = document.querySelector(`[data-testid="${id}"]`) as HTMLElement | null;
        if (!el) return { id, missing: true } as never;
        const b = el.getBoundingClientRect();
        const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        const top = document.elementFromPoint(cx, cy);
        return { id, x: b.x, y: b.y, w: b.width, h: b.height, hit: !!top && (top === el || el.contains(top)), locked: el.classList.contains('locked'), aria: el.getAttribute('aria-label'), vis: b.width > 0 };
      }), IDS) as { id: string; x: number; y: number; w: number; h: number; hit: boolean; locked: boolean; aria: string; vis: boolean; missing?: boolean }[];
      const shown = geo.filter((g) => !g.missing && g.vis);
      const overlaps: string[] = [];
      for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
        const a = shown[i]!, b = shown[j]!;
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox > 1 && oy > 1) {
          // nút tròn: đo khoảng cách tâm (chỉ ghi, theo K418 góc khung chồng là hình học 0.9.2)
          const d = Math.hypot(a.x + a.w / 2 - (b.x + b.w / 2), a.y + a.h / 2 - (b.y + b.h / 2));
          overlaps.push(`${a.id}×${b.id}(khung chồng ${ox.toFixed(0)}×${oy.toFixed(0)}, tâm cách ${d.toFixed(0)} so bán kính tổng ${((a.w + b.w) / 2).toFixed(0)})`);
        }
      }
      say(`R5 ${sz.n}: nút hiện=${shown.map((g) => g.id).join(',')} · thiếu=${geo.filter((g) => g.missing).map((g) => g.id).join(',') || '-'} · cạnh<44=${shown.filter((g) => Math.min(g.w, g.h) < 43.5).map((g) => g.id).join(',') || '-'} · hit-test hỏng=${shown.filter((g) => !g.hit).map((g) => g.id).join(',') || '-'} · khung chồng=[${overlaps.join('; ')}]`);
      say(`R5 ${sz.n}: aria=${shown.map((g) => `${g.id}="${g.aria}"`).join(' | ')}`);
      await annotate(page, `r5-${sz.n}`, shown.map((g) => ({ r: g, note: g.id.replace('touch-', '') })));
      expect(shown.filter((g) => !g.hit).map((g) => g.id), 'nút bị chặn cú chạm').toEqual([]);
      // tác dụng
      const t0 = await page.evaluate(() => (window.__mca!.maze()!.world as unknown as { time: number }).time);
      await page.waitForTimeout(500);
      const t1 = await page.evaluate(() => (window.__mca!.maze()!.world as unknown as { time: number }).time);
      // Máu: hạ hp rồi chạm
      await page.evaluate(() => { const w = window.__mca!.maze()!.world as unknown as { hero: { hp: number; maxHp: number }; god?: boolean }; w.hero.hp = Math.max(1, Math.floor(w.hero.maxHp * 0.3)); });
      const hp0 = await page.evaluate(() => (window.__mca!.maze()!.world as unknown as { hero: { hp: number } }).hero.hp);
      await page.getByTestId('touch-potion').tap();
      await page.waitForTimeout(900);
      const hp1 = await page.evaluate(() => (window.__mca!.maze()!.world as unknown as { hero: { hp: number } }).hero.hp);
      say(`R5 ${sz.n}: Máu chạm → hp ${hp0} → ${hp1}`);
      // chiêu: J, K, L, ␣
      const skillRes: string[] = [];
      for (const id of ['touch-j', 'touch-k', 'touch-l', 'touch-space']) {
        const before = await page.evaluate((i) => { const e = document.querySelector(`[data-testid="${i}"]`)!; return { cls: e.className, aria: e.getAttribute('aria-label') }; }, id);
        const st: string[] = [];
        await page.getByTestId(id).tap();
        for (let k = 0; k < 6; k++) { st.push(await page.evaluate((i) => { const w = window.__mca!.maze()!.world as unknown as { hero: { state: string } }; const e = document.querySelector(`[data-testid="${i}"]`)!; return `${w.hero.state}${/cd|cool/.test(e.className) ? '+cd' : ''}`; }, id)); await page.waitForTimeout(120); }
        skillRes.push(`${id}[${before.aria}] → ${[...new Set(st)].join('>')}`);
      }
      say(`R5 ${sz.n}: chiêu ${skillRes.join(' | ')}`);
      // Dừng: thời gian sim đứng
      await page.getByTestId('touch-pause').tap();
      await page.waitForTimeout(500);
      const p0 = await page.evaluate(() => (window.__mca!.maze()!.world as unknown as { time: number }).time);
      await page.waitForTimeout(800);
      const p1 = await page.evaluate(() => (window.__mca!.maze()!.world as unknown as { time: number }).time);
      const scr = await app<string>(page, `return app.store.get().screen;`);
      say(`R5 ${sz.n}: chạy bình thường Δt=${(t1 - t0).toFixed(0)}ms · sau Dừng Δt=${(p1 - p0).toFixed(0)}ms · screen=${scr}`);
      await page.screenshot({ path: `${SHOTS}/r5-${sz.n}-dung.png` });
    });
  });
}

test('X-7 · ép cờ Lối tắt (talents.live=false): HUD không vẽ gauge / hotspot ma, console sạch', async ({ page }) => {
  test.setTimeout(150_000);
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.setViewportSize({ width: 667, height: 375 });
  await newGameByKeyboard(page, 'Kem');
  await page.waitForFunction(() => !!window.__mca?.hud());
  await app(page, `app.content.talents.live = false; await app.play(app.store.get().charId, 'gen:forest:je432x7');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world);
  await page.waitForTimeout(1800);
  const r = await page.evaluate(() => {
    const h = window.__mca!.hud() as any; // eslint-disable-line
    const g = document.querySelector('[data-testid="machine-gauge"]') as HTMLElement | null;
    const vis = !!g && !g.hidden && g.getBoundingClientRect().width > 0;
    return { gi: h.gaugeInfo(), vis, panels: (h.panelRects() as { id: string }[]).map((p) => p.id), ghost: [...document.querySelectorAll('[data-testid="hud-dom"] button')].filter((b) => !(b as HTMLElement).hidden && b.getBoundingClientRect().width > 0 && !(b.getAttribute('aria-label') || '').trim()).length };
  });
  say(`X7b (talents.live=false): gaugeInfo=${JSON.stringify(r.gi)} · hotspot gauge hiện=${r.vis} · panel=${r.panels.join(',')} · nút HUD hiện không tên=${r.ghost} · lỗi console=${errs.length} ${errs.slice(0, 2).join(' / ')}`);
  await page.screenshot({ path: `${SHOTS}/x7-golive-off.png` });
  expect(r.gi).toBeNull(); expect(r.vis).toBe(false); expect(errs).toEqual([]);
});
