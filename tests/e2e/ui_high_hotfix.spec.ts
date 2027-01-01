import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// Hotfix 0.7.3 (K-251227-149): lỗi giao diện NẶNG của Docs/design/UI-REVIEW-IP14PM.md trên 932×430 (iPhone 14 Pro Max ngang) + 667×375.
// Mỗi ca: không chồng lấn (boundingBox), nút ≥ 44 px, không cuộn dọc. Ảnh: UIHF_OUT (mặc định Docs/qa/ui-high-hotfix/after).
const OUT = process.env.UIHF_OUT ?? 'Docs/qa/ui-high-hotfix/after';
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { id: '932', w: 932, h: 430, sa: '0,59,21,59' },
  { id: '667', w: 667, h: 375, sa: '0,0,0,0' },
] as const;
type Size = (typeof SIZES)[number];

async function boot(page: Page, size: Size, opts: { tutorials?: boolean } = {}) {
  await page.setViewportSize({ width: size.w, height: size.h });
  await page.addInitScript((ids) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, opts.tutorials ? [] : ALL_TUTORIALS);
  await page.goto(`/?res=1&sa=${size.sa}`);
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Bao');
  await submitCreate(page);
  await waitForMaze(page);
  await page.waitForTimeout(500);
}
const shot = (page: Page, size: Size, name: string) => page.screenshot({ path: `${OUT}/${size.id}-${name}.png` });
const noVScroll = (page: Page) => page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight + 1);
type R = { x: number; y: number; r: number; b: number };
const hit = (a: R, b: R) => Math.min(a.r, b.r) - Math.max(a.x, b.x) > 1 && Math.min(a.b, b.b) - Math.max(a.y, b.y) > 1;
const rects = (page: Page, sel: string): Promise<(R & { w: number; h: number; t: string })[]> =>
  page.evaluate((s) => [...document.querySelectorAll<HTMLElement>(s)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== 'hidden'; }).map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, t: (e.textContent ?? '').trim().slice(0, 20) }; }), sel);

for (const size of SIZES) {
  test.describe(`${size.id}`, () => {
    test(`UR-01/02/03 khung chi tiết đồ: đủ chỉ số, chữ đều, 4 nút cùng cỡ · ${size.id}`, async ({ page }) => {
      await boot(page, size);
      await page.evaluate(() => window.__mca!.app.openBag());
      await expect(page.getByTestId('base-close')).toBeVisible();
      await page.evaluate(async () => {
        const a = window.__mca!.app;
        for (let i = 0; i < 10; i++) await a.service.dispatch({ type: 'reward.claim', charId: a.store.get().charId!, requestId: `uh-${i}`, source: { kind: 'boss', key: `run:uh-${i}`, bossId: 'moss_bear', regionId: 'forest', level: 1 } } as never);
        a.store.set({ toasts: [] } as never);
      });
      await page.waitForTimeout(300);
      const n = Math.min(await page.getByTestId('bag-item').count(), 12);
      expect(n).toBeGreaterThan(0);
      let best = { i: 0, rows: -1 };
      for (let i = 0; i < n; i++) {
        await page.getByTestId('bag-item').nth(i).dispatchEvent('click');
        const rows = await page.locator('[data-testid=detail-pane] .stats-list li').count();
        if (rows > best.rows) best = { i, rows };
        // 667: tấm chi tiết che danh sách → quay lại (◀) trước khi chọn món kế
        if (await page.getByTestId('detail-back').isVisible().catch(() => false)) await page.getByTestId('detail-back').dispatchEvent('click');
      }
      await page.getByTestId('bag-item').nth(best.i).dispatchEvent('click');
      await expect(page.getByTestId('detail-pane')).toBeVisible();
      await page.waitForTimeout(300);
      await shot(page, size, 'ur01-detail');
      expect(best.rows).toBeGreaterThanOrEqual(3);
      const m = await page.evaluate(() => {
        const d = document.querySelector<HTMLElement>('[data-testid=detail-pane] .detail')!;
        const fs = (s: string) => parseFloat(getComputedStyle(d.querySelector(s)!).fontSize);
        const btns = [...d.querySelectorAll<HTMLElement>('.actions .btn')].map((b) => { const r = b.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, h: r.height, w: r.width, over: b.scrollWidth > b.clientWidth + 1 }; });
        return { scroll: d.querySelector('.stats-list')!.getBoundingClientRect().bottom - d.querySelector('.actions')!.getBoundingClientRect().top, head: d.querySelector('.detail-head')!.getBoundingClientRect().height, h3: fs('h3'), rarity: fs('.rarity'), btns };
      });
      // 0.8.0+ thêm thẻ bộ + khung so sánh dưới chỉ số → khung được cuộn cho phần phụ; chỉ số phải thấy đủ khi chưa cuộn (đáy bảng chỉ số ≤ đỉnh dải nút)
      expect(m.scroll, 'bảng chỉ số thấy đủ, không bị dải nút che').toBeLessThanOrEqual(1);
      expect(m.head).toBeLessThanOrEqual(96);
      expect(m.h3).toBeLessThanOrEqual(16.5);
      expect(m.rarity).toBeLessThanOrEqual(12.5);
      expect(m.btns.length).toBeGreaterThanOrEqual(3);
      for (const b of m.btns) { expect(b.h, 'nút ≥ 44').toBeGreaterThanOrEqual(43.5); expect(b.h, 'nút 1 dòng, cùng cỡ').toBeLessThanOrEqual(46); expect(b.over, 'chữ nút không tràn').toBe(false); }
      for (let i = 0; i < m.btns.length; i++) for (let j = i + 1; j < m.btns.length; j++) expect(hit(m.btns[i]!, m.btns[j]!)).toBe(false);
      expect(await noVScroll(page)).toBe(true);
    });

    test(`UR-08 Sách chiêu: gợi ý không bị ô khoá đè, nhãn khoá nằm trong ô · ${size.id}`, async ({ page }) => {
      await boot(page, size);
      await page.evaluate(async () => {
        const a = window.__mca!.app;
        await a.service.dispatch({ type: 'dev.grant', charId: a.store.get().charId!, requestId: crypto.randomUUID(), exp: 400_000 } as never);
        a.store.set({ toasts: [] } as never);
      });
      await page.evaluate(() => window.__mca!.app.openBag());
      await page.getByTestId('bag-groups').getByRole('button', { name: /Sách/ }).click();
      await expect(page.getByTestId('kit-hint')).toBeVisible();
      await page.waitForTimeout(300);
      await shot(page, size, 'ur08-kit');
      const hint = (await rects(page, '[data-testid=kit-hint]'))[0]!;
      for (const c of await rects(page, '.kit-skill, .kit-slot')) expect(hit(hint, c), `gợi ý × ${c.t}`).toBe(false);
      const bad = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.kit-skill')].flatMap((k) => { const kr = k.getBoundingClientRect(); return [...k.querySelectorAll('i')].filter((i) => { const r = i.getBoundingClientRect(); return r.top < kr.top - 1 || r.bottom > kr.bottom + 1 || r.left < kr.left - 1 || r.right > kr.right + 1; }).map((i) => i.textContent); }));
      expect(bad).toEqual([]);
      for (const c of await rects(page, '.kit-skill, .kit-slot')) expect(Math.min(c.w, c.h)).toBeGreaterThanOrEqual(43.5);
    });

    test(`UR-11 HUD: số vàng 6 chữ số không đè chìa, nhãn Lv N gối mép dưới vòng chân dung · ${size.id}`, async ({ page }) => {
      await boot(page, size);
      await page.evaluate(async () => {
        const a = window.__mca!.app;
        await a.service.dispatch({ type: 'dev.grant', charId: a.store.get().charId!, requestId: crypto.randomUUID(), exp: 400_000, gold: 123_456 } as never);
        a.store.set({ toasts: [] } as never);
      });
      await page.waitForTimeout(900);
      await shot(page, size, 'ur11-hud');
      const m = await page.evaluate(() => {
        const h = window.__mca!.hud() as any;
        const gb = h.goldText.getBounds();
        let key: any = null; let cap: any = null; let ring: any = null;
        for (const o of h.children.list as any[]) if (o.type === 'Container') for (const c of o.list) {
          if (c.type === 'Image' && (c.name === 'hud-key' || c.frame?.name?.startsWith('key_leaf'))) key = c.getBounds();
          if (c.type === 'Text' && /^Lv \d+$/.test(c.text)) cap = c.getBounds();
          if (c.type === 'Arc' && c.radius === 32) ring = c.getBounds();
        }
        return { goldR: gb.right, keyL: key?.x, capC: cap ? cap.y + cap.height / 2 : undefined, ringC: ring ? ring.y + ring.height / 2 : undefined };
      });
      expect(m.keyL, 'tìm thấy icon chìa').toBeGreaterThan(0);
      expect(m.goldR).toBeLessThanOrEqual(m.keyL - 2);
      expect(m.capC, 'thấy nhãn Lv N').toBeDefined();
      expect(m.capC, 'nhãn Lv N nằm dưới tâm vòng chân dung (0.7.6: thay nhãn CẤP)').toBeGreaterThan(m.ringC!);
    });

    test(`UR-12 nút chiêu cảm ứng: các vòng cách nhau ≥ 5 px, ≥ 44 px · ${size.id}`, async ({ page }) => {
      await boot(page, size);
      await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'on' } as never));
      await page.waitForTimeout(800);
      await shot(page, size, 'ur12-touch');
      const m = await page.evaluate(() => {
        const c = [...document.querySelectorAll<HTMLElement>('.touch-controls .tb')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const r = e.getBoundingClientRect(); return { n: (e.querySelector('.tb-key')?.textContent ?? '') + e.className.slice(3, 12), cx: r.left + r.width / 2, cy: r.top + r.height / 2, r: r.width / 2, w: r.width, h: r.height, off: r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight }; });
        const gaps: string[] = [];
        for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const g = Math.hypot(c[i]!.cx - c[j]!.cx, c[i]!.cy - c[j]!.cy) - c[i]!.r - c[j]!.r; if (g < 5) gaps.push(`${c[i]!.n} x ${c[j]!.n} ${g.toFixed(1)}`); }
        return { gaps, small: c.filter((x) => x.w < 43.5).map((x) => x.n), off: c.filter((x) => x.off).map((x) => x.n), count: c.length };
      });
      expect(m.count).toBeGreaterThanOrEqual(6);
      expect(m.gaps).toEqual([]);
      expect(m.small).toEqual([]);
      expect(m.off).toEqual([]);
    });

    test(`UR-13 màn thắng: thông báo không che nút, chỉ hiện 1 cái · ${size.id}`, async ({ page }) => {
      await boot(page, size);
      await page.evaluate(() => {
        const a = window.__mca!.app;
        a.store.set({ screen: 'victory', summary: { levelName: 'Rừng Đom Đóm 1', timeMs: 184_000, exp: 1250, gold: 340, defeated: 17, chests: 3, rescues: 1 } } as never);
        for (let i = 0; i < 4; i++) a.toast('Đai Lõi Sương Mù · Cấp 22', 'reward');
      });
      await expect(page.getByTestId('victory')).toBeVisible();
      await page.waitForTimeout(400);
      await shot(page, size, 'ur13-victory');
      const toasts = await rects(page, '.toast');
      expect(toasts.length).toBe(1);
      for (const b of await rects(page, '[data-testid=victory] button, [data-testid=victory] .stats > div')) expect(hit(toasts[0]!, b), `toast × ${b.t}`).toBe(false);
      for (const b of await rects(page, '[data-testid=victory] button')) expect(Math.min(b.w, b.h)).toBeGreaterThanOrEqual(43.5);
      expect(await noVScroll(page)).toBe(true);
    });

    test(`UR-14 thẻ hướng dẫn: chữ không chạy vào nút ✖ · ${size.id}`, async ({ page }) => {
      await boot(page, size, { tutorials: true });
      for (const id of ['skillK', 'pet', 'shop']) {
        await page.evaluate((t) => window.__mca!.app.store.set({ tutorial: t } as never), id);
        await expect(page.getByTestId('tutorial-card')).toBeVisible();
        await page.waitForTimeout(400);
        if (id === 'skillK') await shot(page, size, 'ur14-tutorial');
        const m = await page.evaluate(() => {
          const x = document.querySelector<HTMLElement>('[data-testid=tutorial-close]')!.getBoundingClientRect();
          const texts = [...document.querySelectorAll<HTMLElement>('.panel.tutorial h2, .panel.tutorial .tut-short')].flatMap((e) => { const rg = document.createRange(); rg.selectNodeContents(e); return [...rg.getClientRects()].map((r) => ({ x: r.left, y: r.top, r: r.right, b: r.bottom })); });
          const card = document.querySelector<HTMLElement>('[data-testid=tutorial-card]')!.getBoundingClientRect();
          return { x: { x: x.left, y: x.top, r: x.right, b: x.bottom }, w: x.width, h: x.height, texts, inView: card.top >= 0 && card.bottom <= innerHeight && card.left >= 0 && card.right <= innerWidth };
        });
        expect(m.texts.length).toBeGreaterThan(0);
        for (const t of m.texts) expect(hit(t, m.x), `${id}: chữ × ✖`).toBe(false);
        expect(Math.min(m.w, m.h)).toBeGreaterThanOrEqual(43.5);
        expect(m.inView).toBe(true);
      }
    });

    test(`UR-15 thẻ người chơi: vòng chọn bao cả thẻ, không cắt dòng phụ; Xóa trong thẻ · ${size.id}`, async ({ page }) => {
      await boot(page, size);
      await page.evaluate(() => window.__mca!.app.quitToTitle());
      await expect(page.getByTestId('new-player')).toBeVisible();
      await page.getByTestId('continue').first().focus();
      await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
      await page.getByTestId('continue').first().focus();
      await page.waitForTimeout(300);
      await shot(page, size, 'ur15-accounts');
      const m = await page.evaluate(() => {
        const card = document.querySelector<HTMLElement>('.account')!;
        const main = card.querySelector<HTMLElement>('.account-main')!;
        const cs = getComputedStyle(main);
        const info = [...card.querySelectorAll('.account-info span')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom }; });
        const del = card.querySelector('.account-del')!.getBoundingClientRect();
        const cr = card.getBoundingClientRect();
        return { outline: cs.outlineStyle === 'none' || parseFloat(cs.outlineWidth) === 0, ring: getComputedStyle(card).boxShadow, info, del: { x: del.left, y: del.top, r: del.right, b: del.bottom, w: del.width, h: del.height }, card: { x: cr.left, y: cr.top, r: cr.right, b: cr.bottom } };
      });
      expect(m.outline, 'nút tên không tự vẽ vòng trong').toBe(true);
      expect(m.ring).not.toBe('none');
      for (const i of m.info) expect(hit(i, m.del), 'Xóa × dòng phụ').toBe(false);
      expect(m.del.x).toBeGreaterThanOrEqual(m.card.x);
      expect(m.del.r).toBeLessThanOrEqual(m.card.r);
      expect(m.del.h).toBeGreaterThanOrEqual(28);
    });

    test(`Chip 🔄 không đè nút ◀ trong panel con của Hành trình · ${size.id}`, async ({ page }) => {
      await boot(page, size);
      await page.evaluate(() => window.__mca!.app.openJourneys());
      await page.waitForTimeout(400);
      await expect(page.locator('.reload-chip')).toBeVisible(); // màn Hành trình chính vẫn có chip
      for (const sub of ['journey-side', 'journey-maze']) {
        await page.getByTestId(sub).click();
        await expect(page.getByTestId('journey-sub-back')).toBeVisible();
        await page.waitForTimeout(250);
        if (sub === 'journey-side') await shot(page, size, 'chip-vs-back');
        const chip = await rects(page, '.reload-chip');
        const back = (await rects(page, '[data-testid=journey-sub-back]'))[0]!;
        for (const c of chip) expect(hit(c, back)).toBe(false);
        expect(Math.min(back.w, back.h)).toBeGreaterThanOrEqual(43.5);
        await page.getByTestId('journey-sub-back').click();
      }
    });
  });
}
