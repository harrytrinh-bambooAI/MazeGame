import { writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, skipTutorials, waitForMaze } from './helpers';
test.setTimeout(300_000);
const OUT = 'Docs/qa/tc090-r1';
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
const sa = 24;

for (const { w, h } of SIZES) {
  test(`TC-090-3-10/12-5: --sa-* ${sa}px ${w}x${h}: tab 🎨 và ô Lời Nhắn nằm trong vùng an toàn, không cuộn dọc`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await newGameByKeyboard(page, 'Sa', { query: `&sa=${sa},${sa},${sa},${sa}` });
    const id = await page.evaluate(() => window.__mca!.app.store.get().charId!);
    await page.evaluate((c) => window.__mca!.app.service.dispatch({ type: 'cheat.apply', charId: c, requestId: crypto.randomUUID(), ops: [{ op: 'flag', flag: 'story:MQ01-01' }, { op: 'regions' }] }), id);
    const res: Record<string, unknown> = {};
    await page.evaluate(async (c) => { await window.__mca!.app.endMaze(); await window.__mca!.app.openBase(c, 'mapskin'); }, id);
    await expect(page.getByTestId('mapskin')).toBeVisible();
    const chk = (sel: string) => page.evaluate(([s, m, W, H]) => {
      const bad = [...document.querySelectorAll<HTMLElement>(s as string)].filter((b) => { const r = b.getBoundingClientRect(); return r.left < (m as number) - 1 || r.top < (m as number) - 1 || r.right > (W as number) - (m as number) + 1 || r.bottom > (H as number) - (m as number) + 1; }).map((b) => `${b.dataset.testid ?? b.className}`);
      return { n: document.querySelectorAll(s as string).length, bad, scroll: document.documentElement.scrollHeight - innerHeight };
    }, [sel, sa, w, h] as const);
    res.mapskinButtons = await chk('.mapskin button');
    res.saVar = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--sa-top'));
    await page.screenshot({ path: `${OUT}/img/sa-mapskin-${w}x${h}.png` });
    await page.evaluate(() => window.__mca!.app.closeBase?.());
    await page.evaluate(() => window.__mca!.app.enterVillage(window.__mca!.app.character!.id));
    await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true, null, { timeout: 30_000 });
    await page.evaluate(() => window.__mca!.app.openStation('bear'));
    await expect(page.getByTestId('station')).toBeVisible();
    const tab = page.getByTestId('station-chain-tab');
    if (await tab.count()) await tab.click();
    res.station = await chk('[data-testid="station"] button');
    await page.screenshot({ path: `${OUT}/img/sa-station-${w}x${h}.png` });
    writeFileSync(`${OUT}/sa-${w}x${h}.json`, JSON.stringify(res, null, 1));
    console.log('SA', w, h, JSON.stringify(res));
  });
}

test('TC-090-12-4: cờ TẮT: Căn cứ giống 0.8.4 (so ảnh với bản cũ) và không UI mới', async ({ browser }) => {
  const shots: Record<string, string> = {};
  for (const [tag, base] of [['new-off', ''], ['old', 'http://localhost:5440']] as const) {
    const ctx = await browser.newContext({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await skipTutorials(page);
    if (tag === 'new-off') await page.addInitScript(() => ((window as unknown as { __mapSkinOff: boolean }).__mapSkinOff = true));
    await page.goto(`${base}/?res=1`);
    await page.getByTestId('register-name').fill('Kem');
    await page.keyboard.press('Enter');
    await waitForMaze(page);
    if (tag === 'new-off') await page.evaluate(() => (window.__mca!.app.content.questChains.live = false));
    const id = await page.evaluate(() => window.__mca!.app.store.get().charId!);
    for (const t of ['pet', 'bag']) {
      await page.evaluate(async ([c, tt]) => { await window.__mca!.app.endMaze(); await window.__mca!.app.openBase(c!, tt as 'pet'); }, [id, t]);
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${OUT}/img/12-4-${tag}-${t}.png` });
    }
    shots[tag] = await page.evaluate(() => [...document.querySelectorAll('[data-testid^="base-tab-"]')].map((e) => e.getAttribute('data-testid')).join(','));
    await ctx.close();
  }
  writeFileSync(`${OUT}/12-4.json`, JSON.stringify(shots, null, 1));
  console.log('X124', JSON.stringify(shots));
});

test('TC-090-6-5/6-6: Neon rừng với 3 nghề (ảnh) + số tween Gốc vs Neon dưới giảm chuyển động', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await newGameByKeyboard(page, 'N1');
  const out: Record<string, unknown> = {};
  const ids = await page.evaluate(async () => {
    const a = window.__mca!.app; const svc = a.service as unknown as { createCharacter(o: object): Promise<{ id: string }>; openCharacter(id: string): Promise<unknown> };
    const r: Record<string, string> = { guardian: a.store.get().charId! };
    for (const cls of ['ranger', 'mage']) r[cls] = (await svc.createCharacter({ name: cls, classId: cls, gender: 'female' })).id;
    return r;
  });
  for (const [cls, id] of Object.entries(ids)) {
    await page.evaluate(async ([c]) => { await window.__mca!.app.endMaze().catch(() => undefined); await (window.__mca!.app.service as unknown as { openCharacter(id: string): Promise<unknown> }).openCharacter(c!); await window.__mca!.app.service.dispatch({ type: 'mapskin.choose', charId: c!, requestId: crypto.randomUUID(), regionId: 'forest', skinId: 'neon' }); }, [id]);
    await page.evaluate(([c]) => window.__mca!.app.play(c!, 'gen:forest:cls65'), [id]);
    await page.waitForFunction(() => !!window.__mca?.maze()?.levelView && window.__mca!.maze()!.world.level.id.includes('cls65'), null, { timeout: 90_000 });
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.__mca!.god(true));
    const ts = await page.evaluate(() => window.__mca!.maze()!.levelView.decor.tileset);
    out[cls] = ts;
    await page.screenshot({ path: `${OUT}/img/6-5-neon-${cls}.png` });
    await page.evaluate(() => (window.__mca!.app as unknown as { endMaze(): Promise<void> }).endMaze());
  }
  writeFileSync(`${OUT}/6-5.json`, JSON.stringify(out, null, 1));
  console.log('X65', JSON.stringify(out));
});

for (const first of ['goc', 'neon']) {
  test(`TC-090-6-6b: tween giảm chuyển động, trang mới chỉ ${first}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await newGameByKeyboard(page, 'Tw');
    const id = await page.evaluate(() => window.__mca!.app.store.get().charId!);
    await page.evaluate(([c, s]) => window.__mca!.app.service.dispatch({ type: 'mapskin.choose', charId: c!, requestId: crypto.randomUUID(), regionId: 'forest', skinId: s }), [id, first === 'neon' ? 'neon' : null] as const);
    await page.evaluate(() => ((window as unknown as { __old: unknown }).__old = window.__mca!.maze()?.world ?? null));
    await page.evaluate(([c, l]) => window.__mca!.app.play(c!, l!), [id, `gen:forest:tw6same`]);
    await page.waitForFunction(() => { const m = window.__mca!.maze(); return !!m && m.world !== (window as unknown as { __old: unknown }).__old && !!m.levelView; }, null, { timeout: 90_000 });
    await page.waitForTimeout(2000);
    const r = await page.evaluate(() => { const m = window.__mca!.maze() as unknown as { tweens: { getTweens(): { targets: { texture?: { key: string }; constructor?: { name: string } }[] }[] } }; return m.tweens.getTweens().map((t) => t.targets.map((o) => (o.texture?.key ?? '').slice(0, 14) + '/' + o.constructor?.name).join('+')); });
    writeFileSync(`${OUT}/6-6-${first}.json`, JSON.stringify(r, null, 1));
    console.log('X66b', first, JSON.stringify(r));
  });
}
