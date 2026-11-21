import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Art mới (2026-10-24): chân dung thẻ tài khoản, icon bộ vùng trong balo, clip biến thể kỹ năng + đồ vật hình vọng trong mê cung.
// Chụp ảnh vào test-results/art-*.png để duyệt bằng mắt; kiểm tối thiểu là khung art có trong atlas đã nạp.
test('ART · chân dung tài khoản, icon bộ vùng, FX biến thể, đồ vật hình vọng', async ({ page }) => {
  await newGameByKeyboard(page, 'Thép');
  // Trong mê cung: phát các clip biến thể quanh anh hùng + đặt đồ vật hình vọng để chụp.
  const ok = await page.evaluate(() => {
    const sc = window.__mca!.maze()! as unknown as {
      world: { hero: { pos: { x: number; y: number } }; paused?: boolean };
      fx: Record<string, (...a: unknown[]) => unknown>;
      add: { sprite: (x: number, y: number, k: string, f: string) => { setScale: (n: number) => { setDepth: (n: number) => unknown } } };
      textures: { exists: (k: string) => boolean };
      anims: { exists: (k: string) => boolean };
    };
    const { x, y } = sc.world.hero.pos;
    sc.fx.skillBarrier!({ x1: x - 50, y1: y + 70, x2: x + 50, y2: y + 70, ms: 60000, fx: 'anchor' });
    sc.fx.skillBarrier!({ x1: x - 96, y1: y - 90, x2: x + 96, y2: y - 90, ms: 60000, fx: 'ice' });
    sc.fx.rootOn!({ id: 991, x: x + 150, y: y, radius: 44, ms: 60000 });
    sc.fx.skillCast!('leaf_arrow_1_v', x, y, { x: 1, y: 0 });
    let i = 0;
    for (const f of ['emirror_side/00', 'emirror_crack_side/00', 'shelter_side/03', 'egate_closed_side/00', 'egate_open_side/00', 'dummy_side/00', 'spawner_side/00', 'spawner_off_side/00']) {
      sc.add.sprite(x - 260 + i * 70, y + 200, 'props_echo', f).setScale(0.5).setDepth(100 + y + 200);
      i++;
    }
    return sc.textures.exists('props_echo') && sc.anims.exists('fx_skills.vine_trap_2_v_bind.side');
  });
  expect(ok).toBe(true);
  await page.waitForTimeout(450);
  await page.screenshot({ path: 'test-results/art-fx-a.png' });
  await page.evaluate(() => {
    const sc = window.__mca!.maze()! as unknown as { world: { hero: { pos: { x: number; y: number } } }; fx: Record<string, (...a: unknown[]) => unknown> };
    const { x, y } = sc.world.hero.pos;
    sc.fx.skillZone!({ x: x - 150, y, radius: 96, ms: 400, fx: 'slam' });
    sc.fx.bounceTrail!({ fromX: x - 200, fromY: y - 120, toX: x + 60, toY: y - 150 });
    sc.fx.rootOff!({ id: 991, x: x + 150, y, hit: true });
  });
  await page.waitForTimeout(160);
  await page.screenshot({ path: 'test-results/art-fx-b.png' });

  // Nhận vài món bộ vùng, mở balo.
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const items = ['set_forest_moss_helmet', 'set_mine_crystal_armor', 'set_swamp_mist_gloves', 'set_citadel_gear_boots', 'set_castle_sunmoon_necklace', 'set_forest_moss_belt', 'set_castle_sunmoon_helmet'].map((templateId) => ({
      templateId,
      level: 1,
      rarity: 'legendary' as const,
    }));
    await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId!, requestId: crypto.randomUUID(), items });
    await app.openBase(app.store.get().charId!, 'bag');
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'test-results/art-bag.png' });

  // Thêm 2 người chơi khác nghề/giới → màn chọn người chơi có 3 chân dung.
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.createCharacter({ name: 'Lá', classId: 'ranger', gender: 'female' });
    await app.createCharacter({ name: 'Sao', classId: 'mage', gender: 'male' });
  });
  await page.evaluate(() => window.__mca!.app.switchPlayer());
  await expect(page.getByTestId('account-portrait')).toHaveCount(3);
  await expect(page.locator('[data-testid="account-portrait"] .icon:not(.ph)')).toHaveCount(3);
  await page.screenshot({ path: 'test-results/art-accounts.png' });
});
