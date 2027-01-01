// K-260101-189: mạng chậm thì vào màn ngay bằng hình lùi, hình nghề thêm sau về tới thì thay tại chỗ.
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS'] ?? 'test-results/slow-enter';
mkdirSync(SHOTS, { recursive: true });
/** Mọi tệp hình của ba nghề thêm sau, cả hình cặp. */
const LATE_FILE = /\/assets\/atlases\/((assassin|alchemist|beastmaster)_[mf]|beasts-|fx_beastmaster-)/;
test.use({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

/** Giữ mọi tệp hình nghề thêm sau cho tới khi gọi hàm trả về. */
const hold = async (page: Page) => {
  let release = () => {};
  const gate = new Promise<void>((ok) => (release = ok));
  await page.route(LATE_FILE, async (r) => {
    await gate;
    await r.continue().catch(() => {});
  });
  return () => release();
};
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const inVillage = (page: Page) => page.waitForFunction('window.__mca.maze()?.sys.isActive() && window.__mca.maze().world.level.id === "village" && !window.__mca.maze().world.__old && window.__mca.maze().world.tick > 5', undefined, { timeout: 60_000 });
const village = async (page: Page) => {
  await page.waitForFunction('window.__mca?.app.store.get().characters.length', undefined, { timeout: 120_000 });
  await app(page, 'await app.enterVillage(app.store.get().characters[0].id)');
  await inVillage(page);
};
const art = (page: Page) => page.evaluate(() => (window.__mca!.maze() as unknown as { heroViews: { sprite: { texture: { key: string } } }[] }).heroViews[0]!.sprite.texture.key);
const change = (page: Page, classId: string) => app<boolean>(page, `window.__mca.maze().world.__old = 1; return app.changeHero({ classId: '${classId}' })`);
const shot = async (page: Page, name: string) => {
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
async function start(page: Page) {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await skipTutorials(page);
  await page.goto('/?res=2');
  await page.getByTestId('register-name').fill('Bo');
  await page.keyboard.press('Enter');
  await page.getByTestId('start').press('Enter');
  await waitForMaze(page);
  await app(page, 'await app.endMaze(); await app.enterVillage(app.store.get().charId)'); // lượt mở đầu còn dở thì khoá đổi nghề
  await inVillage(page); // chờ cảnh Làng chạy rồi mới làm tiếp
  await app(page, 'await app.endMaze()'); // cảnh mở đầu lúc đóng có ghi lại lượt dở
  return errs;
}

for (const cls of ['assassin', 'alchemist', 'beastmaster']) {
  test(`đổi sang ${cls} khi hình chưa về: giữ hình cũ của bé, về tới thì thay`, async ({ page }) => {
    test.setTimeout(400_000);
    const errs = await start(page);
    await page.reload(); // lượt mở đầu đã bỏ hẳn (cảnh cũ không còn ghi lượt dở)
    await village(page);
    expect(await change(page, 'mage')).toBe(true);
    await inVillage(page);
    await page.reload(); // bỏ hình màn tạo bé đã kéo
    const release = await hold(page);
    await village(page);
    const old = await art(page);
    expect(old).toMatch(/^mage_/);
    expect(await change(page, cls)).toBe(true);
    await inVillage(page);
    expect(await art(page)).toBe(old);
    await page.waitForTimeout(1500);
    expect(await art(page)).toBe(old);
    await shot(page, `${cls}-doi-1-hinh-lui`);
    release();
    await expect.poll(() => art(page), { timeout: 120_000 }).toMatch(new RegExp(`^${cls}_m_`));
    await shot(page, `${cls}-doi-2-da-thay`);
    expect(errs).toEqual([]);
  });

  test(`bé ${cls} mở lại game khi hình chưa về: vào Làng ngay bằng hình lùi, về tới thì thay`, async ({ page }) => {
    test.setTimeout(400_000);
    const errs = await start(page);
    await page.evaluate(
      (classId) =>
        new Promise<void>((ok) => {
          const open = indexedDB.open('me-cung-anh-sang');
          open.onsuccess = () => {
            const tx = open.result.transaction('characters', 'readwrite');
            const cur = tx.objectStore('characters').openCursor();
            cur.onsuccess = () => {
              const c = cur.result;
              if (!c) return;
              const flags = Object.fromEntries(Object.entries(c.value.flags as Record<string, true>).filter(([k]) => !k.startsWith('look:')));
              c.update({ ...c.value, classId, gender: 'female', flags });
            };
            tx.oncomplete = () => (open.result.close(), ok());
          };
        }),
      cls,
    );
    const release = await hold(page);
    await page.reload();
    await village(page);
    expect(await art(page)).toBe('guardian_f-0');
    await shot(page, `${cls}-mo-1-hinh-lui`);
    release();
    await expect.poll(() => art(page), { timeout: 120_000 }).toBe(`${cls}_f-0`);
    await shot(page, `${cls}-mo-2-da-thay`);
    expect(errs).toEqual([]);
  });
}
