// K-260101-473 ca (e) trên `fix/103-owed-save`: máy bị đá nhập lại ID khi mạng chậm (US-103-NHAP-ID: AC-103N-1-1, 1-4, 1-5).
// Cần `k174-upgrade.mjs seed` trước. Đồ dùng: k174-kit.mjs. Mục: s1700 s2500 s4000 (độ trễ MỖI lượt, ms) và kin (đóng mở, chọn bé khác). Chỉ ID thử.
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { DIR, server, stop, device, open, dump, shot, sleep } from './k174-kit.mjs';

const KHO = join(DIR, 'kho-tai-khoan');
const say = (k, v) => console.log(`[${k}] ${JSON.stringify(v)}`);
const ready = (p) => p.waitForFunction(() => !!window.__mca?.app?.store.get(), undefined, { timeout: 90_000 });
const passSplash = async (p) => {
  await sleep(2500);
  if (await p.getByTestId('splash-start').isVisible().catch(() => false)) await p.getByTestId('splash-start').click({ timeout: 8000 }).catch(() => {});
  await sleep(2500);
};
const start = async (m, fresh = false) => {
  const p = await open(m, '?dev&res=1', fresh);
  await ready(p);
  await passSplash(p);
  return p;
};
const seedCopy = (tag) => {
  const dir = join(DIR, `may-${tag}`);
  rmSync(dir, { recursive: true, force: true });
  cpSync(join(DIR, 'seed-profile'), dir, { recursive: true });
  return dir;
};
const local = async (p) => {
  const d = await dump(p);
  const c = Object.values(d['me-cung-anh-sang.characters']).find((x) => x.name === 'Kha');
  return { vang: c.gold, id: JSON.parse(d.local['mca.userIds.v1']).byChar[c.id].id, biDa: d.local['mca.acc.kicked'] ?? null, conNo: d.local['mca.acc.owed'] ?? null };
};
const remote = (id) => JSON.parse(readFileSync(join(KHO, `${id}.json`), 'utf8')).save.character.gold;
/** Bé đang thấy gì: màn game hay màn nhập ID, dòng chữ trên màn nhập. */
const seen = (p) =>
  p.evaluate(() => ({
    man: window.__mca.app.store.get().screen,
    nhapID: !!document.querySelector('[data-testid=id-login]'),
    chu: document.querySelector('[data-testid=id-msg]')?.textContent ?? '',
    nutLui: !!document.querySelector('[data-testid=id-cancel]'),
    hero: window.__mca.app.character?.name ?? null,
  }));
const play = (p, name, gold) =>
  p.evaluate(async ([n, g]) => {
    const app = window.__mca.app;
    const c = app.store.get().characters.find((x) => x.name === n);
    await app.service.dispatch({ type: 'dev.grant', charId: c.id, gold: g, requestId: crypto.randomUUID() });
    return app.accounts.sync(c.id, () => true).catch((e) => `lỗi: ${e.message.slice(0, 100)}`);
  }, [name, gold]);
const typeId = async (p, id) => {
  for (const ch of id) await p.getByTestId(`id-key-${ch}`).click();
};
const kid = (p, name) => p.getByRole('button', { name: `Chơi tiếp: ${name}` });

/** Máy của bé lên bản mới, máy khác nhập ID (đá máy này) rồi chơi +1000. Trả trang máy bé đang ở màn chọn bé. */
async function kicked(tag) {
  server.live = 'O';
  const m = await device(seedCopy(tag));
  await (await start(m)).close();
  server.live = 'N';
  const p = await start(m, true);
  await sleep(6000);
  await ready(p); // bản mới có thể vừa tự tải lại trang
  await sleep(3000);
  const id = (await local(p)).id;
  const other = await device();
  const q = await start(other);
  await q.getByTestId('login-by-id').click();
  await typeId(q, id);
  await sleep(8000);
  await q.evaluate(() => window.__mca.app.store.set({ screen: 'title' }));
  await play(q, 'Kha', 1000);
  await sleep(3000);
  await other.ctx.close();
  await play(p, 'Kha', 1); // máy bé phát hiện bị đá
  await sleep(2000);
  await p.reload();
  await ready(p);
  await passSplash(p);
  say(`${tag}-bi-da`, { may: await local(p), mayChu: remote(id) });
  return { m, p, id };
}

const slow = async (delay) => {
  const tag = `s${delay}`;
  const { m, p, id } = await kicked(tag);
  server.log.length = 0;
  server.delay = delay;
  await kid(p, 'Kha').click(); // đường thật: bé chọn mình trong danh sách → màn nhập ID
  let vao = false;
  for (let lan = 1; lan <= 3 && !vao; lan++) {
    const t0 = Date.now();
    await typeId(p, id);
    const moc = [];
    let chup = false;
    while (Date.now() - t0 < 40_000) {
      const s = await seen(p);
      const row = `${s.nhapID ? 'màn nhập ID' : s.man}|${s.chu}|lui=${s.nutLui}`;
      if (moc.at(-1)?.row !== row) moc.push({ ms: Date.now() - t0, row });
      if (!chup && s.nhapID && s.chu) {
        await shot(p, `e_${tag}_lan${lan}_dang-cho`);
        chup = true;
      }
      if (!s.nhapID && s.hero === 'Kha') {
        vao = true;
        break;
      }
      if (s.chu.includes('Chưa có mạng')) break;
      await sleep(200);
    }
    const l = await local(p);
    say(`${tag}-lan${lan}`, { vao, sauMs: Date.now() - t0, moc, may: l, mayChu: remote(id) });
    await shot(p, `e_${tag}_lan${lan}_ket-qua`);
  }
  say(`${tag}-api`, server.log.slice(0, 12));
  server.delay = 0;
  if (vao) {
    const r = await play(p, 'Kha', 500);
    await sleep(3000);
    say(`${tag}-choi-tiep`, { dongBo: r, may: await local(p), mayChu: remote(id) });
    await p.evaluate(() => window.__mca.app.store.set({ screen: 'title' }));
    await sleep(3000);
    say(`${tag}-ve-man-chinh`, { may: await local(p), mayChu: remote(id) });
  }
  await m.ctx.close();
};

const steps = {
  s1700: () => slow(1700),
  s2500: () => slow(2500),
  s4000: () => slow(4000),
  async kin() {
    const { m, p, id } = await kicked('kin');
    server.apiDown = true; // còn nợ: nhập ID lúc không với tới máy chủ
    await kid(p, 'Kha').click();
    await typeId(p, id);
    await sleep(12_000);
    say('kin-AC11-bo-cho', { ...(await seen(p)), may: await local(p), mayChu: remote(id) });
    await shot(p, 'e_kin_chua-co-mang');
    await p.close(); // đóng hẳn app
    await m.ctx.close();
    server.down = true; // mất mạng hẳn
    const m2 = await device(m.profile);
    const q = await start(m2);
    say('kin-AC14-mo-lai', await seen(q).catch((e) => e.message));
    await kid(q, 'Kha').click();
    await sleep(3000);
    say('kin-AC14-chon-Kha', { ...(await seen(q)), may: await local(q) });
    await shot(q, 'e_kin_mat-mang_chon-Kha');
    if (await q.getByTestId('id-login').isVisible()) {
      await typeId(q, id);
      await sleep(12_000);
      say('kin-AC14-nhap-khi-mat-mang', { ...(await seen(q)), may: await local(q) });
      await shot(q, 'e_kin_mat-mang_nhap-ID');
      await q.getByTestId('id-cancel').click();
      await sleep(1500);
      await kid(q, 'Lam').click();
      await sleep(5000);
      say('kin-AC15-chon-Lam', await seen(q));
      await shot(q, 'e_kin_chon-be-khac');
    }
    server.down = false;
    server.apiDown = false;
    await q.reload();
    await ready(q);
    await passSplash(q);
    await kid(q, 'Kha').click();
    await sleep(2000);
    if (await q.getByTestId('id-login').isVisible()) await typeId(q, id);
    await sleep(10_000);
    say('kin-co-mang-lai', { ...(await seen(q)), may: await local(q), mayChu: remote(id) });
    await m2.ctx.close();
  },
};

let code = 0;
for (const s of process.argv.slice(2)) {
  const kho = join(DIR, 'kho-truoc');
  rmSync(kho, { recursive: true, force: true });
  cpSync(KHO, kho, { recursive: true });
  Object.assign(server, { delay: 0, loginDelay: 0, down: false, apiDown: false, api: null });
  try {
    await steps[s]();
  } catch (e) {
    code = 1;
    say(`LOI-${s}`, e.stack.split('\n').slice(0, 5).join(' | '));
  }
  rmSync(KHO, { recursive: true, force: true });
  cpSync(kho, KHO, { recursive: true });
  rmSync(join(DIR, `may-${s}`), { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
}
stop();
process.exit(code);
