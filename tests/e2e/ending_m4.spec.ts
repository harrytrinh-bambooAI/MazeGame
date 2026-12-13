import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// US-M4X-33 cảnh kết: nút Bỏ qua ⏭ ≥ 48 px, nằm trong màn, biểu tượng tương phản ≥ 3:1 với nền nút, nền nút tương phản
// ≥ 3:1 với tranh (đo điểm ảnh tranh ngay sau nút); không cuộn. Bấm Bỏ qua → đóng cảnh. Ảnh: UISIZES_SHOTS hoặc test-results-ending/.
const SHOTS = process.env.UISIZES_SHOTS ?? 'test-results-ending';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('X-33 · nút Bỏ qua 48 px, biểu tượng rõ (≥ 3:1), bấm thì đóng cảnh', async ({ page }) => {
      await newGameByKeyboard(page, 'End');
      await page.evaluate(() => window.__mca!.app.store.set({ ending: { id: 9001, mode: 'replay' } }));
      const skip = page.getByTestId('ending-skip');
      await expect(skip).toBeVisible();
      await expect(page.getByTestId('ending-art').first()).toBeVisible();
      await page.waitForTimeout(1200); // tranh hiện xong (end-in 900 ms)
      const bb = (await skip.boundingBox())!;
      const m = await skip.evaluate((el) => {
        const lum = ([r, g, b]: number[]) => {
          const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
        };
        const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const rgb = (t: string) => t.match(/[\d.]+/g)!.map(Number);
        const cs = getComputedStyle(el);
        const bg = rgb(cs.backgroundColor);
        const icon = el.querySelector('svg');
        const fg = rgb(getComputedStyle(icon ?? el).color);
        const border = rgb(cs.borderTopColor);
        return {
          alpha: bg[3] ?? 1,
          iconVsBg: ratio(lum(fg), lum(bg)),
          borderVsBg: ratio(lum(border), lum(bg)),
          bgLum: lum(bg),
          borderW: parseFloat(cs.borderTopWidth),
          hasSvg: !!icon,
        };
      });
      // Màu tranh ngay bên trái nút (điểm ảnh thật), so với nền nút.
      const png = await page.screenshot({ clip: { x: Math.max(0, bb.x - 14), y: bb.y + bb.height / 2 - 2, width: 4, height: 4 } });
      const art = await page.evaluate(async (b64) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const x = c.getContext('2d')!;
        x.drawImage(img, 0, 0);
        const d = x.getImageData(1, 1, 1, 1).data;
        const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(d[0]!) + 0.7152 * f(d[1]!) + 0.0722 * f(d[2]!);
      }, png.toString('base64'));
      const btnVsArt = (Math.max(art, m.bgLum) + 0.05) / (Math.min(art, m.bgLum) + 0.05);
      console.log(`[${w}x${h}] X-33 skip ${Math.round(bb.width)}x${Math.round(bb.height)} svg ${m.hasSvg} nền α ${m.alpha} icon/nền ${m.iconVsBg.toFixed(2)} viền/nền ${m.borderVsBg.toFixed(2)} viền ${m.borderW}px nút/tranh ${btnVsArt.toFixed(2)}`);
      await page.screenshot({ path: `${SHOTS}/ending-skip-${w}x${h}.png` });
      await page.screenshot({ path: `${SHOTS}/ending-skip-zoom-${w}x${h}.png`, clip: { x: bb.x - 40, y: bb.y - 30, width: bb.width + 52, height: bb.height + 42 } });
      expect(bb.width).toBeGreaterThanOrEqual(48);
      expect(bb.height).toBeGreaterThanOrEqual(48);
      expect(bb.x + bb.width).toBeLessThanOrEqual(w);
      expect(bb.y + bb.height).toBeLessThanOrEqual(h);
      expect(m.alpha).toBeGreaterThanOrEqual(0.85);
      expect(m.iconVsBg).toBeGreaterThanOrEqual(3);
      expect(Math.max(btnVsArt, m.borderVsBg)).toBeGreaterThanOrEqual(3);
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
      await skip.click();
      await expect(page.getByTestId('ending')).toHaveCount(0);
    });
  });
}
