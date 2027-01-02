import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251228-245 đợt 2: chụp từng màn UR-04..07, 16..21, 23..29 (UI-REVIEW-IP14PM) ở 932×430 và 667×375.
// UR_OUT=Docs/qa/k245-ur/before|after
const OUT = process.env.UR_OUT ?? 'Docs/qa/k245-ur/after';
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { id: '932', w: 932, h: 430, sa: '0,59,21,59' },
  { id: '667', w: 667, h: 375, sa: '0,0,0,0' },
] as const;
type Size = (typeof SIZES)[number];

async function boot(page: Page, size: Size, opts: { register?: boolean } = {}) {
  await page.setViewportSize({ width: size.w, height: size.h });
  await page.addInitScript((ids) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto(`/?res=1&sa=${size.sa}`);
  await expect(page.getByTestId('register-name')).toBeVisible();
  if (opts.register) return;
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Bao');
  await submitCreate(page);
  await waitForMaze(page);
  await page.evaluate(async () => {
    const a = window.__mca!.app;
    for (let i = 0; i < 8; i++) await a.service.dispatch({ type: 'reward.claim', charId: a.store.get().charId!, requestId: `ur-${i}`, source: { kind: 'boss', key: `run:ur-${i}`, bossId: 'moss_bear', regionId: 'forest', level: 1 } } as never);
    a.updateSettings({ cheats: true } as never);
    await a.runCheat('level 30');
    a.store.set({ toasts: [] } as never);
  });
}
const shot = async (page: Page, size: Size, name: string) => {
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${OUT}/${size.id}-${name}.png` });
};
const base = (page: Page, tab: string) => page.evaluate((t) => window.__mca!.app.openBase(window.__mca!.app.store.get().charId!, t as never), tab);

/** Không có phần tử nào (trong gốc) tràn mép phải gốc, không cuộn dọc cả trang. */
async function noOverflow(page: Page, rootSel: string, size: Size) {
  const bad = await page.evaluate(
    ([sel, w, h]) => {
      const root = document.querySelector(sel as string) as HTMLElement | null;
      if (!root) return ['không thấy gốc ' + sel];
      const out: string[] = [];
      for (const el of Array.from(root.querySelectorAll<HTMLElement>('*'))) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.position === 'fixed') continue;
        if (el.scrollWidth > el.clientWidth + 2 && cs.overflowX === 'visible' && el.clientWidth > 0 && el.children.length === 0 && el.textContent) out.push(`${el.className || el.tagName}: chữ tràn ngang ${el.scrollWidth}>${el.clientWidth}`);
      }
      if (document.scrollingElement!.scrollHeight > (h as number) + 1) out.push('trang cuộn dọc');
      void w;
      return out;
    },
    [rootSel, size.w, size.h] as const,
  );
  expect(bad, bad.join(' | ')).toEqual([]);
}

const noVScroll = (page: Page, size: Size) => page.evaluate((h) => document.scrollingElement!.scrollHeight <= h + 1, size.h).then((ok) => expect(ok, 'không cuộn dọc cả trang').toBe(true));
/** Mọi nút thấy được trong gốc cao ≥ 44 px (trừ ô ẩn). */
async function btn44(page: Page, root: string, ids?: string[]) {
  const small = await page.evaluate(
    ([r, only]) =>
      Array.from(document.querySelectorAll<HTMLElement>(`${r} button, ${r} [role=tab]`))
        .filter((e) => e.offsetParent && (!only || only.includes(e.getAttribute('data-testid') ?? '')))
        .map((e) => ({ t: e.getAttribute('data-testid') ?? e.textContent?.trim().slice(0, 14), h: e.getBoundingClientRect().height }))
        .filter((x) => x.h < 43.5),
    [root, ids ?? null] as const,
  );
  expect(small, 'nút < 44 px').toEqual([]);
}

for (const size of SIZES) {
  test(`UR-04..07 chi tiết đồ + búp bê · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => window.__mca!.app.openBag());
    await expect(page.getByTestId('base-close')).toBeVisible();
    // UR-06: mũi tên thấy được và nằm trong ô đồ. Đo TRƯỚC khi bấm: ở màn cao ≤ 500 px tấm chi tiết thay chỗ lưới (K-251231-900).
    await page.evaluate(async () => { // DR-11: chỉ còn ▲ → phát thêm một món mạnh hơn hẳn để có mũi tên mà đo
      const app = window.__mca!.app;
      const t = [...app.content.itemTemplates.values()].find((x) => !x.craftOnly && x.slot === 'boots' && x.minLevel <= 1)!;
      await app.cmd('dev.grant', { items: [{ templateId: t.id, level: 1, rarity: 'legendary' }] });
      app.bump();
    });
    await expect(page.locator('.bag-item .pw').first()).toBeVisible();
    const pw = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('.bag-item .pw')).map((e) => { const a = e.getBoundingClientRect(); const b = e.parentElement!.getBoundingClientRect(); return a.width > 0 && a.height > 0 && a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom; }),
    );
    expect(pw.length).toBeGreaterThan(0);
    expect(pw.every(Boolean), 'mũi tên trong ô').toBe(true);
    await page.locator('.bag-item').first().click();
    await shot(page, size, 'ur04-07-detail');
    await noOverflow(page, '[data-testid=base-close]', size);
    // UR-04: dấu so là icon (không còn ký tự ▲▼), số tabular, icon không bị kéo dãn.
    const st = await page.evaluate(() => {
      const lis = Array.from(document.querySelectorAll<HTMLElement>('.detail .stats-list li'));
      return {
        n: lis.length,
        chars: lis.some((l) => /[▲▼]/.test(l.textContent ?? '')),
        rights: lis.map((l) => `${Math.round(l.getBoundingClientRect().left)}:${Math.round(l.querySelector('b')!.getBoundingClientRect().right)}`),
        iconW: Array.from(document.querySelectorAll<HTMLElement>('.detail .stats-list li em .icon')).map((e) => e.getBoundingClientRect().width),
        tab: getComputedStyle(lis[0]!.querySelector('b')!).fontVariantNumeric,
      };
    });
    expect(st.n).toBeGreaterThan(0);
    expect(st.chars).toBe(false);
    for (const w of st.iconW) expect(w).toBeLessThanOrEqual(14);
    expect(st.tab).toContain('tabular-nums');
    // UR-05: dòng chỉ số tổng không tràn mép cột.
    const ds = await page.evaluate(() => {
      const ul = document.querySelector('.doll-stats') as HTMLElement;
      const u = ul.getBoundingClientRect();
      return { over: (Array.from(ul.children) as HTMLElement[]).filter((c) => c.offsetParent).some((c) => c.getBoundingClientRect().right > u.right + 1 || c.getBoundingClientRect().left < u.left - 1), sw: ul.scrollWidth <= ul.clientWidth + 1 };
    });
    expect(ds.over, 'chỉ số tổng không tràn').toBe(false);
    expect(ds.sw).toBe(true);
    await noVScroll(page, size);
  });
  test(`UR-16 cửa hàng · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await base(page, 'shop');
    await shot(page, size, 'ur16-shop');
    await page.locator('[data-testid=shop-offers] > *').first().click().catch(() => undefined);
    await shot(page, size, 'ur16-shop-detail');
    const sh = await page.evaluate(() => ({
      lone: Array.from(document.querySelectorAll('[data-testid=shop-offers] .item-line small')).some((e) => /◆/.test(e.textContent ?? '')),
    }));
    expect(sh.lone, 'không còn ◆ lẻ trong thẻ hàng').toBe(false);
    await noVScroll(page, size);
  });
  test(`UR-17 tạm dừng · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => window.__mca!.app.pause());
    await shot(page, size, 'ur17-pause');
    await expect(page.getByTestId('switch-player')).toHaveText('Đổi người');
    await expect(page.getByTestId('switch-player')).toHaveAccessibleName('Đổi người chơi');
    const ex = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('[data-testid=pause-bar] button:not([data-testid=resume])')).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
    expect(ex.length).toBeGreaterThanOrEqual(2);
    expect(new Set(ex.map((x) => x.join('x'))).size, 'hàng icon cùng cỡ ' + JSON.stringify(ex)).toBe(1);
    const hs = await page.evaluate(() => ['replay-coach', 'read-aloud-toggle'].map((id) => Math.round(document.querySelector(`[data-testid=${id}]`)!.getBoundingClientRect().height)));
    expect(new Set(hs).size, 'Học chơi và Đọc to cùng cao ' + hs).toBe(1);
    await btn44(page, '[data-testid=pause-bar]');
    await noVScroll(page, size);
  });
  test(`UR-18 cài đặt · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => window.__mca!.app.openSettings());
    await shot(page, size, 'ur18-settings');
    const lab = await page.evaluate(() => Array.from(document.querySelectorAll('.setting .grow')).map((e) => (e.textContent ?? '').replace(/^[^\p{L}]+/u, '').trim()));
    expect(new Set(lab).size, 'nhãn không trùng: ' + lab.join(' | ')).toBe(lab.length);
    await expect(page.getByTestId('settings-id')).toContainText('Mã của bé');
    await expect(page.getByTestId('settings-id-speak')).toContainText('Đọc mã');
    await noVScroll(page, size);
  });
  test(`UR-19 hành trình · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => window.__mca!.app.openJourneys());
    await shot(page, size, 'ur19-journeys');
    // Lượt cốt truyện dở ở Rừng: thẻ lớn của vùng KHÁC không được thành "Chơi tiếp".
    await page.evaluate(`window.__mca.app.runCheat('movung')`);
    await page.evaluate(`(() => { const a = window.__mca.app; const q = [...a.content.storyById.values()].find((x) => x.region === 'forest' && x.kind === 'main'); void a.play(a.store.get().charId, a.storyLevelId(q)); })()`);
    await waitForMaze(page);
    // Điều kiện thật: lượt cốt truyện dở đã được ghi nhận (màn `|s=<story>`), không đoán bằng thời gian — tải cao thì app.play còn đang dựng màn.
    await expect.poll(() => page.evaluate(() => { const a = window.__mca!.app; return a.activeMaze(a.store.get().charId!)?.levelId ?? ''; }), { timeout: 30_000, message: 'lượt cốt truyện đã dở' }).toContain('|s=');
    await page.evaluate(() => window.__mca!.app.openJourneys('crystal_mine'));
    await expect(page.getByTestId('journey-next')).toBeVisible();
    await shot(page, size, 'ur19-other-region');
    expect(await page.getByTestId('journey-next').getAttribute('data-kind')).not.toBe('resume');
    await page.evaluate(() => window.__mca!.app.openJourneys('forest'));
    await expect(page.getByTestId('journey-next')).toHaveAttribute('data-kind', 'resume');
  });
  test(`UR-20 thắng · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; void window.__mca.app.completeLevel(); })()`);
    await page.waitForTimeout(800);
    await shot(page, size, 'ur20-victory');
    await expect(page.locator('.vic-ask')).toHaveCount(0);
    await expect(page.getByTestId('victory-map')).toContainText('Màn 1', { timeout: 60_000 }); // thắng xong ghi lưu 4 lượt nối tiếp: máy vẽ bằng phần mềm mất ~12 giây
    const ey = await page.evaluate(() => { const e = document.querySelector('.vic-eyebrow')!; return { small: e.querySelector('small')!.textContent, where: (e.querySelector('.vic-where') as HTMLElement).getBoundingClientRect().height, chipTop: (e.querySelector('.vic-badge') as HTMLElement).getBoundingClientRect().top }; });
    expect(ey.small).toBe('Hoàn thành');
    const pg = await page.evaluate(() => { const p = document.querySelector('.vic-prog'); const st = document.querySelector('.vic-stage'); return p && st ? p.getBoundingClientRect().height < 24 : true; });
    expect(pg, '📜 n/m một dòng').toBe(true);
    await btn44(page, '[data-testid=victory]');
    await noVScroll(page, size);
  });
  test(`UR-21 pet · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await base(page, 'pet');
    await shot(page, size, 'ur21-pet');
    const pt = await page.locator('.pet-side').innerText();
    expect(pt).not.toContain('PET');
    expect(pt).toContain('nhiệm vụ Pet');
    await noVScroll(page, size);
  });
  test(`UR-23 trạm NPC · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => window.__mca!.app.openStation('bear'));
    await shot(page, size, 'ur23-station');
    const stn = await page.getByTestId('station').innerText();
    expect(stn).not.toContain('🪙');
    await expect(page.locator('[data-testid^=station-story-] small .icon').first()).toBeVisible();
    await noVScroll(page, size);
  });
  test(`UR-24 cẩm nang tranh · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => window.__mca!.app.openHelp());
    await page.getByTestId('help-tab-pics').click();
    await shot(page, size, 'ur24-help-pics');
    const hp = await page.evaluate(() => { const t = document.querySelector('.help-pic-title')!; const g = document.querySelector('.help-gallery')!; const cs = getComputedStyle(t); return { clamp: cs.webkitLineClamp, mask: getComputedStyle(g).maskImage !== 'none' && getComputedStyle(g).maskImage !== '' }; });
    expect(hp.clamp).toBe('2');
    expect(hp.mask, 'bóng mờ mép cuộn ngang').toBe(true);
    await noVScroll(page, size);
  });
  test(`UR-25 sưu tập · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await base(page, 'collection');
    await shot(page, size, 'ur25-collection');
    await expect(page.locator('[data-testid=coll-sum] .coll-prog')).toHaveCount(0);
    await btn44(page, '[data-testid=collection]');
    await noVScroll(page, size);
  });
  test(`UR-26 nhãn NPC làng · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => void window.__mca!.app.play(window.__mca!.app.store.get().charId!, 'village' as never));
    await page.waitForTimeout(1500);
    await shot(page, size, 'ur26-npc-labels');
  });
  test(`UR-27 đăng ký · ${size.id}`, async ({ page }) => {
    await boot(page, size, { register: true });
    await shot(page, size, 'ur27-register');
    await expect(page.getByTestId('register-name')).toBeInViewport(); // nhãn trên ô tên đã bỏ: không còn khoảng cách nhãn để đo
    await noVScroll(page, size);
  });
  test(`UR-28 góc phụ huynh · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => { window.__mca!.app.pause(); window.__mca!.app.openParent(); });
    await shot(page, size, 'ur28-parent');
    await expect(page.getByTestId('parent-answer')).toHaveText('');
  });
  test(`UR-29 xưởng khoá · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await base(page, 'craft');
    await shot(page, size, 'ur29-craft');
    await expect(page.getByTestId('craft-go-journey')).not.toContainText('➜');
    await btn44(page, '[data-testid=craft-go-journey]');
    await noVScroll(page, size);
  });
}
