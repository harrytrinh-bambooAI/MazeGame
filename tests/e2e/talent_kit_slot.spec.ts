import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251229-330 · BUG-T091-1 (AC-091-11-1, 12-5 bước 3): chiêu lớn T4 có trong Balo → Sách → Kho chiêu và gắn được vào ô qua giao diện.
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const LANE: Record<string, string> = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong' };

for (const sz of SIZES) {
  test.describe(`${sz.w}x${sz.h}`, () => {
    test.use({ viewport: { width: sz.w, height: sz.h }, hasTouch: true });
    test(`gắn chiêu lớn T4 vào ô 2 qua Balo (Hộ vệ cấp 40)`, async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const flags = [0, 10, 20, 30, 40].slice(1).map((l) => `story:TL-guardian-${l}`).concat([1, 2, 3, 4].map((t) => `tal:guardian:${LANE.guardian}.t${t}`));
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = true; return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await page.getByTestId('book-sub-kit').click().catch(() => {});
      const sk = page.getByTestId('kit-skill-tal_khien_day_len_t4');
      await expect(sk).toBeVisible();
      await sk.click();
      await expect(page.getByTestId('kit-book')).toHaveCount(0); // chiêu lớn không có bậc sách
      await page.getByTestId('kit-slot-2').click();
      await expect(page.getByTestId('kit-slot-2')).toHaveAttribute('data-skill', 'tal_khien_day_len_t4');
      const slots = await app<(string | null)[]>(page, `const c = app.service.view('${id}').character; return [1,2,3].map((n) => Object.keys(c.flags).find((f) => f.startsWith('kitslot:' + n + ':'))?.split(':').slice(2).join(':') ?? null);`);
      expect(slots[1]).toBe('tal_khien_day_len_t4');
    });
  });
}
