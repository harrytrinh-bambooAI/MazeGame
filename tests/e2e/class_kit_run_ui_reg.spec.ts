import { expect, test, type Page } from '@playwright/test';
import { startLanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, newGameByKeyboard, waitForMaze, submitCreate } from './helpers';

// Tiara K-251227-118 · KIT-UI-01..18 (CLASS-KIT-TC v1.00): đo từng nút trong khung cắt của cha overflow + elementFromPoint ở tâm. KHÔNG scrollIntoView.
// Ảnh: Docs/qa/class-kit-run/img-tiara. Mỗi TC in dòng `TCRES <mã> <size> <JSON>`.
const OUT = 'Docs/qa/class-kit-run/img-tiara';
test.setTimeout(180_000);
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const CLS = [['guardian', 'Sữa'], ['mage', 'Kem'], ['ranger', 'Bơ']] as const;
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const log = (tc: string, size: string, o: unknown) => console.log(`TCRES ${tc} ${size} ${JSON.stringify(o)}`);

const MEASURE = `(() => {
  const sel = '[data-testid^="kit-skill-"], [data-testid^="kit-slot-"], [data-testid="kit-book"] button, [data-testid="kit-upgrade"], [data-testid^="kit-rune-"]';
  const bad = [];
  const els = [...document.querySelectorAll(sel)].filter((e) => e.tagName === 'BUTTON');
  for (const el of els) {
    const r = el.getBoundingClientRect();
    const name = el.getAttribute('data-testid');
    let L = 0, T = 0, R = innerWidth, B = innerHeight;
    for (let p = el.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p);
      if (o.overflowX !== 'visible' || o.overflowY !== 'visible') {
        const q = p.getBoundingClientRect();
        L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom);
      }
    }
    if (r.left < L - 0.5 || r.top < T - 0.5 || r.right > R + 0.5 || r.bottom > B + 0.5) bad.push(name + ' ngoài khung cắt ' + [r.left, r.top, r.right, r.bottom].map(Math.round) + ' / ' + [L, T, R, B].map(Math.round));
    else {
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!top || !(el === top || el.contains(top))) bad.push(name + ' bị che bởi ' + (top ? top.tagName + '.' + top.className : 'null'));
    }
    if (r.width < 43.5 || r.height < 43.5) bad.push(name + ' nhỏ ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  const right = document.querySelector('.bag-right');
  if (right && right.scrollHeight > right.clientHeight + 1) bad.push('.bag-right tràn ' + right.scrollHeight + '>' + right.clientHeight);
  if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('trang cuộn ' + document.documentElement.scrollHeight + '>' + innerHeight);
  // chữ bị cắt ngang trong kho chiêu
  const clipped = [...document.querySelectorAll('.kit-vault *')].filter((e) => { const s = getComputedStyle(e); return e.children.length === 0 && (e.textContent || '').trim() && s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1; }).map((e) => e.className + ':' + (e.textContent || '').trim());
  if (clipped.length) bad.push('chữ cắt ' + clipped.join('|'));
  const slots = ['kit-slot-1', 'kit-slot-2', 'kit-slot-3'].filter((t) => document.querySelector('[data-testid="' + t + '"]'));
  if (slots.length !== 3) bad.push('thiếu ô: ' + slots.length + '/3');
  return { n: els.length, bad, scrollH: document.documentElement.scrollHeight, innerH: innerHeight };
})()`;
type M = { n: number; bad: string[]; scrollH: number; innerH: number };
const measure = async (page: Page) => { await page.mouse.move(0, 0); await page.waitForTimeout(600); return (await page.evaluate(MEASURE)) as M; };

async function setup(page: Page, cls: string, level: number, extra = '') {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${level}'); ${extra}`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await expect(page.getByTestId('kit-vault')).toBeVisible();
  await page.waitForTimeout(6000);
  return id;
}

for (const { w, h } of SIZES) {
  const sz = `${w}x${h}`;
  test.describe(`UI ${sz}`, () => {
    test.use({ viewport: { width: w, height: h } });
    let n = 0;
    for (const [cls, tag] of CLS) {
      for (const lv of [10, 30, 50]) {
        const code = `KIT-UI-${String(CLS.findIndex((c) => c[0] === cls) * 3 + [10, 30, 50].indexOf(lv) + 1).padStart(2, '0')}`;
        test(`${code} ${tag} cấp ${lv} ${sz}`, async ({ page }) => {
          n++;
          await setup(page, cls, lv);
          const r = await measure(page);
          await page.screenshot({ path: `${OUT}/${code}-${sz}.png` });
          log(code, sz, r);
          expect(r.n, 'có nút để đo').toBeGreaterThan(3);
          expect(r.bad).toEqual([]);
        });
      }
    }

    test(`KIT-UI-10 popup chiêu ${sz}`, async ({ page }) => {
      await setup(page, 'mage', 50, `await app.runCheat('trang 10');`);
      const sk = page.locator('.kit-line').last().locator('.kit-skill:not(.locked)').first();
      await sk.click(); await page.getByTestId('kit-upgrade').click();
      await sk.click(); await sk.click(); // bỏ chọn rồi chọn lại cho ⭐ hiện
      await page.mouse.move(0, 0);
      const tid = await sk.getAttribute('data-testid');
      const star = await sk.locator('.kit-star').count();
      await sk.hover(); await page.waitForTimeout(900);
      const pop = page.getByTestId('skill-popup');
      const vis = await pop.isVisible();
      const info = await page.evaluate(() => {
        const c = document.querySelector('[data-testid="skill-popup"]') as HTMLElement | null; if (!c) return null;
        const r = c.getBoundingClientRect();
        const chips = [...c.querySelectorAll('.skp-chip')].map((e) => e.textContent);
        const say = c.querySelector('[data-testid="skill-popup-say"]')?.getBoundingClientRect();
        const btns = [...c.querySelectorAll('button')].map((b) => ({ t: b.getAttribute('data-testid') || b.textContent, w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height) }));
        return { rect: [r.left, r.top, r.right, r.bottom].map(Math.round), inView: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, chips, btns, say: say ? [Math.round(say.width), Math.round(say.height)] : null, pageScroll: document.documentElement.scrollHeight > innerHeight + 1, hasClose: !!c.querySelector('[aria-label*="Đóng"],[data-testid*="close"]') };
      });
      await page.screenshot({ path: `${OUT}/KIT-UI-10-${sz}.png` });
      await page.mouse.move(2, 2); await page.waitForTimeout(900);
      const hiddenAfter = !(await pop.isVisible());
      log('KIT-UI-10', sz, { tid, star, vis, info, hiddenAfter });
      expect(vis).toBe(true);
      expect(info?.inView).toBe(true);
      expect(info?.pageScroll).toBe(false);
      expect(info?.chips.join(' ')).toMatch(/💧/);
      expect(info?.chips.join(' ')).toMatch(/⏱/);
      expect(info?.btns.every((b) => b.w >= 44 && b.h >= 44), 'nút trong popup ≥ 44').toBe(true);
    });

    test(`KIT-UI-11 bậc + Ấn Kem cấp 50 ${sz}`, async ({ page }) => {
      await setup(page, 'mage', 50, `await app.runCheat('trang 10'); for (const r of ['stun','heal','thrift','wide']) await app.runCheat('an ' + r + ' 1');`);
      const last = page.locator('.kit-line').last().locator('.kit-skill:not(.locked)').first();
      await last.click();
      const res: Record<string, M> = {};
      res.bac1 = await measure(page);
      await page.getByTestId('kit-upgrade').click(); await page.getByTestId('kit-upgrade').click();
      await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '3');
      res.bac3 = await measure(page);
      const stars = await page.getByTestId('kit-book-tier').innerText();
      await page.screenshot({ path: `${OUT}/KIT-UI-11-bac3-${sz}.png` });
      await page.getByTestId('kit-rune-stun').click();
      res.an = await measure(page);
      await page.screenshot({ path: `${OUT}/KIT-UI-11-an-${sz}.png` });
      log('KIT-UI-11', sz, { stars, res });
      expect((stars.match(/⭐/g) ?? []).length).toBe(3);
      for (const [k, v] of Object.entries(res)) expect(v.bad, k).toEqual([]);
    });

    test(`KIT-UI-12 dòng chí mạng Bơ cấp 50 ${sz}`, async ({ page }) => {
      await setup(page, 'ranger', 50);
      const r = await measure(page);
      const crit = await page.evaluate(() => {
        const els = [...document.querySelectorAll('[data-testid="kit-crit"], [data-testid="kit-combat"] li')].filter((e) => (e as HTMLElement).offsetParent);
        const rects = els.map((e) => { const q = e.getBoundingClientRect(); return { t: (e.textContent || '').trim(), r: [q.left, q.top, q.right, q.bottom].map(Math.round), inView: q.left >= 0 && q.top >= 0 && q.right <= innerWidth && q.bottom <= innerHeight }; });
        let overlap = 0;
        for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const a = els[i]!.getBoundingClientRect(), b = els[j]!.getBoundingClientRect(); if (!els[i]!.contains(els[j]!) && !els[j]!.contains(els[i]!) && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) overlap++; }
        return { rects, overlap };
      });
      await page.screenshot({ path: `${OUT}/KIT-UI-12-${sz}.png` });
      log('KIT-UI-12', sz, { r, crit });
      expect(crit.rects.length, 'có dòng 💥').toBeGreaterThan(0);
      expect(crit.overlap).toBe(0);
      expect(crit.rects.every((x) => x.inView)).toBe(true);
      expect(r.bad).toEqual([]);
    });

    test(`KIT-UI-13 tai thỏ + giảm chuyển động ${sz}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await setup(page, 'mage', 50);
      await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...a: number[]) => unknown }).__mcaSafeArea(24, 44, 20, 44));
      await page.waitForTimeout(600);
      const o = await page.evaluate(() => {
        const sa = { t: 24, b: 20, l: 44, r: 44 };
        const els = [...document.querySelectorAll('.kit-vault button, [data-testid="kit-combat"]')];
        const out = els.filter((e) => { const q = e.getBoundingClientRect(); return q.left < sa.l - 0.5 || q.right > innerWidth - sa.r + 0.5 || q.top < sa.t - 0.5 || q.bottom > innerHeight - sa.b + 0.5; }).map((e) => (e.getAttribute('data-testid') || e.className) + ' ' + [...(() => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; })()].map(Math.round));
        const anim = [...document.querySelectorAll('.kit-vault, .kit-vault *')].filter((e) => { const s = getComputedStyle(e); return (s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.05) || parseFloat(s.transitionDuration) > 0.05; }).map((e) => e.className + ' anim=' + getComputedStyle(e).animationName + ' tr=' + getComputedStyle(e).transitionDuration);
        return { n: els.length, outsideSafe: out, anim: anim.slice(0, 8), animCount: anim.length, mq: matchMedia('(prefers-reduced-motion: reduce)').matches, sa: getComputedStyle(document.documentElement).getPropertyValue('--sa-l') };
      });
      await page.screenshot({ path: `${OUT}/KIT-UI-13-${sz}.png` });
      log('KIT-UI-13', sz, o);
      expect(o.mq).toBe(true);
      expect(o.outsideSafe).toEqual([]);
      expect(o.animCount).toBe(0);
    });

    test(`KIT-UI-14 35 chiêu icon + tên + mô tả ngắn ${sz}`, async ({ browser }) => {
      const per: Record<string, unknown> = {};
      let total = 0; const problems: string[] = [];
      for (const [cls, tag] of CLS) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage();
        await setup(page, cls, 50);
        const rows = await page.evaluate(() => [...document.querySelectorAll('.kit-skill')].map((b) => { const ic = b.querySelector('.icon'); const s = ic ? getComputedStyle(ic) : null; return { id: b.getAttribute('data-testid'), ph: !ic || ic.classList.contains('ph'), bg: s?.backgroundImage !== 'none', aria: b.getAttribute('aria-label'), w: Math.round(b.getBoundingClientRect().width) }; }));
        total += rows.length;
        for (const r of rows) { if (r.ph || !r.bg) problems.push(`${tag} ${r.id} icon trống/placeholder`); }
        per[tag] = { n: rows.length };
        await page.screenshot({ path: `${OUT}/KIT-UI-14-${tag}-${sz}.png` });
        await ctx.close();
      }
      log('KIT-UI-14', sz, { total, per, problems });
      expect(total).toBe(35);
      expect(problems).toEqual([]);
    });

    test(`KIT-UI-15 chiêu khoá ${sz}`, async ({ page }) => {
      await setup(page, 'guardian', 30);
      const o = await page.evaluate(() => [...document.querySelectorAll('.kit-skill[data-locked="1"]')].map((b) => { const q = b.getBoundingClientRect(); return { id: b.getAttribute('data-testid'), cls: b.className, txt: (b.textContent || '').trim(), w: Math.round(q.width), h: Math.round(q.height), op: getComputedStyle(b).opacity, aria: b.getAttribute('aria-label'), dis: b.getAttribute('aria-disabled') }; }));
      const first = page.locator('.kit-skill[data-locked="1"]').first();
      await first.click({ force: true });
      const pressed = await first.getAttribute('aria-pressed');
      const hint = await page.getByTestId('kit-hint').innerText();
      const r = await measure(page);
      await page.screenshot({ path: `${OUT}/KIT-UI-15-${sz}.png` });
      log('KIT-UI-15', sz, { nLocked: o.length, sample: o.slice(0, 2), pressed, hint, bad: r.bad });
      expect(o.length).toBeGreaterThan(0);
      expect(o.every((x) => x.w >= 44 && x.h >= 44 && x.txt.includes('🔒'))).toBe(true);
      expect(pressed).toBe('false');
      expect(r.bad).toEqual([]);
    });

    test(`KIT-UI-16 nhãn dòng ${sz}`, async ({ browser }) => {
      const exp: Record<string, string[]> = { guardian: ['Kim', 'Thổ'], mage: ['Lửa', 'Băng-Nước', 'Sét'], ranger: ['Thực vật', 'Gió'] };
      const got: Record<string, unknown> = {}; const bad: string[] = [];
      for (const [cls, tag] of CLS) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage();
        await setup(page, cls, 50);
        const lines = await page.evaluate(() => [...document.querySelectorAll('[data-testid^="kit-line-"]')].map((e) => ({ id: e.getAttribute('data-testid'), name: (e.querySelector('.kit-badge b')?.textContent || '').trim() })));
        got[tag] = lines;
        const names = lines.map((l) => l.name);
        if (JSON.stringify(names) !== JSON.stringify(exp[cls])) bad.push(`${tag}: có ${JSON.stringify(names)} cần ${JSON.stringify(exp[cls])}`);
        await page.screenshot({ path: `${OUT}/KIT-UI-16-${tag}-${sz}.png` });
        await ctx.close();
      }
      log('KIT-UI-16', sz, { got, bad });
      expect(bad).toEqual([]);
    });

    test(`KIT-UI-17 chọn chiêu rồi ô ${sz}`, async ({ page }) => {
      await setup(page, 'mage', 50);
      const sk = page.locator('.kit-skill:not(.locked)').first();
      const nm = ((await sk.getAttribute('aria-label')) ?? '').split(',')[0];
      await sk.click();
      const pressed = await sk.getAttribute('aria-pressed');
      const targets = await page.locator('.kit-slot.target').count();
      const hint = await page.getByTestId('kit-hint').innerText();
      const r = await measure(page);
      await page.screenshot({ path: `${OUT}/KIT-UI-17-${sz}.png` });
      const inputs = await page.locator('.kit-vault input, .kit-vault textarea').count();
      log('KIT-UI-17', sz, { nm, pressed, targets, hint, inputs, bad: r.bad });
      expect(pressed).toBe('true');
      expect(targets).toBe(3);
      expect(hint).toBe(`Chạm ô 1, 2 hoặc 3 để đặt ${nm}.`);
      expect(inputs).toBe(0);
      expect(r.bad).toEqual([]);
    });

    test(`KIT-UI-18 không yếu tố cấm ${sz}`, async ({ page }) => {
      await setup(page, 'mage', 50, `await app.runCheat('trang 10');`);
      await page.locator('.kit-skill:not(.locked)').first().click();
      const o = await page.evaluate(() => {
        const t = (document.querySelector('.kit-vault') as HTMLElement).innerText.toLowerCase();
        const words = ['hộp quà', 'quà may', 'quay', 'mở hộp', 'nạp', 'mua', 'kim cương', 'streak', 'chuỗi ngày', 'điểm danh', 'chat', 'nhắn tin', 'đăng nhập', 'email'];
        return { found: words.filter((w) => t.includes(w)), btns: [...document.querySelectorAll('.kit-vault button')].map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim()).slice(0, 12), inputs: document.querySelectorAll('.kit-vault input,.kit-vault textarea').length, text: t.slice(0, 200) };
      });
      await page.screenshot({ path: `${OUT}/KIT-UI-18-${sz}.png` });
      log('KIT-UI-18', sz, o);
      expect(o.found).toEqual([]);
      expect(o.inputs).toBe(0);
    });
  });
}


// ───────────────────────── KIT-REG (e2e) ─────────────────────────
const LV = 'gen:forest:regtiara';
const toLevel = async (page: Page, id: string, lvl = LV) => {
  await app(page, `await app.play('${id}', '${lvl}');`);
  await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, lvl, { timeout: 30_000 });
  await waitForMaze(page);
};
const heroInfo = (page: Page) => page.evaluate(() => { const w = window.__mca!.maze()!.world; const h = w.hero as unknown as { skills: Record<string, { id: string } | undefined>; critRate?: number }; return { maxHp: w.heroes[0]!.maxHp, hp: (window.__mca!.state() as { hero?: { hp: number } }).hero?.hp, K: h.skills.K?.id, L: h.skills.L?.id, SPACE: h.skills.SPACE?.id }; });

test.describe('REG e2e 667x375', () => {
  test.use({ viewport: { width: 667, height: 375 } });

  test('KIT-REG-10 Sữa cấp 50 một người: HP ván 1130, 3 ô = 3 chiêu đã chọn', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await newGameByKeyboard(page, 'Bo');
    const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Sua', classId: 'guardian', gender: 'male' }); await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), exp: 50_000_000 }); return c.id;`);
    const pick = ['kit_guardian_kim_10', 'kit_guardian_tho_20', 'kit_guardian_kim_50'];
    await app(page, `for (let i = 0; i < 3; i++) await app.service.dispatch({ type: 'kit.setSlot', charId: '${id}', slot: i + 1, skillId: ${JSON.stringify(pick)}[i], requestId: crypto.randomUUID() });`);
    await toLevel(page, id);
    const r = await heroInfo(page);
    await page.screenshot({ path: `${OUT}/KIT-REG-10.png` });
    log('KIT-REG-10', '667x375', { r, pick, errors });
    // 1130 là chỉ số kit khi không mang đồ; đồ khởi đầu (kiếm + khiên) cộng +6 HP → 1136 (Balo cũng hiện 1.136). Đường cũ sẽ là 806 + 6.
    expect(r.maxHp).toBe(1136);
    expect([r.K, r.L, r.SPACE]).toEqual(pick);
    expect(errors).toEqual([]);
  });

  test('KIT-REG-11 bản lưu cũ (skilltier + Ấn, không kitslot): tải lại, mở Sách, vào ván, không mất', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await newGameByKeyboard(page, 'Bo');
    const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = app.store.get().charId; await app.service.dispatch({ type: 'dev.grant', charId: c, requestId: crypto.randomUUID(), exp: 50_000_000, flags: ['skilltier:star_shield_1:3', 'skillrune:star_shield_1:stun'] }); return c;`);
    await page.reload();
    await page.waitForFunction(() => !!window.__mca?.app, null, { timeout: 30_000 });
    await page.waitForTimeout(1500);
    const flags0 = await app<string[]>(page, `return Object.keys(app.service.view('${id}').character.flags).filter((k) => k.startsWith('kitslot') || k.startsWith('skilltier') || k.startsWith('skillrune'));`);
    await app(page, `await app.openBase('${id}', 'bag');`);
    await page.getByLabel('Sách kỹ năng').first().click();
    await expect(page.getByTestId('kit-vault')).toBeVisible();
    const slots = await page.evaluate(() => [1, 2, 3].map((n) => document.querySelector(`[data-testid="kit-slot-${n}"]`)?.getAttribute('data-skill')));
    await page.getByTestId('kit-skill-kit_guardian_kim_10').click();
    const tier = await page.getByTestId('kit-book').getAttribute('data-tier');
    const rune = await page.getByTestId('kit-rune').innerText();
    await page.screenshot({ path: `${OUT}/KIT-REG-11.png` });
    await app(page, `app.closeBase();`);
    await toLevel(page, id, 'gen:forest:regtiara11');
    const r = await heroInfo(page);
    const flags1 = await app<string[]>(page, `return Object.keys(app.service.view('${id}').character.flags).filter((k) => k.startsWith('skilltier') || k.startsWith('skillrune'));`);
    log('KIT-REG-11', '667x375', { flags0, slots, tier, rune, r, flags1, errors });
    expect(slots.every(Boolean)).toBe(true);
    expect(tier).toBe('3');
    expect(rune).toContain('Choáng');
    expect(flags1).toEqual(expect.arrayContaining(['skilltier:star_shield_1:3', 'skillrune:star_shield_1:stun']));
    expect(errors).toEqual([]);
  });

  test('KIT-REG-12 ván 3D một người: Sữa cấp 50, HP + chiêu', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Bước 1 (2D, tạo bản lưu): Sữa cấp 50. Bước 2: tải lại ở chế độ 3D (?r3d=cel); __mca không có ở 3D nên dùng bản lưu.
    await newGameByKeyboard(page, 'Sua');
    await app(page, `app.updateSettings({ cheats: true }); await app.runCheat('level 50');`);
    await page.waitForTimeout(1500);
    await page.goto('/?r3d=cel&r3dLevel=gen:forest:reg12');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${OUT}/KIT-REG-12-title.png` });
    if (!(await page.evaluate(() => !!window.__mca3d?.run()))) await page.getByText('Hộ vệ nam · Cấp 50').click();
    await page.waitForFunction(() => !!window.__mca3d?.run(), null, { timeout: 30_000 });
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => { const w = (window.__mca3d!.run() as unknown as { world: { heroes: { maxHp: number }[]; hero: { skills: Record<string, { id: string } | undefined> } } }).world; return { maxHp: w.heroes[0]!.maxHp, K: w.hero.skills.K?.id, L: w.hero.skills.L?.id, SPACE: w.hero.skills.SPACE?.id, st: (window.__mca3d!.state() as { hero?: unknown }).hero }; });
    await page.screenshot({ path: `${OUT}/KIT-REG-12.png` });
    log('KIT-REG-12', '667x375', { r, errors });
    // Nhân vật đăng ký bằng UI có đồ khởi đầu (khiên +6 HP): 1130 + 6 = 1136; đường cũ sẽ là 806/812.
    expect(r.maxHp).toBe(1136);
    expect([r.K, r.L, r.SPACE].every((x) => x?.startsWith('kit_'))).toBe(true);
    expect(errors).toEqual([]);
  });

  for (const [cls, tag] of CLS) {
    test(`KIT-REG-13 ${tag} cấp 50 chơi tới boss (bot, god), hoàn thành, lưu EXP + rương`, async ({ page }) => {
      test.setTimeout(420_000);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const cons: string[] = [];
      page.on('console', (m) => m.type() === 'error' && cons.push(m.text().slice(0, 160)));
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), exp: 50_000_000 }); return c.id;`);
      const before = await app<{ exp: number; stacks: number }>(page, `const v = app.service.view('${id}'); return { exp: v.character.exp, stacks: [...v.stacks.values()].reduce((a, s) => a + s.qty, 0) };`);
      await app(page, `await app.play('${id}', 'boss:forest');`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'boss:forest', null, { timeout: 30_000 });
      await page.evaluate(() => { window.__mca!.autoplay(true); window.__mca!.speed(3); });
      await app(page, `await app.runCheat('god');`);
      let done = false;
      try { await expect(page.getByText('Hoàn thành')).toBeVisible({ timeout: 330_000 }); done = true; } catch { /* ghi nhận dưới */ }
      const after = await app<{ exp: number; stacks: number }>(page, `const v = app.service.view('${id}'); return { exp: v.character.exp, stacks: [...v.stacks.values()].reduce((a, s) => a + s.qty, 0), flags: v.character.flags['boss:moss_bear'] };`);
      await page.screenshot({ path: `${OUT}/KIT-REG-13-${tag}.png` });
      log('KIT-REG-13', tag, { done, before, after, errors, cons: cons.slice(0, 3) });
      expect(done, 'Hoàn thành hiện').toBe(true);
      expect(errors).toEqual([]);
    });
  }
});

// KIT-REG-08: chơi chung LAN 3 người, Sữa cấp 30 → đường cũ (CLASS-PARTY-A)
test('KIT-REG-08 chơi chung LAN: Sữa cấp 30 trong phòng dùng bộ chiêu mới kit_*', async ({ browser }) => {
  test.setTimeout(240_000);
  const relay = await startLanServer({ port: 0, host: '127.0.0.1' });
  try {
    const mk = async (name: string, size: { width: number; height: number }) => {
      const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(e.message));
      await page.addInitScript((ids) => { localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })); localStorage.setItem('mca.partyGuide.seen', '1'); }, [...ALL_TUTORIALS, 'partyHelp', 'partyRevive']);
      await page.goto('/?res=1');
      await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 30_000 }); // máy tải cao: chờ đúng trạng thái
      await page.getByTestId('register-name').fill(name);
      await submitCreate(page);
      await waitForMaze(page);
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); await app.runCheat('level 30'); return app.store.get().charId;`);
      // Một người: chỉ số/chiêu theo kit (đối chứng)
      await toLevel(page, id, 'gen:forest:reg08solo');
      const solo = await heroInfo(page);
      await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
      await page.getByTestId('net-pick-lan').click();
      return { page, errs, solo };
    };
    const A = await mk('Bo', { width: 667, height: 375 });
    const B = await mk('Sua', { width: 932, height: 430 });
    const C = await mk('Kem', { width: 667, height: 375 });
    await A.page.getByTestId('lobby-create').click();
    await A.page.getByTestId('create-ok').click();
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    for (const p of [B, C]) { await p.page.getByTestId(`room-card-${code}`).click(); await expect(p.page.getByTestId('lobby-code')).toBeVisible(); }
    await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
    await A.page.getByTestId('lobby-start').click();
    for (const p of [A, B, C]) await waitForMaze(p.page);
    for (const p of [A, B, C]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 30_000 });
    await A.page.waitForTimeout(1500);
    const out: unknown[] = [];
    for (const p of [A, B, C]) {
      const r = await p.page.evaluate(() => { const w = window.__mca!.maze()!.world; const hs = w.heroes as unknown as { maxHp: number; skills?: Record<string, { id: string } | undefined> }[]; const me = w.hero as unknown as { skills: Record<string, { id: string } | undefined> }; return { n: hs.length, maxHp: hs.map((h) => h.maxHp), K: me.skills.K?.id, L: me.skills.L?.id, SPACE: me.skills.SPACE?.id, party: window.__mca!.party()?.net }; });
      out.push({ solo: p.solo, party: r, errs: p.errs });
    }
    await A.page.screenshot({ path: `${OUT}/KIT-REG-08-A.png` });
    await B.page.screenshot({ path: `${OUT}/KIT-REG-08-B.png` });
    log('KIT-REG-08', '3 người', out);
    for (const o of out as { solo: { maxHp: number; K?: string }; party: { n: number; maxHp: number[]; K?: string; L?: string; SPACE?: string }; errs: string[] }[]) {
      expect(o.party.n).toBe(3);
      // Từ 0.7.10 (d2dc5c5a, IN-61) ván đội dùng hệ chiêu mới `kit_*`: cả K, L và SPACE phải là chiêu kit_ (K-251231-546, BUG-K543-01).
      expect([o.party.K, o.party.L, o.party.SPACE].every((x) => x?.startsWith('kit_')), `K/L/SPACE: ${o.party.K} ${o.party.L} ${o.party.SPACE}`).toBe(true);
      expect(o.errs).toEqual([]);
    }
  } finally {
    await relay.close();
  }
});
