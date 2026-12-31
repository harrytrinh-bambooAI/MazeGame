import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// S96-11 (K-251231-576): Sát Thủ (?cls2) ẩn → bé mờ 50 % + vòng đếm 3 s + 🌙 trên HUD; quái mất dấu hiện "?"; không cuộn dọc.
// Chạy: PW_PORT=5400 npx playwright test --project=chromium --workers=1 tests/e2e/stealth_hud_096.spec.ts
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/c576shots';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(120_000);

const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const m = window.__mca.maze(); ${body} })()`) as Promise<T>;
const VPS = [
  { name: '667x375', width: 667, height: 375, sa: [0, 0, 0, 0] },
  { name: '932x430', width: 932, height: 430, sa: [0, 0, 0, 0] },
  { name: '812x375-sa21', width: 812, height: 375, sa: [0, 47, 21, 47] },
];

const SHOTS612 = '/Users/harry/.claude/jobs/51cfd598/tmp/c612shots'; // K-251231-612
mkdirSync(SHOTS612, { recursive: true });
const SHOTS2 = '/Users/harry/.claude/jobs/51cfd598/tmp/c603shots'; // K-251231-603
mkdirSync(SHOTS2, { recursive: true });
const errs: string[] = []; // tạo bé Sát Thủ + vào ván không lỗi (applyWeapon có fallback assassin)
for (const vp of VPS) {
  test.describe(`S96-11 ẩn · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });

    test.beforeEach(async ({ page }) => {
      page.on('pageerror', (e) => errs.push(e.message));
      await skipTutorials(page);
      await page.goto(`/?res=1&cls2${vp.sa.some((v) => v) ? `&sa=${vp.sa.join(',')}` : ''}`);
      await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 30_000 });
      await page.locator('.class-card').nth(3).click();
      await page.getByTestId('register-name').fill('Bo');
      await page.keyboard.press('Enter');
      await waitForMaze(page);
      await page.evaluate("window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:c576-1')");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:c576-1' && !!window.__mca?.hud());
      await run(page, 'm.god = true;');
    });

    // AC-096-12-7 (K-251231-628): Sát Thủ hạ quái → hạt đom đóm tím (palette Ám #8e8bff), không còn xanh lá chung #9bff3c; ≤ 60 hạt Ám (AC-096-12-6).
    test('hạ quái: hạt Ám tím, không xanh lá', async ({ page }) => {
      const r = await run<{ colors: number[]; counts: number[]; killed: boolean }>(page, `
        const w = m.world; const h = w.hero; const fx = m.fx;
        window.__bursts = []; const ob = fx.burst.bind(fx); fx.burst = (x, y, c, n, t) => { window.__bursts.push([c, n]); return ob(x, y, c, n, t); };
        const e = w.enemies.find((x) => x.alive); h.pos = { x: e.pos.x - 40, y: e.pos.y }; h.prev = { ...h.pos };
        await new Promise((r) => setTimeout(r, 900));
        w.hitEnemy(e, 99999, h.pos, 0, 0, { seat: 0, noCrit: true });
        await new Promise((r) => setTimeout(r, 60));
        fx.sparks.pause(); fx.debrisFx.pause(); m.tweens.pauseAll(); // đóng băng để chụp hạt còn đủ
        return { colors: window.__bursts.map((b) => b[0]), counts: window.__bursts.map((b) => b[1]), killed: !e.alive };`);
      await page.screenshot({ path: `${process.env['SHOTS628'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/c628shots'}/kill-${vp.name}.png` });
      expect(r.killed).toBe(true);
      expect(r.colors).toContain(0x8e8bff);
      expect(r.colors).not.toContain(0x9bff3c);
      expect(r.counts.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(60);
    });

    test('ẩn: mờ 50 %, vòng, 🌙, quái "?" ; hết ẩn tắt hết; không cuộn dọc', async ({ page }) => {
      expect(await run(page, 'return m.world.hero.cls ?? m.app?.character?.classId ?? "?";')).toBeTruthy();
      // Ngoài ẩn: không dấu.
      await expect(page.getByTestId('stealth-mark')).toHaveCount(0);
      // Ẩn: đặt stealthUntil + 1 quái mất dấu (quái gần nhất, kéo sát bé để vào tầm nhìn).
      await run(page, `
        const w = m.world, h = w.hero;
        h.stealthUntil = w.time + 3000;
        const e = w.enemies.find((x) => x.alive); if (e) { e.pos.x = h.pos.x + 90; e.pos.y = h.pos.y; e.prev.x = e.pos.x; e.prev.y = e.pos.y; e.lostSight = true; }
        window.__e = e?.uid;`);
      await expect(page.getByTestId('stealth-mark')).toHaveCount(1);
      const mark = page.getByTestId('stealth-mark');
      const b = (await mark.boundingBox())!;
      expect(b.width).toBeGreaterThanOrEqual(44);
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect((await mark.textContent())!.trim()).toBe(''); // chỉ icon (khung `mark_stealth` của atlas), không emoji, 0 số
      await expect(mark.locator('span.icon:not(.ph)')).toHaveCount(1);
      const st = await run<{ a: number; ring: boolean; lost: boolean; hasEnemy: boolean }>(page, `
        const v = m.heroViews[m.world.mySeat ?? 0] ?? m.heroViews[0];
        const ev = m.enemyViews.get(window.__e);
        return { a: v.sprite.alpha, ring: !!v.stealthRing?.visible, lost: !!ev?.lostMark?.visible, hasEnemy: !!ev };`);
      expect(st.a).toBeCloseTo(0.5, 1);
      expect(st.ring).toBe(true);
      if (st.hasEnemy) expect(st.lost).toBe(true);
      expect(await page.evaluate(() => ({ dy: document.documentElement.scrollHeight - document.documentElement.clientHeight, dx: document.documentElement.scrollWidth - document.documentElement.clientWidth }))).toEqual({ dy: 0, dx: 0 });
      await page.screenshot({ path: `${SHOTS}/${vp.name}-an.png` });
      // Hết ẩn: bỏ cờ → mờ/vòng/🌙 tắt.
      await run(page, 'm.world.hero.stealthUntil = 0; const e = m.world.enemies.find((x) => x.uid === window.__e); if (e) e.lostSight = false;');
      await expect(page.getByTestId('stealth-mark')).toHaveCount(0);
      const off = await run<{ a: number; ring: boolean; lost: boolean }>(page, `
        const v = m.heroViews[m.world.mySeat ?? 0] ?? m.heroViews[0]; const ev = m.enemyViews.get(window.__e);
        return { a: v.sprite.alpha, ring: !!v.stealthRing?.visible, lost: !!ev?.lostMark?.visible };`);
      expect(off.a).toBe(1);
      expect(off.ring).toBe(false);
      expect(off.lost).toBe(false);
      await page.screenshot({ path: `${SHOTS}/${vp.name}-het.png` });
      expect(errs).toEqual([]);
    });

    // K-251231-585: khách co-op nhận `ls` qua ảnh (NetMirror.apply, Hank) → ActorView của khách hiện "?" (khung `mark_lost`).
    test('khách: ls qua snapshot → quái hiện "?"', async ({ page }) => {
      await run(page, `
        const { NetMirror, mergeSnap, emptyFrame } = await import('/src/sim/netSnapshot.ts');
        const w = m.world; w.hero.stealthUntil = w.time + 5000; const e = w.enemies.find((x) => x.alive); window.__g = e.uid; // ẩn: sim không tự xoá lostSight
        e.pos.x = w.hero.pos.x + 90; e.pos.y = w.hero.pos.y; e.prev.x = e.pos.x; e.prev.y = e.pos.y;
        e.lostSight = true;
        const full = JSON.parse(JSON.stringify(w.netFull()));
        e.lostSight = false; // khách chưa biết
        const frame = mergeSnap(emptyFrame(), full);
        new NetMirror(w).apply(frame, null, 0, frame.t);`);
      await page.waitForTimeout(300);
      const r = await run<{ ls: boolean; lost: boolean; hasEnemy: boolean }>(page, `
        const e = m.world.enemies.find((x) => x.uid === window.__g); const ev = m.enemyViews.get(window.__g);
        return { ls: e.lostSight, lost: !!ev?.lostMark?.visible, hasEnemy: !!ev };`);
      expect(r.ls).toBe(true);
      expect(r.hasEnemy).toBe(true);
      expect(r.lost).toBe(true);
    });

    // K-251231-603 · US-096-5 AC-096-5-7: đòn hiểm trúng → sao vàng ★ (không chữ "giết"); đánh thẳng mặt quái → không sao.
    test('đòn hiểm: sao vàng khi đang ẩn, không sao khi không có đòn hiểm', async ({ page }) => {
      await run(page, `
        const fx = m.feel.h.fx(); window.__nums = []; const orig = fx.number.bind(fx);
        fx.number = (x, y, t, ...r) => { window.__nums.push(String(t)); return orig(x, y, t, ...r); }; const ob = fx.backstabStar.bind(fx); fx.backstabStar = (x, y) => { window.__nums.push('★'); return ob(x, y); }; // K-640: sao đòn hiểm là khung atlas, ghi '★' để giữ kiểm cũ
        const w = m.world, h = w.hero; h.backstabMul = 2.5; h.setFacing(1, 0);
        const near = w.enemies.filter((x) => x.alive).sort((a, b) => Math.hypot(a.pos.x - h.pos.x, a.pos.y - h.pos.y) - Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y));
        for (const o of near.slice(1)) o.pos.x = o.pos.y = -9999;
        const e = near[0]; window.__e = e.uid; e.hp = e.maxHp = 99999; e.stunUntil = w.time + 60000; h.stealthUntil = w.time + 5000; // đang ẩn: đòn đầu = đòn hiểm (AC-096-5-2); quái AI tự quay mặt về bé nên không dựa vào hướng
        e.pos.x = h.pos.x + 40; e.pos.y = h.pos.y; e.prev.x = e.pos.x; e.prev.y = e.pos.y;`);
      await page.keyboard.down('j');
      await page.waitForFunction(() => (window as unknown as { __nums: string[] }).__nums.some((t) => t === '★'), null, { timeout: 8000 });
      const t1 = await page.evaluate(() => (window as unknown as { __nums: string[] }).__nums);
      expect(t1.filter((t) => t === '★').length).toBeGreaterThan(0);
      expect(t1.some((t) => /giết|máu/i.test(t))).toBe(false);
      expect(await page.evaluate(() => ({ dy: document.documentElement.scrollHeight - document.documentElement.clientHeight, dx: document.documentElement.scrollWidth - document.documentElement.clientWidth }))).toEqual({ dy: 0, dx: 0 });
      await page.keyboard.up('j');
      await page.waitForTimeout(600); // chờ hết đòn đang bay
      // Hết ẩn + không có đòn hiểm (nghề khác, backstabMul 0) → hệ số 1 → không sao.
      await run(page, `const e = m.world.enemies.find((x) => x.uid === window.__e); m.world.hero.stealthUntil = 0; m.world.hero.backstabMul = 0; e.hp = e.maxHp; window.__nums.length = 0;`);
      await page.keyboard.down('j');
      await page.waitForFunction(() => (window as unknown as { __nums: string[] }).__nums.some((t) => /^\d+!?$/.test(t)), null, { timeout: 8000 });
      await page.keyboard.up('j');
      expect(await page.evaluate(() => (window as unknown as { __nums: string[] }).__nums.includes('★'))).toBe(false);
    });

    // K-251231-612 · AC-096-5-7: đòn hiểm lên BOSS cũng có sao vàng ★ (cờ backstab của bossHit từ sim).
    test('đòn hiểm lên boss: sao vàng ★ (cờ bossHit.backstab)', async ({ page }) => {
      await page.evaluate("window.__mca.app.play(window.__mca.app.store.get().charId, 'boss:forest')");
      await page.waitForFunction(() => !!window.__mca?.maze()?.world.boss && !!window.__mca?.hud());
      await run(page, `
        m.god = true;
        const fx = m.feel.h.fx(); window.__nums = []; const orig = fx.number.bind(fx);
        fx.number = (x, y, t, ...r) => { window.__nums.push(String(t)); return orig(x, y, t, ...r); }; const ob = fx.backstabStar.bind(fx); fx.backstabStar = (x, y) => { window.__nums.push('★'); return ob(x, y); }; // K-640: sao đòn hiểm là khung atlas, ghi '★' để giữ kiểm cũ
        const w = m.world, h = w.hero, b = w.boss; h.backstabMul = 2.5; h.stealthUntil = w.time + 8000;
        b.hp = b.maxHp = 9999999; h.pos.x = b.pos.x + b.radius + 30; h.pos.y = b.pos.y; h.setFacing(-1, 0);`);
      await page.keyboard.down('j');
      await page.waitForFunction(() => (window as unknown as { __nums: string[] }).__nums.some((t) => t === '★'), null, { timeout: 8000 });
      await page.screenshot({ path: `${SHOTS612}/boss-star-${vp.name}.png` });
      await page.keyboard.up('j');
      expect(await run(page, 'return !!m.world.boss && m.world.boss.hp < m.world.boss.maxHp;')).toBe(true);
    });

    // K-251231-603 · US-096-6 AC-096-6-7: ô chiêu hiện ▲ (khắc) / ▽ (bị khắc) theo hệ CHIÊU với quái đang nhắm; 0 chữ, 0 số; không cuộn dọc.
    test('ô chiêu: ▲ khi chiêu Ám đánh quái Sét, ▽ khi quái Sinh Vật, không dấu khi không hệ / cờ tắt', async ({ page }) => {
      const adv = () => page.evaluate(() => { const el = document.querySelector('[data-testid="touch-k"]'); const a = el?.querySelector<HTMLElement>('.tb-adv'); return { hidden: a?.hidden ?? true, text: a?.textContent ?? '', up: el?.classList.contains('adv-up') ?? false, down: el?.classList.contains('adv-down') ?? false }; });
      const keepK = `m.world.hero.skills = { K: window.__mca.app.content.classKit.skills.find((s) => s.id === 'kit_assassin_am_10') }; m.world.hero.setFacing(1, 0);`;
      const advK = async () => (await run(page, keepK), adv());
      await run(page, `
        const w = m.world, h = w.hero; h.setFacing(1, 0); h.mana = h.maxMana;
        h.skills = { K: window.__mca.app.content.classKit.skills.find((s) => s.id === 'kit_assassin_am_10') };
        window.__skEl = h.skills.K.element;
        const near = w.enemies.filter((x) => x.alive).sort((a, b) => Math.hypot(a.pos.x - h.pos.x, a.pos.y - h.pos.y) - Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y));
        for (const o of near.slice(1)) o.pos.x = o.pos.y = -9999;
        const e = near[0]; window.__e = e.uid; e.stunUntil = w.time + 60000; e.pos.x = h.pos.x + 80; e.pos.y = h.pos.y; e.prev.x = e.pos.x; e.prev.y = e.pos.y;
        e.def = { ...e.def, element: 'set' };`);
      expect(await run(page, 'return window.__skEl;')).toBe('am');
      await page.waitForTimeout(300);
      expect(await advK()).toMatchObject({ hidden: true, text: '' }); // cờ elements tắt → không dấu
      await run(page, 'm.world.elements = true;');
      await expect.poll(advK).toMatchObject({ hidden: false, text: '▲', up: true, down: false });
      await page.screenshot({ path: `${SHOTS2}/hud-${vp.name}-up.png` });
      await run(page, `const e = m.world.enemies.find((x) => x.uid === window.__e); e.def = { ...e.def, element: 'sinhvat' };`);
      await expect.poll(advK).toMatchObject({ hidden: false, text: '▽', up: false, down: true });
      await page.screenshot({ path: `${SHOTS2}/hud-${vp.name}-down.png` });
      await run(page, `const e = m.world.enemies.find((x) => x.uid === window.__e); e.def = { ...e.def, element: 'kim' };`);
      await expect.poll(advK).toMatchObject({ hidden: true, text: '', up: false, down: false });
      await run(page, `const e = m.world.enemies.find((x) => x.uid === window.__e); e.def = { ...e.def, element: 'set' };`);
      await expect.poll(advK).toMatchObject({ text: '▲' });
      expect(await page.evaluate(() => ({ dy: document.documentElement.scrollHeight - document.documentElement.clientHeight, dx: document.documentElement.scrollWidth - document.documentElement.clientWidth }))).toEqual({ dy: 0, dx: 0 });
      await page.screenshot({ path: `${SHOTS2}/hud-${vp.name.slice(0, 3)}.png` });
      expect(errs).toEqual([]);
    });
  });
}
