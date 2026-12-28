// QA 0.9.0 R2 (Helen, QT-1): TC-090-2-3 / 6-2 chạy lại với đủ 4 bộ (Neon, Robot, Pha Lê, Nhà Cây). Không phải mã sản phẩm.
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';
test.setTimeout(300_000);
const OUT = 'Docs/qa/tc090-r2';
mkdirSync(`${OUT}/img`, { recursive: true });
const COMBOS = [['neon', 'forest', 'tiles_neon_forest', 'tiles_forest'], ['robot', 'forest', 'tiles_robot_forest', 'tiles_forest'], ['crystal', 'crystal_mine', 'tiles_crystal_crystal_mine', 'tiles_crystal_mine'], ['treebase', 'village', 'tiles_treebase_village', 'tiles_village']] as const;
const SIGNAL = ['key', 'door_locked', 'door_open', 'chest_closed', 'chest_open', 'exit_closed', 'exit_open', 'safe_pad', 'spike_0', 'switch_off', 'switch_on', 'light_pillar_off'];
test('2-3 / 6-2: nguồn khung tín hiệu và khung nền của 4 bộ, + ảnh', async ({ page }) => {
  await newGameByKeyboard(page, 'Kem');
  const id = await page.evaluate(async () => {
    const { app } = window.__mca!; const c = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId: c, requestId: crypto.randomUUID(), exp: 5_000_000, flags: ['boss:moss_bear', 'boss:crystal_crab'] });
    return c;
  });
  const out: Record<string, unknown> = {};
  for (const [skin, region, own, goc] of COMBOS) {
    for (const s of [skin, null]) {
      await page.evaluate(([c, r, k]) => window.__mca!.app.service.dispatch({ type: 'mapskin.choose', charId: c, requestId: crypto.randomUUID(), regionId: r, skinId: k }), [id, region, s] as const);
      await page.evaluate(() => ((window as unknown as { __old: unknown }).__old = window.__mca!.maze()?.world ?? null));
      const lvl = region === 'village' ? null : `gen:${region}:r2${skin}${s ?? 'goc'}`;
      if (lvl) await page.evaluate(([c, l]) => window.__mca!.app.play(c!, l!), [id, lvl]); else await page.evaluate(async (c) => { await (window.__mca!.app as unknown as { enterVillage(i: string): Promise<void> }).enterVillage(c!); }, id);
      await page.waitForFunction(() => { const m = window.__mca!.maze(); return !!m && m.world !== (window as unknown as { __old: unknown }).__old && !!m.levelView; }, null, { timeout: 90_000 });
      await waitForMaze(page);
      await page.waitForTimeout(800);
      const r = await page.evaluate((fr) => {
        const lv = window.__mca!.maze()!.levelView as unknown as { fs(f: string): { key: string } | null };
        const m = window.__mca!.maze() as unknown as { children: { list: { texture?: { key: string }; frame?: { name: string } }[] } };
        const seen: Record<string, Record<string, number>> = {};
        for (const o of m.children.list) { const f = o.frame?.name; if (f && fr.includes(f)) ((seen[f] ??= {})[o.texture!.key] = ((seen[f] ??= {})[o.texture!.key] ?? 0) + 1); }
        return { fs: Object.fromEntries([...fr, 'floor_0', 'wall_top_5'].map((f) => [f, lv.fs(f)?.key ?? null])), seen };
      }, SIGNAL);
      out[`${skin}/${region}/${s ?? 'goc'}`] = r;
      await page.screenshot({ path: `${OUT}/img/r2-${skin}-${region}-${s ?? 'goc'}.png` });
      if (s) {
        for (const f of SIGNAL) if (r.fs[f]) expect(r.fs[f], `${skin} ${f}`).toBe(goc);
        expect(r.fs['floor_0'], `${skin} floor_0`).toBe(own);
        expect(r.fs['wall_top_5'], `${skin} wall_top_5`).toBe(own);
        for (const f of Object.keys(r.seen)) for (const k of Object.keys(r.seen[f]!)) expect(k, `${skin} thực vẽ ${f}`).toBe(goc);
      }
    }
  }
  writeFileSync(`${OUT}/src-frames.json`, JSON.stringify(out, null, 1));
});
