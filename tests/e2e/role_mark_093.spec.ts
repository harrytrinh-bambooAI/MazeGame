import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-475 · 0.9.3 đợt 2 · E2-9 phần giao diện (AC-E2-9-11, AC-E2-9-15): dấu vai `role-mark` trong ván nhiệm vụ đội.
// Nguồn: Docs/product/DEVREADY-093-D2.md v1.01 mục 6, Docs/design/SPEC-093-D2.md v1.00 (D7). Dựng tổ bằng hook sim cục bộ (addSeat + coopQuests), KHÔNG gọi relay / server thật.
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/c475shots';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(120_000);

type R = { x: number; y: number; w: number; h: number };
const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; const m = window.__mca.maze(); ${body} })()`) as Promise<T>;
const hudRects = (page: Page) => page.evaluate(`window.__mca.hud().panelRects()`) as Promise<{ id: string; r: R }[]>;
/** Tổ 2 bé (ghế 0 = máy này) + bước `role` vai `role` đặt ngay ô sát xuất phát; `coop` = cờ coopQuests. */
const setupRole = (page: Page, role: string, coop = true, extra?: { role: string; at: 'before' | 'after' }) =>
  run(page, `
    const Q = await import('/src/sim/quests.ts');
    const w = m.world;
    if (w.heroes.length < 2) w.addSeat({ stats: (await import('/src/domain/character/stats.ts')).baseStats(app.content.classes.get('ranger'), app.content.progression, 5) });
    w.coopQuests = ${coop};
    const h = w.hero;
    const tx = Math.floor(h.pos.x / 64), ty = Math.floor(h.pos.y / 64);
    w.level.spawns.push({ id: 'rm-b1', kind: 'beacon', tx, ty, questId: 'rm-q1', data: { label: 'Giữ cửa', mark: 'role', role: '${role}' } });
    const mk = (id, r, extra) => Q.newQuestState({ id, difficulty: 'medium', name: 'Đội', goal: 'Việc của bạn', hint: '', target: 1, templateId: 'st_role', mark: r, ...(${extra ? 'true' : 'false'} ? { storyId: 'rm-s' } : {}), ...(extra ? { progress: 1, step: 'Hoàn thành!' } : {}) });
    const mine = mk('rm-q1', '${role}', false);
    const ex = ${extra ? 'true' : 'false'} ? mk('rm-q2', '${extra?.role ?? ''}', true) : null;
    // Q6: vai giao theo danh sách vai của cả nhiệm vụ (bước đã xong vẫn tính) — k = min(số vai, số bé).
    if (ex && '${extra?.at}' === 'before') w.quests.push(ex);
    w.quests.push(mine);
    if (ex && '${extra?.at}' === 'after') w.quests.push(ex);
  `);
/** Chờ HUD vẽ lại sau khi đổi world (3 khung hình) — dùng trước khẳng định «không có dấu», vì toHaveCount(0) đỗ ngay khi chưa vẽ. */
const hudSettled = (page: Page) => page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r())))));
const clearQuest = (page: Page) => run(page, `m.world.quests = m.world.quests.filter((q) => q.id !== 'rm-q1' && q.id !== 'rm-q2'); m.world.level.spawns.splice(m.world.level.spawns.findIndex((s) => s.id === 'rm-b1'), 1);`);

const VPS = [
  { name: '667x375', width: 667, height: 375, sa: [0, 0, 0, 0] },
  { name: '932x430', width: 932, height: 430, sa: [0, 0, 0, 0] },
  { name: '812x375-sa21', width: 812, height: 375, sa: [0, 47, 21, 47] },
];

for (const vp of VPS) {
  test.describe(`E2-9 role-mark · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });

    test.beforeEach(async ({ page }) => {
      const q = vp.sa.some((v) => v) ? `&sa=${vp.sa.join(',')}` : '';
      await newGameByKeyboard(page, 'Bo', { query: q });
      await run(page, "await app.play(app.store.get().charId, 'gen:forest:b475-1');");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:b475-1' && !!window.__mca?.hud());
      await run(page, 'm.god = true;');
      await expect.poll(() => run<boolean>(page, 'return m.god === true && !!m.world.hero;')).toBe(true);
    });

    test('AC-E2-9-11 · dấu vai của mình: icon (không chữ), ≥ 44 px, trong vùng an toàn, không giao khung / nút khác, không cuộn dọc', async ({ page }) => {
      await setupRole(page, 'hold_door'); // 1 vai (k = 1): mọi bé đều có vai
      const mark = page.getByTestId('role-mark');
      await expect(mark).toHaveCount(1);
      await expect(mark).toHaveAttribute('data-role', 'hold_door');
      await expect(mark).toHaveAttribute('aria-label', 'Việc của bạn: Giữ Cửa');
      expect(await mark.getAttribute('role')).toBe('img');
      expect(await mark.textContent(), 'chỉ một hình, không chữ').toBe('');
      await expect(mark.locator('[data-frame="role_hold_door"]')).toHaveCSS('background-image', /props_quest/);
      expect(await mark.evaluate((e) => getComputedStyle(e).pointerEvents), 'không nhận chạm').toBe('none');
      const r = await mark.evaluate((e) => e.getBoundingClientRect().toJSON());
      expect(r.width).toBeGreaterThanOrEqual(44);
      expect(r.height).toBeGreaterThanOrEqual(44);
      expect(r.left).toBeGreaterThanOrEqual(vp.sa[3]! - 1);
      expect(r.right).toBeLessThanOrEqual(vp.width - vp.sa[1]! + 1);
      expect(r.top).toBeGreaterThanOrEqual(vp.sa[0]! - 1);
      expect(r.bottom).toBeLessThanOrEqual(vp.height - vp.sa[2]! + 1);
      const rs = await hudRects(page);
      const others: { id: string; l: number; t: number; r: number; b: number }[] = rs.filter((x) => ['status', 'objective', 'minimap', 'engine-gauge', 'lantern', 'bossbar', 'clock'].includes(x.id)).map((x) => ({ id: x.id, l: x.r.x, t: x.r.y, r: x.r.x + x.r.w, b: x.r.y + x.r.h }));
      const dom = await page.evaluate(() => [...document.querySelectorAll('.tb, .th-hot, .tj-hint, .tj-base, .tj-thumb, [data-testid="buff-icon"]')].filter((e) => !(e as HTMLElement).hidden && (e as HTMLElement).offsetWidth > 0).map((e) => ({ id: e.className || (e as HTMLElement).dataset['testid'] || '?', ...(({ left: l, top: t, right: rr, bottom: b }) => ({ l, t, r: rr, b }))(e.getBoundingClientRect()) })));
      const hull = { l: r.left, t: r.top, r: r.right, b: r.bottom };
      for (const o of [...others, ...dom]) {
        const hit = !(hull.l >= o.r - 0.5 || hull.r <= o.l + 0.5 || hull.t >= o.b - 0.5 || hull.b <= o.t + 0.5);
        expect(hit, `role-mark ${JSON.stringify(hull)} giao ${o.id} ${JSON.stringify(o)}`).toBe(false);
      }
      const sc = await page.evaluate(() => [document.documentElement.scrollHeight - document.documentElement.clientHeight, document.documentElement.scrollWidth - document.documentElement.clientWidth]);
      expect(sc[0]).toBeLessThanOrEqual(1);
      expect(sc[1]).toBeLessThanOrEqual(1);
      await page.screenshot({ path: `${SHOTS}/role-mark-${vp.name}.png` });
    });

    test('AC-E2-9-11 · icon riêng từng vai; 2 vai / 2 bé (Q6): vai của bé kia thì máy này không có dấu', async ({ page }) => {
      await setupRole(page, 'light', true, { role: 'hold_door', at: 'before' }); // vai [Giữ Cửa, Thắp Đèn] → Thắp Đèn = ghế 1 (bé kia)
      await hudSettled(page);
      await expect(page.getByTestId('role-mark')).toHaveCount(0);
      await clearQuest(page);
      for (const role of ['hold_door', 'guide', 'guard', 'light'] as const) { // vai đứng đầu danh sách → ghế 0
        await setupRole(page, role, true, { role: role === 'light' ? 'guide' : 'light', at: 'after' });
        await expect(page.getByTestId('role-mark').locator(`[data-frame="role_${role}"]`)).toHaveCount(1);
        await clearQuest(page);
        await expect(page.getByTestId('role-mark')).toHaveCount(0);
      }
    });

    test('AC-E2-9-6/-11 · cờ tắt, hạ dạng một người, bước xong → không dấu', async ({ page }) => {
      await setupRole(page, 'hold_door', false);
      await hudSettled(page);
      await expect(page.getByTestId('role-mark'), 'cờ coopQuests tắt').toHaveCount(0);
      await run(page, 'm.world.coopQuests = true;');
      await expect(page.getByTestId('role-mark')).toHaveCount(1);
      await run(page, "m.world.quests.find((q) => q.id === 'rm-q1').vals = { solo: 1 };");
      await expect(page.getByTestId('role-mark'), 'đã hạ dạng một người').toHaveCount(0);
      await run(page, "const q = m.world.quests.find((q) => q.id === 'rm-q1'); q.vals = undefined; q.progress = q.target;");
      await expect(page.getByTestId('role-mark'), 'bước đã xong').toHaveCount(0);
    });

    test('AC-E2-9-12 · giảm chuyển động: dấu vai không hoạt ảnh, không đồng hồ đếm ngược', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await setupRole(page, 'hold_door');
      const mark = page.getByTestId('role-mark');
      await expect(mark).toHaveCount(1);
      expect(await mark.evaluate((e) => e.getAnimations().length)).toBe(0);
      expect(await mark.evaluate((e) => getComputedStyle(e).animationName + getComputedStyle(e).transitionDuration)).toMatch(/^none0s$/);
      expect(await mark.textContent()).not.toMatch(/\d/);
    });
  });
}
