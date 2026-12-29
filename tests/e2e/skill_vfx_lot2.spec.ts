import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, skipTutorials, waitForMaze } from './helpers';

// Hank K-251227-158 · lô 2 hiệu ứng chiêu (SKILL-VFX §5b) + icon riêng trong Balo → Sách. Chạy bằng config tạm cổng 5213.
test.use({ viewport: { width: 667, height: 375 } });
const OUT = 'Docs/qa/skill-vfx-lot2';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

/** BUG-R3-04: chiêu kit theo nghề → atlas fx_skills theo nghề; tạo nhân vật đúng nghề của chiêu (mặc định Hộ vệ không có clip chiêu Pháp sư / Xạ thủ). */
async function newGameAs(page: Page, cls: string, name = 'Bo') {
  await skipTutorials(page);
  await page.goto('/?res=1');
  if (cls !== 'Hộ vệ') await page.locator('.class-card', { hasText: cls }).click();
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  // Ngay sau khi vào ván, nhân vật còn được dựng lại kỹ năng / chỉ số một lần (xoá K gán tay): đợi giờ mô phỏng qua mốc đó rồi mới gán chiêu.
  await page.waitForFunction('window.__mca.maze().world.time >= 1500', null, { timeout: 30_000 });
}
const CLS: Record<string, string> = { guardian: 'Hộ vệ', mage: 'Pháp sư', ranger: 'Xạ thủ' };
const clsOfSkill = (id: string) => CLS[id.split('_')[1]!]!;

async function castAndCollect(page: Page, id: string, shot: string) {
  await page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const s = window.__mca.app.content.classKit.skills.find((x) => x.id === '${id}'); w.hero.skills.K = s; w.hero.maxMana = 999; w.hero.mana = 999; w.hero.hp = w.hero.maxHp; w.hero.state === 'cast' && w.hero.setState('idle', w.time); w.hero.cooldownUntil.K = 0; window.__seen = new Set(); m.events.on('postupdate', () => { for (const o of m.children.list) { const k = o.anims && o.anims.currentAnim && o.anims.currentAnim.key; if (k && k.startsWith('fx_skills.')) window.__seen.add(k); } }); })()`);
  const t0 = (await page.evaluate(`window.__mca.maze().world.time`)) as number;
  const untilSim = (ms: number) => page.waitForFunction(`window.__mca.maze().world.time >= ${t0 + ms}`, null, { timeout: 30_000 });
  await page.keyboard.press('k');
  await untilSim(700);
  await page.screenshot({ path: `${OUT}/ingame-${shot}.png` });
  await untilSim(1800);
  return page.evaluate(() => [...(window as unknown as { __seen: Set<string> }).__seen]);
}

const want: [string, string][] = [
    ['kit_mage_lua_10', 'cau-lua'],
    ['kit_mage_bang_20', 'vong-bang'],
    ['kit_mage_bang_30', 'tuong-bang'],
    ['kit_mage_set_40', 'mua-set'],
    ['kit_guardian_kim_20', 'lao-kim'],
    ['kit_guardian_kim_30', 'khien-neo'],
    ['kit_ranger_thucvat_20', 'bay-day-leo'],
    ['kit_ranger_gio_40', 'mua-ten-gio'],
  ];
for (const cls of Object.values(CLS)) {
  const mine = want.filter((w) => clsOfSkill(w[0]) === cls);
  if (!mine.length) continue;
  test(`chiêu lô 2 phát clip mới · ${cls}`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    await newGameAs(page, cls);
    await page.evaluate(`window.__mca.app.updateSettings({ cheats: true })`);
    for (const [id, shot] of mine) {
      const seen = await castAndCollect(page, id, shot);
      console.log(id, JSON.stringify(seen));
      expect(seen, id).toContain(`fx_skills.${id}.side`);
    }
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('Balo → Sách: icon riêng của chiêu', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 30'); return app.store.get().charId;");
  await app(page, `await app.openBase('${id}', 'bag');`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await expect(page.getByTestId('kit-vault')).toBeVisible();
  await page.waitForTimeout(6000);
  const ids = ['kit_guardian_kim_10', 'kit_guardian_kim_20', 'kit_guardian_kim_30', 'kit_guardian_tho_20'];
  const res = await page.evaluate(async (list) => {
    const path = '/src/assets/iconFrames.ts'; const m = await import(/* @vite-ignore */ path);
    await m.loadIconFrames();
    return list.map((sid) => {
      const el = document.querySelector(`[data-testid="kit-skill-${sid}"] .icon`) as HTMLElement | null;
      const f = m.iconFrames.get(`icons_skills/${sid}`);
      return { sid, got: el?.style.backgroundPosition ?? null, want: f ? m.iconStyle(f, 36).backgroundPosition : null };
    });
  }, ids);
  console.log(JSON.stringify(res));
  const num = (s: string | null) => (s ?? '').match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  const ok = res.filter((r) => r.want && num(r.got).length === 2 && num(r.got).every((v, i) => Math.abs(v - num(r.want)[i]!) < 0.05));
  expect(ok.length).toBeGreaterThanOrEqual(3);
  await page.screenshot({ path: `${OUT}/balo-sach-icon-rieng.png` });
});
