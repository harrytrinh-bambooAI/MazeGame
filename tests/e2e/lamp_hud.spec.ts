// K-260101-249 (US-102 «Giữ Đèn», Đ7): HUD trong ván thật của Đèn (mẫu K-237): khung máu, mũi phía, chấm bản đồ nhỏ, khung mờ, lời đọc,
// màn thắng / thua, đội 2 và 3 bé. Trạng thái do bài đặt thẳng vào cơ chế `hold`.
// Chạy: PW_PORT=5377 npx playwright test --project=chromium --workers=1 tests/e2e/lamp_hud.spec.ts ; ảnh: SHOTS=…
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';
import { closeAll, create, join, pick, player, startRelay, stopRelay, type P } from './lobby102';

/* eslint-disable @typescript-eslint/no-explicit-any */
const SHOTS = process.env['SHOTS'] ?? 'test-results/lamp-hud';
mkdirSync(SHOTS, { recursive: true });
test.use({ trace: 'off', video: 'off' });
test.setTimeout(600_000);

const hold = <T>(page: Page, body: string): Promise<T> =>
  page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const h = w.mechs.find((x) => x.id === 'hold').inst; ${body} })()`) as Promise<T>;
const shot = (page: Page, name: string) => page.screenshot({ path: `${SHOTS}/${name}-${page.viewportSize()!.width}.png` });
const god = (page: Page) => page.evaluate(() => (window as any).__mca.god(true));
const frame = (page: Page) => page.getByTestId('hold-gate');
const arrow = (page: Page) => page.getByTestId('hold-side');

async function inLamp(page: Page) {
  await page.waitForFunction(() => !!(window as any).__mca?.hud() && !!(window as any).__mca.maze()?.world.level.id.startsWith('hold:lamp:'), undefined, { timeout: 180_000 });
  await expect(frame(page)).toHaveAttribute('data-hp', '100', { timeout: 60_000 });
  await god(page);
}

async function solo(page: Page, region = 'forest', query = '') {
  await skipTutorials(page);
  await page.goto(`/?res=1${query}`);
  await page.getByTestId('register-name').fill('Bo', { timeout: 150_000 });
  const twoStep = (await page.getByTestId('next-step').count()) > 0;
  await page.keyboard.press('Enter');
  if (twoStep) await page.getByTestId('start').press('Enter');
  await waitForMaze(page);
  await page.evaluate(async () => {
    const path = '/src/app/speech.ts';
    const { speech } = await import(/* @vite-ignore */ path);
    const w = window as any;
    w.__said = [];
    const real = speech.speak.bind(speech);
    speech.speak = (t: string) => (w.__said.push(t), real(t));
  });
  await page.evaluate((lv) => (window as any).__mca.app.play((window as any).__mca.app.store.get().charId, lv), `hold:lamp:${region}:hud7`);
  await inLamp(page);
}
const said = (page: Page) => page.evaluate(() => (window as any).__said as string[]);

/** Khung, mũi phía, đĩa, ▶ không đè nút, bản đồ nhỏ, khung máu, hàng đội hay đè nhau; nút ≥ 44; không cuộn. */
async function checkLayout(page: Page) {
  const bad = await page.evaluate(() => {
    const vis = (e: Element) => (e as HTMLElement).offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden' && !(e as HTMLElement).hidden;
    const box = (e: Element) => { const r = e.getBoundingClientRect(); return { n: e.className, l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    const mine = [...document.querySelectorAll('.hg-frame, .hg-go, .hg-plate, .hg-side')].filter(vis).map(box);
    const tbs = [...document.querySelectorAll('.tb')].filter(vis);
    const hud = (window as any).__mca.hud().panelRects().filter((p: any) => p.id !== 'objective').map((p: any) => ({ n: p.id, l: p.r.x, t: p.r.y, r: p.r.x + p.r.w, b: p.r.y + p.r.h }));
    const others = [...tbs.map(box), ...hud];
    const hit = (a: any, b: any) => a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
    const out: string[] = [];
    mine.forEach((a, i) => {
      for (const b of [...others, ...mine.slice(i + 1)]) if (hit(a, b)) out.push(`${a.n} đè ${b.n} ${[a, b].map((q: any) => [q.l, q.t, q.r, q.b].map(Math.round).join()).join(" | ")}`);
      if (a.l < 0 || a.t < 0 || a.r > innerWidth + 1 || a.b > innerHeight + 1) out.push(`${a.n} ra ngoài màn`);
    });
    for (const b of tbs) if (b.tagName === 'BUTTON' && (b.getBoundingClientRect().width < 43.5 || b.getBoundingClientRect().height < 43.5)) out.push(`${b.className} < 44`);
    if (document.documentElement.scrollHeight > innerHeight + 1) out.push('cuộn dọc');
    return out;
  });
  expect(bad).toEqual([]);
}

for (const v of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`${v.width}×${v.height}`, () => {
    test.use({ viewport: v, hasTouch: true, isMobile: true });

    test('khung Đèn ba mức, mũi phía lúc chuẩn bị và lúc đánh, chấm bản đồ, lời đọc, thua (AC-102D-2-3, 3-1, 3-3, 4-1, 9-4)', async ({ page }) => {
      await solo(page);
      await expect(frame(page)).toHaveAttribute('aria-label', 'Đèn sáng');
      await expect(page.locator('.hg-sep')).toHaveCount(1);
      await expect(page.locator('.hg-foes b')).toHaveCount(0);
      await expect(page.locator('.hg-gate > div')).toHaveCount(1, { timeout: 20_000 });
      await expect(arrow(page)).toHaveAttribute('data-side', 'L');
      await expect(page.getByRole('img', { name: 'Quái tới từ bên trái' })).toBeVisible();
      await expect(arrow(page).locator('.icon')).toHaveCount(1, { timeout: 20_000 });
      expect(await page.evaluate(() => (window as any).__mca.hud().mini.marks.filter((k: any) => k.o.name === 'mini-lamp' && k.o.visible).length)).toBe(1);
      await page.waitForTimeout(1500);
      await checkLayout(page);
      await shot(page, '01-chuan-bi');

      await page.getByTestId('hold-go').tap();
      await expect.poll(() => hold(page, 'return h.ph')).toBe('wave');
      await expect(arrow(page)).toHaveAttribute('data-side', 'L'); // còn hai nhóm chưa ra
      await page.waitForTimeout(500);
      await checkLayout(page);
      await shot(page, '02-dang-danh-trai');
      await hold(page, 'h.sent = 3');
      await expect(arrow(page)).toHaveCount(0); // nhóm cuối đã ra
      await hold(page, "h.ph = 'prep'; h.wave = 1; h.sent = 0;");
      await expect(page.getByRole('img', { name: 'Quái tới từ bên phải' })).toBeVisible();
      await page.waitForTimeout(500);
      await checkLayout(page);
      await shot(page, '03-chuan-bi-phai');
      await hold(page, 'h.go(w)');
      await expect(arrow(page)).toHaveAttribute('data-side', 'R');

      await hold(page, 'h.hp = 55');
      await expect(frame(page)).toHaveAttribute('aria-label', 'Đèn mờ');
      await expect(page.getByRole('img', { name: 'Đèn yếu rồi' })).toBeVisible();
      await checkLayout(page);
      await shot(page, '04-mo');
      await hold(page, 'h.hp = 20');
      await expect(frame(page)).toHaveAttribute('aria-label', 'Đèn tối');
      await page.waitForTimeout(400);
      await checkLayout(page);
      await shot(page, '05-toi');
      await hold(page, 'h.hp = 0');
      await expect(page.getByTestId('hold-result')).toHaveAttribute('data-won', '0');
      await expect(arrow(page)).toHaveCount(0);
      await page.waitForTimeout(800);
      await shot(page, '06-thua');
      expect(await said(page)).toEqual(expect.arrayContaining(['Đứng cạnh Đèn, hoặc bấm nút tam giác nhé.', 'Quái đến rồi!', 'Đèn yếu rồi, mau về giữ đèn!', 'Đèn tắt rồi. Mình thử lại nhé!']));
      expect((await said(page)).join(' ')).not.toMatch(/[Cc]ổng/);
    });

    test('trùm: mũi có vương miện, khung che cửa thì mờ ở cả hai cửa, giảm chuyển động đứng yên, thắng (AC-102D-4-6, 9-3)', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await solo(page);
      await page.evaluate(() => (window as any).__mca.app.updateSettings({ reduceMotion: true }));
      await hold(page, 'h.wave = 3');
      await expect(page.getByRole('img', { name: 'Trùm tới từ bên phải' })).toBeVisible();
      await expect(arrow(page).locator('.hg-crown')).toHaveCount(1, { timeout: 20_000 });
      await expect(arrow(page)).not.toHaveClass(/nudge/);
      expect(await arrow(page).evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
      await page.waitForTimeout(1000);
      await checkLayout(page);
      await shot(page, '07-chuan-bi-trum');

      // Đặt máy quay cho chỗ trùm chờ ở cửa `door` nằm đúng dưới một khung (tâm khung `id` trên màn), rồi trả máy quay.
      const under = (door: 0 | 1, id: string) =>
        page.evaluate(
          ([door, id]) => {
            const mca = (window as any).__mca;
            const cam = mca.maze().cameras.main;
            const hud = mca.hud();
            const r = hud.panelRects().find((p: any) => p.id === id).r;
            const canvas = mca.game.canvas.getBoundingClientRect();
            const s = (cam.zoom * canvas.width) / mca.maze().scale.width;
            const [tx, ty] = door === 0 ? [1, 1] : [28, 18];
            cam.stopFollow();
            cam.removeBounds();
            cam.centerOn((tx + 0.5) * 64 + cam.width / 2 / cam.zoom - (r.x + r.w / 2 - canvas.left) / s, (ty + 0.5) * 64 + cam.height / 2 / cam.zoom - (r.y + r.h / 2 - canvas.top) / s);
          },
          [door, id] as const,
        );
      const away = () => page.evaluate(() => (window as any).__mca.maze().cameras.main.centerOn(15 * 64, 10 * 64));
      const alpha = () => page.evaluate(() => [(window as any).__mca.hud().statusC.alpha, Number((document.querySelector('.hg-frame') as HTMLElement).style.opacity || 1)]);
      await away();
      await expect.poll(alpha).toEqual([1, 1]);
      await under(1, 'objective');
      await expect.poll(alpha).toEqual([1, 0.25]);
      await page.waitForTimeout(400);
      await shot(page, '08-khung-den-mo-cua-phai');
      await under(1, 'status');
      await expect.poll(alpha).toEqual([0.25, 1]);
      await away();
      await expect.poll(alpha).toEqual([1, 1]);
      // Bảng phía của Đèn cho trùm ra cửa phải; đổi tại chỗ để thử cả cửa trái.
      await hold(page, "w.content.hold.lamp.sides.solo[3] = 'A';");
      await expect(arrow(page)).toHaveAttribute('data-side', 'L');
      await under(0, 'status');
      await expect.poll(alpha).toEqual([0.25, 1]);
      await page.waitForTimeout(400);
      await shot(page, '09-khung-mau-mo-cua-trai');
      await under(0, 'objective');
      await expect.poll(alpha).toEqual([1, 0.25]);
      await hold(page, "w.content.hold.lamp.sides.solo[3] = 'B';");
      await away();
      await hold(page, 'h.go(w)');
      await expect.poll(() => hold(page, 'return h.ph')).toBe('boss');
      await expect(arrow(page)).toHaveCount(0);
      await expect(page.getByRole('img', { name: 'Trùm nhỏ tới' })).toBeVisible();
      await page.evaluate(() => (window as any).__mca.game.loop.sleep());
      await checkLayout(page);
      await shot(page, '10-trum');
      await page.evaluate(() => (window as any).__mca.game.loop.wake());
      await hold(page, "h.ph = 'won'");
      await expect(page.getByTestId('hold-result')).toHaveAttribute('data-won', '1');
      await expect(page.getByTestId('hold-title')).toContainText('Người Giữ Đèn', { timeout: 30_000 });
      await page.waitForTimeout(1000);
      await shot(page, '11-thang');
      expect(await said(page)).toEqual(expect.arrayContaining(['Trùm nhỏ tới. Cùng giữ đèn!', 'Đèn vẫn sáng. Con giữ giỏi lắm!']));
    });

    test('tay trái và vùng an toàn: mũi phía hai bên không đè gì', async ({ page }) => {
      await solo(page, 'forest', v.width > 800 ? '&sa=0,59,21,59' : '&sa=0,0,21,0');
      for (const lefty of [false, true]) {
        await page.evaluate((lefty) => (window as any).__mca.app.updateSettings({ touchLefty: lefty }), lefty);
        for (const [wave, side] of [[0, 'L'], [1, 'R']] as const) {
          await hold(page, `h.wave = ${wave}`);
          await expect(arrow(page)).toHaveAttribute('data-side', side);
          await page.waitForTimeout(1200);
          await checkLayout(page);
          await shot(page, `12-${lefty ? 'tay-trai' : 'vung-an-toan'}-${side}`);
        }
      }
    });
  });
}

/** Thẻ 💡 ở sảnh là việc của Đ9 (chưa mở): chỉ trong bài này, mở thẻ bằng cách sửa dữ liệu trò khi tải trang. */
const openLamp = async (page: Page) => {
  await page.route(/\/content\/data\/modes\.json/, async (route) => {
    const res = await route.fetch();
    const body = await res.text();
    const patched = body.replace(/(export default\s*\[[\s\S]*?)$/, (all) => all.replace(/("?id"?:\s*"lamp"[\s\S]*?"?open"?:\s*)(false|!1)([\s\S]*?"?app"?:\s*)"lamp"/, '$1true$3null'));
    expect(patched, 'mở được thẻ Đèn').not.toBe(body);
    await route.fulfill({ response: res, body: patched });
  });
};

test.describe('đội', () => {
  test.beforeAll(startRelay);
  test.afterEach(closeAll);
  test.afterAll(stopRelay);

  for (const n of [2, 3]) {
    test(`${n} bé: hàng đội không đè mũi phía, mũi đúng phía theo nhóm, khách cũng thấy (AC-102D-4-3, 8-1)`, async ({ browser }) => {
      const all: P[] = [];
      for (let i = 0; i < n; i++) all.push(await player(browser, ['Bơ', 'Sữa', 'Kem'][i]!, { size: i === 1 ? { width: 932, height: 430 } : { width: 667, height: 375 }, before: openLamp }));
      const A = all[0]!.page;
      const code = await create(A);
      for (const p of all.slice(1)) await join(p.page, code);
      await pick(A, 'lamp');
      await A.getByTestId('lobby-start').tap();
      for (const p of all) await inLamp(p.page);
      for (const p of all) await expect(arrow(p.page)).toHaveAttribute('data-side', 'L');
      await A.waitForTimeout(2000);
      for (const p of all.slice(0, 2)) (await checkLayout(p.page), await shot(p.page, `20-doi-${n}-chuan-bi`));
      // Đợt 2 của đội: phải, trái, phải…: chuẩn bị chỉ phải, đang đánh chỉ nhóm kế (trái).
      await hold(A, 'h.wave = 1');
      for (const p of all) await expect(arrow(p.page)).toHaveAttribute('data-side', 'R', { timeout: 30_000 });
      await A.waitForTimeout(500);
      for (const p of all.slice(0, 2)) (await checkLayout(p.page), await shot(p.page, `22-doi-${n}-phai`)); // đội: có nút ✅ bên phải
      await A.getByTestId('hold-go').tap();
      for (const p of all) await expect(arrow(p.page)).toHaveAttribute('data-side', 'L', { timeout: 30_000 });
      await A.waitForTimeout(500);
      for (const p of all.slice(0, 2)) (await checkLayout(p.page), await shot(p.page, `21-doi-${n}-dang-danh`));
      expect(all.flatMap((p) => p.errors)).toEqual([]);
    });
  }
});
