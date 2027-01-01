// K-260101-172: ô xem trước nhân vật không trống khi hình nghề mới đang tải / tải lỗi (màn tạo bé, Bệ Đổi Nghề, Balo).
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

test.setTimeout(900_000);
const SHOTS = process.env['SHOT_DIR'] ?? 'test-results/preview-172';
mkdirSync(SHOTS, { recursive: true });
/** Tờ ảnh không tải sẵn: ba nghề thêm sau và cặp bé + nghề. Giữ PNG/WebP (JSON vẫn về: đúng ca từng ra ô trống). */
const HELD = /\/atlases\/((assassin|alchemist|beastmaster)_[mf]|[a-z]+_[mf]_(bo|sua|kem))[^/]*\.(png|webp)/;

async function net(page: Page) {
  const blocked = new Set<string>();
  let release = () => {};
  return {
    blocked,
    async hold() {
      const gate = new Promise<void>((ok) => (release = ok));
      await page.route(HELD, async (r) => {
        blocked.add(r.request().url());
        await gate;
        blocked.delete(r.request().url());
        await r.continue().catch(() => {});
      });
    },
    release: () => release(),
    async cut() {
      await page.route(HELD, (r) => (blocked.add(r.request().url()), r.abort()));
    },
    async restore() {
      await page.unroute(HELD);
      blocked.clear();
      await page.evaluate(() => window.dispatchEvent(new Event('online')));
    },
  };
}
/** Ô xem trước hỏng trong `scope`: khối chờ, hoặc nền trỏ tới tờ chưa về. */
const holes = (page: Page, scope: string, blocked: Set<string>) =>
  page.evaluate(
    ([scope, urls]) =>
      [...document.querySelectorAll<HTMLElement>(`${scope} .asprite`)].flatMap((e, i) => {
        if (e.classList.contains('ph')) return [`${i}: khối chờ`];
        const url = /url\("?([^")]+)/.exec(e.firstElementChild ? getComputedStyle(e.firstElementChild).backgroundImage : '')?.[1];
        return !url ? [`${i}: không nền`] : (urls as string[]).includes(url) ? [`${i}: ${url.split('/').pop()} chưa về`] : [];
      }),
    [scope, [...blocked]] as const,
  );
async function solid(page: Page, scope: string, blocked: Set<string>, label: string) {
  await expect(page.locator(`${scope} .asprite`).first()).toBeVisible({ timeout: 120_000 });
  await expect.poll(() => holes(page, scope, blocked), { message: label, timeout: 60_000 }).toEqual([]);
}
const groups = (page: Page, scope: string) => page.evaluate((s) => [...document.querySelectorAll<HTMLElement>(`${s} .asprite`)].map((e) => e.dataset['group'] ?? ''), scope);
async function shot(page: Page, name: string) {
  for (const [w, h] of [[667, 375], [932, 430]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${SHOTS}/${name}-${w}x${h}.png`, animations: 'disabled' });
  }
}
const app = (page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`);
/** Bé đầu tiên thành nữ `classId`, chưa chọn bé (sửa thẳng bản lưu). */
const becomeClass = (page: Page, classId: string) =>
  page.evaluate(
    (classId) =>
      new Promise<void>((ok, no) => {
        const open = indexedDB.open('me-cung-anh-sang');
        open.onerror = () => no(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('characters', 'readwrite');
          const cur = tx.objectStore('characters').openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (!c) return;
            c.update({ ...c.value, classId, gender: 'female' });
            c.continue();
          };
          tx.oncomplete = () => (open.result.close(), ok());
        };
      }),
    classId,
  );
async function village(page: Page) {
  await page.waitForFunction(() => !!window.__mca?.app.store.get().characters.length, null, { timeout: 120_000 });
  await app(page, 'await app.endMaze(); app.standAtPad = true; await app.enterVillage(app.store.get().charId ?? app.store.get().characters[0].id)');
  await page.waitForFunction('window.__mca.maze()?.isVillage && window.__mca.maze()?.world?.tick > 5', undefined, { timeout: 180_000 });
}
async function openPad(page: Page) {
  await page.keyboard.press('e');
  await expect(page.getByTestId('classpad')).toBeVisible({ timeout: 30_000 });
}
async function openBag(page: Page) {
  await app(page, 'app.openBag()');
  await expect(page.getByTestId('bag-doll')).toBeVisible({ timeout: 30_000 });
}
const DOLL = '[data-testid="bag-doll"]';
const PAD = '[data-testid="classpad"]';
const NEW = ['assassin_m', 'alchemist_m', 'beastmaster_m'];

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await skipTutorials(page);
});

test('màn tạo bé: đang tải có hình lùi Hộ Vệ, tải xong thay hình thật', async ({ page }) => {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const n = await net(page);
  await n.hold();
  await page.goto('/?res=2');
  await page.getByTestId('next-step').click();
  await solid(page, '.two-step', n.blocked, 'bước 2 đang tải');
  await page.getByTestId('class-assassin').click();
  await solid(page, '.two-step .ts-hero', n.blocked, 'hình lớn đang tải');
  expect((await groups(page, '.two-step .ts-hero'))[0]).toBe('guardian_m');
  await shot(page, '1-tao-dang-tai');
  n.release();
  await expect.poll(() => groups(page, '.two-step .ts-hero'), { timeout: 120_000 }).toEqual(['assassin_m']);
  await expect.poll(async () => (await groups(page, '.two-step .ts-classes')).filter((g) => NEW.includes(g)), { timeout: 120_000 }).toEqual(NEW);
  await solid(page, '.two-step', n.blocked, 'bước 2 đã tải');
  await shot(page, '2-tao-da-tai');
  expect(errs).toEqual([]);
});

test('Bệ Đổi Nghề và Balo: đang tải / mất mạng có hình lùi, có lại thì thay', async ({ page }) => {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('/?res=2');
  await page.getByTestId('register-name').fill('Bao');
  await page.keyboard.press('Enter');
  await page.getByTestId('start').press('Enter');
  await waitForMaze(page);

  // Bệ, mạng chậm.
  const n = await net(page);
  await page.reload();
  await n.hold();
  await village(page);
  await openPad(page);
  await page.getByTestId('dnp-class-assassin').click();
  await solid(page, PAD, n.blocked, 'Bệ đang tải');
  await shot(page, '3-be-dang-tai');
  n.release();
  await expect.poll(() => groups(page, `${PAD} [data-testid="dnp-after"]`), { timeout: 120_000 }).toEqual(['assassin_m_sua']);
  await solid(page, PAD, n.blocked, 'Bệ đã tải');
  await shot(page, '4-be-da-tai');

  // Balo, mạng chậm: bé đã là Gọi Thú.
  await becomeClass(page, 'beastmaster');
  // Giữ mạng SAU khi vào Làng: giữ trước thì bộ nạp cảnh cũng đứng chờ tờ đó (không phải ô xem trước).
  await page.unroute(HELD);
  await page.reload();
  await village(page);
  await n.hold();
  await openBag(page);
  await solid(page, DOLL, n.blocked, 'Balo đang tải');
  expect(await groups(page, DOLL)).toContain('guardian_f');
  await shot(page, '5-balo-dang-tai');
  n.release();
  await expect.poll(() => groups(page, DOLL), { timeout: 120_000 }).toContain('beastmaster_f_sua');
  await solid(page, DOLL, n.blocked, 'Balo đã tải');
  await shot(page, '6-balo-da-tai');

  // Tải lỗi (mất mạng giữa chừng) rồi có mạng lại.
  await page.unroute(HELD);
  await page.reload();
  await village(page);
  await n.cut();
  await openBag(page);
  await page.waitForTimeout(9000); // qua hai lần thử lại
  await solid(page, DOLL, n.blocked, 'Balo tải lỗi');
  expect(await groups(page, DOLL)).toContain('guardian_f');
  await n.restore();
  await expect.poll(() => groups(page, DOLL), { timeout: 120_000 }).toContain('beastmaster_f_sua');
  expect(errs).toEqual([]);
});
