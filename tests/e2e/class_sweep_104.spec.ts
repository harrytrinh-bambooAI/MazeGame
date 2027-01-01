// K-260101-104 DN-13: quét 36 cặp (6 nghề × Bơ / Sữa / Kem × nam / nữ), cờ mặc định: tạo bé → ván ngắn (bot đánh vài giây, bất tử, rồi kết thúc thắng) → kết quả → Làng.
// Chỉ chạy khi có SHOT_DIR (36 ván, lâu): SHOT_DIR=… npx playwright test tests/e2e/class_sweep_104 --workers=1
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

const SHOTS = process.env['SHOT_DIR'];
test.skip(!SHOTS, 'đặt SHOT_DIR để quét');
test.setTimeout(400_000);
test.use({ viewport: { width: 667, height: 375 } });

const CLASSES = ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'];
const NATIVE: Record<string, string> = { guardian: 'sua', ranger: 'bo', mage: 'kem' };
const shot = async (page: Page, name: string) => {
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${SHOTS}/${name}.png`, caret: 'hide' });
};
/** Khối thay thế (`__MISSING` trong cảnh, `.ph` trên DOM) và chữ tên tạm / lỗi trên màn. */
const defects = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const m = window.__mca?.maze() as unknown as { scene: { isActive(): boolean }; children: { list: { active: boolean; visible: boolean; texture?: { key: string }; list?: unknown[] }[] } } | null;
    const walk = (list: { visible?: boolean; texture?: { key: string }; list?: unknown[] }[]) => {
      for (const o of list) {
        if (o.visible === false) continue;
        if (o.texture?.key === '__MISSING') out.push('cảnh có khối __MISSING');
        if (o.list) walk(o.list as never);
      }
    };
    if (m?.scene.isActive()) walk(m.children.list);
    const ph = [...document.querySelectorAll('.asprite.ph, .icon.ph')].filter((e) => e.getClientRects().length);
    if (ph.length) out.push(`${ph.length} ô hình trống: ${ph[0]!.parentElement?.className}`);
    const bad = (document.body.innerText || '').match(/\b(temp\d+|undefined|NaN|\[object|(guardian|ranger|mage|assassin|alchemist|beastmaster)_[a-z_]+)\b/);
    if (bad) out.push(`chữ lạ «${bad[0]}»`);
    return out;
  });

for (const cls of CLASSES)
  for (const kid of ['bo', 'sua', 'kem'])
    for (const g of ['male', 'female']) {
      const sx = g[0]!;
      const id = `${cls}-${kid}-${sx}`;
      const atlas = NATIVE[cls] === kid ? `${cls}_${sx}` : `${cls}_${sx}_${kid}`;
      test(id, async ({ page }) => {
        const errs: string[] = [];
        page.on('pageerror', (e) => errs.push(e.message));
        page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
        await skipTutorials(page);
        await page.goto('/?res=1');
        await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 120_000 });
        await page.getByTestId(`kid-${kid}`).click();
        await page.getByTestId(`gender-${g}`).click();
        await page.getByTestId('register-name').fill('Bi');
        await page.getByTestId('next-step').click();
        await page.getByTestId(`class-${cls}`).click();
        await shot(page, `${id}-1-tao`);
        const found = await defects(page);
        await page.getByTestId('start').click();
        await waitForMaze(page);
        await page.waitForFunction('window.__mca.maze().world.tick > 30', undefined, { timeout: 120_000 });
        await page.evaluate(() => (window.__mca!.god(true), window.__mca!.autoplay(true)));
        await shot(page, `${id}-2-van`);
        found.push(...(await defects(page)));
        const key = () => page.evaluate(() => (window.__mca!.maze() as unknown as { heroView?: { sprite?: { texture: { key: string } } } }).heroView?.sprite?.texture.key.replace(/-\d+$/, '') ?? '');
        await expect.poll(key, { timeout: 60_000 }).toBe(atlas);
        // Ván ngắn: bot đánh thêm vài giây rồi kết thúc thắng bằng đúng lệnh của ván (bot tự đi hết màn mất vài phút mỗi cặp).
        await page.evaluate(() => window.__mca!.speed(3));
        await page.waitForTimeout(5000);
        await page.evaluate(() => window.__mca!.autoplay(false)); // bot còn chạy ở Làng sẽ tự đi vào cổng
        await page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; return window.__mca.app.completeLevel(); })()`);
        await expect(page.getByTestId('victory')).toBeVisible({ timeout: 120_000 });
        await shot(page, `${id}-3-ketqua`);
        found.push(...(await defects(page)));
        await page.evaluate(async () => {
          const app = window.__mca!.app;
          await app.enterVillage(app.store.get().charId!);
        });
        await page.waitForFunction('window.__mca.maze()?.isVillage && window.__mca.maze()?.world?.tick > 30', undefined, { timeout: 120_000 });
        await expect.poll(key, { timeout: 60_000 }).toBe(atlas);
        await shot(page, `${id}-4-lang`);
        found.push(...(await defects(page)));
        const c = await page.evaluate(() => {
          const app = window.__mca!.app;
          const v = app.service.view(app.store.get().charId!)!.character;
          return [v.classId, v.gender];
        });
        expect(c).toEqual([cls, g]);
        expect([...new Set(found)], 'hình / chữ').toEqual([]);
        expect(errs, 'lỗi console').toEqual([]);
      });
    }
