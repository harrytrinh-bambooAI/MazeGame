// K-251231-841 (Helen) · TC-098-NM-8 (cấp 9, 3 vũ khí mỗi nghề) và NM-10 (chơi liền MQ01-01 → 04 bằng bot, chỉ số thật).
// Chạy: PW_PORT=5383 npx playwright test --project=chromium --workers=1 tests/e2e/k841/nm.spec.ts
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from '../helpers';

/* eslint-disable @typescript-eslint/no-explicit-any */
const CLASSES = [
  { flag: 'cls2', head: 'head-assassin', id: 'wind_dash_intro', weapons: ['dagger', 'shuriken', 'claw'] },
  { flag: 'cls3', head: 'head-alchemist', id: 'sleep_bubble_intro', weapons: ['flask', 'bubbler', 'cauldron'] },
];

async function start(page: Page, c: (typeof CLASSES)[number]) {
  await skipTutorials(page);
  await page.goto(`/?res=1&${c.flag}`);
  await page.locator('.class-card', { has: page.getByTestId(c.head) }).click({ timeout: 60_000 });
  await page.getByTestId('register-name').fill('Bong');
  await page.getByTestId('start').click();
  await waitForMaze(page);
}

for (const c of CLASSES) {
  test(`TC-098-NM-8 · ${c.id} · cấp 9 đủ vũ khí`, async ({ page }) => {
    test.setTimeout(600_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await start(page, c);
    await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('level 9'); })()`);
    for (const weapon of c.weapons) {
      await page.evaluate(async (weapon) => {
        const app = (window as any).__mca.app;
        const t = [...app.content.itemTemplates.values()].find((x: any) => x.weaponType === weapon && !x.questOnly && x.minLevel <= 9);
        await app.cmd('cheat.apply', { ops: [{ op: 'item', templateId: t.id, level: 9, rarity: app.content.rarities[0].id, count: 1 }] });
        const charId = app.store.get().charId;
        const s = JSON.parse(await app.service.exportCharacter(charId));
        const item = s.items.filter((i: any) => i.templateId === t.id).pop();
        await app.cmd('item.equip', { itemId: item.id });
        await app.play(charId, `gen:forest:${weapon}|s=MQ01-03`);
      }, weapon);
      await page.waitForFunction((w) => { const m = (window as any).__mca.maze(); return m?.world.level.id.includes(`:${w}|`) && m.world.hero.weapon === w; }, weapon, { timeout: 90_000 });
      await page.waitForTimeout(1500);
      const snap = () => page.evaluate(() => { const w = (window as any).__mca.maze().world; const h = w.hero; return { K: h.skills.K?.id, L: h.skills.L?.id ?? null, SPACE: h.skills.SPACE?.id ?? null, mana: h.mana, cd: { ...h.cooldownUntil }, time: w.time, cost: h.skills.K?.manaCost, cdMs: h.skills.K?.cooldownMs, progress: w.quests.find((q: any) => q.templateId === 'st_skill')?.progress }; });
      const press = async (k: string) => { await page.keyboard.down(k); await page.waitForTimeout(250); await page.keyboard.up(k); await page.waitForTimeout(400); };
      const a = await snap();
      await press('l');
      await press('Space');
      const b = await snap();
      await page.evaluate(() => { const w = (window as any).__mca.maze().world; const d = w.drainEvents.bind(w); (window as any).__casts = []; w.drainEvents = () => { const ev = d(); for (const e of ev) if (e.type === 'skillCast') (window as any).__casts.push(e.skillId); return ev; }; });
      await press('k');
      await page.waitForFunction(() => (window as any).__mca.maze().world.quests.find((q: any) => q.templateId === 'st_skill').progress === 1, null, { timeout: 20_000 });
      const d = await snap();
      const casts = await page.evaluate(() => (window as any).__casts);
      const cdLeft = Math.round((d.cd.K ?? 0) - b.time);
      console.log('NM8', JSON.stringify({ weapon, K: a.K, L: a.L, SPACE: a.SPACE, casts, manaBefore: b.mana, manaAfter: d.mana, cost: d.cost, cdMs: d.cdMs, cdLeft, lspaceCd: b.cd }));
      await page.screenshot({ path: `test-results/k841-nm8-${weapon}.png` });
      expect(a.K).toBe(c.id);
      expect([a.L, a.SPACE]).toEqual([null, null]);
      expect([b.cd.L ?? 0, b.cd.SPACE ?? 0]).toEqual([0, 0]);
      expect(casts).toEqual([c.id]);
      expect([d.cost, d.cdMs]).toEqual([12, 3500]);
    }
    expect(errors).toEqual([]);
  });

  test(`TC-098-NM-10 · ${c.id} · chơi liền MQ01-01 → 04`, async ({ page }) => {
    test.setTimeout(860_000);
    await page.setViewportSize({ width: 667, height: 375 });
    const errors: string[] = [];
    page.on('pageerror', (e) => (errors.push(String(e)), console.log('PAGEERR', new Date().toISOString(), String(e.stack).split('\n').slice(0, 9).join(' | '))));
    await start(page, c);
    await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('level 3'); app.updateSettings({ cheats: false }); })()`);
    for (const q of ['MQ01-01', 'MQ01-02', 'MQ01-03', 'MQ01-04']) {
      const t0 = Date.now();
      const pre = await page.evaluate((q) => { const app = (window as any).__mca.app; const ch = app.character; app.startStory(ch.id, q); return { level: ch.level, dialogue: !!app.store.get().dialogue }; }, q);
      expect(pre.dialogue, `mở được ${q} ở cấp ${pre.level}`).toBe(true);
      await page.evaluate(() => (window as any).__mca.app.closeDialogue());
      await page.waitForFunction((q) => (window as any).__mca.maze()?.world.level.id.endsWith(`|s=${q}`), q, { timeout: 90_000 });
      let last = '';
      let done = false;
      while (!done && Date.now() - t0 < 420_000) {
        const s = await page.evaluate((q) => {
          const t = (window as any).__mca;
          const app = t.app;
          const st = app.store.get();
          if (st.dialogue) {
            if (st.dialogue.choices?.length) (document.querySelector('[data-testid^="dialogue-choice"], .dialogue .choice, .dlg-choice') as HTMLElement | null)?.click();
            if (app.store.get().dialogue && !st.dialogue.choices?.length) app.closeDialogue();
            else if (st.dialogue.choices?.length) void app.storyComplete(q, app.content.storyById.get(q).grants.chest.options[0]).then(() => app.store.set({ dialogue: null }));
          }
          const m = t.maze();
          if (m && m.world.level.id.endsWith(`|s=${q}`)) {
            t.autoplay(true);
            t.speed(4);
          }
          return { done: !!app.character?.flags[`story:${q}`], screen: st.screen, info: m ? JSON.stringify({ q: m.world.quests.map((x: any) => `${x.templateId}:${x.progress}`), hp: Math.round(m.world.hero.hp), t: Math.round(m.world.time / 1000) }) : '' };
        }, q);
        done = s.done;
        last = `${s.screen} ${s.info || last}`;
        if (!done) await page.waitForTimeout(2000);
      }
      console.log('NM10', c.id, q, JSON.stringify({ done, levelBefore: pre.level, sec: Math.round((Date.now() - t0) / 1000), last }));
      await page.screenshot({ path: `test-results/k841-nm10-${c.id}-${q}.png` });
      expect(done, `${q} xong`).toBe(true);
      await page.waitForTimeout(3000);
      await page.evaluate(() => { const app = (window as any).__mca.app; (window as any).__mca.autoplay(false); while (app.store.get().dialogue) app.closeDialogue(); });
    }
    const end = await page.evaluate(() => { const app = (window as any).__mca.app; const q = app.content.storyById; return { level: app.character.level, flags: Object.keys(app.character.flags).filter((f) => f.startsWith('story:')), next: q.get('MQ02-01')?.id ?? null }; });
    console.log('NM10-END', c.id, JSON.stringify(end));
    expect(errors).toEqual([]);
  });
}
