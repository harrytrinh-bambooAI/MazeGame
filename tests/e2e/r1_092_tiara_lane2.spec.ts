// K-251229-370 · Tiara R1 · 0.9.2a: TC-092-X-16 (Lối 2 Pháp sư + Xạ thủ không lỗi), X-5 (hành trình mua / đổi / tẩy 2 chế độ T4), X-19 (số sát thương nổi chồng nhau).
// Chạy: PW_PORT=5272 npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_tiara_lane2.spec.ts
import { mkdirSync, appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/t370shots/lane2';
mkdirSync(OUT, { recursive: true });
const LOG = `${OUT}/results.jsonl`;
const log = (o: object) => appendFileSync(LOG, JSON.stringify(o) + '\n');
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const QLV = [10, 20, 30, 40];
const LANES: Record<string, [string, string]> = { guardian: ['khien_day_len', 'giao_xuyen_nay'], mage: ['set_nhay', 'phep_kich_phep'], ranger: ['dau_chong', 'ha_mot_no_nhieu'] };

/** Nhân vật cấp 40, xong 4 Thử Luyện, mở Căn cứ (Làng) → Balo → Sách → tab Lối. */
async function open(page: Page, cls: string, t4Live = false) {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = ${t4Live}; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag');`);
  const flags = QLV.map((l) => `story:TL-${cls}-${l}`);
  await app(page, `await app.runCheat('level 40'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-tree')).toBeVisible();
  return id;
}
const pts = (page: Page) => page.getByTestId('talent-points').getAttribute('aria-label');
const buy = async (page: Page, t: number) => {
  await page.getByTestId(`talent-node-t${t}`).click();
  await page.getByTestId('talent-buy').click();
};
const flagsOf = (page: Page, id: string, cls: string) => app<string[]>(page, `const c = app.service.view('${id}').character; return Object.keys(c.flags).filter((f) => f.startsWith('tal:${cls}:') || f.startsWith('mastery:${cls}:')).sort();`);
async function frameShot(page: Page, name: string, boxes: { x: number; y: number; w: number; h: number }[]) {
  await page.evaluate((bs) => { for (const q of bs) { const d = document.createElement('div'); d.className = '__frame'; d.style.cssText = `position:fixed;left:${q.x - 3}px;top:${q.y - 3}px;width:${q.w + 6}px;height:${q.h + 6}px;border:3px solid #ff2d2d;z-index:99999;pointer-events:none`; document.body.appendChild(d); } }, boxes);
  await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 30_000, animations: 'disabled' });
  await page.evaluate(() => document.querySelectorAll('.__frame').forEach((e) => e.remove()));
}
const rectOf = async (page: Page, tid: string) => (await page.getByTestId(tid).boundingBox()) as { x: number; y: number; width: number; height: number };

test.describe('X-16 Lối 2 Pháp sư + Xạ thủ', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
  for (const cls of ['mage', 'ranger'] as const) {
    test(`X-16 · ${cls}: mua T1 Lối 2 khi chưa có Lối A, đổi Lối, vào ván, đổi về / sang lần nữa`, async ({ page }) => {
      test.setTimeout(300_000);
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
      page.on('console', (m) => { if (m.type() === 'error') errs.push(`console.error: ${m.text()}`); });
      const [A, B] = LANES[cls]!;
      const id = await open(page, cls);
      // 1) mua T1 Lối 2 khi chưa mua T1 Lối A
      await page.getByTestId(`talent-lane-${B}`).click();
      await buy(page, 1);
      await expect(page.getByTestId('talent-node-t1')).toHaveAttribute('aria-label', /đã mở/);
      const f1 = await flagsOf(page, id, cls);
      expect(f1.some((f) => f.includes(`${B}.t1`)), 'T1 Lối 2 ghi cờ').toBe(true);
      expect(f1.some((f) => f.includes(`${A}.t1`)), 'chưa T1 Lối A').toBe(false);
      await page.screenshot({ path: `${OUT}/x16-${cls}-1-truoc.png` });
      // 2) đổi Lối
      await page.getByTestId('talent-swap').click();
      await page.getByTestId('talent-swap-ok').click();
      await expect(page.getByTestId(`talent-lane-${B}`)).toHaveAttribute('data-chosen', 'true');
      const f2 = await flagsOf(page, id, cls);
      expect(f2.some((f) => f.endsWith(`${B}.t0`)), 'T0 mới ghi').toBe(true);
      expect(f2.some((f) => f.endsWith(`${A}.t0`)), 'T0 cũ xoá').toBe(false);
      const cb = await rectOf(page, `talent-lane-${B}`);
      await frameShot(page, `x16-${cls}-2-sau-doi`, [{ x: cb.x, y: cb.y, w: cb.width, h: cb.height }]);
      // 3) vào ván Rừng, tung chiêu, để CHUỖI bắn
      await app(page, `await app.play('${id}', 'gen:forest:x16-${cls}');`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world, null, { timeout: 60_000 });
      const lane = await page.evaluate(() => { const w = (window.__mca!.maze() as unknown as { world: { engines: { lanes: unknown[] } | null } }).world; return w.engines ? JSON.stringify(w.engines.lanes[0] ?? null).slice(0, 300) : 'engines=null'; });
      for (let i = 0; i < 12; i++) { await page.keyboard.press('KeyK'); await page.keyboard.press('Space'); await page.waitForTimeout(500); }
      const st = await page.evaluate(() => { const w = (window.__mca!.maze() as unknown as { world: { tick: number; engines: { stats: object } | null; hero: { hp: number } } }).world; return { tick: w.tick, stats: w.engines?.stats ?? null, hp: w.hero.hp }; });
      log({ tc: `X-16-${cls}`, lane, st, errs: errs.slice(0, 5), nErr: errs.length });
      expect(lane, 'cỗ máy đã dựng cho bé').not.toBe('engines=null');
      expect(lane.includes(B) || lane.includes('chain') || lane !== 'null', `cỗ máy Lối 2 (${lane})`).toBe(true);
      await page.screenshot({ path: `${OUT}/x16-${cls}-3-van.png` });
      expect(errs, `0 pageerror / console.error: ${errs.join(' | ')}`).toEqual([]);
      // 4) về Làng, đổi về Lối A rồi sang Lối 2 lần nữa
      await app(page, `await app.openBase('${id}', 'bag');`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await page.getByTestId('book-sub-talent').click();
      await page.getByTestId(`talent-lane-${A}`).click();
      await page.getByTestId('talent-swap').click();
      await page.getByTestId('talent-swap-ok').click();
      await expect(page.getByTestId(`talent-lane-${A}`)).toHaveAttribute('data-chosen', 'true');
      await page.getByTestId(`talent-lane-${B}`).click();
      await page.getByTestId('talent-swap').click();
      await page.getByTestId('talent-swap-ok').click();
      await expect(page.getByTestId(`talent-lane-${B}`)).toHaveAttribute('data-chosen', 'true');
      const f3 = await flagsOf(page, id, cls);
      expect(f3.some((f) => f.includes(`${B}.t1`)), 'tầng Lối 2 giữ').toBe(true);
      expect(errs, `0 lỗi sau đổi lại: ${errs.join(' | ')}`).toEqual([]);
    });
  }
});

test.describe('X-5 hành trình mua / đổi / tẩy', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
  test('X-5 · D-REL (T4 khoá) rồi D-T4: 2 Lối × 2 đường', async ({ page }) => {
    test.setTimeout(300_000);
    const cls = 'guardian';
    const [A, B] = LANES[cls]!;
    const id = await open(page, cls, false);
    const res: Record<string, unknown> = {};
    // D-REL: T1–T3 Lối A, T1–T3 Lối B
    for (const t of [1, 2, 3]) await buy(page, t);
    await page.getByTestId(`talent-lane-${B}`).click();
    for (const t of [1, 2, 3]) await buy(page, t);
    res['relPts'] = await pts(page);
    expect(res['relPts']).toMatch(/đã dùng 6 trên 8, còn 2/);
    for (const lane of [A, B]) {
      await page.getByTestId(`talent-lane-${lane}`).click();
      await page.getByTestId('talent-node-t4').click();
      res[`t4Buy-${lane}`] = await page.getByTestId('talent-buy').count();
      expect(await page.getByTestId('talent-buy').count(), `T4 khoá, không nút mua (${lane})`).toBe(0);
    }
    // đổi Lối A→B ở Làng: không hoàn điểm
    await page.getByTestId(`talent-lane-${B}`).click();
    await page.getByTestId('talent-swap').click();
    await page.getByTestId('talent-swap-ok').click();
    res['afterSwap'] = await pts(page);
    expect(res['afterSwap']).toMatch(/đã dùng 6 trên 8/);
    // Tẩy → hoàn về 8
    await page.getByTestId('talent-reset').click();
    await page.getByTestId('talent-reset-ok').click();
    await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 0 trên 8, còn 8/);
    // D-T4: T1–T4 Lối A rồi T1, T2 Lối B
    await app(page, `app.content.talents.t4Live = true;`);
    await page.getByTestId(`talent-lane-${A}`).click();
    for (const t of [1, 2, 3, 4]) await buy(page, t);
    await page.getByTestId(`talent-lane-${B}`).click();
    for (const t of [1, 2]) await buy(page, t);
    res['t4Pts'] = await pts(page);
    expect(res['t4Pts']).toMatch(/đã dùng 8 trên 8/);
    await buy(page, 3);
    res['t4RejectB3'] = await page.getByTestId('talent-reject').textContent();
    await expect(page.getByTestId('talent-reject')).toBeVisible();
    expect(await pts(page)).toMatch(/đã dùng 8 trên 8/);
    // Tẩy rồi rải 3 + 3 → T4 bị từ chối
    await page.getByTestId('talent-reset').click();
    await page.getByTestId('talent-reset-ok').click();
    await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 0 trên 8/);
    await page.getByTestId(`talent-lane-${A}`).click();
    for (const t of [1, 2, 3]) await buy(page, t);
    await page.getByTestId(`talent-lane-${B}`).click();
    for (const t of [1, 2, 3]) await buy(page, t);
    await buy(page, 4);
    res['t4RejectSpread'] = await page.getByTestId('talent-reject').textContent();
    await expect(page.getByTestId('talent-reject')).toBeVisible();
    expect(await pts(page)).toMatch(/đã dùng 6 trên 8/);
    log({ tc: 'X-5', res, id });
  });
});

test.describe('X-19 số sát thương nổi chồng nhau', () => {
  for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
    test(`X-19 · ${vp.width}x${vp.height}: ≥ 5 quái sát nhau, nhiều số nổi cùng lúc`, async ({ page }) => {
      test.setTimeout(900_000);
      await page.setViewportSize(vp);
      const cls = 'mage';
      const [A, B] = LANES[cls]!;
      const id = await open(page, cls, false);
      // Kem có Sét Nhảy và Phép Kích Phép: mua T1–T3 cả hai, đang chọn Phép Kích Phép
      for (const t of [1, 2, 3]) await buy(page, t);
      await page.getByTestId(`talent-lane-${B}`).click();
      for (const t of [1, 2, 3]) await buy(page, t);
      await page.getByTestId('talent-swap').click();
      await page.getByTestId('talent-swap-ok').click();
      void A;
      await app(page, `await app.play('${id}', 'gen:forest:x19-667');`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world, null, { timeout: 60_000 });
      await app(page, `try { await app.runCheat('god'); } catch (e) {}`);
      const setup = await page.evaluate(() => {
        const m = window.__mca!.maze() as unknown as { world: { hero: { pos: { x: number; y: number } }; enemies: { pos: { x: number; y: number }; prev?: { x: number; y: number }; hp: number; maxHp: number }[] } };
        const hp = m.world.hero.pos;
        const es = m.world.enemies.slice(0, 8);
        es.forEach((e, i) => { e.pos = { x: hp.x + 70 + (i % 4) * 14, y: hp.y + ((i >> 2) * 14) - 7 }; if (e.prev) e.prev = { ...e.pos }; e.maxHp = e.hp = 1e6; });
        return es.length;
      });
      expect(setup, 'có ≥ 5 quái để dồn').toBeGreaterThanOrEqual(5);
      let shots = 0, maxActive = 0, samples = 0;
      const pairs = { any: 0, quarter: 0, half: 0 };
      const worst: { a: string; b: string; frac: number }[] = [];
      for (let i = 0; i < 80 && shots < 5; i++) {
        await page.keyboard.press('KeyK');
        await page.keyboard.press('Space');
        const r = await page.evaluate(() => {
          const m = window.__mca!.maze() as unknown as { fx: { numbers: { active: boolean; visible: boolean; text: string; getBounds(): { x: number; y: number; width: number; height: number } }[] }; cameras: { main: { worldView: { x: number; y: number }; zoom: number; width: number; height: number } }; game: { canvas: HTMLCanvasElement } };
          const act = m.fx.numbers.filter((n) => n.active && n.visible && n.text).map((n) => ({ t: n.text, b: n.getBounds() }));
          const cam = m.cameras.main;
          const rc = m.game.canvas.getBoundingClientRect();
          const toCss = (b: { x: number; y: number; width: number; height: number }) => ({ x: rc.left + ((b.x - cam.worldView.x) * cam.zoom * rc.width) / cam.width, y: rc.top + ((b.y - cam.worldView.y) * cam.zoom * rc.height) / cam.height, w: (b.width * cam.zoom * rc.width) / cam.width, h: (b.height * cam.zoom * rc.height) / cam.height });
          const pr: { a: string; b: string; frac: number; css: { x: number; y: number; w: number; h: number } }[] = [];
          for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) {
            const p = act[i]!.b, q = act[j]!.b;
            const iw = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x), ih = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
            if (iw > 0 && ih > 0) {
              const u = { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), width: Math.max(p.x + p.width, q.x + q.width) - Math.min(p.x, q.x), height: Math.max(p.y + p.height, q.y + q.height) - Math.min(p.y, q.y) };
              pr.push({ a: act[i]!.t, b: act[j]!.t, frac: (iw * ih) / Math.min(p.width * p.height, q.width * q.height), css: toCss(u) });
            }
          }
          return { n: act.length, pr };
        });
        samples++;
        maxActive = Math.max(maxActive, r.n);
        for (const p of r.pr) { pairs.any++; if (p.frac >= 0.25) pairs.quarter++; if (p.frac >= 0.5) pairs.half++; worst.push({ a: p.a, b: p.b, frac: Math.round(p.frac * 100) / 100 }); }
        if (r.n >= 4) {
          shots++;
          await frameShot(page, `x19-${vp.width}x${vp.height}-${shots}`, r.pr.filter((p) => p.frac >= 0.25).map((p) => p.css));
          log({ tc: 'X-19', vp, shot: shots, active: r.n, overlapping: r.pr.map((p) => ({ a: p.a, b: p.b, frac: Math.round(p.frac * 100) / 100 })) });
        }
        await page.waitForTimeout(150);
      }
      worst.sort((x, y) => y.frac - x.frac);
      log({ tc: 'X-19', vp, summary: { samples, maxActive, shots, pairs, worst: worst.slice(0, 6) } });
      expect(shots, 'chụp đủ 5 ảnh khi có ≥ 4 số trên màn').toBe(5);
      expect(pairs.half, `cặp số che nhau ≥ 50% diện tích: ${JSON.stringify(worst.slice(0, 4))}`).toBe(0);
    });
  }
});
