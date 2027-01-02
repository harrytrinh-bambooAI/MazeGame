// K-260101-473: sau bản sửa «máy 0.9.6 đè bản lưu mới» (K-465). Ca c (máy cũ đơn độc), d (phiên cấp từ trước deploy), e (đăng nhập chậm).
// Cần `k174-upgrade.mjs seed` trước (hồ sơ máy + kho tài khoản). Đồ dùng và biến môi trường: k174-kit.mjs. Mục: c d e. Chỉ ID thử.
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { DIR, server, stop, device, open, version, screen, dump, shot, sleep } from './k174-kit.mjs';

const KID = 'Kha';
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
  const c = Object.values(d['me-cung-anh-sang.characters'] ?? {}).find((x) => x.name === KID);
  if (!c) return null;
  return {
    vang: c.gold, cap: c.level,
    mon: Object.values(d['me-cung-anh-sang.items']).filter((i) => i.charId === c.id).length,
    id: JSON.parse(d.local['mca.userIds.v1'] ?? '{}').byChar?.[c.id]?.id,
    biDa: d.local['mca.acc.kicked'] ?? null,
    conNo: d.local['mca.acc.owed'] ?? null,
  };
};
const remote = (id) => {
  const s = JSON.parse(readFileSync(join(KHO, `${id}.json`), 'utf8')).save;
  return { banLuu: s.saveVersion, vang: s.character.gold };
};
/** Bé chơi thêm: cộng vàng rồi đẩy một lượt đồng bộ (đúng điều kiện của app: đang trong ván thì không nhận bản máy chủ). */
const play = (p, gold) =>
  p.evaluate(async ([n, g]) => {
    const app = window.__mca.app;
    const c = app.store.get().characters.find((x) => x.name === n);
    const r = await app.service.dispatch({ type: 'dev.grant', charId: c.id, gold: g, requestId: crypto.randomUUID() });
    const dongBo = await app.accounts.sync(c.id, () => app.canApplySync()).catch((e) => `lỗi: ${e.message.slice(0, 100)}`);
    return `${r.ok === false ? 'không ghi được' : 'ghi'} / ${dongBo}`;
  }, [KID, gold]).catch((e) => `lỗi: ${e.message.split('\n')[0].slice(0, 120)}`);
const login = async (p, id) => {
  await p.getByTestId('login-by-id').click({ timeout: 20_000 });
  for (const ch of id) await p.getByTestId(`id-key-${ch}`).click();
};
const log = () => server.log.splice(0).slice(-6);
const idOfKid = async (p) => (await local(p)).id;

const steps = {
  /** c: máy chủ MỚI, bản lưu đang giữ số 4, chỉ có máy 0.9.6. */
  async c() {
    server.live = 'O';
    server.api = 'N';
    const m = await device(seedCopy('c'));
    const p = await start(m);
    const id = await idOfKid(p);
    say('c1-truoc', { ban: await version(p), may: await local(p), mayChu: remote(id) });
    log();
    const r = await play(p, 1000);
    await sleep(2000);
    say('c1-may-co-san', { lenh: r, may: await local(p), mayChu: remote(id), api: log() });
    await m.ctx.close();
    const m2 = await device();
    const q = await start(m2);
    log();
    await login(q, id);
    await sleep(8000);
    say('c2-may-moi-nhap-ID', { ban: await version(q), may: await local(q), api: log() });
    await shot(q, 'c_may-moi-0.9.6_may-chu-moi');
    await q.evaluate(() => window.__mca.app.store.set({ screen: 'title' }));
    const r2 = await play(q, 7);
    await sleep(2000);
    say('c3-may-moi-choi', { lenh: r2, may: await local(q), mayChu: remote(id), api: log() });
    await m2.ctx.close();
  },

  /** d1: phiên có từ trước deploy, tab còn mở, máy chủ đổi rồi chơi tiếp; sau đó máy này lên bản mới. */
  async d1() {
    server.live = 'O';
    server.api = null;
    const m = await device(seedCopy('d1'));
    const p = await start(m);
    const id = await idOfKid(p);
    say('d1-truoc-deploy', { ban: await version(p), may: await local(p), mayChu: remote(id) });
    server.live = 'N'; // deploy: web + máy chủ mới; tab vẫn chạy 0.9.6
    log();
    const r = await play(p, 1000);
    await sleep(2000);
    say('d1-choi-tiep-tren-tab-cu', { ban: await version(p), lenh: r, may: await local(p), mayChu: remote(id), api: log() });
    await m.ctx.close();
    const m2 = await device(m.profile);
    const q = await start(m2);
    await sleep(5000);
    say('d1-len-ban-moi', { ban: await version(q), may: await local(q), mayChu: remote(id), api: log() });
    await m2.ctx.close();
  },

  /** d2: cùng một máy, tab 0.9.6 (còn màn chào) và tab bản mới chung phiên; tab mới đẩy bản số 6 rồi tab cũ thử đẩy. */
  async d2() {
    server.live = 'O';
    server.api = null;
    const m = await device(seedCopy('d2'));
    const old = await open(m, '?dev&res=1');
    await ready(old);
    await sleep(3000);
    server.live = 'N';
    const neu = await start(m, true);
    const id = await idOfKid(neu);
    const r = await play(neu, 1000);
    await sleep(2000);
    say('d2-tab-moi', { tabCu: await version(old), tabMoi: await version(neu), lenh: r, may: await local(neu), mayChu: remote(id) });
    log();
    const r2 = await play(old, 1);
    const push = await old.evaluate(async (n) => {
      const app = window.__mca.app;
      return app.accounts.push(app.store.get().characters.find((x) => x.name === n).id).then(String, (e) => `lỗi: ${e.message.slice(0, 100)}`);
    }, KID).catch((e) => `lỗi: ${e.message.split('\n')[0].slice(0, 100)}`);
    await sleep(8000);
    await ready(neu); // tab có thể vừa tự tải lại
    say('d2-tab-cu-thu-day', { tabCu: await version(old), lenh: r2, push, may: await local(neu), mayChu: remote(id), api: log() });
    await m.ctx.close();
  },

  /** e: bản mới, GET đăng nhập chậm 6 giây (app chỉ chờ 3 giây). `newer`: máy khác đã chơi thêm trong lúc máy này bị đá. */
  async e(newer = true) {
    const tag = newer ? 'e1-may-chu-moi-hon' : 'e2-may-chu-khong-doi';
    server.live = 'O';
    server.api = null;
    const m = await device(seedCopy(tag));
    await (await start(m)).close();
    server.live = 'N';
    const p = await start(m, true);
    await sleep(6000);
    const id = await idOfKid(p);
    const other = await device();
    const q = await start(other);
    await login(q, id); // máy khác nhập ID: máy này bị đá
    await sleep(8000);
    if (newer) {
      await q.evaluate(() => window.__mca.app.store.set({ screen: 'title' }));
      await play(q, 1000);
      await sleep(3000);
    }
    await other.ctx.close();
    const r0 = await play(p, 1);
    await sleep(2000);
    say(`${tag}-bi-da`, { ban: await version(p), lenh: r0, may: await local(p), mayChu: remote(id) });
    await p.reload();
    await ready(p);
    await passSplash(p);
    // Độ trễ do MÁY (không chêm gì): 3 lượt hỏi thật từ trang, để tách khỏi 6 giây bài tự chêm.
    say(`${tag}-tre-may-ms`, await p.evaluate(async (i) => {
      const out = [];
      for (let k = 0; k < 3; k++) {
        const t = performance.now();
        await fetch(`/api/accounts/${i}?rev=1`).catch(() => {});
        out.push(Math.round(performance.now() - t));
      }
      return out;
    }, id));
    log();
    server.loginDelay = 6000;
    const t0 = Date.now();
    await login(p, id);
    say(`${tag}-bam-xong-ms`, Date.now() - t0);
    await sleep(4500);
    say(`${tag}-sau-4s`, { may: await local(p), manHinh: (await screen(p)).text.slice(0, 120) });
    await sleep(4000);
    server.loginDelay = 0;
    await shot(p, `${tag}_sau-dang-nhap-cham`);
    say(`${tag}-sau-8s`, { may: await local(p), mayChu: remote(id), api: log() });
    await p.evaluate(() => window.__mca.app.store.set({ screen: 'title' }));
    await sleep(70_000); // không ai gọi tay: app tự đồng bộ mỗi 60 giây
    say(`${tag}-sau-70s-o-man-chon-be`, { may: await local(p), mayChu: remote(id), api: log() });
    const r = await play(p, 500);
    await sleep(3000);
    say(`${tag}-choi-tiep`, { lenh: r, may: await local(p), mayChu: remote(id), api: log() });
    await m.ctx.close();
  },
  e2: () => steps.e(false),
};

let code = 0;
for (const s of process.argv.slice(2)) {
  const kho = join(DIR, 'kho-truoc');
  rmSync(kho, { recursive: true, force: true });
  cpSync(KHO, kho, { recursive: true });
  server.api = null;
  server.loginDelay = 0;
  try {
    await steps[s]();
  } catch (e) {
    code = 1;
    say(`LOI-${s}`, e.stack.split('\n').slice(0, 5).join(' | '));
  }
  rmSync(KHO, { recursive: true, force: true }); // mỗi ca bắt đầu từ cùng một kho
  cpSync(kho, KHO, { recursive: true });
}
stop();
process.exit(code);
