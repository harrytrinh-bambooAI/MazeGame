import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type CDPSession, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// Hướng dẫn bằng hình cho bé chưa biết đọc: "Bé học chơi" (coach) chạy theo thao tác chạm thật, mũi tên chỉ đúng nút thật,
// bỏ qua luôn được, thẻ hướng dẫn dạng tranh vừa màn hình điện thoại, đọc to bằng giọng Việt (speechSynthesis giả).
// Ảnh: test-results-touch/kid-*.png

mkdirSync('test-results-touch', { recursive: true });
// baseURL lấy từ config đang chạy (đổi cổng bằng PW_PORT, xem Docs/qa/README.md); context tự tạo không kế thừa `use`.
const BASE = () => test.info().project.use.baseURL;
const { defaultBrowserType: _d, ...PHONE } = devices['iPhone 13']!;
void _d;
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
/** Mọi thẻ đã xem trừ 'move' (thẻ này nhường chỗ cho coach). */
const SEEN_BUT_MOVE = ALL_TUTORIALS.filter((i) => i !== 'move');

type Opts = { seen?: string[]; coachDone?: string[]; speech?: 'vi' | 'none' | 'en'; settings?: Record<string, unknown> };

async function phone(browser: Browser, v: { w: number; h: number }, o: Opts = {}) {
  const ctx = await browser.newContext({ ...PHONE, baseURL: BASE(), viewport: { width: v.w, height: v.h }, screen: { width: v.w, height: v.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  // 0.4.1: câu có trong manifest giọng tạo sẵn (public/audio/voice) phát tệp mp3 thay speechSynthesis, và có tệp thì trạng thái luôn "ready".
  // Các ca đọc to ở đây kiểm đường speechSynthesis (giọng máy) và "không có giọng" → chặn manifest để đường đó được kiểm ổn định.
  // Đường mp3 do tests/e2e/voice_files.spec.ts kiểm.
  if (o.speech) await ctx.route('**/audio/voice/manifest.json', (r) => r.abort());
  await ctx.addInitScript(
    ([seen, done, sp, extra]) => {
      const KEY = 'mca.settings.v1';
      if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify({ tutorialSeen: seen, coachDone: done, ...(extra as object) }));
      if (sp) {
        const voices = sp === 'vi' ? [{ lang: 'en-US', name: 'en' }, { lang: 'vi-VN', name: 'vi' }] : [{ lang: 'en-US', name: 'en' }];
        const w = window as unknown as Record<string, unknown>;
        const log = { calls: [] as { text: string; lang: string; rate: number; voice: string | null }[], cancels: 0 };
        w['__spk'] = log;
        w['SpeechSynthesisUtterance'] = class {
          text: string;
          lang = '';
          rate = 1;
          voice: { lang: string } | null = null;
          onend: (() => void) | null = null;
          onerror: (() => void) | null = null;
          constructor(t: string) {
            this.text = t;
          }
        };
        Object.defineProperty(window, 'speechSynthesis', {
          configurable: true,
          value: {
            speak: (u: { text: string; lang: string; rate: number; voice: { lang: string } | null }) => void log.calls.push({ text: u.text, lang: u.lang, rate: u.rate, voice: u.voice?.lang ?? null }),
            cancel: () => void log.cancels++,
            getVoices: () => voices,
            addEventListener: () => {},
          },
        });
      }
    },
    [o.seen ?? SEEN_BUT_MOVE, o.coachDone ?? [], o.speech ?? '', o.settings ?? {}] as const,
  );
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return { ctx, page, errors };
}

class Fingers {
  private pts = new Map<number, { x: number; y: number }>();
  constructor(private cdp: CDPSession) {}
  private send(type: 'touchStart' | 'touchMove' | 'touchEnd') {
    return this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...this.pts].map(([id, p]) => ({ id, x: p.x, y: p.y })) });
  }
  async down(id: number, x: number, y: number) {
    this.pts.set(id, { x, y });
    await this.send('touchStart');
  }
  async move(id: number, x: number, y: number) {
    this.pts.set(id, { x, y });
    await this.send('touchMove');
  }
  async up(id: number) {
    this.pts.delete(id);
    await this.send('touchEnd');
  }
}

type R = { x: number; y: number; w: number; h: number };
const rect = async (page: Page, sel: string): Promise<R> => {
  const b = (await page.locator(sel).first().boundingBox())!;
  expect(b, sel).toBeTruthy();
  return { x: b.x, y: b.y, w: b.width, h: b.height };
};
const ctr = (r: R) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const tid = (id: string) => `[data-testid="${id}"]`;
const overlap = (a: R, b: R) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

async function create(page: Page, name = 'Kem') {
  await page.goto('/?res=1');
  await expect(page.getByTestId('register-name')).toBeVisible();
  await page.getByTestId('register-name').tap();
  await page.keyboard.type(name);
  await expect(page.getByTestId('register-msg')).toContainText('Tên dùng được');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
}

/** Vòng sáng phủ đúng nút thật; mũi tên nằm sát nút và xoay về phía nút. */
async function expectPointsAt(page: Page, target: string, shot?: string) {
  const ring = await rect(page, tid('coach-ring'));
  const t = await rect(page, target);
  expect(Math.abs(ctr(ring).x - ctr(t).x)).toBeLessThan(2);
  expect(Math.abs(ctr(ring).y - ctr(t).y)).toBeLessThan(2);
  expect(ring.w).toBeGreaterThanOrEqual(t.w);
  const arrow = await rect(page, tid('coach-arrow'));
  const a = ctr(arrow);
  const c = ctr(t);
  const dist = Math.hypot(a.x - c.x, a.y - c.y);
  expect(dist).toBeLessThan(Math.max(t.w, t.h) / 2 + 60);
  expect(dist).toBeGreaterThan(Math.max(t.w, t.h) / 2 - 4);
  const rot = Number(await page.getByTestId('coach-arrow').getAttribute('data-angle'));
  const want = (Math.atan2(c.y - a.y, c.x - a.x) * 180) / Math.PI;
  expect(Math.abs((((want - rot) % 360) + 540) % 360 - 180)).toBeLessThan(2);
  const vw = page.viewportSize()!;
  expect(arrow.x).toBeGreaterThanOrEqual(-1);
  expect(arrow.x + arrow.w).toBeLessThanOrEqual(vw.width + 1);
  expect(arrow.y).toBeGreaterThanOrEqual(-1);
  // Lớp phủ không chắn chạm: điểm giữa nút thật vẫn trúng nút.
  const hit = await page.evaluate(([x, y]) => (document.elementFromPoint(x!, y!) as HTMLElement | null)?.closest('[data-testid],.tj-zone')?.getAttribute('data-testid') ?? document.elementFromPoint(x!, y!)?.className, [c.x, c.y]);
  expect(hit, 'điểm giữa nút phải trúng nút thật, không phải lớp coach').not.toMatch(/coach/);
  if (shot) await page.screenshot({ path: `test-results-touch/${shot}.png` });
}

async function bubbleOk(page: Page) {
  const b = await rect(page, tid('coach-bubble'));
  const vw = page.viewportSize()!;
  expect(b.x).toBeGreaterThanOrEqual(0);
  expect(b.x + b.w).toBeLessThanOrEqual(vw.width);
  expect(b.y + b.h).toBeLessThanOrEqual(vw.height);
  const btns = await page.evaluate(() => [...document.querySelectorAll('.touch-controls .tb, .touch-controls .tj-hint')].filter((e) => !(e as HTMLElement).hidden).map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
  for (const r of btns) expect(overlap(b, r), 'khung coach không đè nút điều khiển').toBe(false);
  for (const id of ['coach-skip', 'coach-read-toggle']) {
    const k = await rect(page, tid(id));
    expect(k.w).toBeGreaterThanOrEqual(44);
    expect(k.h).toBeGreaterThanOrEqual(44);
  }
}

const step = (page: Page) => page.getByTestId('coach').getAttribute('data-step');

for (const sz of SIZES) {
  test(`KID · ${sz.w}x${sz.h} · coach đi → đánh → balo → E theo thao tác chạm thật`, async ({ browser }) => {
    const { ctx, page, errors } = await phone(browser, sz);
    await create(page);
    await expect(page.getByTestId('coach')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('tutorial-ok')).toBeHidden(); // không còn thẻ chữ "Lên đường!"
    // Không tạm dừng game.
    const t0 = await page.evaluate(() => window.__mca!.maze()!.world.time);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.__mca!.maze()!.world.time)).toBeGreaterThan(t0);

    // 1 · đi
    expect(await step(page)).toBe('move');
    await bubbleOk(page);
    await expectPointsAt(page, '.touch-controls .tj-hint', `kid-${sz.w}-1-move`);
    const rest = ctr(await rect(page, '.touch-controls .tj-hint'));
    const x = () => page.evaluate(() => window.__mca!.maze()!.world.hero.pos.x);
    const x0 = await x();
    let far = 0; // K-260101-432: ngón lắc trái / phải nên ô cuối có thể trùng ô đầu; đo độ dời xa nhất theo điểm ảnh.
    const f = new Fingers(await ctx.newCDPSession(page));
    await f.down(1, rest.x, rest.y);
    for (let i = 1; i <= 40 && (await step(page)) === 'move'; i++) {
      await f.move(1, rest.x + (i % 2 ? 40 : -40), rest.y);
      await page.waitForTimeout(110);
      far = Math.max(far, Math.abs((await x()) - x0));
    }
    await f.up(1);
    expect(far, 'bé đi được khi kéo cần').toBeGreaterThan(8);
    await expect(page.getByTestId('coach')).toHaveAttribute('data-step', 'attack', { timeout: 6000 });
    // 2 · đánh
    await expectPointsAt(page, tid('touch-j'), `kid-${sz.w}-2-attack`);
    await page.getByTestId('touch-j').tap();
    await expect(page.getByTestId('coach')).toHaveAttribute('data-step', 'bag', { timeout: 6000 });
    // 3 · balo (không có kỹ năng ở cấp 1 → bước kỹ năng được bỏ qua)
    await expectPointsAt(page, tid('touch-bag'), `kid-${sz.w}-3-bag`);
    await page.getByTestId('touch-bag').tap();
    await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('bag');
    await expect(page.getByTestId('coach')).toBeHidden(); // đang ở balo: coach nghỉ
    await page.evaluate(() => window.__mca!.app.closeBag());
    await expect(page.getByTestId('coach')).toHaveAttribute('data-step', 'interact', { timeout: 6000 });
    // 4 · E: chưa có gì để tương tác → chỉ hiện khung nhắc, chưa có mũi tên; lại gần rương thì chỉ vào E
    await expect(page.getByTestId('coach-ring')).toHaveCount(0);
    await bubbleOk(page);
    await page.evaluate(() => {
      const w = window.__mca!.maze()!.world;
      const c = w.chests.find((x) => !x.hidden)!;
      window.__mca!.teleport(c.spawn.tx, c.spawn.ty + 1);
    });
    await expect(page.getByTestId('coach-ring')).toBeVisible({ timeout: 5000 });
    await expectPointsAt(page, tid('touch-e'), `kid-${sz.w}-4-interact`);
    await page.getByTestId('touch-e').tap();
    await expect(page.getByTestId('coach-text')).toContainText('Giỏi quá', { timeout: 4000 });
    await page.screenshot({ path: `test-results-touch/kid-${sz.w}-5-done.png` });
    await expect(page.getByTestId('coach')).toBeHidden({ timeout: 5000 });
    // Ghi nhớ đã xong + không hiện thẻ "Lên đường!" nữa.
    const saved = await page.evaluate(() => {
      const st = window.__mca!.app.store.get();
      return { done: st.settings.coachDone, move: st.settings.tutorialSeenBy[st.charId!] ?? [] };
    });
    expect(saved.done.length).toBe(1);
    expect(saved.move).toContain('move');
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test(`KID · ${sz.w}x${sz.h} · bỏ qua (⏭) luôn dùng được, được nhớ; ❓ ở Tạm dừng chạy lại`, async ({ browser }) => {
    const { ctx, page, errors } = await phone(browser, sz);
    await create(page);
    await expect(page.getByTestId('coach')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('coach-skip').tap();
    await expect(page.getByTestId('coach')).toBeHidden();
    expect(await page.evaluate(() => window.__mca!.app.store.get().settings.coachDone.length)).toBe(1);
    // Vẫn chơi được bình thường: cần ảo vẫn điều khiển.
    const rest = ctr(await rect(page, '.touch-controls .tj-hint'));
    const s = await page.evaluate(() => window.__mca!.heroTile()!);
    const f = new Fingers(await ctx.newCDPSession(page));
    await f.down(1, rest.x, rest.y);
    for (let i = 1; i <= 8; i++) {
      await f.move(1, rest.x + 40, rest.y);
      await page.waitForTimeout(100);
    }
    await f.up(1);
    const e = await page.evaluate(() => window.__mca!.heroTile()!);
    expect(Math.abs(e.tx - s.tx) + Math.abs(e.ty - s.ty)).toBeGreaterThan(0);
    // Tải lại: không tự bắt đầu lại.
    await page.reload();
    await page.getByTestId('continue').first().tap();
    await waitForMaze(page);
    await page.waitForTimeout(1500);
    await expect(page.getByTestId('coach')).toBeHidden();
    // ❓ ở Tạm dừng.
    await page.getByTestId('touch-pause').tap();
    await expect(page.getByTestId('replay-coach')).toBeVisible();
    const replay = await rect(page, tid('replay-coach'));
    expect(replay.h).toBeGreaterThanOrEqual(44);
    await page.screenshot({ path: `test-results-touch/kid-${sz.w}-6-pause.png` });
    await page.getByTestId('replay-coach').tap();
    await expect(page.getByTestId('coach')).toBeVisible();
    expect(await step(page)).toBe('move');
    await page.getByTestId('coach-skip').tap();
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test(`KID · ${sz.w}x${sz.h} · mọi thẻ hướng dẫn là tranh, vừa màn hình, không cuộn, nút ✅ ≥ 44px`, async ({ browser }) => {
    test.setTimeout(300_000);
    const { ctx, page, errors } = await phone(browser, sz, { seen: ALL_TUTORIALS, coachDone: ['*'] });
    await create(page);
    const all = ALL_TUTORIALS.concat(['telegraph']).filter((v, i, a) => a.indexOf(v) === i);
    const shots = new Set(['hazard', 'bridge', 'lightchain', 'conveyor', 'fogLamp', 'rotor', 'sequence', 'spawner', 'move', 'loot', 'workshop', 'minecart', 'layers', 'anchor', 'pistonLever', 'rotroom', 'night', 'telegraph', 'skillK', 'shop']);
    for (const id of all) {
      await page.evaluate((i) => window.__mca!.app.store.set({ tutorial: i }), id);
      const card = page.getByTestId('tutorial-card');
      await expect(card).toBeVisible();
      await expect(page.getByTestId('tutorial-art'), id).toBeVisible(); // thẻ nào cũng có tranh
      const b = await rect(page, tid('tutorial-card'));
      const vw = page.viewportSize()!;
      expect(b.x, id).toBeGreaterThanOrEqual(0);
      expect(b.y, id).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w, id).toBeLessThanOrEqual(vw.width);
      expect(b.y + b.h, id).toBeLessThanOrEqual(vw.height);
      const scroll = await card.evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(scroll, `${id} không cuộn`).toBeLessThanOrEqual(1);
      const ok = await rect(page, tid('tutorial-ok'));
      expect(ok.h, id).toBeGreaterThanOrEqual(44);
      expect(ok.y + ok.h, id).toBeLessThanOrEqual(vw.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), id).toBe(true);
      // Chế độ "Đọc" (chữ đầy đủ) cũng vừa màn.
      await page.getByTestId('tutorial-read').tap();
      const r2 = await rect(page, tid('tutorial-card'));
      expect(r2.y + r2.h, `${id} đọc`).toBeLessThanOrEqual(vw.height);
      expect(await card.evaluate((el) => el.scrollHeight - el.clientHeight), `${id} đọc không cuộn`).toBeLessThanOrEqual(1);
      await page.getByTestId('tutorial-read').tap();
      if (shots.has(id)) {
        await page.waitForTimeout(id === 'hazard' || id === 'bridge' ? 2900 : 600); // chụp khung kết quả
        await card.screenshot({ path: `test-results-touch/kid-${sz.w}-card-${id}.png` });
      }
      await page.evaluate(() => window.__mca!.app.store.set({ tutorial: null }));
    }
    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test('KID · giảm chuyển động: coach và tranh đứng yên', async ({ browser }) => {
  const { ctx, page } = await phone(browser, SIZES[0]!, { settings: { reduceMotion: true } });
  await create(page);
  await expect(page.getByTestId('coach')).toBeVisible({ timeout: 10_000 });
  expect(await page.getByTestId('coach-ring').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  expect(await page.getByTestId('coach-arrow').locator('svg').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await page.getByTestId('coach-skip').tap();
  await page.evaluate(() => window.__mca!.app.store.set({ tutorial: 'hazard' }));
  expect(await page.locator('.tut-art .ta-pulse').first().evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await ctx.close();
});

test('KID · bàn phím (máy tính): coach hiện phím W A S D, J, Tab, E — không có mũi tên cảm ứng', async ({ browser }) => {
  const ctx = await browser.newContext({ baseURL: BASE(), viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript((seen) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: seen })), SEEN_BUT_MOVE);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bep');
  await submitCreate(page);
  await waitForMaze(page);
  await expect(page.getByTestId('coach')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('coach-ring')).toHaveCount(0);
  await expect(page.getByTestId('coach-text').locator('kbd')).toHaveText(['W', 'A', 'S', 'D']);
  await page.screenshot({ path: 'test-results-touch/kid-desktop-coach.png' });
  for (const k of ['d', 's', 'a', 'w', 'd', 's']) {
    if ((await step(page)) !== 'move') break;
    await page.keyboard.down(k);
    await page.waitForTimeout(1200);
    await page.keyboard.up(k);
  }
  await expect(page.getByTestId('coach')).toHaveAttribute('data-step', 'attack', { timeout: 4000 });
  await expect(page.getByTestId('coach-text').locator('kbd')).toHaveText(['J']);
  await page.keyboard.press('j');
  await expect(page.getByTestId('coach')).toHaveAttribute('data-step', 'bag', { timeout: 4000 });
  await page.keyboard.press('Tab');
  await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('bag');
  await ctx.close();
});

// ------------------------------------------------------------------ đọc to

type Spk = { calls: { text: string; lang: string; rate: number; voice: string | null }[]; cancels: number };
const spk = (page: Page) => page.evaluate(() => (window as unknown as { __spk: Spk }).__spk);

test('KID · đọc to: bật ở Tạm dừng → thẻ và hội thoại gọi speak đúng chữ, lang vi-VN; đóng thẻ gọi cancel', async ({ browser }) => {
  const { ctx, page, errors } = await phone(browser, SIZES[0]!, { seen: ALL_TUTORIALS, coachDone: ['*'], speech: 'vi' });
  await create(page);
  // Tắt: thẻ hiện 🔊 thủ công, không tự đọc.
  await page.evaluate(() => window.__mca!.app.store.set({ tutorial: 'hazard' }));
  await expect(page.getByTestId('tutorial-speak')).toHaveText('🔊');
  expect((await spk(page)).calls.length).toBe(0);
  await page.getByTestId('tutorial-speak').tap(); // tap-to-hear
  const first = (await spk(page)).calls.at(-1)!;
  expect(first).toMatchObject({ text: 'Bẫy theo nhịp. Vùng cam báo trước. Chờ bẫy xong rồi đi.', lang: 'vi-VN', voice: 'vi-VN' });
  expect(first.rate).toBeCloseTo(0.9);
  await page.getByTestId('tutorial-ok').tap();
  // Bật ở Tạm dừng.
  await page.getByTestId('touch-pause').tap();
  await expect(page.getByTestId('read-aloud-toggle')).toBeVisible();
  await page.screenshot({ path: 'test-results-touch/kid-667-pause-read.png' });
  await page.getByTestId('read-aloud-toggle').tap();
  expect(await page.evaluate(() => window.__mca!.app.store.get().settings.readAloud)).toBe(true);
  expect((await spk(page)).calls.at(-1)!.text).toBe('Đọc to đã bật');
  await page.getByTestId('resume').tap();
  // Thẻ mới: tự đọc tiêu đề + câu ngắn.
  const n = (await spk(page)).calls.length;
  await page.evaluate(() => window.__mca!.app.store.set({ tutorial: 'bridge' }));
  await expect.poll(async () => (await spk(page)).calls.length).toBeGreaterThan(n);
  expect((await spk(page)).calls.at(-1)).toMatchObject({ text: 'Cầu gãy. Nhặt mảnh cầu, quay lại chỗ gãy, bấm Dùng.', lang: 'vi-VN' });
  const c0 = (await spk(page)).cancels;
  await page.getByTestId('tutorial-ok').tap();
  await expect.poll(async () => (await spk(page)).cancels).toBeGreaterThan(c0); // K-260101-432: huỷ đọc chạy sau khi thẻ gỡ khỏi màn
  // Hội thoại: nguyên văn "tên người nói. câu thoại".
  await page.evaluate(() => window.__mca!.app.openDialogue({ title: 'Thử', lines: [{ who: 'Lan', text: 'Câu một.' }, { who: 'Lan', text: 'Câu hai!' }], doneLabel: 'Xong' }));
  const who = (await page.getByTestId('story-dialog').locator('h2').innerText()).replace(/[🔊🔇]/g, '').trim();
  await expect.poll(async () => (await spk(page)).calls.at(-1)?.text).toBe(`${who}. Câu một.`);
  await page.getByTestId('story-next').tap();
  await expect.poll(async () => (await spk(page)).calls.at(-1)?.text).toBe(`${who}. Câu hai!`);
  await page.getByTestId('dialogue-speak').tap(); // 🔊 đọc lại
  expect((await spk(page)).calls.at(-1)!.text).toBe(`${who}. Câu hai!`);
  await page.screenshot({ path: 'test-results-touch/kid-667-dialogue-read.png' });
  const c1 = (await spk(page)).cancels;
  await page.getByTestId('story-next').tap();
  await expect.poll(async () => (await spk(page)).cancels).toBeGreaterThan(c1); // K-260101-432: huỷ đọc chạy sau khi thẻ gỡ khỏi màn
  // Coach đọc lời nhắc bước.
  await page.evaluate(() => window.__mca!.app.coach.start(true));
  await expect.poll(async () => (await spk(page)).calls.at(-1)?.text).toBe('Kéo cần bên trái để đi');
  await page.getByTestId('coach-skip').tap();
  expect(errors).toEqual([]);
  await ctx.close();
});

test('KID · không có giọng Việt: không bao giờ đọc, hiện 🔇 + cách cài', async ({ browser }) => {
  const { ctx, page } = await phone(browser, SIZES[0]!, { seen: ALL_TUTORIALS, coachDone: ['*'], speech: 'en', settings: { readAloud: true } });
  await create(page);
  await page.evaluate(() => window.__mca!.app.store.set({ tutorial: 'hazard' }));
  await expect(page.getByTestId('tutorial-speak')).toHaveText('🔇');
  await page.getByTestId('tutorial-speak').tap({ force: true }); // 🔇 là aria-disabled: chạm vẫn mở chú thích
  await expect(page.getByTestId('speech-note')).toContainText('Tiếng Việt');
  await page.screenshot({ path: 'test-results-touch/kid-667-no-voice.png' });
  expect((await spk(page)).calls).toHaveLength(0);
  await ctx.close();
});

for (const v of SIZES) {
  test(`KID · không có giọng Việt, màn Dừng ${v.w}: chạm loa hiện cách cài, chạm lại ẩn`, async ({ browser }) => {
    const { ctx, page } = await phone(browser, v, { seen: ALL_TUTORIALS, coachDone: ['*'], speech: 'en', settings: { readAloud: true } });
    await create(page);
    await page.getByTestId('touch-pause').tap();
    // PD-813: dấu tắt tiếng là hình vẽ. PD-840: chú thích hiện theo cú chạm (iPhone không đưa focus vào nút).
    const toggle = page.getByTestId('read-aloud-toggle');
    const note = page.getByTestId('speech-note');
    await expect(toggle).toHaveClass(/off/);
    await expect(toggle).not.toContainText(/🔇|🔊/);
    await expect(note).toHaveCount(0);
    await toggle.tap({ force: true }); // aria-disabled: chạm vẫn mở chú thích
    await toggle.evaluate((b: HTMLElement) => b.blur()); // như iPhone: chạm nút không giữ focus
    await expect(note).toBeVisible();
    await expect(note).toContainText('Tiếng Việt');
    await page.screenshot({ path: `test-results-touch/kid-${v.w}-no-voice-pause.png` });
    await toggle.tap({ force: true });
    await expect(note).toHaveCount(0);
    await toggle.press('Enter'); // bàn phím / tay cầm bấm nút
    await expect(note).toBeVisible();
    expect((await spk(page)).calls).toHaveLength(0);
    await ctx.close();
  });
}
