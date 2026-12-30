// PROBE Jennie K-251230-432 (KHÔNG commit, không sửa tests/): đo bổ sung cho TC lô 3 (3-x, X-6, X-7, R-5/6/8/13/14/15/16).
import { mkdirSync, appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, skipTutorials, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/je432out/shots';
const LOG = SHOTS + '/probe.log';
mkdirSync(SHOTS, { recursive: true });
const say = (s: string) => { console.log('PROBE| ' + s); appendFileSync(LOG, s + '\n'); };
type R = { x: number; y: number; w: number; h: number };
const hud = <T,>(page: Page, f: (h: any) => T) => page.evaluate(`(${f.toString()})(window.__mca.hud())`) as Promise<T>; // eslint-disable-line
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const SIZES = [
  { n: 'A667', w: 667, h: 375, sa: '' , sal: 0, sar: 0, sab: 0 },
  { n: 'B932', w: 932, h: 430, sa: '', sal: 0, sar: 0, sab: 0 },
  { n: 'C812sa21', w: 812, h: 375, sa: '&sa=0,47,21,47', sal: 47, sar: 47, sab: 21 },
] as const;

/** Vẽ khung chữ nhật đỏ + mũi tên chú thích lên trang rồi chụp (evidence khung + mũi tên). */
async function annotate(page: Page, file: string, items: { r: R; note: string }[]) {
  await page.evaluate((its) => {
    const root = document.createElement('div');
    root.id = '__ann';
    root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999;font:bold 11px sans-serif';
    for (const it of its) {
      const b = document.createElement('div');
      b.style.cssText = `position:absolute;left:${it.r.x}px;top:${it.r.y}px;width:${it.r.w}px;height:${it.r.h}px;border:2px solid #f00;box-sizing:border-box`;
      const t = document.createElement('div');
      t.textContent = '↘ ' + it.note;
      t.style.cssText = `position:absolute;left:${Math.max(0, it.r.x - 4)}px;top:${Math.max(0, it.r.y - 14)}px;color:#f00;background:#fffa;white-space:nowrap`;
      root.append(b, t);
    }
    document.body.append(root);
  }, items);
  await page.screenshot({ path: `${SHOTS}/${file}.png` });
  await page.evaluate(() => document.getElementById('__ann')?.remove());
}

async function boot(page: Page, sz: (typeof SIZES)[number], cls = 'Kem') {
  await page.setViewportSize({ width: sz.w, height: sz.h });
  await newGameByKeyboard(page, cls, { query: sz.sa });
  await page.waitForFunction(() => !!window.__mca?.hud());
  await app(page, `app.updateSettings({ goalTextV2: true });`);
  await page.waitForTimeout(800);
}

/** Quét mọi phần tử tương tác đang hiện: tên truy cập, kích thước, vị trí so vùng an toàn. */
const SCAN = `(() => {
  const out = [];
  const q = 'button, [role=button], a[href], input, [data-testid^=touch-], [data-testid=clock], [data-testid=mob-level], [data-testid=machine-gauge], [data-testid=team-card], [data-testid=team6-]';
  for (const el of document.querySelectorAll(q)) {
    const cs = getComputedStyle(el); const b = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || b.width === 0 || b.height === 0 || el.hidden) continue;
    let p = el, hid = false; while (p) { if (p.hidden || getComputedStyle(p).display === 'none') { hid = true; break; } p = p.parentElement; }
    if (hid) continue;
    const name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || el.getAttribute('placeholder') || '').trim();
    out.push({ id: el.getAttribute('data-testid') || el.className || el.tagName, name, x: b.x, y: b.y, w: b.width, h: b.height });
  }
  return out;
})()`;
type El = { id: string; name: string; x: number; y: number; w: number; h: number };
const scan = (page: Page) => page.evaluate(SCAN) as Promise<El[]>;
const audit = (els: El[], sz: (typeof SIZES)[number]) => {
  const noName = els.filter((e) => !e.name).map((e) => e.id);
  const small = els.filter((e) => Math.min(e.w, e.h) < 43.5).map((e) => `${e.id}(${e.w.toFixed(0)}×${e.h.toFixed(0)})`);
  const inSA = els.filter((e) => e.x < sz.sal - 0.5 || e.x + e.w > sz.w - sz.sar + 0.5 || e.y + e.h > sz.h - sz.sab + 0.5).map((e) => `${e.id}(x${e.x.toFixed(0)}..${(e.x + e.w).toFixed(0)}, y..${(e.y + e.h).toFixed(0)})`);
  return { noName, small, inSA };
};

for (const sz of SIZES) {
  test.describe(`probe ${sz.n}`, () => {
    test.use({ viewport: { width: sz.w, height: sz.h }, hasTouch: true, isMobile: true });

    test(`${sz.n} · ván một mình: quét HUD (3-17, R-15, R-16, G-4)`, async ({ page }) => {
      test.setTimeout(150_000);
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
      await boot(page, sz);
      const els = await scan(page);
      const a = audit(els, sz);
      const rs = await hud(page, (h) => h.panelRects() as { id: string; r: R }[]);
      const scroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      say(`SCAN ${sz.n}: ${els.length} phần tử tương tác · ids=${els.map((e) => e.id).join(',')}`);
      say(`SCAN ${sz.n}: không tên=[${a.noName.join(',')}] · cạnh<44=[${a.small.join(', ')}] · ngoài vùng an toàn=[${a.inSA.join('; ')}] · cuộn dọc=${scroll} · lỗi console=${errs.length}`);
      say(`NAMES ${sz.n}: ${els.map((e) => `${e.id}="${e.name.slice(0, 40)}"`).join(' | ')}`);
      say(`PANELS ${sz.n}: ${rs.map((r) => `${r.id}[${r.r.x.toFixed(0)},${r.r.y.toFixed(0)},${r.r.w.toFixed(0)}×${r.r.h.toFixed(0)}]`).join(' ')}`);
      const pick = (id: string) => els.find((e) => e.id === id);
      const marks = ['touch-objective', 'clock', 'mob-level', 'touch-potion', 'touch-space'].map((id) => pick(id)).filter(Boolean).map((e) => ({ r: { x: e!.x, y: e!.y, w: e!.w, h: e!.h }, note: e!.id }));
      await annotate(page, `hudscan-${sz.n}`, marks);
      expect(errs, 'console sạch').toEqual([]);
      expect(scroll).toBeLessThanOrEqual(1);
    });

    test(`${sz.n} · mục tiêu theo loại màn (3-13), console sạch`, async ({ page }) => {
      test.setTimeout(180_000);
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
      await boot(page, sz);
      for (const [label, id] of [['Làng', 'village'], ['Rừng chìa/cổng', 'gen:forest:je432'], ['Boss', 'boss:forest'], ['Đua', 'race:forest:2'], ['Đua xe mỏ', 'race:crystal_mine:1|t=cart'], ['Đua bẫy', 'race:forest:1|t=trap'], ['Nhanh', 'quick:forest:je432']] as const) {
        const ok = await page.evaluate(async (lv) => window.__mca!.load(lv, 'guardian', 'je432'), id);
        await page.waitForTimeout(900);
        const r = await hud(page, (h) => ({ icons: h.goalRow.text as string, obj: h.objective.text as string, full: h.objFullText as string }));
        const aria = await page.getByTestId('touch-objective').getAttribute('aria-label').catch(() => null);
        say(`OBJ ${sz.n} ${label} [${id}] load=${ok}: hàng1="${r.icons}" · hàng2="${r.obj}" · aria="${(aria ?? '').slice(0, 70)}" · rỗng=${!(r.icons + r.obj).trim()}`);
        if (sz.n === 'A667') await annotate(page, `obj-${label.replace(/[^A-Za-z]/g, '')}-${sz.n}`, [{ r: (await hud(page, (h) => h.panelRects().find((p: { id: string }) => p.id === 'objective').r)) as R, note: 'khung mục tiêu' }]);
      }
      say(`OBJ ${sz.n}: lỗi console=${errs.length} ${errs.slice(0, 2).join(' / ').slice(0, 200)}`);
      expect(errs).toEqual([]);
    });
  });
}

test.describe('probe A667 bổ sung', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });
  const A = SIZES[0];

  test('3-11 · 4 pha: ảnh phóng vòng ngày/đêm (☀ cam hoàng hôn, 🌙 vòng vàng bình minh)', async ({ page }) => {
    test.setTimeout(150_000);
    await boot(page, A);
    const clock = (await scan(page)).find((e) => e.id === 'clock')!;
    say(`CLOCK rect ${clock.x.toFixed(0)},${clock.y.toFixed(0)} ${clock.w.toFixed(0)}×${clock.h.toFixed(0)}`);
    for (const [name, ms] of [['ngay', 1000], ['hoanghon', 290_000], ['dem', 400_000], ['binhminh', 610_000]] as const) {
      await page.evaluate((t) => { (window.__mca!.maze()!.world as unknown as { time: number }).time = t; }, ms);
      await page.waitForTimeout(500);
      const info = await page.evaluate(() => { const w = window.__mca!.maze()!.world as unknown as { clock: { phase: string; nightSoon?: boolean } }; return { phase: w.clock.phase, soon: !!w.clock.nightSoon, aria: document.querySelector('[data-testid=clock]')?.getAttribute('aria-label') }; });
      say(`PHA ${name} time=${ms}: phase=${info.phase} nightSoon=${info.soon} aria="${info.aria}"`);
      await page.screenshot({ path: `${SHOTS}/clock-${name}.png`, clip: { x: clock.x - 150, y: Math.max(0, clock.y - 10), w: 220, h: 90 } as never }).catch(() => undefined);
      await annotate(page, `clock-full-${name}`, [{ r: { x: clock.x, y: clock.y, w: clock.w, h: clock.h }, note: `vòng ngày/đêm · ${name}` }]);
    }
  });

  test('3-16 + R-14 · giảm chuyển động: không animation HUD mới, chìa không phóng (10 s)', async ({ page }) => {
    test.setTimeout(150_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await boot(page, A);
    await app(page, `app.updateSettings({ reduceMotion: true });`);
    const before = await page.evaluate(() => ({ dom: document.getAnimations().length, tw: (window.__mca!.hud() as any).tweens.getTweens().length })); // eslint-disable-line
    const samples: number[] = []; let maxPulse = 0;
    for (let i = 0; i < 10; i++) { await page.waitForTimeout(1000); const s = await page.evaluate(() => ({ dom: document.getAnimations().length, tw: (window.__mca!.hud() as any).tweens.getTweens().length, pulse: (window.__mca!.hud() as any).keyPulse as number })); samples.push(s.dom + s.tw); maxPulse = Math.max(maxPulse, s.pulse); } // eslint-disable-line
    const css = await page.evaluate(() => { let n = 0; for (const el of document.querySelectorAll('[data-testid]')) { const c = getComputedStyle(el); if (c.animationName !== 'none' && c.animationDuration !== '0s') n++; } return n; });
    say(`REDUCE: trước dom=${before.dom} tween=${before.tw} · 10 mẫu (dom+tween)=${samples.join(',')} · keyPulse max=${maxPulse} · phần tử có CSS animation=${css}`);
    expect(maxPulse).toBe(0);
  });

  test('X-6 · đổi cỡ cửa sổ giữa ván A→B→C: hotspot trùng hình vẽ', async ({ page }) => {
    test.setTimeout(150_000);
    await boot(page, A);
    for (const sz of [SIZES[1], SIZES[0], SIZES[1]]) {
      await page.setViewportSize({ width: sz.w, height: sz.h });
      await page.waitForTimeout(900);
      const rs = await hud(page, (h) => h.panelRects() as { id: string; r: R }[]);
      const els = await scan(page);
      const bad: string[] = [];
      for (const id of ['objective', 'clock']) {
        const pr = rs.find((r) => r.id === id)?.r;
        const el = els.find((e) => e.id === (id === 'objective' ? 'touch-objective' : 'clock'));
        if (!pr || !el) { bad.push(`${id}: thiếu ${!pr ? 'panel' : 'hotspot'}`); continue; }
        const cx = (a: R) => [a.x + a.w / 2, a.y + a.h / 2];
        const d = Math.hypot(cx(pr)[0] - (el.x + el.w / 2), cx(pr)[1] - (el.y + el.h / 2));
        say(`RESIZE ${sz.n} ${id}: panel(${pr.x.toFixed(0)},${pr.y.toFixed(0)},${pr.w.toFixed(0)}×${pr.h.toFixed(0)}) hotspot(${el.x.toFixed(0)},${el.y.toFixed(0)},${el.w.toFixed(0)}×${el.h.toFixed(0)}) lệch tâm ${d.toFixed(1)}px`);
        if (d > 12) bad.push(`${id} lệch ${d.toFixed(1)}`);
      }
      const a = audit(els, sz);
      say(`RESIZE ${sz.n}: không tên=[${a.noName}] · <44=[${a.small}]`);
      expect(bad).toEqual([]);
    }
    await annotate(page, 'resize-end', [{ r: (await hud(page, (h) => h.panelRects().find((p: { id: string }) => p.id === 'objective').r)) as R, note: 'khung mục tiêu sau đổi cỡ' }]);
  });

  test('X-7 · chưa mở Lối: không khung gauge / hotspot ma, console sạch', async ({ page }) => {
    test.setTimeout(120_000);
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await boot(page, A);
    await page.waitForTimeout(1500);
    const els = await scan(page);
    const gauge = els.filter((e) => e.id === 'machine-gauge' || e.id === 'machine-gauge-tip');
    const rs = await hud(page, (h) => h.panelRects() as { id: string; r: R }[]);
    const gi = await hud(page, (h) => h.gaugeInfo());
    say(`X7: gauge hotspot=${gauge.length} · panel gauge=${rs.filter((r) => /gauge/.test(r.id)).length} · gaugeInfo=${JSON.stringify(gi)} · hotspot rỗng(w/h=0 hoặc không tên)=${els.filter((e) => !e.name).length} · lỗi console=${errs.length}`);
    expect(gauge.length).toBe(0); expect(gi).toBeNull(); expect(errs).toEqual([]);
  });

  test('3-14 ca tay trái: Máu giữ chỗ cũ (ngay trên E), không dời lên hàng trên ␣', async ({ page }) => {
    test.setTimeout(120_000);
    await boot(page, A);
    const get = () => page.evaluate(() => { const r = (id: string) => { const e = document.querySelector(`[data-testid="${id}"]`) as HTMLElement | null; if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }; return { potion: r('touch-potion'), sp: r('touch-space'), e: r('touch-use') ?? r('touch-e') ?? r('touch-interact'), k: r('touch-k') }; });
    const right = await get();
    await app(page, `app.updateSettings({ touchLefty: true });`);
    await page.waitForTimeout(1200);
    const left = await get();
    say(`LEFTY phải: potion=${JSON.stringify(right.potion)} ␣=${JSON.stringify(right.sp)} E=${JSON.stringify(right.e)}`);
    say(`LEFTY trái: potion=${JSON.stringify(left.potion)} ␣=${JSON.stringify(left.sp)} E=${JSON.stringify(left.e)}`);
    const lp = left.potion!, ls = left.sp!;
    say(`LEFTY: Máu trái nằm trên hàng ␣ (bottom ${(lp.y + lp.h).toFixed(0)} ≤ ␣.y ${ls.y.toFixed(0)}): ${lp.y + lp.h <= ls.y}`);
    await annotate(page, 'lefty-667', [{ r: lp, note: 'Máu (tay trái)' }, { r: ls, note: '␣' }]);
  });
});

test.describe('probe R-8 PC 1920×1080', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  test('R-8 · 1920×1080 bàn phím: HUD, khung mục tiêu, cuộn, nút ≥ 44, chữ J/K/L', async ({ page }) => {
    test.setTimeout(150_000);
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.getByTestId('register-name').waitFor();
    await page.keyboard.type('Kem');
    await page.keyboard.press('Enter');
    await waitForMaze(page);
    await app(page, `app.updateSettings({ touchControls: 'off', goalTextV2: true });`);
    await page.waitForTimeout(1500);
    const rs = await hud(page, (h) => h.panelRects() as { id: string; r: R }[]);
    const o = rs.find((r) => r.id === 'objective')?.r;
    const els = await scan(page);
    const scroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const small = els.filter((e) => Math.min(e.w, e.h) < 43.5).map((e) => `${e.id}(${e.w.toFixed(0)}×${e.h.toFixed(0)})`);
    const keys = await hud(page, (h) => (h.children.list as { text?: string }[]).map((c) => c.text ?? '').filter((t) => /^[JKL]$|␣|Space/.test(t)));
    say(`PC1920: objective=${o ? `${o.w.toFixed(0)}×${o.h.toFixed(0)}` : 'null'} · cuộn=${scroll} · cạnh<44=[${small}] · chữ phím trong HUD=[${keys}] · phần tử=${els.length}`);
    await annotate(page, 'pc1920-hud', o ? [{ r: o, note: 'khung mục tiêu' }] : []);
    expect(scroll).toBeLessThanOrEqual(1);
  });
});
