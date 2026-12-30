import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-521 đợt 2 · Trấn Phái cây vòng tròn của Pháp sư và Xạ thủ (TRAN-PHAI-ASCENDANCY v1.07 §3, §7). Ở Làng (Căn cứ ngoài ván).
// 667×375, 932×430, 812×375 sa21 (--sa-l/r = 44, --sa-b = 21): không cuộn dọc, nút ≥ 44 (lớn ≥ 56), không chồng, trong khung.
const SIZES = [
  { name: '667', w: 667, h: 375, sa: [0, 0, 0, 0] },
  { name: '932', w: 932, h: 430, sa: [0, 0, 0, 0] },
  { name: '812 sa21', w: 812, h: 375, sa: [0, 44, 21, 44] },
] as const;
const SHOTS = '/Users/harry/.claude/jobs/51cfd598/tmp/b521work/shots';
const CLASSES = [
  { id: 'mage', label: 'Pháp sư', ids: ['loi1.1', 'loi1.2', 'loi1.3', 'loi2.1', 'he1.f0', 'he1.f1', 'he1.f2', 'vk1.1', 'vk1.2', 'vk2.1', 'vk2.2', 'ht1.1', 'ht1.2', 'ht1.3', 'ht2.1', 'ht2.2'], bought: ['loi1.1', 'ht1.1', 'vk2.1'] },
  { id: 'ranger', label: 'Xạ thủ', ids: ['loi1.1', 'loi1.2', 'loi2.1', 'loi2.2', 'he1.f0', 'he1.f1', 'he2.f0', 'he2.f1', 'vk1.1', 'vk2.1', 'vk3.1', 'vk4.1', 'ht1.1', 'ht1.2'], bought: ['loi1.1', 'loi2.1', 'ht1.1'] },
] as const;

const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const node = (page: Page, id: string) => page.getByTestId(`talent-node-${id}`);

/** Nghề `cls` cấp `level`, Thử Luyện `marks` đã xong, nút `bought` đã có, mở Balo → Sách → Trấn Phái ở Làng. */
async function open(page: Page, size: (typeof SIZES)[number], cls: string, level: number, marks: number[] = [], bought: readonly string[] = []) {
  await page.setViewportSize({ width: size.w, height: size.h });
  await newGameByKeyboard(page, 'Bo');
  const flags = [...marks.map((m) => `story:TL-${cls}-${m}`), ...bought.map((b) => `tal:${cls}:${b}`)];
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag');`);
  await app(page, `await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  if (size.sa.some((x) => x)) await page.evaluate((s) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(...s), [...size.sa]);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-ring')).toBeVisible();
  await expect(node(page, 'loi1.1')).toBeVisible();
  return id;
}

for (const cls of CLASSES)
  for (const size of SIZES) {
    test.describe(`Trấn Phái vòng tròn · ${cls.label} ${size.name}`, () => {
      test('1 khung, đủ nút, 0 tab hướng, aria-label đủ, điểm 0 khi chưa xong Thử Luyện', async ({ page }) => {
        await open(page, size, cls.id, 1);
        await expect(page.getByTestId('talent-ring')).toHaveCount(1);
        await expect(page.getByTestId('talent-ring')).toHaveAttribute('data-class', cls.id);
        await expect(page.locator('[data-testid^="talent-node-"]:not([data-testid="talent-node-name"])')).toHaveCount(cls.ids.length);
        for (const id of cls.ids) await expect(node(page, id)).toHaveAttribute('aria-label', /^.+ · (lớn|nhỏ) · .+ · giá [123]$/);
        await expect(page.locator('[data-testid^="talent-tab"]')).toHaveCount(0);
        await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', 'Điểm Trấn Phái: đã dùng 0 trên 0, còn 0 điểm mở được');
      });

      test('cây trong khung, 0 cuộn dọc, hitbox lớn ≥ 56 nhỏ ≥ 44, 0 nút chồng, không đè dải điểm / bảng chi tiết', async ({ page }) => {
        await open(page, size, cls.id, 40, [10, 20, 30, 40], cls.bought);
        await page.mouse.move(0, 0);
        await page.waitForTimeout(300);
        await page.screenshot({ path: `${SHOTS}/k521b-ring-${cls.id}-${size.name.replace(' ', '_')}.png` });
      const r = await page.evaluate(`(() => {
        const bad = [];
        const sa = { l: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sa-l')) || 0, r: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sa-r')) || 0, b: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sa-b')) || 0 };
        const ring = document.querySelector('[data-testid=talent-ring]');
        const R = ring.getBoundingClientRect();
        if (R.left < sa.l - 0.5 || R.right > innerWidth - sa.r + 0.5 || R.top < -0.5 || R.bottom > innerHeight - sa.b + 0.5) bad.push('khung cây ngoài vùng an toàn ' + JSON.stringify([R.left, R.top, R.right, R.bottom]));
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
          // Nút tròn (border-radius 50%, chạm cũng theo hình tròn): vùng chạm hai nút không giao khi khoảng cách tâm ≥ tổng bán kính.
          const a = boxes[i].r, c = boxes[j].r;
          const d = Math.hypot(a.left + a.width / 2 - (c.left + c.width / 2), a.top + a.height / 2 - (c.top + c.height / 2));
          if (d < (a.width + c.width) / 2 - 0.5) bad.push('giao hitbox ' + boxes[i].id + ' / ' + boxes[j].id + ' khe ' + Math.round(d - (a.width + c.width) / 2));
        }
        for (const el of document.querySelectorAll('.tr-book .hbtn, [data-testid=book-sub-kit], [data-testid=book-sub-talent]')) {
          const q = el.getBoundingClientRect();
          if (q.width < 43.5 || q.height < 43.5) bad.push(el.getAttribute('data-testid') + ' nút đầu hàng nhỏ ' + Math.round(q.width) + 'x' + Math.round(q.height));
          if (q.right > innerWidth - sa.r + 0.5 || q.left < sa.l - 0.5) bad.push(el.getAttribute('data-testid') + ' ngoài vùng an toàn');
        }
        return { n: nodes.length, bad };
      })()`);
        expect((r as { n: number }).n).toBe(cls.ids.length);
        expect((r as { bad: string[] }).bad).toEqual([]);
      });

      test('chạm lần 1 chọn, lần 2 mua đúng một lần; rẽ chọn 1 khoá các nút còn lại', async ({ page }) => {
        await open(page, size, cls.id, 20, [10, 20]);
        await node(page, 'he1.f0').click();
        await expect(node(page, 'he1.f0')).toHaveAttribute('aria-pressed', 'true');
        await expect(node(page, 'he1.f0')).toHaveAttribute('data-state', 'can');
        await node(page, 'he1.f0').click();
        await expect(node(page, 'he1.f0')).toHaveAttribute('data-state', 'owned');
        await expect(node(page, 'he1.f1')).toHaveAttribute('data-state', 'excl');
        await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', 'Điểm Trấn Phái: đã dùng 2 trên 5, còn 3 điểm mở được');
      });

      test('Đổi Lối ở Làng: 1 bước xác nhận, không phạt, nút đã mua giữ; tẩy gỡ nút (TC-092-5)', async ({ page }) => {
        const id = await open(page, size, cls.id, 22, [10, 20], ['loi1.1']);
        await expect(node(page, 'loi1.1')).toHaveAttribute('data-state', 'owned');
        const lane = () => app<string>(page, `return app.service.view('${id}').character.flags && Object.keys(app.service.view('${id}').character.flags).filter((f) => f.endsWith('.t0') && f.startsWith('tal:${cls.id}:')).join(',');`);
        const before = await lane();
        await page.getByTestId('talent-swap').click();
        await expect(page.getByTestId('talent-swap-ok')).toBeVisible();
        await page.getByTestId('talent-swap-ok').click();
        await expect.poll(lane).not.toBe(before);
        await expect(node(page, 'loi1.1')).toHaveAttribute('data-state', 'owned');
        await page.getByTestId('talent-reset').click();
        await page.getByTestId('talent-reset-ok').click();
        await expect(node(page, 'loi1.1')).toHaveAttribute('data-state', 'can');
        await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', 'Điểm Trấn Phái: đã dùng 0 trên 5, còn 5 điểm mở được');
      });
    });
  }
