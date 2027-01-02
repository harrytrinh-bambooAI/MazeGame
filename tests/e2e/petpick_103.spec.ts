// TC-103P · pet đi nhặt vật bổ trợ (#55c, PD-1122). Đang tắt: bật bằng `?petpick`, ID thử. Mã ca trong tên bài, bỏ «TC-103». Viết, CHƯA CHẠY.
// Chạy: PW_PORT=5382 RELAY_PORT=5491 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/petpick_103.spec.ts
//   ca máy cũ: OLD_BASE=http://localhost:<cổng bản 1.0.2 thật>
// Vật bổ trợ được đặt thẳng vào `w.buffDrops` trên máy chủ phòng (TC cho phép «đặt bằng lệnh»).
import { expect, test, type Browser, type Page } from '@playwright/test';
import { closeAll, create, join, player, startRelay, stopRelay, type P } from './lobby102';
import { ev, snap, solo, spySound, cues, tc, ticks, until } from './modes103';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);
test.setTimeout(600_000);
test.use({ viewport: { width: 932, height: 430 } });

const OLD = process.env['OLD_BASE'];
const PET = "app.updateSettings({ cheats: true }); await app.cmd('dev.grant', { exp: 200000 }); await app.cmd('pet.choose', { petId: 'fox' });";
/** Đặt một vật cách bé ghế `seat` 2–2,8 ô, pet đi bộ tới thẳng được; trả id. */
const drop = (host: Page, seat: number, kind = 'speed') =>
  ev<number>(host, `const h = w.heroes[${seat}]; const pet = w.pets.find((p) => p.ownerSeat === ${seat}) ?? w.pets[${seat}];
    for (const d of [2.4, 2.8, 2]) for (let a = 0; a < 16; a++) { const x = h.pos.x + Math.cos(a / 16 * 6.283) * d * 32, y = h.pos.y + Math.sin(a / 16 * 6.283) * d * 32;
      if (!w.grid.isSolid(Math.floor(x / 32), Math.floor(y / 32)) && w.grid.clearPath(pet.pos, { x, y }, 10) && w.heroes.every((o) => o === h || Math.hypot(o.pos.x - x, o.pos.y - y) > d * 32 + 16)) { const id = 9000 + (window.__drop = (window.__drop ?? 0) + 1); w.buffDrops.push({ id, kind: '${kind}', x, y }); return id; } }
    return -1;`);
const has = (p: Page, id: number) => ev<boolean>(p, `return w.buffDrops.some((d) => d.id === ${id});`);
const buffOn = (p: Page, seat: number, kind = 'speed') => ev<boolean>(p, `return (w.heroes[${seat}].buffUntil['${kind}'] ?? 0) > w.time;`);
const gone = (p: Page, id: number, ms = 30_000) => expect.poll(() => has(p, id), { timeout: ms }).toBe(false).then(() => true, () => false);

async function team(browser: Browser, n: number, query: string, base?: string) {
  const all: P[] = [];
  for (let i = 0; i < n; i++) all.push(await player(browser, `B${i}`, { query, setup: (p) => ev(p, PET), ...(base && i === n - 1 ? { base } : {}) }));
  const code = await create(all[0]!.page);
  for (const m of all.slice(1)) await join(m.page, code);
  await all[0]!.page.getByTestId('lobby-start').tap();
  for (const m of all) await until(m.page, `mca.party() && w && w.level.id !== 'village' && w.time > 200`, 180_000);
  await ev(all[0]!.page, 'mca.god(true); w.enemies.length = 0; w.buffDrops.length = 0;');
  // Giãn các bé để vật của bé này không nằm trong tầm bé kia.
  await ev(all[0]!.page, `const h = w.heroes[0]; for (let i = 1; i < w.heroes.length; i++) mca.partyMove(i, Math.floor(h.pos.x / 32) + i * 5, Math.floor(h.pos.y / 32));`);
  await ticks(all[0]!.page, 1500);
  return all;
}
const seatOf = (p: Page) => ev<number>(p, 'return mca.party().seat;');

test('P-1-1-2 `?petpick` một bé: pet tới chạm vật, buff và tiếng như tự nhặt, pet quay về', async ({ page }) => {
  await solo(page, '&petpick');
  await ev(page, `await app.cmd('pet.choose', { petId: 'fox' });`);
  await ev(page, `const id = app.store.get().charId; await app.endMaze(); await app.play(id, 'gen:forest:pet1');`);
  await until(page, `w && w.level.id === 'gen:forest:pet1' && w.pets.length > 0 && w.time > 500`, 120_000);
  await ev(page, 'mca.god(true); w.enemies.length = 0; w.buffDrops.length = 0;');
  await spySound(page);
  const id = await drop(page, 0);
  const took = await gone(page, id);
  tc('P-1-1-2', id > 0 && took && (await buffOn(page, 0)) && (await cues(page)).some((c) => /buff|pickup/i.test(c.c)), { id, took, cues: (await cues(page)).map((c) => c.c) });
  await ticks(page, 3000);
  const dist = await ev<number>(page, 'return Math.hypot(w.pets[0].pos.x - w.hero.pos.x, w.pets[0].pos.y - w.hero.pos.y);');
  tc('P-1-1-2', dist <= 96, { at: 'pet quay về', dist });
  await snap(page, 'P-1-1-2');
});

test('P-2-1-2 cờ tắt, hai bé: vật rơi cạnh pet, pet không nhặt', async ({ browser }) => {
  const [A, B] = (await team(browser, 2, '')) as [P, P];
  const id = await drop(A.page, 0);
  await ticks(A.page, 6000);
  tc('P-2-1-2', id > 0 && (await has(A.page, id)) && !(await buffOn(A.page, 0)), { id });
  tc('P-2-1-2', (await has(B.page, id)) && A.errors.length + B.errors.length === 0, { at: 'máy khách', errors: [...A.errors, ...B.errors] });
});

test('P-2-5-1 hai máy `?petpick`: pet khách và pet chủ nhặt, mọi máy thấy vật mất, buff đúng bé, lệch ≤ 1 s', async ({ browser }) => {
  const [A, B] = (await team(browser, 2, '&petpick')) as [P, P];
  for (const seat of [await seatOf(B.page), 0]) {
    const id = await drop(A.page, seat);
    await expect.poll(() => has(B.page, id), { timeout: 30_000 }).toBe(true).catch(() => {});
    await gone(A.page, id);
    const t0 = await ev<number>(A.page, 'return w.time;');
    const seen = await gone(B.page, id, 10_000);
    const lag = (await ev<number>(A.page, 'return w.time;')) - t0;
    tc('P-2-5-1', id > 0 && seen && lag <= 1000 && (await buffOn(A.page, seat)) && (await buffOn(B.page, seat)) && !(await buffOn(A.page, seat ? 0 : 1)), { seat, id, lag });
    await ev(A.page, 'for (const h of w.heroes) h.buffUntil = {};');
  }
  await snap(B.page, 'P-2-5-1_khach');
});

test('P-2-6-1 chủ pet mất mạng: pet không nhặt; nối lại thì nhặt', async ({ browser }) => {
  const [A, B] = (await team(browser, 2, '&petpick')) as [P, P];
  const seat = await seatOf(B.page);
  await B.page.context().setOffline(true);
  await until(A.page, `w.heroes[${seat}].removed || w.heroes[${seat}].away || !mca.party().heroes.find((h) => h.seat === ${seat})?.on`, 60_000).catch(() => {});
  const id = await drop(A.page, seat);
  await ticks(A.page, 5000);
  tc('P-2-6-1', id > 0 && (await has(A.page, id)), { at: 'đang chờ', id });
  await B.page.context().setOffline(false);
  await until(B.page, `mca.party()?.net === 'ok'`, 60_000);
  tc('P-2-6-1', await gone(A.page, id), { at: 'nối lại' });
});

test('P-2-6-2 chủ pet rời hẳn khi pet đang đi tới vật: vật còn cho bé khác, không lỗi', async ({ browser }) => {
  const [A, B, C] = (await team(browser, 3, '&petpick')) as [P, P, P];
  const seat = await seatOf(B.page);
  const id = await drop(A.page, seat);
  await ev(B.page, 'await app.enterVillage(app.store.get().charId);');
  await ticks(A.page, 5000);
  const still = await has(A.page, id);
  tc('P-2-6-2', id > 0 && still, { id, still });
  await ev(A.page, `const d = w.buffDrops.find((x) => x.id === ${id}); if (d) { w.hero.pos = { x: d.x, y: d.y }; w.hero.prev = { ...w.hero.pos }; }`);
  tc('P-2-6-2', (await gone(A.page, id)) && (await buffOn(A.page, 0)) && A.errors.length + C.errors.length === 0, { at: 'bé khác nhặt', errors: [...A.errors, ...C.errors] });
});

test('P-2-6-3 đội trưởng rời khi pet đang đi tới vật: vật không mất, không phát hai lần, pet chủ mới vẫn nhặt', async ({ browser }) => {
  const [A, B, C] = (await team(browser, 3, '&petpick')) as [P, P, P];
  const seat = await seatOf(B.page);
  const id = await drop(A.page, seat);
  for (const m of [B, C]) await ev(m.page, 'window.__taken = [];');
  await ev(A.page, 'await app.enterVillage(app.store.get().charId);');
  await until(B.page, `mca.party()?.role === 'host'`, 90_000).catch(() => {});
  const host = (await ev<string>(B.page, 'return mca.party().role;')) === 'host' ? B : C;
  await ticks(host.page, 5000);
  const left = await ev<number>(host.page, `return w.buffDrops.filter((d) => d.id === ${id}).length;`);
  const got = await buffOn(host.page, seat);
  tc('P-2-6-3', left <= 1 && (left === 1) !== got, { at: 'vật còn XOR đã nhặt', left, got });
  await ev(host.page, 'for (const h of w.heroes) h.buffUntil = {}; w.buffDrops.length = 0;');
  const id2 = await drop(host.page, await seatOf(host.page));
  tc('P-2-6-3', id2 > 0 && (await gone(host.page, id2)) && B.errors.length + C.errors.length === 0, { at: 'pet chủ mới', errors: [...B.errors, ...C.errors] });
});

test('P-2-7-1 khách bản 1.0.2 thật: pet máy mới và máy cũ nhặt, máy cũ không lỗi', async ({ browser }) => {
  test.skip(!OLD, 'cần OLD_BASE = bản 1.0.2 thật đang phục vụ ở localhost');
  const [A, B] = (await team(browser, 2, '&petpick', OLD)) as [P, P];
  for (const seat of [0, await seatOf(B.page)]) {
    const id = await drop(A.page, seat);
    tc('P-2-7-1', id > 0 && (await gone(A.page, id)) && (await gone(B.page, id)), { seat, id });
  }
  tc('P-2-7-1', B.errors.length === 0, { errors: B.errors });
});
