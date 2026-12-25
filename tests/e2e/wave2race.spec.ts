import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Đợt 2: ⏱ hợp đồng Nhanh, 🏁 Đường Đua Ánh Sáng + bóng ma của mình, bóng ma anh em cùng máy (E1), ⚡ hành lang bẫy — điện thoại ngang.
// Chạy: npx playwright test -c playwright.agentB.config.ts --workers=1 tests/e2e/wave2race.spec.ts (ảnh ở test-results-agentB/shots/).
const SHOTS = 'test-results-agentB/shots';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const maze = <T,>(page: Page, body: string) => page.evaluate(`(() => { const m = window.__mca.maze(); ${body} })()`) as Promise<T>;

/** Không cuộn, nút ≥ 44px, nút nằm trong khung và ngoài vùng không an toàn. */
async function audit(page: Page, scope: string, sa = { r: 47, l: 47, t: 0, b: 21 }) {
  const r = await page.evaluate(
    ({ scope, sa }) => {
      const vw = innerWidth;
      const vh = innerHeight;
      const root = document.querySelector(scope) as HTMLElement;
      if (!root) return [`missing ${scope}`];
      const bad: string[] = [];
      const scrollers = [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
      for (const s of scrollers) bad.push(`scroll ${s.className || s.tagName} ${s.scrollHeight}>${s.clientHeight}`);
      for (const b of root.querySelectorAll<HTMLElement>('button')) {
        const q = b.getBoundingClientRect();
        if (q.width === 0) continue;
        if (q.width < 44 || q.height < 44) bad.push(`small ${b.dataset.testid ?? b.textContent} ${Math.round(q.width)}x${Math.round(q.height)}`);
        if (q.left < sa.l || q.right > vw - sa.r || q.top < sa.t || q.bottom > vh - sa.b) bad.push(`outside ${b.dataset.testid ?? b.textContent} ${Math.round(q.left)},${Math.round(q.top)},${Math.round(q.right)},${Math.round(q.bottom)}`);
      }
      return bad;
    },
    { scope, sa },
  );
  expect(r, `audit ${scope}`).toEqual([]);
}

async function boot(page: Page, name: string) {
  await newGameByKeyboard(page, name);
  await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(0, 47, 21, 47));
}

async function openHub(page: Page) {
  await app(page, "app.openJourneys('forest');");
  await page.getByTestId('journey-race').tap();
  await expect(page.getByTestId('race-hub')).toBeVisible();
}

/** Bot tự chạy (tua ×4) tới khi hiện bảng kết quả. */
async function autoFinish(page: Page) {
  await page.evaluate(() => {
    const m = window.__mca!;
    m.god(true);
    m.autoplay(true);
    m.speed(4);
  });
  await expect(page.getByTestId('race-result')).toBeVisible({ timeout: 90_000 });
  await page.evaluate(() => {
    const m = window.__mca!;
    m.autoplay(false);
    m.speed(1);
  });
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('🏁 chọn đường → chạy → kết quả; lần 2 có bóng ma của mình + kỷ lục', async ({ page }) => {
      await boot(page, 'Bo');
      await openHub(page);
      await audit(page, '[data-testid=race-hub]');
      await page.screenshot({ path: `${SHOTS}/hub-${w}x${h}.png` });
      await page.getByTestId('race-track-1').tap();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'race:forest:1');
      await expect(page.getByTestId('race-clock')).toBeVisible();
      expect(await maze<number>(page, 'return m.world.enemies.length;')).toBe(0);
      expect(await maze<number>(page, 'return m.race.ghosts.length;')).toBe(0);
      await page.screenshot({ path: `${SHOTS}/run-${w}x${h}.png` });
      await autoFinish(page);
      await audit(page, '[data-testid=race-result]');
      await page.screenshot({ path: `${SHOTS}/result-${w}x${h}.png` });
      const t1 = await page.getByTestId('race-result-time').textContent();
      expect(t1).toMatch(/\d:\d\d\.\d/);
      expect(await app<string>(page, 'return app.store.get().screen;')).toBe('playing');
      // Không lưu lượt dở cho đường đua; mê cung đang dở trước đó (forest_01) vẫn giữ.
      expect(await app<string>(page, 'return app.activeMaze(app.store.get().charId)?.levelId ?? "";')).not.toMatch(/^race:/);
      // Lần 2: bóng ma của mình chạy cùng, đồng hồ hiện kỷ lục 👻.
      await page.getByTestId('race-again').tap();
      await expect(page.getByTestId('race-result')).toBeHidden();
      await page.waitForFunction(() => (window.__mca?.maze() as unknown as { race?: { ghosts: unknown[] } })?.race?.ghosts.length === 1);
      await expect(page.getByTestId('race-clock')).toContainText('👻');
      // Đồng hồ chưa chạy khi bé chưa rời chỗ xuất phát.
      await page.waitForTimeout(700);
      await expect(page.getByTestId('race-clock-time')).toHaveText('0:00.0');
      await page.evaluate(() => window.__mca!.autoplay(true));
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${SHOTS}/ghost-${w}x${h}.png` });
      await autoFinish(page);
      // Bot xác định → cùng thời gian (không phải kỷ lục mới), vẫn hiện kỷ lục cũ.
      await expect(page.getByTestId('race-result')).toContainText('👻');
      // 🏁 mở lại bảng chọn đường; ⭐ hiện ở ô đường 1.
      await page.getByTestId('race-tracks').tap();
      await expect(page.getByTestId('race-hub')).toBeVisible();
      await expect(page.getByTestId('race-track-1').locator('.race-stars .on').first()).toBeVisible();
      await page.getByTestId('race-back').tap();
      await page.getByTestId('race-village').tap();
      await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true);
      await expect(page.getByTestId('race-result')).toBeHidden();
    });

    test('👥 bóng ma anh em cùng máy (E1): Sữa thấy bóng ma của Bơ, kết quả so tên + icon', async ({ page }) => {
      await boot(page, 'Bo');
      await app(page, "await app.play(app.store.get().charId, 'race:forest:2');");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'race:forest:2');
      await autoFinish(page);
      const sua = await app<string>(page, "const c = await app.createCharacter({ name: 'Sua', classId: 'ranger', gender: 'female' }); return c.id;");
      await app(page, `await app.enterVillage('${sua}');`);
      await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true);
      await openHub(page);
      await expect(page.getByTestId('race-track-2').locator('.race-rivals')).toHaveText('🛡');
      await page.getByTestId('race-track-2').tap();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'race:forest:2');
      await page.waitForFunction(() => (window.__mca?.maze() as unknown as { race?: { ghosts: { mine: boolean }[] } })?.race?.ghosts.length === 1);
      expect(await maze<boolean>(page, 'return m.race.ghosts[0].mine;')).toBe(false);
      await page.evaluate(() => window.__mca!.autoplay(true));
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${SHOTS}/rival-ghost-${w}x${h}.png` });
      await autoFinish(page);
      await expect(page.getByTestId('race-rivals')).toContainText('Bo');
      await audit(page, '[data-testid=race-result]');
      await page.screenshot({ path: `${SHOTS}/rival-result-${w}x${h}.png` });
    });

    test('⏱ Nhanh: mê cung nhỏ, đồng hồ có vạch 3 phút, màn thắng có tem ⏱, giữ mê cung đang dở', async ({ page }) => {
      await boot(page, 'Kem');
      // Một mê cung thường đang dở — màn ngắn không được xóa nó.
      await app(page, "await app.saveMaze('gen:forest:keep1', 'run-keep', window.__mca.maze().world.snapshot());");
      await openHub(page);
      await page.getByTestId('race-quick').tap();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id?.startsWith('quick:forest:'));
      expect(await maze<number>(page, 'return m.world.grid.w;')).toBeLessThanOrEqual(21);
      await expect(page.getByTestId('race-clock')).toBeVisible();
      await expect(page.locator('.race-clock-bar')).toBeVisible();
      // BUG-J-04: chỉ một đồng hồ (⏱ 3 phút), không thêm "Ngày · còn 5:00"; mục tiêu ngắn dạng icon.
      await page.waitForTimeout(300);
      const hud = await page.evaluate(() => {
        const s = window.__mca!.hud() as unknown as { clockText: { text: string }; objective: { text: string } };
        return { clock: s.clockText.text, obj: s.objective.text.split('\n')[0] ?? '' };
      });
      expect(hud.clock).toBe('');
      expect(hud.obj).not.toContain('Tìm chìa');
      expect(hud.obj.length).toBeLessThanOrEqual(20);
      await page.screenshot({ path: `${SHOTS}/quick-run-${w}x${h}.png` });
      await page.evaluate(() => window.__mca!.app.bus.emit('cheat', { op: 'win' }));
      await expect(page.getByTestId('quick-stamp')).toBeVisible({ timeout: 15_000 });
      await expect(page.getByTestId('quick-stamp')).toContainText('✅');
      await audit(page, '[data-testid=quick-stamp]');
      await page.screenshot({ path: `${SHOTS}/quick-victory-${w}x${h}.png` });
      expect(await app<string>(page, 'return app.activeMaze(app.store.get().charId)?.levelId ?? null;')).toBe('gen:forest:keep1');
      // ⏱▶ chơi một mê cung Nhanh mới.
      const first = await app<string>(page, 'return app.store.get().levelId;');
      await page.getByTestId('quick-again').tap();
      await page.waitForFunction((f) => { const id = window.__mca?.maze()?.world.level.id; return !!id && id.startsWith('quick:forest:') && id !== f; }, first);
      await expect(page.getByTestId('quick-stamp')).toBeHidden();
    });

    test('BUG-J-03 🏁/⚡ không quái: ẩn K/L/␣/bình/E (E hiện khi tới đích), còn cần ảo + J', async ({ page }) => {
      await boot(page, 'Bo');
      for (const [tid, id] of [['race-track-1', 'race:forest:1'], ['race-trap-1', 'race:forest:1|t=trap']] as const) {
        await openHub(page);
        await page.getByTestId(tid).tap();
        await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, id);
        await expect(page.getByTestId('touch-controls')).toBeVisible();
        await expect(page.getByTestId('touch-j')).toBeVisible();
        for (const hid of ['touch-k', 'touch-l', 'touch-space', 'touch-potion', 'touch-e']) await expect(page.getByTestId(hid), `${id} ${hid}`).toBeHidden();
        await page.screenshot({ path: `${SHOTS}/j03-${tid}-${w}x${h}.png` });
        // Đứng ở đích → E sáng lên để về đích.
        await maze(page, 'const ex = m.world.exits[0]; m.world.hero.pos.x = ex.tx * 64 + 32; m.world.hero.pos.y = ex.ty * 64 + 32;');
        await expect(page.getByTestId('touch-e')).toBeVisible();
        await app(page, "app.openJourneys('forest');");
      }
    });

    test('⚡ hành lang bẫy: hàng gai lệch nhịp, về đích được', async ({ page }) => {
      await boot(page, 'Bo');
      await openHub(page);
      await page.getByTestId('race-trap-1').tap();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'race:forest:1|t=trap');
      const phases = await maze<number>(page, 'return new Set(m.world.traps.map((t) => t.spawn.phaseMs)).size;');
      expect(phases).toBeGreaterThan(3);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${SHOTS}/trap-${w}x${h}.png` });
      await autoFinish(page);
      await expect(page.getByTestId('race-result-time')).toContainText('⚡');
    });
  });
}
