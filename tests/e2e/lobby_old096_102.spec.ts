// US-102 AC-102A-5-6, 5-7: một máy bản 0.9.6 THẬT và một máy bản đang thử, cùng phòng.
// Chạy: git archive v0.9.6 src index.html vite.config.ts tsconfig.json package.json tools | tar -x -C <thư mục>; liên kết node_modules, public vào đó;
//   OLD_SRC=<thư mục> PW_PORT=5376 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/lobby_old096_102.spec.ts
import { spawn, type ChildProcess } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';
import { closeAll, create, join, pick, player, startRelay, stopRelay } from './lobby102';

const OLD = process.env['OLD_SRC'] ?? '';
const PORT = Number(process.env['OLD_PORT'] ?? 5377);
const base = `http://localhost:${PORT}`;
test.skip(!OLD, 'đặt OLD_SRC = thư mục nguồn v0.9.6');

let vite: ChildProcess | undefined;
test.beforeAll(async () => {
  await startRelay();
  vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort'], { cwd: OLD, env: { ...process.env, VITE_LAN: '1' }, stdio: 'ignore' });
  for (let i = 0; i < 120; i++) {
    if (await fetch(base).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('bản 0.9.6 không mở được');
});
test.afterEach(closeAll);
test.afterAll(async () => {
  vite?.kill();
  await stopRelay();
});

/** Bản cũ chạy từ thư mục tạm nên Vite chặn (403) tệp nằm ngoài gốc, vd phông chữ qua liên kết: bỏ đúng loại đó, chỉ ở máy cũ. */
const own = (errors: string[]) => errors.filter((e) => !e.includes('status of 403'));
const inMatch = (page: Page) => page.waitForFunction(() => !!window.__mca?.party() && !!window.__mca?.hud(), undefined, { timeout: 120_000 });

test('5-6: đội trưởng bản mới, khách 0.9.6 — khách theo đúng 📜 / 🌀 + vùng, không lỗi, vào ván được', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ');
  const B = await player(browser, 'Sữa', { base });
  await join(B.page, await create(A.page));
  const follow = B.page.getByTestId('lobby-follow');
  await expect(B.page.getByTestId('lobby-pick')).toHaveCount(0); // đúng là bản cũ: không có nút ảnh trò
  await expect(follow).toHaveAttribute('data-mode', 'f', { timeout: 20_000 });
  await pick(A.page, 'story');
  await expect(follow).toHaveAttribute('data-mode', 's', { timeout: 10_000 });
  await pick(A.page, 'free');
  await expect(follow).toHaveAttribute('data-mode', 'f', { timeout: 10_000 });
  await expect(follow).toHaveAttribute('data-region', 'forest');
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 20_000 });
  await A.page.getByTestId('lobby-start').tap();
  await inMatch(A.page);
  await inMatch(B.page);
  expect([...A.errors, ...own(B.errors)]).toEqual([]);
});

test('5-7: đội trưởng 0.9.6, khách bản mới — khách thấy 📜 / 🌀 đúng như bản cũ chọn, vào ván được', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ', { base });
  const B = await player(browser, 'Sữa');
  await join(B.page, await create(A.page));
  const follow = B.page.getByTestId('lobby-follow');
  await expect(follow).toHaveAttribute('data-pick', 'free', { timeout: 20_000 });
  await A.page.getByTestId('lobby-mode-story').tap();
  await expect(follow).toHaveAttribute('data-pick', 'story', { timeout: 10_000 });
  await A.page.getByTestId('lobby-mode-free').tap();
  await expect(follow).toHaveAttribute('data-pick', 'free', { timeout: 10_000 });
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 20_000 });
  await A.page.getByTestId('lobby-start').tap();
  await inMatch(A.page);
  await inMatch(B.page);
  expect([...own(A.errors), ...B.errors]).toEqual([]);
});
