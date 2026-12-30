import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-521 · Trấn Phái cây vòng tròn của Hộ vệ (TRAN-PHAI-RING v1.02, AC-E2-3-1…20 phần Hộ vệ). Ở Làng (Căn cứ ngoài ván).
// 667×375, 932×430, 812×375 sa21 (--sa-l/r = 44, --sa-b = 21): không cuộn, nút ≥ 44 (lớn ≥ 56), không chồng, trong khung.
const SIZES = [
  { name: '667', w: 667, h: 375, sa: [0, 0, 0, 0] },
  { name: '932', w: 932, h: 430, sa: [0, 0, 0, 0] },
  { name: '812 sa21', w: 812, h: 375, sa: [0, 44, 21, 44] },
] as const;
const SHOTS = '/Users/harry/.claude/jobs/51cfd598/tmp/b521work/shots';
const IDS = ['loi1.1', 'loi1.2', 'loi2.1', 'loi2.2', 'he1.f0', 'he1.f1', 'he2.f0', 'he2.f1', 'vk1.1', 'vk1.2', 'vk2.1', 'vk2.2', 'ht1.1', 'ht1.2', 'ht2.1', 'ht2.2'];

const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const node = (page: Page, id: string) => page.getByTestId(`talent-node-${id}`);

/** Hộ vệ cấp `level`, Thử Luyện `marks` đã xong, nút `bought` đã có (cờ mới hoặc cũ), mở Balo → Sách → Trấn Phái ở Làng. */
async function open(page: Page, size: (typeof SIZES)[number], level: number, marks: number[] = [], bought: string[] = []) {
  await page.setViewportSize({ width: size.w, height: size.h });
  await newGameByKeyboard(page, 'Bo');
  const flags = [...marks.map((m) => `story:TL-guardian-${m}`), ...bought.map((b) => `tal:guardian:${b}`)];
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); app.content.talents.live = true; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag');`);
  await app(page, `await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  if (size.sa.some((x) => x)) await page.evaluate((s) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(...s), [...size.sa]);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-ring')).toBeVisible();
  await expect(node(page, 'loi1.1')).toBeVisible();
  return id;
}

const points = (page: Page) => page.getByTestId('talent-points').getAttribute('aria-label');

for (const size of SIZES) {
  test.describe(`Trấn Phái vòng tròn · Hộ vệ ${size.name}`, () => {
    test('AC-E2-3-1/-6 · 1 khung, 16 nút, 0 tab hướng, tên chỉ hiện ở bảng chi tiết, aria-label đủ', async ({ page }) => {
      await open(page, size, 1);
      await expect(page.getByTestId('talent-ring')).toHaveCount(1);
      await expect(page.getByTestId('talent-ring')).toHaveAttribute('data-class', 'guardian');
      await expect(page.locator('[data-testid^="talent-node-"]:not([data-testid="talent-node-name"])')).toHaveCount(16);
      for (const id of IDS) await expect(node(page, id)).toHaveAttribute('aria-label', /^.+ · (lớn|nhỏ) · .+ · giá [123]$/);
      await expect(page.locator('[data-testid^="talent-tab"]')).toHaveCount(0);
      const txt = await page.getByTestId('talent-ring').innerText();
      for (const name of ['Nổ Sớm', 'Kiếm Sắc', 'Lao Cứu', 'Da Dày']) expect(txt).not.toContain(name);
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', 'Điểm Trấn Phái: đã dùng 0 trên 0, còn 0 điểm mở được');
    });

    test('AC-E2-3-2/-4/-5 · cây trong khung, không cuộn, hitbox lớn ≥ 56 nhỏ ≥ 44, 0 nút chồng, không đè dải điểm / bảng chi tiết', async ({ page }) => {
      await open(page, size, 40, [10, 20, 30, 40], ['loi1.1', 'loi2.1', 'vk1.1', 'ht1.1']);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/k521-ring-${size.name.replace(' ', '_')}.png` });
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
      expect((r as { n: number }).n).toBe(16);
      expect((r as { bad: string[] }).bad).toEqual([]);
    });

    test('AC-E2-3-3/-7/-8 · chọn sẵn nút mở được đầu tiên; chạm lần 1 chỉ chọn, lần 2 hoặc nút Mở mua đúng một lần', async ({ page }) => {
      await open(page, size, 10, [10]);
      await expect(node(page, 'loi1.1')).toHaveAttribute('aria-pressed', 'true');
      await node(page, 'vk1.1').click();
      await expect(node(page, 'vk1.1')).toHaveAttribute('aria-pressed', 'true');
      await expect(node(page, 'vk1.1')).toHaveAttribute('data-state', 'can');
      await expect(page.getByTestId('talent-node-name')).toHaveText('Kiếm Sắc');
      await expect(page.getByTestId('talent-fx')).toContainText('khi cầm Kiếm');
      expect(await points(page)).toBe('Điểm Trấn Phái: đã dùng 0 trên 2, còn 2 điểm mở được');
      await node(page, 'vk1.1').click(); // lần 2 = mua
      await expect(node(page, 'vk1.1')).toHaveAttribute('data-state', 'owned');
      expect(await points(page)).toBe('Điểm Trấn Phái: đã dùng 2 trên 2, còn 0 điểm mở được');
      await expect(page.getByTestId('talent-owned')).toBeVisible();
      await node(page, 'loi1.1').click();
      await expect(node(page, 'loi1.1')).toHaveAttribute('data-state', 'points');
      await expect(page.getByTestId('talent-reason')).toHaveAttribute('data-reason', 'points');
      await page.getByTestId('talent-reason').waitFor();
      await expect(page.getByTestId('talent-buy')).toHaveCount(0);
    });

    test('AC-E2-3-9/-13 · 7 data-state và lý do từ chối: icon đầu 📜 🔒 ◆ ⛓ đúng, không trừ điểm', async ({ page }) => {
      await open(page, size, 20, [10], ['he1.f0']);
      const st = async (id: string) => node(page, id).getAttribute('data-state');
      expect(await st('he1.f0')).toBe('owned');
      expect(await st('he1.f1')).toBe('excl');
      expect(await st('loi1.1')).toBe('points'); // earned 2 đã tiêu hết cho he1.f0
      expect(await st('loi1.2')).toBe('prev');
      expect(await st('he2.f0')).toBe('level');
      const reasons: [string, string, string][] = [['loi1.2', 'prev', '⛓'], ['he2.f0', 'level', '🔒'], ['he1.f1', 'lock', '🚫'], ['loi1.1', 'points', '◆']];
      for (const [id, reason, icon] of reasons) {
        await node(page, id).click();
        await expect(page.getByTestId('talent-reason')).toHaveAttribute('data-reason', reason);
        await node(page, id).click(); // lần 2: thử mua → thông báo
        const t = page.getByTestId('talent-reject');
        await expect(t).toHaveAttribute('data-reason', reason);
        expect((await t.innerText()).trim().startsWith(icon)).toBe(true);
      }
      expect(await points(page)).toContain('đã dùng 2');
    });

    test('AC-E2-3-11/-14/-19 · rẽ chọn 1: nút kia khoá 🚫, mua bị từ chối; tẩy ở Làng gỡ khoá, spent 0', async ({ page }) => {
      await open(page, size, 20, [10, 20], ['he1.f0']);
      await node(page, 'he1.f1').click();
      await expect(node(page, 'he1.f1')).toHaveAttribute('data-state', 'excl');
      await expect(node(page, 'he1.f1')).toContainText('🚫');
      await node(page, 'he1.f1').click();
      await expect(page.getByTestId('talent-reject')).toHaveAttribute('data-reason', 'lock');
      expect(await points(page)).toBe('Điểm Trấn Phái: đã dùng 2 trên 5, còn 3 điểm mở được');
      await page.getByTestId('talent-reset').click();
      await page.getByTestId('talent-reset-ok').click();
      await expect(node(page, 'he1.f0')).toHaveAttribute('data-state', 'can');
      await expect(node(page, 'he1.f1')).toHaveAttribute('data-state', 'can');
      expect(await points(page)).toBe('Điểm Trấn Phái: đã dùng 0 trên 5, còn 5 điểm mở được');
    });

    test('chi đúng 8 → 12 điểm theo trần: mốc 30 = 8 điểm, mốc 40 = 12, build 12 điểm mua hết, nút thêm → hết điểm', async ({ page }) => {
      await open(page, size, 30, [10, 20, 30], ['loi1.1', 'loi1.2', 'loi2.1', 'loi2.2', 'vk1.1']);
      expect(await points(page)).toBe('Điểm Trấn Phái: đã dùng 8 trên 8, còn 0 điểm mở được');
      await app(page, `await app.runCheat('level 40'); await app.runCheat('flag story:TL-guardian-40');`);
      await expect.poll(() => points(page)).toBe('Điểm Trấn Phái: đã dùng 8 trên 12, còn 4 điểm mở được');
      for (const id of ['ht1.1', 'ht2.1', 'ht2.2']) {
        await node(page, id).click();
        await expect(node(page, id)).toHaveAttribute('aria-pressed', 'true');
        await node(page, id).click();
        await expect(node(page, id)).toHaveAttribute('data-state', 'owned');
      }
      expect(await points(page)).toBe('Điểm Trấn Phái: đã dùng 12 trên 12, còn 0 điểm mở được');
      await expect(node(page, 'he1.f0')).toHaveAttribute('data-state', 'points');
    });

    test('save 0.9.2 / 0.9.3: cờ cũ thành nút mới, điểm giữ, cờ talrefund giữ; tẩy xoá cả cờ cũ', async ({ page }) => {
      const id = await open(page, size, 30, [10, 20, 30], ['khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.t3', 'cuu_ho.a']);
      await app(page, `await app.runCheat('flag talrefund:guardian:khien_day_len');`);
      await expect(node(page, 'loi1.1')).toHaveAttribute('data-state', 'owned');
      await expect(node(page, 'loi1.2')).toHaveAttribute('data-state', 'owned');
      await expect(node(page, 'he1.f0')).toHaveAttribute('data-state', 'owned');
      expect(await points(page)).toBe('Điểm Trấn Phái: đã dùng 6 trên 9, còn 3 điểm mở được');
      await page.getByTestId('talent-reset').click();
      await page.getByTestId('talent-reset-ok').click();
      await expect(node(page, 'loi1.1')).toHaveAttribute('data-state', 'can');
      expect(await points(page)).toBe('Điểm Trấn Phái: đã dùng 0 trên 9, còn 9 điểm mở được');
      const flags = await app<string[]>(page, `return Object.keys(app.service.view('${id}').character.flags).filter((f) => f.startsWith('tal') );`);
      expect(flags.filter((f) => !f.endsWith('.t0'))).toEqual(['talrefund:guardian:khien_day_len']);
    });

    test('AC-E2-3-10 · giảm chuyển động: nút mở được không nhấp nháy', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, size, 10, [10]);
      await expect(node(page, 'loi1.1')).toHaveAttribute('data-state', 'can');
      const anim = await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid="talent-node-loi1.1"] .face')!).animationName);
      expect(anim).toBe('none');
    });

    test('ngoài Làng: Mở / tẩy → 🏘 ở Làng, không đổi gì (AC-E2-3-13, -19)', async ({ page }) => {
      await page.setViewportSize({ width: size.w, height: size.h });
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); app.content.talents.live = true; return c.id;`);
      await app(page, `await app.play('${id}', 'gen:forest:k521-e2e');`);
      await page.waitForFunction(() => !!window.__mca?.maze());
      await app(page, `await app.runCheat('level 10'); await app.runCheat('flag story:TL-guardian-10'); app.openBag();`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await page.getByTestId('book-sub-talent').click();
      await expect(node(page, 'loi1.1')).toHaveAttribute('data-state', 'can');
      await expect(page.getByTestId('talent-reason')).toHaveAttribute('data-reason', 'village');
      await node(page, 'loi1.1').click();
      await expect(page.getByTestId('talent-reason')).toHaveAttribute('data-reason', 'village');
      await node(page, 'loi1.1').click();
      await expect(page.getByTestId('talent-reject')).toHaveAttribute('data-reason', 'village');
      await expect(node(page, 'loi1.1')).toHaveAttribute('data-state', 'can');
    });
  });
}
