import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS } from './helpers';

// HOTFIX 0.7.8 (K-251227-185): tên quái nằm trên thanh máu (trên nhãn Lv). Ảnh: Docs/qa/monster-names/
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 1920, h: 1080 },
];
test.setTimeout(120_000);

type B = { x: number; y: number; width: number; height: number };
type TxtLike = { text: string; visible: boolean; getBounds(): B };
type Sc = { children: { list: TxtLike[] }; scene: { get(k: string): Sc } };
type W = { world: { hero: { pos: { x: number; y: number }; prev: { x: number; y: number } }; enemies: { pos: { x: number; y: number }; alive: boolean; def: { name: string } }[] } };

async function boot(page: Page, v: { w: number; h: number }, levelId: string, seed: string) {
  await page.setViewportSize({ width: v.w, height: v.h });
  await page.addInitScript((s) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify(s));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Kem');
  await page.getByTestId('start').click();
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
  expect(await page.evaluate(([id, sd]) => window.__mca!.load(id, 'guardian', sd), [levelId, seed])).toBe(true);
}

const dump = (page: Page) =>
  page.evaluate(() => {
    const maze = (window.__mca!.hud() as unknown as Sc).scene.get('Maze');
    const w = maze as unknown as W;
    const texts = maze.children.list.filter((t) => typeof t.text === 'string');
    const names = new Set(w.world.enemies.map((e) => e.def.name));
    const vis = texts.filter((t) => t.visible);
    return {
      names: vis.filter((t) => names.has(t.text)).map((t) => ({ text: t.text, b: t.getBounds() })),
      lvs: vis.filter((t) => /^Lv \d+$/.test(t.text)).map((t) => ({ text: t.text, b: t.getBounds() })),
      alive: w.world.enemies.filter((e) => e.alive).map((e) => e.def.name),
      defs: [...names],
    };
  });

for (const v of SIZES) {
  test(`Tên quái trên thanh máu @${v.w}x${v.h}`, async ({ page }) => {
    await boot(page, v, 'gen:forest:name185', 'name185');
    await page.evaluate(() => {
      window.__mca!.god(true);
      const w = (window.__mca!.hud() as unknown as Sc).scene.get('Maze') as unknown as W;
      const e = w.world.enemies.find((x) => x.alive)!;
      w.world.hero.pos = { x: e.pos.x - 70, y: e.pos.y };
      w.world.hero.prev = { ...w.world.hero.pos };
    });
    await page.waitForTimeout(600);
    const d = await dump(page);
    expect(d.names.length, 'có nhãn tên').toBeGreaterThan(0);
    for (const n of d.names) {
      expect(d.alive, 'tên đúng dữ liệu quái sống').toContain(n.text);
      // Lv cùng cột (căn giữa ±4) nằm dưới tên, không chồng; đáy tên ≤ đỉnh nhãn Lv (đứng trên thanh máu).
      const lv = d.lvs.find((l) => Math.abs(l.b.x + l.b.width / 2 - (n.b.x + n.b.width / 2)) <= 4);
      expect(lv, 'có Lv cùng cột').toBeTruthy();
      expect(n.b.y + n.b.height, 'tên không chồng Lv').toBeLessThanOrEqual(lv!.b.y + 2);
      expect(n.b.width, 'tên không quá rộng').toBeLessThan(140);
    }
    await page.screenshot({ path: `Docs/qa/monster-names/names-${v.w}x${v.h}.png` });
    // Quái chết → nhãn tên ẩn.
    await page.evaluate(() => {
      const w = (window.__mca!.hud() as unknown as Sc).scene.get('Maze') as unknown as W;
      for (const e of w.world.enemies) e.alive = false;
    });
    await page.waitForTimeout(1000); // view chết tự huỷ
    await page.evaluate(() => {
      const w = (window.__mca!.hud() as unknown as Sc).scene.get('Maze') as unknown as W;
      w.world.enemies.length = 0; // sim bỏ xác quái
    });
    await page.waitForTimeout(300);
    expect((await dump(page)).names.length, 'quái chết: không nhãn tên').toBe(0);
  });

  test(`Làng không nhãn tên quái @${v.w}x${v.h}`, async ({ page }) => {
    await boot(page, v, 'village', 'name185v');
    await page.waitForTimeout(500);
    const d = await dump(page);
    expect(d.names.length).toBe(0);
    expect(d.lvs.length).toBe(0);
  });
}
