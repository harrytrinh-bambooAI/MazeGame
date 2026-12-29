import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// Charlie K-251227-145 · IN-41a: chiêu dùng clip riêng fx_skills (không còn mượn). Chạy bằng config riêng cổng riêng; mana tối đa phải nâng vì chiêu cấp 50 tốn nhiều.
test.use({ viewport: { width: 667, height: 375 } });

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

/** Gán chiêu kit vào phím K, nạp mana, bấm K, rồi lấy tên mọi clip fx_skills.* đã phát trên màn. */
async function castAndCollect(page: Page, id: string, shot: string) {
  await page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const s = window.__mca.app.content.classKit.skills.find((x) => x.id === '${id}'); w.hero.skills.K = s; w.hero.maxMana = 999; w.hero.mana = 999; w.hero.hp = w.hero.maxHp; w.hero.state === 'cast' && w.hero.setState('idle', w.time); w.hero.cooldownUntil.K = 0; window.__seen = new Set(); const sc = m; sc.events.on('postupdate', () => { for (const o of sc.children.list) { const k = o.anims && o.anims.currentAnim && o.anims.currentAnim.key; if (k && k.startsWith('fx_skills.')) window.__seen.add(k); } }); })()`);
  const t0 = await page.evaluate(`window.__mca.maze().world.time`) as number;
  const untilSim = (ms: number) => page.waitForFunction(`window.__mca.maze().world.time >= ${t0 + ms}`, null, { timeout: 30_000 });
  await page.keyboard.press('k');
  await untilSim(900); // máy chạy ngầm chậm: đo theo giờ mô phỏng, không theo giờ thật
  await page.screenshot({ path: `Docs/qa/skill-vfx/ingame-${shot}.png` });
  await untilSim(1800);
  return page.evaluate(() => [...(window as unknown as { __seen: Set<string> }).__seen]);
}

const want: [string, string, string][] = [
    ['kit_mage_lua_30', 'mua-lua', 'fx_skills.kit_mage_lua_30.side'],
    ['kit_mage_bang_50', 'bao-tuyet', 'fx_skills.kit_mage_bang_50.side'],
    ['kit_ranger_gio_30', 'loc-xoay', 'fx_skills.kit_ranger_gio_30.side'],
    ['kit_guardian_tho_20', 'nen-dat', 'fx_skills.kit_guardian_tho_20.side'],
    ['kit_guardian_tho_30', 'tuong-da', 'fx_skills.kit_guardian_tho_30.side'],
    ['kit_guardian_kim_10', 'khien-sao', 'fx_skills.kit_guardian_kim_10.side'],
    ['kit_mage_bang_10', 'tia-bang', 'fx_skills.kit_mage_bang_10.side'],
    ['kit_ranger_gio_20', 'ten-che-ba', 'fx_skills.kit_ranger_gio_20.side'],
  ];
for (const cls of Object.values(CLS)) {
  const mine = want.filter((w) => clsOfSkill(w[0]) === cls);
  if (!mine.length) continue;
  test(`chiêu đã nối phát clip fx_skills mới, atlas tải đủ · ${cls}`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' || /atlas|texture|missing/i.test(m.text())) errs.push(m.text()); });
    await newGameAs(page, cls);
    await page.evaluate(`window.__mca.app.updateSettings({ cheats: true })`);
    for (const [id, shot, clip] of mine) {
      const seen = await castAndCollect(page, id, shot);
      console.log(id, JSON.stringify(seen));
      expect(seen, id).toContain(clip);
    }
    expect(errs.filter((e) => /fx_skills|atlas/i.test(e)), errs.join('\n')).toEqual([]);
  });
}
