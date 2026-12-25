// Quay video đội Bơ / Sữa / Kem chơi chung qua LAN thật (relay tools/lan-server.mjs, cổng ngẫu nhiên), Playwright headless.
// Dùng: BASE=http://localhost:5271 node tools/video/record-party.mjs <village|forest|crystal_mine|mist_swamp|gear_citadel|sun_moon_castle|all> [maze|boss]
// Cần vite dev đang chạy (hook window.__mca chỉ có ở bản dev). Ra: <OUT>/raw/<vùng>/<maze|boss>-<bo|sua|kem>.webm + markers.json.
// Mốc (ms từ lúc tạo trang đầu tiên): start, move, combat, loot, mechanic:<tên>, revive, help, boss, exit, skip. Mỗi video có `offset` riêng (ms).
// Lưu ý: dùng hook test để dịch chuyển / giải cơ chế ở chỗ bot kẹt (ghi mốc `skip`); KHÔNG sửa src/.
import fs from 'node:fs';
import path from 'node:path';
import { openParty, register, BASE, HEROES } from './lib.mjs';
import { createStage } from './stage.mjs';
import { MECH, castNeeded } from './cues.mjs';

const OUT = process.env.OUT || '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/regions-v1.02';
const SCRIPT_DIR = process.env.SCRIPT_DIR || '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/regions-v1.00/script';
const REGIONS = ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const MAZE_CAP_S = Number(process.env.MAZE_CAP_S || 150); // quá giờ này mà chưa ra cổng → tua (dịch chuyển tới cổng)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Mức quay cho từng (vùng, loại màn): id màn gửi cho cả phòng. */
function levelOf(region, kind) {
  if (region === 'village') return 'village';
  return kind === 'boss' ? `boss:${region}` : `gen:${region}:vid01`;
}

export async function recordRun(region, kind, { solo = false } = {}) {
  const dir = path.join(OUT, 'raw', region);
  fs.mkdirSync(dir, { recursive: true });
  const { relay, browser, players, t0 } = await openParty({ outDir: dir, solo });
  const markers = [];
  const log = [];
  // `focus` = vật thể đang được nói tới: {key: bo|sua|kem, x, y, r} theo toạ độ trang 1280x720 của trình duyệt đó (hoặc rect [x,y,w,h]).
  const mk = (type, note = '', focus = undefined, ts = undefined) => {
    const t = (ts ?? Date.now()) - t0;
    markers.push({ t, type, note, ...(focus ? { focus } : {}) });
    console.log(`  [${region}/${kind}] +${(t / 1000).toFixed(1)}s ${type} ${note}${focus ? ' @' + JSON.stringify(focus) : ''}`);
  };
  const [A, ...rest] = players; // A = Bơ (host)
  const ev = (p, fn, arg) => p.page.evaluate(fn, arg);
  let ok = true;
  const problems = [];
  try {
    for (const p of players) await register(p);
    for (const p of players) await p.page.goto(`${BASE}/?res=1&dev&lobby&lan=127.0.0.1:${relay.port}`);
    let level = process.env.SCENE_LEVEL || levelOf(region, kind);
    if (!solo) {
      await A.page.getByTestId('lobby-create').click();
      await A.page.getByTestId('lobby-code').waitFor();
      const code = (await A.page.getByTestId('lobby-code').textContent()).replace(/\D/g, '');
      for (const p of rest) {
        await p.page.getByTestId(`room-card-${code}`).click();
        await p.page.getByTestId('lobby-ready').click();
      }
      await A.page.waitForFunction(() => !document.querySelector('[data-testid=lobby-start]')?.disabled, null, { timeout: 30000 });
      // Sảnh chỉ chọn gen:<vùng>; boss:/village đặt bằng cách thay newMazeId của host (hook test, không sửa src).
      await A.page.evaluate((l) => { window.__mca.app.newMazeId = () => l; }, level);
      await A.page.getByTestId('lobby-start').click();
      for (const p of players) await p.page.waitForFunction((l) => window.__mca?.party()?.net === 'ok' && window.__mca.party().time > 300 && window.__mca.party().level.startsWith(l), level.split('|')[0].slice(0, 12), { timeout: 45000 });
    } else {
      for (const p of players) await p.page.goto(`${BASE}/?res=1&dev`);
      await A.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30000 });
      await ev(A, ([l]) => window.__mca.load(l, 'ranger', 'vid'), [level]);
    }
    mk('start', level);
    // Ghi lại sự kiện sim của host (chiêu, báo đòn boss, boss bị đánh) vào window.__vidEv; `watch()` đổi thành mốc.
    await ev(A, () => {
      const w = window.__mca.maze().world;
      window.__vidEv = [];
      const orig = w.emit.bind(w);
      w.emit = (e) => {
        try {
          const b = w.boss;
          const ts = Date.now();
          if (e.type === 'skillFail') window.__vidEv.push({ k: 'sfail', key: e.key, why: e.reason, seat: e.seat ?? 0, ts });
          if (e.type === 'skillCast') window.__vidEv.push({ k: 'skill', seat: e.seat ?? 0, key: e.key, ts });
          else if (e.type === 'telegraph' && b && b.alive) { const f = window.__vidScr ? window.__vidScr(b.pos.x, b.pos.y) : null; window.__vidEv.push({ k: 'tele', name: String(b.state ?? '') + ':' + String(e.shape?.kind ?? e.shape?.type ?? ''), ts, bs: f ? { x: Math.round(f.x), y: Math.round(f.y), s: f.s, r: b.radius } : null }); }
          else if (e.type === 'bossHit') window.__vidEv.push({ k: 'bhit', seat: e.seat ?? 0, ts });
          else if (/^(keyTaken|doorOpened|lightLit|gateUse|wallShift|cartStop|zoneOn|supplyTaken|chestOpened)$/.test(e.type)) window.__vidEv.push({ k: 'mech', name: e.type, ts })
          else if (e.type === 'bossSlam' || e.type === 'bossSpore' || e.type === 'bossFx') { const f = b && window.__vidScr ? window.__vidScr(b.pos.x, b.pos.y) : null; window.__vidEv.push({ k: 'tele', name: e.type === 'bossFx' ? 'fx_' + e.fx : e.type, ts, bs: f ? { x: Math.round(f.x), y: Math.round(f.y), s: f.s, r: b.radius } : null }); }
        } catch { /* bỏ qua */ }
        return orig(e);
      };
    });
    const info = await ev(A, () => { const m = window.__mca.mapDump(); return { exit: m.spawns.find((s) => s.kind === 'exit'), tile: m.tile, dyn: m.dyn.map((d) => d.ch).join('') }; });
    const exit = info.exit;
    // Cả đội bất tử (video chỉ để xem; không chơi thật) và đội hình bám theo Bơ.
    for (const p of players) await ev(p, () => window.__mca.god(true));
    await sleep(3500); // cảnh mở đầu: 3 bạn đứng ở cổng vào

    // Bơ (host) do bot lái; Sữa và Kem do `follow` lái (bot của client tính theo anh hùng chỗ 0 nên lệch).
    await ev(A, () => window.__mca.autoplay(true));
    let followOn = true;
    const follower = (async () => {
      while (followOn) {
        for (const p of rest) {
          if (!followOn) break;
          await p.page.evaluate(() => {
            const v = window.__mca.party();
            if (!v) return;
            const me = v.heroes[v.seat], lead = v.heroes[0];
            const dx = lead.x - me.x, dy = lead.y - me.y, d = Math.hypot(dx, dy);
            const w = window.__mca.maze()?.world;
            const near = w?.enemies.some((e) => e.alive && Math.hypot(e.pos.x - me.x, e.pos.y - me.y) < 150);
            const stop = d < 100;
            window.__mca.setInput({ mx: stop ? 0 : dx / d, my: stop ? 0 : dy / d, attack: !!near && Math.random() < 0.5, interact: false, skill: near && Math.random() < 0.15 ? (v.seat === 1 ? 'K' : 'L') : null });
          }).catch(() => {});
        }
        await sleep(160);
      }
    })();
    const stopFollow = async () => { followOn = false; await follower; };

    let lastGold = await ev(A, () => window.__mca.state().gold);
    let lastDyn = info.dyn;
    let lastHit = -1e9;
    const lastTele = {};
    const watch = async () => {
      const evs = await ev(A, () => { const o = window.__vidEv ?? []; window.__vidEv = []; return o; }).catch(() => []);
      const now = Date.now() - t0;
      for (const e of evs) {
        const tsE = e.ts ?? Date.now();
        const nowE = tsE - t0;
        if (e.k === 'sfail') console.log('  skillFail', e.seat, e.key, e.why);
        if (e.k === 'mech' && nowE - (lastTele['m:' + e.name] ?? -1e9) > 4000) { lastTele['m:' + e.name] = nowE; mk(`mechanic:${e.name}`, '', undefined, tsE); }
        if (e.k === 'skill') mk(`skill:${HEROES[e.seat]?.clsId ?? e.seat}:${e.key === 'SPACE' ? 'Space' : e.key}`, '', undefined, tsE);
        else if (e.k === 'tele' && nowE - (lastTele[e.name] ?? -1e9) > 1500) {
          lastTele[e.name] = nowE;
          const fb = e.bs && e.bs.x > 60 && e.bs.x < 1220 && e.bs.y > 60 && e.bs.y < 660 ? { key: 'bo', x: e.bs.x, y: e.bs.y, r: Math.round(Math.min(200, Math.max(90, e.bs.r * e.bs.s * 1.3))) } : undefined;
          mk(`boss:telegraph:${e.name}`, '', fb, tsE);
          // Thẻ boss khoanh đúng boss: mốc `boss:card` ở lần báo đòn đầu tiên mà boss đang trong màn hình Bơ.
          if (fb && fb.x > 140 && fb.x < 1140 && fb.y > 110 && fb.y < 500 && !markers.some((m) => m.type === 'boss:card')) mk('boss:card', e.name, fb, tsE); // v1.02: boss cách mép khung ≥ 8% (v1.01: x=90 sát mép)
        }
        else if (e.k === 'bhit' && nowE - lastHit > 2000) { lastHit = nowE; mk('boss:hit', `seat ${e.seat}`, undefined, tsE); }
      }
      // Mốc loot (vàng tăng) và cơ chế (ô cơ chế đổi).
      const g = await ev(A, () => window.__mca.state().gold).catch(() => lastGold);
      if (g > lastGold) mk('loot', `gold ${lastGold}->${g}`);
      lastGold = g;
      const dyn = await ev(A, () => window.__mca.mapDump()?.dyn.map((d) => d.ch).join('') ?? '').catch(() => lastDyn);
      if (dyn !== lastDyn && lastDyn) {
        const kinds = await ev(A, () => { const d = window.__mca.mapDump().dyn; return [...new Set(d.map((x) => x.kind))]; });
        // Tên cơ chế = loại ô có ký tự đổi.
        const names = await ev(A, ([prev]) => { const d = window.__mca.mapDump().dyn; return [...new Set(d.filter((x, i) => prev[i] !== x.ch).map((x) => x.kind))]; }, [lastDyn]);
        mk(`mechanic:${(names[0] || kinds[0] || 'unknown')}`);
      }
      lastDyn = dyn;
    };

    const screen = () => ev(A, () => window.__mca.state().screen).catch(() => 'gone');
    const hero0 = () => ev(A, () => { const h = window.__mca.party()?.heroes[0]; return h ? [h.x, h.y] : null; }).catch(() => null);
    // Bảng thưởng boss (src/ui/bossPick.tsx, "1/3 2/3 3/3") chặn màn chơi tới khi bấm một thẻ rồi ✅ (boss-pick-ok) — ở cả 3 máy.
    const dismissPicks = async () => {
      for (let i = 0; i < 12; i++) {
        let seen = 0;
        for (const p of players) {
          const n = await p.page.locator('[data-testid^="boss-pick-"]').count().catch(() => 0);
          seen += n;
          if (!n) continue;
          await p.page.locator('[data-testid^="boss-pick-"]:not([data-testid="boss-pick-ok"])').first().click({ timeout: 2000 }).catch(() => {});
          await p.page.getByTestId('boss-pick-ok').click({ timeout: 2000 }).catch(() => {});
        }
        if (!seen && i > 2) break;
        await sleep(700);
      }
    };
    const gotoExit = async (why) => {
      if (!exit) { mk('skip', why + ' (Làng không có cổng ra: bỏ qua)'); return; }
      mk('skip', why);
      for (let attempt = 0; attempt < Number(process.env.EXIT_TRIES || 4); attempt++) {
        // Cả đội: đủ chìa, dịch tới ô cổng ra (hook test).
        await ev(A, ([tx, ty]) => {
          const w = window.__mca.maze().world;
          for (const h of w.heroes) { h.keys = Math.max(h.keys, 9); if (h.state === 'down') h.hp = h.maxHp; }
          for (let s = 0; s < w.heroes.length; s++) window.__mca.partyMove(s, tx, ty);
        }, [exit.tx, exit.ty]);
        await sleep(700);
        // Thoát màn cần bấm E ở cổng: host bấm tương tác (bot tắt một nhịp).
        await ev(A, () => { window.__mca.autoplay(false); });
        for (let i = 0; i < 3; i++) {
          await ev(A, () => window.__mca.setInput({ mx: 0, my: 0, attack: false, interact: true }));
          await sleep(200);
          await ev(A, () => window.__mca.setInput(null));
          await sleep(400);
        }
        await dismissPicks();
        await ev(A, () => { window.__mca.autoplay(false); });
        for (let i = 0; i < 2; i++) {
          await ev(A, () => window.__mca.setInput({ mx: 0, my: 0, attack: false, interact: true }));
          await sleep(200);
          await ev(A, () => window.__mca.setInput(null));
          await sleep(400);
        }
        if ((await screen()) !== 'playing') return;
        const dbg = await ev(A, () => { const v = window.__mca.party(); return v?.heroes.map((h) => [h.x >> 6, h.y >> 6, h.state].join(',')); });
        console.log('  exit retry', attempt, JSON.stringify(dbg), 'exit', exit.tx, exit.ty);
      }
      await ev(A, () => window.__mca.autoplay(true));
    };

    // ---- Dàn cảnh (VID-02): mỗi mốc cơ chế do dàn cảnh thật, có toạ độ vật thể để vòng sáng khoanh đúng ----
    const S = createStage({ players, A, mk, probeDir: process.env.PROBE_DIR ? path.join(process.env.PROBE_DIR, region) : null });
    await S.init();
    // Làng quay qua sảnh LAN không đặt cờ inVillage → đóng menu (cửa hàng, bản đồ, bộ sưu tập) sẽ về màn chính. Đặt cờ để đóng menu thì quay lại Làng.
    if (region === 'village' && level === 'village') await ev(A, () => window.__mca.app.store.set({ inVillage: true }));
    const script = JSON.parse(fs.readFileSync(path.join(SCRIPT_DIR, region + '.json'), 'utf8'));
    const keyCard = (cls, key) => `skill:${cls}:${key === 'SPACE' ? 'Space' : key}:card`;
    const castSkill = async (seat, key) => {
      await ev(A, () => { for (const h of window.__mca.maze().world.heroes) { h.mana = h.maxMana ?? 999; h.cooldownUntil = {}; } });
      const p = players[seat];
      // v1.02: camera đặt thẳng vào anh hùng của từng máy TRƯỚC khi ra chiêu → anh hùng nằm giữa khung lúc khoanh (v1.01: camera nội suy chậm, Kem lệch xuống y=735)
      for (const q of players) await q.page.evaluate(() => { const m = window.__mca.maze(); const v = window.__mca.party(); const h = m?.world.heroes[v ? v.seat : 0]; if (h) m.cameras.main.centerOn(h.pos.x, h.pos.y); }).catch(() => {});
      await sleep(1300);
      await p.page.evaluate((k) => window.__mca.setInput({ mx: 0, my: 0, attack: false, interact: false, skill: k }), key).catch(() => {});
      let hit = null;
      for (let i = 0; i < 25 && !hit; i++) {
        await sleep(100);
        const evs = await ev(A, () => window.__vidEv ?? []);
        hit = evs.find((e) => (e.k === 'skill' && e.seat === seat && e.key === key) || (e.k === 'sfail' && e.seat === seat && e.key === key)) ?? null;
      }
      await p.page.evaluate(() => window.__mca.setInput(null)).catch(() => {});
      if (!hit) { problems.push(`chiêu ${HEROES[seat].clsId} ${key}: không có sự kiện`); return false; }
      if (hit.k === 'sfail') { problems.push(`chiêu ${HEROES[seat].clsId} ${key} thất bại: ${hit.why}`); return false; }
      const f = await S.focusHero(seat, 1.6);
      mk(keyCard(HEROES[seat].clsId, key), '', f, hit.ts);
      await watch();
      return true;
    };
    const cueDone = {};
    const builtin = {
      combat: async () => {
        mk('combat');
        await ev(A, () => window.__mca.partyKill());
        await sleep(2500);
      },
      skills: async () => {
        // ép bấm đúng phím chiêu mà thẻ dừng nói tới (K / L / Space), từng bạn một, kèm quái gần để chiêu có chỗ tác dụng
        for (const { cls, key } of castNeeded(script)) {
          const seat = HEROES.findIndex((h) => h.clsId === cls);
          if (seat < 0) continue;
          await ev(A, () => window.__mca.partyKill());
          await sleep(900);
          for (let k = 0; k < 2; k++) if (await castSkill(seat, key)) break;
          await sleep(1800);
        }
      },
      revive: async () => {
        await ev(A, () => { window.__mca.autoplay(false); window.__mca.setInput(null); window.__mca.partyGather(); });
        await sleep(600);
        await ev(A, () => window.__mca.partyDown(1));
        mk('revive', 'Sữa ngã, Kem giữ E');
        const kem = rest[1];
        for (let i = 0; i < 30; i++) {
          const st = await ev(A, () => window.__mca.party().heroes[1].state);
          if (st !== 'down') break;
          await kem.page.evaluate(() => {
            const v = window.__mca.party(); const me = v.heroes[2], t = v.heroes[1];
            const dx = t.x - me.x, dy = t.y - me.y, d = Math.hypot(dx, dy);
            window.__mca.setInput({ mx: d > 40 ? dx / d : 0, my: d > 40 ? dy / d : 0, attack: false, interact: false, revive: d <= 60 });
          }).catch(() => {});
          await sleep(200);
        }
        await kem.page.evaluate(() => window.__mca.setInput(null)).catch(() => {});
        await sleep(800);
      },
      help: async () => {
        await ev(A, () => { window.__mca.partyGather(); window.__mca.partyHurt(1, 0.6); });
        mk('help', 'Kem đưa bình cho Sữa');
        await sleep(400);
        await rest[1].page.keyboard.down('f'); await sleep(150); await rest[1].page.keyboard.up('f');
        await sleep(2500);
      },
    };
    const uiCtx = (await import('./ui-cues.mjs')).makeUi({ S, A, players, mk, sleep, ev, problems });
    const runOne = async (cue) => {
      if (cue.startsWith('cast:')) { // cast:<nghề>:<phím> — cảnh quay riêng một chiêu (v1.02)
        const [, cls, key] = cue.split(':');
        const seat = HEROES.findIndex((h) => h.clsId === cls);
        await ev(A, () => window.__mca.partyKill());
        await sleep(900);
        for (let k = 0; k < 3; k++) if (await castSkill(seat, key)) return true;
        return false;
      }
      if (builtin[cue]) { await builtin[cue](); return true; }
      const h = MECH[cue + '@' + region] ?? MECH[cue];
      if (!h) return false;
      await ev(A, () => window.__mca.partyCalm()).catch(() => {});
      const ok = await h(S, uiCtx);
      for (const p of players) await p.page.evaluate(() => window.__mca.setInput(null)).catch(() => {});
      if (!ok) problems.push(`không dàn được cảnh ${cue} (màn quay không có vật đó)`);
      return ok;
    };
    if (process.env.STAGE_ONLY) {
      for (const cue of process.env.STAGE_ONLY.split(',')) {
        console.log('== STAGE', cue);
        await stopFollow();
        await ev(A, () => { window.__mca.autoplay(false); window.__mca.setInput(null); });
        await runOne(cue).catch((e) => console.log('LỖI cue', cue, String(e).slice(0, 300)));
        await watch();
      }
      followOn = false;
      if (process.env.SCENE_NAME) { // v1.02: cảnh quay riêng (scene) — lưu webm + markers-<tên>.json cho build-region.py
        await sleep(1500);
        mk('end');
        const sn = process.env.SCENE_NAME;
        await ctxClose(players, dir, sn);
        fs.writeFileSync(path.join(dir, `markers-${sn}.json`), JSON.stringify({ region, kind: sn, level, solo, reached: true, skips: 0, problems, markers, offsets: Object.fromEntries(players.map((p) => [p.key, p.offset])), files: Object.fromEntries(players.map((p) => [p.key, `${sn}-${p.key}.webm`])) }, null, 1));
        return { region, kind: sn, level, problems };
      }
      return { region, kind, stageOnly: true, problems, markers: markers.filter((m) => m.focus || /^(mechanic|skill|boss:card)/.test(m.type)) };
    }

    if (kind === 'maze') {
      mk('move');
      await sleep(7000);
      await watch();
      await stopFollow();
      await ev(A, () => { window.__mca.autoplay(false); window.__mca.setInput(null); });
      const cues = script.segments.map((x) => x.cue).filter((c) => c !== 'start' && c !== 'move');
      // thẻ pause kiểu cơ chế / skin không có đoạn lời riêng (vd skin ở Làng) cũng được dàn cảnh
      for (const pz of script.pauses ?? []) if (/^mechanic:/.test(pz.cue) && !cues.includes(pz.cue)) cues.push(pz.cue);
      const order = [...cues];
      if (!order.includes('combat')) order.push('combat');
      // chiêu ngay sau cảnh giao chiến (quái còn ở gần)
      const ci = order.indexOf('combat');
      order.splice(ci + 1, 0, 'skills');
      for (const cue of order) {
        if (cue === 'boss' || (cue === 'exit' && region !== 'village') || cue.startsWith('boss')) continue;
        console.log('  -- cue', cue);
        await runOne(cue).catch((e) => problems.push(`cue ${cue}: ${String(e).slice(0, 120)}`));
        await watch();
      }
      for (const p of players) await ev(p, () => window.__mca.god(true));
      followOn = true;
    }
    // Chạy tới cổng ra (hoặc hạ boss).
    if (kind === 'boss') {
      mk('boss', 'vào phòng boss');
      await sleep(4000);
    }
    await ev(A, () => window.__mca.autoplay(true));
    const tStart = Date.now();
    let lastPos = await hero0();
    let lastMove = Date.now();
    let done = false;
    let b1 = false, b2 = false, lastKill = -1e9, killTry = 0, shortT = 0;
    // Làng không có cổng ra / boss: đi dạo một đoạn rồi kết thúc.
    const villageEnd = region === 'village' ? Date.now() + 1500 : 0;
    // follower tạm dừng khi followOn=false (đã dừng ở cảnh maze) → bật lại
    if (!followOn || kind === 'maze') {
      followOn = true;
    }
    const follower2 = kind === 'maze' ? (async () => {
      while (!done) {
        for (const p of rest) {
          await p.page.evaluate(() => {
            const v = window.__mca.party(); if (!v) return;
            const me = v.heroes[v.seat], lead = v.heroes[0];
            const dx = lead.x - me.x, dy = lead.y - me.y, d = Math.hypot(dx, dy);
            const w = window.__mca.maze()?.world;
            const near = w?.enemies.some((e) => e.alive && Math.hypot(e.pos.x - me.x, e.pos.y - me.y) < 150);
            const stop = d < 100;
            window.__mca.setInput({ mx: stop ? 0 : dx / d, my: stop ? 0 : dy / d, attack: !!near && Math.random() < 0.5, interact: false, skill: near && Math.random() < 0.15 ? (v.seat === 1 ? 'K' : 'L') : null });
          }).catch(() => {});
        }
        await sleep(160);
      }
    })() : null;
    while (!done) {
      await sleep(1500);
      await watch();
      const s = await screen();
      const el = (Date.now() - tStart) / 1000;
      if (region === 'village' && Date.now() > villageEnd) {
        done = true; break;
      }
      if (s !== 'playing') { mk('exit', `screen=${s}`); done = true; break; }
      if (kind === 'boss') {
        const b = await ev(A, () => { const w = window.__mca.maze()?.world; return w?.boss ? { hp: w.boss.hp, max: w.boss.maxHp, alive: w.boss.alive, inv: w.boss.invulnerable } : null; });
        // BOSS_SHORT=1: chỉ cần cảnh báo đòn đầu tiên (mốc boss:card) — quay ngắn thay vì cả trận (máy tải: quay dài làm đóng video mất hàng chục phút)
        if (process.env.BOSS_SHORT) {
          const card = markers.find((m) => m.type === 'boss:card');
          if (card && !shortT) shortT = Date.now();
          // boss ngủ / chưa tấn công: tua máu một lần để boss thức rồi ra đòn (ghi mốc skip)
          if (!card && !b1 && el > 45) { b1 = true; await ev(A, () => window.__mca.bossHp(0.6)); mk('skip', 'boss: tua máu 60% để boss ra đòn'); }
          if ((shortT && Date.now() - shortT > 7000) || el > Number(process.env.BOSS_SHORT_CAP_S || 150)) {
            if (!card) problems.push('không thấy báo đòn boss trong khung nhìn Bơ (quay ngắn)');
            mk('skip', 'boss: quay ngắn tới hết cảnh báo đòn đầu, bỏ phần còn lại');
            done = true; break;
          }
        }
        if (!b1 && el > 20 && !process.env.BOSS_SHORT) { b1 = true; await ev(A, () => window.__mca.bossHp(0.6)); mk('skip', 'boss: tua máu 60%'); }
        if (!b2 && el > 40 && !process.env.BOSS_SHORT) { b2 = true; await ev(A, () => window.__mca.bossHp(0.2)); mk('skip', 'boss: tua máu 20%'); }
        if (b && !b.alive) {
          mk('boss', 'boss ngã');
          await sleep(2500); // bảng thưởng hiện sau khi boss ngã một nhịp
          await dismissPicks();
          await gotoExit('ra cổng sau boss'); await sleep(3000);
        }
        if (!process.env.BOSS_SHORT && el > 70 && b?.alive && !b.inv && (el - lastKill > 10)) {
          // Boss có luật riêng (cua cần lộ điểm yếu, nấm cần đèn…): bot không hạ nổi thì hạ bằng lệnh thử khi boss đã thức và hết bất tử.
          lastKill = el;
          // Pha boss đổi ở đòn trúng kế tiếp và đòn bị trần (bossHitCap): đánh liên tiếp vài nhát tới khi boss ngã.
          await ev(A, async () => {
            const w = window.__mca.maze().world;
            for (let i = 0; i < 8 && w.boss?.alive; i++) {
              w.boss.hp = Math.max(1, Math.round(w.boss.maxHp * 0.01));
              w.boss.takeHit(w, 1e12, 0);
              await new Promise((r) => setTimeout(r, 600));
            }
          }).catch(() => null);
          mk('skip', 'boss: hạ bằng lệnh thử (giet boss)');
        }
      } else {
        const pos = await hero0();
        if (pos && lastPos && Math.hypot(pos[0] - lastPos[0], pos[1] - lastPos[1]) < 20) {
          if (Date.now() - lastMove > 20000) { problems.push('bot kẹt 20 s'); await gotoExit('bot kẹt (phòng xoay/đĩa/cầu hỏng)'); lastMove = Date.now(); }
        } else lastMove = Date.now();
        lastPos = pos;
        if (el > MAZE_CAP_S) { await gotoExit(`quá ${MAZE_CAP_S}s`); await sleep(4000); if ((await screen()) === 'playing') { problems.push('dịch tới cổng mà không thoát'); done = true; } }
      }
      if (el > 260) { problems.push('quá 260 s'); done = true; }
    }
    await sleep(5000); // cảnh kết: bảng chiến thắng / khung cuối
    followOn = false;
    const fin = await ev(A, () => window.__mca.party()?.heroes.map((h) => ({ seat: h.seat, hp: h.hp, state: h.state })) ?? null).catch(() => null);
    mk('end', JSON.stringify(fin));
    const reached = markers.some((m) => m.type === 'exit' || (m.type === 'boss' && m.note === 'boss ngã'));
    const skips = markers.filter((m) => m.type === 'skip').length;
    const res = { region, kind, level, solo, reached, skips, problems };
    await ctxClose(players, dir, kind);
    fs.writeFileSync(path.join(dir, `markers-${kind}.json`), JSON.stringify({ ...res, markers, offsets: Object.fromEntries(players.map((p) => [p.key, p.offset])), files: Object.fromEntries(players.map((p) => [p.key, `${kind}-${p.key}.webm`])) }, null, 1));
    return res;
  } catch (e) {
    problems.push(String(e).slice(0, 300));
    console.log('LỖI', region, kind, e);
    fs.writeFileSync(path.join(dir, `markers-${kind}.error.json`), JSON.stringify({ markers, problems }, null, 1));
    await ctxClose(players, dir, kind).catch(() => {});
    return { region, kind, reached: false, problems, error: true };
  } finally {
    await browser.close().catch(() => {});
    await relay.close().catch(() => {});
  }
}

export async function ctxClose(players, dir, kind, tmpBase = dir) {
  // Đóng song song: Playwright ghi xong webm lúc đóng context (máy bận thì mỗi bên mất cả phút).
  await Promise.all(players.map(async (p) => {
    const v = p.page.video();
    const src = v ? await v.path() : null;
    await p.ctx.close();
    if (src) {
      const dst = path.join(dir, `${kind}-${p.key}.webm`);
      for (let i = 0; i < 20 && !fs.existsSync(src); i++) await sleep(500);
      try { fs.copyFileSync(src, dst); } catch (e) { console.log('KHÔNG LƯU ĐƯỢC', dst, String(e).slice(0, 120)); }
    }
    fs.rmSync(path.join(tmpBase, 'tmp-' + p.key), { recursive: true, force: true });
  }));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [which = 'all', kindArg] = process.argv.slice(2);
  const list = which === 'all' ? REGIONS : [which];
  const results = [];
  for (const r of list) {
    const kinds = r === 'village' ? ['maze'] : kindArg ? [kindArg] : ['maze', 'boss'];
    for (const k of kinds) results.push(await recordRun(r, k));
  }
  console.log(JSON.stringify(results, null, 1));
}
