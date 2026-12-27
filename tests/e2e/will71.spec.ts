import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// 0.7.1 · IN-29 icon NPC minimap làng, IN-31 ⚡ ở khung nhân vật, IN-32 bảng nhân vật (3 ô chiêu + chỉ số, đổi chiêu). Ảnh: test-results-will71/.
const OUT = 'test-results-will71';
mkdirSync(OUT, { recursive: true });
test.use({ actionTimeout: 20_000, hasTouch: true, isMobile: true });
test.setTimeout(120_000);
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const hud = `window.__mca.maze().scene.get('Hud')`;

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('IN-29 minimap làng: icon NPC đúng vị trí, trong khung bản đồ nhỏ', async ({ page }) => {
      await newGameByKeyboard(page, 'Lang');
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 3000, flags: ['boss:moss_bear'] }); await app.enterVillage(id);`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
      await page.waitForTimeout(800);
      const r = await page.evaluate(`(() => { const m = ${hud}.mini; const w = window.__mca.maze().world;
        const icons = m.marks.filter((k) => k.o.type === 'Image' && String(k.o.frame.name).startsWith('npc_')).map((k) => ({ t: k.o.frame.name, x: k.o.x - m.img.x, y: k.o.y - m.img.y, dx: k.dx, dy: k.dy }));
        return { icons, W: m.img.displayWidth, H: m.img.displayHeight, scale: m.scale }; })()`) as { icons: { t: string; x: number; y: number; dx: number; dy: number }[]; W: number; H: number };
      expect(r.icons.length).toBeGreaterThanOrEqual(5);
      const glyphs = r.icons.map((i) => i.t);
      for (const g of ['npc_shop', 'npc_smith']) expect(glyphs).toContain(g);
      for (const i of r.icons) {
        expect(Math.abs(i.x - i.dx)).toBeLessThan(1);
        expect(Math.abs(i.y - i.dy)).toBeLessThan(1); // đúng ô NPC, không lệch khi HUD dời bản đồ
        expect(i.y).toBeGreaterThan(0);
        expect(i.y).toBeLessThan(r.H);
        expect(i.x).toBeLessThan(r.W);
      }
      await page.screenshot({ path: `${OUT}/minimap-lang-${w}x${h}.png`, clip: { x: 0, y: 0, width: Math.min(w, 330), height: Math.min(h, 260) } });
    });

    test('IN-31/32 khung nhân vật: ⚡ số, bấm mở bảng (3 ô chiêu + chỉ số), đổi chiêu, tạm dừng', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...a: number[]) => void }).__mcaSafeArea(24, 44, 20, 44));
      const id = await app<string>(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 30'); return app.store.get().charId;");
      await page.waitForTimeout(6000); // chờ toast lên cấp tan
      await page.waitForTimeout(700); // power cập nhật mỗi 0,5 s
      const hudPower = await page.evaluate(`${hud}.powerText.text`) as string;
      expect(hudPower).toMatch(/^⚡ [\d.,]+$/);
      const expected = await app<number>(page, `return window.__mca.maze().world.hero.atk;`); // chỉ để chắc ván đang chạy
      expect(expected).toBeGreaterThan(0);
      await page.screenshot({ path: `${OUT}/hud-power-${w}x${h}.png`, clip: { x: 0, y: 0, width: Math.min(w, 340), height: 170 } });

      // Bấm khung nhân vật (vùng chạm cảm ứng) → bảng mở, ván tạm dừng.
      await page.getByTestId('touch-status').click();
      await expect(page.getByTestId('char-panel')).toBeVisible();
      await expect(page.getByTestId('kit-vault')).toBeVisible();
      for (const n of [1, 2, 3]) await expect(page.getByTestId(`kit-slot-${n}`)).toBeVisible();
      const panelPower = (await page.getByTestId('char-panel-power').innerText()).replace(/\D/g, '');
      expect(panelPower).toBe(hudPower.replace(/\D/g, '')); // cùng một hàm Chiến lực
      await expect(page.getByTestId('char-panel-stats')).toContainText('ATK');
      const t0 = await page.evaluate(() => window.__mca!.maze()!.world.time);
      await page.waitForTimeout(800);
      expect(await page.evaluate(() => window.__mca!.maze()!.world.time)).toBe(t0);

      // Không cuộn dọc, nút ≥ 44 px, nằm trong vùng an toàn.
      const m = await page.evaluate(() => {
        const p = document.querySelector('.cp-panel') as HTMLElement;
        const r = p.getBoundingClientRect();
        const small = [...p.querySelectorAll<HTMLElement>('button')].map((b) => b.getBoundingClientRect()).filter((b) => b.width < 43.5 || b.height < 43.5).length;
        return { scroll: p.scrollHeight - p.clientHeight, se: document.scrollingElement!.scrollHeight - innerHeight, l: r.left, r: innerWidth - r.right, t: r.top, b: innerHeight - r.bottom, small };
      });
      expect(m.scroll).toBeLessThanOrEqual(1);
      expect(m.se).toBeLessThanOrEqual(1);
      expect(m.small).toBe(0);
      expect(m.l).toBeGreaterThanOrEqual(43);
      expect(m.r).toBeGreaterThanOrEqual(43);
      expect(m.t).toBeGreaterThanOrEqual(23);
      expect(m.b).toBeGreaterThanOrEqual(19);
      await page.screenshot({ path: `${OUT}/bang-nhan-vat-${w}x${h}.png` });

      // IN-41b: hướng dẫn chiêu hiện đủ + vừa khung.
      await page.getByTestId('char-panel-guide-toggle').click();
      await expect(page.getByTestId('guide-next')).toContainText('Cấp 40');
      await expect(page.getByTestId('guide-lines')).toContainText('Kim');
      await expect(page.getByTestId('guide-swap')).toBeVisible();
      for (const n of [1, 2, 3]) await expect(page.getByTestId(`guide-skill-${n}`)).toContainText('⏱');
      await expect(page.getByTestId('guide-skill-1')).toContainText('💧');
      const g = await page.evaluate(() => { const p = document.querySelector('.cp-panel') as HTMLElement; const gd = document.querySelector('[data-testid=char-panel-guide]') as HTMLElement; const r = gd.getBoundingClientRect(); const pr = p.getBoundingClientRect(); const bad = [...gd.querySelectorAll<HTMLElement>('li')].filter((l) => l.scrollWidth > l.clientWidth + 1).length; return { scroll: p.scrollHeight - p.clientHeight, inside: r.bottom <= pr.bottom && r.right <= pr.right, bad }; });
      expect(g.scroll).toBeLessThanOrEqual(1);
      expect(g.inside).toBe(true);
      expect(g.bad).toBe(0);
      await page.screenshot({ path: `${OUT}/huong-dan-${w}x${h}.png` });
      await page.getByTestId('char-panel-guide-toggle').click();
      await expect(page.getByTestId('kit-vault')).toBeVisible();

      // Đổi chiêu tại chỗ: chiêu cấp 10 vào ô 2.
      const slot = (n: number) => page.getByTestId(`kit-slot-${n}`).getAttribute('data-skill');
      const before = [await slot(1), await slot(2), await slot(3)];
      expect(before).not.toContain('kit_guardian_tho_10');
      await page.getByTestId('kit-skill-kit_guardian_tho_10').click();
      await page.screenshot({ path: `${OUT}/bang-chon-chieu-${w}x${h}.png` });
      const m2 = await page.evaluate(() => { const p = document.querySelector('.cp-panel') as HTMLElement; return p.scrollHeight - p.clientHeight; });
      expect(m2).toBeLessThanOrEqual(1);
      await page.getByTestId('kit-slot-2').click();
      await expect(page.getByTestId('kit-slot-2')).toHaveAttribute('data-skill', 'kit_guardian_tho_10');
      expect(await app<boolean>(page, `return !!app.service.view('${id}').character.flags['kitslot:2:kit_guardian_tho_10'];`)).toBe(true);

      // Đóng → ván chạy lại, chiêu mới áp vào ô L.
      await page.getByTestId('char-panel-close').click();
      await expect(page.getByTestId('char-panel')).toHaveCount(0);
      await page.waitForTimeout(500);
      expect(await page.evaluate(() => window.__mca!.maze()!.world.time)).toBeGreaterThan(t0);
      expect(await page.evaluate(`${hud}.maze.world.hero.skills.L?.id ?? null`)).toBe('kit_guardian_tho_10');
    });
  });
}
