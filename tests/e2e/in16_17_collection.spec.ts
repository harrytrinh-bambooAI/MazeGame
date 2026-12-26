import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// IN-16/IN-17 (Tommy K-98): Bộ sưu tập gọn + thành tựu cộng thuộc tính. Ảnh: test-results-in16/.
mkdirSync('test-results-in16', { recursive: true });
test.use({ actionTimeout: 20_000, hasTouch: true, isMobile: true });
test.setTimeout(120_000);
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });
    test('Bộ sưu tập: mỗi món hiện cộng gì; mở khoá → Chiến lực tăng; không cuộn dọc', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const before = await app<number>(page, `const id = app.store.get().charId; const v = app.service.view(id); const m = await import('/src/domain/character/power.ts'); return m.characterPower(app.content, v.character, v.items);`);
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { flags: ['item:compass', 'deco:mailbox'] }); await app.openBase(id, 'collection');`);
      await expect(page.getByTestId('coll-sum')).toContainText('+1 Tấn công');
      await expect(page.getByTestId('coll-sum')).toContainText('+4 Mana');
      const items = page.getByTestId('collect-item');
      expect(await items.count()).toBeGreaterThan(3);
      await expect(page.getByTestId('collect-bonus').first()).toContainText('+');
      const after = await app<number>(page, `const id = app.store.get().charId; const v = app.service.view(id); const m = await import('/src/domain/character/power.ts'); return m.characterPower(app.content, v.character, v.items);`);
      expect(after).toBeGreaterThan(before);
      for (const t of ['stamps', 'keep', 'skins', 'decos']) {
        await page.getByTestId(`coll-tab-${t}`).click();
        const over = await page.evaluate(() => {
          const se = document.scrollingElement!;
          const pane = document.querySelector('.collect-pane') as HTMLElement | null;
          return { page: se.scrollHeight > innerHeight + 1, pane: !!pane && pane.scrollHeight > pane.clientHeight + 1 };
        });
        expect(over, `tab ${t}`).toEqual({ page: false, pane: false });
        await page.screenshot({ path: `test-results-in16/coll-${t}-${w}x${h}.png` });
      }
    });
  });
}
