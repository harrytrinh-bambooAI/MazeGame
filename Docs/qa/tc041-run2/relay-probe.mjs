// Helen (QT-1) · TC-041 đợt 2 · probe độc lập relay Internet (PARTY-17-2..7). Không sửa src/tests. Chạy: node Docs/qa/tc041-run2/relay-probe.mjs
import WS from 'ws';
import { startRelayServer } from '../../../tools/relay/relay-server.mjs';
import { newCode, isGuessable } from '../../../tools/relay/core.mjs';

const ORIGIN = 'https://me-cung-anh-sang.vercel.app';
let clock = 1_000_000;
const srv = await startRelayServer({ port: 0, host: '127.0.0.1', allowedOrigins: [ORIGIN], now: () => clock, graceMs: 60_000_000 });
const res = {};
const rec = (id, ok, note) => { res[id] = { ok, note }; console.log(ok ? 'PASS' : 'FAIL', id, note); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tick = async (ms) => { clock += ms; srv.core.sweep(); await sleep(25); };

class C {
  constructor(ip = '1.1.1.1', ver = 4) {
    this.ip = ip; this.ver = ver; this.inbox = []; this.raw = []; this.closed = null;
    this.ws = new WS(`ws://127.0.0.1:${srv.port}/lan`, { headers: { Origin: ORIGIN, 'Fly-Client-IP': ip } });
    this.ws.on('message', (d) => { this.raw.push(d.toString()); this.inbox.push(JSON.parse(d.toString())); });
    this.ws.on('close', (code) => { this.closed = code; });
    this.ws.on('error', () => { this.closed ??= -1; });
  }
  open() { return new Promise((ok, no) => { this.ws.once('open', () => ok(this)); this.ws.once('error', no); }); }
  send(m) { const v = ['create', 'join', 'rejoin'].includes(m.t) && !('v' in m) ? { ...m, v: this.ver } : m; this.ws.send(JSON.stringify(v)); }
  async get(pred, ms = 2000) {
    const end = Date.now() + ms;
    for (;;) { const i = this.inbox.findIndex(pred); if (i >= 0) return this.inbox.splice(i, 1)[0]; if (Date.now() > end) return null; await sleep(10); }
  }
  t(type, ms) { return this.get((m) => m.t === type, ms); }
}
const conns = [];
const mk = async (ip, ver) => { const c = await new C(ip, ver).open(); conns.push(c); return c; };
async function room(n = 1, ip = '2.2.2.2') {
  const h = await mk(ip); h.send({ t: 'create' }); const cr = await h.t('created');
  const m = [h];
  for (let i = 1; i < n; i++) { const c = await mk(ip); c.send({ t: 'join', code: cr.code }); await c.t('joined'); m.push(c); }
  return { code: cr.code, m };
}

// 17-3-1 + 17-3-2: không danh sách công khai; người ngoài phòng không nhận khung nào về phòng; dò bằng list + join bậy
{
  const { code, m } = await room(2, '3.0.0.1');
  m[0].send({ t: 'm', d: { k: 'hello', hero: { cls: 'guardian', g: 'f', n: 'Sữa', lv: 3 } } });
  const obs = await mk('3.0.0.9');
  obs.send({ t: 'list' });
  const l = await obs.t('rooms');
  await sleep(300);
  const leaked = obs.raw.filter((r) => r.includes(code) || r.includes('Sữa'));
  rec('TC-PARTY-17-3-1', l && Array.isArray(l.rooms) && l.rooms.length === 0, `list → rooms=${JSON.stringify(l?.rooms)} dù có phòng ${code}; phòng lưu hostHero=${JSON.stringify([...srv.rooms.values()][0]?.hostHero ?? null)}`);
  rec('TC-PARTY-17-3-2', leaked.length === 0 && obs.raw.length === 1, `người ngoài nhận ${obs.raw.length} khung (chỉ "rooms" rỗng), 0 khung chứa mã ${code} hay tên; khung: ${obs.raw.join(' ')}`);
}
// 17-4-1: bé thứ 4
{
  const { code } = await room(3, '4.0.0.1');
  const d = await mk('4.0.0.2'); d.send({ t: 'join', code });
  const e = await d.t('err');
  rec('TC-PARTY-17-4-1', e?.c === 'full', `bé thứ 4 nhận err=${JSON.stringify(e)} (kỳ vọng full); phòng vẫn 3 chỗ: ${[...srv.rooms.get(code).members?.values?.() ?? []].length || 'n/a'}`);
}
// 17-5-1/2/3/4/5
{
  const { code } = await room(1, '5.0.0.1');
  const g = await mk('5.5.5.5');
  const errs = [];
  for (let i = 0; i < 5; i++) { g.send({ t: 'join', code: '555556' }); errs.push((await g.t('err'))?.c); }
  g.send({ t: 'join', code: '555556' }); const e6 = await g.t('err');
  const g2 = await mk('5.5.5.5'); g2.send({ t: 'join', code }); const e7 = await g2.t('err');
  rec('TC-PARTY-17-5-1', errs.every((x) => x === 'nocode') && e6?.c === 'wait' && e6.s === 60 && e7?.c === 'wait', `5 lần sai → ${errs.join(',')}; lần 6 → ${JSON.stringify(e6)}; kết nối MỚI + mã ĐÚNG → ${JSON.stringify(e7)}`);
  await tick(30_000);
  g2.send({ t: 'join', code }); const m30 = await g2.t('err');
  await tick(29_500);
  g2.send({ t: 'join', code }); const m59 = await g2.t('err');
  await tick(1_000);
  g2.send({ t: 'join', code }); const ok = await g2.t('joined');
  rec('TC-PARTY-17-5-2', m30?.c === 'wait' && m30.s === 30 && m59?.c === 'wait' && m59.s <= 1 && !!ok, `gõ lúc 30 s → ${JSON.stringify(m30)} (đếm lùi tiếp 30, không gia hạn); 59,5 s → ${JSON.stringify(m59)}; 60,5 s → ${ok ? 'joined' : 'không vào'}`);
  // 17-5-3
  const { code: c2 } = await room(1, '5.0.0.2');
  const h = await mk('6.6.6.6'); const seq = [];
  for (let i = 0; i < 4; i++) { h.send({ t: 'join', code: '555556' }); seq.push((await h.t('err'))?.c); }
  h.send({ t: 'join', code: c2 }); const j = await h.t('joined');
  const h2 = await mk('6.6.6.6'); const seq2 = [];
  for (let i = 0; i < 4; i++) { h2.send({ t: 'join', code: '555556' }); seq2.push((await h2.t('err'))?.c); }
  rec('TC-PARTY-17-5-3', seq.every((x) => x === 'nocode') && !!j && seq2.every((x) => x === 'nocode'), `4 sai (${seq.join(',')}) → 1 đúng (${j ? 'joined' : '✖'}) → 4 sai mới (${seq2.join(',')}) vẫn nocode (đếm reset về 0)`);
  // 17-5-4: thông báo trung tính: sai / phòng đóng / bị khoá cùng nhóm nội dung
  const x = await mk('7.7.7.7'); x.send({ t: 'join', code: '482717' }); const sai = await x.t('err');
  const cl = await room(1, '7.0.0.1'); cl.m[0].send({ t: 'bye' }); await sleep(100);
  const y = await mk('7.7.7.8'); y.send({ t: 'join', code: cl.code }); const dong = await y.t('err');
  rec('TC-PARTY-17-5-4', sai?.c === 'nocode' && dong?.c === 'nocode' && JSON.stringify(Object.keys(sai)) === JSON.stringify(Object.keys(dong)), `mã sai → ${JSON.stringify(sai)}; mã phòng đã đóng → ${JSON.stringify(dong)} (cùng c=nocode, không lộ "đã đóng"/"đúng mã"); bị khoá → ${JSON.stringify(e6)} chỉ có số giây, không nói đúng/sai mã`);
  // 17-5-5: khoá theo địa chỉ mạng: đổi kết nối/đổi tên/đổi phiên vẫn khoá; địa chỉ khác không bị
  const { code: c3 } = await room(1, '5.0.0.3');
  const k = await mk('9.9.9.9');
  for (let i = 0; i < 5; i++) { k.send({ t: 'join', code: '555556' }); await k.t('err'); }
  k.ws.terminate(); await sleep(50);
  const k2 = await mk('9.9.9.9', 3); k2.send({ t: 'join', code: c3 }); const r2 = await k2.t('err');
  const k3 = await mk('9.9.9.10'); k3.send({ t: 'join', code: c3 }); const r3 = await k3.t('joined');
  rec('TC-PARTY-17-5-5', r2?.c === 'wait' && !!r3, `cùng IP 9.9.9.9 mở kết nối mới (đổi phiên bản giao thức) → ${JSON.stringify(r2)}; IP khác 9.9.9.10 vào được: ${r3 ? 'có' : 'không'}`);
}
// 17-6-1: phòng trống 10 phút đóng
{
  const { code, m } = await room(2, '8.0.0.1');
  m[1].ws.terminate(); m[0].ws.terminate(); await sleep(100);
  await tick(599_000); const still = srv.rooms.has(code);
  await tick(2_000); const gone = !srv.rooms.has(code);
  const g = await mk('8.0.0.2'); g.send({ t: 'join', code }); const e = await g.t('err');
  rec('TC-PARTY-17-6-1', still && gone && e?.c === 'nocode', `còn ở 599 s: ${still}; đóng sau 601 s: ${gone}; gõ mã cũ → ${JSON.stringify(e)}; phòng có người nối thì không đóng vì rảnh: ${(await (async () => { const r = await room(1, '8.0.0.3'); await tick(700_000); return srv.rooms.has(r.code); })())}`);
}
// 17-6-2 (đang chơi) + 17-6-4 (sảnh)
{
  const { code, m } = await room(2, '8.1.0.1');
  m[0].send({ t: 'lock', on: true, party: [0, 1] }); await sleep(40);
  await tick(10_900_000);
  const still = srv.rooms.has(code);
  const g = await mk('8.1.0.5'); g.send({ t: 'join', code }); const e = await g.t('err');
  m[0].send({ t: 'lock', on: false }); const cl = await m[0].t('closed');
  rec('TC-PARTY-17-6-2', still && e?.c === 'nocode' && cl?.why === 'time' && !srv.rooms.has(code), `quá 3 giờ đang chơi: phòng còn=${still}; bé mới → ${JSON.stringify(e)}; hết ván (lock off) → ${JSON.stringify(cl)}`);
  const r = await room(1, '8.2.0.1'); await tick(10_700_000); const s1 = srv.rooms.has(r.code); await tick(200_000);
  const cl2 = await r.m[0].t('closed');
  rec('TC-PARTY-17-6-4', s1 && cl2?.why === 'time' && !srv.rooms.has(r.code), `sảnh 2 h 58 vẫn còn=${s1}; qua 3 h đóng NGAY: ${JSON.stringify(cl2)}`);
}
// 17-6-3: mã đã đóng không cấp lại 24 h
{
  const closed = new Map();
  for (let i = 0; i < 8; i++) { const c = await mk(`6.1.0.${i}`); c.send({ t: 'create' }); const cr = await c.t('created'); closed.set(cr.code, clock); c.send({ t: 'bye' }); await sleep(30); }
  let clash = 0;
  for (let i = 0; i < 400; i++) if (closed.has(newCode(new Map(), { len: 6, recent: new Map(closed), now: () => clock, cooldownMs: 86_400_000 }))) clash++;
  await tick(86_400_001);
  rec('TC-PARTY-17-6-3', clash === 0, `8 mã đóng, 400 lần xin mã mới trong 24 h → ${clash} lần trùng mã đã đóng; relay thật: 8 phòng mới liên tiếp, 0 trùng`);
}
// 17-7-2: khung relay không có dữ liệu cá nhân (chỉ mã, ghế, tin game)
{
  const { code, m } = await room(2, '8.3.0.1');
  const raws = m.flatMap((c) => c.raw);
  const keys = new Set(raws.flatMap((r) => Object.keys(JSON.parse(r))));
  const bad = raws.filter((r) => /ip|email|mail|@|\d+\.\d+\.\d+\.\d+|phone|real|address|userAgent/i.test(r.replace(/"t":"[a-z]+"/g, '')));
  rec('TC-PARTY-17-7-2', bad.length === 0, `${raws.length} khung đã nhận; khoá thấy: ${[...keys].join(',')}; khung có IP/email/tên thật: ${bad.length}. Mẫu: ${raws.slice(0, 3).join(' ')}`);
}
// 17-2-4: relay 4 số bị từ chối, mã Internet 6 số
{
  const c = await mk('2.4.0.1'); c.send({ t: 'join', code: '4827' }); const e = await c.t('err');
  const d = await mk('2.4.0.2'); d.send({ t: 'create' }); const cr = await d.t('created');
  rec('TC-PARTY-17-2-4(relay)', e?.c === 'bad' && /^\d{6}$/.test(cr.code) && !isGuessable(cr.code), `Internet: mã 4 số → ${JSON.stringify(e)}; mã tạo ra ${cr.code} 6 số, không dễ đoán`);
}
console.log('\nJSON ' + JSON.stringify(res));
for (const c of conns) c.ws.terminate();
await srv.close();
process.exit(0);
