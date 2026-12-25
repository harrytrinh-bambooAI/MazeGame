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

// BUG-H-19 · vùng an toàn tranh cảnh kết: tranh 480×270 phủ kín màn (932×430 cắt ~9% trên/dưới). Khung bao nội dung chính
// (boss, Bơ/Sữa/Kem, pet, 5 Đèn Trụ) tính theo toạ độ tranh từ cách đặt trong art/src/ending_scenes.mjs + khung alpha của
// sprite 128 px (đo bằng resvg) — đổi vị trí trong ending_scenes.mjs thì cập nhật bảng này. Quy về toạ độ màn theo khung
// `ending-art` thật, rồi kiểm: nằm trọn trong màn, không giao chấm tiến độ và nút Bỏ qua.
type Box = [number, number, number, number];
/** Khung alpha trong ô 128 (x0, y0, x1, y1) — neo chân (64, 112). */
const SPRITE: Record<string, Box> = {
  boss_moss_bear: [17, 3, 111, 121],
  boss_crystal_crab: [2, 54, 126, 120],
  boss_giant_mushroom: [16, 26, 112, 120],
  boss_mech_knight: [16, 6, 104, 120],
  boss_eclipse_dragon: [1, 7, 126, 120],
  ranger_m: [39, 21, 90, 117],
  guardian_m: [39, 19, 90, 117],
  mage_f: [35, 15, 93, 117],
  pet_fox: [40, 49, 93, 119],
  pet_turtle: [31, 58, 97, 119],
  pet_drone: [28, 42, 100, 116],
  pet_titach: [35, 41, 93, 115],
};
const place = (id: string, x: number, y: number, k: number, flip = false): Box => {
  const [a, b, c, d] = SPRITE[id]!;
  const [l, r] = flip ? [128 - c, 128 - a] : [a, c];
  return [x + (l - 64) * k, y + (b - 112) * k, x + (r - 64) * k, y + (d - 112) * k];
};
const PILLAR_X = [48, 136, 240, 344, 432];
const pillars = (k: number, yMid: number, ySide: number, fresh = -1): [string, Box][] =>
  PILLAR_X.map((x, j) => {
    const yb = j === 2 ? yMid : ySide;
    const top = j === fresh ? yb - 62 * k : yb - 48 * k; // trụ vừa sáng có chớp sao cao hơn
    return [`trụ ${j + 1}`, [x - 11 * k, top, x + 11 * k, yb]];
  });
const BOSS: Record<string, [string, number]> = {
  forest: ['boss_moss_bear', 1.25],
  crystal_mine: ['boss_crystal_crab', 1.3],
  mist_swamp: ['boss_giant_mushroom', 1.2],
  gear_citadel: ['boss_mech_knight', 1.25],
  sun_moon_castle: ['boss_eclipse_dragon', 1.25],
};
const ARTS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle', 'greet'];
function contentBoxes(art: string): [string, Box][] {
  if (art === 'greet')
    return [
      ['Bơ', place('ranger_m', 150, 218, 1.55)],
      ['Sữa', place('guardian_m', 240, 218, 1.55)],
      ['Kem', place('mage_f', 330, 218, 1.55)],
      ['pet cáo', place('pet_fox', 46, 226, 0.95)],
      ['pet rùa', place('pet_turtle', 98, 226, 0.95)],
      ['pet drone', place('pet_drone', 386, 226, 0.95, true)],
      ['pet ong', place('pet_titach', 432, 190, 0.95, true)],
      ...pillars(0.85, 114, 120),
    ];
  const [id, k] = BOSS[art]!;
  return [['boss', place(id, 240, 214, k)], ...pillars(1, 112, 118, ARTS.indexOf(art))];
}
const hit = (a: { x: number; y: number; width: number; height: number }, b: Box) =>
  a.x < b[2] && b[0] < a.x + a.width && a.y < b[3] && b[1] < a.y + a.height;

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h} vùng an toàn`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('H-19 · 6 tranh: boss/nhân vật/pet/Đèn Trụ trọn trong màn, không bị chấm tiến độ hay nút Bỏ qua đè', async ({ page }) => {
      test.setTimeout(150_000);
      await newGameByKeyboard(page, 'End');
      await page.evaluate(() => window.__mca!.app.store.set({ ending: { id: 9002, mode: 'replay' } }));
      const dots = (await page.locator('.end-dots').boundingBox())!;
      const skip = (await page.getByTestId('ending-skip').boundingBox())!;
      const bad: string[] = [];
      for (const [i, art] of ARTS.entries()) {
        const el = page.locator(`[data-testid="ending-art"][data-art="${art}"]`);
        await expect(el).toBeVisible({ timeout: 15_000 });
        await page.waitForTimeout(1000); // end-in 900 ms
        const a = (await el.boundingBox())!;
        const sx = a.width / 480, sy = a.height / 270;
        for (const [name, [x0, y0, x1, y1]] of contentBoxes(art)) {
          const s: Box = [a.x + x0 * sx, a.y + y0 * sy, a.x + x1 * sx, a.y + y1 * sy];
          const where = `${art}/${name} [${s.map((v) => Math.round(v)).join(',')}]`;
          if (s[0] < 0 || s[1] < 0 || s[2] > w || s[3] > h) bad.push(`${where} ra ngoài màn`);
          if (hit(dots, s)) bad.push(`${where} dưới chấm tiến độ`);
          if (hit(skip, s)) bad.push(`${where} dưới nút Bỏ qua`);
        }
        await page.screenshot({ path: `${SHOTS}/${w}x${h}-${i + 1}-${art}.png` });
      }
      console.log(`[${w}x${h}] H-19 dots [${Math.round(dots.x)},${Math.round(dots.y)} ${Math.round(dots.width)}x${Math.round(dots.height)}] skip [${Math.round(skip.x)},${Math.round(skip.y)}] lỗi ${bad.length}`);
      expect(bad).toEqual([]);
    });
  });
}
