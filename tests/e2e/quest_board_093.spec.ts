import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// US-093-2 (K-251230-413, slot E1-4): Nhật ký nhiệm vụ 3 cột TRÁI cửa · GIỮA bản đồ · PHẢI nhiệm vụ; thẻ đủ 4 ô.
const SHOTS = process.env.C413_SHOTS ?? '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [
  { w: 667, h: 375, sa: '' },
  { w: 932, h: 430, sa: '' },
  { w: 812, h: 375, sa: '0,50,21,50' },
] as const;

async function openReal(page: Page) {
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 0, flags: [] });
    await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
    await app.play(charId, app.storyLevelId(app.content.storyById.get('MQ01-01')!));
  });
  await page.waitForFunction(() => (window.__mca!.app.store.get().levelId ?? '').endsWith('|s=MQ01-01'));
  await page.waitForFunction(() => !!window.__mca?.maze()?.world);
  await page.waitForFunction(() => !!window.__mca?.hud());
  await expect(page.getByTestId('touch-objective')).toBeVisible();
  await page.getByTestId('touch-objective').tap();
  await expect(page.getByTestId('quest-map')).toBeVisible();
}

const LONG = ['Chiếc khiên không biết hạ xuống', 'Khu vườn chỉ có trong bóng nước'];
async function openSynthetic(page: Page, n: number, withReward: boolean) {
  await page.evaluate(
    async ({ n, withReward, LONG }) => {
      const path = '/src/app/questBoardApi.ts';
      const { questBoard } = (await import(/* @vite-ignore */ path)) as { questBoard: { open: (d: unknown) => void } };
      const px = new Uint8ClampedArray(40 * 30 * 4).fill(120);
      questBoard.open({
        fallback: '',
        stories: Array.from({ length: n }, (_, i) => ({
          id: `S${i}`,
          name: LONG[i % 2]!,
          steps: [{ text: 'Mở đường qua nhóm quái nhỏ', done: false, progress: 1, target: 3 }, { text: 'Tới trạm đèn', done: false, progress: 0, target: 1 }],
          where: { icon: '🌲', name: 'Rừng Thì Thầm' },
          giver: 'Bác Lâm',
          ...(withReward ? { reward: { exp: 150, gold: 10, grants: true } } : {}),
        })),
        trials: [{ id: 'trial-x-1', name: 'Thử Luyện Thử', classLabel: 'Hộ vệ', icon: '👹', steps: ['Đánh bại'], done: false, available: true, laneId: 'x', tier: 1, tierName: 'Tầng', el: 'kim', onGo: () => {} }],
        map: {
          title: 'Màn thử', badge: 'Màn 1 · Cấp 1–5', gw: 40, gh: 30, pixels: px, hero: { x: 5, y: 5 }, exits: [{ x: 30, y: 20 }],
          doors: [{ id: 'forest', label: 'Màn 1 · 1–5', name: 'Rừng' }, { id: 'crystal_mine', label: 'Màn 2 · 6–10', name: 'Mỏ Pha Lê' }, { id: 'mist_swamp', label: 'Màn 3 · 11–15', name: 'Đầm Sương' }, { id: 'gear_citadel', label: 'Màn 4 · 16–20', name: 'Thành Bánh Răng' }, { id: 'sun_moon_castle', label: 'Màn 5 · 21–25', name: 'Lâu Đài' }],
          onGo: () => {},
        },
      });
    },
    { n, withReward, LONG },
  );
  await expect(page.getByTestId('quest-map')).toBeVisible();
}

const measure = (page: Page) =>
  page.evaluate(() => {
    const r = (s: string) => document.querySelector<HTMLElement>(`[data-testid=${s}]`)!.getBoundingClientRect();
    const p = document.querySelector<HTMLElement>('.qb-panel')!;
    const list = document.querySelector<HTMLElement>('[data-testid=quest-list]')!;
    const small = [...document.querySelectorAll<HTMLElement>('[data-testid=quest-doors] button, [data-testid=quest-board-close], [data-testid=trial-go]')]
      .map((b) => b.getBoundingClientRect())
      .filter((q) => q.width < 44 || q.height < 44).length;
    const doors = r('quest-doors'), map = r('quest-map'), lst = r('quest-list'), pn = p.getBoundingClientRect();
    return {
      order: doors.x < map.x && map.x < lst.x,
      mapRatio: map.width / pn.width,
      sh: p.scrollHeight, ch: p.clientHeight,
      listOverflow: getComputedStyle(list).overflowY,
      listScrolls: list.scrollHeight > list.clientHeight,
      mapScrolls: (() => { const e = document.querySelector<HTMLElement>('[data-testid=quest-map]')!; return e.scrollHeight > e.clientHeight + 1; })(),
      doorsScrolls: (() => { const e = document.querySelector<HTMLElement>('[data-testid=quest-doors]')!; return e.scrollHeight > e.clientHeight + 1; })(),
      canvasOver: (() => { const c = document.querySelector<HTMLElement>('[data-testid=quest-map] canvas')!; return c.scrollWidth - (c.parentElement as HTMLElement).clientWidth; })(),
      doorTrunc: [...document.querySelectorAll<HTMLElement>('[data-testid=quest-doors] .qb-dtx b')].filter((b) => b.scrollHeight > b.clientHeight + 1).length,
      doorLabels: [...document.querySelectorAll<HTMLElement>('[data-testid^=quest-door-]:not([data-testid=quest-door-go])')].map((b) => ({ a: b.getAttribute('aria-label') ?? '', n: b.querySelector('b')!.textContent ?? '' })),
      small, bottom: pn.bottom, right: pn.right, ov: document.documentElement.scrollHeight - innerHeight,
    };
  });

for (const { w, h, sa } of SIZES) {
  test.describe(`US-093-2 ${w}x${h}${sa ? ' sa ' + sa : ''}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    test('bản thật: 3 cột, nút ≥ 44, thẻ 4 ô, thưởng khớp dữ liệu, đổi màn', async ({ page }) => {
      test.setTimeout(150_000);
      await newGameByKeyboard(page, 'Bo', sa ? { query: `&sa=${sa}` } : {});
      await openReal(page);
      const m = await measure(page);
      expect(m.order, 'AC-E1-4-1 TRÁI < GIỮA < PHẢI').toBe(true);
      expect(m.mapRatio, 'AC-E1-4-1 map ≥ 40 % panel').toBeGreaterThanOrEqual(0.4);
      expect(m.sh, 'AC-E1-4-2 không cuộn').toBeLessThanOrEqual(m.ch + 1);
      expect(m.small, 'AC-E1-4-3 nút ≥ 44').toBe(0);
      expect(m.ov).toBeLessThanOrEqual(1);
      expect(m.canvasOver, 'canvas vừa cột GIỮA').toBeLessThanOrEqual(0);
      expect(m.doorTrunc, 'AC-E1-4-12 tên cửa hiện đủ').toBe(0);
      for (const d of m.doorLabels) expect(d.a, 'AC-E1-4-12 aria-label có tên vùng').toContain(d.n);
      expect(m.bottom).toBeLessThanOrEqual(h - (sa ? 21 : 0) + 1);
      const goBox = await page.getByTestId('quest-door-go').boundingBox();
      expect(goBox!.width).toBeGreaterThanOrEqual(44);
      expect(goBox!.height).toBeGreaterThanOrEqual(44);
      const card = page.getByTestId('quest-story').first();
      for (const id of ['quest-where', 'quest-giver', 'quest-reward', 'quest-steps']) await expect(card.getByTestId(id), `AC-E1-4-4 ${id}`).toBeVisible();
      const withIcon = await card.evaluate((el) => ['quest-where', 'quest-giver', 'quest-reward'].filter((id) => {
        const f = el.querySelector(`[data-testid=${id}]`)!.firstElementChild as HTMLElement | null;
        return !!f && (f.tagName === 'IMG' || f.getAttribute('aria-hidden') === 'true');
      }).length);
      expect(withIcon).toBeGreaterThanOrEqual(3);
      // AC-E1-4-6/7 trên dữ liệu thật của MQ01-01.
      const exp = await page.evaluate(() => {
        const a = window.__mca!.app;
        const q = a.content.storyById.get('MQ01-01')!;
        return { giver: a.content.story.npcs[q.giver]!.name, region: a.content.regionById.get(q.region)!.name, exp: q.exp, gold: q.gold };
      });
      await expect(card.getByTestId('quest-giver')).toHaveText(new RegExp(exp.giver));
      await expect(card.getByTestId('quest-where')).toContainText(exp.region);
      const rw = (await card.getByTestId('quest-reward').innerText()).replace(/\s+/g, ' ');
      expect(rw).toContain(String(exp.exp));
      expect(rw).toContain(String(exp.gold));
      expect(rw).not.toContain('EXP');
      expect(rw).not.toContain('mở khóa');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/after-real-${w}x${h}${sa ? '-sa21' : ''}.png` });
      // AC-E1-4-8 đổi màn như 0.9.2.
      await page.locator('[data-testid^=quest-door-crystal_mine]').tap();
      await page.getByTestId('quest-door-go').tap();
      await page.waitForFunction(() => (window.__mca!.app.store.get().levelId ?? '').startsWith('gen:crystal_mine:'), null, { timeout: 20_000 });
      await expect(page.getByTestId('quest-board')).toHaveCount(0);
    });

    test('dữ liệu giả: 12 nhiệm vụ cuộn trong cột, không thưởng thì ẩn, tên dài 2 dòng, thẻ Thử Luyện giữ bản đồ, giảm chuyển động', async ({ page }) => {
      test.setTimeout(150_000);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await newGameByKeyboard(page, 'Bo', sa ? { query: `&sa=${sa}` } : {});
      await openSynthetic(page, 12, false);
      const m = await measure(page);
      expect(m.sh, 'AC-E1-4-2').toBeLessThanOrEqual(m.ch + 1);
      expect(m.listOverflow).toBe('auto');
      expect(m.listScrolls, 'AC-E1-4-2 cột PHẢI cuộn được').toBe(true);
      expect(m.mapScrolls || m.doorsScrolls, 'AC-E1-4-2 TRÁI và GIỮA không cuộn').toBe(false);
      expect(m.small).toBe(0);
      const card = page.getByTestId('quest-story').first();
      await expect(card.getByTestId('quest-reward'), 'AC-E1-4-5').toHaveCount(0);
      await expect(card.getByTestId('quest-where')).toBeVisible();
      await expect(card.getByTestId('quest-steps')).toBeVisible();
      // AC-E1-4-11: tên tối đa 2 dòng, không tràn thẻ.
      const nm = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.qb-name')].slice(0, 2).map((e) => {
        const lh = parseFloat(getComputedStyle(e).lineHeight) || 19;
        const story = e.closest('.qb-story')!.getBoundingClientRect();
        const r = e.getBoundingClientRect();
        return { lines: Math.round(r.height / lh), inside: r.right <= story.right + 1, wsp: getComputedStyle(e).wordBreak };
      }));
      for (const x of nm) {
        expect(x.lines).toBeLessThanOrEqual(2);
        expect(x.inside).toBe(true);
        expect(x.wsp).not.toBe('break-all');
      }
      // AC-E1-4-10: không animation / transition trên bảng.
      const mo = await page.evaluate(() => {
        const p = document.querySelector<HTMLElement>('.qb-panel')!;
        const cs = getComputedStyle(p);
        return { an: cs.animationName, tr: cs.transitionDuration };
      });
      expect(mo.an).toBe('none');
      expect(parseFloat(mo.tr)).toBe(0);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/after-synth-${w}x${h}${sa ? '-sa21' : ''}.png` });
      // AC-E1-4-9: chọn thẻ Thử Luyện → bản đồ giữ nguyên, thẻ ở cột PHẢI, trial-go ≥ 44.
      const before = await page.evaluate(() => document.querySelector<HTMLCanvasElement>('[data-testid=quest-map] canvas')!.toDataURL());
      await page.getByTestId('trial-x-1').scrollIntoViewIfNeeded();
      await page.getByTestId('trial-x-1').tap();
      await expect(page.getByTestId('trial-card')).toBeVisible();
      const after = await page.evaluate(() => {
        const c = document.querySelector<HTMLCanvasElement>('[data-testid=quest-map] canvas')!;
        const inList = !!document.querySelector('[data-testid=quest-list] [data-testid=trial-card]');
        const go = document.querySelector<HTMLElement>('[data-testid=trial-go]')!.getBoundingClientRect();
        return { url: c.toDataURL(), inList, gw: go.width, gh: go.height };
      });
      expect(after.url).toBe(before);
      expect(after.inList).toBe(true);
      expect(after.gw).toBeGreaterThanOrEqual(44);
      expect(after.gh).toBeGreaterThanOrEqual(44);
      const m2 = await measure(page);
      expect(m2.sh).toBeLessThanOrEqual(m2.ch + 1);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/after-trial-${w}x${h}${sa ? '-sa21' : ''}.png` });
    });
  });
}
