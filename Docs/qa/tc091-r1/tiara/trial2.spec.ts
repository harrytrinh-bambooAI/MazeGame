import { test } from '@playwright/test';
import { newGameByKeyboard } from '../../../../tests/e2e/helpers';
const app = (page: any, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`);
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
test('dò Thử Trí / Thử Lòng không mở', async ({ page }) => {
  test.setTimeout(100_000);
  await newGameByKeyboard(page, 'Bo');
  const id = await app(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); app.content.talents.live = true; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40');`);
  for (const q of ['TL-guardian-20', 'TL-guardian-40', 'TL-guardian-10']) {
    const info = await app(page, `const { storyStatus, missingPrereqs } = await import('/src/domain/story/story.ts'); const c = app.character; const qq = app.content.storyById.get('${q}'); return JSON.stringify({ lv: c.level, minLevel: qq.minLevel, status: storyStatus(app.content, c, qq), prereq: qq.prereq, miss: missingPrereqs(app.content, c, qq).map((x) => x.id) });`).catch((e: Error) => 'ERR ' + e.message.slice(0, 200));
    console.log('STATUS', q, info);
  }
  await app(page, `app.startStory('${id}', 'TL-guardian-20');`);
  await page.waitForTimeout(1200);
  const txt = await page.evaluate(() => document.body.innerText.slice(0, 300));
  console.log('MÀN SAU startStory 20:', JSON.stringify(txt));
  await page.screenshot({ path: `${process.cwd()}/Docs/qa/tc091-r1/tiara/shots/10-startStory-20-667x375.png` });
});
