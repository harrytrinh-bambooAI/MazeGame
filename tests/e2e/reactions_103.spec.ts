// TC-103-HE-TANG4 · phản ứng hệ (AC-103R). Đang tắt: bật bằng `?he&hx`, ID thử. Mã ca trong tên bài, bỏ «TC-103».
// Chạy: PW_PORT=5382 RELAY_PORT=5491 npx playwright test --project=chromium --workers=1 tests/e2e/reactions_103.spec.ts
// Đòn có hệ được gọi qua đúng hàm đánh của mô phỏng (`hitEnemy` với `element`), trừ ca nút bấm dùng nút thật.
import { expect, test, type Page } from '@playwright/test';
import { btn, cues, ev, face, hit, myElements, place, SKILL_BTN, snap, solo, spySound, tc, ticks, until } from './modes103';
import { closeAll, create, join, player, startRelay, stopRelay } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);
test.setTimeout(400_000);
test.use({ viewport: { width: 932, height: 430 } });

const Q = '&he&hx';
const FOE = 'moss_wolf';
/** Hình quay quanh quái (chữ hình hệ trong cảnh, đang hiện). */
const marks = (page: Page, uid: number) =>
  ev<{ wait: string | null; shown: { t: string; x: number; y: number } | null }>(page, `const mk = m.feel.rfx?.marks.get(${uid}); return { wait: m.reactWaiting(${uid}), shown: mk && mk.o.visible ? { t: mk.o.text, x: Math.round(mk.o.x), y: Math.round(mk.o.y) } : null };`);

test('R-2-1-1 quái vừa trúng chiêu hệ: hình hệ quay quanh, 3 s thì tắt (ảnh 0,5 s và 3,5 s)', async ({ page }) => {
  await solo(page, Q);
  const uid = await place(page, FOE);
  await hit(page, uid, 'lua');
  await ticks(page, 500);
  const a = await marks(page, uid);
  await snap(page, 'R-2-1-1_05s');
  await ticks(page, 300);
  const b = await marks(page, uid);
  tc('R-2-1-1', !!a.shown && !!b.shown && a.wait === 'lua' && (a.shown.x !== b.shown.x || a.shown.y !== b.shown.y), { a, b });
  await ticks(page, 2800);
  const c = await marks(page, uid);
  tc('R-2-1-1', !c.shown && c.wait === null, { at: '3,5 s', c });
  await snap(page, 'R-2-1-1_35s');
});

test('R-2-2-1 sáu phản ứng: 6 tiếng riêng, không chữ số; 7 phản ứng trong 1 s thì gộp hình, sim vẫn đủ', async ({ page }) => {
  await solo(page, Q);
  await spySound(page);
  await ev(page, `window.__reacts = []; const emit = w.emit.bind(w); w.emit = (e) => { if (e.type === 'react') window.__reacts.push({ id: e.id, ext: !!e.ext, t: w.time }); return emit(e); };`);
  const pairs = await ev<{ id: string; els: string[] }[]>(page, 'return app.content.combat.reactions.pairs.map((p) => ({ id: p.id, els: p.els }));');
  for (const p of pairs) {
    await ev(page, 'w.enemies.length = 0;');
    const uid = await place(page, FOE);
    await hit(page, uid, p.els[0]!);
    await hit(page, uid, p.els[1]!);
    await ticks(page, 150);
    await snap(page, `R-2-2-1_${p.id}`);
    await ticks(page, 1100);
  }
  // R6 «Thuốc Lâu»: phản ứng khi bé đang có bùa Dược Sĩ.
  await ev(page, 'w.enemies.length = 0; w.hero.addAlchBuff("thu", "speed", 0.1, w.time + 3000, w.time); const b = w.hero.alchBuff.find((x) => x.src === "thu"); b.max = w.time + 9000;');
  const u6 = await place(page, FOE);
  await hit(page, u6, pairs[0]!.els[0]!);
  await hit(page, u6, pairs[0]!.els[1]!);
  await ticks(page, 200);
  await snap(page, 'R-2-2-1_R6');
  const got = (await ev<{ id: string; ext: boolean }[]>(page, 'return window.__reacts;'));
  const own = new Set((await cues(page)).filter((c) => c.c.startsWith('react')).map((c) => c.c));
  tc('R-2-2-1', new Set(got.map((g) => g.id)).size === 5 && got.some((g) => g.ext) && own.size === 6, { got, tieng: [...own] });
  await ticks(page, 2500);
  const from = (await cues(page)).length;
  await ev(page, 'w.enemies.length = 0; window.__reacts = [];');
  const uids: number[] = [];
  for (let i = 0; i < 7; i++) uids.push(await place(page, FOE, 0, 2 + (i % 4), i < 4 ? 0 : 1));
  await ev(page, `for (const u of ${JSON.stringify(uids)}) { const e = w.enemies.find((x) => x.uid === u); for (const el of ${JSON.stringify(pairs[0]!.els)}) w.hitEnemy(e, 100, w.hero.pos, 0, 0, { seat: 0, element: el, ignoreShield: true }); }`);
  await ticks(page, 100);
  const sim = await ev<number>(page, 'return window.__reacts.length;');
  const heard = (await cues(page)).slice(from).filter((c) => /^react[1-5]$/.test(c.c)).length;
  tc('R-2-2-1', sim === 7 && heard <= 6, { at: '7 trong 1 s', sim, heard });
});

test('R-2-3-1 giảm chuyển động: hình tĩnh, không xoay, không rung màn', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await solo(page, Q);
  await ev(page, 'app.updateSettings({ reduceMotion: true });');
  const uid = await place(page, FOE);
  await hit(page, uid, 'lua');
  await ticks(page, 100);
  const a = await marks(page, uid);
  await ticks(page, 400);
  const b = await marks(page, uid);
  tc('R-2-3-1', !!a.shown && JSON.stringify(a.shown) === JSON.stringify(b.shown), { at: 'dấu chờ đứng yên', a, b });
  const cam = () => ev<string>(page, 'const c = m.cameras.main; return JSON.stringify([Math.round(c.scrollX), Math.round(c.scrollY), !!c.shakeEffect?.isRunning]);');
  const c0 = await cam();
  await hit(page, uid, 'bang');
  await ticks(page, 60);
  const c1 = await cam();
  await snap(page, 'R-2-3-1_1');
  await ticks(page, 300);
  await snap(page, 'R-2-3-1_2');
  tc('R-2-3-1', c0 === c1 && c1.endsWith('false]'), { at: 'không rung', c0, c1 });
});

/** Quái chờ hệ ghép được với một chiêu bé đang mang; trả nút phải sáng. */
async function arm(page: Page) {
  const mine = await myElements(page);
  const pairs = await ev<{ els: string[] }[]>(page, 'return app.content.combat.reactions.pairs.map((p) => ({ els: p.els }));');
  for (const s of mine) {
    const p = pairs.find((x) => x.els.includes(s.el));
    if (!p) continue;
    await face(page, 'd');
    const uid = await place(page, FOE);
    await ev(page, 'w.hero.mana = w.hero.maxMana ?? 999; w.hero.cooldownUntil = {};');
    await hit(page, uid, p.els.find((e) => e !== s.el)!);
    return { key: s.key, el: s.el, other: p.els.find((e) => e !== s.el)!, mine, uid };
  }
  return null;
}
for (const [w0, h0] of [[667, 375], [932, 430]] as const) {
  for (const touch of [true, false]) {
    test.describe(`${w0} ${touch ? 'cảm ứng' : 'phím'}`, () => {
      test.use({ viewport: { width: w0, height: h0 }, hasTouch: touch, isMobile: touch });
      test(`R-2-5-1 ${w0} ${touch ? 'cảm ứng' : 'phím'}: đúng nút ghép được nhấp sáng, hiện hai hình hệ`, async ({ page }) => {
        await solo(page, Q, 'assassin');
        const a = await arm(page);
        tc('R-2-5-1', !!a, { w: w0, touch, why: a ? '' : 'nghề thử không có chiêu thuộc cặp phản ứng' });
        if (!a) return;
        await ticks(page, 150);
        if (touch) {
          const all = await Promise.all((['K', 'L', 'SPACE'] as const).map(async (k) => ({ k, ...(await btn(page, SKILL_BTN[k])) })));
          const lit = all.filter((x) => x.ready);
          tc('R-2-5-1', lit.some((x) => x.k === a.key) && lit.every((x) => a.mine.find((s) => s.key === x.k)?.el === a.el) && [...(lit.find((x) => x.k === a.key)?.el ?? '')].length >= 2, { w: w0, a, all });
        } else {
          const two = await ev<string[]>(page, `const out = []; const walk = (l) => { for (const o of l) { if (o.getData?.('adv')) out.push(o.getData('el')?.text ?? ''); if (o.list) walk(o.list); } }; walk(mca.hud().children.list); return out;`);
          tc('R-2-5-1', two.some((t) => [...t].length >= 2), { w: w0, a: { key: a.key, el: a.el, other: a.other }, slots: two });
        }
        await snap(page, `R-2-5-1_${w0}_${touch ? 'cam-ung' : 'phim'}`);
      });
    });
  }
}

test.describe('giảm chuyển động', () => {
  test.use({ hasTouch: true, isMobile: true });
  test('R-2-7-1 nút sáng đứng yên: hai ảnh cách 0,3 s giống nhau, đủ hai hình hệ', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await solo(page, Q, 'assassin');
    await ev(page, 'app.updateSettings({ reduceMotion: true });');
    const a = await arm(page);
    tc('R-2-7-1', !!a, { why: a ? '' : 'không có chiêu thuộc cặp phản ứng' });
    if (!a) return;
    const button = page.getByTestId(SKILL_BTN[a.key]);
    await until(page, `document.querySelector('[data-testid="${SKILL_BTN[a.key]}"]').classList.contains('react-ready')`);
    const one = await button.screenshot();
    await ticks(page, 300);
    const two = await button.screenshot();
    const s = await btn(page, SKILL_BTN[a.key]);
    tc('R-2-7-1', s.ready && [...s.el].length >= 2 && one.equals(two), { s, giongNhau: one.equals(two) });
    await snap(page, 'R-2-7-1');
  });
});

for (const n of [2, 6] as const) {
  test(`R-3-1-1 ${n} bé đủ cờ, hai bé khác hệ đánh một quái: đúng 1 phản ứng, mọi máy thấy cùng lúc`, async ({ browser }) => {
    test.setTimeout(900_000);
    const query = `${Q}${n > 3 ? '&party6' : ''}`;
    const ms = [];
    for (let i = 0; i < n; i++) ms.push(await player(browser, `B${i}`, { query }));
    const [A, ...others] = ms as [(typeof ms)[number], ...typeof ms];
    const code = await create(A.page);
    for (const m of others) await join(m.page, code);
    await A.page.getByTestId('lobby-start').tap();
    for (const m of ms) {
      await until(m.page, `mca.party() && w && w.level.id !== 'village' && w.time > 200`, 180_000);
      await spySound(m.page);
    }
    await ev(A.page, 'mca.god(true); w.enemies.length = 0; window.__reacts = []; const emit = w.emit.bind(w); w.emit = (e) => { if (e.type === "react") window.__reacts.push(e.id); return emit(e); };');
    const uid = await place(A.page, FOE);
    await ev(A.page, `const e = w.enemies.find((x) => x.uid === ${uid}); w.hitEnemy(e, 100, w.heroes[0].pos, 0, 0, { seat: 0, element: 'lua', ignoreShield: true }); w.hitEnemy(e, 100, w.heroes[1].pos, 0, 0, { seat: 1, element: 'bang', ignoreShield: true });`);
    for (const m of ms) await expect.poll(async () => (await cues(m.page)).filter((c) => c.c === 'react1').length, { timeout: 60_000 }).toBeGreaterThan(0).catch(() => {});
    await ticks(A.page, 1500);
    const heard = await Promise.all(ms.map(async (m) => (await cues(m.page)).filter((c) => /^react[1-5]$/.test(c.c))));
    const sim = await ev<string[]>(A.page, 'return window.__reacts;');
    const times = heard.map((h) => h[0]?.t ?? -1);
    // Một tin ảnh ≈ 100 ms đồng hồ mô phỏng; cho 150 ms.
    tc('R-3-1-1', sim.length === 1 && heard.every((h) => h.length === 1) && Math.max(...times) - Math.min(...times) <= 150, { n, sim, heard: heard.map((h) => h.length), times });
    await snap(A.page, `R-3-1-1_${n}`);
  });
}
