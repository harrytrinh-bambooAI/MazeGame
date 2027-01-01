// R3 mục 13 (bổ sung theo yêu cầu): trong ván, phát sự kiện chiêu như sim phát → đúng clip mới, không phải dải lửa. Ảnh có khung.
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
test.use({ viewport: { width: 932, height: 430 } });
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/h399ev/fx';
for (const c of [
  { id: 'kit_guardian_kim_20_hammer_v1', name: 'bua-lao-xa-dang2', want: 'kit_guardian_kim_20_hammer_v1', beh: 'dash' },
  { id: 'kit_mage_set_20_scepter_v1', name: 'set-chuoi-gay2tay-dang2', want: 'kit_mage_set_20', beh: 'bounce' },
]) {
  test(`R3 fx · ${c.name}`, async ({ page }) => {
    await newGameByKeyboard(page, 'Bo');
    await page.waitForFunction(() => !!window.__mca?.maze());
    const cid = await page.evaluate(`(async () => { const app = window.__mca.app; if ('${c.beh}' === 'bounce') { app.updateSettings({ cheats: true }); const ch = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); await app.runCheat('level 30'); return ch.id; } return app.store.get().charId; })()`);
    await page.evaluate(`window.__mca.app.play('${cid}', 'gen:forest:r3fx')`);
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:r3fx');
    await page.waitForTimeout(1500);
    const seen = await page.evaluate(async ({ id, beh }) => {
      const m = (window as any).__mca.maze(); const w = m.world; const seen = new Set<string>();
      m.events.on('postupdate', () => { for (const o of m.children.list) { const k = o.anims?.currentAnim?.key; if (k && k.startsWith('fx_')) seen.add(k); } });
      const { x, y } = w.hero.pos;
      w.emit({ type: 'skillCast', key: 'k', skillId: id, behavior: beh, seat: 0 });
      if (beh === 'dash') w.emit({ type: 'zoneOn', x: x + 60, y, radius: 96, ms: 400, fx: 'dash' });
      else w.emit({ type: 'skillBounce', fromX: x, fromY: y, toX: x + 120, toY: y - 40, fx: id, seat: 0 });
      await new Promise((r) => setTimeout(r, 120));
      return [...seen];
    }, { id: c.id, beh: c.beh });
    console.log('R3FX', c.name, JSON.stringify(seen));
    await page.screenshot({ path: `${OUT}-${c.name}.png` });
    expect(seen.join(',')).toContain(c.want);
    expect(seen.filter((k) => /fire|flame|lua/i.test(k)), 'không dải lửa').toEqual([]);
  });
}
