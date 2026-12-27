import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Charlie K-251227-147/167 · IN-58/IN-60 (Nỏ, Pháo): clip fx_weapons nối theo vũ khí. Đợi theo giờ mô phỏng (máy chạy ngầm chậm). Nghề Phù thuỷ / Xạ thủ giả lập bằng cách ép app.character.classId (kiểm lớp hình, sim không đổi).
test.use({ viewport: { width: 667, height: 375 } });

async function run(page: Page, weapon: string, cls: string | null, shot: string) {
  await page.evaluate(`(() => { const a = window.__mca.app; const m = window.__mca.maze(); const w = m.world;
    ${cls && cls !== 'guardian' ? `const real = a.character; Object.defineProperty(a, 'character', { configurable: true, get: () => ({ ...real, classId: '${cls}' }) });` : ''}
    w.hero.weapon = '${weapon}'; w.hero.state === 'attack' && w.hero.setState('idle', w.time); w.hero.hp = w.hero.maxHp;
    window.__seen = new Set(); m.events.on('postupdate', () => { for (const o of m.children.list) { const k = o.anims && o.anims.currentAnim && o.anims.currentAnim.key; if (k && k.startsWith('fx_weapons.')) window.__seen.add(k); } }); })()`);
  const t0 = (await page.evaluate(`window.__mca.maze().world.time`)) as number;
  const untilSim = (ms: number) => page.waitForFunction(`window.__mca.maze().world.time >= ${t0 + ms}`, null, { timeout: 40_000 });
  await page.keyboard.press('j');
  // Cận chiến: giả một cú trúng để thấy clip trúng (sim không có quái ngay cạnh).
  await page.evaluate(`(() => { const w = window.__mca.maze().world; w.emit({ type: 'enemyHit', uid: 0, damage: 1, x: w.hero.pos.x + 40, y: w.hero.pos.y, killed: false, seat: w.hero.seat }); })()`);
  await untilSim(110);
  await page.screenshot({ path: `Docs/qa/weapon-fx-wire/ingame-${shot}.png` });
  await untilSim(1800);
  return page.evaluate(() => [...(window as unknown as { __seen: Set<string> }).__seen]);
}

test('vũ khí phát đúng clip fx_weapons, atlas tải đủ', async ({ page }) => {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' || /atlas|texture|missing/i.test(m.text())) errs.push(m.text()); });
  await newGameByKeyboard(page, 'Bo');
  const cases: [string, string | null, string, string[], string[]][] = [
    ['sword', 'guardian', 'kiem', ['sword_slash', 'sword_hit'], ['hammer_swing', 'hammer_slam']],
    ['hammer', 'guardian', 'bua', ['hammer_swing', 'hammer_slam', 'hammer_hit'], ['sword_slash']],
    ['wand', 'mage', 'gay1tay', ['wand_bolt'], ['scepter_orb']],
    ['scepter', 'mage', 'gay2tay', ['scepter_orb'], ['wand_bolt']],
    ['crossbow', 'ranger', 'no-xa-thu', ['crossbow_bolt', 'crossbow_hit'], ['scepter_orb', 'cannon_shot']],
    ['beam_cannon', 'ranger', 'phao-xa-thu', ['cannon_shot', 'cannon_hit'], ['scepter_orb', 'scepter_blast', 'crossbow_bolt']],
    ['bow', 'ranger', 'cung-xa-thu', [], ['crossbow_bolt', 'cannon_shot']],
  ];
  for (const [weapon, cls, shot, want, notWant] of cases) {
    const seen = await run(page, weapon, cls, shot);
    console.log(shot, JSON.stringify(seen));
    for (const c of want) expect(seen, `${shot} cần ${c}`).toContain(`fx_weapons.${c}.side`);
    for (const c of notWant) expect(seen, `${shot} không được ${c}`).not.toContain(`fx_weapons.${c}.side`);
  }
  expect(errs.filter((e) => /fx_weapons|atlas/i.test(e)), errs.join('\n')).toEqual([]);
});
