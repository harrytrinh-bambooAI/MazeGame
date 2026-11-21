#!/usr/bin/env node
// Phân tích nhật ký phiên chơi (NDJSON) → báo cáo tiếng Việt. Chạy: npm run log:report -- logs/session-....ndjson [--json]
// Định dạng + danh mục sự kiện: Docs/engineering/LOGGING.md. Không phụ thuộc thư viện nào (chạy được với file xuất từ bản PROD).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Gợi ý khắc phục theo mã WARN / phát hiện. */
export const ADVICE = {
  nan_pos: 'Vị trí NaN: thường do chia cho 0 (vector độ dài 0). Tìm phép chuẩn hóa hướng trong hành vi/skill ở thời điểm ngay trước dòng này; tạm thời kẹp bằng `|| 1` ở mẫu số.',
  nan_value: 'Giá trị NaN trong chỉ số: kiểm công thức chỉ số/sát thương (chia 0, thiếu trường trong JSON dữ liệu).',
  hp_over_max: 'Máu vượt tối đa: hồi máu/khiên không kẹp theo maxHp (xem heroHeal, bình thuốc, Ấn Hồi). Kẹp bằng Math.min(maxHp, …).',
  mana_over_max: 'Mana vượt tối đa: hồi mana/trang bị manaRegen không kẹp.',
  negative_value: 'Giá trị âm: trừ máu/mana không kẹp ≥ 0, hoặc quái/boss hp < 0 mà chưa chết.',
  hero_in_wall: 'Anh hùng nằm trong ô đặc: cửa/cổng đóng đè lên người, dịch chuyển vào tường hoặc va chạm sai. Thử đẩy ra ô trống gần nhất khi cơ chế đóng cửa.',
  enemy_in_wall: 'Quái nằm trong tường: đẩy lùi (knockback) hoặc separate() đẩy quái vào tường. Hạn chế knockback khi ô đích đặc.',
  out_of_map: 'Thực thể ra xa ngoài bản đồ: lỗi dịch chuyển/đẩy lùi/boss lao. Kẹp tọa độ trong lưới sau mỗi bước.',
  hero_stuck: 'Giữ phím di chuyển nhưng không nhúc nhích ≥ N giây: xem ô lân cận (solidNESW) — thường là cửa/cổng không mở, góc hẹp, hoặc cơ chế khóa. Cách vượt: lùi lại/đi hướng khác; trong dev dùng cheat `tp`/DEBUG. Sửa: kiểm điều kiện mở cửa & kích thước bán kính va chạm.',
  proj_stale: 'Đạn tồn tại quá lâu: rangeLeft không giảm (vận tốc 0?) hoặc đạn kẹt trong vật cản. Đảm bảo mọi đạn có rangeLeft giảm theo quãng đường và bị hủy khi chạm tường.',
  dmg_outlier: 'Một đòn trừ hơn 50% máu tối đa: kiểm hệ số sát thương quái/boss (bossScale), đòn nhiều lần trúng cùng lúc (không có thời gian miễn thương), hoặc nhân hệ số 2 lần.',
  dmg_invalid: 'Sát thương NaN/âm: kiểm công thức mitigate và chỉ số atk/def thiếu.',
  bad_vision: 'Bán kính nhìn không hợp lệ (≤ 0/NaN): kiểm cấu hình ngày/đêm (combat.dayNight) và các cơ chế visionMul.',
};

const mmss = (ms) => {
  if (ms === undefined || ms === null || !Number.isFinite(ms)) return '--:--';
  const s = ms / 1000;
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;
};
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '–');
const add = (o, k, n = 1) => void (o[k] = (o[k] ?? 0) + n);
const top = (o, n = 99) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);

/** Đọc NDJSON → { lines: [{ln, ...obj}], bad: [{ln, text}] }. Dòng hỏng không làm hỏng cả báo cáo. */
export function parseNdjson(text) {
  const lines = [];
  const bad = [];
  text.split('\n').forEach((raw, i) => {
    const t = raw.trim();
    if (!t) return;
    try {
      const o = JSON.parse(t);
      if (o && typeof o === 'object' && typeof o.k === 'string') lines.push({ ln: i + 1, ...o });
      else bad.push({ ln: i + 1, text: t.slice(0, 80) });
    } catch {
      bad.push({ ln: i + 1, text: t.slice(0, 80) });
    }
  });
  return { lines, bad };
}

/** Tách theo phiên (mỗi dòng `hdr` mở một phiên). */
export function splitSessions(lines) {
  const out = [];
  let cur = null;
  for (const l of lines) {
    if (l.k === 'hdr') out.push((cur = { hdr: l, lines: [l] }));
    else {
      if (!cur) out.push((cur = { hdr: { k: 'hdr', note: 'thiếu dòng hdr' }, lines: [] }));
      cur.lines.push(l);
    }
  }
  return out;
}

export function analyzeSession(s) {
  const L = s.lines;
  const r = {
    hdr: s.hdr,
    lines: L.length,
    wallMs: L.length ? L[L.length - 1].w : 0,
    levels: [],
    timeline: [],
    dealt: { byVia: {}, byTarget: {}, total: 0, hits: 0 },
    taken: { bySrc: {}, hitsBySrc: {}, total: 0, hits: 0 },
    enemyAtk: {},
    proj: {},
    skills: { casts: {}, fails: {}, minMana: {} },
    deaths: [],
    segments: [],
    stuck: [],
    vision: {},
    perf: { samples: 0, minFps: null, worstP95: 0, worstMax: 0, spikes: 0, slowSteps: 0 },
    cmds: { byType: {}, failures: [], gold: null },
    warns: [],
    errors: [],
    suspects: [],
    counts: {},
  };
  let level = null;
  const hurtsRecent = [];
  let lastMilestone = { t: 0, name: 'vào màn', ln: 1 };
  const enemySt = {};
  let lastEnter = null;
  for (const l of L) {
    add(r.counts, l.k);
    const at = `#${l.ln} ${mmss(l.t)}`;
    switch (l.k) {
      case 'lvl.enter':
        level = { level: l.level, name: l.name, region: l.region, seed: l.seed, res: l.res, resume: l.resume, startLn: l.ln, enterT: l.t ?? 0, endT: null, result: null, sum: null };
        r.levels.push(level);
        lastEnter = l;
        lastMilestone = { t: l.t ?? 0, name: 'vào màn', ln: l.ln };
        r.timeline.push({ at, text: `Vào màn "${l.name ?? l.level}" (seed ${l.seed ?? '?'}, ${l.region ?? ''})` });
        break;
      case 'lvl.world':
        if (level) level.world = l;
        break;
      case 'lvl.sum':
        if (level) {
          level.sum = l;
          level.endT = l.simMs;
        }
        break;
      case 'lvl.exit':
        if (level) level.result = l.result;
        r.timeline.push({ at, text: `Rời màn: ${l.result}` });
        break;
      case 'hit':
        r.dealt.hits++;
        r.dealt.total += l.dmg ?? 0;
        add(r.dealt.byVia, l.via ?? '?', l.dmg ?? 0);
        add(r.dealt.byTarget, l.id ?? '?', l.dmg ?? 0);
        break;
      case 'bhit':
        r.dealt.hits++;
        r.dealt.total += l.dmg ?? 0;
        add(r.dealt.byVia, l.via ?? '?', l.dmg ?? 0);
        add(r.dealt.byTarget, 'boss', l.dmg ?? 0);
        break;
      case 'hero.hurt':
        r.taken.hits++;
        r.taken.total += l.dmg ?? 0;
        add(r.taken.bySrc, l.src ?? '?', l.dmg ?? 0);
        add(r.taken.hitsBySrc, l.src ?? '?');
        hurtsRecent.push(l);
        if (hurtsRecent.length > 6) hurtsRecent.shift();
        if (l.src === 'unknown') r.suspects.push({ at, text: `Anh hùng bị trừ ${l.dmg} máu nhưng không xác định được nguồn (vị trí ${l.x},${l.y}).`, advice: 'Kiểm bẫy/đòn vùng chưa phát telegraph hoặc sự kiện thiếu nguồn.' });
        break;
      case 'hero.hp':
        if (l.cause === 'untracked_damage') r.suspects.push({ at, text: `Máu giảm ${-l.delta} không kèm sự kiện sát thương (bẫy gai/hiệu ứng ngầm?).`, advice: 'Phát sự kiện heroHurt cho mọi nguồn trừ máu để theo dõi được.' });
        break;
      case 'en.atk': {
        const o = (r.enemyAtk[l.id] ??= { attacks: 0, hits: 0, dmg: 0, projFired: 0, projHit: 0, telegraphs: 0 });
        o.attacks++;
        break;
      }
      case 'en.tele':
        if (l.id) (r.enemyAtk[l.id] ??= { attacks: 0, hits: 0, dmg: 0, projFired: 0, projHit: 0, telegraphs: 0 }).telegraphs++;
        break;
      case 'proj.fire': {
        const o = (r.proj[l.owner ?? '?'] ??= { fired: 0, hit: 0, wall: 0, shortLived: 0 });
        o.fired++;
        break;
      }
      case 'proj.end': {
        const o = (r.proj[l.owner ?? '?'] ??= { fired: 0, hit: 0, wall: 0, shortLived: 0 });
        if (l.hitHero) o.hit++;
        else o.wall++;
        if (!l.hitHero && l.ageMs !== undefined && l.ageMs < 120) o.shortLived++;
        break;
      }
      case 'skill':
        add(r.skills.casts, l.id);
        if (l.mana !== undefined) r.skills.minMana[l.id] = Math.min(r.skills.minMana[l.id] ?? Infinity, l.mana);
        break;
      case 'skill.fail':
        add(r.skills.fails, `${l.key}:${l.reason}`);
        break;
      case 'hero.down': {
        const recent = hurtsRecent.filter((h) => (l.t ?? 0) - (h.t ?? 0) <= 6000);
        r.deaths.push({ at, ln: l.ln, t: l.t, pos: [l.x, l.y], lastSrc: l.lastSrc, recent: recent.map((h) => `${h.src}-${h.dmg}`) });
        r.timeline.push({ at, text: `Anh hùng bị hạ (nguồn cuối: ${l.lastSrc || '?'})` });
        break;
      }
      case 'hero.respawn':
        r.timeline.push({ at, text: `Hồi sinh tại (${l.x}, ${l.y})` });
        break;
      case 'hero.unstuck':
        r.stuck.push({ at, ms: l.ms, pos: [l.x, l.y], resolved: true });
        break;
      case 'warn': {
        r.warns.push({ ln: l.ln, t: l.t, code: l.code, data: l });
        if (l.code === 'hero_stuck') r.stuck.push({ at, ms: l.ms, pos: [l.x, l.y], tile: l.tile, solidNESW: l.solidNESW, resolved: false });
        break;
      }
      case 'err':
        r.errors.push({ ln: l.ln, t: l.t, msg: l.msg, kind: l.kind, stack: l.stack });
        break;
      case 'vis': {
        const o = (r.vision[l.phase] ??= { min: Infinity, max: -Infinity, n: 0, firstT: l.t });
        o.min = Math.min(o.min, l.r);
        o.max = Math.max(o.max, l.r);
        o.n++;
        break;
      }
      case 'perf':
        r.perf.samples++;
        r.perf.minFps = r.perf.minFps === null ? l.fps : Math.min(r.perf.minFps, l.fps);
        r.perf.worstP95 = Math.max(r.perf.worstP95, l.p95 ?? 0);
        r.perf.worstMax = Math.max(r.perf.worstMax, l.max ?? 0);
        break;
      case 'perf.spike':
        r.perf.spikes++;
        break;
      case 'perf.step':
        r.perf.slowSteps++;
        break;
      case 'cmd': {
        const o = (r.cmds.byType[l.cmd] ??= { n: 0, fail: 0 });
        o.n++;
        if (!l.ok) {
          o.fail++;
          r.cmds.failures.push({ at, cmd: l.cmd, err: l.err, msg: l.msg });
        }
        break;
      }
      case 'en.st': {
        // Phát hiện quái "rung" (đổi trạng thái quá nhanh).
        const a = (enemySt[l.u] ??= []);
        a.push(l.t ?? 0);
        while (a.length && (l.t ?? 0) - a[0] > 1000) a.shift();
        if (a.length >= 8) {
          r.suspects.push({ at, text: `Quái ${l.id} (#${l.u}) đổi trạng thái ${a.length} lần trong 1 giây (${l.from} → ${l.to}).`, advice: 'Trạng thái nhấp nháy: kiểm điều kiện vào/ra (ngưỡng khoảng cách không có độ trễ).' });
          enemySt[l.u] = [];
        }
        break;
      }
      default:
        break;
    }
    // Mốc cho thống kê thời gian theo đoạn.
    const ms = { safe: 'điểm an toàn', door: l.open ? 'mở cửa' : null, key: 'nhặt chìa', chest: 'mở rương', 'boss.awake': 'boss thức', 'boss.phase': `boss pha ${l.phase}`, 'boss.dead': 'hạ boss', 'quest.done': 'xong nhiệm vụ', exit: l.ok ? 'tới lối thoát' : null, 'hero.down': 'bị hạ' }[l.k];
    if (ms && l.t !== undefined) {
      r.segments.push({ from: lastMilestone.name, to: ms, ms: l.t - lastMilestone.t, at: `#${lastMilestone.ln} → #${l.ln}` });
      lastMilestone = { t: l.t, name: ms, ln: l.ln };
      if (!['safe', 'chest', 'key', 'hero.down'].includes(l.k)) r.timeline.push({ at, text: ms[0].toUpperCase() + ms.slice(1) + (l.id ? ` (${l.id})` : '') });
    }
  }
  // Tỉ lệ trúng của từng loại quái: sát thương nhận có nguồn = id quái.
  for (const [id, o] of Object.entries(r.enemyAtk)) {
    o.hits = r.taken.hitsBySrc[id] ?? 0;
    o.dmg = r.taken.bySrc[id] ?? 0;
    const p = r.proj[id];
    if (p) {
      o.projFired = p.fired;
      o.projHit = p.hit;
    }
  }
  // Đạn có chủ nhưng không có en.atk (quái bắn xa): vẫn thống kê.
  for (const id of Object.keys(r.proj)) if (!r.enemyAtk[id] && !id.startsWith('boss')) r.enemyAtk[id] = { attacks: 0, hits: r.taken.hitsBySrc[id] ?? 0, dmg: r.taken.bySrc[id] ?? 0, projFired: r.proj[id].fired, projHit: r.proj[id].hit, telegraphs: 0 };
  // Các nghi vấn mức cao.
  for (const [id, p] of Object.entries(r.proj)) if (p.fired >= 5 && p.shortLived / p.fired > 0.5) r.suspects.push({ at: '-', text: `${id}: ${p.shortLived}/${p.fired} đạn biến mất trong < 0,12 s (bắn vào tường?).`, advice: 'Quái đứng sát tường bắn vào tường — cân nhắc kiểm tra đường bắn trước khi tấn công (xem enemyProjectileOrigin.test).' });
  for (const [id, o] of Object.entries(r.enemyAtk)) if (o.attacks >= 8 && o.hits === 0 && !o.projFired) r.suspects.push({ at: '-', text: `${id}: ${o.attacks} đòn nhưng 0 lần trúng (có thể quá dễ né hoặc đòn không có hộp sát thương).`, advice: 'Đối chiếu vùng telegraph với hitbox thật; nếu bot/người chơi không đứng yên thì có thể bình thường.' });
  const casts = Object.values(r.skills.casts).reduce((a, b) => a + b, 0);
  const cdFails = Object.entries(r.skills.fails).filter(([k]) => k.endsWith('cooldown')).reduce((a, [, b]) => a + b, 0);
  if (cdFails > 30 && cdFails > casts * 2) r.suspects.push({ at: '-', text: `Bấm kỹ năng khi còn hồi chiêu ${cdFails} lần (so với ${casts} lần dùng được).`, advice: 'Người chơi không thấy rõ hồi chiêu? Cân nhắc hiển thị đồng hồ hồi chiêu rõ hơn trên HUD.' });
  if (level && !level.result && !level.sum) r.suspects.push({ at: '-', text: 'Phiên kết thúc không có dòng tổng kết (lvl.sum) — tab bị đóng/crash giữa màn?', advice: 'Kiểm các dòng `err` cuối file.' });
  const kinds = new Set(L.map((l) => l.k));
  if (lastEnter && !kinds.has('h')) r.suspects.push({ at: '-', text: 'Không có mẫu vị trí anh hùng (h) nào — bộ ghi mô phỏng không chạy?', advice: 'Kiểm WorldLogger đã gắn vào MazeScene.' });
  return r;
}

export function analyze(text) {
  const { lines, bad } = parseNdjson(text);
  const sessions = splitSessions(lines).map(analyzeSession);
  return { sessions, bad };
}

// ------------------------------------------------------------------ báo cáo văn bản

const table = (rows) => rows.map((r) => '  ' + r.join('  ')).join('\n');

export function render(rep) {
  const out = [];
  const P = (s = '') => out.push(s);
  P('════ BÁO CÁO NHẬT KÝ PHIÊN CHƠI ════');
  P(`Số phiên: ${rep.sessions.length}${rep.bad.length ? ` · dòng hỏng: ${rep.bad.length} (đầu tiên: dòng ${rep.bad[0].ln})` : ''}`);
  rep.sessions.forEach((s, i) => {
    const h = s.hdr;
    P();
    P(`──── Phiên ${i + 1}/${rep.sessions.length} ────`);
    P(`Bản ${h.ver ?? '?'} (${h.mode ?? '?'}, lấy mẫu ${h.profile ?? '?'}) · nhân vật ${h.char?.name ?? h.char?.id ?? '?'} (${h.char?.classId ?? '?'} cấp ${h.char?.level ?? '?'}) · màn ${h.level?.id ?? '?'} · ${s.lines} dòng · ${(s.wallMs / 1000).toFixed(0)} s thực`);
    if (h.device) P(`Thiết bị: ${h.device.touch ? 'cảm ứng' : 'chuột/phím'} ${h.device.vw}x${h.device.vh} dpr ${h.device.dpr} res=${h.device.res ?? 'mặc định'}`);
    P();
    P('1. Màn đã chơi');
    if (!s.levels.length) P('  (không có màn nào — chỉ menu/cửa hàng)');
    for (const lv of s.levels) {
      const sm = lv.sum;
      P(`  • ${lv.name ?? lv.level} [${lv.region}] seed=${lv.seed}: ${lv.result ?? sm?.result ?? 'chưa kết thúc'} · ${mmss(sm?.simMs ?? undefined)} mô phỏng` + (sm ? ` · hạ ${sm.kills} quái · bị hạ ${sm.downs} lần · ${sm.casts} kỹ năng · ${sm.attacks} đòn thường` : ''));
    }
    P();
    P('2. Dòng thời gian (sự kiện chính)');
    const tl = s.timeline.slice(0, 60);
    for (const t of tl) P(`  [${t.at}] ${t.text}`);
    if (s.timeline.length > tl.length) P(`  … và ${s.timeline.length - tl.length} mốc nữa`);
    P();
    P('3. Sát thương gây ra (theo nguồn đòn / theo mục tiêu)');
    P(`  Tổng ${Math.round(s.dealt.total)} sát thương qua ${s.dealt.hits} lần trúng` + (s.dealt.hits ? ` (TB ${(s.dealt.total / s.dealt.hits).toFixed(1)})` : ''));
    P(table(top(s.dealt.byVia).map(([k, v]) => [k.padEnd(28), String(Math.round(v)).padStart(7), pct(v, s.dealt.total).padStart(5)])));
    P('  Theo mục tiêu:');
    P(table(top(s.dealt.byTarget, 12).map(([k, v]) => [k.padEnd(28), String(Math.round(v)).padStart(7)])));
    P('  (nguồn `skill:<id>` suy từ ngữ cảnh gần nhất — xấp xỉ khi nhiều đòn chồng nhau)');
    P();
    P('4. Sát thương nhận');
    P(`  Tổng ${Math.round(s.taken.total)} qua ${s.taken.hits} lần bị trúng` + (s.taken.hits ? ` (TB ${(s.taken.total / s.taken.hits).toFixed(1)})` : ''));
    P(table(top(s.taken.bySrc).map(([k, v]) => [k.padEnd(28), String(Math.round(v)).padStart(7), `${s.taken.hitsBySrc[k]} lần`.padStart(9)])));
    P();
    P('5. Đòn của quái: số đòn / trúng (tỉ lệ trúng)');
    const eas = Object.entries(s.enemyAtk).sort((a, b) => b[1].attacks + b[1].projFired - (a[1].attacks + a[1].projFired));
    if (!eas.length) P('  (không có đòn quái nào)');
    for (const [id, o] of eas) P(`  ${id.padEnd(22)} đòn ${String(o.attacks).padStart(4)} · đạn ${String(o.projFired).padStart(4)} · trúng ${String(o.hits).padStart(4)} (${pct(o.hits, o.attacks + o.projFired)}) · sát thương ${Math.round(o.dmg)}`);
    P();
    P('6. Kỹ năng');
    const ck = top(s.skills.casts);
    P(ck.length ? '  Đã dùng: ' + ck.map(([k, v]) => `${k}×${v}`).join(', ') : '  (chưa dùng kỹ năng nào)');
    const fk = top(s.skills.fails);
    if (fk.length) P('  Thất bại: ' + fk.map(([k, v]) => `${k}×${v}`).join(', '));
    P();
    P('7. Bị hạ');
    if (!s.deaths.length) P('  Không lần nào.');
    for (const d of s.deaths) P(`  [${d.at}] tại (${d.pos}) · nguồn cuối ${d.lastSrc || '?'} · các đòn gần nhất: ${d.recent.join(', ') || '-'}`);
    P();
    P('8. Thời gian theo đoạn (giữa hai mốc liên tiếp, dài nhất trước)');
    for (const g of [...s.segments].sort((a, b) => b.ms - a.ms).slice(0, 8)) P(`  ${mmss(g.ms)}  ${g.from} → ${g.to}  (${g.at})`);
    P();
    P('9. Đứng kẹt');
    if (!s.stuck.length) P('  Không phát hiện.');
    for (const k of s.stuck) P(`  [${k.at}] ${k.resolved ? 'đã thoát sau' : 'kẹt'} ${(k.ms / 1000).toFixed(1)} s tại (${k.pos})` + (k.tile ? ` ô ${k.tile} tường(B,Đ,N,T)=${k.solidNESW}` : ''));
    P();
    P('10. Tầm nhìn theo ngày/đêm (bán kính, ô)');
    const vk = Object.entries(s.vision);
    if (!vk.length) P('  (không đổi / không có ngày đêm)');
    for (const [ph, o] of vk) P(`  ${ph.padEnd(6)} ${o.min}–${o.max} (${o.n} lần đổi)`);
    P();
    P('11. Hiệu năng');
    P(s.perf.samples ? `  fps thấp nhất ${s.perf.minFps} · p95 tệ nhất ${s.perf.worstP95} ms · khung dài nhất ${s.perf.worstMax} ms · khung >100ms: ${s.perf.spikes} · bước mô phỏng >12ms: ${s.perf.slowSteps}` : '  (chưa có mẫu hiệu năng)');
    P();
    P('12. Lệnh domain (mua bán, chế tạo, nhiệm vụ, thưởng…)');
    const ct = Object.entries(s.cmds.byType).sort((a, b) => b[1].n - a[1].n);
    P(ct.length ? '  ' + ct.map(([k, v]) => `${k}×${v.n}${v.fail ? ` (lỗi ${v.fail})` : ''}`).join(', ') : '  (không có)');
    for (const f of s.cmds.failures.slice(0, 15)) P(`  ✗ [${f.at}] ${f.cmd}: ${f.err} — ${f.msg ?? ''}`);
    P();
    P('13. WARN bất biến (có dòng tham chiếu)');
    if (!s.warns.length) P('  Không có.');
    const byCode = {};
    for (const w of s.warns) (byCode[w.code] ??= []).push(w);
    for (const [code, ws] of Object.entries(byCode)) {
      P(`  ⚠ ${code} ×${ws.length}`);
      for (const w of ws.slice(0, 5)) P(`      dòng ${w.ln} @${mmss(w.t)}: ${JSON.stringify(Object.fromEntries(Object.entries(w.data).filter(([k]) => !['n', 'w', 't', 'k', 'ln', 'code'].includes(k))))}`);
      if (ADVICE[code]) P(`      → ${ADVICE[code]}`);
    }
    if (s.errors.length) {
      P();
      P('14. Lỗi/exception');
      for (const e of s.errors.slice(0, 10)) P(`  ✗ dòng ${e.ln} @${mmss(e.t)} [${e.kind}] ${e.msg}`);
    }
    P();
    P('15. Nghi vấn lỗi & gợi ý cách xử lý');
    if (!s.suspects.length) P('  Không có nghi vấn nào ngoài WARN ở trên.');
    const seen = new Set();
    for (const x of s.suspects) {
      if (seen.has(x.text) || seen.size >= 25) continue;
      seen.add(x.text);
      P(`  • [${x.at}] ${x.text}`);
      P(`      → ${x.advice}`);
    }
  });
  return out.join('\n');
}

// CLI
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('Dùng: npm run log:report -- <file.ndjson> [--json]');
    process.exit(2);
  }
  const rep = analyze(readFileSync(file, 'utf8'));
  console.log(args.includes('--json') ? JSON.stringify(rep, null, 1) : render(rep));
  const bad = rep.sessions.reduce((a, s) => a + s.warns.length + s.errors.length, 0);
  if (args.includes('--strict') && bad) process.exit(1);
}
