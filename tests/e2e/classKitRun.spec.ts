import { expect, test } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// K-251227-117 · June: chiêu mốc ra được trong game thật — 3 chiêu đại diện mỗi nghề (cấp 50), gắn vào ô 1/2/3, bấm K / L / Space.
// Hiệu ứng chi tiết kiểm ở src/sim/classKitRun.test.ts; ở đây chỉ chắc: đúng chiêu gắn phím, ra chiêu, trừ mana, có hồi chiêu, không lỗi trang.
const CASES: { cls: 'guardian' | 'mage' | 'ranger'; ids: string[] }[] = [
  { cls: 'guardian', ids: ['kit_guardian_kim_10', 'kit_guardian_kim_20', 'kit_guardian_tho_40'] },
  { cls: 'mage', ids: ['kit_mage_lua_10', 'kit_mage_bang_30', 'kit_mage_set_50'] },
  { cls: 'ranger', ids: ['kit_ranger_thucvat_10', 'kit_ranger_gio_20', 'kit_ranger_thucvat_30'] },
];

for (const { cls, ids } of CASES) {
  test(`KIT-SK e2e đại diện ${cls}: ${ids.join(', ')}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title'); // chờ boot xong: boot đặt screen='title' sau cùng, play sớm bị đè mất 'playing'
    await page.evaluate(
      async ([c, list]) => {
        const app = window.__mca!.app;
        const ch = await app.createCharacter({ name: c as string, classId: c as 'mage', gender: 'female' });
        await app.service.dispatch({ type: 'dev.grant', charId: ch.id, requestId: crypto.randomUUID(), exp: 50_000_000 });
        for (let i = 0; i < 3; i++) await app.service.dispatch({ type: 'kit.setSlot', charId: ch.id, slot: i + 1, skillId: (list as string[])[i]!, requestId: crypto.randomUUID() } as never);
        await app.play(ch.id, 'gen:forest:cls-e2e');
      },
      [cls, ids] as [string, string[]],
    );
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:cls-e2e');
    await waitForMaze(page);
    const loaded = await page.evaluate(() => {
      const w = window.__mca!.maze()!.world;
      w.hero.mana = 9999;
      return { K: w.hero.skills.K?.id, L: w.hero.skills.L?.id, SPACE: w.hero.skills.SPACE?.id, level: w.heroes[0]!.maxHp > 0 };
    });
    expect([loaded.K, loaded.L, loaded.SPACE]).toEqual(ids);
    for (const [key, code, i] of [['K', 'KeyK', 0], ['L', 'KeyL', 1], ['SPACE', 'Space', 2]] as const) {
      const before = await page.evaluate(() => {
        const w = window.__mca!.maze()!.world;
        w.hero.mana = 9999;
        return { mana: w.hero.mana, t: w.time };
      });
      await page.keyboard.press(code);
      await page.waitForFunction((t) => window.__mca!.maze()!.world.time >= t + 1500, before.t, { timeout: 30_000 }); // chờ theo giờ trong game (máy chậm thì khung hình ít)
      const after = await page.evaluate((k) => {
        const w = window.__mca!.maze()!.world;
        return { cd: w.hero.cooldownUntil[k as 'K'] ?? 0, mana: w.hero.mana, t: w.time };
      }, key);
      expect(after.cd, `${ids[i]} (${key}) có hồi chiêu`).toBeGreaterThan(before.t);
      expect(after.mana, `${ids[i]} (${key}) trừ mana`).toBeLessThan(before.mana);
    }
    await page.screenshot({ path: `test-results/kit-run-${cls}.png` });
    expect(errors).toEqual([]);
  });
}
