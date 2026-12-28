import { writeFileSync } from 'node:fs';
import { test } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';
test.setTimeout(200_000);
test('probe: nguồn khung key/door/exit trong map Neon vs Gốc', async ({ page }) => {
  await newGameByKeyboard(page, 'Kem');
  const id = await page.evaluate(() => window.__mca!.app.store.get().charId!);
  const out: Record<string, unknown> = {};
  for (const skin of [null, 'neon']) {
    await page.evaluate(([c, s]) => window.__mca!.app.service.dispatch({ type: 'mapskin.choose', charId: c, requestId: crypto.randomUUID(), regionId: 'forest', skinId: s }), [id, skin] as const);
    await page.evaluate(() => ((window as unknown as { __old: unknown }).__old = window.__mca!.maze()?.world ?? null));
    await page.evaluate(([c, l]) => window.__mca!.app.play(c!, l!), [id, `gen:forest:probe${skin}`]);
    await page.waitForFunction(() => { const m = window.__mca!.maze(); return !!m && m.world !== (window as unknown as { __old: unknown }).__old && !!m.levelView; }, null, { timeout: 90_000 });
    await waitForMaze(page);
    await page.waitForTimeout(800);
    const box = await page.evaluate(() => {
      const m = window.__mca!.maze() as unknown as { cameras: { main: { worldView: { x: number; y: number }; zoom: number } }; children: { list: { frame?: { name: string }; x: number; y: number }[] }; scale: { width: number } };
      const k = m.children.list.find((o) => o.frame?.name === 'key')!;
      const c = document.querySelector('canvas')!.getBoundingClientRect();
      const f = c.width / m.scale.width; const cam = m.cameras.main;
      return { x: c.left + (k.x - cam.worldView.x) * cam.zoom * f, y: c.top + (k.y - cam.worldView.y) * cam.zoom * f, f, zoom: cam.zoom };
    });
    await page.screenshot({ path: `Docs/qa/tc090-r1/img/2-3-key-${skin ?? 'goc'}.png`, clip: { x: Math.max(0, box.x - 60), y: Math.max(0, box.y - 60), width: 120, height: 120 } });
    out[String(skin) + '_box'] = box;
    out[String(skin)] = await page.evaluate(() => {
      const m = window.__mca!.maze() as unknown as { children: { list: { texture?: { key: string }; frame?: { name: string } }[] } };
      const seen: Record<string, Record<string, number>> = {};
      for (const o of m.children.list) { const f = o.frame?.name; if (f && /^(key|door_locked|door_open|exit_closed|exit_open|chest_closed|safe_pad|spike_0)$/.test(f)) { (seen[f] ??= {})[o.texture!.key] = ((seen[f] ??= {})[o.texture!.key] ?? 0) + 1; } }
      return seen;
    });
  }
  writeFileSync('Docs/qa/tc090-r1/src-frames.json', JSON.stringify(out, null, 1));
});
