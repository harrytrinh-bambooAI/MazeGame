import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// HOTFIX IN-34 (K-251227-148): xong màn cốt truyện chính → x/y tăng → "Chơi tiếp" vào đúng màn cốt truyện kế.
const OUT = 'Docs/qa/in34-hotfix';
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 1920, h: 1080 },
];

async function finishStage(page: Page, id: string) {
  await page.evaluate((q) => {
    const app = window.__mca!.app;
    const c = app.character!;
    void app.play(app.store.get().charId!, app.storyLevelId(app.content.storyById.get(q)!));
    void c;
  }, id);
  await page.waitForFunction((q) => window.__mca?.maze()?.world.level.id.endsWith(`|s=${q}`), id);
  await page.evaluate(() => {
    window.__mca!.god(true);
    window.__mca!.autoplay(true);
    window.__mca!.speed(12);
  });
  await page.waitForFunction((q) => !!window.__mca!.app.character!.flags[`story:${q}`], id, { timeout: 200_000 });
}

for (const s of SIZES) {
  test(`IN34 · xong MQ01-01 → x/y 1/8 → Chơi tiếp vào MQ01-02 · ${s.w}x${s.h}`, async ({ page }) => {
    test.setTimeout(580_000);
    await page.setViewportSize({ width: s.w, height: s.h });
    await newGameByKeyboard(page, 'Hotfix');
    const before = await page.evaluate(() => window.__mca!.app.character!.level);
    void before;
    console.log('T start', Date.now());
    await finishStage(page, 'MQ01-01');
    console.log('T flag', Date.now());
    // đóng thoại kết thúc nếu có rồi đợi màn thắng
    for (let i = 0; i < 20 && !(await page.getByTestId('victory').isVisible()); i++) {
      if (await page.getByTestId('story-dialog').isVisible()) await page.getByTestId('story-next').click();
      else await page.waitForTimeout(500);
    }
    await expect(page.getByTestId('victory')).toBeVisible({ timeout: 60_000 });
    await page.evaluate(() => { window.__mca!.autoplay(false); window.__mca!.speed(1); });
    console.log('T victory', Date.now());
    const prog = await page.getByTestId('victory-progress').textContent({ timeout: 3000 }).catch(() => null);
    console.log('PROGRESS_TEXT', prog);
    await page.screenshot({ path: `${OUT}/victory-${s.w}x${s.h}.png` });
    console.log('PROG_FLAGS', JSON.stringify(await page.evaluate(() => { const a = window.__mca!.app; const f = a.character!.flags; return { mq0101: !!f['story:MQ01-01'], mq0102: !!f['story:MQ01-02'], level: window.__mca!.maze()?.world.level.id }; })));
    expect(prog).toContain('Đã hoàn thành');
    expect(prog).toContain('1/8');
    for (let i = 0; i < 6 && (await page.getByTestId('story-dialog').isVisible().catch(() => false)); i++) await page.getByTestId('story-next').click();
    await page.getByTestId('new-maze').click();
    // Chơi tiếp → hội thoại nhận MQ01-02 rồi vào màn cốt truyện kế
    for (let i = 0; i < 12 && (await page.getByTestId('story-dialog').isVisible().catch(() => false)); i++) await page.getByTestId('story-next').click();
    await page.waitForFunction(() => /\|s=MQ01-02$/.test(window.__mca?.maze()?.world.level.id ?? ''), null, { timeout: 30_000 });
    await page.waitForTimeout(800);
    const stage = await page.evaluate(() => (window.__mca!.hud() as unknown as { children: { list: { getData?: (k: string) => unknown; text?: string }[] } }).children.list.find((o) => o.getData?.('testid') === 'hud-stage')?.text ?? null);
    console.log('HUD_STAGE', stage);
    expect(stage).toMatch(/2\/8/);
    await page.screenshot({ path: `${OUT}/hud-mq02-${s.w}x${s.h}.png` });
  });
}
