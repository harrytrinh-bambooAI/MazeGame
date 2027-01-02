// TC-103-HE-TANG4 · hệ (AC-103E). Hệ đang tắt: bật bằng `?he`, ID thử. Mã ca trong tên bài, bỏ «TC-103».
// Chạy: PW_PORT=5382 RELAY_PORT=5491 npx playwright test --project=chromium --workers=1 tests/e2e/elements_103.spec.ts
//   ảnh: SHOTS=<thư mục> · số đo: RESULTS=<tệp jsonl> · ca máy cũ: OLD_BASE=http://localhost:<cổng bản 1.0.2 thật>
import { expect, test, type Page } from '@playwright/test';
import { btn, cues, enter, ev, face, foeFor, hit, myElements, place, said, SKILL_BTN, snap, solo, spySound, tc, ticks, until } from './modes103';
import { closeAll, create, join, player, startRelay, stopRelay, type P } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);
test.setTimeout(400_000);

const OLD = process.env['OLD_BASE'];
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const SIZES = [[667, 375], [932, 430]] as const;

for (const r3d of ['', 'voxel']) {
  test(`E-2-1-1 ${r3d || '2D'}: 5 vùng, 10 hệ có vòng + hình riêng (ảnh cho Dom, gồm đen trắng)`, async ({ page }) => {
    await page.setViewportSize({ width: 932, height: 430 });
    await solo(page, `&he${r3d ? `&r3d=${r3d}` : ''}`);
    const ten = await ev<string[]>(page, 'return app.content.combat.elements.cycles.flat();');
    for (const region of REGIONS) {
      await enter(page, `gen:${region}:e386`);
      const marks = await ev<{ el: string; icon: string; color: string }[]>(page, `
        const path = '/src/domain/elementMarks.ts'; const { elementMark } = await import(path);
        const out = []; let i = 0;
        for (const el of app.content.combat.elements.cycles.flat()) {
          const d = [...app.content.enemies.values()].find((x) => x.element === el && !x.boss);
          if (!d) continue;
          const h = w.hero; const e = w.spawnEnemy(d.id, Math.floor(h.pos.x / 32), Math.floor(h.pos.y / 32));
          e.pos = { x: h.pos.x - 144 + (i % 5) * 72, y: h.pos.y - 48 + Math.floor(i / 5) * 96 }; e.prev = { ...e.pos }; w.stunEnemy(e, 1e9); i++;
          const mk = elementMark(w, e); out.push({ el, icon: mk?.icon ?? '', color: String(mk?.color ?? '') });
        }
        return out;`);
      await ticks(page, 600);
      tc('E-2-1-1', marks.length === ten.length && marks.every((m) => m.icon) && new Set(marks.map((m) => m.icon)).size === marks.length, { r3d, region, thieuQuai: ten.filter((e) => !marks.some((m) => m.el === e)), marks });
      await snap(page, `E-2-1-1_${r3d || '2d'}_${region}`);
      await page.evaluate(() => (document.body.style.filter = 'grayscale(1)'));
      await snap(page, `E-2-1-1_${r3d || '2d'}_${region}_den-trang`);
      await page.evaluate(() => (document.body.style.filter = ''));
    }
  });
}

for (const [w0, h0] of SIZES) {
  test.describe(`cảm ứng ${w0}`, () => {
    test.use({ viewport: { width: w0, height: h0 }, hasTouch: true, isMobile: true });
    test(`E-2-2-1 cảm ứng ${w0}x${h0}: hình hệ ở góc nút, ▲ / ▽ theo quái đang nhắm, không chữ số`, async ({ page }) => {
      await solo(page, '&he');
      const mine = await myElements(page);
      tc('E-2-2-1', mine.length > 0, { w: w0, mine });
      for (const adv of [1, -1, 0] as const) {
        for (const { key, el } of mine) {
          await ev(page, 'w.enemies.length = 0;');
          const foe = await foeFor(page, el, adv);
          if (!foe) continue;
          await face(page, 'd');
          await place(page, foe);
          const want = adv > 0 ? '▲' : adv < 0 ? '▽' : '';
          await expect.poll(async () => (await btn(page, SKILL_BTN[key])).adv, { timeout: 30_000 }).toBe(want).catch(() => {});
          const b = await btn(page, SKILL_BTN[key]);
          tc('E-2-2-1', b.adv === want && b.el !== '' && !/[0-9A-Za-zÀ-ỹ]/.test(b.el + b.adv), { w: w0, key, el, foe, adv, nut: b });
        }
        await snap(page, `E-2-2-1_${w0}_${adv}`);
      }
    });
  });
}

/** Chữ hình hệ / ▲ ▽ trên ô chiêu của HUD máy tính (canvas). */
const hudSlots = (page: Page) =>
  ev<{ el: string; adv: string }[]>(page, `const out = []; const walk = (l) => { for (const o of l) { const adv = o.getData?.('adv'); if (adv) out.push({ el: o.getData('el')?.text ?? '', adv: adv.text }); if (o.list) walk(o.list); } }; walk(mca.hud().children.list); return out;`);
for (const [w0, h0] of SIZES) {
  test(`E-2-2-1 chuột + phím ${w0}x${h0}: ô chiêu HUD có hình hệ và ▲ / ▽`, async ({ page }) => {
    await page.setViewportSize({ width: w0, height: h0 });
    await solo(page, '&he');
    const [first] = await myElements(page);
    for (const adv of [1, -1, 0] as const) {
      await ev(page, 'w.enemies.length = 0;');
      const foe = await foeFor(page, first!.el, adv);
      if (!foe) continue;
      await face(page, 'd');
      await place(page, foe);
      const want = adv > 0 ? '▲' : adv < 0 ? '▽' : '';
      await expect.poll(async () => (await hudSlots(page)).some((s) => s.el && s.adv === want), { timeout: 30_000 }).toBe(true).catch(() => {});
      const s = await hudSlots(page);
      tc('E-2-2-1', s.some((x) => x.el && x.adv === want) && s.every((x) => !/[0-9]/.test(x.el + x.adv)), { w: w0, adv, slots: s });
    }
    await snap(page, `E-2-2-1_phim_${w0}`);
  });
}

/** Hai máy vào một ván mê cung bật hệ. */
async function duo(browser: Parameters<typeof player>[0], query = '&he', base?: string) {
  const A = await player(browser, 'Bo', { query, size: { width: 932, height: 430 } });
  const B = await player(browser, 'Kem', { query, size: { width: 932, height: 430 }, ...(base ? { base } : {}) });
  await join(B.page, await create(A.page));
  return { A, B };
}
async function start(host: P, others: P[]) {
  await host.page.getByTestId('lobby-start').tap();
  for (const m of [host, ...others]) await until(m.page, `mca.party() && w && w.level.id !== 'village' && w.time > 200`, 120_000);
  await ev(host.page, 'mca.god(true); w.enemies.length = 0;');
}

test('E-2-2-2 hai máy nhắm hai quái khác hệ: mỗi máy ▲ / ▽ theo bé của máy đó', async ({ browser }) => {
  const { A, B } = await duo(browser);
  await start(A, [B]);
  const [a] = await myElements(A.page);
  const [b] = await myElements(B.page);
  await ev(A.page, 'const h = w.heroes[0]; mca.partyMove(1, Math.floor(h.pos.x / 32), Math.floor(h.pos.y / 32) + 4);');
  await face(A.page, 'd');
  await face(B.page, 'a');
  await place(A.page, (await foeFor(A.page, a!.el, 1))!, 0, 2);
  await place(A.page, (await foeFor(A.page, b!.el, -1))!, 1, -2);
  await expect.poll(async () => (await btn(A.page, SKILL_BTN[a!.key])).adv + (await btn(B.page, SKILL_BTN[b!.key])).adv, { timeout: 30_000 }).toBe('▲▽').catch(() => {});
  const got = [await btn(A.page, SKILL_BTN[a!.key]), await btn(B.page, SKILL_BTN[b!.key])];
  tc('E-2-2-2', got[0]!.adv === '▲' && got[1]!.adv === '▽', { a, b, got });
  await snap(A.page, 'E-2-2-2_may-A');
  await snap(B.page, 'E-2-2-2_may-B');
});

test('E-2-3-1 trúng mạnh / yếu: tiếng đúng loại, 5 đòn dồn ≤ 1 tiếng mỗi 300 ms, tắt tiếng còn hình', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 430 });
  await solo(page, '&he');
  await spySound(page);
  const [first] = await myElements(page);
  for (const [adv, cue] of [[1, 'elemUp'], [-1, 'elemDown']] as const) {
    await ev(page, 'w.enemies.length = 0;');
    const uid = await place(page, (await foeFor(page, first!.el, adv))!);
    await ticks(page, 500);
    const from = (await cues(page)).length;
    for (let i = 0; i < 5; i++) { await hit(page, uid, first!.el); await ticks(page, 40); }
    await ticks(page, 100);
    const got = (await cues(page)).slice(from).filter((c) => c.c.startsWith('elem'));
    tc('E-2-3-1', got.length >= 1 && got.every((c) => c.c === cue) && got.every((c, i) => i === 0 || c.t - got[i - 1]!.t >= 300), { adv, got });
    await snap(page, `E-2-3-1_${cue}`);
  }
  await ev(page, 'app.updateSettings({ muted: true }); w.enemies.length = 0;');
  const uid = await place(page, (await foeFor(page, first!.el, 1))!);
  await hit(page, uid, first!.el);
  await ticks(page, 80);
  await snap(page, 'E-2-3-1_tat-tieng-van-co-dau');
});

test('E-2-4-1 giảm chuyển động: dấu ▲ đứng yên, không nảy (2 ảnh để soát nhấp nháy)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 932, height: 430 });
  await solo(page, '&he');
  await ev(page, 'app.updateSettings({ reduceMotion: true });');
  const [first] = await myElements(page);
  const uid = await place(page, (await foeFor(page, first!.el, 1))!);
  await hit(page, uid, first!.el);
  const marks = () => ev<{ y: number; s: number; t: string }[]>(page, `return m.children.list.filter((o) => typeof o.text === 'string' && o.text.startsWith('▲') && o.visible).map((o) => ({ y: Math.round(o.y), s: Math.round(o.scale * 100), t: o.text }));`);
  await ticks(page, 60);
  const a = await marks();
  await snap(page, 'E-2-4-1_1');
  await ticks(page, 200);
  const b = await marks();
  await snap(page, 'E-2-4-1_2');
  tc('E-2-4-1', a.length > 0 && b.length > 0 && a[0]!.y === b[0]!.y && a[0]!.s === b[0]!.s, { a, b });
});

for (const [w0, h0] of SIZES) {
  test.describe(`Cẩm nang ${w0}`, () => {
    test.use({ viewport: { width: w0, height: h0 }, hasTouch: true, isMobile: true });
    test(`E-2-5-1 ${w0}x${h0}: bánh xe 2 vòng, Y dược đứng ngoài, đọc V2 / V3, không cuộn dọc`, async ({ page }) => {
      await solo(page, '&he');
      await spySound(page);
      await ev(page, 'app.openHelp();');
      await page.getByTestId('help-tab-wheel').tap();
      await expect(page.getByTestId('element-wheel')).toBeVisible();
      const n = { rings: await page.getByTestId('ew-ring').count(), nodes: await page.getByTestId('ew-node').count(), medic: await page.locator('[data-testid=ew-ring] [data-testid=ew-medic]').count() };
      tc('E-2-5-1', n.rings === 2 && n.nodes === 10 && n.medic === 0 && (await page.getByTestId('ew-medic').count()) === 1, { w: w0, ...n });
      await page.getByTestId('ew-node').first().tap();
      await page.getByTestId('ew-medic').tap();
      const s = await said(page);
      tc('E-2-5-1', s.some((x) => /hình dưới chân quái/.test(x)) && s.some((x) => /Thuốc giúp bạn nào/.test(x)), { w: w0, said: s });
      const scroll = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.panel.wide, .panel.wide *')].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1).map((e) => e.className));
      tc('E-2-5-1', scroll.length === 0, { w: w0, cuonDoc: scroll });
      await snap(page, `E-2-5-1_${w0}`);
    });
  });
}

test('E-2-6-1 câu V1 khi lần đầu thấy ▲: đúng 1 lần cho hồ sơ, không hộp chặn, tải lại không phát lại', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 430 });
  await solo(page, '&he');
  await page.mouse.click(5, 5); // mở khoá giọng đọc
  await spySound(page);
  const show = async () => {
    const [first] = await myElements(page);
    await face(page, 'd');
    await place(page, (await foeFor(page, first!.el, 1))!);
    await ticks(page, 2000);
  };
  await show();
  const v1 = (await said(page)).filter((x) => /Mũi tên lên/.test(x));
  tc('E-2-6-1', v1.length === 1 && (await page.locator('.overlay').count()) === 0, { v1, overlay: await page.locator('.overlay').count() });
  const id = await ev<string>(page, 'return app.store.get().charId;');
  await page.reload();
  await until(page, 'app && app.store.get().screen !== "loading"', 120_000);
  await ev(page, `await app.play('${id}', 'village');`);
  await enter(page, 'gen:forest:e386b');
  await spySound(page);
  await show();
  tc('E-2-6-1', (await said(page)).filter((x) => /Mũi tên lên/.test(x)).length === 0, { at: 'tải lại', said: await said(page) });
});

// ───────────── Ca cần bản 1.0.2 thật ─────────────
const ring = (page: Page) => ev<{ on: boolean; react: boolean }>(page, 'return { on: !!w.elements, react: !!w.reactions };');
test('E-3-3-1 ván đang bật hệ, máy 1.0.2 vào giữa: ván giữ luật, máy cũ chơi được, không dấu, không lỗi', async ({ browser }) => {
  test.skip(!OLD, 'cần OLD_BASE = bản 1.0.2 thật đang phục vụ ở localhost');
  const { A, B } = await duo(browser);
  await start(A, [B]);
  const C = await player(browser, 'Sua', { base: OLD!, size: { width: 932, height: 430 } });
  await C.page.getByTestId('lobby').waitFor();
  const code = await ev<string>(A.page, 'return app.keptLobby.room.code;');
  await join(C.page, code);
  await until(C.page, `mca.party() && w && w.level.id !== 'village' && w.time > 200`, 120_000);
  tc('E-3-3-1', (await ring(A.page)).on, { at: 'chủ vẫn bật hệ' });
  tc('E-3-3-1', (await C.page.locator('.tb-el:not([hidden])').count()) === 0 && C.errors.length === 0, { errors: C.errors });
  await snap(C.page, 'E-3-3-1_may-cu');
});

for (const how of ['rời', 'mất mạng'] as const) {
  const id = how === 'rời' ? 'E-3-4-2' : 'E-3-4-3';
  test(`${id} chủ bản mới ${how}, máy 1.0.2 thành chủ: tắt dấu, đòn về ×1, giữ tiến độ`, async ({ browser }) => {
    test.skip(!OLD, 'cần OLD_BASE = bản 1.0.2 thật đang phục vụ ở localhost');
    test.setTimeout(600_000);
    const A = await player(browser, 'Bo', { query: '&he&hx', size: { width: 932, height: 430 } });
    const B = await player(browser, 'Kem', { query: '&he&hx', size: { width: 932, height: 430 } });
    const C = await player(browser, 'Sua', { base: OLD!, size: { width: 932, height: 430 } });
    const code = await create(A.page);
    await join(B.page, code);
    await start(A, [B]);
    await join(C.page, code); // C vào giữa ván: ghế nhỏ nhất trong ván sau A phải là C (đổi ghế B nếu cần)
    await until(C.page, `mca.party() && w && w.level.id !== 'village'`, 120_000);
    const [sk] = await myElements(A.page);
    const foe = (await foeFor(A.page, sk!.el, 1))!;
    const uid = await place(A.page, foe);
    const dmg = async (page: Page, target: number) => ev<number>(page, `const e = w.enemies.find((x) => x.uid === ${target}); const before = e.hp; w.hitEnemy(e, 1000, w.hero.pos, 0, 0, { seat: w.hero.seat, element: '${sk!.el}', ignoreShield: true }); return before - e.hp;`);
    const strong = await dmg(A.page, uid);
    const kept = await ev<string>(C.page, 'return JSON.stringify([w.level.id, w.quests.map((q) => [q.id, q.progress])]);');
    if (how === 'rời') await ev(A.page, 'await app.enterVillage(app.store.get().charId);');
    else await A.page.context().setOffline(true);
    await until(C.page, `mca.party()?.role === 'host'`, 90_000);
    const plain = await dmg(C.page, uid);
    tc(id, strong > plain && plain > 0, { strong, plain });
    for (const [m, who] of [[B, 'B'], [C, 'C']] as const) {
      await expect.poll(() => m.page.locator('.tb-el:not([hidden])').count(), { timeout: 30_000 }).toBe(0).catch(() => {});
      tc(id, (await m.page.locator('.tb-el:not([hidden]), .tb-adv:not([hidden])').count()) === 0 && m.errors.length === 0, { who, errors: m.errors });
      await snap(m.page, `${id}_${who}`);
    }
    tc(id, (await ev<string>(C.page, 'return JSON.stringify([w.level.id, w.quests.map((q) => [q.id, q.progress])]);')) === kept, { at: 'tiến độ giữ' });
    if (how === 'mất mạng') {
      await A.page.context().setOffline(false);
      await until(A.page, `mca.party()?.role === 'guest'`, 150_000);
      await expect.poll(() => A.page.locator('.tb-el:not([hidden])').count(), { timeout: 30_000 }).toBe(0).catch(() => {});
      tc(id, (await A.page.locator('.tb-el:not([hidden])').count()) === 0, { at: 'A về làm khách', ring: await ring(A.page) });
    }
  });
}
