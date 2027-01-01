// K-251231-878 (BUG-K811-01): mọi hàng chỉ số của khung chi tiết món thấy đủ khi CHƯA cuộn, với danh sách món CỐ ĐỊNH gồm các trường hợp dài nhất
// (mỗi ô đồ: 6 chỉ số, so với món đang mặc → 7 hàng, tên dài nhất, đồ bộ, chưa đủ cấp, ô trống, đang mặc) + Cửa hàng + Lò Rèn.
// Chạy: PW_PORT=5386 npx playwright test --project=chromium --workers=1 tests/e2e/item_detail_878   (SHOTS=<thư mục> để chụp)
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const SHOTS = process.env['SHOTS'] ?? 'test-results/k878';
mkdirSync(SHOTS, { recursive: true });
const SIZES = [
  { id: '667', w: 667, h: 375, sa: '' },
  { id: '932', w: 932, h: 430, sa: '&sa=0,59,21,59' },
] as const;

/** Bọc `service.view` để Balo / Cửa hàng chỉ có đúng các món của ca đang đo (không dựa đồ rơi ngẫu nhiên). */
async function install(page: Page) {
  await page.evaluate(async () => {
    const w = window as unknown as { __case: unknown };
    const a = window.__mca!.app as any;
    await a.cmd('dev.grant', { exp: 20_000 });
    const svc = a.service;
    const orig = svc.view.bind(svc);
    svc.view = (id: string) => {
      const v = orig(id);
      const c = w.__case as any;
      if (!v || !c) return v;
      const items = new Map(c.items.map((i: any) => [i.id, { ...i, charId: id }]));
      return {
        ...v,
        items,
        character: { ...v.character, equipment: c.equipment, flags: { ...v.character.flags, workshop_unlocked: true } },
        shop: c.offer ? { ...(v.shop ?? { visitId: 'v', visitCount: 1 }), offers: [c.offer], pins: [] } : v.shop,
      };
    };
    a.store.set({ toasts: [] });
  });
}

type Case = { name: string; pick: string; items: unknown[]; equipment: Record<string, string>; offer?: unknown };
/** Danh sách ca dựng từ nội dung thật: mỗi ô đồ lấy mẫu tên dài nhất (thường + đồ bộ). */
const cases = (page: Page) =>
  page.evaluate(() => {
    const a = window.__mca!.app as any;
    const lv = a.service.view(a.store.get().charId).character.level as number;
    const all = [...a.content.itemTemplateList] as { id: string; name: string; slot: string; setId: string | null; questOnly?: boolean; quest?: boolean }[];
    const line = (stat: string, value: number) => ({ stat, value });
    const rec = (id: string, t: (typeof all)[number], level: number, stats: unknown[], affixes: unknown[], extra = {}) => ({
      id, templateId: t.id, level, rarity: 'mythic', slot: t.slot, setId: t.setId, stats, affixes, source: 'boss', paidPrice: null, locked: false, favorite: false, junk: false, isNew: false, state: 'OWNED', acquiredAt: 1, ...extra,
    });
    const mine = [[line('hp', 488), line('def', 58)], [line('atk', 118), line('mana', 244), line('manaRegen', 4.25), line('cdr', 0.075)]] as const;
    const theirs = [[line('speed', 0.055), line('def', 12)], [line('hp', 101), line('atk', 33), line('mana', 17), line('cdr', 0.011), line('manaRegen', 1.05)]] as const;
    const out: unknown[] = [];
    const slots = [...new Set(all.map((t) => t.slot))];
    for (const slot of slots) {
      const longest = (set: boolean) => all.filter((t) => t.slot === slot && !!t.setId === set && !t.quest && !t.questOnly).sort((x, y) => y.name.length - x.name.length)[0];
      const plain = longest(false)!;
      const setT = longest(true);
      // ring2 mặc ở ô riêng; compareEquip tự chọn ô.
      const worn = rec('w', plain, lv, [...theirs[0]], [...theirs[1]]);
      const eq = { [slot]: 'w' };
      const long = { title: 'Truyền Sáng' };
      out.push({ name: `${slot}-thuong`, pick: 's', items: [worn, rec('s', plain, lv, [...mine[0]], [...mine[1]], long)], equipment: eq });
      if (setT) out.push({ name: `${slot}-bo-chua-du-cap`, pick: 's', items: [worn, rec('s', setT, lv + 20, [...mine[0]], [...mine[1]])], equipment: eq });
      // đang mặc chính món đó (nút "Tháo ra", không so sánh) và vật nhiệm vụ (nút "🔒 Vật nhiệm vụ" dài nhất).
      out.push({ name: `${slot}-dang-mac`, pick: 's', items: [rec('s', setT ?? plain, lv, [...mine[0]], [...mine[1]])], equipment: eq && { [slot]: 's' } });
      const questT = all.filter((t) => t.slot === slot && (t.quest || t.questOnly)).sort((x, y) => y.name.length - x.name.length)[0];
      if (questT) out.push({ name: `${slot}-nhiem-vu`, pick: 's', items: [worn, rec('s', questT, lv, [...mine[0]], [...mine[1]])], equipment: eq });
      out.push({ name: `${slot}-o-trong`, pick: 's', items: [rec('s', plain, lv, [...mine[0]], [...mine[1]], long)], equipment: {} });
    }
    return out as Case[];
  });

/** Đáy hàng chỉ số cuối so với mép che đầu tiên (dải nút / đáy khung cuộn). > 0.5 px = bị che. */
const measure = (page: Page) =>
  page.evaluate(() => {
    const d = document.querySelector<HTMLElement>('[data-testid=detail-pane] .detail, [data-testid=detail-sheet] .detail')!;
    const box = d.querySelector<HTMLElement>('.detail-scroll') ?? d;
    box.scrollTop = 0;
    const list = d.querySelector<HTMLElement>('.stats-list')!;
    const rows = [...list.querySelectorAll('li')];
    const act = d.querySelector<HTMLElement>('.actions');
    const limit = Math.min(box.getBoundingClientRect().bottom, act && !d.querySelector('.detail-scroll') ? act.getBoundingClientRect().top : Infinity);
    const btns = [...d.querySelectorAll<HTMLElement>('.btn')].map((b) => b.getBoundingClientRect()).filter((r) => r.height);
    return {
      rows: rows.length,
      hidden: rows.filter((r) => r.getBoundingClientRect().bottom > limit + 0.5).length,
      over: Math.round((Math.max(...rows.map((r) => r.getBoundingClientRect().bottom)) - limit) * 100) / 100,
      font: Math.min(...rows.map((r) => parseFloat(getComputedStyle(r).fontSize))),
      btnMin: Math.min(...btns.map((r) => r.height)),
      noPageScroll: document.scrollingElement!.scrollHeight <= innerHeight + 1,
      cut: [...d.querySelectorAll<HTMLElement>('.actions .btn')].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
    };
  });

async function show(page: Page, c: Case | null) {
  await page.evaluate((c) => {
    (window as unknown as { __case: unknown }).__case = c;
    const a = window.__mca!.app as any;
    a.store.set({ rev: a.store.get().rev + 1, toasts: [] });
  }, c);
  await page.waitForTimeout(80);
}

for (const size of SIZES) {
  test(`K-878 khung chi tiết món: thấy đủ mọi hàng chỉ số · ${size.id}`, async ({ page }) => {
    test.setTimeout(600_000);
    await page.setViewportSize({ width: size.w, height: size.h });
    await skipTutorials(page);
    await page.goto(`/?res=1${size.sa}`);
    await page.getByTestId('register-name').fill('Kem', { timeout: 120_000 });
    await submitCreate(page);
    await waitForMaze(page);
    await install(page);
    const only = process.env['ONLY'];
    const list = (await cases(page)).filter((c) => !only || new RegExp(only).test(c.name));
    const report: Record<string, unknown>[] = [];
    const check = async (screen: string, name: string) => {
      const m = await measure(page);
      report.push({ screen, name, ...m });
      return m;
    };
    let shot = 0;
    const snap = async (screen: string, name: string) => page.screenshot({ path: `${SHOTS}/${size.id}-${screen}-${name}.png` });

    await page.evaluate(() => window.__mca!.app.openBag());
    for (const c of list) {
      await show(page, c);
      const back = page.getByTestId('detail-back');
      if (await back.isVisible()) await back.dispatchEvent('click');
      // món đang mặc không nằm trong lưới: chạm ô đồ trên búp bê.
      if (c.name.endsWith('dang-mac')) await page.locator('.doll-slot.has').first().dispatchEvent('click');
      else await page.getByTestId('bag-item').first().dispatchEvent('click');
      await page.waitForTimeout(120);
      await check('balo', c.name);
      if (c.name === 'gloves-thuong' || c.name === 'weapon-bo-chua-du-cap') await snap('balo', c.name);
    }
    if (await page.getByTestId('detail-back').isVisible()) await page.getByTestId('detail-back').dispatchEvent('click');

    await page.evaluate(() => window.__mca!.app.openBase((window.__mca!.app as any).store.get().charId, 'shop'));
    await page.waitForTimeout(500);
    for (const c of list.filter((c) => !/(o-trong|dang-mac|nhiem-vu)$/.test(c.name))) {
      const s = c.items[c.items.length - 1] as Record<string, unknown>;
      await show(page, { ...c, items: c.items.slice(0, -1), offer: { ...s, offerId: 'o', price: 123456, purchased: false } });
      await page.getByTestId('shop-offers').locator('.item-line').first().dispatchEvent('click');
      await page.waitForTimeout(120);
      await check('shop', c.name);
      if (c.name === 'gloves-thuong' || c.name === 'weapon-bo-chua-du-cap') await snap('shop', c.name);
    }

    await show(page, { name: 'ren', pick: '', items: [], equipment: {} });
    await page.evaluate(() => window.__mca!.app.openBase((window.__mca!.app as any).store.get().charId, 'craft'));
    const recipes = page.getByTestId('recipes').locator('.item-line');
    await expect(recipes.first()).toBeVisible();
    for (let i = 0; i < (await recipes.count()); i++) {
      await recipes.nth(i).dispatchEvent('click');
      await page.waitForTimeout(120);
      await check('ren', `cong-thuc-${i}`);
      if (!shot++) await snap('ren', 'cong-thuc-0');
    }
    console.log(`K878 ${size.id} ${JSON.stringify(report)}`);
    expect(report.filter((r) => (r['over'] as number) > 0.5), 'khung che hàng chỉ số').toEqual([]);
    for (const r of report) {
      expect(r['font'] as number).toBeGreaterThanOrEqual(14);
      expect(r['btnMin'] as number).toBeGreaterThanOrEqual(43.5);
      expect(r['noPageScroll']).toBe(true);
      expect(r['cut'], 'chữ nút không bị cắt').toEqual([]);
    }
  });
}
