// Dàn cảnh cơ chế vùng cho video (VID-02: dùng hook test `partyMove` dịch đội tới sát vật thể rồi tương tác). Không sửa src/.
// Mỗi cảnh phát MỐC THẬT: thời điểm + toạ độ màn hình (1280x720 của trình duyệt Bơ/Sữa/Kem) của đúng vật thể đang nói tới
// → build-region.py vẽ vòng sáng + mũi tên đúng chỗ. Phiên bản: v1.01 · 2026-12-25
import fs from 'node:fs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const KEYS = ['bo', 'sua', 'kem'];

/** Đổi toạ độ thế giới (px) sang toạ độ trang (px) trong trình duyệt của người chơi: camera Phaser + tỉ lệ canvas. */
const SCR = () => {
  window.__vidScr = (wx, wy) => {
    const m = window.__mca.maze(); const cam = m.cameras.main; const g = window.__mca.game;
    const wv = cam.worldView; const r = g.canvas.getBoundingClientRect(); const k = r.width / g.scale.gameSize.width;
    const sx = ((wx - wv.x) / wv.width) * cam.width + cam.x, sy = ((wy - wv.y) / wv.height) * cam.height + cam.y;
    return { x: r.left + sx * k, y: r.top + sy * k, s: (k * cam.width) / wv.width };
  };
};

export function createStage(env) {
  const { players, A, mk, probeDir } = env;
  const rest = players.slice(1);
  const ev = (p, fn, arg) => p.page.evaluate(fn, arg);
  const dumpP = () => ev(A, () => window.__mca.mapDump());
  let dump = null;
  const S = {
    async init() { for (const p of players) await p.page.evaluate(SCR); dump = await dumpP(); const c = {}; for (const q of dump.spawns) c[q.kind] = (c[q.kind] ?? 0) + 1; console.log('  spawns:', JSON.stringify(c), 'level', dump.level); return dump; },
    dump: () => dump,
    spawns: (kind) => dump.spawns.filter((s) => s.kind === kind),
    /** Ô sàn đi được gần (tx,ty) nhất, cách ≥ minD ô. */
    floorNear(tx, ty, n, minD = 1, avoid = []) {
      const ok = (x, y) => { const c = dump.rows[y]?.[x]; return c === '.' || c === 's'; };
      const c = [];
      for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy), x = tx + dx, y = ty + dy;
        if (d < minD - 1e-6 || !ok(x, y) || avoid.some((a) => a[0] === x && a[1] === y)) continue;
        c.push([x, y, d]);
      }
      c.sort((a, b) => a[2] - b[2]);
      return c.slice(0, n).map((q) => [q[0], q[1]]);
    },
    /** Cả đội tới sát (tx,ty): mỗi bạn một ô riêng. `first` = ô cho Bơ (nếu có). */
    async moveTeam(tx, ty, { minD = 1, first = null } = {}) {
      const t = S.floorNear(tx, ty, 3, minD);
      if (first) t.unshift(first);
      await ev(A, (ts) => { const w = window.__mca.maze().world; for (const h of w.heroes) if (h.state === 'down') h.hp = h.maxHp; ts.forEach((q, i) => window.__mca.partyMove(i, q[0], q[1])); }, t.slice(0, 3));
      await sleep(500);
      // camera đuổi theo bằng nội suy: khi máy tải (khung hình thưa) rất chậm → đặt thẳng vào anh hùng của máy đó
      for (const p of players) await p.page.evaluate(() => { const m = window.__mca.maze(); const v = window.__mca.party(); const h = m?.world.heroes[v ? v.seat : 0]; if (h) m.cameras.main.centerOn(h.pos.x, h.pos.y); }).catch(() => {});
      await sleep(1100);
      return t;
    },
    /** v1.02: Bơ đứng cách vật `boMin` ô (vật nằm gần giữa khung Bơ), Sữa/Kem cách ≥ `oMin` ô và cách nhau ≥ 1,5 ô → không ai che vật được khoanh. */
    async moveTeamSpread(tx, ty, { boMin = 1.3, oMin = 2.8 } = {}) {
      const b = S.floorNear(tx, ty, 1, boMin)[0];
      const cand = S.floorNear(tx, ty, 80, oMin).filter((c) => Math.hypot(c[0] - b[0], c[1] - b[1]) >= 1.5);
      const o = [];
      for (const c of cand) { if (o.length < 2 && o.every((q) => Math.hypot(q[0] - c[0], q[1] - c[1]) >= 1.5)) o.push(c); }
      const t = [b, ...o];
      await ev(A, (ts) => { const w = window.__mca.maze().world; for (const h of w.heroes) if (h.state === 'down') h.hp = h.maxHp; ts.forEach((q, i) => window.__mca.partyMove(i, q[0], q[1])); }, t);
      await sleep(500);
      for (const p of players) await p.page.evaluate(() => { const m = window.__mca.maze(); const v = window.__mca.party(); const h = m?.world.heroes[v ? v.seat : 0]; if (h) m.cameras.main.centerOn(h.pos.x, h.pos.y); }).catch(() => {});
      await sleep(1300);
      return t;
    },
    /** v1.02: camera của Bơ đặt thẳng vào điểm thế giới (wx,wy) và thôi bám anh hùng → vật được khoanh nằm đúng giữa khung. */
    async cameraOn(wx, wy) { await ev(A, ([x, y]) => { const c = window.__mca.maze().cameras.main; c.stopFollow(); c.centerOn(x, y); }, [wx, wy]); await sleep(900); },
    /** Ảnh trong scene có tên khung chứa `name` (toạ độ thế giới + hiện/ẩn) — để khoanh đúng thứ người chơi THẤY. */
    imgs(name) { return ev(A, (nm) => { const m = window.__mca.maze(); return m.children.list.filter((c) => String(c.frame?.name ?? '').includes(nm)).map((c) => ({ f: c.frame.name, x: Math.round(c.x), y: Math.round(c.y), v: c.visible, a: c.alpha, w: Math.round(c.displayWidth) })); }, name); },
    /** Độ sâu của ô (tx,ty) so với mép bản đồ (ô): vật sát mép thì camera bị kẹp và vật nằm sát mép khung. */
    edgeDepth(tx, ty) { const R = dump.rows; return Math.min(tx, R[0].length - 1 - tx, ty, R.length - 1 - ty); },
    /** Toạ độ màn hình (trình duyệt `key`) của điểm thế giới (wx,wy); r = bán kính khoanh (px màn hình). */
    async focus(key, wx, wy, tiles = 1.3) {
      const p = players[KEYS.indexOf(key)];
      const f = await ev(p, ([x, y]) => window.__vidScr(x, y), [wx, wy]);
      const r = Math.min(210, Math.max(60, f.s * 32 * tiles));
      // onScreen = nằm trong khung Bơ VÀ không bị thẻ chữ (chiếm ~ nửa dưới) che: pane y + r < 600
      return { key, x: Math.round(f.x), y: Math.round(f.y), r: Math.round(r), onScreen: f.x - r > 0 && f.x + r < 1280 && f.y - r > 0 && f.y + r < 600 };
    },
    /** Chờ camera ổn định (không còn trượt) rồi mới lấy toạ độ; tối đa ~6 s. */
    async focusStable(key, wx, wy, tiles) {
      let prev = null, f = null;
      for (let i = 0; i < 12; i++) {
        f = await S.focus(key, wx, wy, tiles);
        if (prev && Math.abs(f.x - prev.x) < 3 && Math.abs(f.y - prev.y) < 3 && f.onScreen) return f;
        prev = f;
        await sleep(500);
      }
      return f;
    },
    async focusSpawn(sp, tiles) { return S.focusStable('bo', sp.x, sp.y, tiles); },
    async focusHero(seat, tiles = 1.6) {
      const h = await ev(A, (s) => { const q = window.__mca.maze().world.heroes[s]; return { x: q.pos.x, y: q.pos.y }; }, seat);
      return S.focus(KEYS[seat], h.x, h.y, tiles);
    },
    async partyMoveTo(seat, tx, ty) { await ev(A, ([s, x, y]) => window.__mca.partyMove(s, x, y), [seat, tx, ty]); },
    async partyMoveAll(tx, ty) { await ev(A, ([x, y]) => { for (let s = 0; s < 3; s++) window.__mca.partyMove(s, x, y); }, [tx, ty]); },
    /** Host bấm E một nhịp (Bơ). */
    async pressE(n = 1, gap = 500) {
      await ev(A, () => window.__mca.autoplay(false));
      for (let i = 0; i < n; i++) {
        await ev(A, () => window.__mca.setInput({ mx: 0, my: 0, attack: false, interact: true }));
        await sleep(200);
        await ev(A, () => window.__mca.setInput(null));
        await sleep(gap);
      }
    },
    /** Khung chữ nhật (toạ độ trang) của phần tử DOM trên trình duyệt Bơ; scroll tới nếu cần. */
    async rectOf(selector, { scroll = false, maxH = 330 } = {}) {
      return A.page.evaluate(([sel, sc, mh]) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        if (sc) el.scrollIntoView({ block: 'start' });
        const r = el.getBoundingClientRect();
        const h = Math.min(r.height, mh);
        return { rect: [Math.max(0, Math.round(r.left)), Math.max(0, Math.round(r.top)), Math.min(1280, Math.round(r.width)), Math.round(h)] };
      }, [selector, scroll, maxH]);
    },
    async shot(name) {
      if (!probeDir) return;
      fs.mkdirSync(probeDir, { recursive: true });
      await A.page.screenshot({ path: `${probeDir}/${name}.png` });
    },
    /** Mốc có khung chữ nhật (giao diện), không cần vẽ vòng. */
    markFree(type, note, focus) { mk(type, note, focus); },
    /** Đặt mốc có toạ độ khoanh; ảnh kiểm tra (khi dò) có vẽ vòng đỏ. */
    async mark(type, note, focus) {
      if (focus && !focus.onScreen) console.log('  !! vật thể NGOÀI màn hình', type, JSON.stringify(focus));
      mk(type, note, focus ? { key: focus.key, x: focus.x, y: focus.y, r: focus.r } : undefined);
      if (probeDir && focus) {
        await A.page.evaluate((f) => { let d = document.getElementById('__vidring'); d?.remove(); d = document.createElement('div'); d.id = '__vidring'; d.style.cssText = `position:fixed;left:${f.x - f.r}px;top:${f.y - f.r}px;width:${f.r * 2}px;height:${f.r * 2}px;border:6px solid red;border-radius:50%;z-index:99999;pointer-events:none`; document.body.appendChild(d); }, focus);
        await S.shot(type.replace(/[^\w]/g, '_'));
        await A.page.evaluate(() => document.getElementById('__vidring')?.remove());
      }
    },
  };
  return S;
}
