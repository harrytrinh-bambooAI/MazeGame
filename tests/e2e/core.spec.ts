import { expect, test } from '@playwright/test';
import { newGameByKeyboard, state, waitForMaze } from './helpers';

test('CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng — chỉ bằng bàn phím', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page);
  const before = await page.evaluate(() => window.__mca!.heroTile());
  await page.keyboard.down('KeyS');
  await expect.poll(async () => (await page.evaluate(() => window.__mca!.heroTile()))!.ty, { timeout: 5000 }).toBeGreaterThan(before!.ty);
  await page.keyboard.up('KeyS');
  // Đánh: ghi nhận sự kiện heroAttack thay vì canh đúng khung hình (máy chậm vẫn ổn định).
  await page.evaluate(() => {
    const m = window.__mca!.maze()!;
    (window as unknown as { __attacks: number }).__attacks = 0;
    m.events.on('prestep', () => {
      if (m.world.hero.state === 'attack') (window as unknown as { __attacks: number }).__attacks++;
    });
  });
  await page.keyboard.press('KeyJ');
  await expect.poll(() => page.evaluate(() => (window as unknown as { __attacks: number }).__attacks), { timeout: 3000 }).toBeGreaterThan(0);

  await page.keyboard.press('Escape');
  await expect(page.getByText('Nghỉ một chút nhé!')).toBeVisible();
  await page.keyboard.press('Enter'); // nút Tiếp tục (mê cung tự do) đang focus
  await expect(page.getByText('Nghỉ một chút nhé!')).toBeHidden();
  await page.screenshot({ path: 'test-results/core-gameplay.png' });
  expect(errors).toEqual([]);
});

test('SAVE-01 · tải lại trang vẫn còn nhân vật và vàng', async ({ page }) => {
  await newGameByKeyboard(page, 'Lan');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), gold: 123 });
  });
  await page.reload();
  const card = page.getByTestId('continue').filter({ hasText: 'Lan' });
  await expect(card).toContainText('123 vàng');
  await card.focus();
  await page.keyboard.press('Enter'); // → vào làng
  await waitForMaze(page);
  expect(await page.evaluate(() => window.__mca!.maze()!.world.level.id)).toBe('village');
  expect((await state(page)).gold).toBe(123);
});

// K-251230-468 + K-251230-490: seed cố định (không còn phụ thuộc Date.now) và bé mới ở forest_01 chỉ bị hạ ≤ 5 lần (creepLive bật từ cấp fromLevel).
for (const seed of ['a7', 's1']) {
  test(`E3 · bot chơi hết forest_01 (seed ${seed}) trong trình duyệt: thưởng được lưu, màn Hoàn thành hiện, hạ ≤ 5 lần`, async ({ page }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await newGameByKeyboard(page, 'Bot');
    await page.evaluate(async (sd) => {
      const app = window.__mca!.app as unknown as { nextRunSeed: string; play: (id: string, level: string) => Promise<void>; store: { get(): { charId: string | null } } };
      app.nextRunSeed = sd;
      await app.play(app.store.get().charId!, 'forest_01');
    }, seed);
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'forest_01');
    await page.evaluate(() => {
      window.__mca!.autoplay(true);
      window.__mca!.speed(4);
    });
    const rescues = () => page.evaluate(() => (window.__mca!.app as unknown as { run: { rescues: number } }).run.rescues);
    // Fail sớm: hạ > 5 lần thì dừng ngay, không chờ hết giờ.
    await expect
      .poll(async () => (await rescues()) > 5 || (await page.getByText('Hoàn thành').isVisible()), { timeout: 200_000, intervals: [1000] })
      .toBe(true);
    expect(await rescues()).toBeLessThanOrEqual(5);
    await expect(page.getByText('Hoàn thành')).toBeVisible();
    await page.screenshot({ path: 'test-results/victory.png' });
    const s = await state(page);
    expect(s.gold).toBeGreaterThan(0);
    expect(s.level).toBeGreaterThanOrEqual(2);
    expect(errors).toEqual([]);
  });
}

test('E5 · mê cung ngẫu nhiên trong trình duyệt: bot chơi hết', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Gen');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.play(app.store.get().charId!, 'gen:forest:e2e-seed');
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:e2e-seed');
  await page.evaluate(() => {
    window.__mca!.autoplay(true);
    window.__mca!.speed(4);
  });
  await expect(page.getByText('Hoàn thành')).toBeVisible({ timeout: 200_000 });
  await page.screenshot({ path: 'test-results/victory-gen.png' });
  expect(errors).toEqual([]);
});

test('E9 · boss Gấu Rêu: bot thắng, nhận nguyên liệu, mở xưởng', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Boss');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 40_000 });
    await app.play(charId, 'boss:forest');
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'boss:forest');
  await page.evaluate(() => {
    window.__mca!.autoplay(true);
    window.__mca!.speed(3);
  });
  await page.waitForFunction(() => window.__mca!.maze()?.world.boss?.phase === 2, null, { timeout: 120_000 });
  await page.evaluate(() => window.__mca!.speed(1));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'test-results/boss-phase2.png' });
  await page.evaluate(() => window.__mca!.speed(3));
  await expect(page.getByText('Hoàn thành')).toBeVisible({ timeout: 200_000 });
  const flags = await page.evaluate(() => window.__mca!.app.character!.flags);
  expect(flags['workshop_unlocked']).toBe(true);
  const shards = await page.evaluate(() => {
    const app = window.__mca!.app;
    const v = app.service.view(app.store.get().charId!)!;
    return [...v.stacks.values()].filter((s) => s.key.includes('forest')).map((s) => `${s.key}=${s.qty}`);
  });
  console.log('boss loot', shards);
  expect(shards.length).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('E5 · lưu giữa màn: tải lại trang → tiếp tục, rương đã mở giữ nguyên, không nhận thưởng trùng', async ({ page }) => {
  await newGameByKeyboard(page, 'Save');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.play(app.store.get().charId!, 'gen:forest:save-1');
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:save-1');
  // Mở rương đầu tiên bằng cách dịch chuyển tới cạnh nó.
  const goldAfterChest = await page.evaluate(async () => {
    const m = window.__mca!.maze()!;
    const chest = m.world.chests[0]!.spawn;
    window.__mca!.teleport(chest.tx, chest.ty + 1);
    window.__mca!.setInput({ mx: 0, my: 0, attack: false, interact: true });
    await new Promise((r) => setTimeout(r, 400));
    window.__mca!.setInput(null);
    await new Promise((r) => setTimeout(r, 300));
    m.saveProgress();
    await new Promise((r) => setTimeout(r, 300));
    return window.__mca!.app.character!.gold;
  });
  expect(goldAfterChest).toBeGreaterThan(0);
  await page.reload();
  await page.getByTestId('continue').filter({ hasText: 'Save' }).click();
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
  await page.evaluate(() => window.__mca!.app.openJourneys());
  await page.getByTestId('journey-maze').click(); // HOTFIX 0.7.7: lượt tự do dở nằm trong bảng 🌀 Mê cung tự do
  await page.getByTestId('journey-free-resume').click();
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:save-1');
  const r = await page.evaluate(() => ({ opened: window.__mca!.maze()!.world.chests[0]!.opened, gold: window.__mca!.app.character!.gold }));
  expect(r.opened).toBe(true);
  expect(r.gold).toBe(goldAfterChest);
});

test('E14 · hướng dẫn theo tình huống: hiện khi có tình huống, tạm dừng, Enter để đóng, không hiện lại', async ({ page }) => {
  await newGameByKeyboard(page, 'Tut', { tutorials: true });
  // Lần đầu vào mê cung là bài "Bé học chơi" (coach, không tạm dừng); thẻ tình huống kiểm bằng thẻ "Đồ tự bay vào balo".
  await page.evaluate(() => window.__mca!.app.tutorial('loot'));
  await expect(page.getByRole('heading', { name: 'Đồ tự bay vào balo' })).toBeVisible();
  const t0 = await page.evaluate(() => window.__mca!.maze()!.world.time);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.__mca!.maze()!.world.time)).toBe(t0); // đang tạm dừng
  await expect(page.getByTestId('tutorial-ok')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Đồ tự bay vào balo' })).toBeHidden();
  await page.reload();
  await page.getByTestId('continue').first().click();
  await page.waitForFunction(() => !!window.__mca?.maze());
  await page.waitForTimeout(1000);
  await expect(page.getByRole('heading', { name: 'Đồ tự bay vào balo' })).toBeHidden();
});
