// K-260101-252 (US-102 «Giữ Đèn», Đ12): phòng có máy thiếu `lamp` (có `gate`) và máy bản 0.9.6 THẬT. Khoá 🚀 ở sảnh của máy thiếu `lamp`: `lobby_lamp.spec.ts` 1-4.
// Bản 0.9.6: git archive v0.9.6 src index.html vite.config.ts tsconfig.json package.json tools | tar -x -C <thư mục>; liên kết node_modules, public vào đó.
// Chạy: OLD_SRC=<thư mục> OLD_PORT=5478 PW_PORT=5377 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/lamp_old_tab.spec.ts ; ảnh: SHOTS=…
import { spawn, type ChildProcess } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { closeAll, create, fits, join, pick, player, shot, startRelay, stopRelay, type P } from './lobby102';

/* eslint-disable @typescript-eslint/no-explicit-any */
const OLD = process.env['OLD_SRC'] ?? '';
const PORT = Number(process.env['OLD_PORT'] ?? 5478);
const base = `http://localhost:${PORT}`;
test.use({ trace: 'off', video: 'off' });
test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

/** Bản cũ chạy từ thư mục tạm nên Vite chặn (403) tệp qua liên kết (phông chữ): bỏ đúng loại đó, chỉ ở máy cũ. */
const own = (errors: string[]) => errors.filter((e) => !e.includes('status of 403'));

/** Đội trưởng vào ván Đèn một mình; bạn vào phòng lúc ván đang chạy thì đứng ngoài, ván không đổi, lời mời hiện 🔄. */
async function lateStaysOut(A: P, B: P) {
  const code = await create(A.page);
  await pick(A.page, 'lamp');
  await A.page.getByTestId('lobby-start').tap();
  await A.page.waitForFunction(() => !!(window as any).__mca?.hud() && !!(window as any).__mca.maze()?.world.level.id.startsWith('hold:lamp:'), undefined, { timeout: 180_000 });
  const snap = () => A.page.evaluate(() => {
    const w = (window as any).__mca.maze().world;
    const h = w.mechs.find((x: any) => x.id === 'hold').inst;
    return [w.level.id, w.heroes.length, h.ph, h.wave, h.hp];
  });
  const before = await snap();
  await join(B.page, code);
  await expect(B.page.getByTestId('lobby-waiting')).toBeVisible({ timeout: 30_000 });
  const block = () => A.page.evaluate(async () => {
    const path = '/src/ui/partyInvite.tsx';
    const { inviteBlock } = await import(/* @vite-ignore */ path);
    return inviteBlock((window as any).__mca.app, 1);
  });
  await expect.poll(block, { timeout: 30_000 }).toBe('🔄');
  await B.page.waitForTimeout(8_000); // đủ lâu cho một lượt tự đưa bạn vào (nếu có)
  expect(await B.page.evaluate(() => !!(window as any).__mca.party())).toBe(false);
  await expect(B.page.getByTestId('lobby-waiting')).toBeVisible();
  expect(await snap(), 'ván của đội không đổi').toEqual(before);
}

test('máy có Giữ Cổng mà thiếu Giữ Đèn xin vào giữa ván: đứng ngoài, ván không đổi, không lỗi (AC-102D-7-8)', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ', { query: '&lamp' });
  const B = await player(browser, 'Sữa', { query: '&gate' });
  await lateStaysOut(A, B);
  await shot(B.page, 'cu-01-thieu-den-cho');
  expect([...A.errors, ...B.errors]).toEqual([]);
});

test.describe('máy 0.9.6 thật', () => {
  test.skip(!OLD, 'đặt OLD_SRC = thư mục nguồn v0.9.6');
  let vite: ChildProcess | undefined;
  test.beforeAll(async () => {
    vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort'], { cwd: OLD, env: { ...process.env, VITE_LAN: '1' }, stdio: 'ignore' });
    for (let i = 0; i < 120; i++) {
      if (await fetch(base).then((r) => r.ok, () => false)) return;
      await new Promise((r) => setTimeout(r, 500));
    }
    throw new Error('bản 0.9.6 không mở được');
  });
  test.afterAll(() => {
    vite?.kill();
  });

  test('trong phòng chọn 💡: 🚀 mờ 🔒 + 🔒🔄, không ai vào ván; đổi 🌀 thì sáng lại (AC-102D-1-4)', async ({ browser }) => {
    test.setTimeout(600_000);
    const A = await player(browser, 'Bơ', { query: '&lamp' });
    const B = await player(browser, 'Sữa', { base });
    await join(B.page, await create(A.page));
    await pick(A.page, 'lamp');
    const go = A.page.getByTestId('lobby-start');
    await expect(A.page.getByTestId('member-mode-lock-1')).toHaveText('🔒🔄', { timeout: 30_000 });
    await expect(go).toHaveAttribute('aria-disabled', 'true');
    await go.tap({ force: true });
    await A.page.waitForTimeout(5_000);
    for (const p of [A, B]) expect(await p.page.evaluate(() => !!(window as any).__mca.party())).toBe(false);
    await fits(A.page, 'khoá vì bạn 0.9.6');
    await shot(A.page, 'cu-02-doi-truong-096');
    await shot(B.page, 'cu-03-khach-096');
    await pick(A.page, 'free');
    await expect(go).toHaveAttribute('aria-disabled', 'false', { timeout: 30_000 });
    expect([...A.errors, ...own(B.errors)]).toEqual([]);
  });

  test('máy 0.9.6 xin vào giữa ván Đèn: đứng ngoài, ván không đổi, không lỗi (AC-102D-7-8)', async ({ browser }) => {
    test.setTimeout(600_000);
    const A = await player(browser, 'Bơ', { query: '&lamp' });
    const B = await player(browser, 'Sữa', { base });
    await lateStaysOut(A, B);
    await shot(B.page, 'cu-04-096-cho');
    expect([...A.errors, ...own(B.errors)]).toEqual([]);
  });
});
