import { expect, test, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import { newGameByKeyboard } from '../e2e/helpers';

// HP-2 (TECH-100-PAIR-LOAD mục 3) trên BẢN BUILD có service worker: bé cũ không tốn gì, bé đổi nghề chỉ tải đúng cặp mình ở một độ nét.
const PAIR_FILE = /hero_pairs\.json|hero_stills|icons_portraits_pairs|props_class|_(bo|sua|kem)(-\d+)?(@2x)?\.(webp|png|json)/;

const watch = (page: Page) => {
  const asked: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (PAIR_FILE.test(u.pathname)) asked.push(u.pathname.split('/').pop()! + u.search);
  });
  return asked;
};
const cachedPairs = (page: Page) =>
  page.evaluate(async (re) => {
    const out: string[] = [];
    for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (new RegExp(re).test(new URL(r.url).pathname)) out.push(new URL(r.url).pathname.split('/').pop()!);
    return out.sort();
  }, PAIR_FILE.source);
const reopen = async (page: Page) => {
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 60_000 });
  await page.waitForTimeout(4000);
};

test('bé cũ mở app: không một yêu cầu tới tệp cặp', async ({ page }) => {
  const asked = watch(page);
  await newGameByKeyboard(page, 'Bao', { query: '&dev' });
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
  await reopen(page);
  expect(asked).toEqual([]);
  expect(await cachedPairs(page)).toEqual([]);
});

test('bé Sữa nữ làm Pháp sư: chỉ tải đúng cặp đó, một độ nét', async ({ page }) => {
  test.skip(!existsSync('public/assets/atlases/hero_pairs.json'), 'chưa xuất hình cặp: npm run assets -- --only mage_f_sua');
  await newGameByKeyboard(page, 'Bao', { query: '&dev' });
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));
  await page.evaluate(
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
  const asked = watch(page);
  await reopen(page);
  // Tờ chân dung được hỏi hai lần (tải sẵn, rồi màn danh sách vẽ từ bộ lưu): so theo tên tệp.
  const names = [...new Set(asked.map((u) => u.split('?')[0]))].sort();
  // K-260101-117: kèm tờ chân dung cặp, để chơi không mạng vẫn có mặt mình.
  expect(names).toEqual(['hero_pairs.json', 'icons_portraits_pairs.json', 'icons_portraits_pairs.png', 'mage_f_sua-0.json', 'mage_f_sua-0.webp', 'mage_f_sua-1.json', 'mage_f_sua-1.webp']);
  expect(asked.every((u) => /\?h=[0-9a-f]{8}$/.test(u))).toBe(true);
  expect(await cachedPairs(page)).toEqual(names);
});
