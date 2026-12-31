// K-251231-841 (Helen) · TC-098-NM-9: bản lưu THẬT do 0.9.7 tạo (IndexedDB), mở lại bằng bản mới trên cùng origin.
// Chạy từ gốc repo mới: OLD_DIR=<thư mục mã origin/release/0.9.7 có node_modules> PW_PORT=5383 node tests/e2e/k841/nm9.mjs
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const PORT = Number(process.env.PW_PORT ?? 5383);
const URL = `http://localhost:${PORT}/?res=1&cls2&cls3`;
const OUT = process.env.OUT ?? 'test-results';
mkdirSync(OUT, { recursive: true });
const serve = async (cwd) => {
  const p = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort'], { cwd, env: { ...process.env, VITE_LAN: '1' }, stdio: 'ignore' });
  for (let i = 0; i < 240; i++) {
    if (p.exitCode !== null) throw new Error('vite chết (cổng bận?)');
    if (await fetch(`http://localhost:${PORT}/`).then((r) => r.ok, () => false)) return p;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('vite không lên');
};
const open = async () => {
  // Trình duyệt thường (không persistent): hồ sơ persistent headless không mở được IndexedDB → app chạy chế độ không lưu.
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ['move', 'telegraph', 'loot', 'skillK', 'night', 'shop', 'autosell', 'workshop', 'pet', 'hazard', 'bridge', 'lightchain', 'conveyor', 'skillPages', 'variantBook', 'runeSlot', 'station', 'collection'], coachDone: ['*'] }));
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(URL);
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title', null, { timeout: 120_000 });
  return { browser, page, errors };
};
const data = (page, id) =>
  page.evaluate(async (id) => {
    const s = JSON.parse(await window.__mca.app.service.exportCharacter(id));
    const c = s.character;
    return { app: __APP_VERSION__ ?? null, name: c.name, cls: c.classId, level: c.level, exp: c.exp, gold: c.gold, equipment: JSON.stringify(c.equipment), items: s.items.map((i) => i.id).sort().join(), saveVersion: s.saveVersion };
  }, id).catch(async () =>
    page.evaluate(async (id) => {
      const s = JSON.parse(await window.__mca.app.service.exportCharacter(id));
      const c = s.character;
      return { name: c.name, cls: c.classId, level: c.level, exp: c.exp, gold: c.gold, equipment: JSON.stringify(c.equipment), items: s.items.map((i) => i.id).sort().join(), saveVersion: s.saveVersion };
    }, id));
const waitLevel = (page) => page.waitForFunction(() => window.__mca.maze()?.world.level.id.endsWith('|s=MQ01-03'), null, { timeout: 90_000 });

const cases = [];
for (const [cls, tag] of [['assassin', 'S'], ['alchemist', 'D']]) for (const lv of [3, 6, 9]) cases.push({ cls, lv, name: `${tag}${lv}cu` });

let server = await serve(process.env.OLD_DIR);
let results = [];
let failed = 0;
try {
  const { browser, page, errors } = await open();
  cases.length = Math.min(cases.length, Number(process.env.ONLY ?? cases.length));
  for (const c of cases) {
    c.id = await page.evaluate(async ({ cls, lv, name }) => {
      const app = window.__mca.app;
      const ch = await app.createCharacter({ name, classId: cls, gender: 'male' });
      await app.play(ch.id, 'village');
      app.updateSettings({ cheats: true });
      for (const line of [`level ${lv}`, 'co story:MQ01-01', 'co story:MQ01-02', 'vang 123']) await app.runCheat(line);
      app.updateSettings({ cheats: false });
      await app.play(ch.id, 'gen:forest:a|s=MQ01-03');
      return ch.id;
    }, c);
    await waitLevel(page);
    await page.waitForTimeout(1500);
    c.oldK = await page.evaluate(() => window.__mca.maze().world.hero.skills.K?.id ?? null);
    c.oldStep = await page.evaluate(() => window.__mca.maze().world.quests.find((q) => q.templateId === 'st_skill')?.progress);
    await page.evaluate(async () => { await window.__mca.app.quitToTitle(); });
    await page.waitForFunction(() => window.__mca.app.store.get().screen === 'title');
    c.old = await data(page, c.id);
    console.log('OLD', JSON.stringify({ name: c.name, lv: c.old.level, gold: c.old.gold, oldK: c.oldK, step: c.oldStep }));
  }
  console.log('OLDLIST', JSON.stringify(await page.evaluate(async () => (await window.__mca.app.service.listCharacters()).map((x) => `${x.name}:${x.level}`))));
  console.log('OLD errors', JSON.stringify(errors));
  // Giữ NGUYÊN trình duyệt (cùng IndexedDB), chỉ đổi máy chủ sang mã mới rồi tải lại, đúng đường bé cập nhật app.
  await page.goto('about:blank');
  server.kill();
  await new Promise((r) => server.once('exit', r));
  server = await serve(process.env.NEW_DIR ?? process.cwd());
  errors.length = 0;
  await page.goto(URL);
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title', null, { timeout: 120_000 });
  console.log('NEWLIST', JSON.stringify(await page.evaluate(async () => (await window.__mca.app.service.listCharacters()).map((x) => `${x.name}:${x.level}`))));
  for (const c of cases) {
    const r = { name: c.name, lv: c.lv, oldK: c.oldK };
    try {
      const before = await data(page, c.id);
      r.same = ['name', 'cls', 'level', 'exp', 'gold', 'equipment', 'items'].filter((k) => before[k] !== c.old[k]);
      await page.getByTestId('continue').filter({ hasText: c.name }).click({ timeout: 30_000 });
      await page.waitForFunction(() => window.__mca.maze(), null, { timeout: 90_000 });
      r.landed = await page.evaluate(() => window.__mca.maze().world.level.id);
      if (!r.landed.endsWith('|s=MQ01-03')) await page.evaluate(async (id) => { await window.__mca.app.play(id, 'gen:forest:a|s=MQ01-03'); }, c.id);
      await waitLevel(page);
      await page.waitForTimeout(1500);
      const snap = () => page.evaluate(() => { const w = window.__mca.maze().world; return { K: w.hero.skills.K?.id ?? null, q: w.quests.map((x) => `${x.templateId}:${x.progress}${w.stageLocked(x) ? ':khoá' : ''}`) }; });
      r.pre = await snap();
      await page.keyboard.down('k');
      await page.waitForTimeout(250);
      await page.keyboard.up('k');
      await page.waitForFunction(() => window.__mca.maze().world.quests.find((q) => q.templateId === 'st_skill').progress === 1, null, { timeout: 20_000 });
      r.post = await snap();
      await page.screenshot({ path: `${OUT}/k841-nm9-${c.name}.png` });
      await page.evaluate(async () => { await window.__mca.app.quitToTitle(); });
      await page.waitForFunction(() => window.__mca.app.store.get().screen === 'title');
      const after = await data(page, c.id);
      r.afterDiff = ['name', 'cls', 'level', 'gold', 'equipment'].filter((k) => after[k] !== c.old[k]);
      r.ok = r.same.length === 0 && r.afterDiff.length === 0 && c.oldK === null && r.pre.K !== null && r.post.q.some((x) => x.startsWith('st_skill:1'));
    } catch (e) {
      r.ok = false;
      r.error = String(e).split('\n')[0];
    }
    if (!r.ok) failed++;
    console.log('NEW', JSON.stringify(r));
  }
  console.log('NEW errors', JSON.stringify(errors), `FAILED ${failed}/${cases.length}`);
  if (errors.length) failed++;
  await browser.close();
} finally {
  server.kill();
}
process.exit(failed ? 1 : 0);
