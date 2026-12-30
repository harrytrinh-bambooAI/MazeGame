import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// K-251230-518 · H-40 L01/L02/L03/L05: chiêu phát đúng clip theo hệ + loại (không mượn tia sét vàng, đạn vàng, dây leo của Cung).
// Ảnh: Docs/qa/t518/fx-<tag>-<ca>-<w>x<h>.png (T518_TAG=before|after). Đợi theo giờ mô phỏng.
test.setTimeout(180_000);
const TAG = process.env['T518_TAG'] ?? 'after';
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
const CLS = { guardian: 'Hộ vệ', mage: 'Pháp sư', ranger: 'Xxạ thủ'.replace('Xx', 'X') } as const;

async function newGameAs(page: Page, cls: string) {
  await skipTutorials(page);
  await page.goto('/?res=1');
  if (cls !== 'Hộ vệ') await page.locator('.class-card', { hasText: cls }).click();
  await page.getByTestId('register-name').fill('Bo');
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.waitForFunction('window.__mca.maze().world.time >= 1500', null, { timeout: 40_000 });
  await page.evaluate(`window.__mca.app.updateSettings({ cheats: true })`);
}

async function cast(page: Page, list: 'skills' | 'weaponSkills', id: string, weapon: string, shot: string) {
  await page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const h = w.hero;
    const s = window.__mca.app.content.classKit.${list}.find((x) => x.id === '${id}');
    h.weapon = '${weapon}'; h.skills.K = s; h.maxMana = 999; h.mana = 999; h.hp = h.maxHp; h.cooldownUntil.K = 0; h.state !== 'idle' && h.setState('idle', w.time);
    window.__seen = new Set(); window.__w = '${weapon}';
    if (!window.__hooked) { window.__hooked = true; m.events.on('postupdate', () => { m.world.hero.weapon = window.__w; for (const o of m.children.list) { const k = o.anims && o.anims.currentAnim && o.anims.currentAnim.key; if (k && k.startsWith('fx_')) window.__seen.add(k); } }); } })()`);
  const t0 = (await page.evaluate(`window.__mca.maze().world.time`)) as number;
  const untilSim = (ms: number) => page.waitForFunction(`window.__mca.maze().world.time >= ${t0 + ms}`, null, { timeout: 40_000 });
  await page.keyboard.press('k');
  await untilSim(260);
  await page.screenshot({ path: `Docs/qa/t518/fx-${TAG}-${shot}.png` });
  await untilSim(1400);
  return page.evaluate(() => [...(window as unknown as { __seen: Set<string> }).__seen]);
}

const CASES: { cls: keyof typeof CLS; list: 'skills' | 'weaponSkills'; id: string; weapon: string; shot: string; want: string; notWant: string[] }[] = [
  { cls: 'guardian', list: 'weaponSkills', id: 'kit_guardian_kim_20_hammer_v1', weapon: 'hammer', shot: 'L01-bua-lao-xa', want: 'fx_skills.kit_guardian_kim_20_hammer_v1.side', notWant: ['fx_skills.thunder_step_2.side'] },
  { cls: 'mage', list: 'skills', id: 'kit_mage_set_20', weapon: 'wand', shot: 'L02-set-chuoi', want: 'fx_skills.kit_mage_set_10.side', notWant: ['fx_magic.light_orb_big.side'] },
  { cls: 'ranger', list: 'weaponSkills', id: 'kit_ranger_thucvat_20_gun_v1', weapon: 'gun', shot: 'L03-luoi-day-troi', want: 'fx_skills_ranger.kit_ranger_thucvat_20_gun_v1.side', notWant: ['fx_skills.vine_trap_2_v.side'] },
];

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    for (const c of CASES) {
      test(`${c.shot}: đúng clip hệ/loại`, async ({ page }) => {
        const errs: string[] = [];
        page.on('pageerror', (e) => errs.push(String(e)));
        await newGameAs(page, CLS[c.cls]);
        const seen = await cast(page, c.list, c.id, c.weapon, `${c.shot}-${w}x${h}`);
        console.log(`T518 ${c.shot} ${w}x${h}`, JSON.stringify(seen));
        expect(seen, c.id).toContain(c.want);
        for (const n of c.notWant) expect(seen, `${c.id} không được ${n}`).not.toContain(n);
        expect(errs).toEqual([]);
      });
    }
    // L05: chưa có asset đúng hệ + loại để đổi (xem CHANGELOG); chỉ chụp ảnh để Dom đối chiếu và khẳng định chiêu vẫn phát clip riêng.
    test('L05-giap-bua-kim: ảnh đối chiếu, clip riêng vẫn phát', async ({ page }) => {
      await newGameAs(page, CLS.guardian);
      const seen = await cast(page, 'weaponSkills', 'kit_guardian_kim_10_hammer', 'hammer', `L05-giap-bua-kim-${w}x${h}`);
      expect(seen).toContain('fx_skills.kit_guardian_kim_10_hammer.side');
    });
  });
}
