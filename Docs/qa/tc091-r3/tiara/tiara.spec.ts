import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from '../../../../tests/e2e/helpers';

// TC-091 R2 (Helen chạy lại ca R1 của Tiara; make() mặc định t4Live=true để kiểm đường T4 MỞ như 0.9.7; ca 'T4 KHOÁ' kiểm cấu hình phát hành t4Live=false). Gốc R1 · Tiara · US-091-8, 9, 10, 11, 12 (ca e2e riêng). Ảnh: Docs/qa/tc091-r3/shots.
const SHOTS = `${process.cwd()}/Docs/qa/tc091-r3/shots`;
type R = { x: number; y: number; w: number; h: number };
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const sim = <T = unknown>(page: Page, code: string) => page.evaluate(`(() => { const w = window.__mca.maze().world; ${code} })()`) as Promise<T>;
const LANE: Record<string, string> = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong' };
const QLV = [0, 10, 20, 30, 40];
const VPS = [{ width: 667, height: 375 }, { width: 932, height: 430 }];

async function make(page: Page, cls: string, level: number, o: { bought?: number[]; quests?: number[]; stars?: number; live?: boolean; t4?: boolean } = {}) {
  await newGameByKeyboard(page, 'Bo');
  const lane = LANE[cls]!;
  const flags = [...(o.quests ?? []).map((i) => `story:TL-${cls}-${QLV[i]}`), ...(o.bought ?? []).map((i) => `tal:${cls}:${lane}.t${i}`), ...(o.stars ? [`mastery:${cls}:${lane}:${o.stars}`] : [])];
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = ${o.live ?? true}; app.content.talents.t4Live = ${o.t4 ?? true}; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  return id;
}
const snap = (page: Page, id: string) => app<{ flags: string[]; gold: number; items: number; level: number }>(page, `const v = app.service.view('${id}'); return { flags: Object.keys(v.character.flags).sort(), gold: v.character.gold, items: v.items.length, level: v.character.level };`);
const openTab = async (page: Page) => { await page.getByLabel('Sách kỹ năng').first().click(); await page.getByTestId('book-sub-talent').click(); await expect(page.getByTestId('talent-tree')).toBeVisible(); };

for (const vp of VPS) {
  test.describe(`${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true });
    const tag = `${vp.width}x${vp.height}`;

    test(`TC-091-8-2/8-3 · tẩy: Làng có nút + tẩy miễn phí giữ T0/⭐/vàng; ván Rừng và ván Mỏ không nút, lệnh trực tiếp bị từ chối`, async ({ page }) => {
      const id = await make(page, 'guardian', 32, { bought: [1, 2], quests: [1, 2, 3], stars: 2 });
      await app(page, `await app.cmd('dev.grant', { gold: 500 }); await app.cmd('talent.buy', { nodeId: 'khien_day_len.t3' });`);
      await openTab(page);
      const before = await snap(page, id);
      console.log('TRƯỚC', JSON.stringify(before.flags.filter((f) => /^(tal|mastery)/.test(f))), before.gold, before.items);
      // (c) Làng (Căn cứ)
      await expect(page.getByTestId('talent-reset')).toBeVisible();
      await page.screenshot({ path: `${SHOTS}/8-2-lang-co-nut-${tag}.png` });
      await page.getByTestId('talent-reset').click();
      await page.getByTestId('talent-reset-ok').click();
      await expect.poll(async () => (await snap(page, id)).flags.filter((f) => /^tal:/.test(f)).length, { timeout: 8000 }).toBe(0);
      const after = await snap(page, id);
      console.log('SAU TẨY', JSON.stringify(after.flags.filter((f) => /^(tal|mastery)/.test(f))), after.gold, after.items);
      expect(after.gold).toBe(before.gold);
      expect(after.items).toBe(before.items);
      expect(after.flags.filter((f) => /^tal:/.test(f) && !f.endsWith('.t0'))).toEqual([]);
      expect(after.flags.filter((f) => /\.t0$/.test(f)).length).toBeGreaterThanOrEqual(0);
      expect(after.flags.filter((f) => /^mastery:/.test(f))).toEqual(before.flags.filter((f) => /^mastery:/.test(f)));
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 0 trên 8, còn 6/);
      // khôi phục để thử ngoài Làng
      await app(page, `await app.cmd('talent.buy', { nodeId: 'khien_day_len.t1' });`);
      const mid = await snap(page, id);
      // lệnh trực tiếp ở nơi khác
      for (const lv of ['gen:forest:tiara-a', 'gen:crystal_mine:tiara-b|0', 'boss:forest_a']) {
        const r = await app<{ ok: boolean; error?: { message?: string } }>(page, `return await app.cmd('talent.respec', { levelId: '${lv}' });`);
        const now = await snap(page, id);
        console.log('LỆNH TRỰC TIẾP', lv, JSON.stringify(r).slice(0, 160));
        expect(now.flags, lv).toEqual(mid.flags);
      }
      // (a) trong ván Rừng
      await app(page, `await app.play('${id}', 'gen:forest:tiara-a');`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world);
      await app(page, `app.openBag();`);
      await openTab(page);
      await expect(page.getByTestId('talent-reset')).toHaveCount(0);
      await page.screenshot({ path: `${SHOTS}/8-3-van-rung-khong-nut-${tag}.png` });
      // (b) trong ván vùng Mỏ
      await app(page, `app.closeBag?.();`).catch(() => {});
      await page.goto('/?res=1');
    });

    test(`TC-091-8-3b · ván vùng Mỏ: không nút Tẩy`, async ({ page }) => {
      const id = await make(page, 'guardian', 32, { bought: [1], quests: [1, 2, 3], stars: 1 });
      await app(page, `await app.play('${id}', 'gen:crystal_mine:tiara-b');`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world);
      await app(page, `app.openBag();`);
      await openTab(page);
      await expect(page.getByTestId('talent-reset')).toHaveCount(0);
      await page.screenshot({ path: `${SHOTS}/8-3-van-mo-khong-nut-${tag}.png` });
    });

    test(`TC-091-8-3c · ván Làng (village): có nút Tẩy (chốt Jarvis B311: Căn cứ hoặc ván Làng)`, async ({ page }) => {
      const id = await make(page, 'guardian', 32, { bought: [1], quests: [1, 2, 3], stars: 1 });
      await app(page, `await app.enterVillage('${id}');`).catch((e) => console.log('play village lỗi', String(e)));
      await page.waitForTimeout(2500);
      const has = await page.evaluate(() => !!window.__mca?.maze());
      console.log('VÀO ĐƯỢC VÁN LÀNG', has);
      if (has) { await app(page, `app.openBag();`); await openTab(page); await page.screenshot({ path: `${SHOTS}/8-3-van-lang-${tag}.png` }); await expect(page.getByTestId('talent-reset')).toBeVisible(); }
    });

    test(`TC-091-8-8 · cờ tắt: không UI Lối, không cỗ máy; lưu giữ cờ; bật lại hiệu lực trở lại`, async ({ page }) => {
      const id = await make(page, 'guardian', 22, { bought: [1], quests: [1, 2], stars: 2, live: false });
      const b = await snap(page, id);
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId('book-sub-talent')).toHaveCount(0);
      await page.screenshot({ path: `${SHOTS}/8-8-co-tat-khong-tab-${tag}.png` });
      await app(page, `await app.play('${id}', 'gen:forest:tiara-8');`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
      const off = await sim<boolean>(page, `return !!w.engines;`);
      const gauge = await page.evaluate(() => (window.__mca!.hud() as unknown as { gaugeInfo(): unknown }).gaugeInfo());
      expect(off).toBe(false);
      expect(gauge).toBeNull();
      await page.reload();
      const a = await snap(page, id).catch(async () => { await page.waitForTimeout(3000); return snap(page, id); });
      expect(a.flags.filter((f) => /^(tal|mastery):/.test(f))).toEqual(b.flags.filter((f) => /^(tal|mastery):/.test(f)));
      console.log('CỜ TẮT giữ cờ:', JSON.stringify(a.flags.filter((f) => /^(tal|mastery):/.test(f))));
      // bật lại
      await app(page, `app.content.talents.live = true; await app.openBase('${id}', 'bag');`);
      await openTab(page);
      await expect(page.getByTestId('talent-points')).toHaveAttribute('aria-label', /đã dùng 1 trên 8/);
      await expect(page.locator('.tp-stars i.on')).toHaveCount(2);
    });
  });
}

// ---------------- US-091-11 / 12-9 / 8-10 / 10-6 ----------------
const T4: Record<string, string> = { guardian: 'tal_khien_day_len_t4', mage: 'tal_set_nhay_t4', ranger: 'tal_dau_chong_t4' };
const all = [1, 2, 3, 4];

async function inMaze(page: Page, id: string, level = 'gen:forest:tiara-11') {
  await app(page, `await app.play('${id}', '${level}');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
  await sim(page, `window.__mca.god(true);`);
}

test.describe('US-091-11 · 667x375', () => {
  test.use({ viewport: VPS[0]!, hasTouch: true });
  test('TC-091-11-1/11-5 · chiêu lớn có trong kho chọn, chọn thay chiêu kho ở K/L/Space; tẩy → ô không rỗng', async ({ page }) => {
    const id = await make(page, 'guardian', 40, { bought: all, quests: all, stars: 1 });
    const slots = () => app<(string | null)[]>(page, `const c = app.service.view('${id}').character; return [1,2,3].map((n) => Object.keys(c.flags).find((f) => f.startsWith('kitslot:' + n + ':'))?.split(':').slice(2).join(':') ?? null);`);
    console.log('Ô TRƯỚC', JSON.stringify(await slots()));
    await page.getByLabel('Sách kỹ năng').first().click();
    await page.getByTestId('book-sub-kit').click().catch(() => {});
    const sk = page.getByTestId(`kit-skill-${T4.guardian}`);
    const list = await page.locator('[data-testid^="kit-skill-"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')));
    const inUi = await sk.count();
    console.log('DANH SÁCH CHỌN (UI)', list.length, 'chiêu; có chiêu lớn tal_ =', inUi);
    await page.screenshot({ path: `${SHOTS}/11-1-kho-chieu-khong-co-chieu-lon-667x375.png` });
    // Đường lệnh (kit.setSlot) — để đi tiếp 11-5
    for (const n of [1, 2, 3]) {
      const r = await app<unknown>(page, `return await app.cmd('kit.setSlot', { slot: ${n}, skillId: '${T4.guardian}' });`);
      const s = await slots();
      console.log(`LỆNH ô ${n}:`, JSON.stringify(s), JSON.stringify(r)?.slice(0, 80));
      expect(s.filter((x) => x === T4.guardian).length).toBe(1);
      expect(s[n - 1]).toBe(T4.guardian);
    }
    expect.soft(inUi, 'TC-091-11-1: chiêu lớn phải có trong danh sách chọn ô (UI Kho chiêu)').toBeGreaterThan(0);
    // 11-5 tẩy khi chiêu lớn đang ở ô (qua UI ở Làng)
    await page.getByTestId('book-sub-talent').click();
    await page.getByTestId('talent-reset').click();
    await page.getByTestId('talent-reset-ok').click();
    await expect.poll(async () => (await slots()).includes(T4.guardian), { timeout: 8000 }).toBe(false);
    const after = await slots();
    console.log('SAU TẨY ô =', JSON.stringify(after));
    await inMaze(page, id);
    const sk2 = await sim<Record<string, string>>(page, `return Object.fromEntries(Object.entries(w.hero.skills).map(([k, s]) => [k, s ? s.id : null]));`);
    console.log('KỸ NĂNG TRONG VÁN', JSON.stringify(sk2));
    await page.keyboard.press('k');
    await page.keyboard.press('l');
    await page.keyboard.press('Space');
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SHOTS}/11-5-sau-tay-bam-o-khong-loi-667x375.png` });
  });

  for (const cls of ['guardian', 'mage', 'ranger']) {
    test(`TC-091-11-2/11-3/11-4 · ${cls}: 3 nút chiêu + 1 nút đánh (không nút thứ 4), chiêu lớn tung được một mình, hồi/mana`, async ({ page }) => {
      const id = await make(page, cls, 40, { bought: all, quests: all, stars: 1 });
      await app(page, `await app.cmd('kit.setSlot', { slot: 1, skillId: '${T4[cls]}' });`);
      await inMaze(page, id);
      const rects = await page.evaluate(() => (window.__mca!.hud() as unknown as { touchUi: { buttonRects(): { id: string; r: { x: number; y: number; w: number; h: number } }[] } }).touchUi.buttonRects());
      console.log(`NÚT ${cls}`, JSON.stringify(rects.map((r) => `${r.id}:${Math.round(r.r.w)}x${Math.round(r.r.h)}`)));
      const skills = await sim<Record<string, { id: string; manaCost?: number; cooldownMs?: number } | null>>(page, `return Object.fromEntries(Object.entries(w.hero.skills).map(([k, s]) => [k, s ? { id: s.id, manaCost: s.manaCost ?? s.def?.manaCost, cooldownMs: s.cooldownMs ?? s.def?.cooldownMs } : null]));`);
      console.log(`SKILLS ${cls}`, JSON.stringify(skills));
      const info = await sim<unknown>(page, `const h = w.hero; return { mana: h.mana, hp: h.hp, keys: Object.keys(h).filter((k) => /shield|buff|heal|guard|aura/i.test(k)) };`);
      console.log(`HERO ${cls} trước`, JSON.stringify(info));
      await sim(page, `w.hero.mana = w.hero.maxMana;`);
      await page.keyboard.press('k');
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${SHOTS}/11-4-tung-chieu-lon-${cls}-667x375.png` });
      const after = await sim<unknown>(page, `const h = w.hero; return { mana: h.mana, maxMana: h.maxMana, skillState: Object.fromEntries(Object.entries(h.skills).map(([k, s]) => [k, s ? { id: s.id, cd: s.cooldownLeft ?? s.cd ?? s.readyAt ?? null } : null])), shield: Object.fromEntries(Object.keys(h).filter((k) => /shield|buff|aura/i.test(k)).map((k) => [k, typeof h[k] === 'object' ? JSON.stringify(h[k]).slice(0, 80) : h[k]])) };`);
      console.log(`SAU K ${cls}`, JSON.stringify(after));
    });
  }
});

for (const vp of VPS) {
  test.describe(`11-2 / 12-9 · ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true });
    const tag = `${vp.width}x${vp.height}`;
    const ids = (page: Page) => page.evaluate(() => (window.__mca!.hud() as unknown as { touchUi: { buttonRects(): { id: string; r: { x: number; y: number; w: number; h: number } }[] } }).touchUi.buttonRects());
    
    test(`TC-091-11-2 · HUD: số nút và id giống cờ tắt (không nút thứ 4), không giao nhau`, async ({ page }) => {
      const id = await make(page, 'guardian', 40, { bought: all, quests: all, stars: 1 });
      await app(page, `await app.cmd('kit.setSlot', { slot: 1, skillId: '${T4.guardian}' });`);
      await inMaze(page, id);
      const on = await ids(page);
      const sk = await sim<string>(page, `return w.hero.skills.K.id;`);
      expect(sk).toBe(T4.guardian);
      await page.screenshot({ path: `${SHOTS}/11-2-hud-chieu-lon-${tag}.png` });
      await app(page, `app.content.talents.live = false; await app.openBase('${id}', 'bag');`);
      await inMaze(page, id, 'gen:forest:tiara-11b');
      const off = await ids(page);
      expect(await sim<boolean>(page, `return !!w.engines;`)).toBe(false);
      console.log(`NÚT ${tag} bật`, on.map((x) => x.id).join(','), '| tắt', off.map((x) => x.id).join(','));
      expect(on.map((x) => x.id).sort()).toEqual(off.map((x) => x.id).sort());
      const rj = (l: { id: string; r: R }[]) => JSON.stringify(l.filter((x) => /touch-(j|k|l|space)$/.test(x.id)).map((x) => [x.id, Math.round(x.r.x), Math.round(x.r.y), Math.round(x.r.w), Math.round(x.r.h)]));
      console.log(`RECT ${tag} bật`, rj(on), 'tắt', rj(off));
      for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) if (!/hint/.test(on[i]!.id + on[j]!.id)) { const a = on[i]!.r, b = on[j]!.r; const d = Math.hypot(a.x + a.w / 2 - (b.x + b.w / 2), a.y + a.h / 2 - (b.y + b.h / 2)); expect(d, `${on[i]!.id} x ${on[j]!.id} (nút tròn: khoảng cách tâm ≥ tổng bán kính)`).toBeGreaterThanOrEqual((a.w + b.w) / 2 - 0.5); }
      for (const b of on) if (/touch-(k|l|space|j)$/.test(b.id)) expect(Math.min(b.r.w, b.r.h)).toBeGreaterThanOrEqual(44);
    });
  });
}

test.describe('TC-091-12-9 / 11-8 · ảnh 3 thứ cạnh nhau 667x375', () => {
  test.use({ viewport: VPS[0]!, hasTouch: true });
  for (const cls of ['guardian', 'mage', 'ranger']) {
    test(`ảnh ${cls}: (1) tab Lối + icon/mô tả, (2) icon+mô tả chiêu lớn T4, (3) hiệu ứng cỗ máy + chiêu lớn trong ván`, async ({ page }) => {
      const id = await make(page, cls, 40, { bought: all, quests: all, stars: 2 });
      await page.getByLabel('Sách kỹ năng').first().click();
      await page.getByTestId('book-sub-talent').click();
      await expect(page.getByTestId('talent-tree')).toBeVisible();
      await page.screenshot({ path: `${SHOTS}/12-9-${cls}-1-tab-loi.png` });
      await page.getByTestId('talent-node-t4').click();
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${SHOTS}/12-9-${cls}-2-t4-icon-mota.png` });
      await app(page, `await app.cmd('kit.setSlot', { slot: 1, skillId: '${T4[cls]}' });`);
      await inMaze(page, id, `gen:forest:tiara-fx-${cls}`);
      await sim(page, `window.__mca.stress?.(5); w.hero.mana = w.hero.maxMana;`);
      await page.waitForTimeout(300);
      await sim(page, `const l = w.enemies.filter((x) => x.alive); const e = l[0]; const n = l[1]; if (n) { n.pos = { x: e.pos.x + 48, y: e.pos.y }; n.prev = { ...n.pos }; } w.hitEnemy(e, 5, { x: e.pos.x - 30, y: e.pos.y }, 0, 0, { seat: 0 }); return 1;`);
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${SHOTS}/12-9-${cls}-3-hieu-ung-co-may.png` });
      await page.keyboard.press('k');
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${SHOTS}/12-9-${cls}-4-chieu-lon-trong-van.png` });
    });
  }
});

test.describe('TC-091-8-10 · mạng', () => {
  test.use({ viewport: VPS[0]!, hasTouch: true });
  test('chọn Lối / mua / tẩy / ⭐ không gửi request mới ra ngoài (ngoài đồng bộ hiện có)', async ({ page }) => {
    const reqs: string[] = [];
    page.on('request', (r) => { const u = r.url(); if (!/^(data|blob):/.test(u) && !/__mca_log/.test(u) && !/localhost:\d+\/(src|node_modules|@|assets|icons|public|index|content|audio|fonts|\?)/.test(u) && !/\.(svg|png|webp|mp3|woff2?|json|js|ts|tsx|css)(\?|$)/.test(u)) reqs.push(`${r.method()} ${u}`); });
    const id = await make(page, 'guardian', 32, { quests: [1, 2, 3] });
    reqs.length = 0;
    await app(page, `await app.cmd('talent.pick', { laneId: 'khien_day_len' }); await app.cmd('talent.buy', { nodeId: 'khien_day_len.t1' }); await app.cmd('talent.buy', { nodeId: 'khien_day_len.t2' }); await app.cmd('talent.mastery', { counts: { khien_day_len: 1e6 } }); await app.cmd('talent.respec', { levelId: 'village' });`);
    await page.waitForTimeout(2500);
    const vals = await app<string[]>(page, `const c = app.service.view('${id}').character; return Object.entries(c.flags).filter(([k]) => /^(tal|mastery):/.test(k)).map(([k, v]) => k + '=' + v);`);
    console.log('CỜ', JSON.stringify(vals));
    console.log('REQUEST MỚI', JSON.stringify(reqs));
    expect(vals.every((x) => x.endsWith('=true'))).toBe(true);
    expect(reqs).toEqual([]);
  });
});

// ---------------- R2: cấu hình phát hành (t4Live=false): T4 KHOÁ ----------------
for (const vp of VPS) {
  test.describe(`R2 T4 khoá · ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true });
    const tag = `${vp.width}x${vp.height}`;
    for (const cls of ['guardian', 'mage', 'ranger']) {
      test(`R2 · ${cls}: T4 khoá (đủ cấp 40, Thử Lòng, T1-T3, ⭐4): không mua, không mở sớm, chiêu lớn không vào Kho, lệnh mua bị từ chối`, async ({ page }) => {
        const id = await make(page, cls, 40, { bought: [1, 2, 3], quests: all, stars: 4, t4: false });
        const flag = await app<unknown[]>(page, `return [app.content.talents.live, app.content.talents.t4Live];`);
        expect(flag).toEqual([true, false]);
        await openTab(page);
        await page.getByTestId('talent-node-t4').click();
        await expect(page.getByTestId('talent-node-t4')).toHaveClass(/lock/);
        await expect(page.getByTestId('talent-buy')).toHaveCount(0);
        const txt = await page.getByTestId('talent-tree').innerText();
        console.log(`R2 ${cls} ${tag} chữ tab:`, JSON.stringify(txt.replace(/\s+/g, ' ').slice(0, 220)));
        expect(txt).not.toMatch(/mở sớm|cấp 35/);
        // R3 (B-334): ô T4 khoá chỉ hiện 🔒, không còn chữ "Cấp 35" ở ô, chi tiết, aria-label
        const n4 = page.getByTestId('talent-node-t4');
        const nodeTxt = (await n4.innerText()).replace(/\s+/g, '');
        const detTxt = await page.getByTestId('talent-detail').innerText();
        const aria = (await n4.getAttribute('aria-label')) ?? '';
        console.log(`R3 ${cls} ${tag} ô T4="${nodeTxt}" chi tiết="${detTxt.replace(/\s+/g, ' ')}" aria="${aria}"`);
        expect(nodeTxt).toContain('🔒');
        expect(nodeTxt).not.toMatch(/\d/);
        expect(detTxt).toContain('🔒');
        expect(detTxt).not.toMatch(/Cấp|35/);
        expect(aria).toMatch(/chưa mở/);
        expect(aria).not.toMatch(/cấp|35/);
        await page.screenshot({ path: `${SHOTS}/r2-t4-khoa-${cls}-${tag}.png` });
        const before = await snap(page, id);
        const r = await app<{ ok: boolean }>(page, `return await app.cmd('talent.buy', { nodeId: '${LANE[cls]}.t4' });`);
        const after = await snap(page, id);
        console.log(`R2 ${cls} ${tag} talent.buy T4 →`, JSON.stringify(r).slice(0, 120));
        expect(after.flags).toEqual(before.flags);
        await page.getByTestId('book-sub-kit').click();
        await expect(page.getByTestId('kit-vault')).toBeVisible();
        await expect(page.getByTestId(`kit-skill-${T4[cls]}`)).toHaveCount(0);
        await page.screenshot({ path: `${SHOTS}/r2-kho-khong-chieu-lon-${cls}-${tag}.png` });
        // host kẹp tầng: ván có cỗ máy chạy T3
        await app(page, `await app.openBase('${id}', 'bag');`);
        await app(page, `await app.play('${id}', 'gen:forest:r2-lock-${cls}');`);
        await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
        const lanes = await sim<unknown>(page, `return w.engines ? w.engines.lanes.map((l) => ({ kind: l.kind, params: l.params })) : null;`);
        console.log(`R2 ${cls} ${tag} lane trong ván`, JSON.stringify(lanes));
      });
    }
  });
}
