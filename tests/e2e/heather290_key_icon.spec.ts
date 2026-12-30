import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// Heather B-K-251228-290 · chìa khóa vẽ lại (thân + răng rõ, đầu lá ở Rừng, đầu pha lê ở vùng khác — cùng một kiểu chìa).
// Chụp HUD ô "chìa × N" + chìa trên sàn ở 667×375, 932×430, 1440×900. Ảnh: Docs/qa/b290/<HK290_TAG|after>.
const OUT = `Docs/qa/b290/${process.env['HK290_TAG'] ?? 'after'}`;
test.setTimeout(120_000);

const CASES = [
  { tag: 'rung', level: 'gen:forest:hk290', sizes: [[667, 375], [932, 430], [1440, 900]] },
  { tag: 'dam', level: 'gen:mist_swamp:hk290', sizes: [[932, 430]] },
] as const;

async function enter(page: Page, level: string) {
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title'); // chờ boot xong: boot đặt screen='title' sau cùng, play sớm bị đè mất 'playing'
  const charId = await page.evaluate(async () => (await window.__mca!.app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' })).id);
  // Lần vào đầu có lúc bị trả về màn chọn (Vite nạp lại khi tối ưu thư viện) → thử lại tối đa 3 lần.
  for (let i = 0; i < 3; i++) {
    await page.evaluate(async ([id, lv]) => { if (window.__mca?.maze()?.world.level.id !== lv) await window.__mca!.app.play(id!, lv!); }, [charId, level]);
    const ok = await page.waitForFunction((lv) => window.__mca?.maze()?.world.level.id === lv, level, { timeout: 15_000 }).then(() => true, () => false);
    if (ok) break;
  }
  await page.waitForFunction((lv) => window.__mca?.maze()?.world.level.id === lv, level, { timeout: 5_000 });
  await waitForMaze(page);
  await page.evaluate(() => window.__mca!.god(true)); // chỉ chụp hình: không để quái làm hết màn
}

for (const c of CASES) {
  for (const [vw, vh] of c.sizes) {
    test(`${vw}×${vh} · ${c.tag} · chìa HUD + chìa trên sàn`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('console', (m) => m.type() === 'error' && /Unhandled error/i.test(m.text()) && errors.push(m.text()));
      await page.setViewportSize({ width: vw, height: vh });
      await enter(page, c.level);
      const info = await page.evaluate(() => {
        const sc = window.__mca!.maze()! as unknown as {
          world: { keysOnGround: { id: string; tx: number; ty: number }[]; hero: { pos: { x: number; y: number } } };
          levelView: { keys: Map<string, { frame: { name: string } }> };
        };
        const k = sc.world.keysOnGround[0];
        if (k) sc.world.hero.pos = { x: k.tx * 64 + 32 - 70, y: k.ty * 64 + 32 + 10 };
        return { n: sc.world.keysOnGround.length, frames: [...sc.levelView.keys.values()].map((i) => i.frame.name) };
      });
      console.log('HK290', c.tag, vw, JSON.stringify(info));
      expect(info.n).toBeGreaterThan(0);
      for (const f of info.frames) expect(f).toBe('key');
      await page.waitForTimeout(900);
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'không cuộn dọc').toBe(true);
      await page.screenshot({ path: `${OUT}/${c.tag}-${vw}.png` });
      expect(errors, 'không có lỗi trang').toEqual([]);
    });
  }
}
