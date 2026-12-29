import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from '../../../../tests/e2e/helpers';

// TC-091 R3 · O-7: vòng khiên của chiêu lớn Khiên Bùng (đường T4 mở, t4Live=true như 0.9.7) có màu hệ (cyan) trong ván thật, 667x375 + 932x430. Ảnh: h336shots.
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/h336shots';
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const sim = <T = unknown>(page: Page, code: string) => page.evaluate(`(() => { const w = window.__mca.maze().world; ${code} })()`) as Promise<T>;
const LANE: Record<string, string> = { guardian: 'khien_day_len' };
const QLV = [0, 10, 20, 30, 40];
async function make(page: Page, cls: string, level: number, o: { bought?: number[]; quests?: number[]; stars?: number; live?: boolean; t4?: boolean } = {}) {
  await newGameByKeyboard(page, 'Bo');
  const lane = LANE[cls]!;
  const flags = [...(o.quests ?? []).map((i) => `story:TL-${cls}-${QLV[i]}`), ...(o.bought ?? []).map((i) => `tal:${cls}:${lane}.t${i}`), ...(o.stars ? [`mastery:${cls}:${lane}:${o.stars}`] : [])];
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = ${o.live ?? true}; app.content.talents.t4Live = ${o.t4 ?? true}; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  return id;
}

async function inMaze(page: Page, id: string, level = 'gen:forest:tiara-11') {
  await app(page, `await app.play('${id}', '${level}');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
  await sim(page, `window.__mca.god(true);`);
}

const VPS = [{ width: 667, height: 375 }, { width: 932, height: 430 }];
for (const vp of VPS) {
  test(`O-7 vòng khiên Khiên Bùng ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    const id = await make(page, 'guardian', 40, { bought: [1, 2, 3, 4], quests: [1, 2, 3, 4], stars: 2 });
    await app(page, `await app.cmd('kit.setSlot', { slot: 1, skillId: 'tal_khien_day_len_t4' });`);
    await inMaze(page, id, 'gen:forest:h336-o7');
    await sim(page, `window.__mca.stress?.(5); w.hero.mana = w.hero.maxMana;`);
    await page.waitForTimeout(300);
    await page.keyboard.press('k');
    const info = async () => page.evaluate(`(() => { const m = window.__mca.maze(); const hv = m.heroView; const s = hv.shieldFx; const h = m.world.hero; const cam = m.cameras.main; const cv = document.querySelector('canvas').getBoundingClientRect();
      if (!s) return { fx: h.starShieldFx, on: false };
      const mt = s.getWorldTransformMatrix(); const wv = cam.worldView;
      return { fx: h.starShieldFx, key: hv.shieldKey, on: s.visible, tintFill: s.isTinted ? s.tintTopLeft.toString(16) : null, fillMode: s.tintFill, scale: s.scaleX, x: cv.left + (mt.tx - wv.x) / wv.width * cv.width, y: cv.top + (mt.ty - wv.y) / wv.height * cv.height, w: s.displayWidth / wv.width * cv.width, h: s.displayHeight / wv.height * cv.height }; })()`) as Promise<any>;
    for (const [i, t] of [[1, 120], [2, 250], [3, 400]] as const) {
      await page.waitForTimeout(t === 120 ? 120 : 130);
      const d = await info();
      console.log(`O7 ${vp.width}x${vp.height} #${i} @~${t}ms`, JSON.stringify(d));
      await page.screenshot({ path: `${OUT}/o7-khien-bung-${vp.width}x${vp.height}-${i}-goc.png` });
      if (d.on) {
        await page.evaluate(([x, y, w, h]) => {
          const b = document.createElement('div');
          b.style.cssText = `position:fixed;left:${x - w / 2 - 4}px;top:${y - h / 2 - 4}px;width:${w + 8}px;height:${h + 8}px;border:3px solid #f00;z-index:99999;pointer-events:none;box-sizing:border-box`;
          const a = document.createElement('div'); a.textContent = '➜ vòng khiên Khiên Bùng (kỳ vọng cyan)';
          a.style.cssText = `position:fixed;left:${Math.max(0, x - w / 2 - 4)}px;top:${Math.max(0, y - h / 2 - 24)}px;color:#f00;font:bold 12px sans-serif;background:#fff;z-index:99999;pointer-events:none;padding:0 2px`;
          document.body.append(b, a);
        }, [d.x, d.y, d.w, d.h]);
        await page.screenshot({ path: `${OUT}/o7-khien-bung-${vp.width}x${vp.height}-${i}-chuthich.png` });
        await page.evaluate(() => document.querySelectorAll('body > div[style*="z-index:99999"]').forEach((e) => e.remove()));
      }
    }
  });
  test(`O-7 đối chứng ẩn shieldFx ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    const id = await make(page, 'guardian', 40, { bought: [1, 2, 3, 4], quests: [1, 2, 3, 4], stars: 2 });
    await app(page, `await app.cmd('kit.setSlot', { slot: 1, skillId: 'tal_khien_day_len_t4' });`);
    await inMaze(page, id, 'gen:forest:h336-o7');
    await sim(page, `window.__mca.stress?.(5); w.hero.mana = w.hero.maxMana;`);
    await page.waitForTimeout(300);
    await page.keyboard.press('k');
    await page.waitForFunction(() => !!(window.__mca!.maze() as never as { heroView: { shieldFx?: { visible: boolean } } }).heroView.shieldFx?.visible, null, { timeout: 5000 });
    await page.evaluate(`(() => { const hv = window.__mca.maze().heroView; hv.updateShield = () => {}; hv.shieldFx.setVisible(false); })()`);
    await page.waitForTimeout(60);
    await page.screenshot({ path: `${OUT}/o7-doi-chung-an-shieldFx-${vp.width}x${vp.height}.png` });
  });
}
