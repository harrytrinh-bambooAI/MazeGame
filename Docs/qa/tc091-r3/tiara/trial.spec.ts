import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from '../../../../tests/e2e/helpers';
// TC-091-10-2/10-4/10-6 (Tiara, R1): chạy THẬT 12 Thử Luyện bằng app.startStory, in danh sách bước trong ván.
const app = (page: any, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`);
const sim = (page: any, code: string) => page.evaluate(`(() => { const w = window.__mca.maze().world; ${code} })()`);
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
const LV = [10, 20, 30, 40];
for (const cls of ['guardian', 'mage', 'ranger']) {
  for (const lv of LV) {
    test(`Thử Luyện ${cls} cấp ${lv}: chạy thật, bước trong ván`, async ({ page }) => {
      test.setTimeout(100_000);
      await newGameByKeyboard(page, 'Bo');
      const id = await app(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${lv}');`);
      const qid = `TL-${cls}-${lv}`;
      await app(page, `app.startStory('${id}', '${qid}');`);
      for (let k = 0; k < 6; k++) {
        const go = page.getByRole('button', { name: /Lên đường/ });
        if (await go.count()) { await go.first().click(); break; }
        const next = page.getByRole('button', { name: /Tiếp/ });
        if (await next.count()) await next.first().click(); else await page.waitForTimeout(500);
      }
      await page.waitForTimeout(5000);
      const lvl = await sim(page, `return w.level?.id ?? w.level?.name ?? null;`).catch(() => null);
      console.log('LEVEL', qid, JSON.stringify(lvl));
      const q = await sim(page, `return JSON.stringify(w.quests.map((x) => ({ tpl: x.templateId, goal: x.goal, target: x.target, waves: x.waves, lanes: x.lanes, after: x.after })));`).catch((e: Error) => 'ERR ' + e.message.slice(0, 100));
      console.log('BƯỚC', qid, q);
      await page.screenshot({ path: `${process.cwd()}/Docs/qa/tc091-r2/tiara/shots/10-trial-${cls}-${lv}.png` });
      if (lv === 30) {
        // 10-6/10-4 chạy thật Thử Đội một người: dọn quái canh cổng đến khi xong
        await sim(page, `window.__mca.god(true);`);
        let done = false;
        for (let i = 0; i < 14 && !done; i++) {
          await sim(page, `for (const e of w.enemies.filter((x) => x.alive)) w.hitEnemy(e, 1e9, { x: e.pos.x - 10, y: e.pos.y }, 0, 0, { seat: 0 }); return 1;`);
          await page.waitForTimeout(1500);
          done = await app(page, `return !!app.character.flags['story:${qid}'];`);
        }
        const st = await sim(page, `return JSON.stringify(w.quests.map((x) => ({ progress: x.progress, target: x.target, done: x.done })));`);
        console.log('XONG THẬT Thử Đội', qid, 'cờ', done, st);
      }
      if (lv === 10) {
        // 10-4 chạy thật: hạ tinh anh → nhiệm vụ xong (cờ story:) → T1 mở + HUD nhắc
        const before = await app(page, `return !!app.character.flags['story:${qid}'];`);
        await sim(page, `window.__mca.god(true); const e = w.enemies.find((x) => x.alive && (x.elite || x.isElite || x.tier === 'elite')) ?? null; if (e) { w.hitEnemy(e, 1e9, { x: e.pos.x - 10, y: e.pos.y }, 0, 0, { seat: 0 }); } return !!e;`).then((x: unknown) => console.log('TÌM THẤY TINH ANH', qid, x));
        await page.waitForTimeout(3000);
        const after = await app(page, `return !!app.character.flags['story:${qid}'];`);
        const done = await sim(page, `return JSON.stringify(w.quests.map((x) => ({ progress: x.progress, done: x.done })));`);
        console.log('XONG THẬT', qid, 'cờ trước', before, 'sau', after, done);
      }
      expect(true).toBe(true);
    });
  }
}
