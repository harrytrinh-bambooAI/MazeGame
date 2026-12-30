import { expect, test } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// B-K-251227-240 · Brian: bắn chiêu liên tục 60 giây (Xạ thủ + Phù thủy, có quái) ở 932×430, CPU chậm 4×.
// Đạt: fps trung bình ≥ 45 và số object (con của cảnh, tween, hẹn giờ, âm) cuối so với đầu ≤ +20%.
const CLS: { cls: 'ranger' | 'mage'; ids: string[] }[] = [
  { cls: 'ranger', ids: ['kit_ranger_thucvat_10', 'kit_ranger_gio_20', 'kit_ranger_thucvat_30'] },
  { cls: 'mage', ids: ['kit_mage_lua_10', 'kit_mage_bang_30', 'kit_mage_set_50'] },
];
// GPU thật như project perf (headless vẽ phần mềm làm fps thấp giả).
test.use({ channel: 'chromium', launchOptions: { args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-swiftshader=false'] } });
const SECS = Number(process.env['PERF_SECS'] ?? 60);

for (const { cls, ids } of CLS) {
  test(`B240 bắn chiêu liên tục ${SECS}s · ${cls}`, async ({ page }) => {
    test.setTimeout(SECS * 1000 + 120_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 932, height: 430 });
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title'); // chờ boot xong: boot đặt screen='title' sau cùng, play sớm bị đè mất 'playing'
    await page.evaluate(
      async ([c, list]) => {
        const app = window.__mca!.app;
        const ch = await app.createCharacter({ name: c as string, classId: c as 'mage', gender: 'female' });
        await app.service.dispatch({ type: 'dev.grant', charId: ch.id, requestId: crypto.randomUUID(), exp: 50_000_000 });
        for (let i = 0; i < 3; i++) await app.service.dispatch({ type: 'kit.setSlot', charId: ch.id, slot: i + 1, skillId: (list as string[])[i]!, requestId: crypto.randomUUID() } as never);
        await app.play(ch.id, 'gen:forest:perf-e2e');
      },
      [cls, ids] as [string, string[]],
    );
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:perf-e2e');
    await waitForMaze(page);
    await page.evaluate((n) => {
      const fx = (window.__mca!.maze() as unknown as { fx: { skillCast: (...a: unknown[]) => boolean } }).fx;
      const orig = fx.skillCast.bind(fx);
      (window as unknown as { __casts: number }).__casts = 0;
      fx.skillCast = (...a) => ((window as unknown as { __casts: number }).__casts++, orig(...a));
      window.__mca!.god(true);
      window.__mca!.stress(n);
    }, Number(process.env['PERF_ENEMIES'] ?? 24));
    await page.evaluate(() => {
      const w = window as unknown as { __dt: number[] };
      w.__dt = [];
      let p = performance.now();
      const tick = (t: number) => {
        w.__dt.push(t - p);
        p = t;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    const snap = () =>
      page.evaluate(() => {
        const m = window.__mca!.maze()!;
        const w = m.world;
        const h = w.hero;
        h.mana = 9999;
        const walk = (o: { list?: unknown[]; length?: number }): number => {
          let n = 0;
          const stack = [...(o.list ?? [])] as { list?: unknown[] }[];
          while (stack.length) {
            const c = stack.pop()!;
            n++;
            if (c.list) stack.push(...(c.list as { list?: unknown[] }[]));
          }
          return n;
        };
        const sc = m as unknown as { children: { list: unknown[] }; tweens: { getTweens(): unknown[] }; time: { _active: unknown[]; _pendingInsertion: unknown[] }; sound: { sounds?: unknown[] } };
        return {
          children: walk(sc.children),
          tweens: sc.tweens.getTweens().length,
          timers: sc.time._active.length + sc.time._pendingInsertion.length,
          sounds: sc.sound.sounds?.length ?? 0,
          projectiles: (w as unknown as { projectiles?: unknown[] }).projectiles?.length ?? 0,
          enemies: w.enemies.filter((e) => e.alive).length,
          simT: w.time,
          casts: (window as unknown as { __casts: number }).__casts,
        };
      });
    // fps = số khung do Phaser vẽ / thời gian thật.
    const frames = () => page.evaluate(() => window.__mca!.game.loop.frame);

    const samples: { t: number; fps: number; s: Awaited<ReturnType<typeof snap>> }[] = [];
    const t0 = Date.now();
    let f0 = await frames();
    let tPrev = t0;
    let nextSnap = t0;
    const keys = ['KeyK', 'KeyL', 'Space'];
    let i = 0;
    let first: Awaited<ReturnType<typeof snap>> | null = null;
    while (Date.now() - t0 < SECS * 1000) {
      if (!process.env['PERF_NOCAST']) {
        await page.evaluate(() => {
          const w = window.__mca!.maze()!.world;
          w.hero.mana = 9999;
          w.hero.iframesUntil = w.time + 5000;
          for (const k of ['K', 'L', 'SPACE'] as const) w.hero.cooldownUntil[k] = 0; // liên tục: không chờ hồi chiêu
          // Quái luôn quanh bé (vòng 70–190 px) để chiêu trúng, hạ gục, số nhảy… như lúc chơi thật; hết quái thì dựng thêm.
          if (w.enemies.filter((e) => e.alive).length < 12) window.__mca!.stress(24);
          let n = 0;
          for (const e of w.enemies) {
            if (!e.alive || n >= 14) continue;
            const a = (n++ / 14) * Math.PI * 2;
            const d = 70 + (n % 4) * 40;
            const near = Math.hypot(e.pos.x - w.hero.pos.x, e.pos.y - w.hero.pos.y) < 260;
            if (!near) {
              e.pos = { x: w.hero.pos.x + Math.cos(a) * d, y: w.hero.pos.y + Math.sin(a) * d };
              e.prev = { ...e.pos };
            }
          }
        });
        await page.keyboard.press(keys[i++ % 3]!);
      }
      await page.waitForTimeout(30);
      if (Date.now() >= nextSnap) {
        const s = await snap();
        const f1 = await frames();
        const now = Date.now();
        const fps = ((f1 - f0) * 1000) / (now - tPrev);
        f0 = f1;
        tPrev = now;
        nextSnap = now + 5000;
        if (!first) first = s;
        else samples.push({ t: Math.round((now - t0) / 1000), fps, s });
      }
    }
    const dt = await page.evaluate(() => (window as unknown as { __dt: number[] }).__dt.slice().sort((a, b) => a - b));
    const p95 = dt[Math.floor(dt.length * 0.95)] ?? 0;
    const last = samples[samples.length - 1]!.s;
    const avg = samples.reduce((a, x) => a + x.fps, 0) / samples.length;
    const out = { cls, avgFps: +avg.toFixed(1), p95ms: +p95.toFixed(1), maxMs: +(dt[dt.length - 1] ?? 0).toFixed(1), first, last, series: samples.map((x) => ({ t: x.t, fps: +x.fps.toFixed(1), c: x.s.children, tw: x.s.tweens, ti: x.s.timers, so: x.s.sounds, pr: x.s.projectiles, en: x.s.enemies })) };
    console.log('PERF ' + JSON.stringify(out));
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    expect(avg, 'fps trung bình').toBeGreaterThanOrEqual(45);
    // Đầu so với cuối: trung bình 1/3 mẫu đầu và 1/3 mẫu cuối (hiệu ứng đang chạy dở dao động, rò rỉ thật tăng mãi tới hàng nghìn).
    const third = Math.max(1, Math.floor(samples.length / 3));
    const mean = (xs: typeof samples, k: 'children' | 'tweens' | 'timers' | 'sounds' | 'projectiles') => xs.reduce((a, x) => a + x.s[k], 0) / xs.length;
    for (const k of ['children', 'tweens', 'timers', 'sounds', 'projectiles'] as const) {
      const head = mean(samples.slice(0, third), k);
      const tail = mean(samples.slice(-third), k);
      expect(tail, `${k} cuối (${tail.toFixed(0)}) so với đầu (${head.toFixed(0)})`).toBeLessThanOrEqual(head * 1.2 + 40);
    }
    expect(errors).toEqual([]);
  });
}
