// K-251229-385: icon chìa ở HUD (ô nhân vật × N) phải đúng hình chìa trên sàn của vùng đang chơi.
import { expect, test } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate } from './helpers';

const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const SHOT = new Set(['forest', 'crystal_mine', 'gear_citadel']);

test.use({ viewport: { width: 667, height: 375 } });

test('HUD: icon chìa trùng icon vật chìa trên map ở mọi vùng', async ({ page }, info) => {
  test.setTimeout(180_000);
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bơ');
  await submitCreate(page);
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
  for (const region of REGIONS) {
    expect(await page.evaluate((r) => window.__mca!.load(`gen:${r}:e2e`, 'ranger', 'seed-1'), region)).toBe(true);
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      const m = window.__mca!.maze() as any;
      const h = window.__mca!.hud() as any;
      const all = (h.children.list as any[]).flatMap((o) => (o.type === 'Container' ? o.list : [o]));
      const hudKeys = all.filter((o) => o.type === 'Image' && o.name === 'hud-key');
      const floor = m.levelView?.keys?.size ? ([...m.levelView.keys.values()][0] as any) : null;
      const id = (i: any) => (i ? `${i.texture.key}#${i.frame.name}#${i.tintTopLeft.toString(16)}` : null);
      return { region: m.world.level.regionId, hud: hudKeys.map(id), floor: id(floor), map: window.__mca!.mapDump()!.keyKind };
    });
    console.log(`${region} · map=${r.floor} · HUD=${JSON.stringify(r.hud)}`);
    expect(r.hud.length).toBeGreaterThanOrEqual(2);
    for (const h of r.hud) expect(h).toBe(`tiles_${region}#key#ffffff`);
    if (r.floor) expect(r.hud[0]).toBe(r.floor);
    if (SHOT.has(region)) await page.screenshot({ path: info.outputPath(`hud-key-${region}.png`) });
  }
});
