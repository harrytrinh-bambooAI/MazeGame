// S99-17 (PD-820, AC-BD-1..3): khung chi tiết món bộ 12 món — mốc thưởng nằm trên hàng nút, không phải cuộn.
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 667, height: 375 } });

test('mốc thưởng hiện đủ ở 667, 932, iPad', async ({ page }) => {
  test.setTimeout(240_000);
  const app = <T,>(body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
  await newGameByKeyboard(page, 'Bo', {});
  await app('app.updateSettings({ autoEquip: false });');
  // Bộ có tên mốc dài nhất (2 bộ), mặc mọi món trừ áo.
  for (const set of ['shadow_star', 'swamp_mist']) {
    await app(`const c = await app.createCharacter({ name: 'K${set.slice(0, 4)}', classId: 'guardian', gender: 'male' }); const id = c.id;
      const tpl = [...app.content.itemTemplates.values()].filter((t) => t.setId === '${set}');
      await app.service.dispatch({ type: 'cheat.apply', charId: id, requestId: 'c-' + id, ops: [{ op: 'level', value: 60 }, ...tpl.map((t) => ({ op: 'item', templateId: t.id, level: 1, rarity: 'legendary', count: 1 }))] });
      for (const it of [...app.service.view(id).items.values()].filter((x) => x.setId === '${set}' && x.slot !== 'armor')) await app.service.dispatch({ type: 'item.equip', charId: id, requestId: 'e-' + it.id, itemId: it.id });
      await app.openBase(id, 'bag');`);
    for (const [w, h] of [[667, 375], [932, 430], [1180, 820]] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(500);
      if (!(await page.getByTestId('set-tip').isVisible())) await page.locator('[data-testid=bag-item]:has([data-testid=item-set-mark])').first().click();
      const tip = page.getByTestId('set-tip');
      await expect(tip).toBeVisible();
      const at = `${set} ${w}x${h}`;
      await expect
        .poll(() => tip.evaluate((el) => {
          const top = el.closest('.detail')!.querySelector('.actions')!.getBoundingClientRect().top;
          return Math.max(...[...el.querySelectorAll('.sb-row')].map((r) => r.getBoundingClientRect().bottom)) - top;
        }), { message: `${at}: mốc cuối khuất dưới hàng nút` })
        .toBeLessThanOrEqual(1);
      const m = await tip.evaluate((el) => ({
        rows: el.querySelectorAll('.sb-row').length,
        dots: el.querySelectorAll('.std u').length,
        font: Math.min(...[...el.querySelectorAll('.sb-row, .sb-row *')].map((e) => parseFloat(getComputedStyle(e).fontSize))),
        clip: Math.max(...[...el.querySelectorAll('.sb-row')].map((r) => r.scrollWidth - r.clientWidth)),
        btn: Math.min(...[...el.closest('.detail')!.querySelectorAll('.actions button')].map((b) => b.getBoundingClientRect().height)),
      }));
      expect(m.rows === 6 || (h <= 500 && m.rows >= 1 && m.dots === 6), `${at}: ${m.rows} mốc, ${m.dots} chấm`).toBe(true);
      expect(m.font, at).toBeGreaterThanOrEqual(12);
      expect(m.clip, `${at}: chữ bị cắt ngang`).toBeLessThanOrEqual(1);
      expect(m.btn, at).toBeGreaterThanOrEqual(44);
    }
  }
});
