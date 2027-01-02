// #66 Đố Vui (US-103Q): thẻ chế độ, vào phòng, giải trọn, thắng không thưởng, hai khổ điện thoại.
// Chạy: PW_PORT=5391 npx playwright test --project=chromium --workers=1 tests/e2e/quiz_103.spec.ts  (ảnh: SHOTS=<thư mục>)
import { expect, test, type Page } from '@playwright/test';
import { BIG, closeAll, create, join, pick, player, shot, SMALL, startRelay, stopRelay } from './lobby102';
import { ev, tc, ticks, until } from './modes103';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

/** Đặt bé lên ô rồi bấm E (bàn phím). */
const use = async (page: Page, tx: number, ty: number) => {
  await page.evaluate(([x, y]) => window.__mca!.teleport(x!, y!), [tx, ty]);
  await page.waitForTimeout(150);
  await page.keyboard.press('e');
  await page.waitForTimeout(250);
};
const noScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight);

for (const size of [SMALL, BIG]) {
  test(`một bé ${size.width}×${size.height}: thẻ 🧩, giải trọn, bảng thắng, không cuộn dọc, nút ≥ 44 px`, async ({ browser }) => {
    test.setTimeout(400_000);
    const A = await player(browser, 'Bơ', { size, query: '&quiz' });
    await create(A.page);
    await A.page.getByTestId('lobby-pick').tap();
    await shot(A.page, `quiz-the-${size.width}`); // 📜 🌀 🧩 (cờ khác tắt)
    await A.page.getByTestId('mode-cancel').tap();
    await pick(A.page, 'quiz');
    await A.page.getByTestId('lobby-start').tap();
    await expect(A.page.getByTestId('lobby')).toHaveCount(0, { timeout: 30_000 });
    await A.page.waitForTimeout(1500);
    await shot(A.page, `quiz-phong-${size.width}`);
    expect(await noScroll(A.page)).toBe(true);
    for (const [x, y] of [[3, 3], [3, 3], [13, 3], [13, 3], [13, 3], [8, 6], [4, 6], [12, 6]]) await use(A.page, x!, y!);
    await shot(A.page, `quiz-xong-${size.width}`);
    await use(A.page, 8, 1);
    const board = A.page.getByTestId('quiz-result');
    await expect(board).toBeVisible({ timeout: 30_000 });
    for (const id of ['quiz-again', 'quiz-home']) expect((await A.page.getByTestId(id).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shot(A.page, `quiz-thang-${size.width}`);
    expect(await noScroll(A.page)).toBe(true);
    await A.page.getByTestId('quiz-again').tap();
    await expect(board).toHaveCount(0, { timeout: 30_000 });
    expect(A.errors).toEqual([]);
  });
}

// ───────────── Bổ sung theo TC-103Q (M4-103 §4.5): 14 ca. Chờ theo trạng thái game, không theo giây. ─────────────
const id = (page: Page, t: string) => page.getByTestId(t);
const SA = '&sa=0,44,21,44';
const ROTOR = { r1: [3, 3], r2: [13, 3] } as const;
const LAMP = [[8, 6], [4, 6], [12, 6]] as const;
const EXIT = [8, 1] as const;
const STEPS: readonly (readonly [number, number])[] = [ROTOR.r1, ROTOR.r1, ROTOR.r2, ROTOR.r2, ROTOR.r2, ...LAMP];
const inQuiz = (p: Page) => until(p, `w && w.quests.some((q) => q.id === 'mirror') && w.time > 200`, 120_000);
/** Trạng thái câu đố như máy đó đang thấy. */
const puzzle = (p: Page) => ev<string>(p, 'return JSON.stringify([w.quests.map((q) => [q.id, q.progress, q.done, q.vals ?? {}]), [...w.questDone].sort()]);');
const near = (p: Page, tx: number, ty: number) => until(p, `Math.abs(w.hero.pos.x - ${tx * 32 + 16}) < 24 && Math.abs(w.hero.pos.y - ${ty * 32 + 16}) < 24`);
/** Một bé (một máy) tới ô rồi bấm E; chờ câu đố đổi. Chủ phòng dời ghế của bé (`seat`) vì khách không tự dời được. */
async function act(host: Page, who: Page, seat: number, tx: number, ty: number, changes = true) {
  await ev(host, `if (app.party) mca.partyMove(${seat}, ${tx}, ${ty}); else mca.teleport(${tx}, ${ty});`);
  await near(who, tx, ty);
  const before = await puzzle(who);
  await who.keyboard.press('e');
  if (changes) await who.waitForFunction(`(() => { const w = window.__mca.maze()?.world; return JSON.stringify([w.quests.map((q) => [q.id, q.progress, q.done, q.vals ?? {}]), [...w.questDone].sort()]) !== ${JSON.stringify(before)}; })()`, undefined, { timeout: 60_000 });
}
const same = async (pages: Page[], ref: Page, ms = 1000) => {
  const want = await puzzle(ref);
  const from = await ev<number>(ref, 'return w.time;');
  for (const p of pages) await expect.poll(() => puzzle(p), { timeout: 30_000 }).toBe(want).catch(() => {});
  const took = (await ev<number>(ref, 'return w.time;')) - from;
  return { ok: (await Promise.all(pages.map(puzzle))).every((s) => s === want), took, fast: took <= ms };
};
/** n bé mở `?quiz`, đội trưởng chọn 🧩 và bấm 🚀. */
async function team(browser: Parameters<typeof player>[0], n: number, query = '&quiz') {
  const ms: Awaited<ReturnType<typeof player>>[] = [];
  for (let i = 0; i < n; i++) ms.push(await player(browser, `B${i}`, { query: `${query}${n > 3 ? '&party6' : ''}` }));
  const code = await create(ms[0]!.page);
  for (const m of ms.slice(1)) await join(m.page, code);
  await pick(ms[0]!.page, 'quiz');
  await ms[0]!.page.getByTestId('lobby-start').tap();
  for (const m of ms) await inQuiz(m.page);
  return { ms, code };
}
const seatOf = (p: Page) => ev<number>(p, 'return mca.party().seat;');
async function one(browser: Parameters<typeof player>[0], size = SMALL, query = '&quiz') {
  const A = await player(browser, 'Bơ', { size, query });
  await create(A.page);
  await pick(A.page, 'quiz');
  await A.page.getByTestId('lobby-start').tap();
  await inQuiz(A.page);
  return A;
}
const solve = async (p: Page) => { for (const [x, y] of STEPS) await act(p, p, 0, x, y); };
const win = async (p: Page) => {
  await solve(p);
  await ev(p, `mca.teleport(${EXIT[0]}, ${EXIT[1]});`);
  await near(p, EXIT[0], EXIT[1]);
  await p.keyboard.press('e');
  await expect(id(p, 'quiz-result')).toBeVisible({ timeout: 60_000 });
};

test('Q-1-1-1 đội trưởng ở sảnh `?quiz`: đúng 1 thẻ 🧩 có ảnh, chữ ≤ 3 từ, nhãn 1–6, chọn được', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await player(browser, 'Bơ', { query: '&quiz' });
  await create(A.page);
  await id(A.page, 'lobby-pick').tap();
  const card = id(A.page, 'mode-card-quiz');
  for (let i = 0; i < 4 && !(await card.isVisible()); i++) await id(A.page, 'mode-page-next').tap();
  const m = await card.evaluate((e) => ({ words: (e.textContent ?? '').replace(/[^\p{L} ]/gu, ' ').trim().split(/\s+/).length, text: (e as HTMLElement).innerText, pic: !!e.querySelector('img, .icon, [style*="background-image"]'), locked: e.classList.contains('is-locked') }));
  tc('Q-1-1-1', (await card.count()) === 1 && m.pic && !m.locked && m.words <= 3 && /1\s*[–-]\s*6/.test(m.text), m);
  await card.tap();
  tc('Q-1-1-1', (await card.getAttribute('aria-checked')) === 'true', { at: 'chọn được' });
  await shot(A.page, 'Q-1-1-1_the');
});

for (const size of [SMALL, BIG]) {
  test(`Q-1-5-1 ${size.width} tai thỏ: danh sách chế độ không cuộn dọc, thẻ nào cũng tới được, nút ≥ 44 px`, async ({ browser }) => {
    test.setTimeout(400_000);
    const A = await player(browser, 'Bơ', { size, query: `&quiz&gate&lamp${SA}` });
    await create(A.page);
    await id(A.page, 'lobby-pick').tap();
    const seen = new Set<string>();
    for (let page = 0; page < 4; page++) {
      for (const t of await A.page.locator('[data-testid^=mode-card-]:visible').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!))) seen.add(t);
      const bad = await A.page.evaluate(() => {
        const cs = getComputedStyle(document.documentElement);
        const sa = (k: string) => parseFloat(cs.getPropertyValue(`--sa-${k}`)) || 0;
        const out: string[] = [];
        for (const b of document.querySelectorAll<HTMLElement>('.mp-card, [data-testid^=mode-page], [data-testid=mode-ok], [data-testid=mode-cancel]')) {
          const r = b.getBoundingClientRect();
          if (!r.width || r.right <= 0 || r.left >= innerWidth) continue;
          const n = b.dataset['testid'];
          if (r.width < 43.5 || r.height < 43.5) out.push(`${n} nhỏ`);
          if (r.left < sa('left') - 1 || r.right > innerWidth - sa('right') + 1 || r.bottom > innerHeight - sa('bottom') + 1 || r.top < sa('top') - 1) out.push(`${n} đè vùng an toàn`);
        }
        if (document.documentElement.scrollHeight > innerHeight) out.push('cuộn dọc');
        return out;
      });
      tc('Q-1-5-1', bad.length === 0, { w: size.width, page, bad });
      await shot(A.page, `Q-1-5-1_${size.width}_${page}`);
      const next = id(A.page, 'mode-page-next');
      if (!(await next.count()) || (await next.getAttribute('aria-disabled')) === 'true') break;
      await next.tap();
    }
    tc('Q-1-5-1', ['free', 'quiz', 'coop', 'gate', 'lamp'].every((m) => seen.has(`mode-card-${m}`)), { w: size.width, seen: [...seen] });
  });
}

test('Q-1-6-1 một bé trong phòng: chọn Đố Vui thì 🚀 sáng, vào phòng đố', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await player(browser, 'Bơ', { query: '&quiz' });
  await create(A.page);
  await pick(A.page, 'quiz');
  const go = id(A.page, 'lobby-start');
  tc('Q-1-6-1', (await go.getAttribute('aria-disabled')) !== 'true' && !(await go.isDisabled()), { at: '🚀 sáng' });
  await go.tap();
  await inQuiz(A.page);
  tc('Q-1-6-1', (await id(A.page, 'lobby').count()) === 0, { at: 'vào phòng đố' });
});

test('Q-2-1-2 chơi tới thắng, rồi ván khác đứng yên 3 phút: máu không giảm, không đồng hồ, không thua', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await one(browser);
  const hp = () => ev<number>(A.page, 'return w.hero.hp;');
  const start = await hp();
  await win(A.page);
  tc('Q-2-1-2', (await hp()) >= start, { at: 'thắng', start, cuoi: await hp() });
  await id(A.page, 'quiz-again').tap();
  await expect(id(A.page, 'quiz-result')).toHaveCount(0, { timeout: 60_000 });
  await inQuiz(A.page);
  const h0 = await hp();
  await ev(A.page, 'mca.speed(6);');
  const t0 = await ev<number>(A.page, 'return w.time;');
  await until(A.page, `w.time >= ${t0 + 180_000}`, 600_000);
  await ev(A.page, 'mca.speed(1);');
  const clock = await ev<string[]>(A.page, `const out = []; const walk = (l) => { for (const o of l) { if (o.visible !== false && typeof o.text === 'string' && /\\d+:\\d\\d|⏱|⏳/.test(o.text)) out.push(o.text); if (o.list) walk(o.list); } }; walk(mca.hud().children.list); return out;`);
  tc('Q-2-1-2', (await hp()) === h0 && clock.length === 0 && (await id(A.page, 'quiz-result').count()) === 0 && (await ev<string>(A.page, 'return app.store.get().screen;')) === 'playing', { h0, h1: await hp(), clock });
  await shot(A.page, 'Q-2-1-2_dung-yen');
});

test('Q-2-7-1 thắng Đố Vui: bản lưu y nguyên, màn thắng không hiện thưởng', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await player(browser, 'Bơ', { query: '&quiz' });
  await create(A.page);
  const save = () => ev<string>(A.page, `const v = app.service.view(app.store.get().charId); const { updatedAt, playtimeMs, playMs, hp, mana, ...c } = v.character; return JSON.stringify({ c, items: [...v.items.keys()].sort(), stacks: [...v.stacks.values()].map((s) => [s.key, s.qty]).sort() });`);
  const before = await save();
  await pick(A.page, 'quiz');
  await id(A.page, 'lobby-start').tap();
  await inQuiz(A.page);
  await win(A.page);
  const after = await save();
  const board = await id(A.page, 'quiz-result').innerText();
  tc('Q-2-7-1', before === after, { at: 'bản lưu', truoc: before.slice(0, 300), sau: before === after ? '' : after.slice(0, 300) });
  tc('Q-2-7-1', !/EXP|vàng|\+\s*\d|danh hiệu/i.test(board), { at: 'bảng thắng', board });
});

test('Q-2-8-1 chơi lại (bảng thắng và lúc tạm dừng) đưa phòng về đầu; về Làng', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await one(browser);
  const first = await puzzle(A.page);
  await win(A.page);
  await id(A.page, 'quiz-again').tap();
  await expect(id(A.page, 'quiz-result')).toHaveCount(0, { timeout: 60_000 });
  await inQuiz(A.page);
  tc('Q-2-8-1', (await puzzle(A.page)) === first, { at: 'chơi lại sau thắng', dau: first, sau: await puzzle(A.page) });
  for (const [x, y] of [ROTOR.r1, LAMP[0]]) await act(A.page, A.page, 0, x, y);
  await id(A.page, 'touch-pause').tap();
  await id(A.page, 'quiz-reset').tap();
  await expect.poll(() => puzzle(A.page), { timeout: 30_000 }).toBe(first).catch(() => {});
  tc('Q-2-8-1', (await puzzle(A.page)) === first, { at: 'tạm dừng → chơi lại', sau: await puzzle(A.page) });
  await win(A.page);
  await id(A.page, 'quiz-home').tap();
  await until(A.page, `w && w.level.id === 'village'`, 60_000);
  tc('Q-2-8-1', true, { at: 'về Làng' });
});

test('Q-2-8-2 hai bé: đội trưởng chơi lại khi bé kia đang bật đèn: hai máy cùng về đầu', async ({ browser }) => {
  test.setTimeout(500_000);
  const { ms } = await team(browser, 2);
  const [A, B] = [ms[0]!.page, ms[1]!.page];
  const first = await puzzle(A);
  const seat = await seatOf(B);
  await act(A, B, seat, ...LAMP[0]);
  await ev(A, `mca.partyMove(${seat}, ${LAMP[1][0]}, ${LAMP[1][1]});`);
  await near(B, ...LAMP[1]);
  await id(A, 'touch-pause').tap();
  await Promise.all([B.keyboard.press('e'), id(A, 'quiz-reset').tap()]);
  await ticks(A, 1500);
  const s = await same([B], A);
  const now = await puzzle(A);
  // Bấm đèn 2 sau khi đặt lại chỉ là một lần bấm sai thứ tự: đèn không được còn sáng.
  tc('Q-2-8-2', s.ok && now === first, { ...s, dau: first, now });
});

for (const size of [SMALL, BIG]) {
  test(`Q-2-9-1 ${size.width} tai thỏ: cạnh từng gương, đèn: nút ≥ 44 px, không cuộn, HUD không che, mục tiêu đổi đúng`, async ({ browser }) => {
    test.setTimeout(500_000);
    const A = await one(browser, size, `&quiz${SA}`);
    const goal = () => ev<string>(A.page, `const out = []; const walk = (l) => { for (const o of l) { if (o.visible !== false && typeof o.text === 'string' && /🪞|💡/.test(o.text)) out.push(o.text); if (o.list) walk(o.list); } }; walk(mca.hud().children.list); return out.join(' ');`);
    tc('Q-2-9-1', /0\/2/.test(await goal()) && /0\/3/.test(await goal()), { w: size.width, at: 'đầu', goal: await goal() });
    for (const [i, [x, y]] of STEPS.entries()) {
      await ev(A.page, `mca.teleport(${x}, ${y});`);
      await ticks(A.page, 300);
      const e = (await id(A.page, 'touch-e').boundingBox())!;
      // Bé đang đứng cạnh vật: điểm giữa bé trên màn phải rơi vào canvas, không vào phần HUD.
      const covered = await ev<string>(A.page, `const cam = m.cameras.main; const cv = mca.game.canvas.getBoundingClientRect(); const k = cv.width / mca.game.scale.width; const sx = cv.left + (w.hero.pos.x - cam.worldView.x) * cam.zoom * k, sy = cv.top + (w.hero.pos.y - cam.worldView.y) * cam.zoom * k; const el = document.elementFromPoint(sx, sy); return el && el.tagName !== 'CANVAS' ? el.className : '';`);
      tc('Q-2-9-1', e.width >= 43.5 && e.height >= 43.5 && !covered && (await noScroll(A.page)), { w: size.width, x, y, nut: [e.width, e.height], covered });
      if (i === 0 || i === STEPS.length - 1) await shot(A.page, `Q-2-9-1_${size.width}_${i}`);
      await A.page.keyboard.press('e');
      await ticks(A.page, 300);
    }
    const end = await goal();
    tc('Q-2-9-1', /2\/2/.test(end) && /3\/3/.test(end), { w: size.width, at: 'xong', goal: end });
  });
}

for (const n of [2, 6] as const) {
  const code = n === 2 ? 'Q-3-1-1' : 'Q-3-1-2';
  test(`${code} ${n} bé: cùng một phòng, máy khác thấy đổi ≤ 1 s, cùng thắng`, async ({ browser }) => {
    test.setTimeout(900_000);
    const { ms } = await team(browser, n);
    const pages = ms.map((m) => m.page);
    const A = pages[0]!;
    const seats = await Promise.all(pages.map(seatOf));
    tc(code, new Set(await Promise.all(pages.map((p) => ev<string>(p, 'return w.level.id;')))).size === 1, { at: 'cùng phòng' });
    for (const [i, [x, y]] of STEPS.entries()) {
      const k = n === 2 ? (i < 5 ? 0 : 1) : i % n;
      await act(A, pages[k]!, seats[k]!, x, y);
      const s = await same(pages.filter((_, j) => j !== k), pages[k]!);
      tc(code, s.ok && s.fast, { buoc: i, may: k, ...s });
    }
    for (const seat of seats) await ev(A, `mca.partyMove(${seat}, ${EXIT[0]}, ${EXIT[1]});`);
    for (const p of pages) await near(p, ...EXIT);
    await A.keyboard.press('e');
    for (const p of pages) await expect(id(p, 'quiz-result')).toBeVisible({ timeout: 60_000 });
    tc(code, ms.every((m) => m.errors.length === 0), { errors: ms.flatMap((m) => m.errors) });
    await shot(A, `${code}_thang`);
  });
}

test('Q-3-3-1 ba bé, một bé mất mạng giữa chừng: tiến độ giữ, hai bé còn lại thắng', async ({ browser }) => {
  test.setTimeout(700_000);
  const { ms } = await team(browser, 3);
  const [A, B, C] = ms.map((m) => m.page) as [Page, Page, Page];
  const [sb, sc] = [await seatOf(B), await seatOf(C)];
  for (const [x, y] of [ROTOR.r1, ROTOR.r1, LAMP[0]]) await act(A, A, 0, x, y);
  const kept = await puzzle(A);
  await C.context().setOffline(true);
  await until(A, `w.heroes[${sc}].removed || w.heroes[${sc}].state === 'away' || !mca.party().heroes.some((h) => h.seat === ${sc} && !h.removed)`, 90_000).catch(() => {});
  tc('Q-3-3-1', (await puzzle(A)) === kept, { at: 'tiến độ giữ' });
  for (const [x, y] of [ROTOR.r2, ROTOR.r2, ROTOR.r2, LAMP[1], LAMP[2]]) await act(A, B, sb, x, y);
  await ev(A, `mca.partyMove(0, ${EXIT[0]}, ${EXIT[1]}); mca.partyMove(${sb}, ${EXIT[0]}, ${EXIT[1]});`);
  await near(A, ...EXIT);
  await A.keyboard.press('e');
  await expect(id(A, 'quiz-result')).toBeVisible({ timeout: 90_000 });
  await expect(id(B, 'quiz-result')).toBeVisible({ timeout: 90_000 });
  tc('Q-3-3-1', true, { at: 'thắng, cổng không chờ bé mất kết nối' });
});

test('Q-3-3-2 cổng đã mở, chủ đứng ở cổng, bé khách rời hẳn: ván thắng, không treo', async ({ browser }) => {
  test.setTimeout(500_000);
  const { ms } = await team(browser, 2);
  const [A, B] = [ms[0]!.page, ms[1]!.page];
  for (const [x, y] of STEPS) await act(A, A, 0, x, y);
  await ev(A, `mca.partyMove(0, ${EXIT[0]}, ${EXIT[1]});`);
  await near(A, ...EXIT);
  await A.keyboard.press('e');
  await ev(B, 'await app.enterVillage(app.store.get().charId);');
  const done = await expect(id(A, 'quiz-result')).toBeVisible({ timeout: 20_000 }).then(() => true, () => false);
  if (!done) await A.keyboard.press('e');
  await expect(id(A, 'quiz-result')).toBeVisible({ timeout: 60_000 });
  tc('Q-3-3-2', true, { thangNgay: done });
});

test('Q-3-4-1 mất mạng nối lại và bé vào muộn: thấy đúng gương, đèn, đếm, bấm được', async ({ browser }) => {
  test.setTimeout(700_000);
  const { ms, code } = await team(browser, 2);
  const [A, B] = [ms[0]!.page, ms[1]!.page];
  const sb = await seatOf(B);
  for (const [x, y] of [ROTOR.r1, ROTOR.r1, LAMP[0], LAMP[1]]) await act(A, A, 0, x, y);
  await B.context().setOffline(true);
  await ticks(A, 4000);
  await B.context().setOffline(false);
  await inQuiz(B);
  const back = await same([B], A, 3000);
  tc('Q-3-4-1', back.ok, { at: 'nối lại', ...back });
  await act(A, B, sb, ...LAMP[2]);
  tc('Q-3-4-1', (await same([A], B)).ok, { at: 'nối lại rồi bấm được' });
  const C = await player(browser, 'Muon', { query: '&quiz' });
  await join(C.page, code);
  await inQuiz(C.page);
  const late = await same([C.page], A, 3000);
  tc('Q-3-4-1', late.ok, { at: 'vào muộn', ...late });
  await act(A, C.page, await seatOf(C.page), ...ROTOR.r2);
  tc('Q-3-4-1', (await same([A, B], C.page)).ok, { at: 'bé muộn bấm được' });
});

for (const how of ['rời', 'mất mạng'] as const) {
  test(`Q-3-5-1 chủ phòng ${how} khi đang giải: hai bé còn lại không treo, bản lưu còn`, async ({ browser }) => {
    test.setTimeout(700_000);
    const { ms } = await team(browser, 3);
    const [A, B, C] = ms.map((m) => m.page) as [Page, Page, Page];
    await act(A, A, 0, ...ROTOR.r1);
    const kept = await puzzle(B);
    const saved = await Promise.all([B, C].map((p) => ev<number>(p, 'return app.service.view(app.store.get().charId).items.size;')));
    if (how === 'rời') await ev(A, 'await app.enterVillage(app.store.get().charId);');
    else await A.context().setOffline(true);
    // Xử lý giống chế độ phòng khác (đối chiếu tay với một ván mê cung, C-2): có máy thành chủ, hoặc cả đội về sảnh / Làng.
    const state = (p: Page) => ev<string>(p, `return mca.party() ? mca.party().role : (w?.level.id ?? app.store.get().screen);`);
    await expect.poll(async () => (await state(B)) + ' ' + (await state(C)), { timeout: 180_000 }).toMatch(/host|village|lobby|title/).catch(() => {});
    const roles = [await state(B), await state(C)];
    const host = roles[0] === 'host' ? B : roles[1] === 'host' ? C : null;
    if (host) {
      const t = await ev<number>(host, 'return w.time;');
      await until(host, `w.time > ${t + 1000}`);
      tc('Q-3-5-1', (await puzzle(host)) === kept, { how, at: 'chủ mới giữ tiến độ' });
    }
    tc('Q-3-5-1', roles.some((r) => /host|village|lobby|title/.test(r)) && ms[1]!.errors.length + ms[2]!.errors.length === 0, { how, roles, errors: [...ms[1]!.errors, ...ms[2]!.errors] });
    tc('Q-3-5-1', JSON.stringify(await Promise.all([B, C].map((p) => ev<number>(p, 'return app.service.view(app.store.get().charId).items.size;')))) === JSON.stringify(saved), { how, at: 'bản lưu còn nguyên' });
    await shot(B, `Q-3-5-1_${how === 'rời' ? 'roi' : 'mang'}`);
  });
}
