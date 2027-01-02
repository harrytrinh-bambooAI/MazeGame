import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, skipTutorials, waitForMaze, submitCreate } from './helpers';

// K-251229-386: "Chơi tiếp" sau màn cốt truyện vào màn chính kế của chiến dịch (không rơi sang Mê cung tự do).
const upTo = (page: Page, last: string | null, extra: string[] = [], opts: { boss?: string[]; unlock?: string[] } = {}) =>
  page.evaluate(
    async ([l, ex, o]) => {
      const app = window.__mca!.app;
      const flags: string[] = [];
      if (l) for (const q of app.content.story.quests) { if (q.kind !== 'main') continue; flags.push(`story:${q.id}`); if (q.id === l) break; }
      await app.cmd('dev.grant', { exp: 3_000_000, flags: [...flags, ...ex, ...(o.boss ?? [])] });
      if (o.unlock?.length) await app.cmd('cheat.apply', { ops: [{ op: 'regions' }] });
    },
    [last, extra, opts] as const,
  );

async function winOn(page: Page, levelId: string) {
  await page.evaluate((id) => void window.__mca!.app.play(window.__mca!.app.store.get().charId!, id), levelId);
  await page.waitForFunction((id) => window.__mca?.maze()?.world.level.id === id, levelId, { timeout: 30_000 });
  await page.evaluate(() => window.__mca!.app.bus.emit('cheat', { op: 'win' }));
  await expect(page.getByTestId('victory-village')).toBeVisible({ timeout: 30_000 });
}

async function next(page: Page) {
  await page.getByTestId('new-maze').click();
  for (let i = 0; i < 15 && (await page.getByTestId('story-dialog').isVisible().catch(() => false)); i++) await page.getByTestId('story-next').click();
}

const level = (page: Page) => page.evaluate(() => window.__mca?.maze()?.world.level.id ?? '');

test.describe('K-386 · Chơi tiếp sau màn cốt truyện', () => {
  test.setTimeout(240_000);
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await newGameByKeyboard(page, 'Nx');
  });

  test('chính xong → màn chính kế cùng vùng', async ({ page }) => {
    await upTo(page, 'MQ01-01');
    await winOn(page, 'gen:forest:k386a|s=MQ01-01');
    await next(page);
    await page.waitForFunction(() => /\|s=MQ01-02$/.test(window.__mca?.maze()?.world.level.id ?? ''), null, { timeout: 30_000 });
  });

  test('chính chưa xong nhiệm vụ → vào lại đúng màn cốt truyện (không sang Mê cung tự do)', async ({ page }) => {
    await upTo(page, null);
    await winOn(page, 'gen:forest:k386b|s=MQ01-01');
    await next(page);
    await page.waitForFunction(() => /\|s=MQ01-01$/.test(window.__mca?.maze()?.world.level.id ?? ''), null, { timeout: 30_000 });
  });

  test('màn phụ xong → màn chính kế', async ({ page }) => {
    await upTo(page, 'MQ01-03');
    await winOn(page, 'gen:forest:k386c|s=SQ-THU-01');
    await next(page);
    await page.waitForFunction(() => /\|s=MQ01-04$/.test(window.__mca?.maze()?.world.level.id ?? ''), null, { timeout: 30_000 });
  });

  test('chính xong, màn kế là boss → Hành trình (không vào Mê cung tự do)', async ({ page }) => {
    await upTo(page, 'MQ02-03');
    await winOn(page, 'gen:forest:k386d|s=MQ02-03');
    await next(page);
    await expect(page.getByTestId('journeys')).toBeVisible();
  });

  for (const via of ['story', 'journey'] as const) {
    test(`thắng boss vùng (${via}) → màn chính đầu vùng kế`, async ({ page }) => {
      await upTo(page, 'MQ02-04', [], { boss: ['boss:moss_bear'], unlock: ['crystal_mine'] });
      await winOn(page, via === 'story' ? 'boss:forest|s=MQ02-04' : 'boss:forest');
      await next(page);
      await page.waitForFunction(() => /\|s=MQ03-01$/.test(window.__mca?.maze()?.world.level.id ?? ''), null, { timeout: 30_000 });
      expect(await level(page)).toContain('gen:crystal_mine');
    });
  }

  test('hết cốt truyện → Hành trình (thẻ Xong cốt truyện), không phải Mê cung tự do', async ({ page }) => {
    await upTo(page, 'MQ06-04', [], { boss: ['boss:moss_bear'] });
    const last = await page.evaluate(() => { const m = window.__mca!.app.content.story.quests.filter((q) => q.kind === 'main'); return m[m.length - 1]!.id; });
    await upTo(page, last);
    await winOn(page, 'gen:forest:k386e|s=' + last);
    await next(page);
    await expect(page.getByTestId('journeys')).toBeVisible();
  });
});

// Một phiên mỗi ID (K-383): máy đã bị đá thì "Chơi tiếp" về màn chọn người chơi (rồi nhập lại ID như `pick`), không vào ván.
// Cần relay thật: VITE_RELAY_URL=ws://localhost:<cổng>/lan trước khi bật dev server (cổng 5432 hay bị Postgres của máy chiếm).
const RELAY_PORT = /^ws:\/\/localhost:(\d+)\/lan$/.exec(process.env['VITE_RELAY_URL'] ?? '')?.[1] ?? '';
test('K-386 · máy bị đá (máy B nhập cùng ID) → Chơi tiếp về màn chọn người chơi, không vào ván', async ({ browser }) => {
  test.skip(!RELAY_PORT, 'cần VITE_RELAY_URL=ws://localhost:<cổng>/lan');
  test.setTimeout(180_000);
  const { spawn } = await import('node:child_process');
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const relay = spawn('node', ['tools/relay/relay-server.mjs'], { env: { ...process.env, PORT: RELAY_PORT, ACCOUNTS_DIR: mkdtempSync(join(tmpdir(), 'acc-')) }, stdio: 'ignore' });
  try {
    for (let i = 0; i < 50; i++) {
      if (await fetch(`http://localhost:${RELAY_PORT}/api/accounts/K0000`).then((r) => r.status === 404, () => false)) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    const mk = async () => {
      const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } });
      const page = await ctx.newPage();
      await skipTutorials(page);
      return { ctx, page };
    };
    const A = await mk();
    await A.page.goto('/?res=1&id');
    await A.page.getByTestId('register-name').fill('Kem');
    await submitCreate(A.page);
    await expect(A.page.getByTestId('user-id')).toHaveText(/^K\d{4}$/);
    const id = (await A.page.getByTestId('user-id').innerText()).trim();
    await A.page.getByTestId('id-continue').click();
    await waitForMaze(A.page);
    await A.page.reload();
    await A.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    await A.page.getByTestId('continue').first().click();
    await waitForMaze(A.page);
    await upTo(A.page, 'MQ01-01');
    await winOn(A.page, 'gen:forest:k386k|s=MQ01-01');

    const B = await mk(); // máy B nhập cùng ID → thay phiên của A
    await B.page.goto('/?res=1&id');
    await B.page.getByTestId('login-by-id').click();
    for (const c of id) await B.page.getByTestId(`id-key-${c}`).click();
    await B.page.waitForFunction(() => window.__mca?.app.character?.name === 'Kem');

    // Máy A đã ghi nhận bị đá (cờ do sync ở sảnh đặt; ở đây đặt thẳng để không phụ thuộc nhịp đồng bộ) khi đang ở màn thắng.
    await A.page.evaluate((i) => localStorage.setItem('mca.acc.kicked', JSON.stringify({ [i]: true })), id);
    await A.page.getByTestId('new-maze').click();
    await A.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title', null, { timeout: 15_000 });
    expect(await level(A.page)).not.toContain('|s=MQ01-02');
    await A.ctx.close();
    await B.ctx.close();
  } finally {
    relay.kill();
  }
});
