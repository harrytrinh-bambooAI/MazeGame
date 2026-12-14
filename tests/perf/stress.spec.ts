import { expect, test } from '@playwright/test';
import { newGameByKeyboard, skipTutorials } from '../e2e/helpers';

// Ngân sách hiệu năng (Docs/PLAN 4.4). Chạy với project "perf" (GPU thật qua ANGLE/Metal). Máy CI không GPU
// là cổng chặn hồi quy thô; số đo thật trên thiết bị chuẩn ghi ở Docs/PROGRESS.md.
const P95_BUDGET_MS = Number(process.env.P95_BUDGET_MS ?? 17.5);
/** Thời gian xử lý game mỗi khung (mô phỏng + đồng bộ hình) — phải chừa chỗ cho trình duyệt vẽ trong 16,7 ms. */
const WORK_P95_BUDGET_MS = Number(process.env.WORK_P95_BUDGET_MS ?? 6);

test('PERF-01 · 40 quái + đạn + hiệu ứng vẫn mượt', async ({ page }) => {
  await newGameByKeyboard(page, 'Perf');
  const spawned = await page.evaluate(() => {
    window.__mca!.god(true);
    return window.__mca!.stress(40);
  });
  expect(spawned).toBe(40);
  // Bot đi vòng + chém liên tục để quái đuổi, bắn, va chạm.
  await page.evaluate(() => {
    let t = 0;
    setInterval(() => {
      t += 0.15;
      window.__mca!.setInput({ mx: Math.cos(t), my: Math.sin(t * 0.7), attack: true, interact: false });
    }, 50);
  });
  await page.waitForTimeout(1500); // khởi động, JIT
  await page.evaluate(() => window.__mca!.perfReset());
  await page.waitForTimeout(6000);
  const s = await page.evaluate(() => window.__mca!.perf()!);
  console.log('PERF-01', JSON.stringify(s));
  await page.screenshot({ path: 'test-results/perf-stress.png' });
  expect(s.frames).toBeGreaterThan(200);
  expect(s.p95).toBeLessThan(P95_BUDGET_MS);
  expect(s.workP95).toBeLessThan(WORK_P95_BUDGET_MS);
  expect(s.longFrames).toBe(0);
});

test('PERF-00 · màn bình thường (đối chiếu)', async ({ page }) => {
  await newGameByKeyboard(page, 'Base');
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__mca!.perfReset());
  await page.waitForTimeout(4000);
  const s = await page.evaluate(() => window.__mca!.perf()!);
  console.log('PERF-00', JSON.stringify(s));
  expect(s.workP95).toBeLessThan(WORK_P95_BUDGET_MS);
});

// US-VIS-07 / TC-PERF: ban đêm với 20 nguồn sáng (10 đèn tĩnh nướng sẵn + 10 đèn động bay quanh bé, cộng đèn trụ/trạm có sẵn).
// Đo bằng lớp thông số `?perf=1` (`window.__perfLog`, 1 mẫu/giây): FPS tb ≥ 55, tổng khung > 33 ms ≤ 3 trên 50 mẫu.
// Chỉ có nghĩa khi máy sạch (tải 1′ < 10, không chạy test khác) — xem Docs/qa/TC-PERF.md mục 1.
test('VIS-07 · đêm 20 nguồn sáng vẫn mượt (TC-PERF)', async ({ page }) => {
  test.setTimeout(180_000);
  await skipTutorials(page);
  await page.goto('/?res=1&perf=1');
  await page.waitForFunction(() => !!window.__mca?.load);
  expect(await page.evaluate(() => window.__mca!.load('gen:forest:e2e', 'guardian', 'vis7'))).toBe(true);
  await page.waitForFunction(() => !!window.__mca?.maze());
  const lights = await page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    window.__mca!.god(true);
    w.time = 5 * 60_000 + 60_000; // giữa đêm (qua 45 s co dần)
    const v = w.vision as unknown as { sources: { pos: { x: number; y: number }; radius: number }[]; bakeStatic(): void; update(...a: unknown[]): void };
    const h = w.hero.pos;
    for (let i = 0; i < 10; i++) v.sources.push({ pos: { x: h.x + Math.cos(i) * 32 * (2 + i), y: h.y + Math.sin(i) * 32 * (2 + i) }, radius: 2.5 });
    v.bakeStatic();
    // 10 đèn động: cộng vào mỗi lần tính tầm nhìn (như pet), bay vòng quanh bé.
    const orig = v.update.bind(v);
    v.update = (pos: { x: number; y: number }, r: number, extra: { pos: { x: number; y: number }; radius: number }[] = [], ...rest: unknown[]) => {
      const t = w.time / 1000;
      const more = Array.from({ length: 10 }, (_, i) => ({ pos: { x: pos.x + Math.cos(t + i) * 32 * 3, y: pos.y + Math.sin(t + i) * 32 * 3 }, radius: 2 }));
      return orig(pos, r, [...extra, ...more], ...rest);
    };
    return 10 + 10;
  });
  expect(lights).toBe(20);
  await page.evaluate(() => window.__mca!.autoplay(true));
  await page.waitForTimeout(10_000); // bỏ 10 s đầu (JIT, nạp atlas)
  await page.evaluate(() => (window.__perfLog!.length = 0));
  await page.waitForFunction(() => (window.__perfLog?.length ?? 0) >= 50, null, { timeout: 90_000 });
  const s = await page.evaluate(() => {
    const log = window.__perfLog!.slice(0, 50);
    return { n: log.length, fpsAvg: log.reduce((a, x) => a + x.fps, 0) / log.length, fpsMin: Math.min(...log.map((x) => x.fps)), slow: log.reduce((a, x) => a + x.slow, 0), phase: window.__mca!.maze()!.world.clock.phase };
  });
  console.log('VIS-07', JSON.stringify(s));
  expect(['night', 'dusk']).toContain(s.phase);
  expect(s.fpsAvg).toBeGreaterThanOrEqual(55);
  expect(s.slow).toBeLessThanOrEqual(3);
});
