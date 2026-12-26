// Helen (QT-1) · TC-041 đợt 2 · B1: chạy lại ca Fail đợt 1 (BAG-01/04-4, PARTY-22-1-1/1-5) + BAG còn lại (03-3, 03-5, 04-5, 04-6, 05-2, 05-3). Không cần relay.
import { test, type Page } from '@playwright/test';
import { chk, ev, expect, newPlayer, rec, shot, sleep, markShot, state, SA, OUT } from './common';
import { skipTutorials, waitForMaze } from '../../../../tests/e2e/helpers';
import { writeFileSync } from 'node:fs';

const SIZES = [{ w: 667, h: 375, tag: '667x375' }, { w: 932, h: 430, tag: '932x430' }];
const HEROES = [{ cls: 'ranger', g: 'female', col: '#2E8B57', name: 'Bơ' }, { cls: 'guardian', g: 'male', col: '#2F6BFF', name: 'Sữa' }, { cls: 'mage', g: 'male', col: '#6A3DE8', name: 'Kem' }];
const COLS = { left: ['helmet', 'armor', 'shield', 'pants', 'boots'], right: ['necklace', 'gloves', 'weapon', 'ring', 'belt'] };

async function boot(browser: any, w: number, h: number, sa = SA) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page: Page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Thử'); await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate((s) => (window as any).__mcaSafeArea(s.t, s.r, s.b, s.l), sa);
  return { ctx, page };
}
const GRANT = "{ items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }, { templateId: 'forest_helmet', level: 1, rarity: 'common' }], gold: 555 }";
async function openBag(page: Page, cls: string, g: string, name: string) {
  const id = await ev<string>(page, `const c = await app.createCharacter({ name: '${name}', classId: '${cls}', gender: '${g}' }); return c.id;`);
  await ev(page, `await app.openBase('${id}', 'bag');`);
  await expect(page.getByTestId('bag-doll')).toBeVisible();
  return id;
}
const geom = (page: Page) => page.evaluate(() => {
  const f = document.querySelector('[data-testid=bag-doll]') as HTMLElement; const r = f.getBoundingClientRect();
  const slots: Record<string, number[]> = {};
  for (const s of document.querySelectorAll<HTMLElement>('.doll-slot')) { const q = s.getBoundingClientRect(); slots[s.dataset.testid!.replace('doll-slot-', '')] = [Math.round(q.left - r.left), Math.round(q.top - r.top), Math.round(q.width), Math.round(q.height)]; }
  const chips = [...document.querySelectorAll<HTMLElement>('.bag-groups-row .chip')].map((c) => { const q = c.getBoundingClientRect(); return [c.getAttribute('aria-label'), Math.round(q.width), Math.round(q.height)]; });
  const hero = document.querySelector('[data-testid=doll-hero]') as HTMLElement;
  return { fw: Math.round(r.width), fh: Math.round(r.height), cls: getComputedStyle(f).getPropertyValue('--cls').trim(), slots, chips, heroW: hero?.getBoundingClientRect().width, pet: !!document.querySelector('[data-testid=doll-slot-pet]'), pageScroll: document.documentElement.scrollHeight - document.documentElement.clientHeight };
});

test('B1 balo búp bê: chạy lại BUG-041-01 + ca còn lại', async ({ browser }) => {
  test.setTimeout(900_000);
  const res: Record<string, any> = {};
  for (const S of SIZES) {
    for (const H of HEROES) {
      const { ctx, page } = await boot(browser, S.w, S.h);
      await openBag(page, H.cls, H.g, H.name);
      await ev(page, `await app.cmd('dev.grant', ${GRANT});`);
      await sleep(400);
      const gm = await geom(page); res[`${H.cls}-${S.tag}`] = gm;
      const want = S.w === 667 ? 48 : 56;
      const id = `TC-BAG-01-${S.w === 667 ? [1, 3, 5][HEROES.indexOf(H)] : [2, 4, 6][HEROES.indexOf(H)]}`;
      const evid = await shot(page, `${id}_${H.cls}-${S.tag}`);
      const slotsAll = Object.entries(gm.slots);
      const sizes = [...new Set(slotsAll.map(([, v]) => v[2]))];
      const colOk = COLS.left.every((s, i) => Math.abs(gm.slots[s]![0] - gm.slots[COLS.left[0]!]![0]) <= 1 && (i === 0 || gm.slots[s]![1] > gm.slots[COLS.left[i - 1]!]![1])) && COLS.right.every((s, i) => Math.abs(gm.slots[s]![0] - gm.slots[COLS.right[0]!]![0]) <= 1 && (i === 0 || gm.slots[s]![1] > gm.slots[COLS.right[i - 1]!]![1]));
      const base = `10 ô=${slotsAll.length}, cột trái→phải đúng=${colOk}, quầng ${gm.cls} (${H.col}), pet=${gm.pet}, ô ${sizes.join('/')} px (spec ${want}), khung ${gm.fw}×${gm.fh}`;
      if (slotsAll.length !== 10 || !colOk || gm.cls.toLowerCase() !== H.col.toLowerCase() || gm.pet) rec(id, 'Fail', base, evid);
      else if (S.w === 667 && sizes.length === 1 && sizes[0] === 44) rec(id, 'Pass*', `${base} — ô 44 chấp nhận theo DECISIONS BUG-041 (667 giữ 44 px vì không cuộn; Dom sửa DES)`, evid);
      else if (sizes.length === 1 && sizes[0] === want && (S.w === 667 || gm.fw === 294 || gm.fw === 380)) rec(id, S.w === 932 && gm.fw === 294 ? 'Pass*' : 'Pass', `${base}${S.w === 932 ? ' — khung 294 chấp nhận theo TRD-02 (≥860)' : ''}`, evid);
      else rec(id, 'Fail', base, evid);
      if (H.cls === 'guardian') {
        // 04-4 nhóm: 7 nút, không "Đang mặc", búp bê luôn hiện ở mọi nhóm
        const names = gm.chips.map((c) => c[0]); const mins = Math.min(...gm.chips.map((c) => c[1] as number));
        let docVis = true;
        for (let i = 0; i < gm.chips.length; i++) { await page.locator('.bag-groups-row .chip').nth(i).tap(); await sleep(150); if (!(await page.getByTestId('bag-doll').isVisible())) docVis = false; }
        const t = `${S.tag}: ${gm.chips.length} nút nhóm (${names.join(',')}), nhỏ nhất ${mins}×${gm.chips[0]![2]} px, búp bê hiện ở mọi nhóm=${docVis}`;
        const ok = gm.chips.length === 7 && !names.some((n) => /đang mặc/i.test(String(n))) && docVis;
        res[`04-4-${S.tag}`] = { ok, t, mins };
        if (S.w === 932) rec('TC-BAG-04-4·cỡ B', ok && mins >= 44 ? (mins >= 48 ? 'Pass' : 'Pass*') : 'Fail', `${t}${mins < 48 ? ' (nút 44 px đạt ≥44; DES ghi 48 — theo quyết định BUG-041 giữ 44)' : ''}`);
        else rec('TC-BAG-04-4·cỡ A', ok ? 'Pass' : 'Fail', t);
      }
      await ctx.close();
    }
  }
  writeFileSync(`${OUT}/b1-geom.json`, JSON.stringify(res, null, 1));
});

test('B1b balo: 03-3, 03-5, 04-5, 04-6, 05-2, 05-3', async ({ browser }) => {
  test.setTimeout(900_000);
  for (const S of SIZES) {
    const { ctx, page } = await boot(browser, S.w, S.h);
    const id = await openBag(page, 'guardian', 'male', 'Sữa');
    await ev(page, `await app.cmd('dev.grant', { items: [{ templateId: 'forest_helmet', level: 1, rarity: 'common' }, { templateId: 'forest_helmet', level: 1, rarity: 'legendary' }] });`);
    await sleep(500);
    // mặc mũ thường → bag còn mũ huyền thoại tốt hơn ▲
    await chk(`TC-BAG-03-5·${S.tag}`, async () => {
      await page.locator('[data-testid=bag-item]').first().tap(); // chi tiết
      const st = await state(page);
      const cmn = st.owned.find((o) => o.slot === 'helmet' && o.r === 'common')!;
      await ev(page, `await app.cmd('item.equip', { itemId: '${cmn.id}' });`);
      await sleep(500);
      const up1 = await page.locator('.doll-slot[data-testid=doll-slot-helmet] .doll-up').count();
      const upItems = await page.locator('.bag-item .up').count();
      await markShot(page, '[data-testid=doll-slot-helmet]', `TC-BAG-03-5_${S.tag}`);
      const leg = st.owned.find((o) => o.slot === 'helmet' && o.r === 'legendary')!;
      await ev(page, `await app.cmd('item.equip', { itemId: '${leg.id}' });`);
      await sleep(500);
      const up2 = await page.locator('.doll-slot[data-testid=doll-slot-helmet] .doll-up').count();
      expect(upItems + up1, 'có ▲ khi kho có món tốt hơn').toBeGreaterThan(0);
      expect(up2, 'còn ▲ khi đã mặc món tốt nhất').toBe(0);
      return `mặc mũ Thường: ▲ ở ô Mũ=${up1}, ▲ ở lưới=${upItems}; mặc mũ Huyền thoại (tốt nhất): ▲ ô Mũ=${up2}`;
    }, `Docs/qa/tc041-run3/TC-BAG-03-5_${S.tag}.png`);
    // 03-3 chọn ô
    await chk(`TC-BAG-03-3·${S.tag}`, async () => {
      await page.getByTestId('doll-slot-armor').tap(); await sleep(200);
      const c1 = await page.locator('.doll-slot.chosen').count();
      await page.getByTestId('doll-slot-helmet').tap(); await sleep(200);
      const c2 = await page.locator('.doll-slot.chosen').count();
      const a = await page.locator('.doll-slot.chosen').evaluate((e) => { const s = getComputedStyle(e); return [s.animationName, s.animationDuration, s.outlineColor, s.outlineWidth]; });
      await markShot(page, '.doll-slot.chosen', `TC-BAG-03-3_${S.tag}`);
      expect(c1).toBeLessThanOrEqual(1); expect(c2, 'một ô được chọn tại một thời điểm').toBe(1);
      expect(a[1]).toBe('1.2s'); expect(a[0]).toContain('doll-pulse');
      return `chọn ô trống rồi ô có đồ: ${c1}/${c2} ô chosen; animation ${a[0]} ${a[1]}, vòng ${a[2]} ${a[3]}`;
    }, `Docs/qa/tc041-run3/TC-BAG-03-3_${S.tag}.png`);
    await chk(`TC-BAG-04-6·${S.tag}`, async () => {
      const txt = await page.locator('.doll-stats li').evaluateAll((e) => e.map((x) => (x.getAttribute('title') ?? '') + '=' + (x.querySelector('b')?.textContent ?? x.textContent)));
      const defBefore = await page.locator('.doll-stats li').nth(3).textContent();
      await ev(page, `await app.cmd('dev.grant', { items: [{ templateId: 'forest_armor', level: 1, rarity: 'rare' }] });`);
      await sleep(400);
      const st = await state(page); const arm = st.owned.find((o) => o.slot === 'armor' && !o.worn);
      if (arm) await ev(page, `await app.cmd('item.equip', { itemId: '${arm.id}' });`);
      await sleep(500);
      const defAfter = await page.locator('.doll-stats li').nth(3).textContent();
      await markShot(page, '.doll-stats', `TC-BAG-04-6_${S.tag}`);
      expect(txt.length, `dải ${txt.join(' | ')}`).toBe(5);
      return `dải chỉ số: ${txt.join(' | ')}; DEF trước/sau mặc Áo: "${defBefore}" → "${defAfter}"${arm ? '' : ' (không có mẫu áo để mặc)'}`;
    }, `Docs/qa/tc041-run3/TC-BAG-04-6_${S.tag}.png`);
    await ctx.close();
  }
  // 05-3 rm + 05-2 bàn phím (cỡ A và B)
  for (const S of SIZES) {
    const { ctx, page } = await boot(browser, S.w, S.h);
    await ev(page, `app.updateSettings({ reduceMotion: true });`);
    await openBag(page, 'guardian', 'male', 'Sữa');
    await ev(page, `await app.cmd('dev.grant', { items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] });`);
    await sleep(500);
    await chk(`TC-BAG-05-3·${S.tag}`, async () => {
      await page.getByTestId('doll-slot-helmet').tap(); await sleep(200);
      const a = await page.locator('.doll-slot.chosen').evaluate((e) => { const s = getComputedStyle(e); return [s.animationName, s.outlineStyle, s.outlineWidth]; });
      const st = await state(page); const h = st.owned.find((o) => o.slot === 'helmet' && !o.worn)!;
      await page.locator('[data-testid=bag-item]').first().tap();
      await page.getByTestId('equip').tap(); await sleep(150);
      const has = await page.locator('.doll-slot.has').count();
      await markShot(page, '.doll-slot.chosen,.doll-slot.has', `TC-BAG-05-3_${S.tag}`);
      expect(a[0]).toBe('none'); expect(a[1]).not.toBe('none'); expect(has).toBeGreaterThanOrEqual(1);
      return `rm: animation=${a[0]}, vòng chọn tĩnh ${a[1]} ${a[2]} vẫn thấy; Mặc → món vào ô ngay (${has} ô có đồ sau 150 ms)`;
    }, `Docs/qa/tc041-run3/TC-BAG-05-3_${S.tag}.png`);
    await ctx.close();
  }
  {
    const { ctx, page } = await boot(browser, 667, 375);
    await chk('TC-BAG-05-2', async () => {
      await page.keyboard.press('Tab'); await sleep(800);
      const open = await page.getByTestId('bag-doll').isVisible().catch(() => false);
      let order: string[] = [];
      if (open) {
        await page.getByTestId('doll-slot-helmet').focus().catch(() => {});
        order = await page.evaluate(() => [...document.querySelectorAll('[data-nav]')].filter((e) => (e as HTMLElement).offsetParent).map((e) => (e as HTMLElement).dataset.testid ?? e.getAttribute('aria-label') ?? e.textContent!.trim()).slice(0, 14));
        await page.keyboard.press('Tab'); await page.keyboard.press('ArrowRight'); await sleep(200);
        await page.keyboard.press('Escape');
      }
      const closedBy = await page.getByTestId('bag-doll').count();
      expect(open, 'Tab mở Balo').toBe(true);
      return `Tab mở Balo=${open}; thứ tự data-nav: ${order.join(' → ')}; sau Esc Balo còn ${closedBy}`;
    });
    await ctx.close();
  }
});
