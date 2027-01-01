import { expect, test, type Page } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { newGameByKeyboard } from '../e2e/helpers';

// HP-3 (TECH-100-PAIR-LOAD mục 3.3) trên BẢN BUILD: cặp chưa có / bị chặn thì hình nghề, tải xong thì thay tại chỗ, mất mạng mở lại vẫn đúng bé.
const SHOTS = process.env['SHOTS'] ?? 'test-results/pairs';
mkdirSync(SHOTS, { recursive: true });
const PAIR_FILE = /\/assets\/atlases\/mage_f_sua[^/]*\.(webp|json)/;

test.use({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
test.skip(!existsSync('public/assets/atlases/hero_pairs.json'), 'chưa xuất hình cặp: npm run assets -- --only mage_f_sua');

const errors = (page: Page) => {
  const out: string[] = [];
  page.on('pageerror', (e) => out.push(e.message));
  return out;
};

/** Bé đầu tiên thành Sữa nữ làm Pháp sư (đổi nghề còn khoá với bé nên sửa thẳng bản lưu). */
const becomePair = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((ok, no) => {
        const open = indexedDB.open('me-cung-anh-sang');
        open.onerror = () => no(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('characters', 'readwrite');
          const cur = tx.objectStore('characters').openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (!c) return;
            c.update({ ...c.value, classId: 'mage', gender: 'female', flags: { ...c.value.flags, 'look:sua': true } });
            c.continue();
          };
          tx.oncomplete = () => (open.result.close(), ok());
        };
      }),
  );

const village = async (page: Page) => {
  await page.waitForFunction(() => !!window.__mca?.app.store.get().characters.length, null, { timeout: 120_000 });
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.enterVillage(app.store.get().characters[0]!.id);
  });
  await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'village', null, { timeout: 120_000 });
};
const hero = (page: Page) =>
  page.evaluate(() => {
    const m = window.__mca!.maze() as unknown as { heroViews: { sprite: Record<string, unknown> & { x: number; y: number; texture: { key: string }; __mark?: number } }[]; textures: { getTextureKeys(): string[] } };
    const s = m.heroViews[0]!.sprite;
    return { key: s.texture.key, x: s.x, y: s.y, mark: s.__mark ?? 0, groups: [...new Set(m.textures.getTextureKeys().filter((k) => k.startsWith('mage_f')).map((k) => k.replace(/-\d+$/, '')))].sort() };
  });
const heroKey = async (page: Page) => (await hero(page)).key;
const start = async (page: Page) => {
  await newGameByKeyboard(page, 'Bao', { query: '&dev&res=2' });
  await becomePair(page);
};

test.describe('chặn mạng tới tệp cặp', () => {
  test.use({ serviceWorkers: 'block' });

  test('vào Làng bằng hình nghề, 0 lỗi; mở mạng thì cảnh sau đúng bé', async ({ page }) => {
    const errs = errors(page);
    await start(page);
    await page.route(PAIR_FILE, (r) => r.abort());
    await page.reload();
    await village(page);
    expect(await heroKey(page)).toBe('mage_f-0');
    await page.waitForTimeout(9000); // qua hết 2 lần thử lại
    expect((await hero(page)).groups).toEqual(['mage_f']);
    await page.screenshot({ path: `${SHOTS}/1-chan-mang-hinh-nghe.png` });
    await page.unroute(PAIR_FILE);
    await village(page); // đổi cảnh
    await expect.poll(() => heroKey(page), { timeout: 60_000 }).toBe('mage_f_sua-0');
    await page.screenshot({ path: `${SHOTS}/2-mo-mang-dung-be.png` });
    expect(errs).toEqual([]);
  });

  test('mạng chậm: vào Làng bằng hình nghề rồi thay ngay trên cùng sprite, trả hình nghề', async ({ page }) => {
    const errs = errors(page);
    await start(page);
    let release = () => {};
    const gate = new Promise<void>((ok) => (release = ok));
    await page.route(PAIR_FILE, async (r) => {
      await gate;
      await r.continue();
    });
    await page.reload();
    await village(page);
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      (window.__mca!.maze() as unknown as { heroViews: { sprite: { __mark?: number } }[] }).heroViews[0]!.sprite.__mark = 7;
    });
    const before = await hero(page);
    expect(before.key).toBe('mage_f-0');
    release();
    await expect.poll(() => heroKey(page), { timeout: 60_000 }).toBe('mage_f_sua-0');
    await expect.poll(async () => (await hero(page)).groups, { timeout: 30_000 }).toEqual(['mage_f_sua']);
    const after = await hero(page);
    expect([after.mark, after.x, after.y]).toEqual([7, before.x, before.y]);
    expect(errs).toEqual([]);
  });

  test('đổi cảnh giữa lúc tải: không lỗi, cảnh mới vẫn đúng', async ({ page }) => {
    const errs = errors(page);
    await start(page);
    let release = () => {};
    const gate = new Promise<void>((ok) => (release = ok));
    await page.route(PAIR_FILE, async (r) => {
      await gate;
      await r.continue();
    });
    await page.reload();
    await village(page);
    await village(page);
    await page.evaluate(async () => {
      const app = window.__mca!.app;
      void app.play(app.store.get().charId!, 'forest_01');
    });
    release();
    await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'forest_01', null, { timeout: 120_000 });
    await expect.poll(() => heroKey(page), { timeout: 60_000 }).toBe('mage_f_sua-0');
    expect(errs).toEqual([]);
  });
});

test('đã tải một lần: mất mạng, mở lại app vẫn đúng bé', async ({ page, context }) => {
  const errs = errors(page);
  await start(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 60_000 });
  await village(page);
  await expect.poll(() => heroKey(page), { timeout: 60_000 }).toBe('mage_f_sua-0');
  await page.waitForTimeout(8000); // phần tải trước cho chơi không mạng
  await context.setOffline(true);
  await page.reload();
  await village(page);
  expect(await heroKey(page)).toBe('mage_f_sua-0');
  await page.screenshot({ path: `${SHOTS}/3-mat-mang-mo-lai.png` });
  expect(errs).toEqual([]);
});

// K-260101-168: hình ba nghề thêm sau không tải trước; có bé nghề đó thì tải và lưu để chơi không mạng.
const LATE = /\/assets\/atlases\/((assassin|alchemist|beastmaster)_[mf]-|beasts-|fx_beastmaster-)/;
/** Bé đầu tiên đổi sang `classId` nữ, chưa chọn bé (sửa thẳng bản lưu). */
const becomeClass = (page: Page, classId: string) =>
  page.evaluate(
    (classId) =>
      new Promise<void>((ok, no) => {
        const open = indexedDB.open('me-cung-anh-sang');
        open.onerror = () => no(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('characters', 'readwrite');
          const cur = tx.objectStore('characters').openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (!c) return;
            const flags = Object.fromEntries(Object.entries(c.value.flags as Record<string, true>).filter(([k]) => !k.startsWith('look:')));
            c.update({ ...c.value, classId, gender: 'female', flags });
            c.continue();
          };
          tx.oncomplete = () => (open.result.close(), ok());
        };
      }),
    classId,
  );
/** Tên tệp hình nghề thêm sau đang nằm trong bộ lưu, bỏ đuôi. */
const savedLate = async (page: Page) => {
  const urls = await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)))).flat());
  return [...new Set(urls.filter((u) => LATE.test(u)).map((u) => /\/atlases\/([a-z_]+)-/.exec(u)![1]!))].sort();
};

for (const [classId, want] of [
  ['alchemist', ['alchemist_f']],
  ['beastmaster', ['beastmaster_f', 'beasts', 'fx_beastmaster']],
] as const) {
  test(`${classId}: bé nghề cũ không tải; đổi nghề thì tải đúng phần của mình; mất mạng chơi được ván`, async ({ page, context }) => {
    test.setTimeout(600_000);
    const errs = errors(page);
    // Không bật cờ nghề: màn tạo bé chỉ bày ba nghề cũ (như người chơi thật), không kéo hình xem trước.
    await newGameByKeyboard(page, 'Bao', { query: '&dev&res=2' });
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 60_000 });
    await page.waitForTimeout(8000); // phần tải trước
    expect(await savedLate(page)).toEqual([]);
    await becomeClass(page, classId);
    await page.reload();
    await village(page);
    await expect.poll(() => savedLate(page), { timeout: 120_000 }).toEqual([...want]);
    await page.waitForTimeout(8000);
    await context.setOffline(true);
    await page.reload();
    await village(page);
    expect(await heroKey(page)).toBe(`${classId}_f-0`);
    await page.evaluate(() => {
      const app = window.__mca!.app;
      void app.play(app.store.get().charId!, 'forest_01');
    });
    await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'forest_01', null, { timeout: 120_000 });
    expect(await heroKey(page)).toBe(`${classId}_f-0`);
    const missing = await page.evaluate((keys) => keys.filter((k) => !(window.__mca!.maze() as unknown as { textures: { exists(k: string): boolean } }).textures.exists(k)), want.map((w) => `${w}-0`));
    expect(missing).toEqual([]);
    await page.keyboard.press('Space'); // đánh một đòn: đạn / hiệu ứng lấy từ bộ lưu
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${SHOTS}/4-mat-mang-${classId}.png` });
    expect(errs).toEqual([]);
  });
}
