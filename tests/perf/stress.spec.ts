import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from '../e2e/helpers';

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
