import { expect, test } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate, waitForMaze } from './helpers';

// B-K-251229-350: 2 quái đứng sát nhau → nhãn tên/Lv không được chồng chữ. Ảnh: tests-out (tạm), chép tay vào h350shots.
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
test.setTimeout(120_000);

type TxtLike = { text: string; visible: boolean; getBounds(): { x: number; y: number; width: number; height: number } };
type Sc = { children: { list: TxtLike[] }; scene: { get(k: string): Sc } };

for (const v of SIZES) {
  test(`nhãn quái không chồng @${v.w}x${v.h}`, async ({ page }) => {
    await page.setViewportSize({ width: v.w, height: v.h });
    await page.addInitScript((s) => {
      localStorage.setItem('mca.settings.v1', JSON.stringify(s));
      localStorage.setItem('mca.partyGuide.seen', '1');
    }, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
    await page.goto('/?res=1');
    await expect(page.getByTestId('register-name')).toBeVisible();
    await page.getByTestId('register-name').click();
    await page.keyboard.type('Kem');
    await submitCreate(page, 'click');
    await waitForMaze(page); // chờ màn đầu dựng xong rồi mới nạp màn thử (màn tạo hai bước vào trận chậm hơn một nhịp)
    await page.waitForFunction(() => !!window.__mca);
    expect(await page.evaluate(() => window.__mca!.load('gen:forest:lvl56', 'guardian', 'lvl56'))).toBe(true);
    await page.evaluate(() => {
      window.__mca!.god(true);
      const m = (window.__mca!.hud() as unknown as Sc).scene.get('Maze') as unknown as {
        world: { hero: { pos: { x: number; y: number }; prev: { x: number; y: number } }; enemies: { pos: { x: number; y: number }; prev: { x: number; y: number }; alive: boolean }[] };
      };
      const [a, b] = m.world.enemies.filter((x) => x.alive);
      b.pos = { x: a.pos.x + 24, y: a.pos.y + 4 };
      b.prev = { ...b.pos };
      m.world.hero.pos = { x: a.pos.x - 70, y: a.pos.y };
      m.world.hero.prev = { ...m.world.hero.pos };
    });
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const m = (window.__mca!.hud() as unknown as Sc).scene.get('Maze') as unknown as Sc & { world: { enemies: { def: { name: string }; alive: boolean }[] } };
      const names = new Set(m.world.enemies.filter((e) => e.alive).map((e) => e.def.name));
      const t = m.children.list.filter((x) => typeof x.text === 'string' && x.visible && (/^Lv \d+$/.test(x.text) || names.has(x.text))).map((x) => ({ text: x.text, b: x.getBounds() }));
      let overlaps = 0;
      for (let i = 0; i < t.length; i++)
        for (let j = i + 1; j < t.length; j++) {
          const p = t[i].b, q = t[j].b;
          // dung sai 3px: nhãn Lv và tên của CÙNG một quái gối nhau ~1px (viền chữ), không tính
          if (Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x) > 3 && Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y) > 3) overlaps++;
        }
      return { n: t.length, overlaps };
    });
    await page.screenshot({ path: `/Users/harry/.claude/jobs/51cfd598/tmp/h350shots/${process.env.SHOT ?? 'before'}-${v.w}x${v.h}.png` });
    expect(r.n).toBeGreaterThanOrEqual(2);
    expect(r.overlaps).toBe(0);
  });
}
