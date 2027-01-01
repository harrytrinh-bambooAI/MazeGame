// K-251230-416 (0.9.3 đợt 1, E1-1: DR-01 + DR-02 + DR-18): màn chọn người chơi, đăng ký, tab Căn cứ. DEVREADY-093-D1 AC-E1-1-1..13.
// AC-E1-1-9 theo DQ-6 (Jarvis+PO chốt 30/12): tên điền sẵn trùng hồ sơ có sẵn thì điền tên trống kế (luật nameProblem không đổi).
// AC-E1-1-11 không áp (DQ-1: có danh sách 🎲 = Sữa / Bơ / Kem).
// Chạy: PW_PORT=5310 npx playwright test --project=chromium --workers=1 tests/e2e/e1_1_vao_game.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials } from './helpers';

const SHOTS = '/Users/harry/.claude/jobs/51cfd598/tmp/m416shots';
mkdirSync(SHOTS, { recursive: true });
const SIZES = [
  { name: '667x375', width: 667, height: 375, sa: [0, 0, 0, 0] },
  { name: '932x430', width: 932, height: 430, sa: [0, 0, 0, 0] },
  { name: '812x375-sa21', width: 812, height: 375, sa: [0, 47, 21, 47] },
] as const;
type Size = (typeof SIZES)[number];
type Mca = { __mcaSafeArea: (...n: number[]) => void; __mca: { app: any } }; // eslint-disable-line @typescript-eslint/no-explicit-any

async function open(page: Page, size: Size, seed: string[] = []) {
  await page.setViewportSize({ width: size.width, height: size.height });
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.waitForFunction(() => (window as unknown as Mca).__mca?.app.store.get().screen === 'title');
  await page.evaluate((sa) => (window as unknown as Mca).__mcaSafeArea(...(sa as [number, number, number, number])), size.sa);
  if (seed.length) {
    await page.evaluate(async (names) => {
      const app = (window as unknown as Mca).__mca.app;
      const cls = ['guardian', 'ranger', 'mage'];
      for (const [i, n] of names.entries()) {
        await app.createCharacter({ name: n, classId: cls[i % 3], gender: i % 3 === 2 ? 'female' : 'male' });
        await new Promise((r) => setTimeout(r, 15));
      }
    }, seed);
    await page.reload();
    await page.waitForFunction(() => (window as unknown as Mca).__mca?.app.store.get().screen === 'title');
    await page.evaluate((sa) => (window as unknown as Mca).__mcaSafeArea(...(sa as [number, number, number, number])), size.sa);
  }
}
const box = (page: Page, sel: string) =>
  page.evaluate((s) => {
    const r = document.querySelector(s)!.getBoundingClientRect();
    return { w: r.width, h: r.height, x: r.x, y: r.y, r: r.right, b: r.bottom, vw: innerWidth, vh: innerHeight };
  }, sel);
const noScroll = (page: Page) =>
  page.evaluate(() => {
    const e = document.querySelector('.overlay.center') as HTMLElement;
    return { sh: e.scrollHeight, ch: e.clientHeight, doc: document.documentElement.scrollHeight - document.documentElement.clientHeight };
  });

for (const size of SIZES) {
  test.describe(size.name, () => {
    test('AC-1/2/3/4 · chọn người: thẻ nổi bật có ▶ Chơi lớn, Người chơi mới là nút phụ', async ({ page }) => {
      await open(page, size, ['Sữa']);
      const c1 = await box(page, '.account.hero [data-testid=continue]');
      expect(c1.h).toBeGreaterThanOrEqual(64);
      expect(c1.w).toBeGreaterThanOrEqual(64);
      expect(c1.x).toBeGreaterThanOrEqual(0);
      expect(c1.r).toBeLessThanOrEqual(c1.vw);
      expect(c1.b).toBeLessThanOrEqual(c1.vh);
      const go = await box(page, '.account.hero .go');
      expect(go.h).toBeGreaterThanOrEqual(64);
      expect(go.w).toBeGreaterThanOrEqual(64);
      const s1 = await noScroll(page);
      expect(s1.sh).toBeLessThanOrEqual(s1.ch);
      expect(s1.doc).toBeLessThanOrEqual(0);
      // AC-2
      const np = page.getByTestId('new-player');
      expect(await np.evaluate((e) => e.classList.contains('primary'))).toBe(false);
      const nb = await box(page, '[data-testid=new-player]');
      expect(nb.w).toBeGreaterThanOrEqual(44);
      expect(nb.h).toBeGreaterThanOrEqual(44);
      expect(nb.w * nb.h).toBeLessThan(c1.w * c1.h); // nút ▶ Chơi nổi bật = continue (AC-E1-1-1)
      await page.screenshot({ path: `${SHOTS}/${size.name}-chon-nguoi-1.png` });
      // AC-4: chạm continue → vào game như 0.9.2
      await page.getByTestId('continue').click();
      await page.waitForFunction(() => (window as unknown as Mca).__mca.app.store.get().screen !== 'title', null, { timeout: 30_000 });
    });

    test('AC-3 · nhiều hồ sơ: đúng 1 thẻ nổi bật = lastPlayedAt lớn nhất; thẻ khác continue ≥ 44', async ({ page }) => {
      await open(page, size, ['Sữa', 'Bơ', 'Kem']);
      // làm "Sữa" (thẻ cũ nhất) thành lần chơi gần nhất
      await page.evaluate(async () => {
        const app = (window as unknown as Mca).__mca.app;
        const a = app.store.get().characters.find((c: { name: string }) => c.name === 'Sữa');
        await app.service.dispatch({ type: 'dev.grant', charId: a.id, requestId: crypto.randomUUID(), gold: 5 });
      });
      await page.reload();
      await page.waitForFunction(() => (window as unknown as Mca).__mca?.app.store.get().screen === 'title');
      const r = await page.evaluate(() => {
        const st = (window as unknown as Mca).__mca.app.store.get();
        const ids = st.characters.map((c: { id: string }) => c.id) as string[];
        const at = (id: string) => (st.accounts[id]?.lastPlayedAt ?? 0) as number;
        const max = Math.max(...ids.map(at));
        const want = ids.filter((id) => at(id) === max);
        const heroes = [...document.querySelectorAll('.account.hero')].map((e) => e.querySelector('.account-name')?.textContent);
        const small = [...document.querySelectorAll('[data-testid=continue]')].map((e) => e.getBoundingClientRect()).filter((b) => b.width < 44 || b.height < 44).length;
        const wantName = st.characters.find((c: { id: string }) => c.id === want[0]).name;
        return { n: heroes.length, hero: heroes[0], wantName, ties: want.length, small, total: document.querySelectorAll('[data-testid=continue]').length };
      });
      expect(r.total).toBe(3);
      expect(r.n).toBe(1);
      expect(r.small).toBe(0);
      expect(r.hero).toBe(r.wantName);
      await page.screenshot({ path: `${SHOTS}/${size.name}-chon-nguoi-3.png` });
    });

    test('AC-5/6/7/8/10/12 · đăng ký: tên điền sẵn, đổi bé / đổi nghề (US-100-1), 🎲, vào game 0 phím', async ({ page }) => {
      await page.addInitScript(() => {
        (window as unknown as { __typed: number }).__typed = 0;
        for (const t of ['keydown', 'input'])
          addEventListener(t, (e) => { if (e.isTrusted) (window as unknown as { __typed: number }).__typed++; }, true);
      });
      await open(page, size);
      const t0 = Date.now();
      const name = page.getByTestId('register-name');
      await expect(name).toHaveValue('Sữa', { timeout: 2000 });
      expect(Date.now() - t0).toBeLessThan(2000);
      // AC-12 (US-100-1: hai bước, nút chính của cả hai bước đều phải nằm trọn màn, ≥ 44, không cuộn)
      for (const [id, shot] of [['next-step', 'dang-ky'], ['start', 'dang-ky-nghe']] as const) {
        await expect(page.getByTestId(id)).toBeEnabled();
        const st = await box(page, `[data-testid=${id}]`);
        expect(st.w).toBeGreaterThanOrEqual(44);
        expect(st.h).toBeGreaterThanOrEqual(44);
        expect(st.x).toBeGreaterThanOrEqual(0);
        expect(st.r).toBeLessThanOrEqual(st.vw);
        expect(st.y).toBeGreaterThanOrEqual(0);
        expect(st.b).toBeLessThanOrEqual(st.vh);
        const s1 = await noScroll(page);
        expect(s1.sh).toBeLessThanOrEqual(s1.ch);
        expect(s1.doc).toBeLessThanOrEqual(0);
        await page.screenshot({ path: `${SHOTS}/${size.name}-${shot}.png` });
        if (id === 'next-step') await page.getByTestId('next-step').click();
      }
      await page.getByTestId('step-back').click();
      // AC-10: 🎲 20 lần
      const dice = await box(page, '[data-testid=name-dice]');
      expect(dice.w).toBeGreaterThanOrEqual(44);
      expect(dice.h).toBeGreaterThanOrEqual(44);
      await expect(page.getByTestId('name-dice')).toHaveAttribute('aria-label', /.+/);
      const seen = new Set<string>();
      for (let i = 0; i < 20; i++) {
        await page.getByTestId('name-dice').click();
        const v = await name.inputValue();
        seen.add(v);
        expect(['Sữa', 'Bơ', 'Kem']).toContain(v);
        expect(await page.evaluate((n) => (window as unknown as Mca).__mca.app.nameProblem(n), v)).toBeNull();
      }
      expect(seen.size).toBe(3);
      // 🎲 là sự chọn của bé: đổi bé không đè tên (nameAuto = false); về lại đầu để thử AC-6
      await page.reload();
      await expect(name).toHaveValue('Sữa');
      // AC-6 → AC-100-1-4: tên chưa sửa đi theo BÉ (không theo nghề); đổi nghề không đổi tên
      await page.getByTestId('kid-bo').click();
      await expect(name).toHaveValue('Bơ');
      await expect(page.getByTestId('next-step')).toBeEnabled();
      await page.getByTestId('kid-kem').click();
      await expect(name).toHaveValue('Kem');
      await page.getByTestId('next-step').click();
      await page.getByTestId('class-ranger').click();
      await expect(page.locator('.ts-who b')).toHaveText('Kem');
      await expect(page.getByTestId('start')).toBeEnabled();
      await page.getByTestId('step-back').click();
      await expect(name).toHaveValue('Kem');
      // AC-7: bé đã gõ tên → đổi bé, đổi nghề giữ tên
      await name.fill('Mít');
      await page.getByTestId('kid-sua').click();
      await expect(name).toHaveValue('Mít');
      await page.getByTestId('next-step').click();
      await page.getByTestId('class-mage').click();
      await expect(page.locator('.ts-who b')).toHaveText('Mít');
      // AC-8: hồ sơ mới 0 phím gõ → Bắt đầu vào game
      await page.reload();
      await page.evaluate(() => { (window as unknown as { __typed: number }).__typed = 0; });
      await expect(name).toHaveValue('Sữa');
      await page.getByTestId('next-step').click();
      await page.getByTestId('start').click();
      await page.waitForFunction(() => !!(window as unknown as { __mca: { maze: () => unknown } }).__mca.maze(), null, { timeout: 30_000 });
      expect(await page.evaluate(() => (window as unknown as { __typed: number }).__typed)).toBe(0);
      expect(await page.evaluate(() => (window as unknown as Mca).__mca.app.character.name)).toBe('Sữa');
    });

    test('AC-9 · tên điền sẵn trùng hồ sơ có sẵn: lấy tên trống kế (DQ-6); gõ trùng thì xám + báo như cũ', async ({ page }) => {
      await open(page, size, ['Sữa']);
      await page.getByTestId('new-player').click();
      const name = page.getByTestId('register-name');
      await expect(name).toHaveValue('Bơ');
      await expect(page.getByTestId('next-step')).toBeEnabled();
      await name.fill('Sữa');
      const want = await page.evaluate(() => (window as unknown as Mca).__mca.app.nameProblem('Sữa'));
      expect(want).toBeTruthy();
      await expect(page.getByTestId('register-msg')).toHaveText(want);
      await expect(page.getByTestId('next-step')).toBeDisabled();
      await page.screenshot({ path: `${SHOTS}/${size.name}-dang-ky-trung.png` });
    });
  });
}

test('AC-13 · tab Căn cứ: tab đang chọn khác tab đang có focus bàn phím', async ({ page }) => {
  await open(page, SIZES[0]);
  await page.getByTestId('next-step').click();
  await page.getByTestId('start').click();
  await page.waitForFunction(() => !!(window as unknown as { __mca: { maze: () => unknown } }).__mca.maze(), null, { timeout: 30_000 });
  await page.evaluate(async () => {
    const app = (window as unknown as Mca).__mca.app;
    await app.openBase(app.store.get().charId, 'bag');
  });
  const tabs = page.locator('.base-tab');
  await expect(tabs.first()).toBeVisible();
  const n = await tabs.count();
  expect(n).toBeGreaterThan(1);
  await page.keyboard.press('Tab'); // chế độ bàn phím để :focus-visible áp
  const sel = page.locator('.base-tab.selected');
  await expect(sel).toHaveCount(1);
  const other = page.locator('.base-tab:not(.selected)').first();
  await other.focus();
  const css = await page.evaluate(() => {
    const g = (e: Element) => { const s = getComputedStyle(e); return { o: s.outlineStyle, bg: s.backgroundColor }; };
    return { sel: g(document.querySelector('.base-tab.selected')!), foc: g(document.activeElement!), focIsSel: document.activeElement!.classList.contains('selected'), count: document.querySelectorAll('.base-tab.selected').length };
  });
  expect(css.focIsSel).toBe(false);
  expect(css.count).toBe(1);
  expect(css.sel.o).not.toBe('dashed');
  expect(css.foc.o).toBe('dashed');
  expect(css.foc.bg).not.toBe(css.sel.bg);
  await page.screenshot({ path: `${SHOTS}/667x375-tab-can-cu.png` });
});
