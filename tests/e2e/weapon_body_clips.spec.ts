import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// Hank K-251227-159: Bơ (Xạ thủ) cầm Pháo / Nỏ dùng clip thân riêng (đứng / chạy / bắn).
test.use({ viewport: { width: 667, height: 375 } });
test.setTimeout(240_000); // sim chạy theo khung hình thật: máy tải nặng 90 s không đủ cho 2 vũ khí × (đứng, chạy, bắn)

const seenClips = (page: Page) => page.evaluate(`[...window.__seen]`) as Promise<string[]>;

async function setup(page: Page, weapon: string) {
  await page.evaluate(`(() => { const a = window.__mca.app; const m = window.__mca.maze(); const w = m.world;
    w.hero.weapon = '${weapon}'; w.hero.state === 'attack' && w.hero.setState('idle', w.time); w.hero.hp = w.hero.maxHp;
    window.__seen = new Set(); window.__w = '${weapon}';
    if (!window.__hooked) { window.__hooked = true; m.events.on('postupdate', () => { m.world.hero.weapon = window.__w; for (const o of m.children.list) { const k = o.anims && o.anims.currentAnim && o.anims.currentAnim.key; if (k && /^ranger_[mf]\\./.test(k)) window.__seen.add(k.replace(/^ranger_[mf]\\./, '')); } }); } })()`);
}
const wait = async (page: Page, ms: number) => {
  const t0 = (await page.evaluate(`window.__mca.maze().world.time`)) as number;
  await page.waitForFunction(`window.__mca.maze().world.time >= ${t0 + ms}`, null, { timeout: 40_000 });
};

test('Bơ cầm Pháo và Nỏ: đứng / chạy / bắn dùng clip thân mới', async ({ page }) => {
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title'); // chờ boot xong: boot đặt screen='title' sau cùng, play sớm bị đè mất 'playing'
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const ch = await app.createCharacter({ name: 'Bo', classId: 'ranger', gender: 'male' });
    await app.play(ch.id, 'gen:forest:wbc-e2e');
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:wbc-e2e');
  await waitForMaze(page);
  for (const [weapon, key] of [['beam_cannon', 'cannon'], ['crossbow', 'crossbow']] as const) {
    await setup(page, weapon);
    await wait(page, 400);
    expect(await seenClips(page), `${weapon} đứng`).toEqual(expect.arrayContaining([expect.stringMatching(new RegExp(`^idle_${key}\\.`))]));
    await page.screenshot({ path: `Docs/qa/weapon-body-clips/${key}-idle.png` });
    await page.keyboard.down('d');
    await wait(page, 500);
    await page.screenshot({ path: `Docs/qa/weapon-body-clips/${key}-run.png` });
    await page.keyboard.up('d');
    expect(await seenClips(page), `${weapon} chạy`).toEqual(expect.arrayContaining([expect.stringMatching(new RegExp(`^run_${key}\\.`))]));
    await page.keyboard.press('j');
    await wait(page, 90);
    await page.screenshot({ path: `Docs/qa/weapon-body-clips/${key}-attack.png` });
    await wait(page, 600);
    expect(await seenClips(page), `${weapon} bắn`).toEqual(expect.arrayContaining([expect.stringMatching(new RegExp(`^attack_${key}\\.`))]));
  }
});
