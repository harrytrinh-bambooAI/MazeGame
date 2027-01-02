// K-260101-351 · M4-103 §4.5: không lọt được vào ván của phần chưa mở bằng bất kỳ lối nào (TC-103-PHAN-KHOA v1.01, mã bỏ «TC-103K-»).
// Một ca một bài. «Công tắc rời» = tải lại không tham số, hoặc quyền đội trưởng sang máy không công tắc.
// Chạy: PW_PORT=5383 RELAY_PORT=5493 OLD102_SRC=<git archive 258d9bb7 + node_modules> npx playwright test --project=chromium --workers=1 tests/e2e/locked_paths_103.spec.ts
// Máy bản cũ mở ở cổng OLD_PORT (mặc định 5384). Thiếu OLD102_SRC thì 2-4-1, 2-4-2, 2-5-1 BỎ QUA (không đạt). Ảnh: SHOTS=<thư mục>.
import { spawn, type ChildProcess } from 'node:child_process';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { choose, openRegions } from './coop103';
import { skipTutorials, submitCreate } from './helpers';
import { closeAll, create, heard, join, player, relay, shot, spy, startRelay, stopRelay, win, type Opts, type P } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

const LOCKED = ['coop', 'gate', 'lamp', 'quiz'] as const;
const id = (page: Page, t: string) => page.getByTestId(t);
const run = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

/** Đọc mọi trang của hàng thẻ đang mở: `*` = thẻ khoá, `+` = đang chọn. */
async function cards(page: Page) {
  const off = async (d: string) => !(await id(page, d).count()) || (await id(page, d).getAttribute('aria-disabled')) === 'true';
  while (!(await off('mode-page-prev'))) await id(page, 'mode-page-prev').click();
  const read = () => page.locator('[data-testid^=mode-card-]').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!.slice(10) + (e.classList.contains('is-locked') ? '*' : '') + (e.getAttribute('aria-checked') === 'true' ? '+' : '')));
  const list = await read();
  while (!(await off('mode-page-next'))) {
    await id(page, 'mode-page-next').click();
    list.push(...(await read()));
  }
  return list;
}
/** Trong phòng, đội trưởng: không thẻ khoá nào được chọn, trò đang chọn là `want`. */
async function picked(page: Page, want = 'free') {
  await id(page, 'lobby-pick').click({ timeout: 90_000 });
  await expect(id(page, 'mode-card-free').or(id(page, 'mode-page-prev')).first()).toBeVisible();
  const list = await cards(page);
  await id(page, 'mode-cancel').click();
  expect(list.filter((c) => c.endsWith('*+')), 'thẻ khoá đang được chọn').toEqual([]);
  expect(list.filter((c) => c.endsWith('+')), 'trò đang chọn').toEqual([`${want}+`]);
  return list;
}
/** Ván đang chơi ở máy này (không phải Làng). */
async function match(page: Page) {
  await page.waitForFunction(() => !!window.__mca?.party() && window.__mca.maze()?.world.level.id !== 'village' && !!window.__mca.maze(), undefined, { timeout: 120_000 });
  return page.evaluate(() => {
    const w = window.__mca!.maze()!.world as unknown as { level: { id: string }; coopQuests?: boolean; quests: { storyId?: string; id: string }[] };
    return { level: w.level.id, coop: !!w.coopQuests, quests: w.quests.map((q) => q.storyId ?? q.id).join(',') };
  });
}
/** Trạng thái phòng như máy này thấy (ghế, đội trưởng, lựa chọn, cờ từng máy). */
const dump = (p: Page) => p.evaluate(() => {
  const r = (window.__mca!.app as unknown as { openLobby?: { room: { me: number; host: number; picks: unknown; members: { seat: number; f?: string[] }[] } } }).openLobby?.room;
  return JSON.stringify(r && { me: r.me, host: r.host, picks: r.picks, f: r.members.map((m) => [m.seat, m.f]) });
});
const dim = async (p: Page) => (await id(p, 'lobby-start').getAttribute('aria-disabled')) === 'true';
/** 🚀 mờ dù đang chọn 🌀 = lỗi (ghi lại, bài đỏ mềm). Thử lối gỡ: bấm lại 🌀, rồi 📜 → 🌀, để soát nốt phần sau. */
async function unstick(host: Page) {
  await expect.poll(() => dim(host), { timeout: 10_000 }).toBe(false).catch(() => {});
  if (!(await dim(host))) return;
  console.log('🚀 MỜ', await dump(host));
  await shot(host, `loi_nut-bat-dau-mo_${Date.now() % 100000}`);
  expect.soft(false, `🚀 mờ dù trò đang chọn không khoá: ${await dump(host)}`).toBe(true);
  await pickCard(host, 'free');
  await host.waitForTimeout(1500);
  console.log('GỠ 1 bấm lại 🌀 → mờ =', await dim(host));
  if (!(await dim(host))) return;
  await pickCard(host, 'story');
  await host.waitForTimeout(1500);
  await pickCard(host, 'free');
  await host.waitForTimeout(1500);
  console.log('GỠ 2 đổi 📜 rồi 🌀 → mờ =', await dim(host), await dump(host));
}
/** 🚀 rồi xác nhận mọi máy vào ván 🌀 thường. */
async function startFree(host: Page, others: Page[] = []) {
  await unstick(host);
  await id(host, 'lobby-start').tap();
  for (const p of [host, ...others]) {
    const m = await match(p);
    console.log('VÁN', JSON.stringify(m));
    expect(m.level, 'ván 🌀').toMatch(/^gen:/);
    expect(m.coop, 'không phải nhiệm vụ đội').toBe(false);
    expect(m.quests).not.toMatch(/coop_/);
  }
}
const pickCard = async (page: Page, mode: string) => {
  await id(page, 'lobby-pick').click();
  while (!(await id(page, `mode-card-${mode}`).count())) await id(page, 'mode-page-next').click();
  await expect(id(page, `mode-card-${mode}`)).not.toHaveClass(/is-locked/);
  await id(page, `mode-card-${mode}`).click();
  await id(page, 'mode-ok').click();
};
const lobbyUrl = (query = '') => `/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}${query}`;
/** Tải lại đúng máy đó, không công tắc, rồi vào lại phòng đã lưu. */
async function rejoinWithout(page: Page) {
  await page.goto(lobbyUrl());
  await id(page, 'net-pick-lan').click({ timeout: 60_000 });
  await id(page, 'lobby-rejoin').click({ timeout: 60_000 });
  await expect(id(page, 'lobby-code')).toBeVisible({ timeout: 60_000 });
}
const leave = async (page: Page) => {
  await id(page, 'lobby-leave').click();
  if (await id(page, 'lobby-leave-yes').count()) await id(page, 'lobby-leave-yes').click();
};
const leader = (page: Page) => expect(id(page, 'lobby-pick'), 'nhận quyền đội trưởng').toBeVisible({ timeout: 60_000 });
const roomOf = async (browser: Browser, opts: Opts[], names = ['Bơ', 'Sữa', 'Kem']) => {
  const ms: P[] = [];
  for (const [i, o] of opts.entries()) ms.push(await player(browser, names[i]!, o));
  const code = await create(ms[0]!.page);
  for (const m of ms.slice(1)) await join(m.page, code);
  return { ms, code };
};
/** Chạm / bấm thật theo toạ độ: thẻ khoá mang `aria-disabled` nên `tap()` của Playwright sẽ chờ mãi. */
async function touch(page: Page, testid: string) {
  const b = (await id(page, testid).boundingBox())!;
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
}
const gameSent = (p: P) => p.sent.filter((s) => !/"(k|t)":"(ping|pong|tBusy)"/.test(s)).length;

async function warm(browser: Browser, base: string) {
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 } });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto(`${base}/?res=1`);
  await page.getByTestId('register-name').fill('Am');
  await submitCreate(page);
  await page.waitForFunction(() => !!window.__mca?.maze(), undefined, { timeout: 300_000 });
  await page.goto(`${base}/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 300_000 });
  await ctx.close();
}

// ───────────────────────── 2-1: hàng thẻ ─────────────────────────
test('2-1-1 thẻ mở đứng trước thẻ khoá, không thẻ nào bị ẩn (tạo phòng và trong phòng)', async ({ browser }) => {
  test.setTimeout(400_000);
  for (const [tag, query, locked] of [
    ['bon-khoa', '', [...LOCKED]],
    ['chi-gate-khoa', '&lamp&quiz&coop&gate=0', ['gate']],
  ] as const) {
    const A = await player(browser, 'Bơ', { query });
    const p = A.page;
    const check = (list: string[], where: string) => {
      console.log('2-1-1', tag, where, list.join(' '));
      expect.soft(list.length, `${tag} ${where}: đủ 6 thẻ`).toBe(6);
      const first = list.findIndex((c) => c.includes('*'));
      expect.soft(list.slice(first).every((c) => c.includes('*')), `${tag} ${where}: thẻ khoá đứng sau`).toBe(true);
      expect.soft(list.filter((c) => c.includes('*')).map((c) => c.replace(/[*+]/g, '')).sort(), `${tag} ${where}: đúng thẻ khoá`).toEqual([...locked].sort());
    };
    await id(p, 'lobby-create').tap();
    await expect(id(p, 'create-room')).toBeVisible();
    check(await cards(p), 'tạo phòng');
    await shot(p, `2-1-1_${tag}_tao-phong`);
    await id(p, 'create-ok').tap();
    await expect(id(p, 'lobby-code')).toBeVisible();
    await id(p, 'lobby-pick').click();
    check(await cards(p), 'trong phòng');
    await shot(p, `2-1-1_${tag}_trong-phong`);
    await closeAll({ browser });
  }
});

test('2-1-2 ◀ ▶ bằng chạm, phím, tay cầm tới thẻ khoá cuối rồi về; mở lại đứng ở trang trò đang chọn', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await player(browser, 'Bơ', {
    before: (p) => p.addInitScript(() => {
      const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0, touched: false })), timestamp: 0 };
      (window as unknown as { __pad: typeof pad }).__pad = pad;
      navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
    }),
  });
  const p = A.page;
  await create(p);
  const press = async () => {
    const set = (on: boolean) => p.evaluate((v) => {
      const pad = (window as unknown as { __pad: { connected: boolean; buttons: { pressed: boolean; value: number }[] } }).__pad;
      pad.connected = true;
      pad.buttons[0]!.pressed = v;
      pad.buttons[0]!.value = v ? 1 : 0;
    }, on);
    for (const v of [false, true, false]) { await set(v); await p.waitForTimeout(200); }
  };
  await id(p, 'lobby-pick').click();
  const dots = p.locator('.mp-dots');
  const how = {
    'chạm': (t: string) => touch(p, t),
    'phím': async (t: string) => { await id(p, t).focus(); await p.keyboard.press('Enter'); },
    'tay cầm': async (t: string) => { await id(p, t).focus(); await press(); },
  };
  for (const [name, act] of Object.entries(how)) {
    await act('mode-page-next');
    await expect(dots, name).toHaveAttribute('aria-label', 'Trang 2 trên 2');
    await expect(p.locator('[data-testid^=mode-card-].is-locked').last(), name).toBeVisible();
    await act('mode-page-prev');
    await expect(dots, name).toHaveAttribute('aria-label', 'Trang 1 trên 2');
  }
  await act2();
  async function act2() {
    await id(p, 'mode-page-next').click();
    await shot(p, '2-1-2_trang-the-khoa');
    await id(p, 'mode-cancel').click();
    await id(p, 'lobby-pick').click();
    await expect(dots, 'mở lại đứng ở trang có trò đang chọn').toHaveAttribute('aria-label', 'Trang 1 trên 2');
    await expect(id(p, 'mode-card-free')).toHaveAttribute('aria-checked', 'true');
  }
});

// ───────────────────────── 2-1-3: quét ─────────────────────────
test('2-1-3 quét L1..L8: bé mới và bé mở đủ vùng, không thẻ khoá còn màu / disabled / bị giấu', async ({ browser }) => {
  test.setTimeout(1_200_000);
  const report: { who: string; screen: string; n: number; ids: string[]; bad: string[] }[] = [];
  for (const who of ['B0', 'B5'] as const) {
    const A = await player(browser, 'Bơ', {
      before: async (p) => {
        // L5: mở một nhiệm vụ đội (coop_forest), ba nhiệm vụ còn lại chưa đạt.
        if (who === 'B5') await p.route(/\/content\/data\/coopQuests\.json/, async (route) => {
          const res = await route.fetch();
          const body = await res.text();
          const out = body.replace(/("id":"coop_forest".*?"open":)false/, '$1true');
          expect(out, 'vá được coopQuests').not.toBe(body);
          await route.fulfill({ response: res, body: out });
        });
      },
      setup: who === 'B5' ? openRegions : undefined,
    });
    const p = A.page;
    const scan = async (screen: string, want: string[] = []) => {
      await p.waitForTimeout(500);
      const x = await p.evaluate(() => {
        const vis = [...document.querySelectorAll<HTMLElement>('button, [role=button], [role=radio]')].filter((e) => e.getClientRects().length);
        const op = (e: Element | null) => { let o = 1; for (; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
        const isGray = (e: Element | null, top: Element) => { for (; e && e !== top.parentElement; e = e.parentElement) if (/grayscale\(1\)/.test(getComputedStyle(e).filter)) return true; return false; };
        const bad: string[] = [];
        const ids: string[] = [];
        for (const e of vis) {
          const name = e.dataset['testid'] ?? e.className;
          if (e.hasAttribute('disabled') && /🔒/.test(e.textContent ?? '')) bad.push(`${name}: disabled có 🔒`);
          // Vùng chưa mở bằng chơi (C2) giữ luật riêng, không tính vào 2.1 khi chữ thông báo là «cách mở».
          if (!e.classList.contains('is-locked')) continue;
          ids.push(name);
          if (e.hasAttribute('disabled') || e.closest('fieldset[disabled]')) bad.push(`${name}: disabled`);
          if (e.getAttribute('aria-disabled') !== 'true') bad.push(`${name}: thiếu aria-disabled`);
          const pics = [...e.querySelectorAll('img, .mp-pic, .lock-dim, .face')].filter((i) => i.getClientRects().length);
          const colored = pics.filter((i) => !isGray(i, e) || op(i) > 0.6);
          if (colored.length) bad.push(`${name}: hình còn màu/đậm (${colored.map((i) => `${i.className || i.tagName} op=${op(i).toFixed(2)} gray=${isGray(i, e)}`).join('; ')})`);
        }
        return { ids, bad };
      });
      const missing = want.filter((w) => !x.ids.includes(w));
      report.push({ who, screen, n: x.ids.length, ids: x.ids, bad: [...x.bad, ...missing.map((m) => `${m}: không thấy thẻ khoá (bị giấu?)`)] });
    };
    const code = await create(p);
    await id(p, 'lobby-pick').click();
    await scan('phong-bang-chon', who === 'B0' ? ['mode-card-coop', 'mode-card-gate', 'mode-card-lamp'] : ['mode-card-gate', 'mode-card-lamp']);
    await id(p, 'mode-page-next').click();
    await scan('phong-bang-chon-trang2', ['mode-card-quiz']);
    await id(p, 'mode-cancel').click();
    await scan('trong-phong');
    const B = await player(browser, 'Sữa');
    await join(B.page, code);
    await scan('trong-phong-2-be');
    await pickCard(p, 'free');
    await id(p, 'lobby-place').click();
    await scan('chon-vung-tu-do');
    await id(p, 'region-zoom').click();
    await scan('xem-to');
    if (who === 'B5') {
      await p.reload();
      await p.goto(lobbyUrl());
      await id(p, 'net-pick-lan').click({ timeout: 60_000 });
      await create(p);
      await pickCard(p, 'coop');
      await id(p, 'lobby-place').click();
      await scan('chon-vung-nhiem-vu', ['lobby-region-crystal_mine', 'lobby-region-mist_swamp', 'lobby-region-gear_citadel', 'lobby-region-sun_moon_castle']);
    }
    await B.page.context().close();
    await p.goto('/?res=1');
    await p.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading');
    await run(p, "app.updateSettings({ cheats: true }); await app.openBase(app.store.get().characters[0].id, 'bag'); app.openJourneys('forest');");
    await id(p, 'journey-next').waitFor();
    await scan('hanh-trinh');
    await id(p, 'journey-side').click();
    await scan('nhiem-vu-phu');
    await id(p, 'journey-sub-back').click();
    await id(p, 'journey-race').click();
    await id(p, 'race-hub').waitFor();
    await scan('dua', ['race-record']);
    await id(p, 'race-hub-close').click();
    const cid = await run<string>(p, 'return app.character.id;');
    if (who === 'B5') await run(p, `await app.openBase('${cid}', 'bag'); await app.runCheat('level 40');`);
    await run(p, `await app.endMaze(); await app.openBase('${cid}', 'bag');`);
    await p.locator('.base-tab').first().waitFor();
    const tabs = await p.locator('[data-testid^=base-tab-]').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!));
    for (const t of tabs) {
      await id(p, t).click().catch(() => {});
      await scan(t);
    }
    await id(p, 'base-tab-bag').click().catch(() => {});
    await p.getByLabel('Sách kỹ năng').first().click();
    await id(p, 'book-sub-kit').click({ timeout: 5000 }).catch(() => {});
    await id(p, 'kit-cross').waitFor({ timeout: 20_000 }).catch(() => {});
    await scan('kho-chieu', ['kit-cross']);
    await shot(p, `2-1-3_${who}_kho-chieu`);
    await id(p, 'book-sub-talent').click();
    await id(p, 'talent-node-t4').waitFor({ timeout: 20_000 }).catch(() => {});
    await scan('tran-phai', ['talent-node-t4']);
    await shot(p, `2-1-3_${who}_tran-phai`);
    expect.soft(A.errors, who).toEqual([]);
    await closeAll({ browser });
  }
  for (const r of report) console.log('QUÉT', r.who, r.screen, r.n, r.ids.join(','), r.bad.length ? JSON.stringify(r.bad) : '');
  expect(report.filter((r) => r.bad.length).map((r) => `${r.who} ${r.screen}: ${r.bad.join(' | ')}`)).toEqual([]);
});

// ───────────────────────── 2-2: trò giữ lại không thành ván ─────────────────────────
test('2-2-2 chọn trò bằng công tắc, tải lại không công tắc: về 🌀, 🚀 chạy 🌀', async ({ browser }) => {
  test.setTimeout(900_000);
  for (const mode of ['gate', 'lamp', 'quiz']) {
    const { ms: [A, B] } = await roomOf(browser, [{ query: `&${mode}` }, {}]);
    await pickCard(A!.page, mode);
    await rejoinWithout(A!.page);
    // Quyền đội trưởng có thể đã sang máy bạn: máy nào làm chủ cũng phải về 🌀.
    await expect(async () => expect((await id(A!.page, 'lobby-pick').count()) + (await id(B!.page, 'lobby-pick').count())).toBe(1)).toPass({ timeout: 60_000 });
    const [host, other] = (await id(A!.page, 'lobby-pick').count()) ? [A!.page, B!.page] : [B!.page, A!.page];
    console.log('2-2-2', mode, 'chủ sau tải lại:', host === A!.page ? 'máy cũ có công tắc' : 'máy bạn');
    await picked(host);
    await shot(host, `2-2-2_${mode}_sau-tai-lai`);
    await startFree(host, [other]);
    expect([...A!.errors, ...B!.errors]).toEqual([]);
    await closeAll({ browser });
  }
});

test('2-2-3 🔁 sau khi quyền sang máy không công tắc, và 🔁 khi chỉ còn một mình: không vào ván trò khoá', async ({ browser }) => {
  test.setTimeout(600_000);
  // Máy bạn: bản mở nhiệm vụ đội KHÁC (Xe Mỏ), Hai Đèn chưa mở ở máy đó (bạn không cờ coop nào thì ván đầu không khởi động được).
  const onlyMine = (p: Page) => p.route(/\/content\/data\/coopQuests\.json/, async (route) => {
    const res = await route.fetch();
    const body = await res.text();
    const out = body.replace(/("id":"coop_mine".*?"open":)false/, '$1true');
    expect(out, 'vá được coopQuests').not.toBe(body);
    await route.fulfill({ response: res, body: out });
  });
  const { ms: [A, B] } = await roomOf(browser, [{ query: '&coop' }, { before: onlyMine }]);
  await pickCard(A!.page, 'coop');
  await id(A!.page, 'lobby-start').tap();
  expect((await match(A!.page)).coop, 'ván đầu là Hai Đèn').toBe(true);
  await match(B!.page);
  await win(A!.page);
  await expect(id(B!.page, 'victory')).toBeVisible({ timeout: 90_000 });
  await A!.page.context().close();
  // Ở bảng thắng, đội trưởng biến mất: máy bạn có thể không bao giờ nhận 🔁 (vẫn «Chờ đội trưởng», còn nút rời). Có 🔁 thì bấm, không thì đi tiếp bằng «Về đội».
  const replay = id(B!.page, 'replay');
  const got = await replay.waitFor({ timeout: 45_000 }).then(() => true, () => false);
  console.log('2-2-3 máy bạn có 🔁:', got);
  await shot(B!.page, '2-2-3_sau-khi-doi-truong-roi');
  const state = () => B!.page.evaluate(() => {
    const w = window.__mca!.maze()?.world as unknown as { level: { id: string }; coopQuests?: boolean } | undefined;
    return { screen: window.__mca!.app.store.get().screen, level: w?.level.id ?? null, party: !!window.__mca!.party() };
  });
  if (got) {
    await replay.click({ force: true });
    await B!.page.waitForTimeout(8000);
    const after = await state();
    console.log('2-2-3 sau 🔁', JSON.stringify(after));
    expect(after.screen === 'playing' && /coop_/.test(String(after.level)), '🔁 vào ván nhiệm vụ đội khoá').toBe(false);
  }
  const back = id(B!.page, 'victory-team').or(id(B!.page, 'victory-leave')).first();
  await expect(back, 'bảng không treo: còn lối ra').toBeVisible();
  await back.click();
  await B!.page.waitForTimeout(8000);
  const end = await state();
  console.log('2-2-3 sau khi ra', JSON.stringify(end), 'nhận quyền:', await id(B!.page, 'lobby-pick').count());
  await shot(B!.page, '2-2-3_sau-khi-ra');
  expect(end.party, 'không vào ván nào').toBe(false);
  if (await id(B!.page, 'lobby-pick').count()) await picked(B!.page);
  expect(B!.errors).toEqual([]);
});

test('2-2-4 xong ván, sảnh dựng lại, quyền sang máy có lựa chọn cũ là trò khoá', async ({ browser }) => {
  test.setTimeout(600_000);
  const { ms: [A, B, C] } = await roomOf(browser, [{ query: '&gate' }, {}, {}]);
  await startFree(A!.page, [B!.page, C!.page]);
  await win(A!.page);
  await id(A!.page, 'victory-village').click();
  // Đội trưởng về làng, cả đội theo; ai ở màn thắng thì tự về làng rồi mở lại phòng.
  for (const m of [A!, B!, C!]) {
    await m.page.waitForTimeout(3000);
    if (await id(m.page, 'victory-village').count()) await id(m.page, 'victory-village').click().catch(() => {});
    await m.page.waitForFunction(() => window.__mca!.app.store.get().screen === 'playing', undefined, { timeout: 90_000 });
    await m.page.evaluate(() => window.__mca!.app.store.set({ screen: 'journeys', partyAutoOpen: true }));
    // Sảnh dựng lại có thể dừng ở màn chọn «Ở nhà / Qua Internet».
    await expect(id(m.page, 'lobby-code').or(id(m.page, 'net-pick-lan')).first()).toBeVisible({ timeout: 60_000 });
    if (await id(m.page, 'net-pick-lan').isVisible()) await id(m.page, 'net-pick-lan').click();
    await expect(id(m.page, 'lobby-code').or(id(m.page, 'lobby-rejoin')).first()).toBeVisible({ timeout: 60_000 });
    if (await id(m.page, 'lobby-rejoin').isVisible()) await id(m.page, 'lobby-rejoin').click(); // «↩ Về đội»
    await expect(id(m.page, 'lobby-code')).toBeVisible({ timeout: 30_000 }).catch(async (e) => {
      console.log('2-2-4 KHÔNG VỀ PHÒNG', [A, B, C].indexOf(m), await m.page.evaluate(() => JSON.stringify({ screen: window.__mca!.app.store.get().screen, level: window.__mca!.maze()?.world.level.id, text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 200) })));
      await shot(m.page, `2-2-4_khong-ve-phong_may${[A, B, C].indexOf(m)}`);
      throw e;
    });
  }
  await pickCard(A!.page, 'gate');
  await expect(id(B!.page, 'lobby-follow'), 'khách theo đội trưởng').toContainText('Giữ Cổng', { timeout: 30_000 });
  await leave(A!.page);
  await leader(B!.page);
  await picked(B!.page);
  await shot(B!.page, '2-2-4_chu-moi');
  await startFree(B!.page, [C!.page]);
  expect([...B!.errors, ...C!.errors]).toEqual([]);
});

test('2-2-5 bé mới vào (danh sách, mã) phòng từng chọn trò khoá, thành chủ: 🌀', async ({ browser }) => {
  test.setTimeout(600_000);
  const { ms: [A], code } = await roomOf(browser, [{ query: '&gate' }]);
  await pickCard(A!.page, 'gate');
  const B = await player(browser, 'Sữa');
  await join(B.page, code);
  const C = await player(browser, 'Kem');
  await id(C.page, 'lobby-enter-code').tap();
  for (const d of code) await id(C.page, `key-${d}`).tap();
  await id(C.page, 'key-ok').tap();
  await expect(id(C.page, 'lobby-code')).toBeVisible();
  for (const m of [B, C]) {
    await expect(id(m.page, 'lobby-follow'), 'khách thấy đúng trò chủ chọn').toContainText('Giữ Cổng', { timeout: 30_000 });
    await expect(m.page.locator('[data-testid^=mode-card-]')).toHaveCount(0);
  }
  await shot(B.page, '2-2-5_khach-vao');
  // Chủ mất công tắc: tải lại không tham số.
  await rejoinWithout(A!.page);
  await expect(async () => expect((await id(A!.page, 'lobby-pick').count()) + (await id(B.page, 'lobby-pick').count()) + (await id(C.page, 'lobby-pick').count())).toBe(1)).toPass({ timeout: 60_000 });
  let all = [A!, B, C];
  let host = all[0]!;
  for (const m of all) if (await id(m.page, 'lobby-pick').count()) host = m;
  console.log('2-2-5 chủ sau tải lại:', all.indexOf(host));
  await picked(host.page);
  if (host === A) {
    await leave(A!.page);
    await expect(async () => expect((await id(B.page, 'lobby-pick').count()) + (await id(C.page, 'lobby-pick').count())).toBe(1)).toPass({ timeout: 60_000 });
    host = (await id(B.page, 'lobby-pick').count()) ? B : C;
    all = [B, C];
    await picked(host.page);
  }
  await shot(host.page, '2-2-5_chu-moi');
  await startFree(host.page, all.filter((m) => m !== host).map((m) => m.page));
  expect([...B.errors, ...C.errors]).toEqual([]);
});

test('2-2-6 mọi lối vào sảnh / ván (Hành trình, Tạm dừng, bảng và cổng Làng) không đặt sẵn trò khoá', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ');
  const p = A.page;
  await p.goto('/?res=1');
  await p.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading');
  await run(p, "await app.openBase(app.store.get().characters[0].id, 'bag'); await app.endMaze();");
  const inLobby = async (entry: string) => {
    await expect(id(p, 'lobby'), entry).toBeVisible({ timeout: 60_000 });
    await expect(async () => {
      if (await id(p, 'net-pick-lan').isVisible()) await id(p, 'net-pick-internet').or(id(p, 'net-pick-lan')).first().click();
      expect(await id(p, 'lobby-create').count() + await id(p, 'lobby-code').count()).toBeGreaterThan(0);
    }).toPass({ timeout: 60_000 }).catch(() => {});
    const text = await id(p, 'lobby').innerText();
    await shot(p, `2-2-6_${entry}`);
    console.log('2-2-6', entry, JSON.stringify(text.replace(/\s+/g, ' ').slice(0, 160)));
    expect.soft(await p.locator('[data-testid^=mode-card-][aria-checked=true].is-locked').count(), entry).toBe(0);
    expect.soft(await p.evaluate(() => !!window.__mca!.party()), `${entry}: chưa vào ván`).toBe(false);
  };
  // 1. Hành trình → Chơi cùng
  await run(p, "app.openJourneys('forest');");
  await id(p, 'journey-next').waitFor();
  await id(p, 'journey-party').click();
  await inLobby('hanh-trinh');
  // 2. Hành trình: thẻ lớn «tiếp tục» và các bảng con không dẫn vào trò khoá
  await p.goto('/?res=1');
  await p.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading');
  await run(p, "await app.openBase(app.store.get().characters[0].id, 'bag'); app.openJourneys('forest');");
  await id(p, 'journey-next').click();
  await p.waitForTimeout(3000);
  const level = await p.evaluate(() => window.__mca!.maze()?.world.level.id ?? null);
  console.log('2-2-6 thẻ tiếp tục →', level);
  expect.soft(String(level), 'thẻ tiếp tục không mở ván trò khoá').not.toMatch(/hold|lamp|quiz|coop/);
  // 3. Tạm dừng → Chơi cùng
  await run(p, "await app.play(app.store.get().charId, 'gen:forest:k351');");
  await p.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'gen:forest:k351', undefined, { timeout: 90_000 });
  await p.keyboard.press('Escape');
  await id(p, 'pause-party').click();
  await inLobby('tam-dung');
  // 4. Về Làng: bảng nhiệm vụ / cổng: chỉ soát không có nút mở thẳng trò khoá
  await p.goto('/?res=1');
  await p.waitForFunction(() => !!window.__mca?.maze(), undefined, { timeout: 60_000 }).catch(() => {});
  const village = await p.evaluate(() => ({ screen: window.__mca!.app.store.get().screen, level: window.__mca!.maze()?.world.level.id ?? null, party: !!window.__mca!.party() }));
  console.log('2-2-6 mở lại app', JSON.stringify(village));
  await shot(p, '2-2-6_mo-lai');
  expect(village.party).toBe(false);
  expect(A.errors).toEqual([]);
});

test('2-2-7 đường dẫn cũ, tham số lạ, ?gate=0, lượt dở từ bản có công tắc', async ({ browser }) => {
  test.setTimeout(900_000);
  for (const q of ['&md=gate', '&mode=quiz', '&gate=0', '&pick=lamp']) {
    const A = await player(browser, 'Bơ', { query: q });
    await create(A.page);
    const list = await picked(A.page);
    for (const m of LOCKED) expect.soft(list, q).toContain(`${m}*`);
    expect.soft(A.errors, q).toEqual([]);
    await closeAll({ browser });
  }
  for (const mode of ['gate', 'lamp', 'quiz']) {
    const { ms: [A, B] } = await roomOf(browser, [{ query: `&${mode}` }, { query: `&${mode}` }]);
    await pickCard(A!.page, mode);
    await id(A!.page, 'lobby-start').tap();
    await expect(id(A!.page, 'lobby')).toHaveCount(0, { timeout: 90_000 });
    await A!.page.waitForTimeout(4000);
    await B!.page.context().close();
    await A!.page.goto('/?res=1');
    await A!.page.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading', undefined, { timeout: 60_000 });
    // «Bấm vào tiếp»: mở Hành trình rồi bấm thẻ lớn.
    await run(A!.page, "await app.openBase(app.store.get().characters[0].id, 'bag'); await app.endMaze(); app.openJourneys('forest');");
    await id(A!.page, 'journey-next').click({ timeout: 60_000 });
    await A!.page.waitForTimeout(4000);
    const at = await A!.page.evaluate(() => ({ level: window.__mca!.maze()?.world.level.id ?? null, party: !!window.__mca!.party() }));
    console.log('2-2-7 lượt dở', mode, JSON.stringify(at));
    await shot(A!.page, `2-2-7_${mode}_vao-tiep`);
    expect.soft(String(at.level), mode).not.toMatch(/hold|lamp|quiz|coop/);
    expect.soft(at.party, mode).toBe(false);
    expect.soft(A!.errors, mode).toEqual([]);
    await closeAll({ browser });
  }
});

test('2-2-8 vùng đang chọn của 🔦 là nhiệm vụ nay khoá (tải lại, theo đội trưởng cũ): không vào', async ({ browser }) => {
  test.setTimeout(600_000);
  const { ms: [A, B, C] } = await roomOf(browser, [{ query: '&coop', setup: openRegions }, { setup: openRegions }, {}]);
  await choose(A!.page, 'crystal_mine');
  await expect(id(B!.page, 'lobby-follow')).toContainText('Xe Mỏ', { timeout: 30_000 });
  await leave(A!.page);
  await leader(B!.page);
  const list = await picked(B!.page);
  expect(list).toContain('coop*');
  await shot(B!.page, '2-2-8_chu-moi');
  await startFree(B!.page, [C!.page]);
  expect([...B!.errors, ...C!.errors]).toEqual([]);
});

// ───────────────────────── 2-3: chỉ máy bấm biết ─────────────────────────
test('2-3-1 đội trưởng bấm thẻ khoá: chỉ máy đó hiện và đọc, không tin mạng', async ({ browser }) => {
  test.setTimeout(400_000);
  const { ms: [A, B] } = await roomOf(browser, [{}, {}]);
  await spy(A!.page);
  await spy(B!.page);
  await id(A!.page, 'lobby-pick').click();
  await A!.page.waitForTimeout(1000);
  const before = gameSent(A!);
  for (const m of LOCKED) {
    while (!(await id(A!.page, `mode-card-${m}`).count())) await id(A!.page, 'mode-page-next').click();
    await touch(A!.page, `mode-card-${m}`);
    await expect(id(A!.page, 'lock-note')).toBeVisible();
    await expect(id(B!.page, 'lock-note')).toHaveCount(0);
    if (m === 'gate') {
      await shot(A!.page, '2-3-1_may-doi-truong');
      await shot(B!.page, '2-3-1_may-ban');
    }
    await id(A!.page, 'lock-note-close').click();
  }
  expect((await heard(A!.page)).length, 'máy đội trưởng đọc').toBe(4);
  expect(await heard(B!.page), 'máy bạn không đọc').toEqual([]);
  expect(gameSent(A!) - before, 'tin mạng mới').toBe(0);
  expect([...A!.errors, ...B!.errors]).toEqual([]);
});

test('2-3-3 khách: không thấy hàng thẻ khoá, không câu hẹn (chạm, phím, tay cầm)', async ({ browser }) => {
  test.setTimeout(400_000);
  const { ms: [A, B] } = await roomOf(browser, [{}, {
    before: (p) => p.addInitScript(() => {
      const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0, touched: false })), timestamp: 0 };
      (window as unknown as { __pad: typeof pad }).__pad = pad;
      navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
    }),
  }]);
  const p = B!.page;
  await spy(p);
  const follow = id(p, 'lobby-follow');
  await expect(follow).toBeVisible();
  await expect(id(p, 'lobby-pick')).toHaveCount(0);
  const clean = async (how: string) => {
    await p.waitForTimeout(600);
    await expect(id(p, 'lock-note'), how).toHaveCount(0);
    await expect(p.locator('[data-testid^=mode-card-].is-locked'), how).toHaveCount(0);
    expect((await heard(p)).filter((t) => /phiên bản tiếp theo|Hẹn gặp lại/.test(t)), how).toEqual([]);
    if (await id(p, 'mode-cancel').count()) await id(p, 'mode-cancel').click();
    for (const t of ['zoom-close', 'mode-zoom-close']) if (await id(p, t).count()) await id(p, t).click();
    await p.keyboard.press('Escape');
  };
  await touch(p, 'lobby-follow');
  await clean('chạm');
  await follow.focus();
  await p.keyboard.press('Enter');
  await clean('Enter');
  await follow.focus();
  await p.keyboard.press('Space');
  await clean('Space');
  await follow.focus();
  for (const on of [false, true, false]) {
    await p.evaluate((v) => {
      const pad = (window as unknown as { __pad: { connected: boolean; buttons: { pressed: boolean; value: number }[] } }).__pad;
      pad.connected = true;
      pad.buttons[0]!.pressed = v;
      pad.buttons[0]!.value = v ? 1 : 0;
    }, on);
    await p.waitForTimeout(200);
  }
  await shot(p, '2-3-3_may-khach');
  await clean('tay cầm');
  expect([...A!.errors, ...B!.errors]).toEqual([]);
});

// ───────────────────────── 2-4, 2-5: bạn dùng bản 1.0.2 thật ─────────────────────────
test.describe('máy 1.0.2 thật', () => {
  const dir = process.env['OLD102_SRC'] ?? '';
  const port = Number(process.env['OLD_PORT'] ?? 5384);
  const base = `http://localhost:${port}`;
  test.skip(!dir, 'đặt OLD102_SRC = thư mục nguồn 1.0.2');
  let vite: ChildProcess | undefined;
  test.beforeAll(async () => {
    if (!dir) return;
    vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: dir, env: { ...process.env, VITE_LAN: '1' }, stdio: 'ignore' });
    for (let i = 0; i < 240; i++) {
      if (await fetch(base).then((r) => r.ok, () => false)) return;
      await new Promise((r) => setTimeout(r, 500));
    }
    throw new Error('bản 1.0.2 không mở được');
  });
  // Làm nóng: lần tải đầu vite bản cũ còn biên dịch, quá 30 s của `waitForMaze`.
  test.beforeAll(async ({ browser }) => {
    if (!dir) return;
    test.setTimeout(400_000);
    await warm(browser, base);
  });
  test.afterAll(() => {
    vite?.kill();
  });
  // Bản cũ chạy từ thư mục tạm: Vite chặn (403) tệp qua liên kết, bỏ đúng loại lỗi đó ở máy cũ.
  const own = (p: P) => p.errors.filter((e) => !e.includes('status of 403'));
  const noNote = async (ms: P[]) => {
    for (const m of ms) await expect(id(m.page, 'lock-note')).toHaveCount(0);
  };

  test('2-4-1 bạn bản cũ, đội trưởng mở 🏰 / 💡 / 🧩 bằng công tắc: 🚀 mờ, 🔒🔄, không câu hẹn; 🌀 chơi được', async ({ browser }) => {
    test.setTimeout(900_000);
    const { ms: [A, B] } = await roomOf(browser, [{ query: '&gate&lamp&quiz' }, { base }]);
    const bad: string[] = [];
    for (const mode of ['gate', 'lamp', 'quiz']) {
      await pickCard(A!.page, mode);
      await A!.page.waitForTimeout(1500);
      const start = await id(A!.page, 'lobby-start').getAttribute('aria-disabled');
      const lock = await id(A!.page, 'member-mode-lock-1').count();
      console.log('2-4-1', mode, JSON.stringify({ start, lock }));
      await shot(A!.page, `2-4-1_${mode}_doi-truong`);
      await shot(B!.page, `2-4-1_${mode}_ban-cu`);
      if (start !== 'true' || lock !== 1) bad.push(`${mode}: 🚀 aria-disabled=${start}, 🔒🔄=${lock}`);
      await noNote([A!, B!]);
      await id(A!.page, 'lobby-pick').click();
      while (!(await id(A!.page, `mode-card-${mode}`).count())) await id(A!.page, 'mode-page-next').click();
      await expect(id(A!.page, `mode-card-${mode}`)).not.toHaveClass(/is-locked/);
      await id(A!.page, 'mode-cancel').click();
    }
    expect.soft(bad).toEqual([]);
    await pickCard(A!.page, 'free');
    await expect(id(A!.page, 'lobby-start')).not.toHaveAttribute('aria-disabled', 'true', { timeout: 15_000 });
    await startFree(A!.page, [B!.page]);
    expect([...A!.errors, ...own(B!)]).toEqual([]);
  });

  test('2-4-2 bạn bản cũ thiếu cờ nhiệm vụ đội: thẻ 🔦 còn, 🔒🔄, 🚀 mờ, không câu hẹn', async ({ browser }) => {
    test.setTimeout(600_000);
    const { ms: [A, B] } = await roomOf(browser, [{ query: '&coop', setup: openRegions }, { base }]);
    await choose(A!.page, 'crystal_mine');
    await expect(id(A!.page, 'lobby-pick')).toContainText('Xe Mỏ');
    await expect(id(A!.page, 'lobby-start')).toHaveAttribute('aria-disabled', 'true', { timeout: 15_000 });
    await expect(id(A!.page, 'member-mode-lock-1')).toHaveText('🔒🔄');
    await shot(A!.page, '2-4-2_doi-truong');
    await shot(B!.page, '2-4-2_ban-cu');
    await noNote([A!, B!]);
    await id(A!.page, 'lobby-pick').click();
    await expect(id(A!.page, 'mode-card-coop')).toBeVisible();
    await expect(id(A!.page, 'mode-card-coop')).not.toHaveClass(/is-locked/);
    expect([...A!.errors, ...own(B!)]).toEqual([]);
  });

  test('2-5-1 khách bản 1.0.2: bấm từng thẻ khoá không gửi gì, máy cũ không thẻ lạ, 0 lỗi', async ({ browser }) => {
    test.setTimeout(600_000);
    const got: string[] = [];
    const { ms: [A, B] } = await roomOf(browser, [{}, { base, before: async (p) => { p.on('websocket', (ws) => ws.on('framereceived', (f) => got.push(String(f.payload)))); } }]);
    await id(A!.page, 'lobby-pick').click();
    await A!.page.waitForTimeout(1500);
    const sent = gameSent(A!);
    const text = async () => (await id(B!.page, 'lobby').innerText()).replace(/\d+\s*ms/g, '').replace(/\s+/g, ' ');
    const before = await text();
    for (const m of LOCKED) {
      while (!(await id(A!.page, `mode-card-${m}`).count())) await id(A!.page, 'mode-page-next').click();
      await touch(A!.page, `mode-card-${m}`);
      await expect(id(A!.page, 'lock-note')).toBeVisible();
      await id(A!.page, 'lock-note-close').click();
    }
    await A!.page.waitForTimeout(1500);
    expect(gameSent(A!) - sent, 'tin đội trưởng gửi').toBe(0);
    expect(await text(), 'màn máy cũ không đổi').toBe(before);
    expect(got.filter((f) => /soon|lockNote|lockLine/.test(f)), 'khoá mới trong tin').toEqual([]);
    await shot(B!.page, '2-5-1_ban-cu');
    expect([...A!.errors, ...own(B!)]).toEqual([]);
  });
});
