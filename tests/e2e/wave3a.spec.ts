import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Đợt 3A: Sổ Quái dán tem, Tí Tách lớn lên, rèn theo nhịp — điện thoại ngang. Ảnh: test-results-wave3a/.
mkdirSync('test-results-wave3a', { recursive: true });
test.use({ actionTimeout: 20_000, hasTouch: true, isMobile: true });
test.setTimeout(120_000);

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

/** Không cuộn dọc/ngang trong khung, nút ≥ 44px, mọi nút nằm trong màn. */
async function audit(page: Page, scope: string) {
  const bad = await page.evaluate((scope) => {
    const vw = innerWidth;
    const vh = innerHeight;
    const root = document.querySelector(scope) as HTMLElement;
    const out: string[] = [];
    const se = document.scrollingElement!;
    if (se.scrollWidth > vw + 1 || se.scrollHeight > vh + 1) out.push(`trang cuộn ${se.scrollWidth}x${se.scrollHeight}`);
    for (const e of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
      const cs = getComputedStyle(e);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 1) out.push(`cuộn dọc ${e.className} ${e.scrollHeight}>${e.clientHeight}`);
      if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && e.scrollWidth > e.clientWidth + 1) out.push(`cuộn ngang ${e.className}`);
    }
    for (const b of root.querySelectorAll<HTMLElement>('button')) {
      const q = b.getBoundingClientRect();
      if (q.width === 0) continue;
      if (q.width < 44 || q.height < 44) out.push(`nhỏ ${b.dataset.testid ?? b.textContent} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.left < -1 || q.right > vw + 1 || q.top < -1 || q.bottom > vh + 1) out.push(`ngoài màn ${b.dataset.testid ?? b.textContent}`);
    }
    return out;
  }, scope);
  expect(bad, `audit ${scope}`).toEqual([]);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('Sổ Quái: tem khóa có vòng 7/10, tem mở, viền vàng, tem boss, chạm → tranh né 2 giây', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(
        page,
        `const id = app.store.get().charId;
         for (let i = 0; i < 7; i++) await app.claim({ kind: 'enemy', key: 'w' + i, enemyId: 'moss_wolf', level: 3 });
         for (let i = 0; i < 10; i++) await app.claim({ kind: 'enemy', key: 'b' + i, enemyId: 'leaf_beetle', level: 3 });
         for (let i = 0; i < 3; i++) await app.claim({ kind: 'enemy', key: 'be' + i, enemyId: 'leaf_beetle', level: 3, elite: true });
         await app.cmd('dev.grant', { flags: ['boss:moss_bear'] });
         await app.openBase(id, 'collection');`,
      );
      await page.getByTestId('coll-tab-album').click();
      await expect(page.getByTestId('album')).toBeVisible();
      const wolf = page.getByTestId('sticker-m_moss_wolf');
      await expect(wolf).toHaveAttribute('data-state', 'locked');
      await expect(wolf.getByTestId('ring')).toContainText('7/10');
      const beetle = page.getByTestId('sticker-m_leaf_beetle');
      await expect(beetle).toHaveAttribute('data-state', 'unlocked');
      await expect(beetle).toHaveAttribute('data-gold', '1');
      await expect(page.getByTestId('sticker-b_moss_bear')).toHaveAttribute('data-state', 'unlocked');
      await expect(page.getByTestId('sticker-m_leaf_pangolin')).toHaveAttribute('data-have', '0');
      // Sprite thật (không phải ô trống) đang chạy lặp.
      await expect(beetle.locator('.asprite')).toHaveAttribute('data-clip', 'idle_down');
      const f1 = await beetle.locator('.asprite').getAttribute('data-frame');
      await expect.poll(() => beetle.locator('.asprite').getAttribute('data-frame')).not.toBe(f1);
      await audit(page, '[data-testid=album]');
      await page.screenshot({ path: `test-results-wave3a/album-${w}x${h}.png` });
      // Chạm tem khóa: không mở tranh mới.
      await wolf.click();
      await expect(page.getByTestId('dodge-hint')).toHaveAttribute('data-run', '0');
      // Chạm tem mở: tranh 2 giây (báo cam → đòn → xong). Ghi lại chuỗi pha trong trang (máy chậm vẫn đo đúng).
      const hint = page.getByTestId('dodge-hint');
      await page.evaluate(() => {
        const w = window as unknown as { __ph: string[] };
        w.__ph = [];
        const log = () => {
          const st = document.querySelector('[data-testid=dodge-hint]');
          const sp = document.querySelector('[data-testid=hint-sprite]');
          if (!st || !sp) return;
          const e = `${st.getAttribute('data-phase')}:${sp.getAttribute('data-clip')}`;
          if (w.__ph.at(-1) !== e) w.__ph.push(e);
        };
        new MutationObserver(log).observe(document.querySelector('[data-testid=album]')!, { attributes: true, subtree: true, attributeFilter: ['data-phase', 'data-clip'] });
      });
      await beetle.click();
      await expect(hint).toHaveAttribute('data-run', '1');
      await page.waitForTimeout(2600);
      const seq = await page.evaluate(() => (window as unknown as { __ph: string[] }).__ph);
      expect(seq.join(' ')).toMatch(/tele:telegraph_down.*atk:attack_down.*idle:idle_down$/);
      // Chạy lại và chụp ảnh giữa chừng.
      await page.getByTestId('album-replay').click();
      await page.screenshot({ path: `test-results-wave3a/album-hint-${w}x${h}.png` });
      await audit(page, '[data-testid=album]');
      // Tem boss + vùng khác.
      await page.getByTestId('sticker-b_moss_bear').click();
      await expect(page.getByTestId('dodge-hint')).toHaveAttribute('data-run', '3');
      await page.getByTestId('album-region-sun_moon_castle').click();
      await expect(page.getByTestId('sticker-m_long_giap')).toHaveAttribute('data-state', 'locked');
      await audit(page, '[data-testid=album]');
      await page.screenshot({ path: `test-results-wave3a/album-locked-${w}x${h}.png` });
    });

    test('Tí Tách: 3 sao trên thẻ pet, lớn lên theo boss, hình trong game đổi', async ({ page }) => {
      await newGameByKeyboard(page, 'Sua');
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 200000 }); await app.cmd('pet.choose', { petId: 'titach' }); await app.openBase(id, 'pet');`);
      const pips = page.getByTestId('pet-stage-titach');
      await expect(pips).toHaveAttribute('data-stage', '0');
      await audit(page, '.base-panel');
      await page.screenshot({ path: `test-results-wave3a/pet-stage0-${w}x${h}.png` });
      // Màn chơi ở chặng 0: đo cỡ pet.
      await app(page, `await app.play(app.store.get().charId, 'gen:forest:w3a-pet0');`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:w3a-pet0');
      const read = () => page.evaluate(() => { const pv = (window.__mca!.maze() as unknown as { petView: { currentStage: number; sprite: { scaleX: number }; trail: unknown[] } }).petView; return { stage: pv.currentStage, scale: pv.sprite.scaleX, trail: pv.trail.length }; });
      const s0 = await read();
      expect(s0.stage).toBe(0);
      // Thanh tẩy 6 lần (3 điểm/lần → 18 điểm = chặng 3) ngay trong chuyến: pet lớn lên tại chỗ.
      await app(page, `for (let i = 0; i < 6; i++) await app.claim({ kind: 'boss', key: 'pb' + i, bossId: 'moss_bear', regionId: 'forest', level: 10 });`);
      await page.waitForFunction(() => (window.__mca!.maze() as unknown as { petView: { currentStage: number } }).petView.currentStage === 3, null, { timeout: 5000 });
      await page.keyboard.down('d');
      await page.waitForTimeout(900);
      await page.keyboard.up('d');
      const s3 = await read();
      expect(s3.scale / s0.scale).toBeCloseTo(1.27, 2);
      expect(s3.trail).toBeGreaterThan(4);
      await page.screenshot({ path: `test-results-wave3a/pet-ingame-stage3-${w}x${h}.png` });
      // Thẻ pet hiện 3 sao.
      await app(page, `await app.openBase(app.store.get().charId, 'pet');`);
      await expect(page.getByTestId('pet-stage-titach')).toHaveAttribute('data-stage', '3');
      await expect(page.getByTestId('pet-stage-drone')).toHaveAttribute('data-stage', '0'); // pet khác không thừa hưởng
      await audit(page, '.base-panel');
      await page.screenshot({ path: `test-results-wave3a/pet-stage3-${w}x${h}.png` });
    });

    test('Rèn theo nhịp: nhịp chuẩn 3/3 → lấp lánh; trượt → không; ⏭ bỏ qua; chỉ số không đổi', async ({ page }) => {
      await newGameByKeyboard(page, 'Kem');
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 20000, gold: 5000, flags: ['workshop_unlocked', 'recipe:moss_weapon'], stacks: { 'mat:moss_shard': 30 } }); await app.openBase(id, 'craft');`);
      const craft = async () => {
        await page.locator('[data-testid=recipes] .item-line').first().click();
        await page.getByTestId('craft').click();
        await expect(page.getByTestId('forge-game')).toBeVisible();
      };
      const items = () => app<{ id: string; sparkle?: boolean; stats: unknown; rarity: string; level: number; affixes: unknown }[]>(page, `const v = app.service.view(app.store.get().charId); return [...v.items.values()].filter(i => i.source === 'CRAFT');`);

      // 1) Chuẩn 3/3.
      await craft();
      const forge = page.getByTestId('forge-game');
      await expect(forge).toHaveAttribute('data-state', 'ready');
      // Chạm đúng lúc vòng khép: chờ cửa sổ mở rồi bấm ngay trong trang (độ trễ máy chậm không làm lỡ nhịp).
      const waitTap = (i: number, when: 'window' | 'ring') =>
        page.evaluate(
          ([i, when]) =>
            new Promise<void>((res, rej) => {
              const t0 = performance.now();
              const tick = () => {
                const f = document.querySelector('[data-testid=forge-game]');
                const ok = f?.getAttribute('data-beat') === String(i) && (when === 'window' ? f.getAttribute('data-window') === '1' : f.getAttribute('data-ring') === '1');
                if (ok) {
                  document.querySelector('[data-testid=forge-hammer]')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
                  res();
                } else if (performance.now() - t0 > 8000) rej(new Error('cửa sổ nhịp không mở'));
                else requestAnimationFrame(tick);
              };
              tick();
            }),
          [i, when] as const,
        );
      const hit = (i: number) => waitTap(i, 'window');
      await hit(0);
      await hit(1);
      await hit(2);
      await expect(forge).toHaveAttribute('data-results', 'perfect,perfect,perfect');
      await expect(forge).toHaveAttribute('data-sparkle', '1');
      await page.screenshot({ path: `test-results-wave3a/forge-sparkle-${w}x${h}.png` });
      await audit(page, '[data-testid=forge-game]');
      await page.getByTestId('forge-done').click();
      await expect(forge).toHaveCount(0);
      let list = await items();
      expect(list).toHaveLength(1);
      expect(list[0]!.sparkle).toBe(true);
      const statsShiny = JSON.stringify([list[0]!.stats, list[0]!.affixes, list[0]!.rarity, list[0]!.level]);

      // 2) Trượt cả ba nhịp (chạm sớm nhịp 1, bỏ lỡ hai nhịp sau).
      await craft();
      await waitTap(0, 'ring'); // vòng vừa hiện → còn rất xa mục tiêu → trượt
      await page.waitForFunction(() => { const f = document.querySelector('[data-testid=forge-game]'); return f?.getAttribute('data-beat') === '1' && f.getAttribute('data-ring') === '1'; }, null, { polling: 'raf' });
      await page.screenshot({ path: `test-results-wave3a/forge-ring-${w}x${h}.png` });
      await expect(forge).toHaveAttribute('data-state', 'done', { timeout: 10_000 });
      await expect(forge).toHaveAttribute('data-results', 'miss,miss,miss');
      await expect(forge).toHaveAttribute('data-sparkle', '0');
      await page.screenshot({ path: `test-results-wave3a/forge-miss-${w}x${h}.png` });
      await page.getByTestId('forge-done').click();
      list = await items();
      expect(list).toHaveLength(2);
      const plain = list.find((x) => !x.sparkle)!;
      expect(JSON.stringify([plain.stats, plain.affixes, plain.rarity, plain.level])).toBe(statsShiny); // cùng chỉ số

      // 3) Bỏ qua ⏭ ngay.
      await craft();
      await page.getByTestId('forge-skip').click();
      await expect(forge).toHaveCount(0);
      list = await items();
      expect(list).toHaveLength(3);
      expect(list.filter((x) => x.sparkle)).toHaveLength(1);

      // Balo: biểu tượng lấp lánh hiện ở danh sách.
      await app(page, `await app.openBase(app.store.get().charId, 'bag');`);
      await expect(page.locator('[data-sparkle="1"]').first()).toBeVisible();
      await page.screenshot({ path: `test-results-wave3a/bag-sparkle-${w}x${h}.png` });
    });
  });
}
