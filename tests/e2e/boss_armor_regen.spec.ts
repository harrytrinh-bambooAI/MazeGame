// REL-0.7.13 (K-251227-235): hiển thị giáp 🛡 của boss + số hồi máu xanh (bossRegen / bossHeal).
// Chạy: PW_PORT=5317 npx playwright test --project=chromium --workers=1 tests/e2e/boss_armor_regen.spec.ts
import { expect, test } from '@playwright/test';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const PREP = `(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12');
  const pre = app.content.story.quests.filter((q) => q.region === 'forest' && q.kind === 'main').slice(0, 7);
  for (const q of pre) await app.runCheat('xong ' + q.id); })()`;

const VIEWS = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 1920, h: 1080 },
];

for (const v of VIEWS) {
  test(`Boss giáp + hồi máu · ${v.w}×${v.h}`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: v.w, height: v.h });
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.getByTestId('register-name').fill('Bo');
    await submitCreate(page);
    await waitForMaze(page);
    await expect(async () => {
      await waitForMaze(page);
      await page.evaluate(PREP);
    }).toPass({ timeout: 30_000 });
    await page.evaluate(() => window.__mca!.app.openJourneys('forest'));
    await page.getByTestId('journey-boss').click();
    await page.getByTestId('journey-diff-normal').click();
    await page.waitForFunction(() => (window.__mca?.maze()?.world.level.id ?? '').startsWith('boss:'), null, { timeout: 60_000 });
    await waitForMaze(page);

    /* eslint-disable @typescript-eslint/no-explicit-any */
    await page.evaluate(() => { (window as any).SC = () => window.__mca!.maze(); }); // eslint-disable-line
    const emit = (e: object) => page.evaluate((ev) => { const s = (window as any).SC(); s.world.emit({ ...ev, x: s.world.boss.pos.x, y: s.world.boss.pos.y }); }, e);
    const ring = () => page.evaluate(() => { const r = (window as any).SC().bossView.ring; return { armor: (window as any).SC().bossView.armor as string, visible: r.visible as boolean, w: r._lineWidth as number }; });
    const texts = () => page.evaluate(() => ((window as any).SC().fx.numbers as { active: boolean; text: string; style: { color: string } }[]).filter((t) => t.active).map((t) => `${t.text}|${t.style.color}`));

    expect((await ring()).visible).toBe(false);
    await emit({ type: 'bossArmor', state: 'warn', ms: 800 });
    await expect.poll(ring).toMatchObject({ armor: 'warn', visible: true, w: 2 });
    await emit({ type: 'bossArmor', state: 'on', ms: 2000 });
    await expect.poll(ring).toMatchObject({ armor: 'on', visible: true, w: 6 });

    // đòn trúng giáp (blocked của boss) → 🛡
    await page.evaluate(() => { const s = (window as any).SC(); s.world.boss.armorOn = true; });
    await emit({ type: 'blocked', uid: -1 });
    await expect.poll(texts).toContain('🛡|#FFD23F');

    await emit({ type: 'bossArmor', state: 'off', ms: 0 });
    /* eslint-disable @typescript-eslint/no-explicit-any */
    await page.evaluate(() => { (window as any).SC().world.boss.armorOn = false; });
    await expect.poll(ring).toMatchObject({ armor: 'off', visible: false });

    // số xanh khi hồi máu yên + khi bé ngã
    await emit({ type: 'bossRegen', amount: 37 });
    await expect.poll(texts).toContain('+37|#5CFF8A');
    await emit({ type: 'bossHeal', amount: 91 });
    await expect.poll(texts).toContain('+91|#5CFF8A');
    await page.screenshot({ path: `test-results/boss_armor_${v.w}x${v.h}.png` });

    // giảm chuyển động: vòng không nhấp nháy (alpha cố định 1)
    await page.evaluate(() => window.__mca!.app.updateSettings({ reduceMotion: true }));
    await emit({ type: 'bossArmor', state: 'on', ms: 2000 });
    await expect.poll(async () => page.evaluate(() => (window as any).SC().bossView.ring.alpha)).toBe(1);
  });
}
