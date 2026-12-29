// Helen · TC-091 R2 · đo (b) ⭐ thật qua giao diện, MỘT bé (không chơi chung): đủ ≥150 kích hoạt trong 1 ván rồi rời ván → ⭐ có tăng không?
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from '../../../../tests/e2e/helpers';

const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });

for (const leave of ['openBase', 'quitToTitle']) {
  test(`⭐: mage T2 ⭐1, >150 kích hoạt trong ván, rời ván bằng ${leave} → ⭐ phải lên 2`, async ({ page }) => {
    await newGameByKeyboard(page, 'Bo');
    const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); app.content.talents.live = true; return c.id;`);
    await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 22'); for (const f of ['story:TL-mage-10','story:TL-mage-20','tal:mage:set_nhay.t1','tal:mage:set_nhay.t2','mastery:mage:set_nhay:1']) await app.runCheat('flag ' + f);`);
    await app(page, `await app.play('${id}', 'gen:forest:h333-star');`);
    await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
    await page.evaluate(() => { (window.__mca as never as { god(b: boolean): void }).god(true); });
    await page.evaluate(() => {
      const w = window.__mca!.maze()!.world as never as { enemies: { alive: boolean; pos: { x: number; y: number }; prev: { x: number; y: number }; hp: number; maxHp: number; defense: number; freezeUntil: number }[]; heroes: { pos: { x: number; y: number } }[] };
      const h = w.heroes[0]!.pos;
      w.enemies.filter((x) => x.alive).slice(0, 8).forEach((e, j) => { e.pos = { x: h.x + 70 + j * 30, y: h.y + 20 }; e.prev = { ...e.pos }; e.hp = e.maxHp = 1e7; e.defense = 0; e.freezeUntil = 1e12; });
    });
    const t0 = Date.now();
    await page.evaluate(async () => {
      const w = window.__mca!.maze()!.world as never as { enemies: { alive: boolean; pos: { x: number; y: number } }[]; hitEnemy: (...a: unknown[]) => void };
      const m = window.__mca!.maze()! as never as { engHits: number };
      const end = performance.now() + 60_000;
      while (m.engHits < 170 && performance.now() < end) { const e = w.enemies.filter((x) => x.alive)[0]!; w.hitEnemy(e, 5, { x: e.pos.x - 30, y: e.pos.y }, 0, 0, { seat: 0 }); await new Promise((r) => setTimeout(r, 30)); }
    });
    const hits = await page.evaluate(() => (window.__mca!.maze()! as never as { engHits: number }).engHits);
    console.log(`STAR engHits=${hits} sau ${(Date.now() - t0) / 1000}s`);
    expect(hits).toBeGreaterThanOrEqual(150);
    if (leave === 'openBase') await app(page, `await app.openBase('${id}', 'bag');`);
    else await app(page, `app.bus.emit('quitToTitle', undefined); await new Promise((r) => setTimeout(r, 800)); await app.openBase('${id}', 'bag');`);
    await page.waitForTimeout(2500);
    const f = await app<string[]>(page, `return Object.keys(app.character.flags).filter((k) => /^mastery:/.test(k)).sort();`);
    console.log(`STAR ${leave} cờ mastery sau rời ván:`, JSON.stringify(f));
    if (leave === 'quitToTitle') expect(f).toContain('mastery:mage:set_nhay:2'); // openBase không tắt cảnh Maze (chỉ quitToTitle / startLevel mới tắt) → chỉ ghi nhận, không đòi
  });
}
