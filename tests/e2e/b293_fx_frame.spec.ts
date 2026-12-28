import { devices, expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-293: FX chiêu không bao giờ vẽ bằng hình thay / clip của chiêu khác. Thiếu clip → không vẽ (khung sau thử lại).
// Chạy hai hồ sơ iPhone 12 và iPhone 14 của Playwright; sau khi đổi vùng (làng → rừng) kết quả phải như nhau.
test.setTimeout(150_000);
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

for (const name of ['iPhone 12', 'iPhone 14'] as const) {
  test.describe(name, () => {
    test(`${name}: sau khi đổi vùng, FX chiêu thiếu clip không vẽ hình thay`, async ({ browser }) => {
      const { defaultBrowserType: _t, ...dev } = devices[name];
      const ctx = await browser.newContext({ ...dev, hasTouch: true });
      const page = await ctx.newPage();
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, 'return app.store.get().charId;');
      await app(page, `await app.enterVillage('${id}');`);
      await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true);
      await app(page, `await app.play('${id}', 'forest_01');`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'forest_01');
      const r = await page.evaluate(() => {
        const m = window.__mca!.maze() as unknown as {
          scene: { anims: { exists(k: string): boolean; remove(k: string): void } };
          fx: { bounceTrail(e: object): void; syncHeroShots(l: object[], a: number): void; shots: Map<number, { texture: { key: string } }> };
          children: { list: { anims?: { currentAnim?: { key: string } | null }; texture?: { key: string } }[] };
        };
        const sc = m as unknown as { anims: { exists(k: string): boolean; remove(k: string): void }; children: { list: { anims?: { currentAnim?: { key: string } | null } }[] } };
        const own = 'fx_skills.kit_mage_set_20.side';
        sc.anims.remove(own); // clip riêng của Sét Chuỗi chưa có
        const before = sc.children.list.length;
        m.fx.bounceTrail({ fromX: 100, fromY: 100, toX: 200, toY: 100, fx: 'light_orb_big' });
        const trailSprites = sc.children.list.filter((c) => c.anims?.currentAnim?.key === 'fx_skills.fireball_1_v.side').length;
        // đạn anh hùng với fx không có clip ở bất kỳ atlas nào
        m.fx.syncHeroShots([{ id: 99991, fx: 'khong_co_clip', radius: 5, ownerSeat: 0, prev: { x: 0, y: 0 }, pos: { x: 1, y: 1 }, vel: { x: 1, y: 0 } }], 0);
        const dots = [...m.fx.shots.values()].filter((s) => s.texture.key === 'ph_dot').length;
        return { added: sc.children.list.length - before, trailSprites, dots, shots: m.fx.shots.size };
      });
      expect(r.trailSprites, 'không mượn vệt lửa fireball_1_v cho Sét Chuỗi').toBe(0);
      expect(r.dots, 'không vẽ chấm vàng thay đạn').toBe(0);
      expect(r.shots).toBe(0);
      await ctx.close();
    });
  });
}
