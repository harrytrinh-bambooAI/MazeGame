// TC-103-NHIEM-VU-DOI · B-7-1..7-5 (PD-1192): bảng thắng Giữ Cổng / Giữ Đèn khi đội trưởng mất kết nối. Tệp riêng vì mỗi ca chờ tới ≥ 170 s thật.
// Chạy: PW_PORT=5382 RELAY_PORT=5491 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/coop_captain_103.spec.ts  (ảnh: SHOTS=<thư mục>)
// Nút / chữ tìm theo đúng lời TC («Chờ đội trưởng», «Rời đội», «Về làng»), không theo mã hiện tại: bảng `hold-result` có thể chưa có 🚪.
// Viết, CHƯA CHẠY.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { closeAll, create, join, pick, player, startRelay, stopRelay, win, type P } from './lobby102';
import { ev, snap, tc, until } from './modes103';

test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

const board = (p: Page) => p.getByTestId('hold-result');
const phase = (p: Page) => ev<string>(p, "return w.mechs.find((x) => x.id === 'hold').inst.ph;");

async function team(browser: Browser, mode: 'gate' | 'lamp', n: number) {
  const query = `&${mode}${n > 3 ? '&party6' : ''}`;
  const all: P[] = [];
  for (let i = 0; i < n; i++) all.push(await player(browser, `B${i}`, { query }));
  const code = await create(all[0]!.page);
  await pick(all[0]!.page, mode);
  for (const p of all.slice(1)) await join(p.page, code);
  await all[0]!.page.getByTestId('lobby-start').tap();
  for (const p of all) await until(p.page, `mca.party() && mca.hud() && w && w.level.id.startsWith('hold:${mode}:') && w.time > 200`, 180_000);
  return all;
}
/** Đánh tới thắng bằng luật thật: đội trưởng bấm ▶, bài chỉ hạ quái trên máy đội trưởng. */
async function winHold(captain: Page) {
  await ev(captain, 'mca.god(true);');
  const end = Date.now() + 420_000;
  for (let ph = await phase(captain); ph !== 'won'; ph = await phase(captain)) {
    expect(ph, 'không được thua').not.toBe('lost');
    if (Date.now() > end) throw new Error(`không thắng được, đang ${ph}`);
    if (ph === 'prep') await captain.locator('.hg-go').tap({ timeout: 5_000 }).catch(() => {});
    else await ev(captain, 'for (const e of w.enemies.filter((x) => x.alive)) { e.hp = 0; w.hitEnemy(e, 1e9, { x: e.pos.x, y: e.pos.y + 1 }, 0, 0); }');
    const at = await ev<number>(captain, 'return w.time;');
    await until(captain, `w.time >= ${at + 500}`, 60_000);
  }
}
const forward = (p: Page) => board(p).evaluate((b) => [...b.querySelectorAll<HTMLElement>('[data-testid=hold-again], button[aria-label*="Đi tiếp"]')].filter((e) => e.getAttribute('aria-disabled') !== 'true' && !(e as HTMLButtonElement).disabled).length);
const waiting = (p: Page) => board(p).evaluate((b) => (b.textContent ?? '').includes('⏳'));
const gold = (p: Page) => ev<number>(p, 'return app.service.view(app.store.get().charId).character.gold;');
const isHost = (p: Page) => ev<boolean>(p, 'return (app.keptLobby?.room && app.keptLobby.room.me === app.keptLobby.room.host) || mca.party()?.role === "host";');
const mySeat = (p: Page) => ev<number>(p, 'return app.keptLobby?.room?.me ?? mca.party()?.seat ?? -1;');

/** Cắt mạng đội trưởng, theo dõi tới khi một bạn lên thay (trần 200 s thật). */
async function cut(id: string, all: P[], leaveOne: boolean) {
  const [A, ...mates] = all as [P, ...P[]];
  await winHold(A.page);
  for (const m of all) await expect(board(m.page)).toBeVisible({ timeout: 90_000 });
  const seats = await Promise.all(mates.map((m) => mySeat(m.page)));
  const smallest = mates[seats.indexOf(Math.min(...seats))]!;
  const leaver = leaveOne ? mates.find((m) => m !== smallest)! : null;
  const paid = leaver ? await gold(leaver.page) : 0;
  const t0 = Date.now();
  await A.page.context().setOffline(true);
  const secs = () => Math.round((Date.now() - t0) / 1000);
  const before = { noForward: true, text: true, leave: true };
  let left = false;
  let up = -1;
  while (secs() < 200) {
    if (await isHost(smallest.page)) { up = secs(); break; }
    if (secs() >= 5 && secs() <= 150) {
      if ((await forward(smallest.page)) > 0) before.noForward = false;
      if (!(await board(smallest.page).innerText()).includes('Chờ đội trưởng')) before.text = false;
      if (!(await smallest.page.getByRole('button', { name: /Rời đội/ }).first().isVisible())) before.leave = false;
    }
    if (leaver && !left && secs() >= 60) {
      left = true;
      await leaver.page.getByRole('button', { name: /Rời đội/ }).first().tap({ timeout: 10_000 }).catch(() => {});
      await leaver.page.getByRole('button', { name: /^(✔|Rời|Đồng ý)/ }).first().tap({ timeout: 3_000 }).catch(() => {});
    }
    await smallest.page.waitForTimeout(1000); // nhịp lấy mẫu; điều kiện thoát là đổi đội trưởng
  }
  tc(id, before.noForward && before.text && before.leave, { at: 'trong 150 s', ...before });
  tc(id, up >= 0 && up <= 170, { at: 'lên đội trưởng', giay: up });
  await expect.poll(() => waiting(smallest.page), { timeout: 2_000 }).toBe(false).catch(() => {});
  tc(id, !(await waiting(smallest.page)) && (await forward(smallest.page)) >= 1 && (await smallest.page.getByTestId('hold-home').isVisible()), { at: 'bạn mới làm đội trưởng' });
  await snap(smallest.page, `${id}_doi-truong-moi`);
  for (const m of mates.filter((x) => x !== smallest && x !== leaver)) tc(id, !(await isHost(m.page)) && (await waiting(m.page)), { at: 'bạn khác vẫn chờ' });
  if (leaver) tc(id, left && (await ev<string>(leaver.page, 'return w?.level.id ?? app.store.get().screen;')) === 'village' && (await gold(leaver.page)) === paid, { at: '🚪 giây 60: về Làng, giữ thưởng' });
  tc(id, mates.flatMap((m) => m.errors).filter((e) => !/WebSocket|ERR_INTERNET/.test(e)).length === 0, { errors: mates.flatMap((m) => m.errors) });
  await smallest.page.getByTestId('hold-again').tap();
  await until(smallest.page, `mca.party() && w && w.level.id.startsWith('hold:') && w.mechs.find((x) => x.id === 'hold').inst.ph === 'prep'`, 120_000);
  tc(id, true, { at: 'vào được ván mới' });
}

/** Đội trưởng nối lại trước 150 s rồi bấm đi tiếp. */
async function back(id: string, all: P[]) {
  const [A, ...mates] = all as [P, ...P[]];
  await winHold(A.page);
  for (const m of all) await expect(board(m.page)).toBeVisible({ timeout: 90_000 });
  await expect(A.page.getByTestId('hold-gold')).toContainText(/\+\d/, { timeout: 60_000 });
  const paid = await Promise.all(all.map((m) => gold(m.page)));
  const t0 = Date.now();
  await A.page.context().setOffline(true);
  while (Date.now() - t0 < 90_000) await A.page.waitForTimeout(5000); // TC: vắng lâu nhưng chưa tới 150 s
  await A.page.context().setOffline(false);
  await expect.poll(() => isHost(A.page), { timeout: 50_000 }).toBe(true).catch(() => {});
  tc(id, (await isHost(A.page)) && (await Promise.all(mates.map((m) => isHost(m.page)))).every((x) => !x), { at: 'vẫn là đội trưởng' });
  await A.page.getByTestId('hold-again').tap();
  for (const m of all) await until(m.page, `mca.party() && w && w.level.id.startsWith('hold:') && w.mechs.find((x) => x.id === 'hold').inst.ph === 'prep'`, 120_000);
  tc(id, true, { at: 'cả đội vào ván mới' });
  tc(id, JSON.stringify(await Promise.all(all.map((m) => gold(m.page)))) === JSON.stringify(paid), { at: 'không nhận thưởng ván cũ lần hai', paid });
}

/** 1.0.3 khoá 🏰 / 💡: ca B-7-2, B-7-3 thắng ván ở Mê cung tự do (bảng `victory`). */
async function teamFree(browser: Browser, n: number) {
  const all: P[] = [];
  for (let i = 0; i < n; i++) all.push(await player(browser, `B${i}`));
  const code = await create(all[0]!.page);
  await pick(all[0]!.page, 'free');
  for (const p of all.slice(1)) await join(p.page, code);
  await all[0]!.page.getByTestId('lobby-start').tap();
  for (const p of all) await until(p.page, `mca.party() && mca.hud() && w && w.level.id !== 'village' && w.time > 200`, 180_000);
  await win(all[0]!.page);
  for (const m of all) await expect(m.page.getByTestId('victory')).toBeVisible({ timeout: 90_000 });
  return all;
}
const onward = (p: Page) => p.getByTestId('new-maze').and(p.locator(':not([aria-disabled=true])')).count();
const inMaze = `mca.party() && w && w.level.id !== 'village' && w.time > 200 && app.store.get().screen === 'playing'`;

for (const [n, leaveOne] of [[2, false], [3, true]] as const)
  test(`B-7-2 tự do ${n} bé: đội trưởng mất kết nối ở bảng thắng, bạn chỗ nhỏ nhất lên thay ≤ 170 s`, async ({ browser }) => {
    test.setTimeout(900_000);
    const [A, ...mates] = (await teamFree(browser, n)) as [P, ...P[]];
    const seats = await Promise.all(mates.map((m) => mySeat(m.page)));
    const smallest = mates[seats.indexOf(Math.min(...seats))]!;
    const leaver = leaveOne ? mates.find((m) => m !== smallest)! : null;
    const paid = leaver ? await gold(leaver.page) : 0;
    const t0 = Date.now();
    await A.page.context().setOffline(true);
    const secs = () => Math.round((Date.now() - t0) / 1000);
    const before = { noForward: true, text: true, leave: true };
    let left = false;
    let up = -1;
    while (secs() < 200) {
      if (await isHost(smallest.page)) { up = secs(); break; }
      if (secs() >= 5 && secs() <= 150) {
        if ((await onward(smallest.page)) > 0) before.noForward = false;
        if (!(await smallest.page.getByTestId('victory-wait-lead').isVisible())) before.text = false;
        if (!(await smallest.page.getByTestId('victory-leave').isVisible())) before.leave = false;
      }
      if (leaver && !left && secs() >= 60) {
        left = true;
        await leaver.page.getByTestId('victory-leave').tap({ timeout: 10_000 }).catch(() => {});
        await leaver.page.getByRole('button', { name: /^(✔|Rời|Đồng ý)/ }).first().tap({ timeout: 3_000 }).catch(() => {});
      }
      await smallest.page.waitForTimeout(1000); // nhịp lấy mẫu; điều kiện thoát là đổi đội trưởng
    }
    tc('B-7-2', before.noForward && before.text && before.leave, { at: 'trong 150 s', ...before });
    tc('B-7-2', up >= 0 && up <= 170, { at: 'lên đội trưởng', giay: up });
    await expect.poll(() => onward(smallest.page), { timeout: 2_000 }).toBe(1).catch(() => {});
    tc('B-7-2', !(await smallest.page.getByTestId('victory-wait-lead').isVisible()) && (await onward(smallest.page)) === 1 && (await smallest.page.getByTestId('victory-village').isVisible()), { at: 'bạn mới làm đội trưởng: trong 2 s hết ⏳, có nút đi tiếp' });
    await snap(smallest.page, `B-7-2_${n}_doi-truong-moi`);
    for (const m of mates.filter((x) => x !== smallest && x !== leaver)) tc('B-7-2', !(await isHost(m.page)) && (await m.page.getByTestId('victory-wait-lead').isVisible()), { at: 'bạn khác vẫn chờ' });
    if (leaver) {
      const at = await ev<string>(leaver.page, 'return w?.level.id ?? app.store.get().screen;');
      tc('B-7-2', left && at === 'village' && (await gold(leaver.page)) === paid, { at: '🚪 giây 60: về Làng, giữ thưởng', where: at, paid });
    }
    const errors = mates.flatMap((m) => m.errors).filter((e) => !/WebSocket|ERR_INTERNET/.test(e));
    tc('B-7-2', errors.length === 0, { errors });
  });

for (const n of [2, 3])
  test(`B-7-3 tự do ${n} bé: đội trưởng nối lại trước 150 s, vẫn là đội trưởng, cả đội vào ván mới`, async ({ browser }) => {
    test.setTimeout(900_000);
    const all = await teamFree(browser, n);
    const [A, ...mates] = all as [P, ...P[]];
    const paid = await Promise.all(all.map((m) => gold(m.page)));
    const t0 = Date.now();
    await A.page.context().setOffline(true);
    while (Date.now() - t0 < 90_000) await A.page.waitForTimeout(5000); // TC: vắng lâu nhưng chưa tới 150 s
    await A.page.context().setOffline(false);
    await expect.poll(() => isHost(A.page), { timeout: 50_000 }).toBe(true).catch(() => {});
    tc('B-7-3', (await isHost(A.page)) && (await Promise.all(mates.map((m) => isHost(m.page)))).every((x) => !x), { at: 'vẫn là đội trưởng' });
    const dump = () => Promise.all(all.map((m) => ev<string>(m.page, `const s = app.store.get(); return JSON.stringify({ screen: s.screen, level: w && w.level.id, t: w && Math.round(w.time), seat: mca.party()?.seat, net: mca.party()?.net, next: document.querySelector('[data-testid=new-maze]')?.getAttribute('data-next'), dis: document.querySelector('[data-testid=new-maze]')?.getAttribute('aria-disabled'), wait: !!document.querySelector('[data-testid=victory-wait-lead]'), story: !!document.querySelector('[data-testid=story-dialog]') });`).catch((e) => String(e))));
    console.log('B-7-3 trước khi bấm', JSON.stringify(await dump()));
    await A.page.getByTestId('new-maze').tap();
    for (const m of all) await until(m.page, inMaze, 60_000).catch(async (e) => {
      console.log('B-7-3 sau khi bấm', JSON.stringify(await dump()));
      for (const [i, x] of all.entries()) await snap(x.page, `B-7-3_${n}_ket_${i}`);
      throw e;
    });
    tc('B-7-3', true, { at: 'cả đội vào ván mới' });
    const now = await Promise.all(all.map((m) => gold(m.page)));
    tc('B-7-3', JSON.stringify(now) === JSON.stringify(paid), { at: 'không nhận thưởng ván cũ lần hai', paid, now });
  });

for (const [id, mode, n, leaveOne] of [['B-7-1', 'gate', 2, false], ['B-7-4', 'lamp', 2, false], ['B-7-4', 'lamp', 3, false]] as const)
  test(`${id} ${mode} ${n} bé: đội trưởng mất kết nối ở bảng thắng, bạn chỗ nhỏ nhất lên thay ≤ 170 s`, async ({ browser }) => {
    test.setTimeout(1_200_000);
    await cut(id, await team(browser, mode, n), leaveOne);
  });
for (const [id, mode, n] of [['B-7-5', 'lamp', 2], ['B-7-5', 'lamp', 3]] as const)
  test(`${id} ${mode} ${n} bé: đội trưởng nối lại trước 150 s, vẫn là đội trưởng, cả đội vào ván mới`, async ({ browser }) => {
    test.setTimeout(1_200_000);
    await back(id, await team(browser, mode, n));
  });
