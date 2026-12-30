import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-453 · E2-8 US-093-8 phần hiện: `reward-row` ở 2 khung chọn của journeys.tsx (SPEC-093-D2 §5c / §9b): hàng nhiệm vụ phụ + thẻ độ khó boss.
const SHOTS = process.env['C453_SHOTS'] ?? '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [
  { w: 667, h: 375, sa: '' },
  { w: 932, h: 430, sa: '' },
  { w: 812, h: 375, sa: '0,50,21,50' },
] as const;

type Where = 'side' | 'boss' | 'maze' | 'grid';

/** Mở Hành trình vùng Rừng: mở khoá boss (xong 7 màn chính), 1 màn phụ đã xong; rồi vào khung chọn. */
async function open(page: Page, where: Where, opts: { lootLive?: boolean } = {}) {
  await page.evaluate(
    async ({ lootLive }) => {
      const app = window.__mca!.app;
      const charId = app.store.get().charId!;
      const mains = app.content.story.quests.filter((q) => q.region === 'forest' && q.kind === 'main' && !q.stages.some((s) => s.type === 'boss'));
      const flags = [...mains.map((q) => `story:${q.id}`), 'story:SQ-THU-01'];
      await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 0, flags });
      await app.endMaze();
      if (lootLive !== undefined) (app.content.loot as { lootLive: boolean }).lootLive = lootLive;
      app.openJourneys('forest');
    },
    { lootLive: opts.lootLive },
  );
  await expect(page.getByTestId('journey-next')).toBeVisible();
  if (where === 'side') await page.getByTestId('journey-side').click();
  if (where === 'boss') await page.getByTestId('journey-boss').click();
  if (where === 'maze') await page.getByTestId('journey-maze').click();
  if (where !== 'grid') await expect(page.getByTestId(where === 'side' ? 'journey-side-panel' : 'journey-diff-panel')).toBeVisible();
}

const measure = (page: Page) =>
  page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>('.jn-sub')!;
    const ov = [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay'), panel];
    const rows = [...document.querySelectorAll<HTMLElement>('[data-testid=reward-row]')];
    const chips = rows.flatMap((r) => [...r.querySelectorAll<HTMLElement>('[data-testid=reward-chip]')]);
    const pr = panel.getBoundingClientRect();
    const btn = [...document.querySelectorAll<HTMLElement>('[data-testid^=story-start-], [data-testid^=journey-diff-]:not([data-testid=journey-diff-panel])')];
    return {
      scroll: ov.filter((e) => e.scrollHeight > e.clientHeight + 1).length,
      rowClip: rows.filter((r) => r.scrollWidth > r.clientWidth + 1 || r.scrollHeight > r.clientHeight + 1).length,
      minFont: Math.min(...chips.flatMap((c) => [...c.querySelectorAll<HTMLElement>('i, b')].map((e) => parseFloat(getComputedStyle(e).fontSize)))),
      smallBtn: btn.filter((b) => { const q = b.getBoundingClientRect(); return q.height < 44 || q.width < 44; }).length,
      goSmall: [...document.querySelectorAll<HTMLElement>('.jn-go-sm')].filter((g) => { const q = g.getBoundingClientRect(); return q.width < 44 || q.height < 44; }).length,
      bottom: pr.bottom,
      anim: rows.filter((r) => getComputedStyle(r).animationName !== 'none').length,
    };
  });

const SIDE_COUNT = 6;
for (const { w, h, sa } of SIZES) {
  test.describe(`E2-8 reward-row ${w}x${h}${sa ? ' sa ' + sa : ''}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const errors: string[] = [];

    test.beforeEach(async ({ page }) => {
      errors.length = 0;
      page.on('pageerror', (e) => errors.push(e.message));
      await newGameByKeyboard(page, 'Bo', sa ? { query: `&sa=${sa}` } : {});
      await page.emulateMedia({ reducedMotion: 'reduce' });
    });

    test('nhiệm vụ phụ: mỗi hàng 1 reward-row (kể cả xong / khoá), ≥ 2 chip icon + số, số = story.json, đo khổ', async ({ page }) => {
      await open(page, 'side');
      const rows = page.locator('[data-testid^=story-start-]');
      await expect(rows).toHaveCount(SIDE_COUNT);
      for (let i = 0; i < SIDE_COUNT; i++) await expect(rows.nth(i).getByTestId('reward-row')).toHaveCount(1);
      const data = await page.evaluate(() => {
        const app = window.__mca!.app;
        return [...document.querySelectorAll<HTMLElement>('[data-testid^=story-start-]')].map((el) => {
          const id = el.dataset['testid']!.replace('story-start-', '');
          const q = app.content.storyById.get(id)!;
          const chips = [...el.querySelectorAll<HTMLElement>('[data-testid=reward-chip]')].map((c) => ({ kind: c.dataset['kind'], sure: c.dataset['sure'], n: Number(c.dataset['n']), op: Number(getComputedStyle(c).opacity), icon: !!c.querySelector('i[aria-hidden=true]'), txt: c.textContent ?? '' }));
          return { id, gold: q.gold, exp: q.exp, chips, label: el.querySelector('[data-testid=reward-row]')!.getAttribute('aria-label') ?? '', btn: el.getAttribute('aria-label') ?? '', status: el.className, txt: el.textContent ?? '' };
        });
      });
      for (const r of data) {
        expect(r.chips.length, r.id).toBeGreaterThanOrEqual(2);
        for (const c of r.chips) {
          expect(c.icon, `${r.id} chip có icon`).toBe(true);
          expect(c.sure === '1' ? c.op === 1 : c.op < 1, `${r.id} chắc = đậm, có thể = mờ`).toBe(true);
        }
        expect(r.chips.find((c) => c.kind === 'gold')!.n, r.id).toBe(r.gold);
        expect(r.chips.find((c) => c.kind === 'exp')!.n, r.id).toBe(r.exp);
        expect(r.label, r.id).toContain('Vàng');
        expect(r.label, r.id).toContain('Kinh nghiệm');
        expect(r.btn, r.id).toContain('thưởng');
        expect(r.txt, r.id).not.toMatch(/%|tỉ lệ|may mắn|nạp|mở quà/i);
      }
      expect(data.some((r) => r.status.includes('done')), 'có hàng đã xong').toBe(true);
      expect(data.some((r) => r.status.includes('need_level') || r.status.includes('need_prereq')), 'có hàng khoá').toBe(true);
      expect(data.some((r) => r.chips.some((c) => c.sure === '0')), 'có chip "có thể có"').toBe(true);
      expect(data.some((r) => r.label.includes('có thể có')), 'aria nói "có thể có"').toBe(true);
      const m = await measure(page);
      expect(m.scroll, 'không cuộn dọc').toBe(0);
      expect(m.rowClip, 'dòng thưởng không bị cắt').toBe(0);
      expect(m.minFont, 'chữ ≥ 11 px').toBeGreaterThanOrEqual(11);
      expect(m.smallBtn, 'hàng ≥ 44').toBe(0);
      expect(m.goSmall, '▶ ≥ 44').toBe(0);
      expect(m.bottom).toBeLessThanOrEqual(h - (sa ? 21 : 0) + 1);
      expect(m.anim, 'giảm chuyển động: không animation').toBe(0);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/after-${w}x${h}-side.png` });
      expect(errors).toEqual([]);
    });

    test('boss: mỗi thẻ độ khó 1 reward-row, ⭐ đã × bossExpMultiplier, 🎒 = loot.json, đo khổ', async ({ page }) => {
      await open(page, 'boss', { lootLive: true });
      const cards = page.locator('[data-testid^=journey-diff-]:not([data-testid=journey-diff-panel])');
      await expect(cards).toHaveCount(3);
      for (let i = 0; i < 3; i++) await expect(cards.nth(i).getByTestId('reward-row')).toHaveCount(1);
      const data = await page.evaluate(() => {
        const app = window.__mca!.app;
        const c = app.content;
        const region = c.regionById.get('forest')!;
        const lv = Math.max(region.levelRange![0], Math.min(region.levelRange![1], region.levelRange![1] - 2));
        const live = c.loot.live!;
        return (['medium', 'hard', 'very_hard'] as const).map((d, i) => {
          const el = document.querySelectorAll<HTMLElement>('[data-testid^=journey-diff-]:not([data-testid=journey-diff-panel])')[i]!;
          const dd = c.quests.difficulties.find((x) => x.id === d)!;
          const chips = [...el.querySelectorAll<HTMLElement>('[data-testid=reward-chip]')].map((x) => ({ kind: x.dataset['kind'], sure: x.dataset['sure'], n: Number(x.dataset['n']), op: Number(getComputedStyle(x).opacity), icon: !!x.querySelector('i[aria-hidden=true]') }));
          return {
            d, chips,
            exp: Math.round(Math.round((c.loot.boss.exp.base + c.loot.boss.exp.perLevel * (lv - 1)) * dd.rewardMul) * live.bossExpMultiplier),
            min: live.bossFirst[d]!.min,
            bonus: live.bossFirst[d]!.bonusChance > 0,
            label: el.querySelector('[data-testid=reward-row]')!.getAttribute('aria-label') ?? '',
            txt: el.textContent ?? '',
          };
        });
      });
      for (const r of data) {
        expect(r.chips.length, r.d).toBeGreaterThanOrEqual(2);
        expect(r.chips.find((c) => c.kind === 'exp')!.n, `${r.d} ⭐ đã × 1,5`).toBe(r.exp);
        expect(r.chips.find((c) => c.kind === 'item' && c.sure === '1')!.n, `${r.d} 🎒 = loot.json`).toBe(r.min);
        expect(r.chips.some((c) => c.kind === 'item' && c.sure === '0'), `${r.d} 🎒+1 mờ`).toBe(r.bonus);
        for (const c of r.chips) {
          expect(c.icon).toBe(true);
          expect(c.sure === '1' ? c.op === 1 : c.op < 1).toBe(true);
        }
        expect(r.label).toMatch(/^Vàng \d/);
        expect(r.label).toContain('Kinh nghiệm');
        expect(r.txt).not.toMatch(/%|tỉ lệ|may mắn|nạp|mở quà/i);
      }
      const m = await measure(page);
      expect(m.scroll, 'không cuộn dọc').toBe(0);
      expect(m.rowClip, 'dòng thưởng không bị cắt').toBe(0);
      expect(m.minFont).toBeGreaterThanOrEqual(11);
      expect(m.smallBtn, 'thẻ ≥ 44').toBe(0);
      expect(m.goSmall, '▶ ≥ 44').toBe(0);
      expect(m.bottom).toBeLessThanOrEqual(h - (sa ? 21 : 0) + 1);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/after-${w}x${h}-boss.png` });
      expect(errors).toEqual([]);
    });

    test('lootLive tắt: số bảng cũ, không lỗi; bật lại: số mới', async ({ page }) => {
      await open(page, 'boss', { lootLive: false });
      const exp = () => page.locator('[data-testid=journey-diff-normal] [data-kind=exp]').getAttribute('data-n').then(Number);
      const off = await exp();
      await page.getByTestId('journey-sub-back').click();
      await page.evaluate(() => { (window.__mca!.app.content.loot as { lootLive: boolean }).lootLive = true; });
      await page.getByTestId('journey-boss').click();
      const on = await exp();
      expect(on, '× 1,5 khi bật').toBeGreaterThan(off);
      expect(errors).toEqual([]);
    });

    test('không có reward-row ở Mê cung tự do và lưới Hành trình', async ({ page }) => {
      await open(page, 'maze');
      await expect(page.getByTestId('reward-row')).toHaveCount(0);
      await page.getByTestId('journey-sub-back').dispatchEvent('click'); // HUD ván dở có thể phủ nút ở khổ nhỏ (không thuộc E2-8)
      await expect(page.getByTestId('journey-boss')).toBeVisible();
      await expect(page.getByTestId('reward-row')).toHaveCount(0);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/after-${w}x${h}-grid.png` });
    });
  });
}
