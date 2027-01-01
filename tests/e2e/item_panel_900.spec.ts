// K-251231-900 (AC-KM-1, AC-KM-2, PD-811): chữ trong khung chi tiết món không bị cắt / đè ở Balo, Trang bị, Cửa hàng, kệ ghim, Lò Rèn.
// Chạy: PW_PORT=5380 npx playwright test --project=chromium --workers=1 tests/e2e/item_panel_900   (SHOTS=<thư mục>, ONLY=932)
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const SHOTS = process.env['SHOTS'] ?? 'test-results/k900';
mkdirSync(SHOTS, { recursive: true });
const SIZES = [
  { id: '667', w: 667, h: 375, sa: '' },
  { id: '844', w: 844, h: 390, sa: '&sa=0,47,21,47' },
  { id: '932', w: 932, h: 430, sa: '&sa=0,59,21,59' },
  { id: '932-khong-sa', w: 932, h: 430, sa: '' },
  { id: 'ipad', w: 1180, h: 820, sa: '' },
  { id: 'pc', w: 1440, h: 900, sa: '' },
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
        shop: c.offer ? { ...(v.shop ?? { visitId: 'v', visitCount: 1 }), offers: c.pinned ? [] : [c.offer], pins: c.pinned ? [c.offer] : [] } : v.shop,
      };
    };
    a.store.set({ toasts: [] });
  });
}

/** Món nhiều chỉ số nhất (6 dòng, so với món đang mặc → 7 hàng), tên dài nhất, có bộ. */
const fixtures = (page: Page) =>
  page.evaluate(() => {
    const a = window.__mca!.app as any;
    const all = [...a.content.itemTemplateList] as any[];
    const longest = (f: (t: any) => boolean) => all.filter(f).sort((x, y) => y.name.length - x.name.length)[0];
    const plain = longest((t) => t.slot === 'weapon' && !t.quest && !t.questOnly && !t.setId);
    const set = longest((t) => t.slot === 'weapon' && !!t.setId) ?? plain;
    const quest = longest((t) => !!(t.quest || t.questOnly));
    const l = (stat: string, value: number) => ({ stat, value });
    const rec = (id: string, t: any, extra = {}) => ({
      id, templateId: t.id, level: 1, rarity: 'mythic', slot: t.slot, setId: t.setId,
      stats: [l('atk', 118), l('mana', 244)], affixes: [l('manaRegen', 4.25), l('cdr', 0.075)], source: 'boss', paidPrice: null, locked: false, favorite: true, junk: false, isNew: false, state: 'OWNED', acquiredAt: 1, ...extra,
    });
    const worn = rec('w', plain, { stats: [l('speed', 0.055), l('def', 12)], affixes: [l('hp', 101), l('atk', 33), l('mana', 17)] });
    return { worn, sel: rec('s', set), lock: rec('s', set, { locked: true }), quest: quest ? rec('s', quest) : null, slot: plain.slot as string };
  });

/** Lỗi nhìn thấy trong khung chi tiết: chữ nút / chip bị cắt, nút đè nhau, nút < 44 px, hàng chỉ số bị che. */
const problems = (page: Page, oneRow: boolean) =>
  page.evaluate((oneRow) => {
    const d = document.querySelector<HTMLElement>('[data-testid=detail-pane] .detail, [data-testid=detail-sheet] .detail, .detail-col > .detail')!;
    const scroller = d.querySelector<HTMLElement>('.detail-scroll') ?? d;
    scroller.scrollTop = 0;
    const out: string[] = [];
    const frame = d.getBoundingClientRect();
    const btns = [...d.querySelectorAll<HTMLElement>('.actions .btn, .btn.actions, .craft-variants .chip, .btn.craft-go')].filter((b) => b.getBoundingClientRect().height);
    const rects = btns.map((b) => b.getBoundingClientRect());
    btns.forEach((b, i) => {
      const r = rects[i]!;
      const name = b.textContent!.trim();
      const range = document.createRange();
      range.selectNodeContents(b);
      const t = range.getBoundingClientRect();
      if (b.scrollWidth > b.clientWidth + 1 || t.left < r.left - 0.5 || t.right > r.right + 0.5 || t.top < r.top - 1 || t.bottom > r.bottom + 1) out.push(`cắt chữ «${name}» ${Math.round(t.width)}>${Math.round(r.width)}`);
      if (r.left < frame.left - 0.5 || r.right > frame.right + 0.5 || r.right > innerWidth + 0.5) out.push(`lòi khung «${name}»`);
      if (b.offsetHeight < 44 || b.offsetWidth < 44) out.push(`nút nhỏ «${name}» ${b.offsetWidth}x${b.offsetHeight}`);
      rects.forEach((o, j) => { if (i < j && r.left < o.right - 0.5 && o.left < r.right - 0.5 && r.top < o.bottom - 0.5 && o.top < r.bottom - 0.5) out.push(`đè «${name}»`); });
    });
    const act = [...d.querySelectorAll<HTMLElement>('.actions .btn')];
    if (oneRow && new Set(act.map((b) => Math.round(b.getBoundingClientRect().top))).size > 1) out.push('nút không chung một hàng');
    const bar = d.querySelector<HTMLElement>('.actions');
    const limit = Math.min(scroller.getBoundingClientRect().bottom, bar && !d.querySelector('.detail-scroll') ? bar.getBoundingClientRect().top : Infinity);
    // chỉ bảng chỉ số của món (bảng Nguyên liệu / bộ đồ nằm dưới, cuộn trong khung).
    const hidden = [...(d.querySelector('.stats-list')?.querySelectorAll('li') ?? [])].filter((li) => li.getBoundingClientRect().bottom > limit + 0.5).length;
    if (hidden) out.push(`che ${hidden} hàng chỉ số`);
    if (document.scrollingElement!.scrollHeight > innerHeight + 1) out.push('cuộn dọc cả trang');
    return out;
  }, oneRow);

async function show(page: Page, c: unknown) {
  await page.evaluate((c) => {
    (window as unknown as { __case: unknown }).__case = c;
    const a = window.__mca!.app as any;
    a.store.set({ rev: a.store.get().rev + 1, toasts: [] });
  }, c);
  await page.waitForTimeout(120);
}

for (const size of SIZES) {
  test(`K-900 khung món đồ: không cắt, không che · ${size.id}`, async ({ page }) => {
    test.skip(!!process.env['ONLY'] && !new RegExp(process.env['ONLY']!).test(size.id));
    test.setTimeout(600_000);
    await page.setViewportSize({ width: size.w, height: size.h });
    await skipTutorials(page);
    await page.goto(`/?res=1${size.sa}`);
    await page.getByTestId('register-name').fill('Kem', { timeout: 120_000 });
    await submitCreate(page);
    await waitForMaze(page);
    await install(page);
    const f = await fixtures(page);
    const bad: string[] = [];
    const phone = size.h <= 500;
    const check = async (screen: string, oneRow = false) => {
      await page.waitForTimeout(150);
      // nhãn giá lớn nhất theo AC-KM-1 (giá thật nhỏ hơn).
      await page.evaluate(() => {
        for (const b of document.querySelectorAll('[data-testid=sell], [data-testid=buy]'))
          if (b.firstChild && /\d/.test(b.textContent!)) b.firstChild.textContent = b.textContent!.replace(/\d[\d.]*/, '123.456');
      });
      for (const p of await problems(page, oneRow)) bad.push(`${screen}: ${p}`);
      await page.screenshot({ path: `${SHOTS}/${size.id}-${screen}.png` });
    };
    const click = (sel: string) => page.locator(sel).first().dispatchEvent('click');
    const eq = { [f.slot]: 'w' };

    await page.evaluate(() => window.__mca!.app.openBag());
    // Lưới đồ, hàng nhóm, dòng chỉ số búp bê không bị cắt mép cột (cột chi tiết không được ép cột bên cạnh).
    await show(page, { items: [f.worn, f.sel], equipment: eq });
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.bag-groups-row, .bag-grid, .bag-tools, .doll-stats')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => `${e.className} ${e.scrollWidth}>${e.clientWidth}`),
    );
    for (const c of clipped) bad.push(`balo: cắt ${c}`);
    for (const [name, sel] of [['balo', f.sel], ['balo-khoa', f.lock], ['balo-nhiem-vu', f.quest]] as const) {
      if (!sel) continue;
      if (await page.getByTestId('detail-back').isVisible()) await click('[data-testid=detail-back]');
      await show(page, { items: [f.worn, sel], equipment: eq });
      await click('[data-testid=bag-item]');
      await check(name, phone);
      // AC-KM-1: điện thoại có ◀ ≥ 44 px ở góc phải khung.
      if (phone) {
        const back = (await page.getByTestId('detail-back').boundingBox())!;
        const pane = (await page.getByTestId('detail-pane').boundingBox())!;
        if (back.width < 43.5 || back.height < 43.5 || pane.x + pane.width - back.x - back.width > 16) bad.push(`${name}: ◀ sai cỡ / chỗ`);
      }
    }
    if (await page.getByTestId('detail-back').isVisible()) await click('[data-testid=detail-back]');
    await show(page, { items: [f.sel], equipment: { [f.slot]: 's' } });
    await click('.doll-slot.has');
    await check('trang-bi', phone);

    await page.evaluate(() => window.__mca!.app.openBase((window.__mca!.app as any).store.get().charId, 'shop'));
    await page.waitForTimeout(500);
    const offer = { ...f.sel, offerId: 'o', price: 123456, purchased: false };
    await show(page, { items: [f.worn], equipment: eq, offer });
    await click('[data-testid=shop-offers] .item-line');
    await check('shop');
    // kệ ghim: cùng món nằm trong shop.pins.
    await show(page, { items: [f.worn], equipment: eq, offer, pinned: true });
    await page.getByRole('button', { name: /^\s*Ghim \d/ }).first().dispatchEvent('click').catch(() => {});
    await page.locator('.shop-grid .item-line').last().dispatchEvent('click');
    await check('ke-ghim');

    await show(page, { items: [], equipment: {} });
    await page.evaluate(() => window.__mca!.app.openBase((window.__mca!.app as any).store.get().charId, 'craft'));
    const recipes = page.getByTestId('recipes').locator('.item-line');
    await expect(recipes.first()).toBeVisible();
    for (let i = 0; i < (await recipes.count()); i++) {
      await recipes.nth(i).dispatchEvent('click');
      await check(`ren-${i}`);
    }
    console.log(`K900 ${size.id} ${JSON.stringify(bad)}`);
    expect(bad).toEqual([]);
  });
}
