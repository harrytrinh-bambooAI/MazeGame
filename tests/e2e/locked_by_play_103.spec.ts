// TC-103-PHAN-KHOA · K-5-1-9 (các ca K-5-1 còn lại đã ở locked_cards_103.spec.ts).
// Chạy: PW_PORT=5382 RELAY_PORT=5491 npx playwright test --project=chromium --workers=1 tests/e2e/locked_by_play_103.spec.ts
import { appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { closeAll, create, join, player, spy, startRelay, stopRelay } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);
test.setTimeout(300_000);

const SHOTS = process.env['SHOTS'];
const RESULTS = process.env['RESULTS'];
function tc(id: string, ok: boolean, note: unknown = '') {
  const line = JSON.stringify({ tc: id, ok, note });
  console.log(line);
  if (RESULTS) appendFileSync(RESULTS, line + '\n');
  expect.soft(ok, `${id}: ${JSON.stringify(note)}`).toBe(true);
}
const id = (page: Page, t: string) => page.getByTestId(t);
const LOCKED = ['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const state = (page: Page) => page.evaluate(() => ({
  note: document.querySelectorAll('[data-testid=lock-note]').length,
  toasts: (window.__mca!.app as unknown as { store: { get(): { screen: string; toasts: unknown[] } } }).store.get().toasts.length,
  screen: (window.__mca!.app as unknown as { store: { get(): { screen: string } } }).store.get().screen,
  region: [...document.querySelectorAll('[data-testid^=lobby-region-][aria-checked=true], [data-testid^=lobby-region-][aria-pressed=true], [data-testid^=lobby-region-].selected')].map((e) => e.getAttribute('data-testid')),
  place: document.querySelector('[data-testid=lobby-place]')?.textContent ?? null,
  said: (window as unknown as { __said?: string[] }).__said?.length ?? 0,
  lobby: ((document.querySelector('[data-testid=lobby]') as HTMLElement | null)?.innerText ?? '').replace(/\d+ ?ms|📶\S*/g, ''),
}));

for (const mode of ['free'] as const) { // 🔦 khoá với bé mới (thẻ chế độ xám), chỉ 🌀 bấm được vùng
  test(`K-5-1-9 phòng hai bé (${mode}): đội trưởng bấm vùng khoá, chỉ máy đó hiện cách mở, bạn không đổi, ván không vào vùng khoá`, async ({ browser }) => {
    const A = await player(browser, 'Bơ', { size: { width: 667, height: 375 } });
    const B = await player(browser, 'Kem', { size: { width: 667, height: 375 } });
    const code = await create(A.page);
    await join(B.page, code);
    await id(A.page, 'lobby-pick').click();
    // 🔦 nằm ở trang thẻ sau: lật tới khi thẻ vào khung.
    for (let i = 0; i < 4 && !(await id(A.page, `mode-card-${mode}`).isVisible()); i++) await id(A.page, 'mode-page-next').click();
    await id(A.page, `mode-card-${mode}`).click();
    await id(A.page, 'mode-ok').click();
    await id(A.page, 'lobby-place').click();
    await expect(id(A.page, `lobby-region-${LOCKED[0]}`)).toBeVisible();
    await spy(A.page);
    await spy(B.page);
    await B.page.waitForTimeout(1500);
    const a0 = await state(A.page);
    const b0 = await state(B.page);
    let seen = 0;
    for (const r of LOCKED) {
      const card = id(A.page, `lobby-region-${r}`);
      if (!(await card.count())) { tc('5-1-9', false, { mode, r, why: 'không có thẻ vùng (ẩn?)' }); continue; }
      const sent0 = A.sent.length;
      const box = (await card.boundingBox())!;
      await A.page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); // thẻ khoá mang aria-disabled
      await A.page.waitForTimeout(700);
      await B.page.waitForTimeout(300);
      const a = await state(A.page);
      const b = await state(B.page);
      const text = a.note ? await id(A.page, 'lock-note-text').innerText() : '';
      const sent = A.sent.slice(sent0).filter((m) => !/"[kt]":"(ping|pong|tBusy)"/.test(m)); // bỏ tin nền định kỳ
      if (a.note) seen++;
      tc('5-1-9', a.note === 1 && /để mở/.test(text) && JSON.stringify(a.region) === JSON.stringify(a0.region), { mode, r, at: 'máy đội trưởng', text, region: a.region });
      tc('5-1-9', b.note === 0 && b.toasts === 0 && b.said === b0.said && b.lobby === b0.lobby && !sent.length, { mode, r, at: 'máy bạn không đổi, không tin phòng', note: b.note, toasts: b.toasts, said: b.said - b0.said, doiChu: b.lobby !== b0.lobby, khac: b.lobby !== b0.lobby ? b.lobby.split('\n').filter((l) => !b0.lobby.includes(l)).slice(0, 5) : [], sent: sent.map((m) => m.slice(0, 120)) });
      if (r === LOCKED[0] && SHOTS) {
        await A.page.screenshot({ path: `${SHOTS}/K-5-1-9_${mode}_doi-truong.png` });
        await B.page.screenshot({ path: `${SHOTS}/K-5-1-9_${mode}_ban.png` });
      }
      if (a.note) await id(A.page, 'lock-note-close').click();
    }
    // Đóng tấm chọn vùng, bấm 🚀: ván vào vùng đang chọn trước đó, không vào vùng khoá.
    await A.page.keyboard.press('Escape');
    await A.page.waitForTimeout(500);
    await id(A.page, 'lobby-start').click();
    await A.page.waitForFunction(() => !!window.__mca?.maze()?.world, undefined, { timeout: 90_000 });
    await B.page.waitForFunction(() => !!window.__mca?.maze()?.world, undefined, { timeout: 90_000 });
    const levels = await Promise.all([A, B].map((m) => m.page.evaluate(() => (window.__mca!.maze() as unknown as { world: { level: { id: string } } }).world.level.id)));
    tc('5-1-9', seen === 4 && levels.every((l) => !LOCKED.some((r) => l.includes(r))), { mode, at: 'ván bắt đầu', levels, note: seen, place: a0.place });
    tc('5-1-9', A.errors.length === 0 && B.errors.length === 0, { mode, errors: [...A.errors, ...B.errors] });
  });
}
