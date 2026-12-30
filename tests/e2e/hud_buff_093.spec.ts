import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-456 · 0.9.3 đợt 2 · E2-7 (US-093-7): HUD buff. AC-E2-7-1 / -2 / -3 / -4 / -8 (phần HUD) + aria "còn N giây" + neo dưới cột phải (SPEC-093-D2 §9b).
// Nguồn: Docs/product/DEVREADY-093-D2.md v1.00, Docs/design/SPEC-093-D2.md v1.00. Ảnh: SHOTS. Luật rơi / số giây (PD-580, PD-581) ngoài phạm vi.
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/s456shots';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(120_000);

const BUFF_IDS = ['invincible', 'atkSpeed', 'speed', 'regen', 'damage', 'cdReset', 'shield', 'lantern'] as const;
const LABEL: Record<string, string> = { invincible: 'Vô địch', atkSpeed: 'Tốc đánh', speed: 'Tốc chạy', regen: 'Hồi máu', damage: 'Sát thương', cdReset: 'Hồi chiêu ngay', shield: 'Khiên', lantern: 'Đèn lồng' };
type R = { x: number; y: number; w: number; h: number };
const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; const m = window.__mca.maze(); ${body} })()`) as Promise<T>;
const hudRects = (page: Page) => page.evaluate(`window.__mca.hud().panelRects()`) as Promise<{ id: string; r: R }[]>;
const setBuffs = (page: Page, ms: Record<string, number>) => run(page, `const t = m.world.time; const b = m.world.hero.buffUntil; for (const k of ${JSON.stringify(BUFF_IDS)}) b[k] = 0; const ms = ${JSON.stringify(ms)}; for (const k in ms) b[k] = t + ms[k];`);

const VPS = [
  { name: '667x375', width: 667, height: 375, sa: [0, 0, 0, 0], touch: true },
  { name: '932x430', width: 932, height: 430, sa: [0, 0, 0, 0], touch: true },
  { name: '812x375-sa21', width: 812, height: 375, sa: [0, 47, 21, 47], touch: true },
  { name: '1920x1080', width: 1920, height: 1080, sa: [0, 0, 0, 0], touch: false },
];

for (const vp of VPS) {
  test.describe(`E2-7 HUD buff · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: vp.touch, isMobile: vp.touch });

    test.beforeEach(async ({ page }) => {
      const q = vp.sa.some((v) => v) ? `&sa=${vp.sa.join(',')}` : '';
      await newGameByKeyboard(page, 'Bo', { query: q });
      await run(page, "await app.play(app.store.get().charId, 'gen:forest:b456-1');");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:b456-1' && !!window.__mca?.hud());
      await run(page, 'm.god = true;');
      await page.waitForFunction(() => (window.__mca?.hud()?.panelRects().length ?? 0) > 0); // HUD đã dựng xong khung
    });

    test('AC-E2-7-1/-3/-4 · 4 buff → 3 đĩa lâu nhất ≥ 44 px, trong vùng an toàn, không giao khung khác, dưới cột phải, không chữ, không cuộn', async ({ page }) => {
      await setBuffs(page, { speed: 5000, damage: 9000, regen: 14000, lantern: 50000 });
      const icons = page.getByTestId('buff-icon');
      await expect(icons).toHaveCount(3);
      expect(await icons.evaluateAll((els) => els.map((e) => e.getAttribute('data-kind'))), 'lâu nhất, thứ tự BUFF_IDS').toEqual(['regen', 'damage', 'lantern']);
      const boxes = await icons.evaluateAll((els) => els.map((e) => ({ r: e.getBoundingClientRect().toJSON(), text: e.childNodes.length, txt: e.textContent })));
      for (const b of boxes) {
        expect(b.r.width).toBeGreaterThanOrEqual(44);
        expect(b.r.height).toBeGreaterThanOrEqual(44);
        expect(b.r.right).toBeLessThanOrEqual(vp.width - vp.sa[1]! + 1);
        expect(b.r.bottom).toBeLessThanOrEqual(vp.height - vp.sa[2]! + 1);
        expect(b.r.left).toBeGreaterThanOrEqual(vp.sa[3]! - 1);
        expect(b.txt, 'đĩa không chữ').toBe('');
        expect(b.text, 'đĩa không nút con / text node').toBe(0);
      }
      const hull = { l: Math.min(...boxes.map((b) => b.r.left)), t: Math.min(...boxes.map((b) => b.r.top)), r: Math.max(...boxes.map((b) => b.r.right)), b: Math.max(...boxes.map((b) => b.r.bottom)) };
      const rs = await hudRects(page);
      const others: { id: string; l: number; t: number; r: number; b: number }[] = rs.filter((x) => ['status', 'objective', 'minimap', 'engine-gauge', 'lantern', 'bossbar'].includes(x.id)).map((x) => ({ id: x.id, l: x.r.x, t: x.r.y, r: x.r.x + x.r.w, b: x.r.y + x.r.h }));
      const dom = await page.evaluate(() => [...document.querySelectorAll('.tb, .th-hot, .tj-hint')].filter((e) => !(e as HTMLElement).hidden && (e as HTMLElement).offsetWidth > 0).map((e) => ({ id: e.className, ...(({ left: l, top: t, right: r, bottom: b }) => ({ l, t, r, b }))(e.getBoundingClientRect()) })));
      for (const o of [...others, ...dom]) {
        const hit = !(hull.l >= o.r - 0.5 || hull.r <= o.l + 0.5 || hull.t >= o.b - 0.5 || hull.b <= o.t + 0.5);
        expect(hit, `hàng buff ${JSON.stringify(hull)} giao ${o.id} ${JSON.stringify(o)}`).toBe(false);
      }
      // SPEC §9b: neo ngay dưới khối thấp nhất của cột phải (khung mục tiêu, hoặc bản đồ nhỏ nếu bên phải) + 6 px.
      const obj = others.find((o) => o.id === 'objective')!;
      const mini = others.find((o) => o.id === 'minimap');
      const bottom = mini && mini.l >= vp.width / 2 ? Math.max(obj.b, mini.b) : obj.b;
      expect(hull.t, 'không đè khối trên').toBeGreaterThanOrEqual(bottom - 0.5);
      expect(hull.t - bottom, 'cách khối trên ≤ 6 px + 1 làm tròn').toBeLessThanOrEqual(6 * (vp.width < 900 ? 1 : 3) + 8);
      const sc = await page.evaluate(() => [document.documentElement.scrollHeight - document.documentElement.clientHeight, document.documentElement.scrollWidth - document.documentElement.clientWidth]);
      expect(sc[0]).toBeLessThanOrEqual(1);
      expect(sc[1]).toBeLessThanOrEqual(1);
      await page.screenshot({ path: `${SHOTS}/hud-buff-${vp.name}.png` });
      // Hết giờ 1 đĩa → biến mất ở khung kế, 2 đĩa còn lại.
      await setBuffs(page, { damage: 9000, regen: 14000 });
      await expect(icons).toHaveCount(2);
      await setBuffs(page, {});
      await expect(icons).toHaveCount(0);
    });

    test('AC-E2-7-2 · 8 loại buff: role=img, nhãn tiếng Việt + "còn N giây"', async ({ page }) => {
      // Hồi chiêu ngay (cdReset) tức thì, durationMs 0 → không có đĩa; nhãn vẫn có trong BUFF_LABEL.
      const labels = await run<Record<string, string>>(page, 'return (await import("/src/game/view/buffIcons.ts")).BUFF_LABEL;');
      expect(labels).toEqual(LABEL);
      for (const id of BUFF_IDS.filter((x) => x !== 'cdReset')) {
        await setBuffs(page, { [id]: 20000 });
        const icon = page.getByTestId('buff-icon');
        await expect(icon).toHaveCount(1);
        await expect(icon).toHaveAttribute('role', 'img');
        await expect(icon, 'đĩa đã đổi sang buff này (đếm 1 có thể là đĩa buff trước)').toHaveAttribute('data-kind', id);
        await expect(icon).toHaveAttribute('aria-label', new RegExp(`^${LABEL[id]}, còn \\d+ giây$`));
        const label = (await icon.getAttribute('aria-label'))!;
        const sec = Number(/còn (\d+) giây/.exec(label)![1]);
        expect(sec, 'giây còn ≈ 20 (có thể lệch 1 khung)').toBeGreaterThanOrEqual(18);
        expect(sec).toBeLessThanOrEqual(20);
      }
      await setBuffs(page, { speed: 2400 });
      await expect.poll(async () => page.getByTestId('buff-icon').getAttribute('aria-label')).toMatch(/Tốc chạy, còn [123] giây/);
    });

    test('AC-E2-7-4 · vòng xanh lá → cam khi còn < 25 %', async ({ page }) => {
      const ring = () =>
        page.evaluate(() => {
          const g = (window.__mca!.hud() as unknown as { buffGfx: { commandBuffer: number[] } }).buffGfx;
          const b = g.commandBuffer;
          const cols: number[] = [];
          // Phaser Commands: LINE_STYLE = 6 (lineWidth, color, alpha).
          for (let i = 0; i < b.length; i++) if (b[i] === 6) cols.push(b[i + 2]!);
          return cols;
        });
      const dur = await run<number>(page, 'return (await import("/src/sim/buffs.ts")).BUFFS.speed.durationMs;');
      await setBuffs(page, { speed: dur * 0.8 });
      await expect.poll(ring, { message: 'còn 80 %' }).toContain(0x9bff3c);
      await setBuffs(page, { speed: dur * 0.18 });
      await expect.poll(ring, { message: 'còn 18 %' }).toContain(0xff7a1a);
      expect(await ring()).not.toContain(0x9bff3c);
    });

    test('AC-E2-7-8 · giảm chuyển động: đĩa không nhấp nháy (0 animation CSS, alpha cố định)', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
      await setBuffs(page, { speed: 30000, damage: 30000, regen: 30000 });
      await expect(page.getByTestId('buff-icon')).toHaveCount(3);
      const samples: { anim: number; alphas: number[]; vis: boolean[] }[] = [];
      for (let i = 0; i < 6; i++) {
        samples.push(
          await page.evaluate(() => {
            const h = window.__mca!.hud() as unknown as { buffImgs: Map<string, { alpha: number; visible: boolean }> };
            const imgs = [...h.buffImgs.values()].filter((x) => x.visible);
            return { anim: document.querySelector('[data-testid="buff-hud"]')!.getAnimations({ subtree: true }).length, alphas: imgs.map((x) => x.alpha), vis: imgs.map((x) => x.visible) };
          }),
        );
        await page.waitForTimeout(120);
      }
      for (const s of samples) {
        expect(s.anim).toBe(0);
        expect(s.alphas.length).toBe(3);
        for (const a of s.alphas) expect(a).toBe(1);
      }
    });
  });
}
