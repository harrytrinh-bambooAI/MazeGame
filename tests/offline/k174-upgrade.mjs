// K-260101-174: sáu mục nâng bản 0.9.6 → bản mới. Dùng và cách chạy: đầu tệp k174-kit.mjs. Mục: seed 1 4 5 6 (1 gồm cả 2 và 3). Chỉ ID thử.
import { cpSync, rmSync, writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DIR, SHOTS, server, stop, device, open, version, screen, dump, diff, shot, sleep } from './k174-kit.mjs';

const KIDS = ['Kha', 'Lam', 'Mai'];
const SEED = join(DIR, 'seed-profile');
const say = (k, v) => console.log(`[${k}] ${typeof v === 'string' ? v : JSON.stringify(v)}`);
const ready = (p) => p.waitForFunction(() => !!window.__mca?.app?.store.get(), undefined, { timeout: 90_000 });
const ui = (p, fn, arg) => p.evaluate(fn, arg);
const names = async (p) => ((s) => KIDS.filter((k) => s.text.includes(k)))(await screen(p));
const saved = async (p) => Object.values((await dump(p))['me-cung-anh-sang.characters'] ?? {}).map((c) => c.name).filter((n) => KIDS.includes(n)).sort();
const summary = (d) =>
  Object.values(d['me-cung-anh-sang.characters'] ?? {}).map((c) => ({ ten: c.name, cap: c.level, vang: c.gold, mon: Object.values(d['me-cung-anh-sang.items'] ?? {}).filter((i) => i.charId === c.id || i.characterId === c.id).length, pet: c.petId }));
/** Như `diff` nhưng bỏ bảng sao lưu tự động (xoay vòng) — còn lại là dữ liệu bé. */
const real = (a, b) => diff(...[a, b].map(({ 'me-cung-anh-sang.backups': _b, ...d }) => d));
const grant = (p, name, g) =>
  ui(p, async ([n, x]) => {
    const app = window.__mca.app;
    const c = (await app.service.repo?.listCharacters?.())?.find((y) => y.name === n) ?? app.store.get().characters.find((y) => y.name === n);
    const r = await app.service.dispatch({ ...x, type: x.type ?? 'dev.grant', charId: c.id, requestId: crypto.randomUUID() });
    return r.ok === false ? `${x.type ?? 'dev.grant'}: ${JSON.stringify(r).slice(0, 160)}` : 'ok';
  }, [name, g]);
/** Mở app, chờ tới màn chọn bé. */
async function start(m, fresh = false) {
  const p = await open(m, '?dev&res=1', fresh);
  await ready(p);
  await sleep(2500);
  // Bé bấm «Bắt đầu» ở màn chào (còn màn chào thì app không tự cập nhật và không hiện 🔄).
  if (await p.getByTestId('splash-start').isVisible().catch(() => false)) await p.getByTestId('splash-start').click({ timeout: 8000 }).catch(() => {}); // màn chào tự tải lại khi có bản mới
  await sleep(2500);
  return p;
}
const copyOfSeed = (tag) => {
  const dir = join(DIR, `may-${tag}`);
  rmSync(dir, { recursive: true, force: true });
  cpSync(SEED, dir, { recursive: true });
  return dir;
};

const steps = {
  /** Máy của bé trên 0.9.6: 3 bé, một bé ≥ 300 món, pet, nhiệm vụ, lượt dở, cài đặt, đã có User ID và đã đồng bộ. */
  async seed() {
    server.live = 'O';
    rmSync(SEED, { recursive: true, force: true });
    rmSync(join(DIR, 'kho-tai-khoan'), { recursive: true, force: true });
    mkdirSync(join(DIR, 'kho-tai-khoan'), { recursive: true });
    mkdirSync(SEED, { recursive: true });
    const m = await device(SEED);
    let p = await open(m, '?dev&res=1');
    await p.getByTestId('register-name').fill(KIDS[0]);
    await p.getByTestId('register-name').press('Enter');
    await p.getByTestId('id-continue').click({ timeout: 30_000 });
    await ready(p);
    await p.waitForFunction(() => window.__mca.app.store.get().characters.length > 0, undefined, { timeout: 90_000 }); // máy tải cao thì bé vừa đăng ký hiện chậm
    await sleep(3000);
    const info = await ui(p, async ([k1, k2]) => {
      const app = window.__mca.app;
      await app.service.createCharacter({ name: k1, classId: 'ranger', gender: 'male' }, { starterKit: true });
      await app.service.createCharacter({ name: k2, classId: 'mage', gender: 'female' }, { starterKit: true });
      const t = [...app.content.itemTemplates.values()];
      return { templates: t.map((x) => x.id), rar: [...app.content.rarityById.keys()] };
    }, [KIDS[1], KIDS[2]]);
    await p.reload();
    await ready(p);
    await sleep(2500);
    const items = (n) => Array.from({ length: n }, (_, i) => ({ templateId: info.templates[(i * 7) % info.templates.length], level: 1 + (i % 30), rarity: info.rar[i % info.rar.length] }));
    const log = [];
    log.push(await grant(p, KIDS[0], { exp: 400_000, gold: 123_456, items: items(330), stacks: { hp_potion: 17, mana_potion: 9, lantern: 3, wind_boots: 2, bubble_shield: 4 }, flags: ['workshop_unlocked', 'boss:forest', 'item:cart_tag', 'story:MQ01-01', 'story:MQ01-02', 'title:k174']  }));
    log.push(await grant(p, KIDS[0], { type: 'pet.choose', petId: 'drone' }));
    log.push(await grant(p, KIDS[0], { type: 'cart.name', name: 'Xe Kha' }));
    log.push(await grant(p, KIDS[0], { type: 'story.mark', storyId: 'MQ01-01', mark: 'npc_lan' }));
    log.push(await grant(p, KIDS[1], { exp: 60_000, gold: 777, items: items(12), stacks: { hp_potion: 2 } }));
    log.push(await grant(p, KIDS[1], { type: 'pet.choose', petId: 'fox' }));
    log.push(await grant(p, KIDS[2], { gold: 5 }));
    say('seed-lenh', log);
    // Mặc đồ cho Kha, cài đặt khác mặc định, một lượt mê cung đang dở cho Lam.
    say('seed-mac', await ui(p, async (n) => {
      const app = window.__mca.app;
      const c = app.store.get().characters.find((y) => y.name === n);
      await app.service.openCharacter(c.id);
      const v = app.service.view(c.id);
      let ok = 0;
      for (const it of v.items.values()) if (it.state === 'OWNED' && ok < 8) ok += (await app.service.dispatch({ type: 'item.equip', charId: c.id, itemId: it.id, requestId: crypto.randomUUID() })).ok ? 1 : 0;
      app.updateSettings({ reduceMotion: true, touchSize: 'L', readAloud: false, autosellAsked: true });
      return { mac: ok };
    }, KIDS[0]));
    await ui(p, async (n) => {
      const app = window.__mca.app;
      const c = app.store.get().characters.find((y) => y.name === n);
      await app.play(c.id, 'forest_01');
    }, KIDS[1]);
    await sleep(8000);
    await ui(p, () => window.__mca.app.bus.emit('saveNow', undefined));
    await sleep(2000);
    await p.reload();
    await ready(p);
    await sleep(3000);
    await ui(p, () => window.__mca.app.syncAccounts());
    await sleep(6000);
    await p.reload();
    await ready(p);
    await sleep(6000);
    const d = await dump(p);
    writeFileSync(join(DIR, 'D0.json'), JSON.stringify(d));
    await shot(p, '0_truoc_0.9.6');
    say('seed', { ban: await version(p), be: summary(d), bang: Object.fromEntries(Object.entries(d).map(([k, v]) => [k.replace('me-cung-anh-sang.', ''), Object.keys(v).length])), manHinh: await names(p), api: server.log.slice(-6), loi: m.errors.slice(0, 3) });
    await m.ctx.close();
  },

  /** Mục 1, 2, 3: bấm 🔄 một lần; danh sách bé; so từng trường. */
  async 1() {
    server.live = 'O';
    const m = await device(copyOfSeed('1'));
    const p = await start(m);
    const D0 = await dump(p);
    say('1-truoc', { ban: await version(p), manHinh: await names(p), kho: await saved(p) });
    server.live = 'N';
    let loads = 0;
    p.on('load', () => loads++);
    const trigger = () =>
      ui(p, () => {
        for (const v of ['hidden', 'visible']) {
          Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
          document.dispatchEvent(new Event('visibilitychange'));
        }
      });
    await sleep(16_000); // app chỉ hỏi máy chủ khi quay lại sau ≥ 15 s (src/offline.ts)
    await trigger();
    let t0 = Date.now();
    const seen = [];
    let clicks = 0, chip = false;
    while (Date.now() - t0 < 60_000) {
      const v = await version(p);
      const row = `${v}:${(await names(p).catch(() => [])).join('+') || '(không có tên)'}${(await screen(p)).chip ? ':🔄' : ''}`;
      if (seen.at(-1)?.row !== row) seen.push({ ms: Date.now() - t0, row });
      if ((await screen(p)).chip && !clicks) {
        chip = true;
        await shot(p, '1_co-nut-cap-nhat');
        await p.getByTestId('update-chip').click().then(() => clicks++, () => {});
      }
      if (v === 'N' && Date.now() - t0 > 15_000) break;
      await sleep(250);
    }
    say('1-nut', { thayNut: chip, soLanBam: clicks, ban: await version(p), dienBien: seen });
    await shot(p, '1_sau-bam-1-lan');
    const after = await version(p);
    say('1-sau', { ban: after, taiLai: loads });
    await sleep(6000);
    const D1 = await dump(p);
    await shot(p, '2_danh-sach-be_sau-bam');
    say('2-sauBam', { manHinh: await names(p), kho: await saved(p) });
    await m.ctx.close();
    const m2 = await device(m.profile);
    const q = await start(m2);
    const D2 = await dump(q);
    writeFileSync(join(DIR, 'D0-1.json'), JSON.stringify(D0));
    await shot(q, '2_dong-mo-lai');
    say('2-dongMo', { ban: await version(q), manHinh: await names(q), kho: await saved(q), loi: [...m.errors, ...m2.errors].slice(0, 5) });
    writeFileSync(join(DIR, 'D1.json'), JSON.stringify(D1));
    writeFileSync(join(DIR, 'D2.json'), JSON.stringify(D2));
    say('3-beTruoc', summary(D0));
    say('3-beSau', summary(D2));
    say('3-saoLuu', Object.values(D2['me-cung-anh-sang.backups']).map((b) => ({ ban: b.bundle.saveVersion, be: b.bundle.data.characters.length, mon: b.bundle.data.items.length })));
    const x = real(D0, D2);
    say('3-khac', { mat: x.lost.length, doi: x.changed.length, them: x.added.length });
    say('3-mat', x.lost.slice(0, 25));
    say('3-doi', x.changed.slice(0, 30));
    say('3-them', x.added.slice(0, 12));
    // Vào từng bé trên bản mới: đọc số game đang dùng.
    for (const n of KIDS)
      say('3-trongGame', await ui(q, async (name) => {
        const app = window.__mca.app;
        const c = app.store.get().characters.find((y) => y.name === name);
        await app.service.openCharacter(c.id);
        const v = app.service.view(c.id);
        return { ten: name, cap: v.character.level, vang: v.character.gold, mon: v.items.size, pet: v.character.petId, xe: v.character.cartName, co: Object.keys(v.character.flags).length, stacks: Object.fromEntries(v.stacks ?? []) };
      }, n));
    const D3 = await dump(q);
    const y = diff(D0['me-cung-anh-sang.items'], D3['me-cung-anh-sang.items']);
    say('3-monSauKhiVaoTungBe', { mat: y.lost.length, doi: y.changed.length, viDu: [...y.lost, ...y.changed].slice(0, 8) });
    await m2.ctx.close();
  },

  /** Mục 4: tab 0.9.6 còn mở trong lúc tab bản mới ghi, rồi tab cũ ghi tiếp. */
  async 4() {
    server.live = 'O';
    const m = await device(copyOfSeed('4'));
    const old = await start(m);
    await ui(old, async (n) => {
      const app = window.__mca.app;
      await app.service.openCharacter(app.store.get().characters.find((y) => y.name === n).id);
    }, KIDS[0]);
    const D0 = summary(await dump(old));
    server.live = 'N';
    const neu = await m.ctx.newPage();
    await neu.goto(`http://localhost:${process.env.K174_PORT ?? 5389}/?dev&res=1`);
    const vao = await ready(neu).then(() => 'vào được', () => 'KHÔNG vào được');
    await sleep(3000);
    say('4-haiTab', { tabCu: await version(old), tabMoi: await version(neu), vao, beTabMoi: await names(neu).catch(() => []) });
    await shot(neu, '4_tab-moi');
    say('4-moiGhi', await grant(neu, KIDS[0], { gold: 1000, items: [{ templateId: 'forest_sword', level: 9, rarity: 'legendary' }] }));
    const Dm = summary(await dump(neu));
    say('4-cuGhi', await grant(old, KIDS[0], { gold: 1 }).catch((e) => `lỗi: ${e.message.slice(0, 150)}`));
    await sleep(3000);
    const Dc = summary(await dump(neu));
    say('4-kho', { truoc: D0.find((c) => c.ten === KIDS[0]), sauTabMoiGhi: Dm.find((c) => c.ten === KIDS[0]), sauTabCuGhi: Dc.find((c) => c.ten === KIDS[0]) });
    await shot(old, '4_tab-cu');
    // Bé chơi tiếp ở tab cũ: có được báo không?
    await old.bringToFront();
    if (await old.getByTestId('splash-start').isVisible().catch(() => false)) await old.getByTestId('splash-start').click();
    const truoc = summary(await dump(neu)).find((c) => c.ten === KIDS[1]);
    await old.getByRole('button', { name: /Chơi$/ }).first().click({ timeout: 15_000 }).catch((e) => say('4-cuChoi-loi', e.message.split('\n')[0].slice(0, 160)));
    await sleep(6000);
    await shot(old, '4_tab-cu_bam-choi');
    say('4-cuChoi', { manHinh: (await screen(old)).text.slice(0, 220), store: await ui(old, () => { const s = window.__mca.app.store.get(); return { screen: s.screen, error: s.error ?? null, toast: s.toasts.map((t) => t.text) }; }), tabMoiDoc: [truoc, summary(await dump(neu)).find((c) => c.ten === KIDS[1])] });
    // Đóng cả hai, mở lại, đọc số cuối cùng.
    await m.ctx.close();
    const m2 = await device(m.profile);
    const q = await start(m2);
    await sleep(3000);
    say('4-moLai', { ban: await version(q), be: summary(await dump(q)), loi: [...m.errors, ...m2.errors].slice(0, 5) });
    await m2.ctx.close();
  },

  /** Mục 5: mất mạng giữa lúc nâng (cắt ngay khi bản mới bắt đầu tải), mở lúc mất mạng, rồi có mạng lại. */
  async 5() {
    for (const cutAfter of [300, 2500]) {
      server.live = 'O';
      server.down = false;
      const m = await device(copyOfSeed('5'));
      let p = await start(m);
      const D0 = await dump(p);
      server.live = 'N';
      await ui(p, () => void navigator.serviceWorker.getRegistration().then((r) => r?.update()));
      await sleep(cutAfter);
      server.down = true;
      await sleep(15_000);
      const s = await screen(p);
      if (s.chip) await p.getByTestId('update-chip').click();
      await sleep(8000);
      await shot(p, `5_cat-${cutAfter}ms_dang-mo`);
      say('5-dangMo', { catSau: cutAfter, coNut: s.chip, ban: await version(p), manHinh: await names(p).catch(() => []), chu: (await screen(p)).text.slice(0, 100) });
      await m.ctx.close();
      const off = await device(m.profile);
      p = await open(off, '?dev&res=1').catch((e) => (say('5-moKhongMang', e.message.split('\n')[0]), null));
      if (p) {
        await ready(p).catch(() => {});
        await sleep(3000);
        await shot(p, `5_cat-${cutAfter}ms_mo-khong-mang`);
        say('5-moKhongMang', { ban: await version(p), manHinh: await names(p), kho: await saved(p).catch(() => 'không đọc được') });
      }
      await off.ctx.close();
      server.down = false;
      const on = await device(m.profile);
      p = await start(on);
      await sleep(4000);
      await shot(p, `5_cat-${cutAfter}ms_co-mang-lai`);
      const x = real(D0, await dump(p));
      say('5-coMangLai', { ban: await version(p), manHinh: await names(p), mat: x.lost.length, doi: x.changed.length, viDu: [...x.lost, ...x.changed].slice(0, 6), loi: on.errors.slice(0, 3) });
      await on.ctx.close();
    }
  },

  /** Mục 6: máy thứ hai còn chạy 0.9.6 (tab mở sẵn) cùng ID; máy một đã lên bản mới và đổi dữ liệu. */
  async 6() {
    server.live = 'O';
    const kho = join(DIR, 'kho-tai-khoan');
    const truocKho = join(DIR, 'kho-truoc-6');
    rmSync(truocKho, { recursive: true, force: true });
    cpSync(kho, truocKho, { recursive: true });
    const m1 = await device(copyOfSeed('6'));
    let p1 = await start(m1);
    const d1 = await dump(p1);
    const kha = Object.values(d1['me-cung-anh-sang.characters']).find((c) => c.name === KIDS[0]);
    const id = JSON.parse(d1.local['mca.userIds.v1']).byChar[kha.id].id;
    const onServer = () => {
      const s = JSON.parse(readFileSync(join(kho, `${id}.json`), 'utf8')).save;
      return { banLuu: s.saveVersion, vang: s.character.gold };
    };
    const login = async (p) => {
      await p.getByTestId('login-by-id').click({ timeout: 20_000 });
      for (const ch of id) await p.getByTestId(`id-key-${ch}`).click();
      await sleep(8000);
    };
    const kids = async (p) => summary(await dump(p)).find((c) => c.ten === KIDS[0]) ?? null;
    const view = async (p) => ({ manHinh: (await screen(p)).text.slice(0, 140), toast: await ui(p, () => window.__mca.app.store.get().toasts.map((t) => t.text)).catch(() => []) });
    const ghi = async (p, gold) => {
      const r = await grant(p, KIDS[0], { gold }).catch((e) => `lỗi: ${e.message.split('\n')[0].slice(0, 120)}`);
      // Đẩy đúng một lượt đồng bộ của bé này và lấy kết quả (pushed / pulled / same / kicked / offline / skipped).
      const dongBo = await ui(p, (n) => window.__mca.app.accounts.sync(window.__mca.app.store.get().characters.find((c) => c.name === n).id, () => true), KIDS[0]).catch((e) => `lỗi: ${e.message.split('\n')[0].slice(0, 100)}`);
      await sleep(3000);
      return `${r} / ${dongBo}`;
    };
    const writes = () => server.log.splice(0).filter((l) => !/^GET .* 200$/.test(l)).slice(-5);
    say('6-id', { id, mayChuLucDau: onServer() });
    // Máy hai: trình duyệt mới, mã 0.9.6, nhập ID.
    const DOI_CHUNG = !!process.env.K174_CONTROL; // đối chứng: máy hai chạy bản MỚI từ đầu
    if (DOI_CHUNG) server.live = 'N';
    say('6-may2-ma', DOI_CHUNG ? 'ĐỐI CHỨNG: bản mới' : 'bản 0.9.6');
    const m2 = await device();
    const p2 = await start(m2);
    await login(p2);
    await shot(p2, '6_may-hai_0.9.6_sau-nhap-id');
    say('6a-may2-nhapID', { ban: await version(p2), be: await kids(p2) });
    // Máy một lên bản mới.
    server.live = 'N';
    await m1.ctx.close();
    const m1b = await device(m1.profile);
    p1 = await start(m1b);
    await sleep(5000);
    await shot(p1, '6_may-mot_sau-nang');
    say('6b-may1-moLai', { ban: await version(p1), ...(await view(p1)) });
    writes();
    say('6b-may1-ghi', { lenh: await ghi(p1, 1000), be: await kids(p1), mayChu: onServer(), api: writes(), ...(await view(p1)) });
    await shot(p1, '6_may-mot_da-mat-phien');
    // Bé nhập lại ID trên máy một (bản mới) rồi chơi tiếp.
    await p1.reload();
    await ready(p1);
    await sleep(2500);
    if (await p1.getByTestId('splash-start').isVisible().catch(() => false)) await p1.getByTestId('splash-start').click();
    await login(p1).catch((e) => say('6c-nhapLai-loi', e.message.split('\n')[0]));
    say('6c-may1-nhapLaiID', { be: await kids(p1), mayChu: onServer() });
    await shot(p1, '6_may-mot_nhap-lai-id');
    writes();
    say('6c-may1-ghi', { lenh: await ghi(p1, 1000), be: await kids(p1), mayChu: onServer(), api: writes() });
    // Máy hai vẫn chạy mã 0.9.6 (tab mở sẵn) chơi tiếp.
    await shot(p2, '6_may-hai_0.9.6_truoc-khi-ghi');
    say('6d-may2-ghi', { ban: await version(p2), lenh: await ghi(p2, 1), be: await kids(p2), mayChu: onServer(), api: writes(), ...(await view(p2)) });
    await shot(p2, '6_may-hai_0.9.6_sau-khi-may-mot-doi');
    // Máy hai (vẫn mã 0.9.6) nhập lại ID: đọc bản lưu số bản mới.
    server.live = 'N';
    await ui(p2, () => window.__mca.app.store.set({ screen: 'title' })).catch(() => {});
    await sleep(1500);
    await login(p2).catch((e) => say('6e-nhapLai-loi', e.message.split('\n')[0]));
    await shot(p2, '6_may-hai_0.9.6_nhap-lai-id');
    await sleep(6000);
    await shot(p2, '6_may-hai_0.9.6_bi-tu-choi-sau-14s');
    say('6e-may2-0.9.6-nhapLaiID', { ban: await version(p2), be: await kids(p2), mayChu: onServer(), api: writes(), ...(await view(p2)) });
    say('6e-may2-ghi', { lenh: await ghi(p2, 5), be: await kids(p2), mayChu: onServer(), api: writes() });
    // Máy hai đóng mở lại → lên bản mới.
    await m2.ctx.close();
    const m2b = await device(m2.profile);
    const q = await start(m2b);
    await sleep(8000);
    await shot(q, '6_may-hai_mo-lai');
    say('6f-may2-moLai', { ban: await version(q), be: await kids(q), mayChu: onServer(), ...(await view(q)), loi: [...m1b.errors, ...m2b.errors].slice(0, 5) });
    // Máy hai (đã lên bản mới) nhập lại ID: nhận bản nào?
    await q.reload();
    await ready(q);
    await sleep(2500);
    if (await q.getByTestId('splash-start').isVisible().catch(() => false)) await q.getByTestId('splash-start').click({ timeout: 8000 }).catch(() => {});
    await login(q).catch((e) => say('6h-nhapLai-loi', e.message.split('\n')[0]));
    await shot(q, '6_may-hai_ban-moi_nhap-lai-id');
    say('6h-may2-banMoi-nhapLaiID', { be: await kids(q), mayChu: onServer() });
    // Máy một (đang giữ phần chơi thêm) nhập lại ID: phần đó còn không?
    const truocKhiNhap = await kids(p1);
    await p1.reload();
    await ready(p1);
    await sleep(2500);
    if (await p1.getByTestId('splash-start').isVisible().catch(() => false)) await p1.getByTestId('splash-start').click({ timeout: 8000 }).catch(() => {});
    await login(p1).catch((e) => say('6g-nhapLai-loi', e.message.split('\n')[0]));
    await shot(p1, '6_may-mot_cuoi');
    say('6g-may1-cuoi', { truocKhiNhap, sauKhiNhap: await kids(p1), mayChu: onServer() });
    await m2b.ctx.close();
    await m1b.ctx.close();
    rmSync(kho, { recursive: true, force: true });
    cpSync(truocKho, kho, { recursive: true });
  },
};

let code = 0;
for (const s of process.argv.slice(2)) {
  try {
    await steps[s]();
  } catch (e) {
    code = 1;
    say(`LOI-${s}`, e.stack.split('\n').slice(0, 6).join(' | '));
  }
}
stop();
process.exit(code);
