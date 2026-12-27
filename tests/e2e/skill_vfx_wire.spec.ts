import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Charlie K-251227-145 · IN-41a: chiêu dùng clip riêng fx_skills (không còn mượn). Chạy bằng config riêng cổng riêng; mana tối đa phải nâng vì chiêu cấp 50 tốn nhiều.
test.use({ viewport: { width: 667, height: 375 } });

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

test('chiêu đã nối phát clip fx_skills mới, atlas tải đủ', async ({ page }) => {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' || /atlas|texture|missing/i.test(m.text())) errs.push(m.text()); });
  await newGameByKeyboard(page, 'Bo');
  await page.evaluate(`window.__mca.app.updateSettings({ cheats: true })`);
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
  for (const [id, shot, clip] of want) {
    const seen = await castAndCollect(page, id, shot);
    console.log(id, JSON.stringify(seen));
    expect(seen, id).toContain(clip);
  }
  expect(errs.filter((e) => /fx_skills|atlas/i.test(e)), errs.join('\n')).toEqual([]);
});
