// US-103-PHAN-KHOA · TC-103-PHAN-KHOA v1.01, ca CHẶN tầng «Một máy» (mã ca trong tên bài, bỏ «TC-103K-»).
// Chạy: PW_PORT=5382 RELAY_PORT=5491 npx playwright test --project=chromium --workers=1 tests/e2e/locked_cards_103.spec.ts
//   ảnh: SHOTS=<thư mục> · số đo từng ca: RESULTS=<tệp jsonl>
import { appendFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
import { BIG, closeAll, create, join, player, SMALL, spy, heard, startRelay, stopRelay, type Opts } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

const SHOTS = process.env['SHOTS'];
const RESULTS = process.env['RESULTS'];
const MODE = 'Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!';
const PART = 'Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!';
const say = (t: string) => t.replace(/[👑📜]/gu, '').replace(/\s+/g, ' ').trim();
const LOCKED_MODES = ['coop', 'gate', 'lamp', 'quiz'] as const;

/** Một dòng kết quả cho một ca: đỏ thì bài đỏ (soft), số đo ghi ra tệp. */
function tc(id: string, ok: boolean, note: unknown = '') {
  const line = JSON.stringify({ tc: id, ok, note, test: test.info().title.slice(0, 60) });
  console.log(line);
  if (RESULTS) appendFileSync(RESULTS, line + '\n');
  expect.soft(ok, `${id}: ${JSON.stringify(note)}`).toBe(true);
}
const snap = async (page: Page, name: string) => {
  if (!SHOTS) return;
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), undefined, { timeout: 30_000 }).catch(() => {});
  await page.screenshot({ path: `${SHOTS}/${name}_${page.viewportSize()!.width}x${page.viewportSize()!.height}.png` });
};
const run = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const id = (page: Page, t: string) => page.getByTestId(t);
const note = (page: Page) => id(page, 'lock-note');

/** Sửa dữ liệu lúc vite trả cho trang (mã trên đĩa không đổi). */
const patch = (url: RegExp, edit: (body: string) => string) => async (page: Page) => {
  await page.route(url, async (route) => {
    const res = await route.fetch();
    const body = await res.text();
    const out = edit(body);
    if (out === body) console.log('KHÔNG VÁ ĐƯỢC', url.source);
    await route.fulfill({ response: res, body: out });
  });
};
const openQuest = (ids: string[]) => patch(/\/content\/data\/coopQuests\.json/, (b) => ids.reduce((s, q) => s.replace(new RegExp(`("id":"${q}".*?"open":)false`), '$1true'), b));

/** Tay cầm giả: `press(0)` = ✕ (chọn), `press(1)` = ○ (lùi), 12..15 = ↑↓←→. */
async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}
async function press(page: Page, b: number, hold = 150) {
  const set = (v: boolean) => page.evaluate(([i, on]) => {
    const pad = (window as unknown as { __pad: { connected: boolean; buttons: { pressed: boolean; value: number }[] } }).__pad;
    pad.connected = true;
    if (on) (window as unknown as { __t0: number }).__t0 ||= performance.now();
    pad.buttons[i as number]!.pressed = !!on;
    pad.buttons[i as number]!.value = on ? 1 : 0;
  }, [b, v ? 1 : 0]);
  await set(false);
  await page.waitForTimeout(120);
  await set(true);
  await page.waitForTimeout(hold);
  await set(false);
  await page.waitForTimeout(120);
}

/** Đồng hồ trong trang: từ sự kiện bấm tới khi thông báo vào DOM; đếm số lần thông báo được dựng. */
const clock = (page: Page) => page.evaluate(() => {
  const w = window as unknown as { __t0: number; __t1: number; __opens: number; __clock?: boolean };
  w.__t0 = 0; w.__t1 = 0; w.__opens = 0;
  if (w.__clock) return;
  w.__clock = true;
  for (const e of ['keydown', 'keyup', 'pointerup', 'click']) addEventListener(e, () => { w.__t0 ||= performance.now(); }, true);
  new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) if (n instanceof HTMLElement && (n.matches('[data-lock-note]') || n.querySelector('[data-lock-note]'))) { w.__opens++; w.__t1 ||= performance.now(); }
  }).observe(document.body, { childList: true, subtree: true });
});
const times = (page: Page) => page.evaluate(() => { const w = window as unknown as { __t0: number; __t1: number; __opens: number }; return { ms: w.__t1 && w.__t0 ? Math.round(w.__t1 - w.__t0) : -1, opens: w.__opens }; });

/** Bản lưu trong máy (bỏ nhật ký phiên). */
const saves = (page: Page) => page.evaluate(async () => {
  const out: string[] = [];
  const db = await new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('me-cung-anh-sang'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  for (const name of [...db.objectStoreNames].sort()) {
    const rows = await new Promise<unknown[]>((ok) => { const r = db.transaction(name).objectStore(name).getAll(); r.onsuccess = () => ok(r.result); });
    out.push(name + ':' + JSON.stringify(rows));
  }
  db.close();
  return out.join('\n');
});
const view = (page: Page) => page.evaluate(() => JSON.stringify({
  screen: window.__mca!.app.store.get().screen,
  phase: document.querySelector('[data-testid=lobby]')?.getAttribute('data-phase') ?? null,
  checked: [...document.querySelectorAll('[aria-checked=true], [aria-pressed=true]')].filter((e) => !e.closest('[data-lock-note]')).map((e) => e.getAttribute('data-testid') ?? e.textContent),
}));

/** Chạm / bấm chuột THẬT theo toạ độ (Playwright coi `aria-disabled` là không bấm được nên `el.tap()` sẽ chờ mãi). */
async function at(page: Page, el: Locator, how: 'tap' | 'click' = 'tap') {
  await el.scrollIntoViewIfNeeded();
  const b = (await el.boundingBox())!;
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  return how === 'tap' ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
}
type How = 'tap' | 'click' | 'enter' | 'space' | 'pad';
async function activate(page: Page, el: Locator, how: How) {
  await clock(page);
  if (how === 'tap' || how === 'click') return at(page, el, how);
  await el.focus();
  await page.evaluate(() => { (window as unknown as { __t0: number }).__t0 = 0; });
  if (how === 'enter') return page.keyboard.press('Enter');
  if (how === 'space') return page.keyboard.press('Space');
  return press(page, 0, 150);
}

/** Bấm một thẻ khoá bằng `how`: đúng câu, không đổi gì, đọc một lần, ≤ 300 ms; đóng lại. Trả lỗi (rỗng = đạt). */
async function probe(page: Page, testid: string, line: string, how: How, o: { sent?: string[]; keep?: boolean; voice?: boolean } = {}) {
  const el = id(page, testid);
  const bad: string[] = [];
  await page.evaluate(() => { (window as unknown as { __said: string[] }).__said = []; });
  const before = { save: await saves(page), view: await view(page), sent: o.sent?.filter((s) => !/"(k|t)":"(ping|pong|tBusy)"/.test(s)).length ?? 0 };
  await activate(page, el, how);
  await note(page).waitFor({ timeout: 4_000 }).catch(() => bad.push('không hiện thông báo'));
  if (bad.length) return { bad, ms: -1 };
  const text = (await id(page, 'lock-note-text').textContent())!;
  if (text !== line) bad.push(`câu «${text}»`);
  await page.waitForTimeout(500);
  const t = await times(page);
  if (t.opens !== 1) bad.push(`mở ${t.opens} lần`);
  const h = await heard(page).catch(() => [] as string[]);
  if (o.voice !== false && (h.length !== 1 || h[0] !== say(line))) bad.push(`loa ${JSON.stringify(h)}`);
  const after = { save: await saves(page), view: await view(page), sent: o.sent?.filter((s) => !/"(k|t)":"(ping|pong|tBusy)"/.test(s)).length ?? 0 };
  if (after.view !== before.view) bad.push(`đổi màn/lựa chọn ${before.view} → ${after.view}`);
  if (after.save !== before.save) bad.push('bản lưu đổi');
  if (after.sent !== before.sent) bad.push(`gửi ${after.sent - before.sent} tin: ${o.sent!.slice(-2).join(' ').slice(0, 120)}`);
  if (!o.keep) {
    await id(page, 'lock-note-close').click();
    await expect(note(page)).toHaveCount(0);
  }
  return { bad, ms: t.ms };
}

/** Đo thẻ khoá trên màn: kiểu đã tính + điểm ảnh thật (độ xám, tương phản tên, ổ khoá). */
async function measure(page: Page, testid: string) {
  const el = id(page, testid).first();
  await el.scrollIntoViewIfNeeded();
  const css = await el.evaluate((e) => {
    const b = e as HTMLElement;
    const chain = (x: Element | null) => { let o = 1; for (; x; x = x.parentElement) o *= Number(getComputedStyle(x).opacity); return o; };
    const gray = (x: Element | null) => { for (; x && x !== b.parentElement; x = x.parentElement) if (/grayscale\(1\)/.test(getComputedStyle(x).filter)) return true; return false; };
    const pics = [...b.querySelectorAll('img, .mp-pic, .lock-dim, .face')].filter((x) => x.getClientRects().length && getComputedStyle(x).display !== 'none');
    const label = b.querySelector('.mp-lb, .soon-name') ?? null;
    const lockEl = [...b.querySelectorAll('i, .bd')].find((x) => x.textContent?.includes('🔒'));
    const lr = lockEl?.getBoundingClientRect();
    const r = b.getBoundingClientRect();
    return {
      disabled: b.hasAttribute('disabled') || !!b.closest('fieldset[disabled]'), aria: b.getAttribute('aria-disabled'),
      w: Math.round(r.width), h: Math.round(r.height),
      pics: pics.map((p) => ({ gray: gray(p), op: +chain(p).toFixed(2) })),
      label: label ? { text: label.textContent, gray: gray(label), op: +chain(label).toFixed(2), color: getComputedStyle(label).color, bg: getComputedStyle(b).backgroundColor } : null,
      lock: lockEl && lr ? { font: parseFloat(getComputedStyle(lockEl).fontSize), w: Math.round(lr.width), h: Math.round(lr.height), gray: gray(lockEl), box: [lr.left - r.left, lr.top - r.top, lr.width, lr.height] } : null,
    };
  });
  const png = (await el.screenshot({ animations: 'disabled' })).toString('base64');
  const px = await page.evaluate(async ([b64, lockBox, cssW]) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data;
    const k = img.width / (cssW as number);
    const box = lockBox as number[] | null;
    const lum = (r: number, gg: number, bb: number) => { const f = (v: number) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(bb); };
    let n = 0, color = 0, lockColor = 0, lockN = 0;
    const lockL: number[] = [], all: number[] = [];
    const m = Math.ceil(5 * k); // bỏ viền bo góc (nền phía sau lọt vào)
    for (let y = m; y < img.height - m; y++) for (let x = m; x < img.width - m; x++) {
      const i = (y * img.width + x) * 4, r = d[i]!, gg = d[i + 1]!, bb = d[i + 2]!;
      const chroma = Math.max(r, gg, bb) - Math.min(r, gg, bb);
      const inLock = box && x >= (box[0]! - 2) * k && x <= (box[0]! + box[2]! + 2) * k && y >= (box[1]! - 2) * k && y <= (box[1]! + box[3]! + 2) * k;
      if (inLock) { lockN++; if (chroma > 40) lockColor++; lockL.push(lum(r, gg, bb)); }
      else { n++; if (chroma > 30) color++; all.push(lum(r, gg, bb)); }
    }
    all.sort((a, b) => a - b); lockL.sort((a, b) => a - b);
    const bg = all[Math.floor(all.length / 2)] ?? 0;
    const hi = lockL[Math.floor(lockL.length * 0.9)] ?? 0;
    return { colorPct: +((100 * color) / n).toFixed(2), lockColorPct: lockN ? Math.round((100 * lockColor) / lockN) : 0, lockContrast: lockN ? +((hi + 0.05) / (bg + 0.05)).toFixed(1) : 0 };
  }, [png, css.lock?.box ?? null, css.w] as const);
  const rgb = (s: string) => s.match(/[\d.]+/g)!.slice(0, 3).map(Number);
  const L = (s: string) => { const [r, g, b] = rgb(s).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
  const contrast = css.label ? +((Math.max(L(css.label.color), L(css.label.bg)) + 0.05) / (Math.min(L(css.label.color), L(css.label.bg)) + 0.05)).toFixed(1) : null;
  const bad: string[] = [];
  if (css.disabled) bad.push('có disabled');
  if (css.aria !== 'true') bad.push('thiếu aria-disabled');
  if (css.pics.some((p) => !p.gray || p.op > 0.6)) bad.push(`hình ${JSON.stringify(css.pics)}`);
  if (!css.pics.length) bad.push('không có hình để đo');
  if (css.label && (!css.label.gray || contrast! < 4.5)) bad.push(`tên xám=${css.label.gray} ${contrast}:1`);
  if (!css.lock) bad.push('không có 🔒');
  else if (css.lock.gray || css.lock.font < 16 || px.lockContrast < 3) bad.push(`khoá ${css.lock.font}px ${px.lockContrast}:1 xám=${css.lock.gray}`);
  if (px.colorPct > 1) bad.push(`còn màu ${px.colorPct}% điểm ảnh`);
  return { bad, m: { pics: css.pics, textOpacity: css.label?.op, contrast, lock: css.lock && { font: css.lock.font, w: css.lock.w, h: css.lock.h }, ...px, size: [css.w, css.h] } };
}

/** Không cuộn dọc, thẻ khoá ≥ 44, thông báo nằm trọn trong vùng an toàn. */
const layout = (page: Page, sel: string, sa = [0, 0, 0, 0]) => page.evaluate(([s, inset]) => {
  const [t, r, b, l] = inset as number[];
  const out: string[] = [];
  const d = document.documentElement;
  if (d.scrollHeight > innerHeight + 1) out.push(`trang cuộn ${d.scrollHeight}`);
  for (const e of document.querySelectorAll<HTMLElement>('.overlay, .lobby')) if (e.scrollHeight > e.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) out.push(`${e.className} cuộn ${e.scrollHeight}/${e.clientHeight}`);
  for (const e of document.querySelectorAll<HTMLElement>(s as string)) {
    const x = e.getBoundingClientRect();
    if (!x.width) continue;
    const n = e.dataset['testid'] ?? e.className;
    if (x.width < 43.5 || x.height < 43.5) out.push(`${n} ${Math.round(x.width)}×${Math.round(x.height)}`);
    if (x.left < l! - 1 || x.top < t! - 1 || x.right > innerWidth - r! + 1 || x.bottom > innerHeight - b! + 1) out.push(`${n} ngoài vùng ${[x.left, x.top, x.right, x.bottom].map(Math.round)}`);
  }
  return out;
}, [sel, sa] as const);
const noteBox = (page: Page, sa: number[]) => page.evaluate((i) => {
  const [t, r, b, l] = i;
  const p = document.querySelector('.panel.lock-note')!.getBoundingClientRect();
  const out: string[] = [];
  if (p.left < l! - 1 || p.top < t! - 1 || p.right > innerWidth - r! + 1 || p.bottom > innerHeight - b! + 1) out.push(`thông báo ${[p.left, p.top, p.right, p.bottom].map(Math.round)} ngoài lề ${i}`);
  for (const s of ['lock-note-close', 'lock-note-say']) {
    const e = document.querySelector(`[data-testid=${s}]`)!.getBoundingClientRect();
    if (e.width < 43.5 || e.height < 43.5) out.push(`${s} ${Math.round(e.width)}×${Math.round(e.height)}`);
    const hit = document.elementFromPoint(e.left + e.width / 2, e.top + e.height / 2);
    if (!hit?.closest(`[data-testid=${s}]`)) out.push(`${s} bị che`);
  }
  return out;
}, sa);

/** Trên hàng thẻ: lật tới trang có thẻ. */
async function toCard(page: Page, testid: string) {
  const off = async (d: string) => (await id(page, d).getAttribute('aria-disabled')) === 'true';
  if (!(await id(page, testid).count())) {
    while (!(await off('mode-page-prev'))) await id(page, 'mode-page-prev').click();
    while (!(await id(page, testid).count()) && !(await off('mode-page-next'))) await id(page, 'mode-page-next').click();
  }
  await expect(id(page, testid)).toBeVisible();
}
const cards = (page: Page) => page.evaluate(() => [...document.querySelectorAll('[data-testid^=mode-card-]')].map((e) => (e.getAttribute('data-testid')!.slice(10)) + (e.classList.contains('is-locked') ? '*' : '')));
async function allCards(page: Page) {
  while ((await id(page, 'mode-page-prev').count()) && (await id(page, 'mode-page-prev').getAttribute('aria-disabled')) !== 'true') await id(page, 'mode-page-prev').click();
  const list = await cards(page);
  while ((await id(page, 'mode-page-next').count()) && (await id(page, 'mode-page-next').getAttribute('aria-disabled')) !== 'true') {
    await id(page, 'mode-page-next').click();
    list.push(...(await cards(page)));
  }
  return list;
}
/** Bé mới (hoặc mở đủ vùng) làm chủ phòng, bảng chọn trò đang mở. */
async function room(browser: Parameters<typeof player>[0], o: Opts & { all?: boolean; pad?: boolean } = {}) {
  const A = await player(browser, 'Bơ', {
    ...o,
    before: async (p) => { p.on('response', (r) => r.status() >= 400 && console.log('HTTP', r.status(), r.url().slice(0, 140))); if (o.pad) await installPad(p); await o.before?.(p); },
    setup: o.all ? async (p) => { await run(p, "app.updateSettings({ cheats: true }); await app.runCheat('movung');"); await o.setup?.(p); } : o.setup,
  });
  await create(A.page);
  await spy(A.page);
  await id(A.page, 'lobby-pick').click();
  await expect(id(A.page, 'mode-card-free')).toBeVisible();
  return A;
}

// ───────────────────────── Hàng thẻ chọn trò: L1–L4 ─────────────────────────
for (const size of [SMALL, BIG]) {
  test(`1-1-1..4, 1-3-1, 2-1-1, 3-1-1/2 (L1-L4) hàng thẻ ${size.width}: đo xám, thứ tự, không cuộn`, async ({ browser }) => {
    test.setTimeout(400_000);
    const A = await room(browser, { size });
    const p = A.page;
    const order = await allCards(p);
    const firstLocked = order.findIndex((c) => c.endsWith('*'));
    tc('2-1-1', order.length === 6 && order.slice(firstLocked).every((c) => c.endsWith('*')) && LOCKED_MODES.every((m) => order.includes(m + '*')), { size: size.width, order });
    while ((await id(p, 'mode-page-prev').getAttribute('aria-disabled')) !== 'true') await id(p, 'mode-page-prev').click();
    await snap(p, 'L1-4_hang-the-trang1');
    let shot2 = false;
    for (const [i, m] of LOCKED_MODES.entries()) {
      await toCard(p, `mode-card-${m}`);
      const r = await measure(p, `mode-card-${m}`);
      const n = { coop: 4, gate: 1, lamp: 2, quiz: 3 }[m];
      tc(`1-1-${n}`, r.bad.length === 0, { size: size.width, bad: r.bad, ...(i === 0 ? r.m : { color: r.m.colorPct, lock: r.m.lockContrast }) });
      tc('1-3-1', !r.bad.some((b) => /disabled/.test(b)), { card: m, size: size.width });
      const lay = await layout(p, '.mp-card, [data-testid^=mode-page]');
      tc(size.width === 667 ? '3-1-1' : '3-1-2', lay.length === 0, { screen: 'hàng thẻ', m, lay });
    }
    if (!shot2) { shot2 = true; await snap(p, 'L1-4_hang-the-trang2'); }
    await toCard(p, 'mode-card-gate');
    await at(p, id(p, 'mode-card-gate'));
    await snap(p, 'L1_thong-bao-che-do');
    tc('page-errors', A.errors.length === 0, A.errors);
  });
}

test('1-4-1..5 (L1-L4), 1-6-1..3, 3-2-1 (L1) chạm và chuột: đúng câu, đọc một lần, bấm dồn, giảm chuyển động', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await room(browser);
  const p = A.page;
  const ms: number[] = [];
  for (const m of LOCKED_MODES) {
    await toCard(p, `mode-card-${m}`);
    for (const how of ['tap', 'click'] as const) {
      const r = await probe(p, `mode-card-${m}`, MODE, how, { sent: A.sent });
      ms.push(r.ms);
      tc(`1-4-${{ gate: 1, lamp: 2, quiz: 3, coop: 4 }[m]}`, r.bad.length === 0, { how, ms: r.ms, bad: r.bad });
    }
  }
  tc('1-3-3', ms.every((x) => x >= 0 && x <= 300), { cards: ms });
  // 1-6-1: 🔊 phát lại đúng câu.
  await toCard(p, 'mode-card-gate');
  await probe(p, 'mode-card-gate', MODE, 'tap', { keep: true });
  await p.evaluate(() => { (window as unknown as { __said: string[] }).__said = []; });
  await p.evaluate(async () => { const path = '/src/app/speech.ts'; ((await import(/* @vite-ignore */ path)) as { speech: { stop(): void } }).speech.stop(); }); // đang đọc thì 🔊 là «dừng»
  await p.waitForTimeout(300);
  await id(p, 'lock-note-say').click();
  const again = await heard(p);
  tc('1-6-1', again.length === 1 && again[0] === MODE, { replay: again });
  // 3-2-1: giảm chuyển động (bài này reducedMotion sẵn): hai khung cách 0,2 s giống nhau.
  const a = await p.screenshot();
  await p.waitForTimeout(200);
  const b = await p.screenshot();
  const moving = await p.evaluate(() => document.getAnimations().filter((x) => x.playState === 'running' && (x.effect as KeyframeEffect)?.target?.closest?.('[data-lock-note], .is-locked')).length);
  tc('3-2-1', a.equals(b) && moving === 0, { sameFrames: a.equals(b), moving });
  await id(p, 'lock-note-close').click();
  // 1-6-2: bấm dồn 10 lần trong 2 s, trên thẻ rồi trên thông báo.
  await clock(p);
  await p.evaluate(() => { (window as unknown as { __said: string[] }).__said = []; });
  const box = (await id(p, 'mode-card-gate').boundingBox())!;
  for (let i = 0; i < 10; i++) { await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(150); }
  const count = await note(p).count();
  const speaking = await p.evaluate(() => ({ synth: speechSynthesis.speaking, audios: [...document.querySelectorAll('audio')].filter((x) => !x.paused).length }));
  tc('1-6-2', count <= 1 && speaking.audios <= 1, { notes: count, ...(await times(p)), said: (await heard(p)).length, speaking });
  if (count) await id(p, 'lock-note-close').click();
  // 1-6-3: Đọc to tắt → không tự phát, 🔊 vẫn đọc; tắt tiếng → vẫn có chữ.
  await run(p, 'app.updateSettings({ readAloud: false });');
  const off = await probe(p, 'mode-card-gate', MODE, 'tap', { keep: true, voice: false });
  const auto = await heard(p);
  await p.waitForTimeout(300);
  await id(p, 'lock-note-say').click();
  const manual = await heard(p);
  tc('1-6-3', off.bad.length === 0 && auto.length === 0 && manual.length === 1, { auto, manual: manual.length, bad: off.bad });
  await id(p, 'lock-note-close').click();
  await run(p, 'app.updateSettings({ readAloud: false, muted: true, sound: false, music: false });');
  const mute = await probe(p, 'mode-card-gate', MODE, 'tap', { voice: false });
  tc('1-6-3', mute.bad.length === 0, { muted: true, bad: mute.bad });
  tc('page-errors', A.errors.length === 0, A.errors);
});

test('1-2-2, 1-2-3, 1-3-2, 1-7-1..4, 2-1-2 (L1-L4) phím và tay cầm trên hàng thẻ', async ({ browser }) => {
  test.setTimeout(500_000);
  const A = await room(browser, { pad: true });
  const p = A.page;
  const focused = () => p.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? document.activeElement?.className ?? '');
  // 1-3-2: Tab đi vòng tới được từng thẻ khoá; viền tiêu điểm thấy được.
  const walk = async (step: () => Promise<unknown>) => {
    const seen = new Set<string>();
    for (let i = 0; i < 24; i++) { await step(); seen.add(await focused()); }
    return seen;
  };
  await toCard(p, 'mode-card-gate');
  await id(p, 'mode-card-free').or(id(p, 'mode-card-gate')).first().focus();
  const page1 = await cards(p);
  const byTab = await walk(() => p.keyboard.press('Tab'));
  const lockedHere = page1.filter((c) => c.endsWith('*')).map((c) => `mode-card-${c.slice(0, -1)}`);
  tc('1-3-2', lockedHere.length > 0 && lockedHere.every((c) => byTab.has(c)), { tab: [...byTab], lockedHere });
  await id(p, lockedHere[0]!).focus();
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
  const ring = await id(p, lockedHere[0]!).evaluate((e) => { const s = getComputedStyle(e); return { outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`, shadow: s.boxShadow, focus: document.activeElement === e }; });
  tc('1-3-2', ring.focus && (!/^none| 0px/.test(ring.outline) || ring.shadow !== 'none'), ring);
  await snap(p, 'L1-4_vien-tieu-diem');
  const byPad = await walk(() => press(p, 15, 100));
  const byPadDown = await walk(() => press(p, 13, 100));
  tc('1-3-2', lockedHere.every((c) => byPad.has(c) || byPadDown.has(c)), { padRight: [...byPad], padDown: [...byPadDown] });
  // 2-1-2: ◀ ▶ bằng phím rồi tay cầm.
  for (const how of ['enter', 'pad'] as const) {
    while ((await id(p, 'mode-page-prev').getAttribute('aria-disabled')) !== 'true') await id(p, 'mode-page-prev').click();
    await activate(p, id(p, 'mode-page-next'), how);
    await p.waitForTimeout(400);
    const at2 = await cards(p);
    const dots = await p.locator('.mp-dots').getAttribute('aria-label');
    await activate(p, id(p, 'mode-page-prev'), how);
    await p.waitForTimeout(400);
    const at1 = await cards(p);
    tc('2-1-2', at2.length === 1 && at2[0]!.endsWith('*') && at1.length === 5 && dots === 'Trang 2 trên 2', { how, at2, dots });
  }
  await id(p, 'mode-page-next').tap(); await id(p, 'mode-page-prev').tap();
  await id(p, 'mode-cancel').click();
  await id(p, 'lobby-pick').click();
  tc('2-1-2', (await cards(p)).includes('free'), { reopenPage: await cards(p) });
  // 1-2-2 / 1-2-3
  for (const m of LOCKED_MODES) {
    await toCard(p, `mode-card-${m}`);
    for (const how of ['enter', 'space', 'pad'] as const) {
      const r = await probe(p, `mode-card-${m}`, MODE, how, { sent: A.sent });
      tc(how === 'pad' ? '1-2-3' : '1-2-2', r.bad.length === 0 && r.ms <= 300, { m, how, ms: r.ms, bad: r.bad });
    }
  }
  await toCard(p, 'mode-card-gate');
  // Giữ nút 2 s.
  await id(p, 'mode-card-gate').focus();
  await clock(p);
  await press(p, 0, 2000);
  await p.waitForTimeout(300);
  const held = await times(p);
  tc('1-2-3', held.opens === 1 && (await note(p).count()) === 1, { hold2s: held });
  await snap(p, 'L1_giu-nut-tay-cam');
  if (await note(p).count()) await id(p, 'lock-note-close').click();
  // 1-7: bốn cách đóng.
  const ways = [
    ['1-7-1', async () => { await id(p, 'lock-note-close').tap(); }],
    ['1-7-2', async () => { await p.waitForTimeout(400); await p.touchscreen.tap(12, 200); }],
    ['1-7-3', async () => { await p.keyboard.press('Escape'); }],
    ['1-7-4', async () => { await press(p, 1); }],
  ] as const;
  for (const [n, close] of ways) {
    for (const m of ['gate', 'coop'] as const) {
      await toCard(p, `mode-card-${m}`);
      const r = await probe(p, `mode-card-${m}`, MODE, 'tap', { keep: true });
      await close();
      await p.waitForTimeout(500);
      const left = await note(p).count();
      const board = await id(p, `mode-card-${m}`).count();
      const f = await focused();
      tc(n, r.bad.length === 0 && left === 0 && board === 1 && f === `mode-card-${m}`, { m, left, board, focus: f, bad: r.bad });
      if (left) await id(p, 'lock-note-close').click();
    }
  }
  tc('page-errors', A.errors.length === 0, A.errors);
});

// ───────────────────────── Vùng: L5, C2, C9 ─────────────────────────
for (const size of [SMALL, BIG]) {
  test(`1-1-5, 5-1-1, 1-5-1 ${size.width} vùng khoá trong phòng (🌀 và 🔦)`, async ({ browser }) => {
    test.setTimeout(500_000);
    const A = await room(browser, { size, pad: true }); // B0
    const p = A.page;
    await id(p, 'mode-card-free').click();
    await id(p, 'mode-ok').click();
    await id(p, 'lobby-place').click();
    const regions = ['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
    const locked = await p.locator('[data-testid^=lobby-region-].is-locked').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!.slice(13)));
    const bosses = await run<Record<string, string>>(p, "const rs = app.content.regions; return Object.fromEntries(rs.map((r) => [r.id, 'Hạ 👑 ' + (rs.find((x) => x.index === r.index - 1)?.bossName) + ' để mở']));");
    await snap(p, 'C2_vung-khoa-tu-do');
    for (const r of regions) {
      for (const how of size.width === 667 ? (['tap', 'enter', 'space', 'pad'] as const) : (['tap'] as const)) {
        const x = await probe(p, `lobby-region-${r}`, bosses[r]!, how, { sent: A.sent });
        tc('5-1-1', locked.length === 4 && x.bad.length === 0, { mode: 'free', r, how, bad: x.bad, ms: x.ms });
      }
    }
    await probe(p, 'lobby-region-crystal_mine', bosses['crystal_mine']!, 'tap', { keep: true });
    await snap(p, 'C2_thong-bao-cach-mo');
    const nb = await noteBox(p, [0, 0, 0, 0]);
    const lay = await layout(p, '[data-testid^=lobby-region-]');
    tc(size.width === 667 ? '3-1-1' : '3-1-2', nb.length + lay.length === 0, { screen: 'vùng', nb, lay });
    await id(p, 'lock-note-close').click();
    tc('page-errors', A.errors.length === 0, A.errors);
  });
}

test('1-1-5, 1-5-1, 1-2-4 (L5) 🔦 mở bốn nhiệm vụ, Xe Mỏ chưa đạt', async ({ browser }) => {
  test.setTimeout(500_000);
  const A = await room(browser, { all: true, pad: true, before: openQuest(['coop_forest', 'coop_swamp', 'coop_citadel', 'coop_castle']) });
  const p = A.page;
  await toCard(p, 'mode-card-coop');
  await id(p, 'mode-card-coop').click();
  await id(p, 'mode-ok').click();
  await id(p, 'lobby-place').click();
  const locked = await p.locator('[data-testid^=lobby-region-].is-locked').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!.slice(13)));
  await snap(p, 'L5_vung-nhiem-vu-khoa');
  const m = await measure(p, 'lobby-region-crystal_mine');
  tc('1-1-5', locked.join() === 'crystal_mine' && m.bad.length === 0, { locked, bad: m.bad, ...m.m });
  for (const how of ['tap', 'enter', 'space', 'pad'] as const) {
    const r = await probe(p, 'lobby-region-crystal_mine', PART, how, { sent: A.sent });
    tc('1-2-4', r.bad.length === 0, { how, ms: r.ms, bad: r.bad });
    tc('1-5-1', r.bad.length === 0, { how });
  }
  await probe(p, 'lobby-region-crystal_mine', PART, 'tap', { keep: true });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500); // thông báo đóng rồi khung vẽ lại mới trả tiêu điểm
  const still = await id(p, 'lobby-region-crystal_mine').count();
  const f = await p.evaluate(() => document.activeElement?.getAttribute('data-testid'));
  tc('1-7-3', still === 1 && f === 'lobby-region-crystal_mine', { L5: true, still, focus: f });
  tc('page-errors', A.errors.length === 0, A.errors);
});

test('5-1-10 (C9) nhiệm vụ mở ngoài vùng đội trưởng đã mở', async ({ browser }) => {
  test.setTimeout(500_000);
  const a = await room(browser, { before: openQuest(['coop_mine']) });
  await toCard(a.page, 'mode-card-coop');
  const locked = await id(a.page, 'mode-card-coop').getAttribute('class');
  await snap(a.page, 'C9_the-hai-den-khoa');
  const boss = await run<string>(a.page, "return 'Hạ 👑 ' + app.content.regions.find((r) => r.index === 1).bossName + ' để mở';");
  const r = await probe(a.page, 'mode-card-coop', boss, 'tap', { sent: a.sent });
  tc('5-1-10', !!locked?.includes('is-locked') && r.bad.length === 0, { B0: locked, bad: r.bad, boss });
  await closeAll({ browser });
  const b = await room(browser, { all: true, before: openQuest(['coop_mine']) });
  await toCard(b.page, 'mode-card-coop');
  const cls = await id(b.page, 'mode-card-coop').getAttribute('class');
  await id(b.page, 'mode-card-coop').click();
  await id(b.page, 'mode-ok').click();
  const region = await id(b.page, 'lobby-place').getAttribute('data-region');
  await snap(b.page, 'C9_chon-vung-co-nhiem-vu');
  tc('5-1-10', !cls?.includes('is-locked') && region === 'crystal_mine', { B5: cls, region });
});

// ───────────────────────── Công tắc và cấu hình ─────────────────────────
for (const m of ['gate', 'lamp', 'quiz'] as const) {
  const n = { gate: 1, lamp: 2, quiz: 3 }[m];
  test(`4-1-${n} ?${m} bật: thẻ sáng, chọn, vào được ván`, async ({ browser }) => {
    test.setTimeout(500_000);
    const A = await room(browser, { query: `&${m}` });
    const p = A.page;
    const list = await allCards(p);
    await toCard(p, `mode-card-${m}`);
    const colored = await id(p, `mode-card-${m}`).evaluate((e) => !e.classList.contains('is-locked') && !e.textContent!.includes('🔒') && getComputedStyle(e.querySelector('img')!).filter === 'none');
    await id(p, `mode-card-${m}`).tap();
    const noNote = (await note(p).count()) === 0;
    await snap(p, `bat-${m}_the-sang`);
    await id(p, 'mode-ok').tap();
    await id(p, 'lobby-start').tap();
    await expect(id(p, 'lobby')).toHaveCount(0, { timeout: 90_000 });
    await p.waitForTimeout(1500);
    const playing = await p.evaluate(() => ({ screen: window.__mca!.app.store.get().screen, level: window.__mca!.maze()?.world.level.id }));
    await snap(p, `bat-${m}_trong-van`);
    const others = LOCKED_MODES.filter((x) => x !== m).every((x) => list.includes(x + '*'));
    tc(`4-1-${n}`, colored && noNote && others && playing.screen === 'playing' && playing.level !== 'village', { colored, noNote, list, playing });
  });
}

test('4-1-6, 2-2-7 =0 và tham số lạ là tắt', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await room(browser, { query: '&gate=0&lamp=0&quiz=0&coop=0' });
  const p = A.page;
  for (const m of LOCKED_MODES) {
    await toCard(p, `mode-card-${m}`);
    const r = await probe(p, `mode-card-${m}`, MODE, 'tap', { sent: A.sent });
    tc('4-1-6', r.bad.length === 0, { m, bad: r.bad });
  }
  // «cả trên bản phát hành đã mở trò đó»: vá open=true cho gate rồi thêm ?gate=0.
  await closeAll({ browser });
  const B = await room(browser, { query: '&gate=0', before: patch(/\/content\/data\/modes\.json/, (b) => b.replace(/(id: ?"gate"[\s\S]*?open: ?)false|("id":"gate".*?"open":)false/, (_m, a, c) => `${a ?? c}true`)) });
  await toCard(B.page, 'mode-card-gate');
  const r = await probe(B.page, 'mode-card-gate', MODE, 'tap', { sent: B.sent });
  tc('4-1-6', r.bad.length === 0, { releasedGate: true, bad: r.bad });
  await closeAll({ browser });
  for (const q of ['&md=gate', '&mode=quiz', '&gate=0']) {
    const C = await room(browser, { query: q });
    const list = await allCards(C.page);
    const picked = await C.page.locator('[data-testid^=mode-card-][aria-checked=true]').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')));
    tc('2-2-7', LOCKED_MODES.every((m) => list.includes(m + '*')) && !picked.some((x) => /gate|lamp|quiz|coop/.test(x!)) && C.errors.length === 0, { q, list, picked, errors: C.errors });
    await closeAll({ browser });
  }
  // Ván dở lưu từ lúc có công tắc: chơi 💡 một mình rồi tải lại không công tắc.
  const D = await room(browser, { query: '&lamp' });
  await toCard(D.page, 'mode-card-lamp');
  await id(D.page, 'mode-card-lamp').tap();
  await id(D.page, 'mode-ok').tap();
  await id(D.page, 'lobby-start').tap();
  await expect(id(D.page, 'lobby')).toHaveCount(0, { timeout: 90_000 });
  await D.page.waitForTimeout(3000);
  await D.page.goto('/?res=1');
  await D.page.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading', undefined, { timeout: 60_000 });
  await D.page.waitForTimeout(2000);
  const at = await D.page.evaluate(() => ({ screen: window.__mca!.app.store.get().screen, level: window.__mca!.maze()?.world.level.id ?? null }));
  await snap(D.page, 'tat-lai_sau-van-do-lamp');
  tc('2-2-7', !/lamp/.test(String(at.level)) && ['title', 'journeys', 'base', 'playing'].includes(at.screen) && (await id(D.page, 'lock-note').count()) === 0 && D.errors.length === 0, { savedRunLamp: at, errors: D.errors });
});

test('4-2-2 không tham số: trò đã mở thì sáng, chưa mở thì khoá, đủ sáu', async ({ browser }) => {
  test.setTimeout(300_000);
  const A = await room(browser);
  const list = await allCards(A.page);
  tc('4-2-2', [...list].sort().join() === ['coop*', 'free', 'gate*', 'lamp*', 'quiz*', 'story'].join(), { list, build: 'vite dev, chưa phải bản dựng' });
});

// ───────────────────────── Màn một bé: Trấn Phái, Kho chiêu, Đua, Hành trình, Căn cứ, Làng ─────────────────────────
const solo = async (page: Page, o: { pad?: boolean; cls?: string; level?: number; query?: string } = {}) => {
  page.setDefaultTimeout(30_000);
  if (o.pad) await installPad(page);
  await newGameByKeyboard(page, 'Bo', o.query ? { query: o.query } : {});
  await spy(page);
  await run(page, 'app.updateSettings({ readAloud: true, cheats: true });');
  if (!o.cls && !o.level) return run<string>(page, 'return app.store.get().charId;');
  const cid = await run<string>(page, `const c = await app.createCharacter({ name: 'Kem', classId: '${o.cls ?? 'mage'}', gender: 'male' }); return c.id;`);
  await run(page, `await app.openBase('${cid}', 'bag'); await app.runCheat('level ${o.level ?? 1}');`);
  return cid;
};
const openTalent = async (page: Page) => {
  if (await id(page, 'talent-node-t4').isVisible()) return;
  await page.getByLabel('Sách kỹ năng').first().click();
  await id(page, 'book-sub-talent').click();
};

test.describe('667 một bé', () => {
  test.use({ viewport: SMALL, hasTouch: true });

  for (const cls of ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'] as const) {
    test(`1-1-6, 1-5-2, 4-4-1, 1-2-5 (L6) Trấn Phái ${cls}`, async ({ page }) => {
      test.setTimeout(400_000);
      const full = cls === 'mage';
      await solo(page, { pad: true, cls, level: full ? 40 : 1 });
      if (full) {
        const flags = [10, 20, 30, 40].map((l) => `story:TL-mage-${l}`).concat([1, 2, 3].map((t) => `tal:mage:set_nhay.t${t}`));
        for (const f of flags) await run(page, `await app.runCheat('flag ${f}');`);
      }
      await openTalent(page);
      const ringShown = await id(page, 'talent-ring').waitFor({ timeout: 15_000 }).then(() => true, () => false);
      const node = id(page, 'talent-node-t4');
      const n = await node.count();
      if (!n) {
        await snap(page, `L6_${cls}_khong-co-o-t4`);
        const ids = await page.locator('[data-testid^=talent-node-]').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')));
        tc('4-4-1', false, { cls, ringShown, t4: 0, ids });
        return;
      }
      await snap(page, `L6_${cls}_o-t4`);
      const m = await measure(page, 'talent-node-t4');
      tc('1-1-6', m.bad.length === 0, { cls, form: ringShown ? 'vòng' : 'hàng', bad: m.bad, ...m.m });
      const badge = await node.first().locator('.bd').last().textContent();
      for (const how of full ? (['tap', 'enter', 'space', 'pad'] as const) : (['tap'] as const)) {
        const r = await probe(page, 'talent-node-t4', PART, how);
        tc('1-5-2', r.bad.length === 0, { cls, how, bad: r.bad });
        tc('4-4-1', r.bad.length === 0 && !/Cấp \d/.test(badge ?? ''), { cls, badge, how });
        if (full) tc('1-2-5', r.bad.length === 0, { how, ms: r.ms, bad: r.bad });
      }
    });
  }

  test('4-4-2 (L6) bản đổi cấu hình t4Live bật: khoá theo cấp / Thử Luyện, đủ thì dùng', async ({ page }) => {
    test.setTimeout(400_000);
    await patch(/\/content\/data\/talents\.json/, (b) => b.replace(/t4Live = false/, 't4Live = true').replace(/"t4Live":false/, '"t4Live":true'))(page);
    const states: string[] = [];
    await solo(page, { cls: 'mage', level: 1 });
    const read = async (tag: string) => {
      await openTalent(page);
      await id(page, 'talent-node-t4').waitFor({ timeout: 20_000 });
      const st = await id(page, 'talent-node-t4').getAttribute('data-state');
      const cls = await id(page, 'talent-node-t4').getAttribute('class');
      await clock(page);
      await at(page, id(page, 'talent-node-t4'), 'click');
      await page.waitForTimeout(500);
      const noted = await note(page).count();
      states.push(`${tag}:${st}`);
      tc('4-4-2', !cls!.includes('is-locked') && noted === 0 && st !== 'soon', { tag, st, noted });
      await snap(page, `t4Live_${tag}`);
      return st;
    };
    const cid = await run<string>(page, 'return app.store.get().charId;');
    const s1 = await read('thieu-cap');
    await run(page, "await app.runCheat('level 40');");
    await run(page, `await app.openBase('${cid}', 'bag');`);
    const s2 = await read('thieu-thu-luyen');
    for (const f of [10, 20, 30, 40].map((l) => `story:TL-mage-${l}`).concat([1, 2, 3].map((t) => `tal:mage:set_nhay.t${t}`), ['mastery:mage:set_nhay:4'])) await run(page, `await app.runCheat('flag ${f}');`);
    await run(page, `await app.openBase('${cid}', 'shop'); await app.openBase('${cid}', 'bag');`);
    const s3 = await read('du-ca-hai');
    tc('4-4-2', s1 === 'level' && s2 === 'quest' && s3 !== 'level' && s3 !== 'quest', { states });
  });

  for (const size of [SMALL, BIG]) {
    test(`1-1-8, 1-5-3, 1-2-6 (L8) Kho chiêu ô Học chéo ${size.width}: đo chỗ, không chật`, async ({ page }) => {
      test.setTimeout(400_000);
      await page.setViewportSize(size);
      await solo(page, { pad: true, cls: 'assassin', level: 40 });
      await run(page, "await app.runCheat('give skill_page 30').catch(() => {});");
      const geo = () => page.evaluate(() => {
        const box = (e: Element) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: Math.round(r.width), h: Math.round(r.height) }; };
        const head = document.querySelector('.kit-head')!;
        const items = [...head.querySelectorAll('.kit-slot, .kit-combat, [data-testid=kit-cross]')].map(box);
        const over: string[] = [];
        items.forEach((a, i) => items.slice(i + 1).forEach((b, j) => { if (a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1) over.push(`${i}x${i + j + 1}`); }));
        const panel = head.closest('.bag-right, .panel, .char-panel') ?? head.parentElement!.parentElement!;
        const p = box(panel);
        const cross = document.querySelector<HTMLElement>('[data-testid=kit-cross]')!;
        const name = cross.querySelector<HTMLElement>('.soon-name')!;
        const out = items.filter((a) => a.r > Math.min(p.r, innerWidth) + 1 || a.l < p.l - 1 || a.b > innerHeight + 1).length;
        return { over, out, panel: p.w, head: box(head).h, cross: box(cross), nameClipped: name.scrollWidth > name.clientWidth + 1, nameLines: Math.round(name.getBoundingClientRect().height / parseFloat(getComputedStyle(name).lineHeight)), combat: head.querySelector('.kit-combat')?.textContent ?? '', scroll: Math.max(0, panel.scrollHeight - panel.clientHeight), hscroll: Math.max(0, panel.scrollWidth - panel.clientWidth) };
      });
      const one = async (where: string) => {
        await id(page, 'kit-cross').waitFor({ timeout: 20_000 });
        await page.waitForTimeout(5000); // toast tan
        await snap(page, `L8_kho-chieu-${where}`);
        const g = await geo();
        // Chạm vào giữa ô có trúng ô không, hay bị thứ khác đè.
        const hit = await page.evaluate(() => {
          const e = document.querySelector('[data-testid=kit-cross]')!;
          const r = e.getBoundingClientRect();
          const covered: string[] = [];
          for (const fx of [0.15, 0.5, 0.85]) {
            const h = document.elementFromPoint(r.left + r.width * fx, r.top + r.height / 2);
            if (!h || !e.contains(h)) covered.push(`${fx}:${h?.closest('[data-testid]')?.getAttribute('data-testid') ?? h?.className}`);
          }
          const sub = document.querySelector('.tp-sub')?.getBoundingClientRect();
          return { covered, sub: sub && [sub.left, sub.top, sub.right, sub.bottom].map(Math.round), cross: [r.left, r.top, r.right, r.bottom].map(Math.round) };
        });
        tc(size.width === 667 ? '3-1-1' : '3-1-2', hit.covered.length === 0 && g.over.length === 0 && g.out === 0 && g.hscroll === 0 && g.cross.w >= 44 && g.cross.h >= 44 && !g.nameClipped, { screen: 'Học chéo ' + where, ...hit, ...g });
        // Đo xám của CHÍNH ô: tạm ẩn thứ đè lên để không đo nhầm màu của nút khác.
        const hide = hit.covered.length ? await page.addStyleTag({ content: '.tp-sub{visibility:hidden!important}' }) : null;
        const m = await measure(page, 'kit-cross');
        const count = await id(page, 'kit-cross').count();
        tc('1-1-8', count === 1 && m.bad.length === 0, { where, vw: size.width, count, hiddenSwitch: !!hide, bad: m.bad, ...m.m });
        await hide?.evaluate((x) => (x as unknown as Element).remove());
        if (hit.covered.includes(`0.5:book-sub-kit`) || hit.covered.some((c) => c.startsWith('0.5'))) {
          tc('1-5-3', false, { where, how: 'tap', why: 'chạm giữa ô trúng thứ đè lên', covered: hit.covered });
          tc('1-2-6', false, { where, how: 'tap', why: 'chạm giữa ô trúng thứ đè lên' });
        }
        const hows = hit.covered.length ? (['enter', 'space', 'pad'] as const) : (['tap', 'enter', 'space', 'pad'] as const);
        for (const how of hows) {
          const r = await probe(page, 'kit-cross', PART, how);
          tc('1-5-3', r.bad.length === 0, { where, how, bad: r.bad });
          tc('1-2-6', r.bad.length === 0, { where, how, ms: r.ms, bad: r.bad });
          if (await note(page).count()) await id(page, 'lock-note-close').click();
        }
        const r = await probe(page, 'kit-cross', PART, 'enter', { keep: true });
        if (!r.bad.length) {
          await page.keyboard.press('Escape');
          await page.waitForTimeout(300);
          const f = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
          tc('1-7-3', (await id(page, 'kit-cross').count()) === 1 && f === 'kit-cross', { L8: where, focus: f });
        }
      };
      await page.getByLabel('Sách kỹ năng').first().click();
      await id(page, 'book-sub-kit').click({ timeout: 5000 }).catch(() => {});
      await one('balo');
      // Bảng nhân vật (mở bằng đúng mô-đun game, như chạm chân dung).
      await run(page, "app.store.set({ screen: 'title' }); await new Promise((r) => setTimeout(r, 300)); const v = app.character; await app.play(v.id, 'forest_01');");
      await page.waitForFunction(() => !!window.__mca?.maze(), undefined, { timeout: 60_000 });
      await page.evaluate(async () => { const path = '/src/app/charPanelApi.ts'; ((await import(/* @vite-ignore */ path)) as { charPanel: { open(f: () => void): void } }).charPanel.open(() => {}); });
      await id(page, 'char-panel').waitFor({ timeout: 20_000 });
      await one('bang-nhan-vat');
    });
    test(`1-1-7, 1-4-5 (L7) màn Đua ${size.width}: tên vùng dài`, async ({ page }) => {
      test.setTimeout(400_000);
      await page.setViewportSize(size);
      await solo(page, { pad: true });
      await run(page, "await app.runCheat('movung');");
      const ids = await run<string[]>(page, 'return app.content.regions.filter((r) => r.levelRange && r.id !== "village").map((r) => r.id);');
      const widths: unknown[] = [];
      for (const region of ids) {
        await run(page, `app.openJourneys('${region}');`);
        await id(page, 'journey-race').click();
        await id(page, 'race-hub').waitFor();
        const h = await page.evaluate(() => { const e = document.querySelector<HTMLElement>('.race-bar h2')!; const bar = document.querySelector<HTMLElement>('.race-bar')!; return { t: e.textContent, clipped: e.scrollWidth > e.clientWidth + 1, barOver: bar.scrollWidth - bar.clientWidth, lines: Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).fontSize)) }; });
        widths.push(h);
        if (region === 'crystal_mine' || region === 'sun_moon_castle') await snap(page, `L7_dua-${region}`);
        if (region !== ids.at(-1)) await id(page, 'race-hub-close').click();
      }
      const m = await measure(page, 'race-record');
      const count = await id(page, 'race-record').count();
      tc('1-1-7', count === 1 && m.bad.length === 0, { vw: size.width, bad: m.bad, ...m.m });
      const lay = await layout(page, '[data-testid=race-record], [data-testid=race-back], [data-testid=race-hub-close]');
      tc(size.width === 667 ? '3-1-1' : '3-1-2', lay.length === 0, { screen: 'Đua', lay, titles: widths });
      for (const how of size.width === 667 ? (['tap', 'click', 'enter', 'space', 'pad'] as const) : (['tap'] as const)) {
        const r = await probe(page, 'race-record', MODE, how);
        tc('1-4-5', r.bad.length === 0, { how, bad: r.bad });
        if (how === 'enter' || how === 'space') tc('1-2-2', r.bad.length === 0 && r.ms <= 300, { L7: true, how, ms: r.ms, bad: r.bad });
        if (how === 'pad') tc('1-2-3', r.bad.length === 0, { L7: true, bad: r.bad });
      }
      for (const [n, close] of [['1-7-1', () => id(page, 'lock-note-close').tap()], ['1-7-2', async () => { await page.waitForTimeout(400); await page.touchscreen.tap(8, 200); }], ['1-7-3', () => page.keyboard.press('Escape')], ['1-7-4', () => press(page, 1)]] as const) {
        await probe(page, 'race-record', MODE, 'tap', { keep: true });
        await close();
        await page.waitForTimeout(500);
        const hub = await id(page, 'race-hub').count();
        const f = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
        tc(n, (await note(page).count()) === 0 && hub === 1 && f === 'race-record', { L7: true, hub, focus: f });
      }
    });
  }

  test('Space trên nút KHÔNG khoá cùng màn (đối chứng cho 1-2-2, 1-2-5)', async ({ page }) => {
    await solo(page, { cls: 'mage', level: 40 });
    const works: Record<string, boolean> = {};
    for (const key of ['Enter', 'Space'] as const) {
      await run(page, "await app.runCheat('movung'); app.openJourneys('forest');");
      await id(page, 'journey-race').click();
      await id(page, 'race-back').focus();
      await page.keyboard.press(key);
      await page.waitForTimeout(600);
      works[key] = (await id(page, 'race-hub').count()) === 0;
    }
    tc('doi-chung-space', works['Enter'] === true && works['Space'] === true, works);
  });

  test('1-7-1..4, 1-3-2 (L6, L7, L8) đóng bốn cách và đi tới bằng Tab', async ({ page }) => {
    test.setTimeout(300_000);
    await solo(page, { pad: true, cls: 'mage', level: 40 });
    const ways = (testid: string, line: string, host: string, where: string) => async () => {
      for (const [n, close] of [['1-7-1', () => at(page, id(page, 'lock-note-close'))], ['1-7-2', async () => { await page.waitForTimeout(400); await page.touchscreen.tap(8, 200); }], ['1-7-3', () => page.keyboard.press('Escape')], ['1-7-4', () => press(page, 1)]] as const) {
        // Mở bằng Enter: không phụ thuộc chỗ bị đè (L8) — chỗ đè đã tính ở 3-1-1.
        const r = await probe(page, testid, line, 'enter', { keep: true });
        await close();
        await page.waitForTimeout(500);
        const still = await id(page, host).count();
        const f = await page.evaluate(() => document.activeElement?.getAttribute('data-testid'));
        tc(n, r.bad.length === 0 && (await note(page).count()) === 0 && still === 1 && f === testid, { where, still, focus: f, bad: r.bad });
        if (await note(page).count()) await id(page, 'lock-note-close').click();
      }
      const seen = new Set<string | null>();
      for (let i = 0; i < 130 && !seen.has(testid); i++) { await page.keyboard.press('Tab'); seen.add(await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '')); }
      tc('1-3-2', seen.has(testid), { where, tab: seen.size });
    };
    await page.getByLabel('Sách kỹ năng').first().click();
    await id(page, 'book-sub-kit').click({ timeout: 5000 }).catch(() => {});
    await id(page, 'kit-cross').waitFor();
    await ways('kit-cross', PART, 'kit-cross', 'L8')();
    await id(page, 'book-sub-talent').click();
    await id(page, 'talent-node-t4').waitFor();
    await ways('talent-node-t4', PART, 'talent-ring', 'L6')();
    await run(page, "await app.runCheat('movung'); app.openJourneys('forest');");
    await id(page, 'journey-race').click();
    await id(page, 'race-record').waitFor();
    await ways('race-record', MODE, 'race-hub', 'L7')();
  });

  test('5-1-2, 5-1-6, 5-1-4, 5-3-2 (C1, C4, C6) Hành trình', async ({ page }) => {
    test.setTimeout(500_000);
    const cid = await solo(page, { pad: true });
    await run(page, 'await app.endMaze(); app.openJourneys("forest");');
    await id(page, 'journey-next').waitFor();
    await snap(page, 'C4_hanh-trinh');
    // C1
    const bosses = await run<Record<string, string>>(page, "const rs = app.content.regions; return Object.fromEntries(rs.map((r) => [r.id, rs.find((x) => x.index === r.index - 1)?.bossName]));");
    for (const r of ['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']) {
      for (const how of r === 'crystal_mine' ? (['tap', 'enter', 'pad'] as const) : (['tap'] as const)) {
        await activate(page, id(page, `journey-region-${r}`), how);
        await page.waitForTimeout(500);
        const toast = await page.locator('.toasts').textContent();
        const cur = await id(page, 'journey-region-forest').getAttribute('data-state');
        tc('5-1-6', cur === 'cur' && !!toast?.includes(`Hạ 👑 ${bosses[r]} để mở`) && !toast.includes('phiên bản') && (await note(page).count()) === 0, { r, how, toast: toast?.slice(0, 80) });
      }
    }
    // C4: còn nhiều nhiệm vụ, rồi còn 1.
    const mains = await run<string[]>(page, 'return app.content.story.quests.filter((q) => q.region === "forest" && q.kind === "main").map((q) => q.id);');
    const boss = async (left: number) => {
      for (const how of ['tap', 'enter', 'space', 'pad'] as const) {
        const r = await probe(page, 'journey-boss', `Xong thêm ${left} nhiệm vụ 📜 để mở`, how);
        tc('5-1-2', r.bad.length === 0, { left, how, bad: r.bad });
        tc('5-2-2', r.bad.length === 0, { C4: how });
      }
    };
    // Màn cuối là trận boss: phải xong các màn trước nó mới tới hang.
    const need = mains.slice(0, -1);
    await boss(need.length);
    const grant = (flags: string[], exp = 0) => run(page, `await app.service.dispatch({ type: 'dev.grant', charId: '${cid}', requestId: crypto.randomUUID(), exp: ${exp}, flags: ${JSON.stringify(flags)} }); app.store.set({ screen: 'title' }); await new Promise((r) => setTimeout(r, 300)); app.openJourneys('forest');`);
    // C6
    const side = async () => { await id(page, 'journey-side').click(); await id(page, 'journey-side-panel').waitFor(); };
    await side();
    const rows = await page.locator('[data-testid^=story-start-].is-locked, [data-testid^=story-start-][data-lock]').evaluateAll((es) => es.map((e) => ({ id: e.getAttribute('data-testid')!, cls: e.className, right: e.querySelector('.jn-rr')?.textContent })));
    await snap(page, 'C6_nhiem-vu-phu-khoa');
    const want = await run<Record<string, string>>(page, "const c = app.character; return Object.fromEntries(app.content.story.quests.filter((q) => q.kind !== 'main').map((q) => ['story-start-' + q.id, q.minLevel > c.level ? 'Lên cấp ' + q.minLevel + ' để mở' : 'Xong nhiệm vụ trước để mở']));");
    const kinds = new Set<string>();
    for (const row of rows) {
      const line = want[row.id]!;
      const kind = line.startsWith('Lên') ? 'cap' : 'truoc';
      if (kinds.has(kind)) continue;
      kinds.add(kind);
      for (const how of ['tap', 'enter', 'space', 'pad'] as const) {
        const r = await probe(page, row.id, line, how);
        tc('5-1-4', r.bad.length === 0, { row: row.id, how, line, bad: r.bad });
      }
    }
    // thiếu nhiệm vụ trước khi đã đủ cấp
    await id(page, 'journey-sub-back').click();
    await grant([], 2_000_000);
    await side();
    const pre = await page.locator('[data-testid^=story-start-][data-lock]').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!));
    if (pre.length) {
      const r = await probe(page, pre[0]!, 'Xong nhiệm vụ trước để mở', 'tap');
      tc('5-1-4', r.bad.length === 0, { row: pre[0], kind: 'prereq-du-cap', bad: r.bad });
      kinds.add('truoc');
    }
    tc('5-1-4', kinds.size === 2, { kinds: [...kinds], levelRows: rows.length, prereqRows: pre.length });
    await id(page, 'journey-sub-back').click();
    // 5-1-2 còn 1 → 5-3-2 xong nốt thì mở.
    await grant(need.slice(0, -1).map((q) => `story:${q}`));
    await boss(1);
    await grant(need.map((q) => `story:${q}`));
    const aria = await id(page, 'journey-boss').getAttribute('aria-disabled');
    await id(page, 'journey-boss').click();
    const diff = await id(page, 'journey-diff-normal').count();
    tc('5-3-2', aria !== 'true' && diff === 1 && (await note(page).count()) === 0, { C4: { aria, diff } });
    await snap(page, 'C5_muc-rat-kho-khoa');
  });

  test('5-1-3, 5-3-2 (C5) boss vùng cuối và sau khi thanh tẩy Rồng', async ({ page }) => {
    test.setTimeout(300_000);
    const cid = await solo(page, { pad: true, level: 1 });
    await run(page, "await app.runCheat('level 60'); await app.runCheat('movung'); await app.endMaze();");
    const q = await run<{ region: string; boss: string; flags: string[] }>(page, "const last = [...app.content.regions].filter((r) => r.bossId).sort((a, b) => b.index - a.index)[0]; const m = app.content.story.quests.filter((x) => x.region === last.id && x.kind === 'main'); return { region: last.id, boss: last.bossId, flags: m.slice(0, -1).map((x) => 'story:' + x.id) };");
    const grant = (flags: string[]) => run(page, `await app.service.dispatch({ type: 'dev.grant', charId: '${cid}', requestId: crypto.randomUUID(), exp: 0, flags: ${JSON.stringify(flags)} }); app.store.set({ screen: 'title' }); await new Promise((r) => setTimeout(r, 300)); app.openJourneys('${q.region}');`);
    await grant(q.flags);
    await id(page, 'journey-boss').click();
    await page.locator('.jn-diff').first().waitFor();
    const vh = page.locator('.jn-diff').last();
    const tid = (await vh.getAttribute('data-testid'))!;
    const before = await vh.getAttribute('aria-disabled');
    await snap(page, 'C5_muc-rat-kho-khoa');
    for (const how of ['tap', 'enter', 'space', 'pad'] as const) {
      const r = await probe(page, tid, 'Mở sau khi thanh tẩy Rồng', how);
      tc('5-1-3', before === 'true' && r.bad.length === 0, { tid, how, bad: r.bad });
      if (await note(page).count()) await id(page, 'lock-note-close').click();
    }
    await grant([`boss:${q.boss}`]);
    await id(page, 'journey-boss').click();
    const after = await id(page, tid).getAttribute('aria-disabled');
    await at(page, id(page, tid), 'click');
    await page.waitForTimeout(2500);
    const screen = await page.evaluate(() => window.__mca!.app.store.get().screen);
    tc('5-3-2', after !== 'true' && (await note(page).count()) === 0 && screen !== 'journeys', { C5: { before, after, screen } });
  });

  test('5-1-5 (C7) Căn cứ: ba bộ map khoá; mở sau khi hạ trùm', async ({ page }) => {
    test.setTimeout(500_000);
    const cid = await solo(page, { pad: true });
    await run(page, `await app.endMaze(); await app.openBase('${cid}', 'mapskin');`);
    await page.locator('[data-testid^=mapskin-region-]').first().waitFor();
    const regions = await page.locator('[data-testid^=mapskin-region-]').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!.slice('mapskin-region-'.length)));
    let found = 0;
    for (const region of regions) {
      await id(page, `mapskin-region-${region}`).click();
      const locked = await page.locator('[data-testid^=mapskin-card-].locked').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!));
      for (const card of locked) {
        const how = await run<string>(page, `return app.content.mapSkins.find((s) => 'mapskin-card-' + s.id === '${card}')?.how ?? '';`);
        const line = how || (await (async () => { await at(page, id(page, card)); const t = await id(page, 'lock-note-text').textContent(); await id(page, 'lock-note-close').click(); return t!; })());
        const boss = /^Hạ 👑 .+ để mở$/.test(line);
        if (!found) await snap(page, 'C7_bo-map-khoa');
        for (const h of found ? (['tap'] as const) : (['tap', 'enter', 'space', 'pad'] as const)) {
          const r = await probe(page, card, line, h);
          tc('5-1-5', boss && r.bad.length === 0, { region, card, h, line, bad: r.bad });
        }
        found++;
      }
    }
    tc('5-1-5', found >= 3, { found });
  });

  const toVillage = async (page: Page) => {
    await run(page, "app.store.set({ screen: 'title' }); await new Promise((r) => setTimeout(r, 300)); await app.play(app.character?.id ?? app.store.get().characters[0].id, 'village');");
    await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'village', undefined, { timeout: 60_000 });
    await page.waitForTimeout(1500);
  };
  const gates = (page: Page) => page.evaluate(() => (window.__mca!.maze()!.world as unknown as { npcs: { kind: string; regionId?: string; tx: number; ty: number }[] }).npcs.filter((n) => n.kind === 'gate').map((n) => ({ region: n.regionId!, x: n.tx, y: n.ty })));
  const useGate = async (page: Page, g: { x: number; y: number }, how: 'touch' | 'key' | 'pad') => {
    await page.evaluate(([x, y]) => {
      window.__mca!.teleport(x!, y!);
    }, [g.x, g.y]);
    await page.waitForTimeout(600);
    if (how === 'key') await page.keyboard.press('e', { delay: 120 });
    else if (how === 'pad') await press(page, 5, 250); // R1 = Dùng
    else await page.evaluate(async () => { window.__mca!.setInput({ mx: 0, my: 0, attack: false, interact: true }); await new Promise((r) => setTimeout(r, 300)); window.__mca!.setInput(null as never); }); // bỏ ghi đè, không thì phím và tay cầm bị lờ
    await page.waitForTimeout(900);
    const out = { toast: await page.evaluate(() => window.__mca!.app.store.get().toasts.map((t) => (t as unknown as { text: string }).text).join(' · ')), screen: await page.evaluate(() => window.__mca!.app.store.get().screen) };
    await page.waitForTimeout(3500); // câu giống nhau đang hiện thì không đẩy thêm
    return out;
  };

  test('5-1-7 (C3) bốn cổng Làng khoá: giữ câu cổng, không mở màn', async ({ page }) => {
    test.setTimeout(300_000);
    await solo(page, { pad: true });
    await run(page, 'await app.endMaze();');
    await toVillage(page);
    const list = (await gates(page)).filter((g) => g.region !== 'forest');
    await snap(page, 'C3_lang');
    const names = await run<Record<string, string>>(page, 'return Object.fromEntries(app.content.regions.map((r) => [r.id, r.name]));');
    for (const g of list) {
      for (const how of g === list[0] ? (['touch', 'key', 'pad'] as const) : (['key'] as const)) {
        const r = await useGate(page, g, how);
        const want = `Cổng ${names[g.region]} còn khóa — thanh tẩy boss vùng trước để mở.`;
        tc('5-1-7', r.toast.includes(want) && r.screen === 'playing' && !r.toast.includes('phiên bản') && (await note(page).count()) === 0, { region: g.region, how, toast: r.toast.slice(0, 90), screen: r.screen });
        if (r.screen === 'playing') await snap(page, 'C3_cong-khoa');
      }
    }
    tc('5-1-7', list.length === 4, { gates: list.map((g) => g.region) });
  });

  test('5-3-1 hạ boss Rừng: Mỏ mở ở Hành trình, Làng', async ({ page }) => {
    test.setTimeout(300_000);
    const cid = await solo(page);
    await run(page, 'await app.endMaze(); app.openJourneys("forest");');
    await id(page, 'journey-region-crystal_mine').waitFor();
    const before = await id(page, 'journey-region-crystal_mine').getAttribute('data-state');
    const r = await run<{ boss: string; flags: string[] }>(page, "const f = app.content.regions.find((x) => x.index === 1); return { boss: f.bossId, flags: app.content.story.quests.filter((q) => q.region === f.id && q.kind === 'main').map((q) => 'story:' + q.id) };");
    // Vào trận trùm Rừng bằng giao diện, hạ trùm qua đường game dùng khi trùm gục (`app.bossDefeated`), rồi ra lối thoát.
    await run(page, `await app.service.dispatch({ type: 'dev.grant', charId: '${cid}', requestId: crypto.randomUUID(), exp: 0, flags: ${JSON.stringify(r.flags.slice(0, -1))} }); app.store.set({ screen: 'title' }); await new Promise((x) => setTimeout(x, 300)); app.openJourneys('forest');`);
    await id(page, 'journey-boss').click();
    await id(page, 'journey-diff-normal').or(page.locator('.jn-diff').first()).first().click();
    await page.waitForFunction(() => /boss|forest/.test(window.__mca!.maze()?.world.level.id ?? '') && window.__mca!.maze()!.world.level.id !== 'village', undefined, { timeout: 60_000 });
    await page.waitForTimeout(1500);
    const played = await run<string>(page, `await app.bossDefeated({ bossId: '${r.boss}', key: 'an345', regionId: 'forest', level: 8 }); return window.__mca.maze().world.level.id;`);
    await page.waitForTimeout(3000);
    await page.evaluate(() => { const m = window.__mca!.maze()!; (m as unknown as { paused: boolean }).paused = false; m.world.emit({ type: 'exitReached' } as never); });
    await id(page, 'victory').waitFor({ timeout: 60_000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await run(page, "app.store.set({ screen: 'title' }); await new Promise((x) => setTimeout(x, 300)); app.openJourneys('forest');");
    const after = await id(page, 'journey-region-crystal_mine').getAttribute('data-state');
    const others = await id(page, 'journey-region-mist_swamp').getAttribute('data-state');
    await toVillage(page);
    const g = (await gates(page)).find((x) => x.region === 'crystal_mine')!;
    const u = await useGate(page, g, 'key');
    await snap(page, '5-3-1_cong-mo-mo');
    tc('5-3-1', before === 'locked' && after !== 'locked' && others === 'locked' && u.screen === 'journeys', { how: 'app.bossDefeated + exitReached', played, before, after, others, gate: u.screen });
  });

  test('2-2-6 Hành trình: Chơi cùng và Tạm dừng không đặt sẵn trò khoá', async ({ page }) => {
    test.setTimeout(500_000);
    await solo(page);
    await run(page, 'await app.endMaze(); app.openJourneys("forest");');
    await id(page, 'journey-next').waitFor();
    const party = page.locator('[data-testid=journey-party], [data-testid^=journey-party]').first();
    const has = await party.count();
    if (has) await party.click();
    await page.waitForTimeout(2000);
    const lobby = await id(page, 'lobby').count();
    const locked = await page.locator('.lobby [data-testid=lobby-pick]').getAttribute('data-mode').catch(() => null);
    await snap(page, '2-2-6_loi-vao-choi-cung');
    tc('2-2-6', has === 1 && lobby === 1 && !/gate|lamp|quiz|coop/.test(String(locked)), { entry: 'journeys', has, lobby, locked });
  });

  test('5-1-8 (C8) khoá theo cấp / tiến độ giữ nguyên kiểu cũ, không câu hẹn', async ({ page }) => {
    test.setTimeout(300_000);
    await solo(page, { cls: 'assassin', level: 1 });
    const bad: string[] = [];
    const seen: Record<string, number> = {};
    const poke = async (tag: string, sel: string) => {
      const els = page.locator(sel);
      const n = Math.min(await els.count(), 2);
      seen[tag] = await els.count();
      for (let i = 0; i < n; i++) {
        const el = els.nth(i);
        if (await el.evaluate((e) => e.classList.contains('is-locked'))) bad.push(`${tag}: bị đổi sang kiểu thẻ khoá 2.1`);
        await at(page, el, 'click');
        await page.waitForTimeout(400);
        const text = (await page.locator('body').innerText());
        if ((await note(page).count()) || /phiên bản tiếp theo|Hẹn gặp lại/.test(text)) bad.push(`${tag}: hiện câu hẹn`);
      }
    };
    await page.getByLabel('Sách kỹ năng').first().click();
    await id(page, 'book-sub-kit').click({ timeout: 3000 }).catch(() => {});
    await poke('chieu-khoa-cap', '.kit-skill.locked');
    await snap(page, 'C8_chieu-khoa-cap');
    await id(page, 'book-sub-talent').click();
    await page.waitForTimeout(800);
    await poke('tran-phai-khoa-cap', '[data-testid^=talent-node-][data-state=level]');
    await id(page, 'base-tab-craft').click().catch(() => {});
    await page.waitForTimeout(600);
    await snap(page, 'C8_lo-ren');
    await poke('lo-ren', '[data-testid=base-tab-craft]');
    await id(page, 'base-tab-pet').click().catch(() => {});
    await page.waitForTimeout(600);
    await poke('o-thu', '[data-testid^=pet-].locked, .pet-card.locked, .pet-slot.locked');
    await id(page, 'base-tab-album').click().catch(() => {});
    await page.waitForTimeout(600);
    await poke('tem-album', '.album-stamp.locked, [data-testid^=album-].locked');
    tc('5-1-8', bad.length === 0 && (seen['chieu-khoa-cap'] ?? 0) > 0, { bad, seen });
  });

  test('2-1-3 quét: bé mới, mọi màn một máy, không thẻ khoá 2.1 nào còn màu / disabled / bị giấu', async ({ browser }) => {
    test.setTimeout(400_000);
    const A = await room(browser);
    const p = A.page;
    const report: Record<string, unknown>[] = [];
    const scan = async (screen: string) => {
      const x = await p.evaluate(() => {
        const vis = [...document.querySelectorAll<HTMLElement>('button, [role=button], [role=radio]')].filter((e) => e.getClientRects().length);
        const op = (e: Element | null) => { let o = 1; for (; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
        const locked = vis.filter((e) => e.classList.contains('is-locked'));
        return {
          soon: locked.map((e) => e.dataset['testid']),
          badSoon: locked.filter((e) => e.hasAttribute('disabled') || e.getAttribute('aria-disabled') !== 'true' || ![...e.querySelectorAll('img, .mp-pic, .lock-dim, .face')].some((i) => { for (let y: Element | null = i; y && y !== e.parentElement; y = y.parentElement) if (/grayscale\(1\)/.test(getComputedStyle(y).filter)) return op(i) <= 0.6; return false; })).map((e) => e.dataset['testid']),
          disabled: vis.filter((e) => e.hasAttribute('disabled') && /🔒/.test(e.textContent ?? '')).map((e) => e.dataset['testid'] ?? e.textContent?.slice(0, 20)),
          text: /phiên bản tiếp theo|Hẹn gặp lại/.test(document.body.innerText),
        };
      });
      report.push({ screen, ...x });
    };
    await scan('phong-bang-chon');
    await id(p, 'mode-page-next').click();
    await scan('phong-bang-chon-trang2');
    await id(p, 'mode-cancel').click();
    await scan('trong-phong');
    await id(p, 'lobby-pick').click(); await id(p, 'mode-card-free').click(); await id(p, 'mode-ok').click();
    await id(p, 'lobby-place').click();
    await scan('chon-vung');
    await id(p, 'region-zoom').click();
    await scan('xem-to');
    await p.goto('/?res=1');
    await p.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading');
    await run(p, "await app.openBase(app.store.get().characters[0].id, 'bag'); app.openJourneys('forest');");
    await id(p, 'journey-next').waitFor();
    await scan('hanh-trinh');
    await id(p, 'journey-side').click(); await scan('nhiem-vu-phu'); await id(p, 'journey-sub-back').click();
    await id(p, 'journey-boss').click().catch(() => {});
    if (await note(p).count()) await id(p, 'lock-note-close').click();
    await id(p, 'journey-race').click(); await scan('dua'); await id(p, 'race-hub-close').click();
    const cid = await run<string>(p, 'return app.character.id;');
    await run(p, `await app.endMaze(); await app.openBase('${cid}', 'bag');`);
    await p.locator('.base-tab').first().waitFor();
    const tabs = await p.locator('[data-testid^=base-tab-]').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!));
    for (const t of tabs) { await id(p, t).click().catch(() => {}); await p.waitForTimeout(500); await scan(t); }
    const bad = report.filter((r) => (r['badSoon'] as unknown[]).length || (r['disabled'] as unknown[]).length || r['text']);
    console.log('QUÉT', JSON.stringify(report));
    tc('2-1-3', bad.length === 0, { screens: report.map((r) => r['screen']), bad });
  });
});

// ───────────────────────── Lề an toàn, tay trái, iPad, PC ─────────────────────────
for (const [tag, ids, size, sas] of [
  ['3-1-1', 'lề', SMALL, [[0, 44, 21, 44], [0, 0, 21, 59]]],
  ['3-1-2', 'lề', BIG, [[0, 44, 21, 44], [0, 0, 21, 59]]],
  ['3-1-3', 'iPad', { width: 1024, height: 768 }, [[0, 0, 0, 0]]],
  ['3-1-3', 'iPad', { width: 1180, height: 820 }, [[0, 0, 0, 0]]],
  ['3-1-4', 'PC', { width: 1280, height: 720 }, [[0, 0, 0, 0]]],
  ['3-1-4', 'PC', { width: 1920, height: 1080 }, [[0, 0, 0, 0]]],
] as const) {
  test(`${tag} ${ids} ${size.width}×${size.height}: thẻ, vùng, thông báo`, async ({ browser }) => {
    test.setTimeout(300_000);
    const A = await room(browser, { size });
    const p = A.page;
    for (const sa of sas) {
      for (const hand of ids === 'lề' ? ['right', 'left'] : ['right']) {
        await p.evaluate((s) => (window as unknown as { __mcaSafeArea: (...a: number[]) => void }).__mcaSafeArea(...(s as readonly number[])), sa);
        await run(p, `app.updateSettings({ touchLefty: ${hand === 'left'} });`);
        await p.waitForTimeout(500);
        await toCard(p, 'mode-card-gate');
        const lay = await layout(p, '.mp-card, [data-testid^=mode-page], [data-testid=mode-ok], [data-testid=mode-cancel]', [...(sa as readonly number[])]);
        await at(p, id(p, 'mode-card-gate'), tag === '3-1-4' ? 'click' : 'tap');
        await note(p).waitFor();
        const nb = await noteBox(p, [...(sa as readonly number[])]);
        let resized: string[] = [];
        let hover = '';
        if (tag === '3-1-4') {
          await p.setViewportSize({ width: 900, height: 500 });
          await p.waitForTimeout(500);
          resized = await noteBox(p, [0, 0, 0, 0]);
          await p.setViewportSize(size);
        }
        await snap(p, `${tag}_thong-bao_le${sa.join('-')}_${hand}`);
        await id(p, 'lock-note-close').click();
        if (tag === '3-1-4') {
          await id(p, 'mode-card-gate').hover();
          hover = await id(p, 'mode-card-gate').evaluate((e) => getComputedStyle(e.querySelector('img')!).filter);
        }
        const scroll = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        tc(tag, lay.length + nb.length + resized.length === 0 && scroll <= 1 && (!hover || /grayscale/.test(hover)), { size: size.width, sa, hand, lay, nb, resized, scroll, hover });
      }
    }
  });
}

// ───────────── K-260101-389: 10 ca còn thiếu (M4-103 v1.08 §4.5). Chưa chạy. ─────────────
const REGION_IDS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'] as const;
const HOWS: readonly How[] = ['tap', 'enter', 'space', 'pad'];
const coopRow = (page: Page) => page.locator('[data-testid^=story-start-coop_]');
async function board(page: Page, region: string) {
  await run(page, `app.openJourneys('${region}');`);
  await id(page, 'journey-side').click();
  await expect(id(page, 'journey-side-panel')).toBeVisible();
}
/** Một bé đã mở đủ 5 vùng, đứng ở bảng Hành trình. */
async function five(page: Page, query = '', level = 40) {
  await page.setViewportSize({ width: 667, height: 375 });
  await solo(page, { pad: true, query });
  await run(page, `await app.runCheat('movung'); await app.runCheat('level ${level}');`);
}

test('1-2-1 thẻ khoá L1–L4 (phòng 2 bé) và L7: chạm rồi bấm dồn 5 lần không chọn, không gửi tin, không ghi', async ({ browser }) => {
  test.setTimeout(600_000);
  for (const how of ['tap', 'click'] as const) {
    const A = await room(browser, { size: SMALL });
    const code = await run<string>(A.page, 'return app.keptLobby?.room?.code ?? document.querySelector("[data-testid=lobby]")?.textContent?.replace(/\\D/g, "").slice(0, 4);');
    const B = await player(browser, 'Kem', {});
    await join(B.page, code);
    for (const m of LOCKED_MODES) {
      await toCard(A.page, `mode-card-${m}`);
      const one = await probe(A.page, `mode-card-${m}`, MODE, how, { sent: A.sent });
      tc('1-2-1', one.bad.length === 0, { how, m, bad: one.bad });
      const before = { save: await saves(A.page), view: await view(A.page), sent: A.sent.filter((s) => !/"(k|t)":"(ping|pong|tBusy)"/.test(s)).length };
      for (let i = 0; i < 5; i++) await at(A.page, id(A.page, `mode-card-${m}`), how).catch(() => {});
      if (await note(A.page).count()) await id(A.page, 'lock-note-close').click();
      const after = { save: await saves(A.page), view: await view(A.page), sent: A.sent.filter((s) => !/"(k|t)":"(ping|pong|tBusy)"/.test(s)).length };
      tc('1-2-1', JSON.stringify(before) === JSON.stringify(after), { how, m, at: 'dồn 5 lần', before: before.view, after: after.view, tin: after.sent - before.sent });
    }
    await closeAll({ browser });
  }
});
test('1-2-1 L7 tầng Trấn Phái khoá: bấm dồn không tiêu điểm, không ghi bản lưu', async ({ page }) => {
  test.setTimeout(400_000);
  await solo(page, { cls: 'mage', level: 40 });
  await openTalent(page);
  const node = id(page, 'talent-node-t4');
  await node.waitFor({ timeout: 30_000 });
  const before = await saves(page);
  for (let i = 0; i < 6; i++) await at(page, node, 'click');
  tc('1-2-1', (await saves(page)) === before, { L7: true });
});

test('4-1-4 `?coop`: thẻ 🔦 sáng, cả năm vùng sáng, vào được ván; L1–L3 vẫn khoá', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await room(browser, { all: true, query: '&coop' });
  const B = await player(browser, 'Kem', { query: '&coop' });
  await join(B.page, await run<string>(A.page, 'return app.keptLobby?.room?.code ?? document.querySelector("[data-testid=lobby]")?.textContent?.replace(/\\D/g, "").slice(0, 4);'));
  const seen = await allCards(A.page);
  tc('4-1-4', seen.includes('lamp') && ['gate', 'quiz'].every((m) => !seen.includes(m) || seen.includes(`${m}*`)), { cards: seen });
  await toCard(A.page, 'mode-card-lamp');
  await id(A.page, 'mode-card-lamp').click();
  await id(A.page, 'mode-ok').click();
  await id(A.page, 'lobby-place').click();
  const locked = await A.page.locator('[data-testid^=lobby-region-].is-locked').count();
  tc('4-1-4', locked === 0 && (await A.page.locator('[data-testid^=lobby-region-]').count()) === 5, { locked });
  await A.page.keyboard.press('Escape');
  await id(A.page, 'lobby-start').click();
  for (const p of [A.page, B.page]) await p.waitForFunction(() => !!window.__mca?.party() && window.__mca.maze()?.world.level.id !== 'village', undefined, { timeout: 120_000 });
  tc('4-1-4', true, { at: 'vào ván' });
});

test('4-3-2 một nhiệm vụ chưa đạt: bấm vùng khoá đọc câu «Phần này», vùng khác vào ván bình thường', async ({ browser }) => {
  test.setTimeout(700_000);
  for (const boss of [true, false]) {
    const open = openQuest(['coop_forest', 'coop_mine', 'coop_swamp', 'coop_citadel']);
    const A = await room(browser, { all: boss, before: open });
    const B = await player(browser, 'Kem', { before: open });
    await join(B.page, await run<string>(A.page, 'return app.keptLobby?.room?.code ?? document.querySelector("[data-testid=lobby]")?.textContent?.replace(/\\D/g, "").slice(0, 4);'));
    await toCard(A.page, 'mode-card-lamp');
    await id(A.page, 'mode-card-lamp').click();
    await id(A.page, 'mode-ok').click();
    await id(A.page, 'lobby-place').click();
    const r = await probe(A.page, 'lobby-region-sun_moon_castle', PART, 'tap', { sent: A.sent });
    tc('4-3-2', r.bad.length === 0, { daHaTrum: boss, bad: r.bad });
    await at(A.page, id(A.page, 'lobby-region-forest'));
    await A.page.keyboard.press('Escape');
    await id(A.page, 'lobby-start').click();
    await B.page.waitForFunction(() => !!window.__mca?.party() && window.__mca.maze()?.world.level.id !== 'village', undefined, { timeout: 120_000 });
    tc('4-3-2', true, { daHaTrum: boss, at: 'vùng khác vào ván' });
    await closeAll({ browser });
  }
});

for (const q of ['', '&coop=0']) {
  test(`4-5-1 bảng nhiệm vụ 5 vùng ${q || 'không công tắc'} 667×375: dòng nhiệm vụ đội vẫn có, xám mờ, 🔒`, async ({ page }) => {
    test.setTimeout(500_000);
    await five(page, q);
    for (const r of REGION_IDS) {
      await board(page, r);
      const row = coopRow(page);
      const m = (await row.count()) === 1 ? await row.evaluate((e) => ({ locked: e.classList.contains('is-locked'), title: e.querySelector('.jn-rt, b, span')?.textContent ?? e.textContent, pic: !!e.querySelector('img, .mp-pic, [style*=background]'), lock: (e.textContent ?? '').includes('🔒'), disabled: (e as HTMLButtonElement).disabled, gray: getComputedStyle(e).filter + [...e.querySelectorAll('*')].map((x) => getComputedStyle(x).filter).join('') })) : null;
      tc('4-5-1', !!m && m.locked && !!m.title && m.pic && m.lock && !m.disabled && /grayscale/.test(m.gray), { q, r, count: await row.count(), m });
      await snap(page, `4-5-1_${q ? 'coop0_' : ''}${r}`);
    }
  });
}
for (const how of HOWS) {
  test(`4-5-2 bấm dòng khoá bằng ${how}: đúng câu ≤ 0,3 s, đọc, không vào ván, tiêu điểm về dòng`, async ({ page }) => {
    test.setTimeout(500_000);
    await five(page);
    for (const r of REGION_IDS) {
      await board(page, r);
      const tid = (await coopRow(page).first().getAttribute('data-testid'))!;
      const res = await probe(page, tid, PART, how);
      const focus = await page.evaluate(() => (document.activeElement as HTMLElement)?.dataset['testid']);
      tc('4-5-2', res.bad.length === 0 && res.ms <= 300 && (how === 'tap' || focus === tid) && !(await id(page, tid).isDisabled()), { how, r, ...res, focus });
    }
  });
}
test('4-5-3 `?coop` và cấu hình nhiệm vụ đã mở: dòng sáng, không 🔒, một mình vào được ván', async ({ page }) => {
  test.setTimeout(700_000);
  for (const cfg of ['&coop', 'data'] as const) {
    if (cfg === 'data') await openQuest(['coop_forest', 'coop_mine', 'coop_swamp', 'coop_citadel', 'coop_castle'])(page);
    await five(page, cfg === 'data' ? '' : cfg);
    for (const r of REGION_IDS) {
      await board(page, r);
      const row = coopRow(page).first();
      const ok = await row.evaluate((e) => !e.classList.contains('is-locked') && !(e.textContent ?? '').includes('🔒'));
      tc('4-5-3', ok, { cfg, r });
    }
    await board(page, 'forest');
    await coopRow(page).first().click();
    await page.waitForFunction(() => !!window.__mca?.maze() && window.__mca.maze()!.world.level.id !== 'village', undefined, { timeout: 120_000 });
    tc('4-5-3', (await note(page).count()) === 0, { cfg, at: 'vào ván' });
  }
});
test('4-5-4 bé thiếu cấp VÀ nhiệm vụ chưa mở: nói câu «chưa mở», không phải «Lên cấp»', async ({ page }) => {
  test.setTimeout(400_000);
  await five(page, '', 1);
  for (const r of REGION_IDS) {
    await board(page, r);
    const tid = (await coopRow(page).first().getAttribute('data-testid'))!;
    const res = await probe(page, tid, PART, 'tap');
    tc('4-5-4', res.bad.length === 0, { r, bad: res.bad });
  }
});

async function openWheel(page: Page) {
  await run(page, 'app.openHelp();');
  await id(page, 'help-tab-wheel').waitFor();
}
test('4-6-1 hệ tắt (`?he=0`): thẻ «Hệ» xám cả chữ, 🔒, không disabled, không đổi trang, đọc câu «Phần này»', async ({ page }) => {
  test.setTimeout(400_000);
  await page.setViewportSize({ width: 667, height: 375 });
  await solo(page, { pad: true, query: '&he=0' });
  await openWheel(page);
  for (const how of HOWS) {
    const r = await probe(page, 'help-tab-wheel', PART, how);
    tc('4-6-1', r.bad.length === 0, { how, bad: r.bad });
  }
  const m = await id(page, 'help-tab-wheel').evaluate((e) => ({ locked: e.classList.contains('is-locked'), disabled: (e as HTMLButtonElement).disabled, lock: (e.textContent ?? '').includes('🔒'), name: getComputedStyle(e.querySelector('.soon-name') ?? e).filter + getComputedStyle(e.querySelector('.soon-name') ?? e).opacity + getComputedStyle(e).filter }));
  tc('4-6-1', m.locked && !m.disabled && m.lock && (await id(page, 'element-wheel').count()) === 0, m);
  await snap(page, '4-6-1_the-he');
});
test('4-6-2 hệ bật, phản ứng tắt (`?he&hx=0`): đủ 6 ô xám 🔒, bấm đọc «Phần này», không đọc tên phản ứng', async ({ page }) => {
  test.setTimeout(500_000);
  await page.setViewportSize({ width: 667, height: 375 });
  await solo(page, { pad: true, query: '&he&hx=0' });
  await openWheel(page);
  await id(page, 'help-tab-wheel').click();
  const cells = id(page, 'ew-react');
  tc('4-6-2', (await cells.count()) === 6, { n: await cells.count() });
  for (let i = 0; i < 6; i++) {
    const rid = (await cells.nth(i).getAttribute('data-id'))!;
    await cells.nth(i).evaluate((e, v) => e.setAttribute('data-testid', `ew-react-${v}`), rid);
    const how = HOWS[i % HOWS.length]!;
    const r = await probe(page, `ew-react-${rid}`, PART, how);
    const m = await id(page, `ew-react-${rid}`).evaluate((e) => ({ dim: e.classList.contains('dim'), lock: (e.textContent ?? '').includes('🔒') }));
    tc('4-6-2', r.bad.length === 0 && m.dim && m.lock, { rid, how, bad: r.bad, ...m });
    await id(page, `ew-react-${rid}`).evaluate((e) => e.setAttribute('data-testid', 'ew-react'));
  }
  await snap(page, '4-6-2_o-phan-ung');
});
test('4-6-3 `?he&hx`: thẻ sáng mở trang, ô chưa nổ chỉ mờ không 🔒 và đọc tên; đặt `=0` thì khoá lại', async ({ page }) => {
  test.setTimeout(500_000);
  await page.setViewportSize({ width: 667, height: 375 });
  await solo(page, { query: '&he&hx' });
  await openWheel(page);
  await id(page, 'help-tab-wheel').click();
  await expect(id(page, 'element-wheel')).toBeVisible();
  const first = id(page, 'ew-react').first();
  const m = await first.evaluate((e) => ({ dim: e.classList.contains('dim'), lock: (e.textContent ?? '').includes('🔒') }));
  await page.evaluate(() => { (window as unknown as { __said: string[] }).__said = []; });
  await first.click();
  await expect.poll(async () => (await heard(page)).length, { timeout: 10_000 }).toBeGreaterThan(0).catch(() => {});
  tc('4-6-3', m.dim && !m.lock && (await note(page).count()) === 0 && (await heard(page)).some((x) => /Hơi Nước/.test(x)), { ...m, said: await heard(page) });
  await page.goto('/?res=1&he=0&hx=0');
  await page.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading', undefined, { timeout: 120_000 });
  await openWheel(page);
  tc('4-6-3', (await id(page, 'help-tab-wheel').getAttribute('class'))!.includes('is-locked'), { at: '=0 khoá lại' });
});
