// K-260101-104 DN-13 · AC-100-9-1, 9-2: ba nghề mở mặc định; tắt riêng một dòng CLASS_OPEN thì nghề đó mất ở màn tạo, Bệ, Phòng Thử; bé đang là nghề đó vẫn mở và chơi được.
import { expect, test, type Page } from '@playwright/test';
import { closeClasses, skipTutorials, waitForMaze, type ClassFlag } from './helpers';

test.setTimeout(600_000);
test.use({ viewport: { width: 667, height: 375 } });
const ALL = ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'];
const SHOTS = process.env['SHOT_DIR'];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const village = (page: Page) => page.waitForFunction('window.__mca.maze()?.isVillage && window.__mca.maze()?.world?.tick > 5', undefined, { timeout: 180_000 });
const offered = (page: Page, prefix: string) => page.locator(`[data-testid^="${prefix}"]`).evaluateAll((es, p) => es.map((e) => (e as HTMLElement).dataset['testid']!.slice((p as string).length)), prefix);
const toPad = async (page: Page) => {
  await app(page, 'await app.endMaze(); app.standAtPad = true; await app.enterVillage(app.store.get().charId)');
  await village(page);
  await app(page, 'await app.endMaze()');
  await page.keyboard.press('e');
  await expect(page.getByTestId('classpad')).toBeVisible({ timeout: 60_000 });
};
/** Nghề được chào ở 3 chỗ: màn tạo, Bệ, màn «Chọn chiêu» của Phòng Thử. */
async function create(page: Page, classId: string) {
  await skipTutorials(page);
  await page.goto('/?res=1');
  await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('register-name').fill('Bi');
  await page.getByTestId('next-step').click();
  const atCreate = await offered(page, 'class-');
  await page.getByTestId(`class-${classId}`).click();
  await page.getByTestId('start').click();
  await waitForMaze(page);
  return atCreate;
}
async function padAndPractice(page: Page) {
  await toPad(page);
  const atPad = await offered(page, 'dnp-class-');
  await page.getByTestId('dnp-try').click();
  await page.waitForFunction("window.__mca.maze()?.world?.level.id === 'practice' && window.__mca.maze().world.tick > 5", undefined, { timeout: 180_000 });
  await page.getByTestId('practice-pick').click();
  await expect(page.getByTestId('practicepick')).toBeVisible();
  return { atPad, atPractice: await offered(page, 'prp-class-') };
}

test('mặc định: đủ 6 nghề ở màn tạo, Bệ, Phòng Thử', async ({ page }) => {
  const atCreate = await create(page, 'guardian');
  const { atPad, atPractice } = await padAndPractice(page);
  expect([atCreate, atPad, atPractice]).toEqual([ALL, ALL, ALL]);
});

for (const [flag, id] of [['cls2', 'assassin'], ['cls3', 'alchemist'], ['cls4', 'beastmaster']] as [ClassFlag, string][]) {
  test(`tắt riêng ${flag}: ${id} mất ở 3 chỗ, hai nghề kia còn`, async ({ page }) => {
    await closeClasses(page, flag);
    const atCreate = await create(page, 'guardian');
    const { atPad, atPractice } = await padAndPractice(page);
    const rest = ALL.filter((c) => c !== id);
    expect([atCreate, atPad, atPractice]).toEqual([rest, rest, rest]);
    await expect(page.locator('body')).not.toContainText('Sắp có');
  });

  test(`tắt riêng ${flag}: bé đang là ${id} vẫn mở được bản lưu, không hỏng`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await create(page, id);
    await app(page, 'await app.endMaze()');
    const save = () => app<unknown[]>(page, 'const c = app.service.view(app.store.get().charId).character; return [c.classId, c.name, c.gold, c.level, c.equipment]');
    const before = await save();
    await closeClasses(page, flag);
    await page.reload();
    await page.waitForFunction('window.__mca?.app.store.get().screen === "title"', undefined, { timeout: 120_000 });
    await app(page, 'await app.refreshCharacters(); await app.enterVillage(app.store.get().characters[0].id)');
    await village(page);
    expect(await app<boolean>(page, `return app.${flag}`)).toBe(false);
    expect(await save()).toEqual(before);
    await toPad(page);
    expect(await offered(page, 'dnp-class-')).toEqual(ALL); // nghề của chính bé vẫn hiện (đang chơi)
    await page.getByTestId('dnp-close').click();
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/off-${flag}-lang.png` });
    await app(page, 'await app.play(app.store.get().charId, "forest_01")');
    await page.waitForFunction('window.__mca.maze()?.world?.level.id === "forest_01" && window.__mca.maze().world.tick > 30', undefined, { timeout: 180_000 });
    expect(errs).toEqual([]);
  });
}
