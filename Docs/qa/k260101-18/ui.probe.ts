// Bài đo tạm TC-099 L3 (Helen K-260101-18). Không đẩy.
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze, newGameByKeyboard } from './helpers';

const SHOTS = process.env['SHOTS']!;
const out = (id: string, v: unknown) => process.stdout.write(`@@ ${id} ${JSON.stringify(v)}\n`);
test.setTimeout(600_000);
const ev = <T = any>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const ready = (page: Page) => page.waitForFunction('window.__mca?.app.store.get().screen === "title"', null, { timeout: 120_000 });
const errors = (page: Page) => { const e: string[] = []; page.on('pageerror', (x) => e.push(x.message)); page.on('console', (m) => m.type() === 'error' && e.push(m.text().slice(0, 200))); return e; };
const village = async (page: Page, id: string) => { await ev(page, `await app.enterVillage('${id}')`); await page.waitForFunction('!!window.__mca.maze()?.world && !!window.__mca.hud()', null, { timeout: 120_000 }); };
const maze = async (page: Page, id: string, level: string) => { await ev(page, `await app.play('${id}', '${level}')`); await page.waitForFunction(`window.__mca.maze()?.world.level.id === '${level}' && !!window.__mca.hud()`, null, { timeout: 120_000 }); await page.waitForTimeout(2000); };

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test(`A card ${vp.width}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await skipTutorials(page);
    await page.goto('/?res=1&cls2&cls3&cls4');
    await ready(page);
    const card = page.locator('.class-card', { has: page.getByTestId('head-beastmaster') });
    await card.click();
    await page.waitForTimeout(1200);
    const r = await page.evaluate(() => {
      const rs = [...document.querySelectorAll('.class-card')].map((e) => e.getBoundingClientRect());
      let overlap = 0;
      rs.forEach((a, i) => rs.slice(i + 1).forEach((b) => { if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) overlap++; }));
      return { n: rs.length, overlap, min: Math.round(Math.min(...rs.map((b) => Math.min(b.width, b.height)))) };
    });
    // tương phản: chụp ô chữ tên, lấy màu chữ khai báo so với điểm ảnh nền
    const name = card.locator('.class-name');
    const color = await name.evaluate((e) => getComputedStyle(e).color);
    const png = (await name.screenshot()).toString('base64');
    const contrast = await page.evaluate(async ([b64, fg]) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d')!; g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const lum = (r: number, gg: number, b: number) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
      const [fr, fgc, fb] = fg.match(/\d+/g)!.map(Number);
      const count = new Map<string, number>();
      for (let i = 0; i < d.length; i += 4) { if (Math.abs(d[i]! - fr!) + Math.abs(d[i + 1]! - fgc!) + Math.abs(d[i + 2]! - fb!) < 120) continue; const k = `${d[i]! >> 3},${d[i + 1]! >> 3},${d[i + 2]! >> 3}`; count.set(k, (count.get(k) ?? 0) + 1); }
      const [k] = [...count].sort((a, b) => b[1] - a[1])[0]!;
      const [br, bg, bb] = k.split(',').map((v) => Number(v) * 8 + 4);
      const a = lum(fr!, fgc!, fb!), b = lum(br!, bg!, bb!);
      return { fg, bg: [br, bg, bb], ratio: +((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2) };
    }, [png, color] as const);
    await page.screenshot({ path: `${SHOTS}/A-cards-${vp.width}.png` });
    out('A', { w: vp.width, ...r, contrast, ico: await card.locator('.class-ico').innerText() });
  });
}

for (const [turn, seq] of [[1, ['👧 Nữ']], [2, ['👧 Nữ', '👦 Nam']]] as const) {
  test(`B giới ${turn}`, async ({ page }) => {
    const errs = errors(page);
    await skipTutorials(page);
    await page.goto('/?res=1&cls4');
    await ready(page);
    await page.locator('.class-card', { has: page.getByTestId('head-beastmaster') }).click();
    await page.getByTestId('register-name').fill('Bo');
    for (const g of seq) await page.getByRole('button', { name: g }).click();
    await page.getByTestId('register-name').press('Enter');
    await waitForMaze(page);
    out('B', await ev(page, `const c = app.character; return { turn: ${turn}, cls: c.classId, g: c.gender, name: c.name, weapon: app.service.view(c.id).items.get(c.equipment.weapon)?.templateId };`).then((x) => ({ ...x, errs })));
  });
}

test('C 1-11 tắt cờ giữ nguyên bé cấp 10', async ({ page }) => {
  const errs = errors(page);
  await newGameByKeyboard(page, 'Sua', { query: '&cls4' });
  const id = await ev<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'beastmaster', gender: 'male' }); app.content.talents.live = true; return c.id;`);
  await ev(page, `await app.openBase('${id}', 'bag')`);
  await ev(page, `for (const l of ['cap 10', 'vang =900', 'doxin', 'co story:TL-beastmaster-10', 'co tal:beastmaster:loi1.1', 'co tal:beastmaster:loi1.2']) await app.runCheat(l);`);
  const snap = `const s = app.service; await s.openCharacter('${id}'); const v = s.view('${id}'); const c = v.character; return { cls: c.classId, level: c.level, gold: c.gold, items: [...v.items.keys()].sort(), equip: c.equipment, flags: Object.keys(c.flags).filter((f) => f.startsWith('tal:') || f.startsWith('story:TL')).sort(), weapon: v.items.get(c.equipment.weapon)?.templateId };`;
  const before = await ev(page, snap);
  await page.goto('/?res=1');
  await ready(page);
  const listed = await ev(page, `return app.store.get().characters.map((c) => c.name).sort();`);
  const after = await ev(page, snap);
  await village(page, id);
  const skillVillage = await page.evaluate('window.__mca.maze().world.hero.skills.K?.id ?? null');
  await maze(page, id, 'gen:forest:hl18');
  const skillMaze = await page.evaluate('window.__mca.maze().world.hero.skills.K?.id ?? null');
  await page.screenshot({ path: `${SHOTS}/C-1-11.png` });
  out('C', { listed, before, same: JSON.stringify(before) === JSON.stringify(after), after, skillVillage, skillMaze, errs });
});

for (const cls of ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster']) {
  test(`D cây ${cls}`, async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await newGameByKeyboard(page, 'Bo', { query: '&cls2&cls3&cls4' });
    const id = await ev<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
    await ev(page, `await app.openBase('${id}', 'bag'); await app.runCheat('cap 40');`);
    await page.getByLabel('Sách kỹ năng').first().click();
    await page.getByTestId('book-sub-talent').click();
    await expect(page.getByTestId('talent-ring')).toBeVisible();
    await page.waitForTimeout(500);
    await page.getByTestId('talent-ring').screenshot({ path: `${SHOTS}/D-${cls}.png` });
  });
}

test('E 5-5 chim soi trong Hành lang bẫy', async ({ page }) => {
  const errs = errors(page);
  await newGameByKeyboard(page, 'Bo', { query: '&cls4' });
  const id = await ev<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'beastmaster', gender: 'male' }); return c.id;`);
  await ev(page, `await app.openBase('${id}', 'bag'); await app.runCheat('cap 25');`);
  await maze(page, id, 'gen:forest:hl|q=trap_corridor');
  const info = await page.evaluate(() => {
    const w = (window as any).__mca.maze().world;
    const h = w.hero;
    const t = w.traps.find((x: any) => x.phase === 'hidden') ?? w.traps[0];
    const p = { x: (t.spawn.tx + 0.5) * 64, y: (t.spawn.ty + 0.5) * 64 };
    h.pos = { x: p.x - 96, y: p.y };
    w.enemies.length = 0;
    return { traps: w.traps.length, trap: p, K: h.skills.K?.id };
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}/E-truoc.png` });
  const got = await page.evaluate(() => {
    const m = (window as any).__mca.maze();
    const w = m.world, h = w.hero;
    const s = w.content.skills.get('kit_beastmaster_sinhvat_20') ?? w.content.classKit.skills.find((x: any) => x.id === 'kit_beastmaster_sinhvat_20');
    h.skills = { ...h.skills, K: { ...s, key: 'K' } };
    h.mana = 999;
    return !!s;
  });
  await page.keyboard.press('KeyK');
  await page.waitForTimeout(1500);
  const during = await page.evaluate(() => { const m = (window as any).__mca.maze(); return { beasts: m.world.beasts.map((b: any) => b.kind), marks: m.beasts.marks.filter((x: any) => x.visible).length, sim: m.world.time }; });
  await page.screenshot({ path: `${SHOTS}/E-trong.png` });
  await page.waitForFunction('window.__mca.maze().world.beasts.length === 0', null, { timeout: 180_000 });
  await page.waitForTimeout(800);
  const after = await page.evaluate(() => (window as any).__mca.maze().beasts.marks.filter((x: any) => x.visible).length);
  await page.screenshot({ path: `${SHOTS}/E-het.png` });
  out('E', { info, got, during, after, errs });
});

const SNAP = `const d = JSON.parse(await app.service.exportSave()); return { saveVersion: d.saveVersion, data: d.data };`;
test('F export (app cũ)', async ({ page }) => {
  const errs = errors(page);
  const tag = process.env['OLD'];
  test.skip(!tag);
  await newGameByKeyboard(page, 'Bao', {});
  await ev(page, `app.updateSettings({ cheats: true });`);
  for (const [name, cls, lv, gold] of [['Sua', 'guardian', 14, 1234], ['Kem', 'mage', 22, 4321], ['Bo', 'ranger', 31, 987]] as const) {
    const id = await ev<string>(page, `return (await app.createCharacter({ name: '${name}', classId: '${cls}', gender: 'female' })).id;`);
    await ev(page, `await app.openBase('${id}', 'bag'); for (const l of ['cap ${lv}', 'vang =${gold}', 'doxin', 'trang 7', 'co hl18:${name}']) await app.runCheat(l);`);
  }
  const text = await ev<string>(page, `return await app.service.exportSave();`);
  writeFileSync(`${SHOTS}/save-${tag}.json`, text);
  const d = JSON.parse(text);
  out('F', { tag, saveVersion: d.saveVersion, chars: d.data.characters.map((c: any) => [c.name, c.classId, c.level, c.gold]), items: d.data.items.length, errs });
});

for (const tag of ['096', '098']) {
  test(`G import ${tag}`, async ({ page }) => {
    test.skip(!process.env['IMPORT']);
    const errs = errors(page);
    const text = readFileSync(`${SHOTS}/save-${tag}.json`, 'utf8');
    const src = JSON.parse(text);
    await skipTutorials(page);
    await page.goto('/?res=1');
    await ready(page);
    await ev(page, `app.updateSettings({ autoEquip: false }); await app.service.importSave(${JSON.stringify(text)});`);
    const s0: any = await ev(page, SNAP);
    const dif = (x: any, y: any) => { const o: string[] = []; for (const k of Object.keys(x)) { if (!Array.isArray(x[k])) { if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) o.push(k); continue; } const n = (a: any[]) => a.map((e) => JSON.stringify(e)).sort(); const A = n(x[k]), B = n(y[k] ?? []); const only = A.filter((e) => !B.includes(e)); if (only.length || A.length !== B.length) o.push(`${k}:${only.length} (${A.length}/${B.length}) ${only[0]?.slice(0, 160)} || ${B.filter((e) => !A.includes(e))[0]?.slice(0, 160)}`); } return o; };
    const opens: any[] = [];
    for (let i = 0; i < 2; i++) {
      await page.goto('/?res=1');
      await page.waitForFunction('window.__mca?.app.store.get().characters.length === ' + src.data.characters.length, null, { timeout: 120_000 });
      for (const c of src.data.characters) { await ev(page, `await app.openBase('${c.id}', 'bag')`); await page.waitForTimeout(500); await ev(page, `app.closeBase()`); }
      opens.push(await ev(page, SNAP));
    }
    // so từng khoá của tệp cũ với dữ liệu sau khi mở ở bản mới
    const diff: string[] = [];
    const now = opens[0].data;
    for (const k of Object.keys(src.data)) {
      const a = src.data[k], b = now[k];
      if (!Array.isArray(a)) { if (JSON.stringify(a) !== JSON.stringify(b)) diff.push(k); continue; }
      if (a.length !== (b?.length ?? 0)) diff.push(`${k} số ${a.length}→${b?.length}`);
      for (const x of a) {
        const y = b?.find((z: any) => z.id === x.id && (x.charId === undefined || z.charId === x.charId) && (x.key === undefined || z.key === x.key));
        if (x.id === undefined) continue;
        if (!y) { diff.push(`${k} mất ${x.id}`); continue; }
        for (const f of Object.keys(x)) if (JSON.stringify(x[f]) !== JSON.stringify(y[f])) diff.push(`${k}.${x.name ?? x.templateId ?? x.id}.${f}: ${JSON.stringify(x[f]).slice(0, 80)} → ${JSON.stringify(y[f]).slice(0, 80)}`);
      }
    }
    // chơi được 1 màn
    await maze(page, src.data.characters[0].id, 'gen:forest:hl18');
    out('H', { tag, ngaySauNhap: dif(src.data, s0.data), len1_len2: dif(opens[0].data, opens[1].data), auto: opens[0].data.characters.map((c: any) => [c.name, c.level, c.gold, Object.keys(c.equipment).length, opens[0].data.items.filter((i: any) => i.charId === c.id).length, src.data.items.filter((i: any) => i.charId === c.id).length, Object.keys(c.skills ?? c.skillSlots ?? {}).length]) });
    out('G', { tag, tu: src.saveVersion, len: opens[0].saveVersion, keys: Object.fromEntries(Object.entries(src.data).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v])), diff: diff.slice(0, 30), nDiff: diff.length, mo2KhongDoi: JSON.stringify(opens[0].data) === JSON.stringify(opens[1].data), errs });
  });
}
