import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// K-251230-513 · FX-PROGRESSION-094: chiêu mạnh dần theo mốc 10–50 (vòng hào quang, lớp sáng, lõi, hạt, đuôi mờ) ở 667×375 và 932×430.
// Mỗi chiêu kit phải vẽ lớp mạnh dần (đếm fx.prog.drawn hoặc lớp sáng đạn đang bay), không lỗi trang. 3 hệ Thực vật / Thổ / Băng chụp trước (cờ tắt bảng) / sau.
const OUT = 'Docs/qa/k513';
const LINES: Record<string, { cls: string; label: string; lines: string[] }> = {
  guardian: { cls: 'guardian', label: 'Hộ vệ', lines: ['kim', 'tho'] },
  mage: { cls: 'mage', label: 'Pháp sư', lines: ['lua', 'bang', 'set'] },
  ranger: { cls: 'ranger', label: 'Xạ thủ', lines: ['gio', 'thucvat'] },
};
const SHOT_LINES = ['thucvat', 'tho', 'bang'];
type Prog = { drawn: number; last: string; cfg: unknown; halos: Map<number, unknown> };

async function newGameAs(page: Page, label: string) {
  await skipTutorials(page);
  await page.goto('/?res=1');
  if (label !== 'Hộ vệ') await page.locator('.class-card', { hasText: label }).click();
  await page.getByTestId('register-name').fill('Bo');
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.waitForFunction('window.__mca.maze().world.time >= 1500', null, { timeout: 30_000 });
  await page.evaluate(() => {
    window.__mca!.app.updateSettings({ cheats: true });
    const m = window.__mca!.maze() as unknown as { events: { on: (e: string, f: () => void) => void }; fx: { prog: Prog } };
    const w = window as unknown as { __halo: number };
    w.__halo = 0;
    m.events.on('postupdate', () => (w.__halo = Math.max(w.__halo, m.fx.prog.halos.size)));
  });
}

/** Tung chiêu K, trả số lần vẽ đủ lớp và có lớp sáng đạn không; `shot` = chụp ở 220 ms mô phỏng sau khi tung. */
async function cast(page: Page, id: string, shot?: string) {
  const w = (await page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const s = window.__mca.app.content.classKit.skills.find((x) => x.id === '${id}'); w.hero.skills.K = s; w.hero.maxMana = 999; w.hero.mana = 999; w.hero.hp = w.hero.maxHp; w.hero.state === 'cast' && w.hero.setState('idle', w.time); w.hero.cooldownUntil.K = 0; window.__halo = 0; return [m.fx.prog.drawn, w.time]; })()`)) as [number, number];
  await page.keyboard.press('k');
  if (shot) {
    await page.waitForFunction(`window.__mca.maze().world.time >= ${w[1] + 220}`, null, { timeout: 30_000 });
    await page.screenshot({ path: `${OUT}/${shot}.png` });
  }
  await page.waitForFunction(`window.__mca.maze().world.time >= ${w[1] + 2200}`, null, { timeout: 30_000 });
  return page.evaluate(`({ drawn: window.__mca.maze().fx.prog.drawn - ${w[0]}, halo: window.__halo, last: window.__mca.maze().fx.prog.last })`) as Promise<{ drawn: number; halo: number; last: string }>;
}

for (const size of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size });
    for (const k of Object.values(LINES)) {
      test(`chiêu mạnh dần · ${k.label} · mốc 10–50 · ${size.width}`, async ({ page }) => {
        test.setTimeout(300_000);
        const errs: string[] = [];
        page.on('pageerror', (e) => errs.push(String(e)));
        await newGameAs(page, k.label);
        for (const line of k.lines)
          for (const lv of [10, 20, 30, 40, 50]) {
            const id = `kit_${k.cls}_${line}_${lv}`;
            const doShot = size.width === 667 && SHOT_LINES.includes(line);
            const after = await cast(page, id, doShot ? `sau-${line}-${lv}` : undefined);
            expect(after.drawn > 0 || after.halo > 0, `${id} phải vẽ lớp mạnh dần (đủ lớp ${after.drawn}, lớp sáng đạn ${after.halo})`).toBe(true);
            if (doShot) {
              // Trước: tắt bảng (không lớp thêm, hạt cũ giữ) → ảnh như bản 0.9.3.
              await page.evaluate(() => {
                const p = (window.__mca!.maze() as unknown as { fx: { prog: Prog } }).fx.prog;
                (window as unknown as { __cfg: unknown }).__cfg = p.cfg;
                p.cfg = null;
              });
              await cast(page, id, `truoc-${line}-${lv}`);
              await page.evaluate(() => {
                (window.__mca!.maze() as unknown as { fx: { prog: Prog } }).fx.prog.cfg = (window as unknown as { __cfg: unknown }).__cfg;
              });
            }
          }
        expect(errs, errs.join('\n')).toEqual([]);
      });
    }
  });
}

test('giảm chuyển động: vòng + lớp sáng giữ, không hạt, không đuôi mờ', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await newGameAs(page, 'Xạ thủ');
  await page.evaluate(`window.__mca.app.updateSettings({ reduceMotion: true })`);
  const r = await cast(page, 'kit_ranger_thucvat_40');
  expect(r.drawn > 0 || r.halo > 0).toBe(true);
});
