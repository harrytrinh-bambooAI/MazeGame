// TC-103-GIOI-TINH v1.00 (lỗi chủ dự án: Kem nữ, đổi nghề đổi được giới tính). Mã ca trong tên bài, bỏ «TC-103».
// Chạy: PW_PORT=5382 RELAY_PORT=5491 npx playwright test --project=chromium --workers=1 tests/e2e/gender_103.spec.ts
//   ảnh: SHOTS=<thư mục> · số đo: RESULTS=<tệp jsonl>
import { appendFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';
import { closeAll, create, join, player, startRelay, stopRelay, win, type P } from './lobby102';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

const SHOTS = process.env['SHOTS'];
const RESULTS = process.env['RESULTS'];
const KIDS = ['bo', 'sua', 'kem'] as const;
type Kid = (typeof KIDS)[number];
const CLASSES = ['guardian', 'mage', 'ranger', 'assassin', 'alchemist', 'beastmaster'] as const;
type Cls = (typeof CLASSES)[number];
const NATIVE: Partial<Record<Cls, Kid>> = { guardian: 'sua', ranger: 'bo', mage: 'kem' };
const HEAD: Record<Kid, Cls> = { sua: 'guardian', bo: 'ranger', kem: 'mage' };
const atlas = (c: Cls, g: 'm' | 'f', k: Kid) => `${c}_${g}${NATIVE[c] === k ? '' : `_${k}`}`;
const face = (c: Cls, g: 'm' | 'f', k: Kid) => `${c}_${g === 'f' ? 'female' : 'male'}${NATIVE[c] === k ? '' : `_${k}`}`;

function tc(id: string, ok: boolean, note: unknown = '') {
  const line = JSON.stringify({ tc: id, ok, note, test: test.info().title.slice(0, 60) });
  console.log(line);
  if (RESULTS) appendFileSync(RESULTS, line + '\n');
  expect.soft(ok, `${id}: ${JSON.stringify(note)}`).toBe(true);
}
const snap = async (page: Page, name: string) => {
  if (!SHOTS) return;
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), undefined, { timeout: 20_000 }).catch(() => {});
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
const id = (page: Page, t: string) => page.getByTestId(t);
const run = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

/** Tên khung chân dung đang vẽ ở mọi `.icon` dưới `root` (so đúng kiểu nền với khung trong atlas). */
const faces = (root: Locator) => root.evaluate(async (el) => {
  const path = '/src/assets/iconFrames.ts';
  const m = (await import(/* @vite-ignore */ path)) as { iconFrames: Map<string, unknown>; iconStyle: (f: unknown, s: number) => Record<string, string> };
  const probe = document.createElement('span');
  const out: string[] = [];
  for (const e of [el, ...el.querySelectorAll('.icon')] as HTMLElement[]) {
    if (!e.classList.contains('icon') || !e.style.backgroundImage.includes('icons_portraits')) continue;
    const size = parseFloat(e.style.width);
    let hit = '?';
    for (const [k, f] of m.iconFrames) {
      if (!k.startsWith('icons_portraits')) continue;
      Object.assign(probe.style, m.iconStyle(f, size));
      if (probe.style.backgroundImage === e.style.backgroundImage && probe.style.backgroundPosition === e.style.backgroundPosition) { hit = k.split('/')[1]!; break; }
    }
    out.push(hit);
  }
  return out;
});
const until = async <T>(get: () => Promise<T>, ok: (v: T) => boolean, ms = 20_000) => {
  let v = await get();
  for (const t0 = Date.now(); !ok(v) && Date.now() - t0 < ms; ) { await new Promise((r) => setTimeout(r, 250)); v = await get(); }
  return v;
};
/** Chân dung trên HUD trong ván (canvas): tên khung của mọi ảnh lấy từ atlas chân dung. */
const hudFaces = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  const walk = (list: unknown[]) => {
    for (const o of list as { list?: unknown[]; texture?: { key: string }; frame?: { name: string }; visible?: boolean }[]) {
      if (o.visible === false) continue;
      if (o.texture?.key.includes('portraits')) out.push(String(o.frame?.name));
      if (o.list) walk(o.list);
    }
  };
  walk((window.__mca!.hud() as unknown as { children: { list: unknown[] } } | null)?.children.list ?? []);
  return out;
});
const mazeArt = (page: Page) => page.evaluate(() => (window.__mca!.maze() as unknown as { myArt?: string })?.myArt ?? null);
const dollGroup = (page: Page) => id(page, 'doll-hero').getAttribute('data-group');
const record = (page: Page, cid: string) => run<{ gender: string; classId: string; look: string[] }>(page, `const c = app.store.get().characters.find((x) => x.id === '${cid}'); return { gender: c.gender, classId: c.classId, look: Object.keys(c.flags).filter((f) => f.startsWith('look:')) };`);
const title = (page: Page) => run(page, "app.store.set({ screen: 'title' }); await new Promise((r) => setTimeout(r, 250));");
const make = (page: Page, cls: Cls, g: 'm' | 'f', kid: Kid) => run<string>(page, `const c = await app.createCharacter({ name: '${kid}${g}${cls}'.slice(0, 20), classId: '${cls}', gender: '${g === 'f' ? 'female' : 'male'}', kid: '${kid}' }); return c.id;`);
async function village(page: Page, cid: string) {
  await title(page);
  await run(page, `await app.enterVillage('${cid}');`);
  await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'village', undefined, { timeout: 60_000 });
}
/** Màn tạo bé của máy mới. */
async function fresh(page: Page) {
  await skipTutorials(page);
  await page.goto('/?res=1');
  await expect(id(page, 'register-name')).toBeVisible({ timeout: 60_000 });
}
const checked = (page: Page, t: string) => id(page, t).getAttribute('aria-checked');
/** Cả màn bước 1 theo giới `g`, bé `kid`: nút giới, ba thẻ bé, hình to. */
async function step1(page: Page, g: 'm' | 'f', kid: Kid, cls: Cls = 'guardian') {
  const want = KIDS.map((k) => face(HEAD[k], g, k)).sort();
  const got = await until(async () => (await faces(page.locator('.ts-kids'))).sort(), (v) => v.join() === want.join(), 8000);
  const big = await until(() => page.locator('[data-testid^=lobby-hero]').first().getAttribute('data-group'), (v) => v === atlas(cls, g, kid), 8000);
  const btn = await checked(page, g === 'f' ? 'gender-female' : 'gender-male');
  return { ok: btn === 'true' && got.join() === want.join() && big === atlas(cls, g, kid), btn, got, big };
}
const savedHero = (page: Page) => page.evaluate(() => { const c = window.__mca!.app.store.get().characters.at(-1)!; return { gender: c.gender, classId: c.classId, look: Object.keys(c.flags).filter((f) => f.startsWith('look:')) }; });

test.describe('màn tạo bé', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });

  test('G-3-2 đã bấm Nữ: 3 bé × 6 nghề, quay lại, đổi bé, tạo', async ({ page }) => {
    test.setTimeout(240_000);
    await fresh(page);
    await id(page, 'gender-female').tap();
    for (const k of KIDS) {
      await id(page, `kid-${k}`).tap();
      const s = await step1(page, 'f', k);
      tc('G-3-2', s.ok, { at: `bước 1 ${k}`, ...s });
    }
    for (const k of KIDS) {
      await id(page, `kid-${k}`).tap();
      await id(page, 'next-step').tap();
      for (const c of CLASSES) {
        await id(page, `class-${c}`).tap();
        const big = await until(() => page.locator('[data-testid^=lobby-hero]').first().getAttribute('data-group'), (v) => v === atlas(c, 'f', k), 10_000);
        const who = await faces(page.locator('.ts-who'));
        const cards = await page.locator('.ts-classes .asprite[data-group]').evaluateAll((es) => es.map((e) => e.getAttribute('data-group')!));
        tc('G-3-2', (await checked(page, `class-${c}`)) === 'true' && big === atlas(c, 'f', k) && who.join() === face(HEAD[k], 'f', k) && cards.every((x) => /_f(_|$)/.test(x)), { k, c, big, who, cards: cards.filter((x) => !/_f(_|$)/.test(x)) });
      }
      if (k === 'kem') await snap(page, 'G-3-2_buoc2-kem-nu');
      await id(page, 'step-back').tap();
      const s = await step1(page, 'f', k, 'beastmaster');
      tc('G-3-2', s.btn === 'true' && s.got.every((x) => x.includes('female')), { at: `quay lại ${k}`, ...s });
    }
    await id(page, 'kid-kem').tap();
    await id(page, 'next-step').tap();
    await id(page, 'class-mage').tap();
    await id(page, 'start').tap();
    await waitForMaze(page);
    const c = await savedHero(page);
    tc('G-3-2', c.gender === 'female' && c.classId === 'mage' && c.look.join() === 'look:kem', c);
    const hud = await until(() => hudFaces(page), (v) => v.length > 0);
    tc('G-3-2', hud.includes('mage_female'), { hud });
    await snap(page, 'G-3-2_trong-van');
  });

  test('G-3-3 đã bấm Nam: chạm Kem, đổi nghề, vẫn nam', async ({ page }) => {
    await fresh(page);
    await id(page, 'gender-male').tap();
    await id(page, 'kid-kem').tap();
    const s = await step1(page, 'm', 'kem');
    tc('G-3-3', s.ok, s);
    await id(page, 'next-step').tap();
    for (const c of CLASSES) {
      await id(page, `class-${c}`).tap();
      const big = await until(() => page.locator('[data-testid^=lobby-hero]').first().getAttribute('data-group'), (v) => v === atlas(c, 'm', 'kem'), 10_000);
      tc('G-3-3', big === atlas(c, 'm', 'kem'), { c, big });
    }
    await id(page, 'start').tap();
    await waitForMaze(page);
    const c = await savedHero(page);
    tc('G-3-3', c.gender === 'male' && c.look.join() === 'look:kem', c);
  });

  test('G-3-4 bấm Nữ bằng chạm rồi phím: 🎲, gõ tên, Esc, Enter vẫn Nữ; bấm Nam đổi ngay', async ({ page }) => {
    await fresh(page);
    const keep = async (at: string, g: 'female' | 'male' = 'female') => tc('G-3-4', (await checked(page, `gender-${g}`)) === 'true', { at });
    for (const how of ['tap', 'phím'] as const) {
      if (how === 'tap') await id(page, 'gender-female').tap();
      else { await id(page, 'gender-male').focus(); await page.keyboard.press('Enter'); await keep('phím Enter ở Nam', 'male'); await id(page, 'gender-female').focus(); await page.keyboard.press('Space'); }
      await keep(`${how}: bấm Nữ`);
      if (await id(page, 'name-dice').isEnabled()) await id(page, 'name-dice').tap();
      await keep(`${how}: 🎲`);
      await id(page, 'register-name').tap();
      await keep(`${how}: mở bàn phím`);
      await id(page, 'register-name').fill('Mi');
      await keep(`${how}: gõ tên`);
      await id(page, 'register-name').blur();
      await keep(`${how}: đóng bàn phím`);
      await id(page, 'register-name').press('Enter');
      await expect(id(page, 'step-back')).toBeVisible();
      await expect(page.locator('[data-testid^=class-]:focus')).toHaveCount(1); // phím Esc chỉ nhận sau khi khung đã đặt tiêu điểm
      await page.keyboard.press('Escape');
      await expect(id(page, 'next-step')).toBeVisible();
      await keep(`${how}: Esc về bước 1`);
      await id(page, 'register-name').press('Enter');
      await id(page, 'step-back').tap();
      await keep(`${how}: ← về bước 1`);
    }
    await id(page, 'gender-male').tap();
    await keep('bấm Nam đổi ngay', 'male');
    await id(page, 'gender-female').tap();
    await id(page, 'next-step').tap();
    await id(page, 'start').press('Enter');
    await waitForMaze(page);
    const c = await savedHero(page);
    tc('G-3-4', c.gender === 'female', c);
  });

  test('G-3-5 thoát màn tạo rồi mở lại: mặc định Sữa, nam, Hộ vệ', async ({ page }) => {
    await fresh(page);
    await id(page, 'next-step').tap();
    await id(page, 'start').tap();
    await waitForMaze(page);
    await title(page);
    const open = async () => {
      await page.getByRole('button', { name: /Người chơi mới/ }).tap();
      await expect(id(page, 'register-name')).toBeVisible();
    };
    await open();
    await id(page, 'gender-female').tap();
    await id(page, 'kid-kem').tap();
    await id(page, 'step-back').tap();
    await open();
    const got = { male: await checked(page, 'gender-male'), sua: await checked(page, 'kid-sua') };
    await id(page, 'next-step').tap();
    const cls = await checked(page, 'class-guardian');
    tc('G-3-5', got.male === 'true' && got.sua === 'true' && cls === 'true', { ...got, cls });
  });
});

// ───────────── Chân dung đúng giới trong ván và Balo ─────────────
test.describe('trong ván', () => {
  test.use({ viewport: { width: 932, height: 430 }, hasTouch: true });

  for (const cls of CLASSES) {
    test(`G-8-2, G-9-1 ${cls}: ba bé nữ + đối chứng nam: HUD, sân, mê cung, bản đồ, Balo`, async ({ page }) => {
      test.setTimeout(240_000);
      await fresh(page);
      const maleKid: Kid = cls === 'ranger' ? 'kem' : 'bo';
      const list: [Kid, 'm' | 'f'][] = [['bo', 'f'], ['sua', 'f'], ['kem', 'f'], ...(cls === 'guardian' || cls === 'mage' || cls === 'assassin' ? ([[maleKid, 'm']] as [Kid, 'm'][]) : [])];
      for (const [kid, g] of list) {
        const cid = await make(page, cls, g, kid);
        const want = face(cls, g, kid);
        await village(page, cid);
        const v = await until(() => hudFaces(page), (x) => x.includes(want));
        const art = await mazeArt(page);
        tc('G-8-2', v.length > 0 && v.every((x) => x === want) && art === atlas(cls, g, kid), { kid, g, cls, at: 'Làng', hud: v, art });
        if (g === 'f' && kid === 'kem') await snap(page, `G-8-2_${cls}_lang`);
        await title(page);
        await run(page, `await app.play('${cid}', 'gen:forest:g103');`);
        await page.waitForFunction(() => window.__mca!.maze()?.world.level.id.startsWith('gen:'), undefined, { timeout: 60_000 });
        const m = await until(() => hudFaces(page), (x) => x.includes(want));
        tc('G-8-2', m.every((x) => x === want) && m.length > 0 && (await mazeArt(page)) === atlas(cls, g, kid), { kid, g, cls, at: 'mê cung', hud: m });
        await page.keyboard.press('m');
        await page.waitForTimeout(700);
        const map = (await id(page, 'map-full').count()) ? await faces(id(page, 'map-full')) : ['không mở được'];
        tc('G-8-2', map.every((x) => x === want), { kid, g, cls, at: 'bản đồ', map });
        if (g === 'f' && kid === 'bo') await snap(page, `G-8-2_${cls}_ban-do`);
        await title(page);
        await run(page, `await app.endMaze(); await app.openBase('${cid}', 'bag');`);
        const doll = await until(() => dollGroup(page), (x) => x === atlas(cls, g, kid));
        tc('G-9-1', doll === atlas(cls, g, kid), { kid, g, cls, doll });
        if (g === 'f') await snap(page, `G-9-1_${cls}_${kid}`);
      }
    });
  }

  test('G-9-2 ba bé nữ: chọn ngăn, cởi / mặc, đóng mở, tải lại, đổi nghề: Balo giữ giới', async ({ page }) => {
    test.setTimeout(300_000);
    await fresh(page);
    for (const kid of KIDS) {
      const cls: Cls = HEAD[kid];
      const cid = await make(page, cls, 'f', kid);
      const look = async (at: string, c: Cls = cls) => {
        const d = await until(() => dollGroup(page), (x) => x === atlas(c, 'f', kid));
        tc('G-9-2', d === atlas(c, 'f', kid), { kid, at, doll: d });
      };
      await title(page);
      await run(page, `await app.openBase('${cid}', 'bag');`);
      await look('mở Balo');
      const slots = await page.locator('[data-testid^=doll-slot-]').evaluateAll((es) => es.map((e) => e.getAttribute('data-testid')!));
      for (const s of slots) {
        await id(page, s).click();
        await look(`ngăn ${s}`);
      }
      const off = await run<{ slot: string; item: string } | null>(page, `const e = app.service.view('${cid}').character.equipment; const slot = Object.keys(e).find((k) => e[k]); if (!slot) return null; const item = e[slot]; await app.cmd('item.unequip', { slot }); return app.service.view('${cid}').character.equipment[slot] ? null : { slot, item };`);
      await look('cởi 1 món');
      if (off) {
        await run(page, `await app.cmd('item.equip', { itemId: '${off.item}' });`);
        await look('mặc lại');
      }
      await title(page);
      await run(page, `await app.openBase('${cid}', 'bag');`);
      await look('đóng mở Balo');
      await page.reload();
      await page.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading', undefined, { timeout: 60_000 });
      await run(page, `await app.openBase('${cid}', 'bag');`);
      await look('tải lại trang');
      await village(page, cid);
      await run(page, "await app.changeHero({ classId: 'assassin' });");
      await title(page);
      await run(page, `await app.openBase('${cid}', 'bag');`);
      await look('đổi nghề', 'assassin');
      const r = await record(page, cid);
      tc('G-9-2', r.gender === 'female' && r.classId === 'assassin' && !!off && slots.length > 0, { kid, slots: slots.length, off, r });
      if (kid === 'kem') await snap(page, 'G-9-2_kem-nu-sat-thu');
    }
  });

  test('G-8-6 đổi giới ở Bệ Đổi Nghề (nam → nữ → nam): đúng ngay, tải lại vẫn đúng', async ({ page }) => {
    test.setTimeout(300_000);
    await fresh(page);
    const cid = await make(page, 'mage', 'm', 'kem');
    await village(page, cid);
    const check = async (at: string, g: 'm' | 'f', cls: Cls) => {
      const want = face(cls, g, 'kem');
      const hud = await until(() => hudFaces(page), (x) => x.length > 0 && x.every((y) => y === want));
      const art = await until(() => mazeArt(page), (x) => x === atlas(cls, g, 'kem'));
      tc('G-8-6', hud.length > 0 && hud.every((x) => x === want) && art === atlas(cls, g, 'kem'), { at, hud, art });
    };
    const viaPad = async (g: 'male' | 'female', cls?: Cls) => {
      await run(page, 'app.openClassPad();');
      await expect(id(page, 'classpad')).toBeVisible();
      if (cls) await id(page, `dnp-class-${cls}`).click();
      await id(page, `dnp-gender-${g}`).click();
      const after = await id(page, 'dnp-after').getAttribute('data-atlas');
      tc('G-8-6', !!after && after.includes(g === 'female' ? '_f' : '_m'), { at: 'xem trước ở Bệ', after, g });
      await snap(page, `G-8-6_be-${g}`);
      await id(page, 'dnp-change').click();
      await expect(id(page, 'classpad')).toHaveCount(0, { timeout: 30_000 });
      await page.waitForTimeout(1500);
    };
    await check('trước', 'm', 'mage');
    await viaPad('female');
    await check('đổi sang nữ', 'f', 'mage');
    await viaPad('female', 'assassin'); // đổi nghề, giữ nữ (đúng lỗi chủ dự án)
    await check('đổi nghề giữ nữ', 'f', 'assassin');
    for (const [screen, open, root] of [['Hành trình', "app.openJourneys('forest');", '.jn-face'], ['thẻ người chơi', "app.store.set({ screen: 'title' });", 'body']] as const) {
      await run(page, open);
      await page.waitForTimeout(1200);
      const f = await until(() => faces(page.locator(root)), (x) => x.includes(face('assassin', 'f', 'kem')), 8000);
      tc('G-8-6', f.length > 0 && f.every((x) => x.includes('female')), { at: screen, f });
    }
    await page.reload();
    await page.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading', undefined, { timeout: 60_000 });
    await village(page, cid);
    await check('tải lại', 'f', 'assassin');
    await viaPad('male');
    await check('đổi về nam', 'm', 'assassin');
  });

  test('G-8-7 chặn tải chân dung cặp: hình lùi vẫn đúng giới, có mạng lại thì đúng bé', async ({ page }) => {
    test.setTimeout(240_000);
    let blocked = 0;
    await page.route(/icons_portraits_pairs/, (r) => (blocked++, r.abort()));
    await fresh(page);
    const cid = await make(page, 'assassin', 'f', 'kem');
    await village(page, cid);
    await page.waitForTimeout(2500);
    const hud = await hudFaces(page);
    tc('G-8-7', blocked > 0 && hud.length > 0 && hud.every((x) => x.startsWith('assassin_female')), { at: 'Làng, bị chặn', blocked, hud });
    await snap(page, 'G-8-7_lang-bi-chan');
    await title(page);
    await page.waitForTimeout(1500);
    const t = await faces(page.locator('body'));
    tc('G-8-7', t.length > 0 && t.every((x) => x.includes('female')), { at: 'thẻ người chơi, bị chặn', t });
    await run(page, `await app.openBase('${cid}', 'bag');`);
    await page.waitForTimeout(2000);
    const doll = await dollGroup(page);
    tc('G-8-7', /_f(_|$)/.test(doll ?? ''), { at: 'Balo, bị chặn hình cặp chân dung', doll });
    await page.unroute(/icons_portraits_pairs/);
    await page.reload();
    await page.waitForFunction(() => !!window.__mca && window.__mca.app.store.get().screen !== 'loading', undefined, { timeout: 60_000 });
    await village(page, cid);
    const back = await until(() => hudFaces(page), (x) => x.includes('assassin_female_kem'));
    tc('G-8-7', back.every((x) => x === 'assassin_female_kem'), { at: 'mở chặn + tải lại', back });
  });
});

// ───────────── Nhiều máy: phòng chờ, đội, thẻ bạn, màn thắng, phòng đã lưu ─────────────
/** Máy có bé nữ đúng bé + nghề (đổi bằng lệnh đổi nghề trong Làng). */
const girl = (kid: Kid, cls: Cls) => async (page: Page) => {
  await run(page, 'const c = app.store.get().charId; await app.enterVillage(c); await new Promise((r) => setTimeout(r, 1500)); await app.endMaze(); await app.enterVillage(c);');
  await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'village', undefined, { timeout: 60_000 });
  const info = await run<string>(page, `const lock = app.changeLock(); const ok = await app.changeHero({ classId: '${cls}', kid: '${kid}', gender: 'female' }); return JSON.stringify({ lock, ok, level: app.store.get().levelId, screen: app.store.get().screen, toasts: app.store.get().toasts.map((t) => t.text ?? t.message) });`);
  console.log('girl', info);
  const r = await run<string>(page, 'return app.character.gender + " " + app.character.classId;');
  expect(r).toBe(`female ${cls}`);
};
const lobbyFaces = (p: P) => faces(p.page.getByTestId('lobby'));

for (const [a, b] of [['guardian', 'assassin'], ['mage', 'alchemist'], ['ranger', 'beastmaster']] as const) {
  test(`G-8-3, G-8-4 hai máy: Kem nữ ${a} + Bơ nữ ${b}: danh sách phòng, phòng chờ, HUD đội, thẻ bạn`, async ({ browser }) => {
    test.setTimeout(400_000);
    const A = await player(browser, 'Kem', { size: { width: 932, height: 430 }, setup: girl('kem', a) });
    const B = await player(browser, 'Bơ', { size: { width: 932, height: 430 }, setup: girl('bo', b) });
    const code = await create(A.page);
    const fa = face(a, 'f', 'kem'), fb = face(b, 'f', 'bo');
    await expect(id(B.page, `room-card-${code}`)).toBeVisible({ timeout: 30_000 });
    const list = await until(() => faces(id(B.page, `room-card-${code}`)), (x) => x.includes(fa));
    tc('G-8-3', list.join() === fa, { at: 'danh sách phòng ở máy khách', list, want: fa });
    await join(B.page, code);
    for (const [m, who] of [[A, 'chủ'], [B, 'khách']] as const) {
      const f = await until(() => lobbyFaces(m), (x) => x.includes(fa) && x.includes(fb));
      tc('G-8-3', f.includes(fa) && f.includes(fb) && f.every((x) => x.includes('female')), { at: `phòng chờ máy ${who}`, f, want: [fa, fb] });
    }
    await snap(A.page, `G-8-3_phong-cho_${a}-${b}`);
    await id(A.page, 'lobby-start').tap();
    for (const m of [A, B]) await m.page.waitForFunction(() => !!window.__mca?.party() && !!window.__mca?.hud(), undefined, { timeout: 90_000 });
    for (const [m, who] of [[A, 'chủ'], [B, 'khách']] as const) {
      const f = await until(() => hudFaces(m.page), (x) => x.includes(fa) && x.includes(fb));
      tc('G-8-3', f.includes(fa) && f.includes(fb) && f.every((x) => x === fa || x === fb), { at: `HUD đội máy ${who}`, f });
    }
    await snap(A.page, `G-8-3_hud-doi_${a}-${b}`);
    // G-8-4: thẻ thông tin của bạn, mở bằng đúng mô-đun game dùng khi chạm vào bạn, dữ liệu lấy từ hồ sơ phòng.
    for (const [m, want, who] of [[A, fb, 'chủ xem khách'], [B, fa, 'khách xem chủ']] as const) {
      await m.page.evaluate(async () => {
        const scene = window.__mca!.maze() as unknown as { mySeat: number; party: { info: { profiles: Record<number, unknown> } } };
        const path = '/src/app/infoCardApi.ts';
        const api = (await import(/* @vite-ignore */ path)) as { infoCard: { open(t: unknown): void }; friendPick: { open(l: unknown[]): void } };
        const [seat, p] = Object.entries(scene.party.info.profiles).find(([s, v]) => !!v && Number(s) !== scene.mySeat) as [string, Record<string, unknown>];
        api.infoCard.open({ ...p, seat: Number(seat), lan: 'x' });
      });
      await m.page.waitForTimeout(800);
      const f = await until(() => faces(m.page.locator('body')), (x) => x.includes(want), 10_000);
      tc('G-8-4', f.includes(want), { at: `thẻ thông tin, ${who}`, f, want });
      if (who === 'chủ xem khách') await snap(m.page, `G-8-4_the-ban_${b}`);
    }
  });
}

test('G-8-8 phòng đã lưu có bạn nữ: hình nhỏ xem trước đúng giới', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await player(browser, 'Kem', { setup: girl('kem', 'assassin') });
  const B = await player(browser, 'Bơ', { setup: girl('bo', 'alchemist') });
  await join(B.page, await create(A.page));
  await until(() => lobbyFaces(B), (x) => x.length >= 2);
  await B.page.reload();
  await expect(id(B.page, 'lobby')).toBeVisible({ timeout: 60_000 });
  if (await id(B.page, 'net-pick-lan').count()) await id(B.page, 'net-pick-lan').click();
  const box = B.page.locator('.lb-saved-icons');
  const seen = await box.waitFor({ timeout: 20_000 }).then(() => true, () => false);
  await snap(B.page, 'G-8-8_phong-da-luu');
  const f = seen ? await faces(box) : [];
  const storage = await B.page.evaluate(() => localStorage.getItem('mca.lan.seat.v1'));
  tc('G-8-8', seen && f.length >= 1 && f.every((x) => x.includes('female')), { seen, f, roster: storage?.slice(0, 200) });
  tc('G-8-8-dau', seen && f.includes('assassin_female_kem'), { f, wantKid: 'assassin_female_kem' });
});

for (const round of [0, 1] as const) {
  const girls: [Kid, Cls][] = round === 0 ? [['kem', 'guardian'], ['bo', 'mage'], ['sua', 'assassin']] : [['kem', 'alchemist'], ['bo', 'guardian'], ['sua', 'ranger']];
  test(`G-8-5 đội 3 bé nữ thắng ván (lượt ${round + 1}): mọi chân dung đúng giới`, async ({ browser }) => {
    test.setTimeout(500_000);
    const ms: P[] = [];
    for (const [k, c] of girls) ms.push(await player(browser, k, { size: { width: 932, height: 430 }, query: '&coop', setup: girl(k, c) }));
    const [A, B, C] = ms as [P, P, P];
    const code = await create(A.page);
    await join(B.page, code);
    await join(C.page, code);
    await id(A.page, 'lobby-pick').tap();
    await id(A.page, 'mode-card-coop').tap();
    await id(A.page, 'mode-ok').tap();
    await id(A.page, 'lobby-start').tap();
    await win(A.page);
    const want = girls.map(([k, c]) => face(c, 'f', k));
    for (const [i, m] of ms.entries()) {
      await expect(id(m.page, 'victory')).toBeVisible({ timeout: 90_000 });
      await m.page.waitForTimeout(2500);
      const f = await until(() => faces(id(m.page, 'victory')), (x) => want.every((w) => x.includes(w)), 10_000);
      const hero = await id(m.page, 'victory').locator('.asprite[data-group]').evaluateAll((es) => es.map((e) => e.getAttribute('data-group')!));
      tc('G-8-5', f.length > 0 && f.every((x) => want.includes(x)) && hero.every((x) => /_f(_|$)/.test(x) || !/^(guardian|ranger|mage|assassin|alchemist|beastmaster)_/.test(x)), { may: i, f, hero, want });
      await snap(m.page, `G-8-5_thang_${round}_${i}`);
    }
  });
}

for (const [kid, cls] of [['kem', 'assassin'], ['bo', 'mage']] as const) {
  test(`G-8-5 thắng ván một mình (${kid} nữ ${cls}): chân dung đúng giới`, async ({ page }) => {
    test.setTimeout(200_000);
    await page.setViewportSize({ width: 932, height: 430 });
    await fresh(page);
    const cid = await make(page, cls, 'f', kid);
    await title(page);
    await run(page, `await app.play('${cid}', 'gen:forest:g103');`);
    await page.waitForFunction(() => window.__mca!.maze()?.world.level.id.startsWith('gen:'), undefined, { timeout: 60_000 });
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      const m = window.__mca!.maze()!;
      (m as unknown as { paused: boolean }).paused = false;
      m.world.emit({ type: 'exitReached' } as never);
    });
    await expect(id(page, 'victory')).toBeVisible({ timeout: 90_000 });
    await page.waitForTimeout(2500);
    const want = face(cls, 'f', kid);
    const f = await until(() => faces(id(page, 'victory')), (x) => x.includes(want), 10_000);
    const hero = await id(page, 'victory').locator('.asprite[data-group]').evaluateAll((es) => es.map((e) => e.getAttribute('data-group')!));
    tc('G-8-5', (f.length > 0 || hero.length > 0) && f.every((x) => x === want) && hero.includes(atlas(cls, 'f', kid)), { at: 'một mình', f, hero, want });
    await snap(page, `G-8-5_mot-minh_${kid}`);
  });
}
