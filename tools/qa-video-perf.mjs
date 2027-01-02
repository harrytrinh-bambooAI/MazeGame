// QA V-PERF (Tiara QT-3): quay video + __perfLog của lớp ?perf=1 trên BẢN BUILD (vite preview). Số đo Chrome desktop giả lập, không phải điện thoại thật.
// Dùng: node tools/qa-video-perf.mjs <cảnh> <WxH|mobile> [giây=60]   cảnh: normal|crowd|boss2|boss3|race|probe
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
const [scene, size = '1280x720', secs = '60'] = process.argv.slice(2);
const BASE = process.env.BASE || 'http://localhost:5244';
const OUT = process.env.OUT || '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/perf';
const mobile = size === 'mobile';
const [W, H] = mobile ? [1334, 750] : size.split('x').map(Number);
const vp = mobile ? { width: 667, height: 375 } : { width: W, height: H };
const LEVEL = { normal: 'gen:forest:e2e', crowd: process.env.CROWD || 'gen:sun_moon_castle:h5', boss2: 'boss:sun_moon_castle', boss3: 'boss:sun_moon_castle', race: 'race:crystal_mine:1|t=cart' };
const TUT = ['move','telegraph','loot','skillK','night','shop','autosell','workshop','pet','hazard','bridge','lightchain','conveyor','fogLamp','rotor','sequence','spawner','anchor','pistonLever','rotroom','minecart','skillPages','variantBook','runeSlot','layers','station','collection'];
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const tag = `${scene}-${mobile ? 'mobile1334x750' : size}`;
const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, recordVideo: scene === 'probe' ? undefined : { dir: path.join(OUT, 'video-' + tag), size: { width: W, height: H } } });
await ctx.addInitScript((ids) => { localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })); localStorage.setItem('mca.partyGuide.seen', '1'); }, TUT);
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.goto(BASE + '/?res=1&perf=1&dev');
await page.getByTestId('register-name').waitFor();
await page.keyboard.type('Perf'); await page.keyboard.press('Enter');
await page.getByTestId('start').press('Enter'); // màn tạo bé hai bước: chọn bé → chọn nghề
await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30000 });
const load1 = (await import('node:os')).loadavg()[0];
if (scene === 'probe') {
  for (const r of ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']) for (const d of ['h1', 'h3', 'h5']) {
    const id = `gen:${r}:${d}`;
    const ok = await page.evaluate((id) => window.__mca.load(id, 'guardian', 'perf-1'), id);
    const n = await page.evaluate(() => window.__mca.maze()?.world.enemies.filter((e) => e.alive).length);
    console.log(id, ok, n);
  }
  await browser.close(); process.exit(0);
}
const ok = await page.evaluate((id) => window.__mca.load(id, 'guardian', 'perf-1'), LEVEL[scene]);
console.log('load', LEVEL[scene], ok);
await page.evaluate(() => { window.__mca.god(true); window.__mca.autoplay(true); });
const t0 = await page.evaluate(() => performance.now());
const start = Date.now();
let n = 0;
const sec = Number(secs);
const cx = vp.width / 2, cy = vp.height / 2;
let did2 = false, did3 = false;
while ((Date.now() - start) / 1000 < sec) {
  const el = (Date.now() - start) / 1000;
  if (scene === 'boss2' && !did2 && el > 12) { did2 = true; console.log('bossHp .6', await page.evaluate(() => window.__mca.bossHp(0.6))); }
  if (scene === 'boss3' && !did3 && el > 12) { did3 = true; console.log('bossHp .25', await page.evaluate(() => window.__mca.bossHp(0.25))); }
  if (el >= 10 && n < 20) { n++; if (mobile) await page.touchscreen.tap(cx, cy); else await page.keyboard.press('Space'); }
  await page.waitForTimeout(1000 - ((Date.now() - start) % 1000) + 5);
}
const log = await page.evaluate(() => window.__perfLog);
const shotTs = await page.evaluate(() => window.__mca.state());
const meta = { tag, scene, level: LEVEL[scene], size: `${W}x${H}`, viewport: vp, t0, load1, state: shotTs, node: process.version };
const chromes = 0;
fs.writeFileSync(path.join(OUT, `perflog-${tag}.json`), JSON.stringify({ meta, log }));
const vid = page.video();
await ctx.close();
if (vid) console.log('video', await vid.path());
await browser.close();
const s = log.filter((x) => x.t >= t0 + 10000);
console.log('samples', s.length, 'of', log.length);
