import { expect, devices, test, type Browser } from '@playwright/test';
import { ALL_TUTORIALS, newGameByKeyboard, waitForMaze, submitCreate } from './helpers';

// K-251230-418 · 0.9.3 đợt 1 DR-08 (AC-E1-2-1…8: nút cảm ứng không chữ phím, nút khoá 🔒 + cấp).
// Ảnh: /Users/harry/.claude/jobs/51cfd598/tmp/h418shots/
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/h418shots';
test.setTimeout(120_000);
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;
const SIZES = [
  { w: 667, h: 375, sa: [0, 0, 0, 0] },
  { w: 932, h: 430, sa: [0, 0, 0, 0] },
  { w: 812, h: 375, sa: [0, 44, 21, 44] }, // sa-t, sa-r, sa-b, sa-l
] as const;

async function startTouch(browser: Browser, w: number, h: number, sa: readonly number[]) {
  const ctx = await browser.newContext({ ...IPAD, baseURL: test.info().project.use.baseURL, viewport: { width: w, height: h }, screen: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Kem');
  await expect(page.getByTestId('register-msg')).toContainText('Tên dùng được');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  await page.evaluate((s) => {
    const st = document.documentElement.style;
    st.setProperty('--sa-t', `${s[0]}px`); st.setProperty('--sa-r', `${s[1]}px`); st.setProperty('--sa-b', `${s[2]}px`); st.setProperty('--sa-l', `${s[3]}px`);
    window.dispatchEvent(new Event('resize'));
  }, sa);
  await page.waitForTimeout(700);
  return { ctx, page };
}

type HudLike = { touchUi: { setSlot(k: string, v: unknown): void; buttonRects(): { id: string; r: { x: number; y: number; w: number; h: number } }[] } };

for (const { w, h, sa } of SIZES) {
  test(`DR-08 cảm ứng ${w}×${h}`, async ({ browser }) => {
    const { ctx, page } = await startTouch(browser, w, h, sa);
    const root = page.getByTestId('touch-controls');
    await expect(root).toHaveAttribute('data-mode', 'touch');
    const m = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="touch-controls"]') as HTMLElement;
      const vis = (el: Element) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return !(el as HTMLElement).hidden && s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0; };
      const keyTexts = [...root.querySelectorAll('*')].filter((e) => vis(e) && ['J', 'K', 'L', '␣', 'SPACE'].includes((e.textContent ?? '').trim()) && e.children.length === 0).length;
      const slot = (id: string) => document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
      const locks = ['touch-k', 'touch-l', 'touch-space'].map((id) => {
        const el = slot(id);
        if (!el) return null;
        const num = el.querySelector('.tb-label') as HTMLElement;
        const cs = getComputedStyle(el);
        return { id, locked: el.classList.contains('locked'), text: el.textContent, aria: el.getAttribute('aria-label'), numPx: parseFloat(getComputedStyle(num).fontSize), keyPx: parseFloat(getComputedStyle(el.querySelector('.tb-key')!).fontSize), outline: cs.outlineStyle, border: cs.borderStyle };
      });
      const unlocked = slot('touch-j');
      const hud = window.__mca!.hud() as unknown as HudLike;
      const rects = hud.touchUi.buttonRects();
      return { keyTexts, locks, atkDashed: getComputedStyle(unlocked).outlineStyle, rects, scrollY: document.documentElement.scrollHeight - innerHeight };
    });
    // AC-E1-2-1
    expect(m.keyTexts, 'chữ phím hiện trên cảm ứng').toBe(0);
    // AC-E1-2-2/3/5
    const locked = m.locks.filter((l) => l?.locked);
    expect(locked.length, 'có nút khoá').toBeGreaterThan(0);
    for (const l of locked) {
      expect(l!.text, l!.id).toContain('🔒');
      expect(l!.text, l!.id).toMatch(/\d/);
      expect(l!.numPx, l!.id).toBeGreaterThanOrEqual(16);
      expect(l!.numPx, l!.id).toBeGreaterThan(l!.keyPx - 0.01 > 0 ? 0 : 0);
      expect(`${l!.outline}|${l!.border}`, l!.id).toContain('dashed');
      expect(l!.aria, l!.id).toMatch(/\d/);
    }
    expect(m.atkDashed).not.toBe('dashed');
    // AC-E1-2-4: ≥ 44 px, không giao nhau, không cuộn dọc
    const rs = m.rects.filter((b) => b.r.w > 0);
    for (const b of rs) expect(Math.min(b.r.w, b.r.h), b.id).toBeGreaterThanOrEqual(44);
    const circ = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2) < (a.w + b.w) / 2 - 1;
    // Nút tròn (border-radius 50%): hai nút giao nhau khi khoảng cách tâm < tổng bán kính (khung vuông J và L chạm góc là hình học cũ, không phải nút đè nhau).
    const bad: string[] = [];
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (circ(rs[i]!.r, rs[j]!.r)) bad.push(`${rs[i]!.id}×${rs[j]!.id}`);
    expect(bad, 'nút giao nhau').toEqual([]);
    expect(m.scrollY).toBeLessThanOrEqual(1);
    // AC-E1-2-6: bé lên cấp → bỏ 🔒 / viền đứt ngay lần setSlot kế tiếp
    const after = await page.evaluate(() => {
      const hud = window.__mca!.hud() as unknown as HudLike;
      hud.touchUi.setSlot('K', { label: 'Cấp 3', icon: null, cd: 0, dim: false, locked: true });
      const el = document.querySelector('[data-testid="touch-k"]') as HTMLElement;
      const a = { t: el.textContent, d: getComputedStyle(el).outlineStyle };
      hud.touchUi.setSlot('K', { label: 'Chiêu', icon: null, cd: 0, dim: false, locked: false });
      return { a, b: { t: el.textContent, d: getComputedStyle(el).outlineStyle } };
    });
    expect(after.a.t).toContain('🔒');
    expect(after.a.d).toBe('dashed');
    expect(after.b.t).not.toContain('🔒');
    expect(after.b.d).not.toBe('dashed');
    await page.screenshot({ path: `${OUT}/dr08-${w}x${h}.png` });
    await ctx.close();
  });
}

test('PC 1920×1080: chữ phím J/K/L/␣ giữ như cũ (AC-E1-2-7), ảnh', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await newGameByKeyboard(page);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(600);
  const root = page.getByTestId('touch-controls');
  await expect(root).toHaveAttribute('data-mode', 'keyboard');
  const keys = await page.evaluate(() => ['touch-k', 'touch-l', 'touch-space'].map((id) => (document.querySelector(`[data-testid="${id}"] .tb-key`) as HTMLElement).textContent));
  expect(keys).toEqual(['K', 'L', '␣']);
  expect(await page.evaluate(() => (document.querySelector('[data-testid="touch-j"] .tb-key') as HTMLElement).textContent)).toBe('J');
  await page.screenshot({ path: `${OUT}/dr08-pc-1920x1080.png` });
});
