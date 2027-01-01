import { expect, test } from '@playwright/test';
import { appendFileSync } from 'node:fs';
import { ALL_TUTORIALS, waitForMaze } from './helpers';
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/ti121-tmp/out';
const TAG = process.env['TAG'] ?? 'x';
const OLD = process.env['DRIVER'] === 'old';
const UPTO = Number(process.env['UPTO'] ?? 4);
// Chỉ đặt khi dựng lại lỗi (cùng hạt giống cho hai nghề); lượt chấm KHÔNG đặt.
const PIN = process.env['PIN'] === '1';
for (const cls of (process.env['CLS'] ?? 'beastmaster').split(',')) {
  test(`${TAG} ${cls}`, async ({ browser }) => {
    test.setTimeout(3_600_000);
    const log = (s: string, v: unknown) => { const l = `${new Date().toTimeString().slice(0, 8)} [${TAG} ${cls}] ${s} ${JSON.stringify(v)}`; console.log('@@ ' + l); appendFileSync(`${OUT}/nhatky-${TAG}.log`, l + '\n'); };
    const shot = (n: string) => page.screenshot({ path: `${OUT}/${TAG}-${cls}-${n}.png` });
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
    await page.addInitScript((ids) => { localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })); }, ALL_TUTORIALS);
    await page.goto('/?res=1&cls4');
    await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 180_000 });
    if (cls !== 'guardian') await page.locator('.class-card', { has: page.getByTestId(`head-${cls}`) }).click();
    await page.getByTestId('register-name').fill('Thu');
    await page.keyboard.press('Enter');
    await waitForMaze(page);
    if (PIN) await page.evaluate(() => { const a = window.__mca!.app as any, orig = a.storyLevelId.bind(a), S: any = { 'MQ01-01': 'ef8b2df8', 'MQ01-02': '6442c814' }; a.storyLevelId = (q: any, d: any) => (S[q.id] ? `gen:forest:${S[q.id]}|s=${q.id}` : orig(q, d)); });
    const info = () => page.evaluate(() => {
      const a = window.__mca!.app as any, m: any = window.__mca!.maze(), w = m?.world, h = w?.heroes[0], c = a.character;
      return { screen: a.store.get().screen, level: String(a.store.get().levelId), lv: c?.level, cls: c?.classId, K: h?.skills?.K?.id ?? null, hp: h ? `${Math.round(h.hp)}/${h.maxHp}` : null, st: h?.state, t: w ? Math.round(w.time / 1000) : 0, pos: h ? [Math.round(h.pos.x), Math.round(h.pos.y)] : null,
        q: w?.quests?.map((x: any) => `${x.templateId}:${x.progress}/${x.target}`), cheats: a.store.get().settings.cheats, botWorldCu: m?.__bot ? m.__bot.w !== w : null };
    });
    // DRIVER=old: y nguyên bài lái của Anna (một bot gắn vào scene, không dựng lại khi sang màn).
    const drive = () => page.evaluate(async (old) => {
      const { Bot } = await import('/src/sim/bot.ts' as string);
      const m: any = window.__mca!.maze(); if (!m?.world) return;
      if (old) {
        if (m.__bot) return;
        const bot = new Bot(m.world); m.__bot = bot;
        m.events.on('prestep', () => window.__mca!.setInput(bot.input()));
        m.events.on('shutdown', () => window.__mca!.setInput(null));
        return;
      }
      if (m.__bot?.w === m.world) return;
      m.__bot = new Bot(m.world);
      if (m.__hooked) return;
      m.__hooked = true;
      m.events.on('prestep', () => window.__mca!.setInput(m.__bot.w === m.world ? m.__bot.input() : null));
      m.events.on('shutdown', () => window.__mca!.setInput(null));
    }, OLD);
    log('bat dau', await info());
    await page.evaluate(() => (window.__mca!.app as any).openJourneys('forest'));
    let sawK: any = null;
    for (let n = 1; n <= UPTO; n++) {
      const id = `MQ01-0${n}`;
      if (n === 1) { await page.getByTestId('journey-region-forest').waitFor({ timeout: 60_000 }); await page.getByTestId('journey-region-forest').tap(); }
      await expect(async () => {
        const d = page.getByRole('dialog').getByRole('button', { name: /Tiếp ▶|Lên đường|Xong|Đã hiểu/ }).first();
        if (await d.isVisible()) await d.tap({ timeout: 5000 });
        expect(await page.evaluate((i) => String((window.__mca!.app as any).store.get().levelId).includes(i), id)).toBe(true);
      }).toPass({ timeout: 180_000, intervals: [1000] });
      await page.waitForFunction((i) => String((window.__mca!.app as any).store.get().levelId).includes(i) && !!window.__mca!.maze(), id, { timeout: 120_000 });
      await page.waitForTimeout(1500);
      const t0 = Date.now();
      let last = 0, won = false, still: any = null, maxStill = 0, dumped = false, last_i: any = null;
      await shot(`${n}-1-vao`);
      log(id + ' vao', await info());
      while (Date.now() - t0 < 1_500_000) {
        const i = await info();
        last_i = i;
        if (i.K && !sawK) { sawK = { man: id, K: i.K, lv: i.lv, t: i.t }; log(id + ' chieu K lan dau', sawK); await shot(`${n}-2-chieuK`); }
        if (i.lv >= 3 && !i.K && i.screen === 'playing') log(id + ' CAP 3 MA CHUA CO K', i);
        if (i.screen === 'victory') { won = true; break; }
        if (i.screen === 'playing') await drive();
        // "Đứng": không rời quá 12 px và không tiến độ nhiệm vụ, đo theo giây trong game.
        if (i.screen === 'playing' && i.pos) {
          if (!still || Math.hypot(i.pos[0] - still.pos[0], i.pos[1] - still.pos[1]) > 12 || String(i.q) !== String(still.q)) still = i;
          else {
            maxStill = Math.max(maxStill, i.t - still.t);
            if (i.t - still.t >= 20 && !dumped) { dumped = true; await shot(`${n}-dung`); log(id + ' DUNG 20 s game', { ...i, input: await page.evaluate(() => (window.__mca!.maze() as any).__bot?.input()) }); if (OLD) break; }
          }
        }
        const dl = page.getByRole('dialog').getByRole('button', { name: /Tiếp ▶|Lên đường|Xong|Đã hiểu|Nhận/ }).first();
        if (await dl.isVisible()) await dl.tap({ timeout: 5000 }).catch(() => {});
        else for (const b of ['story-next', 'tutorial-ok', 'skill-popup-ok', 'boss-pick-ok', 'trial-done', 'lane-hint-close', 'pick-close']) {
          const loc = page.getByTestId(b).first();
          if (await loc.isVisible()) { await loc.tap({ timeout: 5000 }).catch(() => {}); break; }
        }
        if (Date.now() - last > 45_000) { log(id + ' dang chay', i); last = Date.now(); }
        if (i.t > 900) break;
        await page.waitForTimeout(700);
      }
      await page.evaluate(() => window.__mca!.setInput(null));
      await page.waitForTimeout(2500);
      await shot(`${n}-3-ket`);
      log(id + ' ket', { won, giay: Math.round((Date.now() - t0) / 1000), dungLauNhat_s_game: maxStill, ...(await info()), cuoiVong: last_i?.t, err: errs.slice(0, 3) });
      if (!won) break;
      if (n < UPTO) { await page.getByTestId('new-maze').tap(); await page.waitForTimeout(4000); }
    }
    log('KET', { sawK, err: errs.slice(0, 3) });
    await ctx.close();
  });
}
