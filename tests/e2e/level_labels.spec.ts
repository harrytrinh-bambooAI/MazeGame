import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS } from './helpers';

// IN-56 (K-251227-144): HUD hiện "Lv N" của màn; mỗi quái có nhãn "Lv N" trên thanh máu. Ảnh: Docs/qa/level-labels/
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 1920, h: 1080 },
];
test.setTimeout(120_000);

type TxtLike = { text: string; visible: boolean; getBounds(): { x: number; y: number; width: number; height: number } };
type Sc = { children: { list: TxtLike[] }; scene: { get(k: string): Sc } };

async function dump(page: Page) {
  return page.evaluate(() => {
    const hud = window.__mca!.hud() as unknown as Sc;
    const maze = hud.scene.get('Maze');
    const lv = (s: Sc) => s.children.list.filter((t) => typeof t.text === 'string' && /^(Quái )?Lv \d+$/.test(t.text) && t.visible).map((t) => ({ text: t.text, b: t.getBounds() }));
    const head = (hud as unknown as { objHead: TxtLike }).objHead.getBounds();
    const w = (maze as unknown as { world: { level: { level: number }; enemies: { level: number; alive: boolean }[] } }).world;
    return {
      hud: lv(hud),
      enemies: lv(maze),
      head,
      mapLevel: w.level.level,
      enemyLevels: w.enemies.filter((e) => e.alive).map((e) => e.level),
      scroll: [document.documentElement.scrollHeight, window.innerHeight],
    };
  });
}

for (const v of SIZES) {
  test(`Lv màn + quái @${v.w}x${v.h}`, async ({ page }) => {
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
    await page.waitForFunction(() => !!window.__mca);
    expect(await page.evaluate(() => window.__mca!.load('gen:forest:lvl56', 'guardian', 'lvl56'))).toBe(true);
    // Đưa anh hùng sát một con quái (bất tử, quái đứng yên) để nó nằm trong tầm nhìn.
    await page.evaluate(() => {
      window.__mca!.god(true);
      const w = (window.__mca!.hud() as unknown as Sc).scene.get('Maze') as unknown as { world: { hero: { pos: { x: number; y: number }; prev: { x: number; y: number } }; enemies: { pos: { x: number; y: number }; alive: boolean }[] } };
      const e = w.world.enemies.find((x) => x.alive)!;
      w.world.hero.pos = { x: e.pos.x - 70, y: e.pos.y };
      w.world.hero.prev = { ...w.world.hero.pos };
    });
    await page.waitForTimeout(600);
    const d = await dump(page);
    // Lv của màn = cấp sim dùng sinh quái.
    expect(d.hud.map((t) => t.text)).toContain(`Quái Lv ${d.mapLevel}`);
    // Mỗi quái sống (đang hiện) có nhãn; số nhãn ≤ số quái, nhãn khớp cấp quái.
    expect(d.enemyLevels.length).toBeGreaterThan(0);
    expect(d.enemies.length).toBeGreaterThan(0);
    for (const t of d.enemies) expect(d.enemyLevels).toContain(Number(t.text.slice(3)));
    // Chữ Lv của màn không đè chữ "MỤC TIÊU".
    const m = d.hud.find((t) => t.text === `Quái Lv ${d.mapLevel}`)!.b;
    expect(m.x).toBeGreaterThanOrEqual(d.head.x + d.head.width - 1);
    expect(d.scroll[0]).toBeLessThanOrEqual(d.scroll[1]);
    await page.screenshot({ path: `Docs/qa/level-labels/lv-${v.w}x${v.h}.png` });
    console.log(v.w, JSON.stringify({ map: d.mapLevel, hud: d.hud.length, enemyLabels: d.enemies.length, enemies: d.enemyLevels.length }));
  });
}
