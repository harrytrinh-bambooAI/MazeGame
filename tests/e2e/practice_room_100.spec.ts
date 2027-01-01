// K-260101-102 DN-11 (US-100-6): Phòng Thử trên trình duyệt thật. Cờ HERO_PICK_LIVE vẫn tắt trong mã; bài chỉ mở cổng ngay trong trang.
// So TOÀN BỘ IndexedDB (mọi kho, cả bản sao lưu) trước và sau: đánh bù nhìn, mất mạng, tải lại trang giữa lúc thử, ra phòng.
import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(600_000);
const SHOTS = 'test-results/practice100';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const scene = (page: Page, level: string) => page.waitForFunction(`window.__mca?.maze()?.world?.level.id === '${level}' && window.__mca.maze().world.tick > 5`, undefined, { timeout: 180_000 });
const openGate = (page: Page) => app(page, `const g = (await import('/src/domain/commands/heroCommands.ts')).HERO_GATE; g.live = true; g.locked.clear();`);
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
/** Đứng ngay dưới bù nhìn giữa, đánh + tung chiêu vài giây; trả về số đo của sân. */
async function fight(page: Page) {
  await page.evaluate(() => {
    const m = window.__mca!.maze()!;
    const d = m.world.enemies[1]!;
    window.__mca!.teleport(Math.floor(d.pos.x / 64), Math.floor(d.pos.y / 64) + 1);
  });
  for (const key of ['w', 'j', 'k', 'j', 'l', 'j', ' ', 'j']) {
    await page.keyboard.down(key);
    await page.waitForTimeout(120);
    await page.keyboard.up(key);
    await page.waitForTimeout(500);
  }
  return page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    return { hp: w.hero.hp, max: w.hero.maxHp, dummies: w.enemies.map((e) => [e.def.id, e.alive, e.hp === e.maxHp]), skills: Object.keys(w.hero.skills).length };
  });
}
const heroAt = (page: Page) => page.evaluate(() => ({ ...window.__mca!.maze()!.world.hero.pos }));

for (const [w, h] of [[667, 375], [932, 430]] as const) {
  test(`Phòng Thử ${w}×${h}: thử 6 nghề, mất mạng, tải lại giữa chừng; kho y nguyên; ra thì về đúng chỗ`, async ({ page, context }) => {
    mkdirSync(SHOTS, { recursive: true });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: w, height: h });
    await newGameByKeyboard(page, 'Bao', { query: '&touch=1' });
    await waitForMaze(page);
    await app(page, 'await app.endMaze(); await app.enterVillage(app.store.get().charId)');
    await scene(page, 'village');
    // Cờ tắt: không vào được.
    await app(page, `(await import('/src/domain/commands/heroCommands.ts')).HERO_GATE.live = false;`);
    expect(await app(page, 'return app.enterPractice({ classId: "mage" })')).toBe(false);
    await openGate(page);
    await page.evaluate(() => window.__mca!.teleport(9, 12));
    await page.waitForTimeout(800);
    const spot = await heroAt(page);
    const before = await dump(page);

    // Vào phòng không ghi gì; cả 6 nghề đánh xong vẫn y nguyên.
    for (const classId of ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster']) {
      expect(await app(page, `return app.enterPractice({ classId: "${classId}" })`)).toBe(true);
      await scene(page, 'practice');
      await page.waitForTimeout(1200);
      const r = await fight(page);
      expect(r.hp, classId).toBe(r.max);
      expect(r.skills, classId).toBe(3);
      expect(r.dummies).toEqual(Array(3).fill(['train_dummy', true, true]));
      await page.screenshot({ path: `${SHOTS}/${w}-${classId}.png` });
    }
    const exit = page.getByTestId('practice-exit');
    const box = (await exit.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(w);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await dump(page)).toBe(before);

    // Mất mạng rồi ra bằng nút: nhân vật thật, đúng chỗ cũ.
    await context.setOffline(true);
    await exit.click();
    await scene(page, 'village');
    const back = await heroAt(page);
    expect(Math.hypot(back.x - spot.x, back.y - spot.y)).toBeLessThan(4);
    expect(await app(page, 'return [app.character.classId, app.service.inTrial, app.store.get().inVillage]')).toEqual(['guardian', false, true]);
    await page.screenshot({ path: `${SHOTS}/${w}-back.png` });
    expect(await dump(page)).toBe(before);
    await context.setOffline(false);

    // Tải lại trang giữa lúc thử (đóng ngang): kho y nguyên, vào lại là nhân vật thật.
    expect(await app(page, 'return app.enterPractice({ classId: "mage" })')).toBe(true);
    await scene(page, 'practice');
    const inTrial = await dump(page);
    await fight(page);
    await page.waitForTimeout(12_000); // qua một nhịp đồng hồ chơi
    await page.reload();
    await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title', undefined, { timeout: 120_000 });
    expect(await dump(page)).toBe(inTrial);
    expect(errors).toEqual([]);
  });
}
