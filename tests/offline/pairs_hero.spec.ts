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
