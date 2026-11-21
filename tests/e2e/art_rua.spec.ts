import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Rùa Long Khó: huy hiệu mặt trời/trăng + nhuốm mai + clip swap; hình nhân 4 hướng. Chụp test-results/art-rua-*.png để duyệt bằng mắt.
test('ART · Rùa Long Khó (ngày/đêm) + hình nhân 4 hướng', async ({ page }) => {
  await newGameByKeyboard(page, 'Thép');
  const ok = await page.evaluate(() => {
    const sc = window.__mca!.maze()! as unknown as {
      world: any;
      add: any;
      textures: { exists: (k: string) => boolean };
      anims: { exists: (k: string) => boolean };
    };
    const w = sc.world;
    w.level.quests = [{ difficulty: 'hard' }];
    let night = false;
    Object.defineProperty(w, 'nightNow', { get: () => night });
    (window as any).__setNight = (v: boolean) => (night = v);
    const tx = Math.floor(w.hero.pos.x / 64);
    const ty = Math.floor(w.hero.pos.y / 64);
    const free = (x: number, y: number) => !w.grid.isSolid(x, y);
    let n = 0;
    for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [3, 1], [-3, -1]] as const) {
      if (n >= 2 || !free(tx + dx, ty + dy)) continue;
      const e = w.spawnEnemy('long_khien', tx + dx, ty + dy);
      e.freezeUntil = 1e12;
      e.shieldOpenUntil = 0;
      n++;
    }
    const { x, y } = w.hero.pos;
    let i = 0;
    for (const f of ['dummy_side/00', 'dummy_up_side/00', 'dummy_right_side/00']) {
      sc.add.sprite(x - 100 + i * 80, y + 150, 'props_echo', f).setScale(0.5).setDepth(1000);
      i++;
    }
    sc.add.sprite(x + 200, y + 150, 'props_echo', 'dummy_right_side/01').setScale(0.5).setFlipX(true).setDepth(1000);
    return n > 0 && sc.textures.exists('fx_enemies') && sc.anims.exists('fx_enemies.badge_sun.side') && sc.anims.exists('fx_enemies.swap.side');
  });
  expect(ok).toBe(true);
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/art-rua-day.png' });
  await page.evaluate(() => (window as any).__setNight(true));
  await page.waitForTimeout(150);
  await page.screenshot({ path: 'test-results/art-rua-swap.png' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'test-results/art-rua-night.png' });
});
