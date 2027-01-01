import { expect, test } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate } from './helpers';

// B-K-251229-373 (luật 14): MỌI nguồn số nổi của ván 2D đều đi qua FxView.number → bắn cùng một điểm đủ loại chữ
// (đòn thường, chí mạng, hạ gục, lộ yếu, hồi máu, KENG!, EXP, vàng, khiên, nhãn cỗ máy có icon, DỘI!, ‼️, ✨, 🏆),
// nhiều đợt cách 120 ms, đo cặp hộp chữ che nhau ≥ 50% theo thời gian: phải bằng 0.
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
test.setTimeout(180_000);

type B = { x: number; y: number; width: number; height: number };
type Fx = { number(x: number, y: number, t: string, c: string, big?: boolean, s?: number): void; numbers: { active: boolean; visible: boolean; text: string; getBounds(): B }[] };

for (const v of SIZES) {
  test(`mọi nguồn số nổi không che nhau ≥ 50% @${v.w}x${v.h}`, async ({ page }) => {
    await page.setViewportSize({ width: v.w, height: v.h });
    await page.addInitScript((s) => {
      localStorage.setItem('mca.settings.v1', JSON.stringify(s));
      localStorage.setItem('mca.partyGuide.seen', '1');
    }, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
    await page.goto('/?res=1');
    await page.getByTestId('register-name').click();
    await page.keyboard.type('Kem');
    await submitCreate(page, 'click');
    await page.waitForFunction(() => !!window.__mca);
    expect(await page.evaluate(() => window.__mca!.load('gen:forest:lvl56', 'guardian', 'lvl56'))).toBe(true);
    await page.evaluate(() => window.__mca!.god(true));
    const r = await page.evaluate(async () => {
      const m = (window.__mca!.hud() as unknown as { scene: { get(k: string): unknown } }).scene.get('Maze') as unknown as { fx: Fx; world: { hero: { pos: { x: number; y: number } } } };
      const { x, y } = m.world.hero.pos;
      const KINDS: [string, string, boolean, number][] = [
        ['312', '#FFFFFF', false, 1], ['845!', '#FF4D6D', true, 1.5], ['1200', '#FFD23F', true, 1.2], ['77!', '#FFD23F', true, 1], ['+35', '#5CFF8A', true, 1],
        ['KENG!', '#FF7A1A', false, 1], ['+120 EXP', '#9BFF3C', false, 1], ['+40 vàng', '#FFD23F', false, 1], ['Khiên +20', '#2DE2FF', false, 1], ['⚡LAN 3', '#FFFFFF', false, 1],
        ['🔥TÍCH ×4', '#FFFFFF', false, 1], ['DỘI!', '#FFD23F', false, 1], ['‼️', '#FF4D4D', true, 2], ['🏆', '#FFD23F', true, 1.6], ['-18', '#FF4D4D', false, 1],
      ];
      const frac = (p: B, q: B) => {
        const iw = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x), ih = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
        return iw > 0 && ih > 0 ? (iw * ih) / Math.min(p.width * p.height, q.width * q.height) : 0;
      };
      let half = 0, maxActive = 0, samples = 0;
      const sample = () => {
        const a = m.fx.numbers.filter((n) => n.active && n.visible && n.text).map((n) => n.getBounds());
        maxActive = Math.max(maxActive, a.length); samples++;
        for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (frac(a[i]!, a[j]!) >= 0.5) half++;
      };
      for (let burst = 0; burst < 4; burst++) {
        for (const [t, c, big, s] of KINDS.slice(burst * 3, burst * 3 + 6)) m.fx.number(x, y, t, c, big, s);
        for (let k = 0; k < 2; k++) { await new Promise((res) => setTimeout(res, 60)); sample(); }
      }
      for (let k = 0; k < 20; k++) { await new Promise((res) => setTimeout(res, 50)); sample(); }
      return { half, maxActive, samples };
    });
    expect(r.maxActive).toBeGreaterThanOrEqual(6);
    expect(r.half, JSON.stringify(r)).toBe(0);
  });
}
