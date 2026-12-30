import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

// K-251230-525 · 0.9.4 · DR-04 màn Đăng ký (logo + anh hùng 58 %) + DR-05 HUD PC (≤ 1,13 px/đơn vị, nút ≤ 88 px, camera ×1,1).
// Nguồn: Docs/design/DR-04-05-SPEC.md v1.00 (origin/docs/us-093, 30/12). PHASE=before: chỉ chụp + đo (bản gốc), không khẳng định.
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/s525shots';
const BEFORE = process.env['PHASE'] === 'before';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(150_000);
const TAG = BEFORE ? 'truoc' : 'sau';

const VPS = [
  { name: '667x375', width: 667, height: 375, sa: [0, 0, 0, 0], touch: true },
  { name: '932x430', width: 932, height: 430, sa: [0, 0, 0, 0], touch: true },
  { name: '812x375-sa21', width: 812, height: 375, sa: [0, 47, 21, 47], touch: true },
  { name: '1366x768', width: 1366, height: 768, sa: [0, 0, 0, 0], touch: false },
  { name: '1920x1080', width: 1920, height: 1080, sa: [0, 0, 0, 0], touch: false },
];

for (const vp of VPS) {
  test.describe(`DR-04/05 · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: vp.touch, isMobile: vp.touch });
    const q = vp.sa.some((v) => v) ? `&sa=${vp.sa.join(',')}` : '';

    test.beforeEach(async ({ page }) => {
      await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
      await page.goto(`/?res=1${q}`);
      await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 30_000 });
    });

    test('DR-04 màn Đăng ký: 0 cuộn dọc, nút ≥ 44, hero 58 %, nút Chơi cao 64', async ({ page }) => {
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${SHOTS}/dang-ky-${TAG}-${vp.name}.png` });
      const m = await page.evaluate(() => {
        const root = document.querySelector('.lobby-reg, .register-panel')!.closest('.overlay') as HTMLElement;
        const small = [...document.querySelectorAll<HTMLElement>('.overlay button, .overlay input')].filter((el) => el.offsetParent && el.getBoundingClientRect().width > 0).map((el) => ({ t: el.dataset['testid'] ?? el.className, h: el.getBoundingClientRect().height, w: el.getBoundingClientRect().width })).filter((o) => o.h < 43.5 || o.w < 43.5);
        const hero = document.querySelector<HTMLElement>('.lobby-hero-img')?.getBoundingClientRect();
        const play = document.querySelector<HTMLElement>('[data-testid=start]')!.getBoundingClientRect();
        const z = Number(getComputedStyle(document.documentElement).getPropertyValue('--ui-z')) || 1;
        return { scrollY: document.scrollingElement!.scrollHeight - innerHeight, ovY: root.scrollHeight - root.clientHeight, small, heroH: hero ? hero.height / innerHeight : 0, playH: play.height / z, z, heads: document.querySelectorAll('.lobby-reg .class-card').length };
      });
      writeFileSync(`${SHOTS}/dang-ky-${TAG}-${vp.name}.json`, JSON.stringify(m));
      if (BEFORE) return;
      expect(m.scrollY, 'cuộn trang').toBeLessThanOrEqual(0);
      expect(m.ovY, 'cuộn lớp').toBeLessThanOrEqual(0);
      expect(m.small, 'nút/ô < 44 px').toEqual([]);
      expect(m.heroH).toBeGreaterThanOrEqual(0.575);
      expect(m.heroH).toBeLessThanOrEqual(0.6);
      expect(m.playH).toBeGreaterThanOrEqual(63.5);
      expect(m.heads).toBe(3);
      await expect(page.getByRole('button', { name: 'Chơi', exact: false }).filter({ hasText: '▶ Chơi' })).toBeVisible();
      await expect(page.locator('.lobby-logo')).toContainText('Mê Cung');
    });

    test('DR-04 đổi nghề đổi hero + tên, đổi Nam/Nữ đổi bộ hình', async ({ page }) => {
      if (BEFORE) return;
      const img = page.locator('.lobby-hero-img');
      await expect(img).toHaveAttribute('src', /guardian_m\.svg/);
      await expect(page.getByTestId('register-name')).toHaveValue('Sữa');
      await page.locator('.class-card').nth(1).click();
      await expect(img).toHaveAttribute('src', /ranger_m\.svg/);
      await expect(page.getByTestId('register-name')).toHaveValue('Bơ');
      await page.getByRole('button', { name: '👧 Nữ' }).click();
      await expect(img).toHaveAttribute('src', /ranger_f\.svg/);
      expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    });

    test('DR-05 HUD / nút / camera trong mê cung', async ({ page }) => {
      await page.getByTestId('register-name').press('Enter');
      await waitForMaze(page);
      await page.evaluate((s) => {
        const st = document.documentElement.style;
        st.setProperty('--sa-t', `${s[0]}px`); st.setProperty('--sa-r', `${s[1]}px`); st.setProperty('--sa-b', `${s[2]}px`); st.setProperty('--sa-l', `${s[3]}px`);
        window.dispatchEvent(new Event('resize'));
      }, vp.sa);
      await page.waitForTimeout(2500);
      const m = await page.evaluate(`(async () => {
        const { layout, ZOOM } = await import('/src/game/config.ts');
        const vpm = await import('/src/game/viewport.ts'); const hudScaleFor = vpm.hudScaleFor; const isPcLayout = vpm.isPcLayout ?? (() => false);
        const mz = window.__mca.maze();
        const cam = mz.cameras.main;
        const hud = window.__mca.hud();
        const btn = hud.touchUi ? hud.touchUi.buttonRects() : [];
        const panels = hud.panelRects();
        const rects = [...btn, ...panels].map((o) => o.r);
        // phần che: lưới 4 px trên canvas
        const cv = document.querySelector('canvas').getBoundingClientRect();
        let cov = 0, tot = 0;
        for (let y = cv.top; y < cv.bottom; y += 4) for (let x = cv.left; x < cv.right; x += 4) { tot++; if (rects.some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)) cov++; }
        const tiles = (cam.worldView.width / 64) * (cam.worldView.height / 64);
        return { hudK: layout.hudK, cssH: layout.cssH, w: layout.w, pc: isPcLayout(), expectK: Math.min(hudScaleFor(layout.cssH), layout.w / 880), pxPerUnit: layout.hudK * layout.cssH / 720, camK: cam.zoom / ZOOM, tilesW: cam.worldView.width / 64, tilesH: cam.worldView.height / 64, tiles, cover: cov / tot, free: tiles * (1 - cov / tot), btnMax: Math.max(0, ...btn.map((b) => Math.max(b.r.w, b.r.h))), btnMin: Math.min(...btn.filter((b) => b.r.w > 0 && b.r.h > 0).map((b) => Math.min(b.r.w, b.r.h))), nBtn: btn.length };
      })()`) as { hudK: number; cssH: number; w: number; pc: boolean; expectK: number; pxPerUnit: number; camK: number; tilesW: number; tilesH: number; tiles: number; cover: number; free: number; btnMax: number; btnMin: number; nBtn: number };
      writeFileSync(`${SHOTS}/hud-${TAG}-${vp.name}.json`, JSON.stringify(m));
      await page.screenshot({ path: `${SHOTS}/hud-${TAG}-${vp.name}.png` });
      if (BEFORE) return;
      expect(m.nBtn).toBeGreaterThan(0);
      expect(m.btnMin, 'nút ≥ 44').toBeGreaterThanOrEqual(44);
      if (vp.touch) {
        // điện thoại: không đổi — cùng công thức cũ, camera ×1,3
        expect(m.pc).toBe(false);
        expect(m.hudK).toBeCloseTo(m.expectK, 2);
        expect(m.camK).toBeCloseTo(1.3, 2);
      } else {
        expect(m.pc).toBe(true);
        expect(m.pxPerUnit, 'cỡ HUD px/đơn vị').toBeLessThanOrEqual(1.1301);
        expect(m.btnMax, 'nút lớn nhất (J = 1,5 × tb)').toBeLessThanOrEqual(88 * 1.5 + 1);
        expect(m.camK).toBeCloseTo(1.1, 2);
        const spec = vp.width === 1920 ? 167 : 149;
        expect(m.free, `ô thấy (spec ≈ ${spec})`).toBeGreaterThanOrEqual(spec * 0.85);
      }
    });
  });
}
