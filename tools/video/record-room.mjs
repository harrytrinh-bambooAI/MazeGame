// Quay RIÊNG cảnh phòng xoay (Thành Cổ): màn 3 người (LAN) không sinh phòng xoay (bộ trang trí gear_citadel chỉ chạy khi ctx.inner === 5,
// màn nhiều người có lối rộng hơn) nên chỉ màn 1 người có `rroom`. Ba trình duyệt mỗi bạn một ván 1 người trên CÙNG màn (cùng id → cùng bản đồ),
// ba nghề Bơ/Sữa/Kem, dịch tới sát cần gạt (teleport) rồi Bơ bấm E. Ra <OUT>/raw/<vùng>/markers-room.json + room-<bo|sua|kem>.webm.
// Dùng: BASE=http://localhost:5221 node tools/video/record-room.mjs gear_citadel
import fs from 'node:fs';
import path from 'node:path';
import { openParty, register, BASE, HEROES } from './lib.mjs';
import { ctxClose } from './record-party.mjs';

const OUT = process.env.OUT || '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/regions-v1.01';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const region = process.argv[2] || 'gear_citadel';
const level = `gen:${region}:vid01`;
const dir = path.join(OUT, 'raw', region);
fs.mkdirSync(dir, { recursive: true });
const tmpBase = path.join(dir, '_room');
const { relay, browser, players, t0 } = await openParty({ outDir: tmpBase });
const markers = [];
const mk = (type, note = '', focus) => { markers.push({ t: Date.now() - t0, type, note, ...(focus ? { focus } : {}) }); console.log(`  [${region}/room] +${((Date.now() - t0) / 1000).toFixed(1)}s ${type} ${note}`); };
const problems = [];
try {
  for (const p of players) await register(p);
  for (const p of players) await p.page.evaluate(() => {
    window.__vidScr = (wx, wy) => { const m = window.__mca.maze(); const cam = m.cameras.main; const g = window.__mca.game; const wv = cam.worldView; const r = g.canvas.getBoundingClientRect(); const k = r.width / g.scale.gameSize.width; return { x: r.left + (((wx - wv.x) / wv.width) * cam.width + cam.x) * k, y: r.top + (((wy - wv.y) / wv.height) * cam.height + cam.y) * k, s: (k * cam.width) / wv.width }; };
  });
  // chơi bằng chính nhân vật đã đăng ký (cấp 50, đủ chiêu và tầm nhìn như ở các video LAN), không dùng load() (tạo nhân vật cấp 1, màn tối)
  await Promise.all(players.map((p) => p.page.evaluate(async (l) => {
    const a = window.__mca.app; const before = window.__mca.maze()?.world ?? null;
    a.nextRunSeed = 'vid';
    await a.play(a.store.get().charId, l);
    for (let i = 0; i < 600; i++) { const m = window.__mca.maze(); if (m && m.world !== before) return true; await new Promise((r) => setTimeout(r, 50)); }
    return false;
  }, level)));
  for (const p of players) await p.page.evaluate(() => window.__mca.god(true));
  const dump = await players[0].page.evaluate(() => window.__mca.mapDump());
  const levers = dump.spawns.filter((s) => s.kind === 'rlever');
  const floor = (x, y) => dump.rows[y]?.[x] === '.' || dump.rows[y]?.[x] === 's';
  // cần gạt chính (nhóm mở rương): lấy cần đầu tiên có ô sàn kề
  const lv = levers[0];
  if (!lv) throw new Error('màn 1 người cũng không có rlever');
  const near = [];
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const d = Math.hypot(dx, dy); if (d >= 1 && floor(lv.tx + dx, lv.ty + dy)) near.push([lv.tx + dx, lv.ty + dy, d]); }
  near.sort((a, b) => a[2] - b[2]);
  const tiles = near.slice(0, 3);
  for (let i = 0; i < 3; i++) await players[i].page.evaluate(([x, y]) => window.__mca.teleport(x, y), tiles[i]);
  await sleep(1500);
  // camera đuổi theo bằng nội suy rất chậm khi máy tải: đặt thẳng vào anh hùng
  for (const p of players) await p.page.evaluate(() => { const m = window.__mca.maze(); const h = m.world.hero; m.cameras.main.centerOn(h.pos.x, h.pos.y); });
  await sleep(800);
  let f = null;
  for (let i = 0; i < 10; i++) { f = await players[0].page.evaluate(([x, y]) => window.__vidScr(x, y), [lv.x, lv.y]); await sleep(500); }
  const r = Math.round(Math.min(210, Math.max(70, f.s * 64 * 0.7)));
  const focus = { key: 'bo', x: Math.round(f.x), y: Math.round(f.y), r };
  if (!(focus.x - r > 0 && focus.x + r < 1280 && focus.y - r > 0 && focus.y + r < 600)) problems.push('cần gạt ngoài vùng nhìn: ' + JSON.stringify(focus));
  mk('start', level);
  mk('mechanic:rotating_room', `rlever ${lv.tx},${lv.ty} (màn 1 người)`, focus);
  await sleep(1500);
  await players[0].page.evaluate(() => window.__mca.autoplay(false));
  for (let i = 0; i < 2; i++) {
    await players[0].page.evaluate(() => window.__mca.setInput({ mx: 0, my: 0, attack: false, interact: true }));
    await sleep(200);
    await players[0].page.evaluate(() => window.__mca.setInput(null));
    await sleep(900);
  }
  await sleep(4500); // đĩa xoay một phần tư vòng
  mk('end');
  await ctxClose(players, dir, 'room', tmpBase);
  fs.writeFileSync(path.join(dir, 'markers-room.json'), JSON.stringify({ region, kind: 'room', level, solo: true, reached: true, skips: 0, problems, markers, offsets: Object.fromEntries(players.map((p) => [p.key, p.offset])), files: Object.fromEntries(players.map((p) => [p.key, `room-${p.key}.webm`])) }, null, 1));
  console.log('xong', JSON.stringify(problems));
} catch (e) {
  console.log('LỖI', e);
  await ctxClose(players, dir, 'room', tmpBase).catch(() => {});
} finally {
  await browser.close().catch(() => {});
  await relay.close().catch(() => {});
}
