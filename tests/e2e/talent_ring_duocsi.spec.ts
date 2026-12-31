import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// S97-17 (K-251231-696) · Trấn Phái cây vòng tròn "Bình thuốc" của Dược Sĩ (US-097-9: AC-097-9-2, 9-10, 9-18). Bật bằng ?cls3. Ở Làng (Căn cứ ngoài ván).
// 667×375 và 932×430: 1 khung, 13 nút, không cuộn dọc, nút nhỏ ≥ 44 (lớn ≥ 56), không chồng, trong khung.
const SIZES = [
  { name: '667', w: 667, h: 375 },
  { name: '932', w: 932, h: 430 },
] as const;
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/wl696shots';
const IDS = ['loi1.1', 'loi1.2', 'loi1.f0', 'loi1.f1', 'loi2.1', 'vk1.1', 'vk1.2', 'vk2.1', 'vk2.2', 'vk3.1', 'ht1.1', 'ht1.2', 'ht1.3'];
const BOUGHT = ['loi1.1', 'loi1.2', 'loi1.f0', 'loi2.1', 'vk2.1', 'vk1.1', 'vk1.2'];

const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const node = (page: Page, id: string) => page.getByTestId(`talent-node-${id}`);

async function open(page: Page, size: (typeof SIZES)[number], level: number, marks: number[] = [], bought: readonly string[] = []) {
  await page.setViewportSize({ width: size.w, height: size.h });
  await newGameByKeyboard(page, 'Bo', { query: '&cls3' });
  const flags = [...marks.map((m) => `story:TL-alchemist-${m}`), ...bought.map((b) => `tal:alchemist:${b}`)];
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'alchemist', gender: 'male' }); app.content.talents.live = true; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag');`);
  await app(page, `await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-ring')).toBeVisible();
  await expect(node(page, 'loi1.1')).toBeVisible();
}

for (const size of SIZES)
  test.describe(`Trấn Phái vòng tròn · Dược Sĩ ${size.name}`, () => {
    test('1 khung, 13 nút, aria-label đủ, 0 tab hướng, điểm 0 khi chưa xong Thử Luyện', async ({ page }) => {
      await open(page, size, 1);
      await expect(page.getByTestId('talent-ring')).toHaveCount(1);
      await expect(page.getByTestId('talent-ring')).toHaveAttribute('data-class', 'alchemist');
      await expect(page.locator('[data-testid^="talent-node-"]:not([data-testid="talent-node-name"])')).toHaveCount(13);
      for (const id of IDS) await expect(node(page, id)).toHaveAttribute('aria-label', /^.+ · (lớn|nhỏ) · .+ · giá [123]$/);
      await expect(page.locator('[data-testid^="talent-tab"]')).toHaveCount(0);
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', 'Điểm Trấn Phái: đã dùng 0 trên 0, còn 0 điểm mở được');
    });

    test('0 cuộn dọc, nút nhỏ ≥ 44 lớn ≥ 56, 0 nút chồng, trong khung, không đè dải điểm / bảng chi tiết', async ({ page }) => {
      await open(page, size, 40, [10, 20, 30, 40], BOUGHT);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/ring-duocsi-${size.name}.png` });
      const r = await page.evaluate(`(() => {
        const bad = [];
        const ring = document.querySelector('[data-testid=talent-ring]');
        const R = ring.getBoundingClientRect();
        if (R.left < -0.5 || R.right > innerWidth + 0.5 || R.top < -0.5 || R.bottom > innerHeight + 0.5) bad.push('khung cây ngoài màn ' + JSON.stringify([R.left, R.top, R.right, R.bottom]));
        if (ring.scrollHeight > ring.clientHeight + 1 || ring.scrollWidth > ring.clientWidth + 1) bad.push('khung cây cuộn');
        if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('trang cuộn dọc');
        const nodes = [...document.querySelectorAll('[data-testid^="talent-node-"]')].filter((e) => e.tagName === 'BUTTON');
        const pts = document.querySelector('[data-testid=talent-points]').getBoundingClientRect();
        const det = document.querySelector('[data-testid=talent-detail]').getBoundingClientRect();
        const boxes = nodes.map((e) => ({ id: e.getAttribute('data-testid'), kind: e.getAttribute('data-kind'), r: e.getBoundingClientRect() }));
        for (const b of boxes) {
          const min = b.kind === 'major' ? 56 : 44;
          if (b.r.width < min - 0.5 || b.r.height < min - 0.5) bad.push(b.id + ' nhỏ ' + Math.round(b.r.width) + 'x' + Math.round(b.r.height));
          if (b.r.left < R.left - 0.5 || b.r.right > R.right + 0.5 || b.r.top < R.top - 0.5 || b.r.bottom > R.bottom + 0.5) bad.push(b.id + ' ra ngoài khung cây');
          if (!(b.r.right < pts.left || b.r.left > pts.right || b.r.bottom < pts.top || b.r.top > pts.bottom)) bad.push(b.id + ' đè dải điểm');
          if (!(b.r.right < det.left || b.r.left > det.right || b.r.bottom < det.top || b.r.top > det.bottom)) bad.push(b.id + ' đè bảng chi tiết');
        }
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i].r, c = boxes[j].r;
          const d = Math.hypot(a.left + a.width / 2 - (c.left + c.width / 2), a.top + a.height / 2 - (c.top + c.height / 2));
          if (d < (a.width + c.width) / 2 - 0.5) bad.push('giao hitbox ' + boxes[i].id + ' / ' + boxes[j].id);
        }
        return { n: nodes.length, bad };
      })()`);
      expect((r as { n: number }).n).toBe(13);
      expect((r as { bad: string[] }).bad).toEqual([]);
    });

    test('chạm lần 1 chọn, lần 2 mua đúng một lần; rẽ Vạc Độc khoá Phước Hồng', async ({ page }) => {
      await open(page, size, 30, [10, 20, 30], ['loi1.1', 'loi1.2']);
      await node(page, 'loi1.f0').click();
      await expect(node(page, 'loi1.f0')).toHaveAttribute('aria-pressed', 'true');
      await node(page, 'loi1.f0').click();
      await expect(node(page, 'loi1.f0')).toHaveAttribute('data-state', 'owned');
      await expect(node(page, 'loi1.f1')).toHaveAttribute('data-state', 'excl');
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', 'Điểm Trấn Phái: đã dùng 4 trên 8, còn 4 điểm mở được');
    });
  });
