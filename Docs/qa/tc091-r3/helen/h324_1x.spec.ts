import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from '../../../../tests/e2e/helpers';

// Helen · TC-091-1-1 / 1-5 (R1, B-K-251229-324). Cờ = app.content.talents.live (cùng cách spec Dev). Chạy từ tests/e2e/ (bản sao tạm).
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/h333/Docs/qa/tc091-r2/helen/shots';
import { readFileSync } from 'node:fs';
const ENG = JSON.parse(readFileSync(`${process.cwd()}/src/content/data/engines.json`, 'utf8')) as { lanes: { id: string; tiers: { params: unknown }[] }[] };
const t0 = (id: string) => ENG.lanes.find((l) => l.id === id)!.tiers[0]!.params; // R2: đọc T0 từ engines.json hiện hành (số đã cân B329)
const LANE: Record<string, { id: string; t0: unknown }> = {
  guardian: { id: 'khien_day_len', t0: t0('khien_day_len') },
  mage: { id: 'set_nhay', t0: t0('set_nhay') },
  ranger: { id: 'dau_chong', t0: t0('dau_chong') },
};

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`h324 ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true });

    test('1-1 · cờ tắt, Sữa cấp 40 có cờ tal t1: không tab Lối / Thử Luyện / đồng hồ / cỗ máy', async ({ page }) => {
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Sua', classId: 'guardian', gender: 'female' }); app.content.talents.live = false; return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40'); await app.runCheat('flag tal:guardian:khien_day_len.t1');`);
      // 1) Balo → Sách
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId('kit-vault')).toBeVisible();
      await expect(page.getByTestId('book-sub-talent')).toHaveCount(0);
      await page.screenshot({ path: `${OUT}/1-1_sach_${vp.width}.png` });
      // 3) Nhật ký nhiệm vụ trong ván + 4) đồng hồ
      await app(page, `await app.play('${id}', 'gen:forest:h324-off');`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
      await page.evaluate(() => { (window.__mca!.maze()!.world as any); (window.__mca as any).god?.(true); });
      await page.evaluate(() => (window.__mca!.hud() as unknown as { openQuestBoard(): void }).openQuestBoard());
      await expect(page.getByTestId('quest-board')).toBeVisible();
      await expect(page.locator('[data-testid^="trial-"]')).toHaveCount(0);
      expect(await page.locator('.qb-panel').innerText()).not.toMatch(/Thử (Gan|Trí|Đội|Lòng)/);
      await page.screenshot({ path: `${OUT}/1-1_nhatky_${vp.width}.png` });
      const r = await page.evaluate(() => ({ eng: (window.__mca!.maze()!.world as any).engines, gauge: (window.__mca!.hud() as any).gaugeInfo() }));
      expect(r.eng).toBeNull();
      expect(r.gauge).toBeNull();
      expect(errs).toEqual([]);
    });

    for (const cls of ['guardian', 'mage', 'ranger']) {
      test(`1-5 · ${cls} cấp 1, 0 điểm tiêu, cờ bật: chỉ T0, không cờ tal ≥ 1, ván chạy, 0 lỗi`, async ({ page }) => {
        const errs: string[] = [];
        page.on('pageerror', (e) => errs.push(String(e)));
        page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
        await newGameByKeyboard(page, 'Bo');
        const id = await app<string>(page, `const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
        await app(page, `await app.play('${id}', 'gen:forest:h324-${cls}');`);
        await page.waitForFunction(() => !!window.__mca?.maze()?.world);
        await page.evaluate(() => (window.__mca as any).god?.(true));
        await page.waitForTimeout(8000);
        const r = await page.evaluate((cid) => {
          const w = window.__mca!.maze()!.world as any;
          const fl = (window.__mca as any).app.service.view(cid).character.flags as Record<string, unknown>;
          return { lanes: w.engines?.lanes ?? null, tal: Object.keys(fl).filter((k) => /^(tal|mastery):/.test(k)), alive: w.heroes?.length ?? w.party?.length ?? null };
        }, id);
        console.log('R1-5', cls, JSON.stringify(r));
        expect(r.lanes).toEqual([{ kind: cls === 'mage' ? 'spread' : 'stack', params: LANE[cls]!.t0 }]);
        expect(r.tal).toEqual([]);
        await page.screenshot({ path: `${OUT}/1-5_${cls}_${vp.width}.png` });
        expect(errs).toEqual([]);
      });
    }
  });
}
