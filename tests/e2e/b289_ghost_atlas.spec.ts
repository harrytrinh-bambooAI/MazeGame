import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-289 (Ben): đua 🏁 một mình, bóng ma của nhân vật KHÁC nghề/giới cùng máy phải dùng texture thật (không phải ph_actor).
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true, viewport: { width: 667, height: 375 } });

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

test('bóng ma khác nghề/giới dùng texture thật, không phải ph_actor', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, "await app.play(app.store.get().charId, 'race:forest:2');");
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'race:forest:2');
  await page.evaluate(() => {
    const m = window.__mca!;
    m.god(true);
    m.autoplay(true);
    m.speed(4);
  });
  await page.getByTestId('race-result').waitFor({ timeout: 120_000 });
  const sua = await app<string>(page, "const c = await app.createCharacter({ name: 'Sua', classId: 'ranger', gender: 'female' }); return c.id;");
  await app(page, `await app.enterVillage('${sua}');`);
  await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true);
  await app(page, "await app.play('" + sua + "', 'race:forest:2');");
  await page.waitForFunction(() => (window.__mca?.maze() as unknown as { race?: { ghosts: unknown[] } })?.race?.ghosts.length === 1);
  const r = await page.evaluate(() => {
    const m = window.__mca!.maze() as unknown as { race: { ghosts: { atlas: string | null; sprite: { texture: { key: string } } }[] } };
    const g = m.race.ghosts[0]!;
    return { atlas: g.atlas, key: g.sprite.texture.key };
  });
  expect(r.atlas).toBe('guardian_m');
  expect(r.key).not.toBe('ph_actor');
  expect(r.key.startsWith('guardian_m')).toBe(true);
});
