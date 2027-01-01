// K-260101-123 (B-1, B-2, B-4, D-1) trên trình duyệt thật. Cờ HERO_PICK_LIVE vẫn tắt trong mã; bài chỉ mở cổng trong trang.
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(600_000);
const MAZE = 'gen:forest:k123-1';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const scene = (page: Page, level: string) => page.waitForFunction(`window.__mca?.maze()?.world?.level.id === '${level}' && window.__mca.maze().world.tick > 5`, undefined, { timeout: 180_000 });
const dump = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string>((done, fail) => {
        const open = indexedDB.open('me-cung-anh-sang');
        open.onerror = () => fail(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const names = [...db.objectStoreNames].sort();
          const tx = db.transaction(names, 'readonly');
          const out: Record<string, unknown> = {};
          for (const n of names) {
            const keys = tx.objectStore(n).getAllKeys();
            const all = tx.objectStore(n).getAll();
            all.onsuccess = () => (out[n] = { keys: keys.result, rows: all.result });
          }
          tx.oncomplete = () => (db.close(), done(JSON.stringify(out)));
        };
      }),
  );
const stars = (page: Page) => app<string[]>(page, `return Object.keys(app.service.view(app.store.get().charId).character.flags).filter((f) => f.startsWith('mastery:'))`);

test('xong ván → Căn cứ → Thử: ⭐ được ghi, kho y nguyên, ván kế được lưu', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 667, height: 375 });
  await newGameByKeyboard(page, 'Bao', { query: '&touch=1' });
  await waitForMaze(page);
  await app(page, `const g = (await import('/src/domain/commands/heroCommands.ts')).HERO_GATE; g.live = true; g.locked.clear();
    await app.endMaze(); app.updateSettings({ autoEquip: false });
    const r = await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: 'g123', exp: 5e7 });
    if (!r.ok) throw new Error(r.error.message);
    await app.play(app.store.get().charId, '${MAZE}')`);
  await scene(page, MAZE);

  // B-2: giữa ván, mở balo hay Căn cứ đều không vào thử được.
  expect(await app(page, `app.openBag(); const a = await app.enterPractice({ classId: 'mage' }); app.closeBag(); return a`)).toBe(false);
  expect(await app(page, `await app.openBase(app.store.get().charId); return app.enterPractice({ classId: 'mage' })`)).toBe(false);
  await app(page, 'app.closeBase()');

  // B-1: ra cổng (ván xong), số đếm cỗ máy còn nợ, đi Hành trình → Căn cứ → Thử.
  expect(await stars(page)).toEqual([]);
  await page.evaluate(() => {
    const m = window.__mca!.maze()! as unknown as { engHits: number; paused: boolean; world: { emit(e: unknown): void; level: { spawns?: { id: string; type: string }[] } } };
    m.paused = false;
    m.engHits = 1_000_000;
    m.world.emit({ type: 'exitReached', spawnId: 'exit' });
  });
  await page.waitForFunction(`window.__mca.app.store.get().summary !== null`, undefined, { timeout: 120_000 });
  await page.waitForTimeout(3000);
  expect(await stars(page)).toEqual([]);
  await app(page, `app.openJourneys('forest'); await app.openBase(app.store.get().charId)`);
  expect(await app(page, `return app.enterPractice({ classId: 'mage' })`)).toBe(true);
  await scene(page, 'practice');
  await app(page, 'await app.exitPractice()');
  expect((await stars(page)).length).toBe(1);

  // So toàn bộ kho: từ Làng, vào thử 2 nghề rồi ra → y nguyên. D-1: ra về bảng ở Làng thì Làng đứng yên.
  await app(page, 'await app.enterVillage(app.store.get().charId)');
  await scene(page, 'village');
  await page.waitForTimeout(4000);
  await app(page, 'await app.openBase(app.store.get().charId)');
  await page.waitForTimeout(1000);
  const before = await dump(page);
  for (const classId of ['mage', 'ranger']) {
    expect(await app(page, `return app.enterPractice({ classId: '${classId}' })`)).toBe(true);
    await scene(page, 'practice');
    await page.waitForTimeout(1500);
  }
  await app(page, 'await app.exitPractice()');
  await page.waitForFunction(`window.__mca?.maze()?.world?.level.id === 'village'`, undefined, { timeout: 120_000 });
  await page.waitForTimeout(3000);
  expect(await app(page, 'return [app.store.get().screen, window.__mca.maze().paused, app.inPractice, app.service.inTrial]')).toEqual(['base', true, false, false]);
  expect(await dump(page)).toBe(before);

  // Ra phòng xong, ván thật kế tiếp được lưu đủ.
  await app(page, `await app.play(app.store.get().charId, '${MAZE}')`);
  await scene(page, MAZE);
  await app(page, `app.bus.emit('saveNow', undefined)`);
  await page.waitForFunction(`window.__mca.app.activeMaze(window.__mca.app.store.get().charId)?.levelId === '${MAZE}'`, undefined, { timeout: 30_000 });
  expect(await app(page, `const r = await app.claim({ kind: 'chest', key: 'run:k123:c1', regionId: 'forest', level: 1 }); return !!r && !r.duplicate`)).toBe(true);
  expect(errors).toEqual([]);
});
