import { expect, test } from '@playwright/test';
import { appendFileSync } from 'node:fs';
import { ALL_TUTORIALS, waitForMaze } from './helpers';
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/ti121-tmp/out';
const LEVEL = 'gen:forest:6442c814|s=MQ01-02';
test('ban phim qua cho dung (Goi Thu)', async ({ browser }) => {
  test.setTimeout(900_000);
  const log = (s: string, v: unknown) => { const l = `${new Date().toTimeString().slice(0, 8)} [kb] ${s} ${JSON.stringify(v)}`; console.log('@@ ' + l); appendFileSync(`${OUT}/nhatky-kb.log`, l + '\n'); };
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => { localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })); }, ALL_TUTORIALS);
  await page.goto('/?res=1&cls4');
  await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 180_000 });
  await page.locator('.class-card', { has: page.getByTestId('head-beastmaster') }).click();
  await page.getByTestId('register-name').fill('Thu');
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate((lv) => { const a = window.__mca!.app as any; void a.play(a.character.id, lv); }, LEVEL);
  await page.waitForFunction((lv) => (window.__mca!.app as any).store.get().levelId === lv && !!window.__mca!.maze()?.world, LEVEL, { timeout: 120_000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/kb-1-vao.png` });
  // Chỉ ĐỌC lưới để biết đi hướng nào; mọi di chuyển / bấm Dùng / đánh đều là phím thật.
  const look = (goal: { x: number; y: number } | null) => page.evaluate((goal) => {
    const a = window.__mca!.app as any, m: any = window.__mca!.maze(), w = m.world, h = w.heroes[0], T = 64, g = w.grid;
    const lights = w.level.spawns.filter((s: any) => s.kind === 'light' && !w.questDone.has(s.id));
    const s = [Math.floor(h.pos.x / T), Math.floor(h.pos.y / T)];
    const goals = goal ? [[Math.floor(goal.x / T), Math.floor(goal.y / T)]] : lights.map((l: any) => [l.tx, l.ty]);
    const key = (x: number, y: number) => y * g.w + x;
    const prev = new Map<number, number>([[key(s[0]!, s[1]!), -1]]);
    const q = [s]; let hit = -1, hitG: number[] | null = null;
    for (let i = 0; i < q.length && hit < 0; i++) {
      const [x, y] = q[i] as [number, number];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        const isGoal = goals.some((p) => p[0] === nx && p[1] === ny);
        if (prev.has(k) || (g.isSolid(nx, ny) && !isGoal)) continue;
        prev.set(k, key(x, y)); q.push([nx, ny]);
        if (isGoal) { hit = k; hitG = [nx, ny]; break; }
      }
    }
    let n = hit, len = 0;
    while (n >= 0 && prev.get(n)! >= 0 && prev.get(prev.get(n)!)! >= 0) { n = prev.get(n)!; len++; }
    return { screen: a.store.get().screen, t: w.time / 1000, x: h.pos.x, y: h.pos.y, hp: Math.round(h.hp), q: w.quests.map((x: any) => `${x.progress}/${x.target}`).join(),
      next: n >= 0 ? { x: (n % g.w) * T + 32, y: Math.floor(n / g.w) * T + 32 } : null, len, goal: hitG,
      use: w.nearbyInteractable()?.kind ?? null, foe: w.enemies.some((e: any) => e.targetable && Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y) < 1.7 * T) };
  }, goal);
  const held = new Set<string>();
  const hold = async (want: string[]) => {
    for (const k of [...held]) if (!want.includes(k)) { await page.keyboard.up(k); held.delete(k); }
    for (const k of want) if (!held.has(k)) { await page.keyboard.down(k); held.add(k); }
  };
  let goal: { x: number; y: number } | null = { x: 718, y: 1481 };
  let last = 0, lastPress = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 600_000) {
    const s = await look(goal);
    if (s.screen === 'victory') { log('THANG', s); break; }
    if (Date.now() - last > 15_000) { log('di', s); last = Date.now(); }
    const dlg = page.getByRole('dialog').getByRole('button', { name: /Tiếp ▶|Lên đường|Xong|Đã hiểu|Nhận/ }).first();
    if (await dlg.isVisible()) { await hold([]); await dlg.tap({ timeout: 5000 }).catch(() => {}); continue; }
    if (goal && Math.hypot(goal.x - s.x, goal.y - s.y) < 48) { await hold([]); log('QUA cho dung (718,1481) bang phim', s); await page.screenshot({ path: `${OUT}/kb-2-cho-dung.png` }); goal = null; continue; }
    if (s.use === 'light' && Date.now() - lastPress > 1500) { await hold([]); await page.keyboard.press('KeyE', { delay: 150 }); lastPress = Date.now(); log('bam E', s); continue; }
    if (s.foe && Date.now() - lastPress > 500) { await page.keyboard.press('KeyJ', { delay: 100 }); lastPress = Date.now(); }
    const to = s.next ?? (s.goal ? { x: s.goal[0]! * 64 + 32, y: s.goal[1]! * 64 + 32 } : null);
    const want: string[] = [];
    if (to) { const dx = to.x - s.x, dy = to.y - s.y; if (dx > 12) want.push('KeyD'); if (dx < -12) want.push('KeyA'); if (dy > 12) want.push('KeyS'); if (dy < -12) want.push('KeyW'); }
    await hold(want);
    await page.waitForTimeout(40);
  }
  await hold([]);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/kb-3-ket.png` });
  log('KET', await look(null));
  await ctx.close();
});
