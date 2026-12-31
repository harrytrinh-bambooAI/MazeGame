import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';
import { app, shot, log } from './qa889_lib';

// Máy chủ tài khoản CỤC BỘ (tools/relay/relay-server.mjs, ACCOUNTS_DIR) ở 5386; app 5394 chạy với VITE_ACCOUNT_BASE.
test.describe.configure({ timeout: 600_000 });
test.use({ viewport: { width: 667, height: 375 } });
const URL = '/?res=1&id';
const ACC = 'http://127.0.0.1:5386';
const ORIGIN = 'http://localhost:5394';
const KEY = 'me-cung-anh-sang';

const net = (page: Page) => {
  const calls: string[] = [];
  const errors: string[] = [];
  page.on('request', (r) => { if (r.url().startsWith(ACC) && r.method() !== 'OPTIONS') calls.push(`${r.method()} ${r.url().slice(ACC.length)}`); });
  page.on('pageerror', (e) => errors.push(e.message));
  return { calls, errors };
};
const offline = (page: Page) => page.route(`${ACC}/**`, (r) => r.abort('internetdisconnected'));
const online = (page: Page) => page.unroute(`${ACC}/**`);
const server = async (id: string) => {
  const j = (await (await fetch(`${ACC}/api/accounts/${id}`, { headers: { Origin: ORIGIN } })).json()) as { save: { character: { level: number; gold: number; exp: number } } | null };
  return j.save ? { level: j.save.character.level, gold: j.save.character.gold } : null;
};
const blank = async (page: Page) => {
  await page.route('**/__blank', (r) => r.fulfill({ contentType: 'text/html', body: '<p>blank</p>' }));
  await page.goto('/__blank');
};
type Entry = { key: unknown; value: unknown };
/** Đọc / ghi kho IndexedDB khi app không chạy (trang trắng cùng nguồn). */
const readStore = (page: Page, store: string) =>
  page.evaluate(([db, s]) => new Promise<Entry[]>((ok, no) => {
    const o = indexedDB.open(db!);
    o.onsuccess = () => {
      const os = o.result.transaction(s!, 'readonly').objectStore(s!);
      const k = os.getAllKeys(); const v = os.getAll();
      os.transaction.oncomplete = () => { ok(k.result.map((key, i) => ({ key, value: v.result[i] }))); o.result.close(); };
    };
    o.onerror = () => no(o.error);
  }), [KEY, store]);
const writeStore = (page: Page, store: string, entries: Entry[], clear = false) =>
  page.evaluate(([db, s, es, c]) => new Promise<void>((ok, no) => {
    const o = indexedDB.open(db as string);
    o.onsuccess = () => {
      const tx = o.result.transaction(s as string, 'readwrite');
      const os = tx.objectStore(s as string);
      if (c) os.clear();
      for (const e of es as { key: IDBValidKey; value: unknown }[]) os.put(e.value, e.key);
      tx.oncomplete = () => { o.result.close(); ok(); };
      tx.onerror = () => no(tx.error);
    };
  }), [KEY, store, entries, clear] as const);
/** «Làm hỏng kho» như restore-guard.test.ts: bản ghi nhân vật thành {id, name: 123}. */
const corrupt = (page: Page, charId: string) => writeStore(page, 'characters', [{ key: charId, value: { id: charId, name: 123 } }]);
const backupGold = async (page: Page) =>
  (await readStore(page, 'backups')).map((e) => { const b = e.value as { at: number; bundle: { data?: { characters: { name: string; gold: number; level: number }[] } } }; return { at: b.at, chars: b.bundle.data?.characters.map((c) => `${c.name}:L${c.level}:${c.gold}`) }; });

const grant = (page: Page, p: object) => app(page, `const r = await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: crypto.randomUUID(), ...${JSON.stringify(p)} }); return r.ok;`);
const me = (page: Page) => app<{ level: number; gold: number } | null>(page, `const c = app.character; return c ? { level: c.level, gold: c.gold } : null;`);

async function register(page: Page, name = 'Kem') {
  await skipTutorials(page);
  await page.goto(URL);
  await expect(page.getByTestId('register-name')).toBeFocused({ timeout: 60_000 });
  await page.keyboard.type(name);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('user-id')).toHaveText(/^[A-Z]\d{4}$/, { timeout: 30_000 });
  const id = (await page.getByTestId('user-id').innerText()).trim();
  await page.getByTestId('id-continue').click();
  await waitForMaze(page);
  const charId = await app<string>(page, 'return app.store.get().charId;');
  return { id, charId };
}
/** Mở lại app, vào bé tên `name` (chơi được). */
async function enter(page: Page, name = 'Kem') {
  await page.goto(URL);
  await page.getByTestId('continue').filter({ hasText: name }).click({ timeout: 60_000 });
  await waitForMaze(page);
}
const sync = (page: Page, charId: string) => app<string>(page, `return await app.accounts.sync('${charId}');`);
const settle = async (page: Page, id: string) => { await page.waitForTimeout(4000); return { may: await me(page), maychu: await server(id), loi: await app<string | null>(page, 'return app.store.get().error ?? null;') }; };

/** Sao lưu lúc 0 vàng (cũ) → cộng 500 → máy chủ giữ 500. Trả bản sao cũ. */
async function played(page: Page) {
  const r = await register(page);
  await app(page, 'await app.service.backupNow();');
  await page.waitForTimeout(500);
  const old = await (async () => app<unknown>(page, 'return null;'))();
  void old;
  await grant(page, { gold: 500 });
  await sync(page, r.charId);
  await expect.poll(() => server(r.id), { timeout: 30_000 }).toMatchObject({ gold: 500 });
  return r;
}

test('KP-3: khôi phục bản cũ hơn máy chủ, offline vào chơi, tải lại, có mạng → nhận 500, máy chủ không đổi', async ({ page }) => {
  const n = net(page);
  const { id, charId } = await played(page);
  await blank(page);
  const backups = await backupGold(page);
  await corrupt(page, charId);
  await offline(page);
  await enter(page);
  const off1 = await me(page);
  await shot(page, 'KP3-offline-vao-choi');
  await page.reload();
  await enter(page);
  const off2 = await me(page);
  const putBefore = n.calls.filter((c) => c.startsWith('PUT')).length;
  await online(page);
  n.calls.length = 0;
  await enter(page);
  const end = await settle(page, id);
  await shot(page, 'KP3-co-mang-500');
  log('KP-3', { backups, off1, off2, putBefore, end, calls: n.calls, errors: n.errors });
  expect(off1!.gold).toBeLessThan(500);
  expect(end.may!.gold).toBe(500);
  expect(end.maychu!.gold).toBe(500);
  expect(n.calls.filter((c) => c.startsWith('PUT'))).toEqual([]);
  expect(end.loi).toBeNull();
  expect(n.errors).toEqual([]);
});

test('KP-4: cùng cấp + EXP, chơi offline lên 750, sao lưu, hỏng kho → máy và máy chủ đều 750', async ({ page }) => {
  const n = net(page);
  const { id, charId } = await played(page);
  await offline(page);
  await grant(page, { gold: 250 });
  await app(page, 'await app.quitToTitle();');
  await page.waitForTimeout(1000);
  const sv = await server(id);
  await blank(page);
  const backups = await backupGold(page);
  await corrupt(page, charId);
  await online(page);
  await enter(page);
  const end = await settle(page, id);
  await shot(page, 'KP4-750');
  log('KP-4', { svTruoc: sv, backups, end, errors: n.errors });
  expect(sv!.gold).toBe(500);
  expect(end.may!.gold).toBe(750);
  expect(end.maychu!.gold).toBe(750);
  expect(n.errors).toEqual([]);
});

test('KP-5a: sau khôi phục chơi offline lên cấp cao hơn → máy này thắng, đẩy lên', async ({ page }) => {
  const n = net(page);
  const { id, charId } = await played(page);
  await blank(page);
  await corrupt(page, charId);
  await offline(page);
  await enter(page);
  await grant(page, { exp: 100_000, gold: 1 });
  const local = await me(page);
  await online(page);
  await enter(page);
  const end = await settle(page, id);
  await shot(page, 'KP5a-may-thang');
  log('KP-5a', { local, end, errors: n.errors });
  expect(local!.level).toBeGreaterThan(1);
  expect(end.may).toEqual(local);
  expect(end.maychu).toEqual(local);
  expect(n.errors).toEqual([]);
});

test('KP-5b: bản sao từ trước mốc, chơi thêm cùng cấp → máy chủ thắng', async ({ page }) => {
  const n = net(page);
  const { id, charId } = await played(page);
  await blank(page);
  const backups = await backupGold(page);
  await corrupt(page, charId);
  await offline(page);
  await enter(page);
  await grant(page, { gold: 40 });
  const local = await me(page);
  await online(page);
  await enter(page);
  const end = await settle(page, id);
  await shot(page, 'KP5b-may-chu-thang');
  log('KP-5b', { backups, local, end, errors: n.errors });
  expect(local!.gold).toBeLessThan(500);
  expect(end.may!.gold).toBe(500);
  expect(end.maychu!.gold).toBe(500);
  expect(n.errors).toEqual([]);
});

test('KP-6: đang có dấu khôi phục, phụ huynh nhập tệp .json cũ qua UI → tệp thắng, lên máy chủ', async ({ page }) => {
  const n = net(page);
  const { id, charId } = await played(page);
  const file = JSON.parse(await app<string>(page, `return await app.service.exportCharacter('${charId}');`)) as { character: { gold: number; updatedAt: number } };
  file.character.gold = 7;
  file.character.updatedAt = 1;
  await blank(page);
  await corrupt(page, charId);
  await offline(page);
  await enter(page);
  const marked = await app<boolean>(page, `return await app.service.isAutoRestored('${charId}');`);
  page.on('dialog', (d) => void d.accept());
  await app(page, 'app.openSettings();');
  await page.getByRole('tab', { name: /Phụ huynh/ }).click();
  await page.getByTestId('config-open').scrollIntoViewIfNeeded();
  await page.getByTestId('config-open').click();
  await page.getByRole('button', { name: 'Dữ liệu nhân vật (JSON)' }).click();
  const input = page.locator('input[type=file][accept*=json]');
  await shot(page, 'KP6-bang-nhap-tep');
  await Promise.all([page.waitForEvent('load'), input.setInputFiles({ name: 'kem.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) })]);
  await enter(page);
  const afterImport = await me(page);
  const markAfter = await app<boolean>(page, `return await app.service.isAutoRestored('${charId}');`);
  await online(page);
  await enter(page);
  const end = await settle(page, id);
  await shot(page, 'KP6-tep-thang');
  log('KP-6', { marked, afterImport, markAfter, end, errors: n.errors });
  expect(marked).toBe(true);
  expect(end.may!.gold).toBe(7);
  expect(end.maychu!.gold).toBe(7);
  expect(n.errors).toEqual([]);
});

test('KP-7: bé B tạo sau lần sao lưu cuối bị mất khi khôi phục → nhập ID offline rồi có mạng', async ({ page }) => {
  const n = net(page);
  const a = await played(page);
  await app(page, 'await app.service.backupNow();');
  await blank(page);
  const old = await readStore(page, 'backups');
  await enter(page);
  const b = await app<{ charId: string; id: string }>(page, `const c = await app.createCharacter({ name: 'Bo', classId: 'mage', gender: 'female' });
    await app.service.openCharacter(c.id);
    await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), exp: 20000, gold: 123 });
    await app.accounts.ensure(c.id, 'Bo'); await app.accounts.sync(c.id);
    return { charId: c.id, id: await app.accounts.idOf(c.id) };`);
  const sb = await server(b.id);
  await blank(page);
  await writeStore(page, 'backups', old, true);
  await corrupt(page, a.charId);
  await offline(page);
  await page.goto(URL);
  await expect(page.getByTestId('continue')).toHaveCount(1, { timeout: 60_000 });
  await page.getByTestId('login-by-id').click();
  const keys = async () => { for (const c of b.id) await page.getByTestId(`id-key-${c}`).click(); };
  const msgs: string[] = [];
  for (let i = 0; i < 6; i++) {
    await keys();
    await page.waitForTimeout(500);
    msgs.push((await page.getByTestId('id-msg').innerText().catch(() => '')).trim());
  }
  const locked = await page.getByTestId('id-wait').count();
  await shot(page, 'KP7-offline-bao-chua-duoc');
  const recsOff = await app<number>(page, 'return (await app.service.listCharacters()).length;');
  await online(page);
  await keys();
  await expect(page.getByTestId('continue')).toHaveCount(2, { timeout: 60_000 }).catch(() => {});
  await shot(page, 'KP7-co-mang-ve-lai');
  const card = page.getByTestId('continue').filter({ hasText: 'Bo' });
  if (await card.count()) { await card.click(); await page.waitForFunction(() => !!window.__mca?.app.character, null, { timeout: 60_000 }); await page.waitForTimeout(3000); }
  await shot(page, 'KP7-co-mang-vao-duoc');
  const got = await app<{ name: string; level: number; gold: number; items: number } | null>(page, `const c = app.character; return c ? { name: c.name, level: c.level, gold: c.gold, items: app.service.view(c.id)?.items.size } : null;`);
  if (got) await waitForMaze(page);
  log('KP-7', { sb, msgs, locked, recsOff, got, errors: n.errors });
  expect(locked).toBe(0);
  expect(recsOff).toBe(1);
  // AC-KP-10 không quy định chữ; chữ thật ghi trong log (msgs)
  expect(got).toMatchObject({ name: 'Bo', level: sb!.level, gold: sb!.gold });
  expect(n.errors).toEqual([]);
});

/** Hỏng cả kho lẫn mọi bản sao; bản hỏng ghi cấp 99. */
async function breakAll(page: Page) {
  const chars = await readStore(page, 'characters');
  await writeStore(page, 'characters', chars.map((e) => { const c = e.value as { updatedAt: number }; return { key: e.key, value: { ...(e.value as object), level: 99, gold: 'hong', updatedAt: c.updatedAt + 1 } }; }));
  const backups = await readStore(page, 'backups');
  await writeStore(page, 'backups', backups.map((e) => ({ key: e.key, value: { ...(e.value as object), bundle: {} } })));
  return backups.length;
}

test('KP-8a: hỏng kho và mọi bản sao, máy chủ cấp 5 → không gửi bản hỏng, có mạng nhận cấp 5', async ({ page }) => {
  const n = net(page);
  const r = await register(page);
  await app(page, `app.updateSettings({ cheats: true }); await app.runCheat('cap 5'); await app.accounts.sync('${r.charId}');`);
  await expect.poll(() => server(r.id), { timeout: 30_000 }).toMatchObject({ level: 5 });
  await app(page, 'await app.service.backupNow();');
  await blank(page);
  const nBackups = await breakAll(page);
  await offline(page);
  await page.goto(URL);
  await page.waitForTimeout(6000);
  await shot(page, 'KP8a-offline-hong');
  const banner = await app<string | null>(page, 'return app.store.get().error ?? null;');
  await page.reload();
  await page.waitForTimeout(4000);
  n.calls.length = 0;
  await online(page);
  await page.reload();
  await page.waitForTimeout(8000);
  await shot(page, 'KP8a-co-mang');
  const sv = await server(r.id);
  await blank(page);
  const rec = (await readStore(page, 'characters')).map((e) => { const c = e.value as { level: number; gold: unknown }; return { level: c.level, gold: c.gold }; });
  await enter(page);
  const end = await settle(page, r.id);
  await shot(page, 'KP8a-vao-choi-cap5');
  log('KP-8a', { nBackups, banner: banner?.slice(0, 200), calls: n.calls, sv, rec, end, errors: n.errors });
  expect(n.calls.filter((c) => c.startsWith('PUT') || c.startsWith('POST'))).toEqual([]);
  expect(sv!.level).toBe(5);
  expect(end.may!.level).toBe(5);
  expect(end.maychu!.level).toBe(5);
});

test('KP-8b: như trên, nhân vật chưa có trên máy chủ → không gửi, dữ liệu máy còn nguyên, có báo lỗi', async ({ page }) => {
  const n = net(page);
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title', null, { timeout: 60_000 });
  await app(page, `const c = await app.createCharacter({ name: 'Sua', classId: 'guardian', gender: 'male' }); await app.service.openCharacter(c.id); await app.service.backupNow(); localStorage.removeItem('mca.userIds.v1');`);
  await blank(page);
  await breakAll(page);
  const before = await readStore(page, 'characters');
  await page.goto(URL);
  await page.waitForTimeout(6000);
  const banner = await app<string | null>(page, 'return app.store.get().error ?? null;');
  await shot(page, 'KP8b-bao-loi');
  await page.reload();
  await page.waitForTimeout(6000);
  await blank(page);
  const after = await readStore(page, 'characters');
  log('KP-8b', { banner: banner?.slice(0, 200), calls: n.calls, same: JSON.stringify(before) === JSON.stringify(after), errors: n.errors });
  expect(n.calls.filter((c) => c.startsWith('PUT') || c.startsWith('POST'))).toEqual([]);
  expect(after).toEqual(before);
  expect(banner).toBeTruthy();
});
