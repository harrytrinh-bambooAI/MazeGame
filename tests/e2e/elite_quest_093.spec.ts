import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-462 · E2-5 US-093-4a phần hiện: hộp `talent-trial-warn` trước khi vào Thử Luyện (AC-E2-5-4, 9, 10, 11, 12, 14) + thua màn về Làng (AC-E2-5-8). Dữ liệu 12 quest: src/content/talentQuests093.test.ts.
const SHOTS = process.env['C462_SHOTS'] ?? '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [
  { w: 667, h: 375, sa: '' },
  { w: 932, h: 430, sa: '' },
  { w: 812, h: 375, sa: '0,50,21,50' },
] as const;
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

/** Mở bảng nhiệm vụ khi HUD đã có (hud() có thể null thoáng qua lúc dựng lại cảnh). */
const openBoard = (page: Page) =>
  page.waitForFunction(() => {
    const h = window.__mca?.hud() as unknown as { openQuestBoard?(): void } | null | undefined;
    if (!h?.openQuestBoard) return false;
    h.openQuestBoard();
    return true;
  });

/** Bé Hộ vệ cấp `level`, vào màn Rừng, mở Nhật ký. `earnLive` đặt theo test. */
async function open(page: Page, level: number, earnLive: boolean) {
  await newGameByKeyboard(page, 'Bo', {});
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); app.content.talents.live = true; app.content.talents.earnLive = ${earnLive}; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${level}');`);
  await app(page, `await app.play('${id}', 'gen:forest:c462-t');`);
  await openBoard(page);
  await expect(page.getByTestId('quest-board')).toBeVisible();
  return id;
}
const levelId = (page: Page) => app<string>(page, 'return app.store.get().levelId');
/** `onGo` có sẵn: hội thoại mở đầu (story-dialog) rồi "Lên đường" → vào màn của nhiệm vụ. */
async function intoQuest(page: Page, id: string) {
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  for (let i = 0; i < 8 && (await page.getByTestId('story-next').count()); i++) await page.getByTestId('story-next').click();
  await expect.poll(() => levelId(page)).toContain(`|s=${id}`);
}

for (const { w, h, sa } of SIZES) {
  test.describe(`E2-5 hộp cảnh báo thử luyện ${w}x${h}${sa ? ' sa ' + sa : ''}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
    });

    test('AC-4 + AC-9..12 · tên boss ở thẻ, trial-go mở hộp trước khi đổi màn, đo khổ, Thôi đóng, hiện lại mỗi lần, Vào đổi màn', async ({ page }) => {
      test.setTimeout(150_000); // 3 lần mở hộp + đo khổ + vào màn: dài hơn mặc định 90 s khi máy tải
      await open(page, 10, true);
      const before = await levelId(page);
      await page.getByTestId('trial-guardian-10').click();
      const card = page.getByTestId('trial-card');
      await expect(card).toContainText('Hạ Hổ Vuốt Thép');
      await expect(card).not.toContainText('Hạ tinh anh');
      await expect(page.getByTestId('trial-go')).toHaveAttribute('aria-label', /Hổ Vuốt Thép/);
      for (let i = 0; i < 3; i++) {
        await page.getByTestId('trial-go').click();
        const box = page.getByTestId('talent-trial-warn');
        await expect(box, `lần ${i + 1}`).toBeVisible();
        expect(await levelId(page), 'chưa đổi màn').toBe(before);
        const m = await page.evaluate(() => {
          const d = document.querySelector<HTMLElement>('[data-testid=talent-trial-warn]')!;
          const veil = d.parentElement!;
          const btns = ['trial-warn-go', 'trial-warn-no'].map((t) => document.querySelector<HTMLElement>(`[data-testid=${t}]`)!);
          const r = btns.map((b) => b.getBoundingClientRect());
          const txt = [...d.querySelectorAll('.tw-cell span:not(.ic), button')].map((e) => e.textContent!.replace(/[^\p{L}\s]/gu, ' ').trim()).join(' '); // câu cảnh báo + 2 nút
          // thứ tự DOM: mỗi icon đứng trước chữ của ô mình
          const ic = [...d.querySelectorAll('[data-testid=trial-warn-boss], .tw-cell .ic')].map((e) => e.textContent!.trim());
          const cellOrder = [...d.querySelectorAll('.tw-cell')].every((c) => c.firstElementChild!.classList.contains('ic'));
          const bossFirst = d.querySelector('[data-testid=trial-warn-boss]')!.compareDocumentPosition(d.querySelector('.tw-boss b')!) & Node.DOCUMENT_POSITION_FOLLOWING;
          return {
            size: r.map((q) => [Math.round(q.width), Math.round(q.height)]),
            label: btns.map((b) => b.getAttribute('aria-label')),
            xs: r.map((q) => [q.left, q.right, q.bottom]),
            scroll: veil.scrollHeight - veil.clientHeight,
            dlgScroll: d.scrollHeight - d.clientHeight,
            words: txt.split(/\s+/).filter(Boolean).length,
            ic, cellOrder, bossFirst: !!bossFirst,
            bad: d.querySelectorAll('input[type=checkbox]').length + [...d.querySelectorAll('button')].filter((b) => /đừng/i.test(b.textContent ?? '')).length,
            doc: document.documentElement.scrollHeight - innerHeight,
          };
        });
        for (const s of m.size) {
          expect(s[0]).toBeGreaterThanOrEqual(44);
          expect(s[1]).toBeGreaterThanOrEqual(44);
        }
        expect(m.label.every((x) => !!x)).toBe(true);
        for (const [l, r, b] of m.xs) {
          expect(l).toBeGreaterThanOrEqual(sa ? 47 : 0);
          expect(r).toBeLessThanOrEqual(w - (sa ? 47 : 0));
          expect(b).toBeLessThanOrEqual(h - (sa ? 21 : 0));
        }
        expect(m.scroll).toBeLessThanOrEqual(0);
        expect(m.dlgScroll).toBeLessThanOrEqual(0);
        expect(m.doc).toBeLessThanOrEqual(0);
        expect(m.words).toBeLessThanOrEqual(12);
        expect(m.ic).toEqual(['🐅⚔', '💀➜🏘', '🎁 +◆2']);
        expect(m.cellOrder && m.bossFirst).toBe(true);
        expect(m.bad).toBe(0);
        await expect(box).toHaveAttribute('aria-label', /Hạ Hổ Vuốt Thép được 2 điểm Trấn Phái/);
        await expect(box).toHaveAttribute('data-quest', 'TL-guardian-10');
        if (i === 0 && SHOTS) await page.screenshot({ path: `${SHOTS}/${w}x${h}-warn.png` });
        if (i < 2) {
          await page.getByTestId('trial-warn-no').click();
          await expect(box).toHaveCount(0);
          await expect(page.getByTestId('quest-board')).toBeVisible();
          expect(await levelId(page)).toBe(before);
        }
      }
      await page.getByTestId('trial-warn-go').click();
      await intoQuest(page, 'TL-guardian-10');
    });

    for (const [m, n] of [[20, 3], [30, 3], [40, 4]] as const) {
      test(`K-477 · mốc ${m}: 🎁 +◆${n} và aria "${n} điểm" (lịch +2 / +3 / +3 / +4)`, async ({ page }) => {
        test.setTimeout(120_000);
        await open(page, m, true);
        await page.getByTestId(`trial-guardian-${m}`).click();
        await page.getByTestId('trial-go').click();
        const box = page.getByTestId('talent-trial-warn');
        await expect(box).toBeVisible();
        await expect(box.locator('.tw-cell.ok .ic')).toHaveText(`🎁 +◆${n}`);
        await expect(box).toHaveAttribute('aria-label', new RegExp(`được ${n} điểm Trấn Phái`));
        await expect(box).toHaveAttribute('data-quest', `TL-guardian-${m}`);
      });
    }

    test('AC-14 · earnLive tắt: không hộp, trial-go vào thẳng', async ({ page }) => {
      await open(page, 10, false);
      await page.getByTestId('trial-guardian-10').click();
      await expect(page.getByTestId('trial-card')).toContainText('Hạ Hổ Vuốt Thép'); // dữ liệu boss vẫn có (PD-585)
      await page.getByTestId('trial-go').click();
      await expect(page.getByTestId('talent-trial-warn')).toHaveCount(0);
      await intoQuest(page, 'TL-guardian-10');
    });

    test('AC-8 · thua màn thử luyện: về Làng, lượt dở bỏ (tiến độ về 0), không cờ xong, không mất vàng / đồ', async ({ page }) => {
      test.setTimeout(120_000);
      const id = await open(page, 10, true);
      await openBoard(page); // giữ nguyên trạng thái
      await app(page, `app.endMaze(); await app.play('${id}', app.storyLevelId(app.content.storyById.get('TL-guardian-10')));`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world);
      const snap = () => app<string>(page, `const c = app.service.view('${id}').character; return JSON.stringify({ gold: c.gold, inv: c.inventory ?? null, flag: !!c.flags['story:TL-guardian-10'] });`);
      const b = await snap();
      expect(await levelId(page)).toContain('|s=TL-guardian-10');
      await page.evaluate(() => {
        const wd = window.__mca!.maze()!.world;
        wd.hero.hp = 1;
        wd.damageHero(1e9, { x: wd.hero.pos.x + 10, y: wd.hero.pos.y }, 0);
      });
      await expect.poll(() => levelId(page), { timeout: 30_000 }).toBe('village');
      expect(await snap()).toBe(b);
      expect(await app<boolean>(page, `return !app.activeMaze('${id}')`)).toBe(true);
      expect(JSON.parse(await snap()).flag).toBe(false);
    });
  });
}
