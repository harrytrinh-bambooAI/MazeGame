import { expect, test } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate } from './helpers';

// K-251229-378 (luật 14, mẫu b373_number_sources): số nổi của renderer 3D (`?r3d=cel`, FxView 3D `number`) bắn cùng một điểm,
// đo cặp hộp chữ `.r3d-num` che nhau ≥ 50% theo thời gian.
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
test.setTimeout(180_000);

for (const v of SIZES) {
  test(`3D · số nổi không che nhau ≥ 50% @${v.w}x${v.h}`, async ({ page }) => {
    await page.setViewportSize({ width: v.w, height: v.h });
    await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
    await page.goto('/?r3d=cel');
    await page.getByTestId('register-name').fill('Kem');
    await submitCreate(page);
    await page.waitForFunction(() => !!window.__mca3d?.run(), null, { timeout: 30_000 });
    await page.waitForTimeout(600);
    const r = await page.evaluate(async () => {
      const run = window.__mca3d!.run() as unknown as { fx: { number(x: number, y: number, t: string, c: string, big?: boolean): void }; world: { hero: { pos: { x: number; y: number } } } };
      const { x, y } = run.world.hero.pos;
      const KINDS: [string, string, boolean][] = [
        ['312', '#FFFFFF', false], ['845', '#FFD23F', true], ['77', '#FFFFFF', false], ['+35', '#5CFF8A', false], ['KENG!', '#FF7A1A', false],
        ['+120 EXP', '#9BFF3C', false], ['+40 vàng', '#FFD23F', true], ['Khiên +20', '#2DE2FF', false], ['-18', '#FF4D4D', false], ['★', '#FFD23F', false], ['ĐỠ!', '#2DE2FF', false],
      ];
      type B = { x: number; y: number; width: number; height: number };
      const frac = (p: B, q: B) => {
        const iw = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x), ih = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
        return iw > 0 && ih > 0 ? (iw * ih) / Math.min(p.width * p.height, q.width * q.height) : 0;
      };
      let half = 0, maxActive = 0, maxFrac = 0;
      const sample = () => {
        const a = [...document.querySelectorAll('.r3d-num')].map((e) => e.getBoundingClientRect() as B);
        maxActive = Math.max(maxActive, a.length);
        for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const f = frac(a[i]!, a[j]!); maxFrac = Math.max(maxFrac, f); if (f >= 0.5) half++; }
      };
      for (let burst = 0; burst < 4; burst++) {
        for (const [t, c, big] of KINDS.slice(burst * 2, burst * 2 + 5)) run.fx.number(x, y, t, c, big);
        for (let k = 0; k < 2; k++) { await new Promise((res) => setTimeout(res, 60)); sample(); }
      }
      for (let k = 0; k < 20; k++) { await new Promise((res) => setTimeout(res, 50)); sample(); }
      return { half, maxActive, maxFrac: Math.round(maxFrac * 100) / 100 };
    });
    console.log(`3D@${v.w}x${v.h} ${JSON.stringify(r)}`);
    expect(r.maxActive).toBeGreaterThanOrEqual(5);
    expect(r.half, JSON.stringify(r)).toBe(0);
  });
}
