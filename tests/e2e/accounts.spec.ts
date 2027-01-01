import { expect, test } from '@playwright/test';
import { newGameByKeyboard, waitForMaze, submitCreate } from './helpers';

// Nhiều người chơi lần lượt trên một máy: đăng ký chỉ cần tên (kiểm trùng), màn chọn người chơi hiện tiến độ từng người,
// đổi người chơi giữ tiến độ riêng, xóa người chơi phải gõ lại tên.
test('ACC · đăng ký bằng tên, chặn trùng, đổi người chơi giữ tiến độ riêng', async ({ page }) => {
  await newGameByKeyboard(page, 'Sữa');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId!, requestId: crypto.randomUUID(), gold: 321 });
  });
  // Đổi người chơi từ menu tạm dừng.
  await page.evaluate(() => window.__mca!.app.pause());
  await page.getByTestId('switch-player').click();
  await expect(page.getByTestId('continue').filter({ hasText: 'Sữa' })).toContainText('321 vàng');
  await expect(page.getByTestId('save-point').first()).toBeVisible();

  // Người thứ hai: trùng tên (khác hoa/thường) bị chặn, tên mới thì vào được.
  await page.getByTestId('new-player').click();
  await expect(page.getByTestId('register-name')).toBeFocused();
  await page.keyboard.type('sữa');
  await expect(page.getByTestId('register-msg')).toContainText('Đã có người chơi');
  await expect(page.getByTestId('next-step')).toBeDisabled(); // US-100-1: trùng tên chặn ngay ở bước chọn bé
  await page.getByTestId('register-name').fill('Kem');
  await expect(page.getByTestId('register-msg')).toContainText('Tên dùng được');
  await submitCreate(page);
  await waitForMaze(page);
  expect(await page.evaluate(() => window.__mca!.app.character!.gold)).toBe(0); // tiến độ riêng
  await page.evaluate(() => window.__mca!.app.switchPlayer());

  // Màn chọn người chơi: 2 thẻ, mỗi thẻ có thông tin tiến độ.
  await expect(page.getByTestId('continue')).toHaveCount(2);
  await expect(page.getByTestId('account-info')).toHaveCount(2);
  await page.screenshot({ path: 'test-results/accounts.png' });

  // Xóa "Kem": phải gõ đúng tên.
  const kem = page.locator('.account').filter({ hasText: 'Kem' });
  await kem.getByTestId('account-delete').click();
  await expect(page.getByTestId('delete-confirm')).toBeDisabled();
  await page.getByTestId('delete-confirm-name').fill('kem');
  await page.getByTestId('delete-confirm').click();
  await expect(page.getByTestId('continue')).toHaveCount(1);

  // Tải lại: "Sữa" còn nguyên, chọn để chơi tiếp.
  await page.reload();
  const card = page.getByTestId('continue').filter({ hasText: 'Sữa' });
  await expect(card).toContainText('321 vàng');
  await card.click();
  await waitForMaze(page);
  expect(await page.evaluate(() => window.__mca!.app.character!.gold)).toBe(321);
});

test('ACC · hướng dẫn tính theo từng người chơi', async ({ page }) => {
  await page.goto('/?res=1');
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
  const r = await page.evaluate(async () => {
    const app = window.__mca!.app;
    const a = await app.createCharacter({ name: 'Một', classId: 'guardian', gender: 'male' });
    app.store.set({ charId: a.id });
    app.tutorial('loot');
    const shownA = app.store.get().tutorial;
    app.dismissTutorial();
    app.tutorial('loot');
    const againA = app.store.get().tutorial;
    const b = await app.createCharacter({ name: 'Hai', classId: 'mage', gender: 'female' });
    app.store.set({ charId: b.id });
    app.tutorial('loot');
    const shownB = app.store.get().tutorial;
    app.dismissTutorial();
    return { shownA, againA, shownB };
  });
  expect(r).toEqual({ shownA: 'loot', againA: null, shownB: 'loot' });
});


// Mở qua http://<IP máy> (không phải ngữ cảnh an toàn): crypto.randomUUID và serviceWorker không có → vẫn đăng ký và vào mê cung được.
test('ACC · ngữ cảnh không an toàn (không có crypto.randomUUID) vẫn đăng ký được', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true });
  });
  await newGameByKeyboard(page, 'Bống');
  expect(await page.evaluate(() => typeof crypto.randomUUID)).toBe('undefined');
  expect(errors).toEqual([]);
});
