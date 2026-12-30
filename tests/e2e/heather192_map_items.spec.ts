import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// Heather K-251227-192 · vật nhặt trên map có hình riêng (trước: mọi bước "nhặt" dùng chung thùng chữ thập lime).
// Mỗi vùng: thùng vật tư theo vùng + 1 bước cốt truyện có vật riêng. Chụp gần vật ở 667×375 và 1920×1080. Ảnh: Docs/qa/heather-map-items/e2e.
const OUT = 'Docs/qa/heather-map-items/e2e';
test.setTimeout(120_000);
const CASES: { tag: string; level: string; want: string[] }[] = [
  { tag: 'rung-vattu', level: 'gen:forest:hk192|q=supplies.medium', want: ['supply_crate_forest'] },
  { tag: 'rung-banhxe', level: 'gen:forest:hk192|s=SQ-BUON-01', want: ['pickup_wheel'] },
  { tag: 'mo-vattu', level: 'gen:crystal_mine:hk192|q=supplies.medium', want: ['supply_crate_crystal_mine'] },
  { tag: 'mo-banghi', level: 'gen:crystal_mine:hk192|s=MQ03-04', want: ['pickup_record'] },
  { tag: 'dam-vattu', level: 'gen:mist_swamp:hk192|q=supplies.medium', want: ['supply_crate_mist_swamp'] },
  { tag: 'dam-kienhang', level: 'gen:mist_swamp:hk192|s=SQ-BUON-03', want: ['pickup_parcel'] },
  { tag: 'thanh-vattu', level: 'gen:gear_citadel:hk192|q=supplies.medium', want: ['supply_crate_gear_citadel'] },
  { tag: 'thanh-chitiet', level: 'gen:gear_citadel:hk192|s=MQ07-01', want: ['pickup_part'] },
  { tag: 'laudai-vattu', level: 'gen:sun_moon_castle:hk192|q=supplies.medium', want: ['supply_crate_sun_moon_castle'] },
  { tag: 'laudai-banren', level: 'gen:sun_moon_castle:hk192|s=SQ-REN-05', want: ['pickup_blueprint'] },
];

async function enter(page: Page, level: string) {
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title'); // chờ boot xong: boot đặt screen='title' sau cùng, play sớm bị đè mất 'playing'
  await page.evaluate(async (lv) => {
    const app = window.__mca!.app;
    const ch = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' });
    await app.service.dispatch({ type: 'dev.grant', charId: ch.id, requestId: crypto.randomUUID(), exp: 5_000_000 });
    await app.play(ch.id, lv);
  }, level);
  await page.waitForFunction((lv) => window.__mca?.maze()?.world.level.id === lv, level, { timeout: 30_000 });
  await waitForMaze(page);
  await page.evaluate(() => window.__mca!.god(true)); // chỉ chụp hình vật: không để quái làm hết màn
}

/** Đưa bé tới cạnh vật nhặt đầu tiên (chỉ để chụp), trả về khung đang hiện của mọi vật nhặt. */
async function nearItem(page: Page) {
  return page.evaluate(() => {
    const sc = window.__mca!.maze()! as unknown as {
      world: { questObjects: { id: string; kind: string; tx: number; ty: number }[]; hero: { pos: { x: number; y: number } } };
      levelView: { questImgs: Map<string, { frame: { name: string }; visible: boolean }> };
    };
    const sup = sc.world.questObjects.filter((o) => o.kind === 'supply');
    const s = sup[0]!;
    sc.world.hero.pos = { x: s.tx * 64 + 32 - 70, y: s.ty * 64 + 32 + 10 };
    return sup.map((o) => sc.levelView.questImgs.get(o.id)?.frame.name ?? null);
  });
}

for (const c of CASES) {
  for (const [vw, vh] of [[667, 375], [1920, 1080]] as const) {
    test(`${vw}×${vh} · ${c.tag}`, async ({ page }) => {
      await page.setViewportSize({ width: vw, height: vh });
      await enter(page, c.level);
      const frames = await nearItem(page);
      console.log('HK192', c.tag, vw, JSON.stringify(frames));
      expect(frames.length).toBeGreaterThan(0);
      for (const f of frames) expect(c.want).toContain(f);
      await page.waitForTimeout(900);
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'không cuộn dọc').toBe(true);
      await page.screenshot({ path: `${OUT}/${vw === 667 ? 'm667' : 'w1920'}-${c.tag}.png` });
    });
  }
}
