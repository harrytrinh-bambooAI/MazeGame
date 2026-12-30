import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251229-315 · US-091-13 (đồng hồ cỗ máy trên HUD, AC-13-5..7), US-091-1 (cờ TALENT_LIVE: AC-1-1 tắt, AC-1-5 bật chỉ T0).
// Cờ = `app.content.talents.live` (B-314). Ảnh: /Users/harry/.claude/jobs/51cfd598/tmp/m315shots.
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/m315shots';
type R = { x: number; y: number; w: number; h: number };
const overlap = (a: R, b: R) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
// Chờ World có mặt ngay trước mỗi lần chạm sim: tải máy cao thì cảnh dựng lại/đổi khung làm maze() tạm null ("Cannot read properties of null (reading 'world')") dù ván đang chạy bình thường.
const sim = async <T = unknown>(page: Page, code: string) => {
  await page.waitForFunction(() => !!window.__mca?.maze()?.world);
  return page.evaluate(`(() => { const w = window.__mca.maze().world; ${code} })()`) as Promise<T>;
};

async function play(page: Page, cls: string, flags: string[], live: boolean) {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = ${live}; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 12'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  await app(page, `await app.play('${id}', 'gen:forest:b315-g');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
  await sim(page, `window.__mca.god(true);`);
}

/** Bé đánh trúng quái `i` một lần bằng đường sim thật (kích móc cỗ máy). */
const hit = (page: Page, i: number, stack = false) =>
  sim(
    page,
    `const l = w.enemies.filter((x) => x.alive); const e = l[${i}]; const n = l[${i} + 1]; n.pos = { x: e.pos.x + 48, y: e.pos.y }; n.prev = { ...n.pos };
     w.hitEnemy(e, 5, { x: e.pos.x - 30, y: e.pos.y }, 0, 0, { seat: 0 });
     ${stack ? 'w.engines.stacks.set(e.uid, [1]);' : ''} return e.uid;`,
  );
const gauge = (page: Page) => page.evaluate(() => (window.__mca!.hud() as unknown as { gaugeInfo(): { label: string; rect: R } | null }).gaugeInfo());

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`Đồng hồ cỗ máy ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true });

    test('AC-091-1-1 · cờ tắt: không đồng hồ, không cỗ máy trong ván, không tab Lối', async ({ page }) => {
      await play(page, 'guardian', [], false);
      await sim(page, `window.__mca.stress(4);`);
      await hit(page, 0);
      await page.waitForTimeout(400);
      expect(await gauge(page)).toBeNull();
      expect(await sim(page, `return w.engines === null;`)).toBe(true);
      await page.screenshot({ path: `${OUT}/m315-00-cotat-${vp.width}x${vp.height}.png` });
    });

    test('AC-091-1-5 · cờ bật, bé nghề cũ chưa tiêu điểm: ván chạy, có cỗ máy T0, không lỗi console', async ({ page }) => {
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      await play(page, 'guardian', [], true);
      expect(await sim(page, `return w.engines !== null;`)).toBe(true);
      await page.waitForTimeout(1500);
      expect(errs).toEqual([]);
    });

    for (const [cls, flags, want] of [
      ['guardian', ['mastery:guardian:khien_day_len:2'], /Cỗ máy Khiên Dày Lên: 1 trên \d+ lớp, 2 sao/],
      ['mage', ['mastery:mage:set_nhay:3'], /Cỗ máy Sét Nhảy: nhảy 1 lần, 3 sao/],
      ['ranger', ['mastery:ranger:dau_chong:1'], /Cỗ máy Dấu Chồng: 1 trên \d+ lớp, 1 sao/],
    ] as const) {
      test(`AC-091-13-5/13-7 · ${cls}: đồng hồ đúng loại + ⭐, không che nút / khung HUD, không cuộn`, async ({ page }) => {
        await play(page, cls, [...flags], true);
        await sim(page, `window.__mca.stress(5);`);
        await page.waitForTimeout(300);
        await hit(page, 0, cls !== 'mage');
        await expect.poll(async () => (await gauge(page))?.label ?? '').toMatch(want);
        const g = (await gauge(page))!;
        expect(g.rect.x).toBeGreaterThanOrEqual(0);
        expect(g.rect.y + g.rect.h).toBeLessThanOrEqual(vp.height);
        expect(g.rect.x + g.rect.w).toBeLessThanOrEqual(vp.width);
        const others = await page.evaluate(() => {
          const hud = window.__mca!.hud() as unknown as { touchUi: { buttonRects(): { id: string; r: R }[] }; panelRects(): { id: string; r: R }[] };
          return [...hud.touchUi.buttonRects(), ...hud.panelRects()];
        });
        for (const o of others) if (o.id !== 'engine-gauge' && o.id !== 'status') expect(overlap(g.rect, o.r), `đồng hồ đè ${o.id}`).toBe(false);
        expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
        await page.screenshot({ path: `${OUT}/m315-09-hud-${cls}-${vp.width}x${vp.height}.png` });
      });
    }

    test('AC-091-13-6 · giảm chuyển động: đồng hồ vẫn hiện, không lỗi', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await play(page, 'mage', ['mastery:mage:set_nhay:3'], true);
      await app(page, `app.updateSettings({ reduceMotion: true });`);
      await sim(page, `window.__mca.stress(5);`);
      await hit(page, 0);
      await expect.poll(async () => (await gauge(page))?.label ?? '').toMatch(/nhảy 1 lần/);
    });
  });
}
