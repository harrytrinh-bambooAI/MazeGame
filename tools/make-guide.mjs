#!/usr/bin/env node
// Tài liệu PDF giới thiệu "Mê Cung Ánh Sáng" — `npm run guide`.
// Đọc dữ liệu thật của game (src/content/data/*.json, tutorials.ts, actions.ts, HudScene gợi ý) + Story bible + ảnh atlas
// (public/assets/manifest.json), dựng HTML rồi in ra PDF bằng Playwright Chromium với font local (@fontsource) — không URL ngoài.
// Kết quả: Docs/guides/Gioi-thieu-Me-Cung-Anh-Sang.pdf. Chạy lại mỗi khi dữ liệu game đổi để số liệu/tên luôn khớp.
// Hai lượt in: lượt 1 tìm trang của từng mục (pdftotext, nếu có) để điền Mục lục; lượt 2 in bản cuối.

import { readFileSync, writeFileSync, mkdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { chromium } from '@playwright/test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// --preview: bản "xem thử" có thêm trang Ba anh em (Bơ/Sữa/Kem) + thư viện ảnh chụp thật trong game (Docs/guides/guide-shots/, `npm run guide:shots`).
const PREVIEW = process.argv.includes('--preview');
const OUT = join(ROOT, 'Docs', 'guides', PREVIEW ? 'Gioi-thieu-Me-Cung-Anh-Sang-xem-thu.pdf' : 'Gioi-thieu-Me-Cung-Anh-Sang.pdf');
const SHOTS_DIR = join(ROOT, 'Docs/guides/guide-shots');
const DATA = join(ROOT, 'src/content/data');
const ATLAS_DIR = join(ROOT, 'public/assets');
const KEEP_HTML = process.argv.includes('--html'); // ghi kèm file HTML cạnh PDF để soi

// ------------------------------------------------------------------ dữ liệu
const J = (f) => JSON.parse(readFileSync(join(DATA, f), 'utf8'));
const D = {
  classes: J('classes.json'),
  skills: J('skills.json'),
  items: J('items.json'),
  consumables: J('consumables.json'),
  materials: J('materials.json'),
  sets: J('sets.json'),
  slots: J('slots.json'),
  rarities: J('rarities.json'),
  enemies: J('enemies.json'),
  regions: J('regions.json'),
  quests: J('quests.json'),
  story: J('story.json'),
  npcs: J('npcs.json'),
  pets: J('pets.json'),
  shop: J('shop.json'),
  recipes: J('recipes.json'),
  progression: J('progression.json'),
  combat: J('combat.json'),
  weaponTypes: J('weaponTypes.json'),
  loot: J('loot.json'),
};
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const src = (p) => readFileSync(join(ROOT, p), 'utf8');
const BIBLE = src('Story/me_cung_anh_sang_quest_story_bible_v1_2.md');

/** Chuỗi JS trong nháy đơn: '...'. */
const STR = `'((?:[^'\\\\]|\\\\.)*)'`;
const unq = (s) => s.replace(/\\'/g, "'").replace(/\\n/g, ' ');

// Thẻ hướng dẫn trong game (src/app/tutorials.ts) — dùng nguyên văn.
const TUT = {};
for (const m of src('src/app/tutorials.ts').matchAll(new RegExp(`id: ${STR},\\s*title: ${STR},\\s*body: ${STR}`, 'g'))) {
  TUT[unq(m[1])] = { title: unq(m[2]), body: unq(m[3]) };
}
// Phím mặc định + phím tắt HUD (src/game/input/actions.ts).
const ACTIONS_SRC = src('src/game/input/actions.ts');
const BINDINGS = {};
for (const m of ACTIONS_SRC.slice(ACTIONS_SRC.indexOf('DEFAULT_BINDINGS')).matchAll(/^\s+(\w+): \[([^\]]*)\]/gm)) {
  BINDINGS[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  if (m[1] === 'skillSpace') break;
}
const HUD_KEYS = [...ACTIONS_SRC.matchAll(/\{ key: '([^']+)', id: '([^']+)', name: '([^']+)'( , dev: true|, dev: true)?/g)]
  .filter((m) => !m[4])
  .map((m) => ({ key: m[1], id: m[2], name: m[3] }));
// Ba mức gợi ý (HudScene HINT_MSG).
const HINT_MSG = (() => {
  const m = src('src/game/scenes/HudScene.ts').match(/const HINT_MSG = \[([^\]]*)\]/);
  return m ? [...m[1].matchAll(new RegExp(STR, 'g'))].map((x) => unq(x[1])) : [];
})();

// Story bible v1.2 — câu giới thiệu, tóm tắt (đoạn không lộ kết), 5 Đèn Trụ, tên chương, 6 chuỗi phụ.
function bibleSection(head) {
  const i = BIBLE.indexOf(head);
  if (i < 0) return '';
  const rest = BIBLE.slice(i + head.length);
  const j = rest.search(/\n#{2,3} /);
  return (j < 0 ? rest : rest.slice(0, j)).trim();
}
const LOGLINE = bibleSection('### 2.1. Câu giới thiệu ngắn');
const SUMMARY_PARAS = bibleSection('### 2.2. Tóm tắt toàn bộ truyện').split(/\n\n+/);
const STORY_LINE = (BIBLE.match(/\*\*Tên tuyến truyện:\*\*\s*(.+?)\s*$/m) || [])[1] || '';
const AUDIENCE = (BIBLE.match(/\*\*Đối tượng:\*\*\s*(.+?)\s*$/m) || [])[1] || '';
const mdRows = (block) =>
  block
    .split('\n')
    .filter((l) => l.startsWith('|') && !/^\|\s*-/.test(l))
    .slice(1)
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const PILLARS = mdRows(bibleSection('### 2.3. Năm Đèn Trụ có chức năng khác nhau'));
const CHAPTERS = [...BIBLE.matchAll(/^### Chương (\d+)\. (.+?) — cấp (\d+)–(\d+)/gm)].map((m) => ({
  n: +m[1],
  title: m[2],
  from: +m[3],
  to: +m[4],
}));
const CHAINS = [...BIBLE.matchAll(/^### Chuỗi (\w+): (.+)$/gm)].map((m) => ({ code: m[1], name: m[2].trim() }));
const CHAIN_ROWS = mdRows(bibleSection('### 8.1. Sáu chuỗi, mỗi chuỗi đi qua năm khu vực'));
const RELEASE = src('Docs/platform/RELEASE.md');

// ------------------------------------------------------------------ tiện ích
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Markdown đơn giản trong câu (chỉ **đậm**). */
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
const num = (v, d = 0) => {
  const s = Number(v).toFixed(d);
  const [a, b] = s.split('.');
  const int = a.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return b && +b ? `${int},${b.replace(/0+$/, '')}` : int;
};
const pct = (v) => `${num(v * 100, 1)}%`;
const sec = (ms) => `${num(ms / 1000, 1)} giây`;
const stripNote = (s) => String(s).replace(/\s*\[[^\]]*\]/g, '').trim();
const regionById = Object.fromEntries(D.regions.map((r) => [r.id, r]));
const classById = Object.fromEntries(D.classes.map((c) => [c.id, c]));
const wtById = Object.fromEntries(D.weaponTypes.map((w) => [w.id, w]));
const slotById = Object.fromEntries(D.slots.map((s) => [s.id, s]));
const rarityById = Object.fromEntries(D.rarities.map((r) => [r.id, r]));
const npcStory = D.story.npcs;
const P = D.progression;
const expToNext = (L) => (L >= P.maxLevel ? 0 : P.expCurve.a + P.expCurve.b * L + P.expCurve.c * L * L);
const totalExp = (L) => {
  let s = 0;
  for (let l = 1; l < Math.min(L, P.maxLevel); l++) s += expToNext(l);
  return s;
};
const statAt = (c, k, L) => Math.round(c.baseStats[k] + (L - 1) * c.growth[k]);
const unlockLevel = (u) => P.skillUnlocks.find((x) => x.unlock === u)?.level;
const PACK_NAME = { skill_k_intro: 'Nhập môn', pack_1: 'Gói I', pack_2: 'Gói II', pack_3: 'Gói III' };
const KEY_LABEL = { SPACE: 'Space' };
const CLASS_KIT = {
  guardian: { m: 'guardian_m', f: 'guardian_f', role: 'Tuyến đầu', icon: 'set_dawn_guard' },
  ranger: { m: 'ranger_m', f: 'ranger_f', role: 'Tầm xa · nhanh nhẹn', icon: 'set_wind_traveler' },
  mage: { m: 'mage_m', f: 'mage_f', role: 'Phép vùng · nhiều năng lượng', icon: 'set_star' },
};
const BASIC_ATTACK = { slash: 'Chém vòng cung trước mặt', arrow: 'Bắn tên thẳng', light_orb: 'Phóng cầu sáng' };

// ------------------------------------------------------------------ ảnh từ atlas
const manifest = JSON.parse(readFileSync(join(ATLAS_DIR, 'manifest.json'), 'utf8'));
const atlasCache = new Map();
function atlasParts(group) {
  if (atlasCache.has(group)) return atlasCache.get(group);
  const parts = manifest.atlases
    .filter((a) => (a.group ?? a.key) === group)
    .map((a) => ({ key: a.key, png: join(ATLAS_DIR, a.png['2']), json: JSON.parse(readFileSync(join(ATLAS_DIR, a.json['2']), 'utf8')) }));
  atlasCache.set(group, parts);
  return parts;
}
const crops = new Map(); // id → { png, rect, max }
function frameOf(group, name) {
  for (const p of atlasParts(group)) {
    const f = p.json.frames[name] ?? p.json.frames[`${name}/00`];
    if (f) {
      if (f.rotated) throw new Error(`Khung xoay chưa hỗ trợ: ${group}/${name}`);
      return { part: p, f };
    }
  }
  return null;
}
const hasFrame = (group, name) => !!frameOf(group, name);
/**
 * <img> cắt từ atlas @2x. `h` = chiều cao hiển thị (mm) của **khung gốc** (sourceSize) → các sprite cùng atlas giữ đúng tỉ lệ
 * với nhau; `fit` = ô vuông (mm) cho icon (ảnh co vừa ô). Ảnh lớn được thu nhỏ còn tối đa `max` px.
 */
function img(group, name, { h, fit, max = 300, cls = '', style = '', alt = '' } = {}) {
  const fr = frameOf(group, name);
  if (!fr) return `<span class="noimg ${cls}" title="${esc(group + '/' + name)}"></span>`;
  const { part, f } = fr;
  const id = `${group}/${name}`;
  const scale = Math.min(1, max / Math.max(f.frame.w, f.frame.h));
  crops.set(id, { png: part.png, rect: f.frame, w: Math.max(1, Math.round(f.frame.w * scale)), h: Math.max(1, Math.round(f.frame.h * scale)) });
  let size;
  if (h) {
    const k = h / f.sourceSize.h; // mm mỗi px nguồn
    size = `width:${(f.frame.w * k).toFixed(2)}mm;height:${(f.frame.h * k).toFixed(2)}mm`;
  } else if (fit) {
    const k = fit / Math.max(f.sourceSize.w, f.sourceSize.h);
    size = `width:${(f.frame.w * k).toFixed(2)}mm;height:${(f.frame.h * k).toFixed(2)}mm`;
  } else size = '';
  return `<img class="${cls}" alt="${esc(alt)}" src="@@IMG:${id}@@" style="${size};${style}">`;
}
/** Icon vuông `size` mm, căn giữa trong ô. */
const icon = (group, name, size = 9, extra = '') =>
  `<span class="ico" style="width:${size}mm;height:${size}mm;${extra}">${img(group, name, { fit: size, max: 160 })}</span>`;
const itemIcon = (name, size) => icon('icons_items', name, size);
const tile = (region, name, size = 11) => icon(`tiles_${region}`, name, size, 'background:#0E0C22;border-radius:2mm');

// ------------------------------------------------------------------ khối giao diện
const SECTIONS = [];
function section(id, num, title, kicker, body) {
  SECTIONS.push({ id, num, title });
  return `<section class="sec" id="${id}">
  <header class="sec-head"><div class="sec-num">${num}</div><div><div class="kicker">${esc(kicker)}</div><h1>${esc(title)}</h1></div>${hexDeco()}</header>
  ${body}
</section>`;
}
const hexDeco = () =>
  `<svg class="hexdeco" viewBox="0 0 120 60" aria-hidden="true">${[0, 1, 2, 3]
    .map((i) =>
      [0, 1].map((j) => {
        const x = 18 + i * 26 + (j % 2) * 13;
        const y = 16 + j * 22;
        const pts = [0, 1, 2, 3, 4, 5].map((k) => `${x + 11 * Math.cos((Math.PI / 3) * k + Math.PI / 6)},${y + 11 * Math.sin((Math.PI / 3) * k + Math.PI / 6)}`).join(' ');
        return `<polygon points="${pts}" fill="none" stroke="${['#2DE2FF', '#FF7A1A', '#9BFF3C', '#FFD23F'][(i + j) % 4]}" stroke-width="1.2" opacity="${0.25 + 0.15 * ((i + j) % 3)}"/>`;
      }).join(''),
    )
    .join('')}</svg>`;
const h2 = (t, sub = '') => `<h2>${esc(t)}${sub ? ` <small>${esc(sub)}</small>` : ''}</h2>`;
const chip = (t, color = '#2DE2FF', dark = false) => `<span class="chip" style="--c:${color};${dark ? 'color:#14122B' : ''}">${esc(t)}</span>`;
const keycap = (k) => `<kbd>${esc(k === 'SPACE' ? 'Space' : k === 'UP' ? '↑' : k === 'DOWN' ? '↓' : k === 'LEFT' ? '←' : k === 'RIGHT' ? '→' : k === 'ESC' ? 'Esc' : k === 'TAB' ? 'Tab' : k)}</kbd>`;
const callout = (title, body, color = '#FF7A1A') => `<div class="callout" style="--c:${color}"><b>${esc(title)}</b><div>${body}</div></div>`;
const tutCard = (id, color) => (TUT[id] ? callout(TUT[id].title, esc(TUT[id].body), color) : '');
const statBar = (label, v, max, color) =>
  `<div class="sbar"><span>${esc(label)}</span><i><b style="width:${Math.min(100, (v / max) * 100).toFixed(1)}%;background:${color}"></b></i><em>${num(v)}</em></div>`;

// ------------------------------------------------------------------ BÌA
function cover() {
  const heroes = ['guardian_m', 'ranger_f', 'mage_m', 'guardian_f', 'ranger_m', 'mage_f'];
  const order = [3, 1, 0, 2, 4, 5].map((i) => heroes[i]);
  const bosses = D.regions.filter((r) => r.bossId);
  const regionsLine = D.regions.filter((r) => r.levelRange).map((r) => `<span style="color:${r.gateColor}">◆</span> ${esc(r.name)}`).join('<span class="sep"></span>');
  return `<div class="cover">
  <svg class="cover-grid" viewBox="0 0 210 297" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="hx" width="12" height="20.78" patternUnits="userSpaceOnUse" patternTransform="scale(1.1)">
        <path d="M6 0 L12 3.46 L12 10.39 L6 13.86 L0 10.39 L0 3.46 Z M6 13.86 L6 20.78" fill="none" stroke="#2DE2FF" stroke-width=".18" opacity=".35"/>
      </pattern>
      <radialGradient id="glow" cx="50%" cy="58%" r="55%"><stop offset="0" stop-color="#FF7A1A" stop-opacity=".55"/><stop offset=".45" stop-color="#6A3DE8" stop-opacity=".25"/><stop offset="1" stop-color="#14122B" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="210" height="297" fill="url(#hx)"/>
    <rect width="210" height="297" fill="url(#glow)"/>
    ${Array.from({ length: 18 }, (_, i) => {
      const a = (-Math.PI / 2) + ((i - 8.5) / 18) * Math.PI * 0.9;
      return `<line x1="105" y1="190" x2="${105 + 260 * Math.cos(a)}" y2="${190 + 260 * Math.sin(a)}" stroke="${i % 3 ? '#2DE2FF' : '#FFD23F'}" stroke-width="${i % 2 ? 0.25 : 0.6}" opacity=".18"/>`;
    }).join('')}
  </svg>
  <div class="cover-bosses">${bosses
    .map((r, i) => `<div class="cb" style="left:${[-6, 64, 140, 18, 108][i]}mm;top:${[78, 64, 80, 120, 116][i]}mm;opacity:${[0.32, 0.4, 0.32, 0.22, 0.22][i]}">${img(`boss_${r.bossId}`, 'idle_down', { h: [64, 72, 64, 56, 56][i], max: 360 })}</div>`)
    .join('')}</div>
  <div class="cover-top">
    <div class="badge">Tài liệu giới thiệu trò chơi</div>
    <div class="title">MÊ CUNG<br><span>ÁNH SÁNG</span></div>
    ${STORY_LINE ? `<div class="storyline">Tuyến truyện · ${esc(STORY_LINE)}</div>` : ''}
  </div>
  <div class="cover-heroes">${order
    .map((h, i) => `<div class="ch" style="--d:${Math.abs(i - 2.5)}">${img(h, 'idle_down', { h: 72 - Math.abs(i - 2.5) * 5, max: 320 })}<i></i></div>`)
    .join('')}</div>
  <div class="cover-bottom">
    <p class="lead">Game hành động – phiêu lưu trong mê cung: ba nghề anh hùng, năm vùng đất, năm boss khổng lồ cần được thanh tẩy và một đốm sáng nhỏ tên Tí Tách.${PREVIEW ? ' Cùng ba anh em <b>Bơ, Sữa và Kem</b> mở lại những con đường.' : ''}</p>
    <div class="regions">${regionsLine}</div>
    <div class="facts">
      <div><b>${D.classes.length}</b><span>nghề · nam/nữ</span></div>
      <div><b>${D.regions.filter((r) => r.levelRange).length}</b><span>vùng mê cung</span></div>
      <div><b>${P.maxLevel}</b><span>cấp tối đa</span></div>
      <div><b>${D.story.quests.filter((q) => q.kind === 'main').length + D.story.quests.filter((q) => q.kind === 'side').length}</b><span>nhiệm vụ có truyện</span></div>
      <div><b>${D.quests.templates.length}</b><span>loại hợp đồng</span></div>
    </div>
    <div class="platform">Điện thoại · Máy tính bảng · Máy tính &nbsp;—&nbsp; chơi offline, cài như ứng dụng &nbsp;·&nbsp; Phiên bản ${esc(pkg.version)}</div>
  </div>
</div>`;
}

// ------------------------------------------------------------------ MỤC LỤC + tổng quan nhanh
function tocPage(pages) {
  const rows = SECTIONS.map(
    (s) => `<li><span class="tn">${s.num}</span><span class="tt">${esc(s.title)}</span><span class="dots"></span><span class="tp">${pages?.[s.id] ?? ''}</span></li>`,
  ).join('');
  const nMain = D.story.quests.filter((q) => q.kind === 'main').length;
  const nSide = D.story.quests.filter((q) => q.kind === 'side').length;
  const facts = [
    [D.classes.length, 'nghề anh hùng', 'mỗi nghề có nhân vật nam và nữ'],
    [D.regions.filter((r) => r.levelRange).length, 'vùng mê cung', 'cộng thêm Làng Đom Đóm làm căn cứ'],
    [D.enemies.length, 'loại quái', `${D.regions.filter((r) => r.bossId).length} boss nhiều giai đoạn`],
    [nMain, 'nhiệm vụ chính', `${CHAPTERS.length || 10} chương, cấp 1–${P.maxLevel}`],
    [nSide, 'nhiệm vụ phụ có truyện', `${CHAINS.length || 6} chuỗi đi qua 5 vùng`],
    [D.quests.templates.length, 'loại hợp đồng', `${D.quests.difficulties.length} mức độ khó, chơi lại thoải mái`],
    [D.skills.length, 'kỹ năng & biến thể', 'phím K · L · Space'],
    [D.items.length, 'mẫu trang bị', `${D.slots.length} ô trang bị · ${D.rarities.length} độ hiếm`],
    [D.pets.pets.length, 'bạn đồng hành', `mở ở cấp ${D.pets.minLevel}`],
  ];
  return `<section class="toc-page" id="toc">
  <div class="toc-title"><div class="kicker">Mục lục</div><h1>Trong tài liệu này</h1></div>
  <ol class="toc">${rows}</ol>
  ${h2('Trò chơi trong một trang')}
  <div class="facts-grid">${facts.map(([n, t, s]) => `<div class="fact"><b>${num(n)}</b><span>${esc(t)}</span><small>${esc(s)}</small></div>`).join('')}</div>
  <p class="muted small">Mọi con số, tên nhân vật, kỹ năng, vật phẩm trong tài liệu được lấy trực tiếp từ dữ liệu của game (<code>src/content/data</code>) và kịch bản đã duyệt (<code>Story/</code>) khi tạo tài liệu — chạy lại <code>npm run guide</code> để cập nhật. Các con số cân bằng có thể còn thay đổi sau chơi thử.</p>
</section>`;
}

// ------------------------------------------------------------------ 1. GIỚI THIỆU
function sIntro() {
  const tiParaIdx = SUMMARY_PARAS.findIndex((p) => p.includes('Tí Tách'));
  const paras = [SUMMARY_PARAS[0], SUMMARY_PARAS[tiParaIdx]].filter(Boolean);
  const pillars = PILLARS.map((r) => {
    const reg = D.regions.find((x) => x.name === r[0]);
    return `<tr><td><span class="dot" style="background:${reg?.gateColor ?? '#2DE2FF'}"></span><b>${esc(r[0])}</b></td><td>${md(r[1])}</td><td>${md(r[2])}</td></tr>`;
  }).join('');
  return section(
    'gioi-thieu',
    '01',
    'Giới thiệu trò chơi',
    'Thế giới · cốt truyện · nền tảng',
    `<div class="two">
  <div>
    ${h2('Mê Cung Ánh Sáng là gì?')}
    <p><b>Mê Cung Ánh Sáng</b> là game hành động – phiêu lưu nhìn từ trên xuống. Người chơi là một tân binh của <b>Đội Thám Hiểm Ánh Sáng</b>, chọn một trong ba nghề, đi qua những mê cung luôn thay đổi để tìm chìa khóa, mở cửa, giải đố, hạ quái máy và thanh tẩy năm boss khổng lồ đang bị khống chế.</p>
    <p>Mỗi lần vào mê cung là một bản đồ mới được tạo theo vùng, nên chơi lại vẫn có điều để khám phá. Giữa các chuyến đi, người chơi về <b>Làng Đom Đóm</b> để nhận nhiệm vụ, mua sắm, rèn đồ và chọn bạn đồng hành.</p>
    ${AUDIENCE ? `<p class="muted">Đối tượng theo kịch bản: ${esc(AUDIENCE)}</p>` : ''}
    <blockquote class="logline">${md(LOGLINE)}<cite>Câu giới thiệu — Story bible v1.2</cite></blockquote>
  </div>
  <div>
    ${h2('Thế giới', 'tóm tắt, không lộ đoạn kết')}
    ${paras.map((p) => `<p>${md(p)}</p>`).join('')}
    <div class="titach">${img('pet_titach', 'idle_down', { h: 26 })}<div><b>Tí Tách</b><span>Đốm sáng đồng hành xuyên suốt câu chuyện; trở thành pet chính thức khi người chơi đạt cấp ${D.pets.minLevel}.</span></div></div>
  </div>
</div>
${h2('Năm Đèn Trụ — năm chặng của hành trình')}
<table class="tbl"><thead><tr><th style="width:24%">Khu vực</th><th>Chức năng Đèn Trụ</th><th style="width:26%">Ấn cốt truyện</th></tr></thead><tbody>${pillars}</tbody></table>
${h2('Chơi ở đâu, chơi thế nào')}
<div class="grid4">
  <div class="card"><h3>Mọi màn hình</h3><p>Điện thoại, máy tính bảng (cầm ngang) và máy tính. Màn cảm ứng có cần điều khiển ảo và nút lớn; máy tính dùng bàn phím.</p></div>
  <div class="card"><h3>Không cần mạng</h3><p>Ứng dụng web cài được (PWA). Tải lần đầu xong là chơi được khi không có mạng. Không cần tài khoản.</p></div>
  <div class="card"><h3>Tự lưu</h3><p>Lưu trên máy ở trạm an toàn, mỗi 30 giây và khi tạm dừng. Nhiều bé chơi chung máy, mỗi bé một hồ sơ.</p></div>
  <div class="card hl"><h3>An toàn cho bé</h3><p>Mọi đòn đều <b>báo trước bằng vùng cam</b> (≥ ${sec(D.combat.minTelegraphMs)}); chạm quái không mất máu. Bị hạ thì về trạm gần nhất, <b>đồ và vàng vẫn còn</b>.</p></div>
</div>`,
  );
}

// ------------------------------------------------------------------ 2. NHÂN VẬT
function sCharacters() {
  const maxL = P.maxLevel;
  const maxes = { hp: Math.max(...D.classes.map((c) => statAt(c, 'hp', maxL))), mana: Math.max(...D.classes.map((c) => statAt(c, 'mana', maxL))), atk: Math.max(...D.classes.map((c) => statAt(c, 'atk', maxL))), def: Math.max(...D.classes.map((c) => statAt(c, 'def', maxL))) };
  const ROLE_TEXT = {
    guardian: 'Đứng mũi chịu sào: máu và phòng thủ cao nhất. Cận chiến bằng kiếm (cầm thêm khiên để tự đỡ đòn trực diện) hoặc búa hai tay. Kỹ năng thiên về che chắn cho cả đội.',
    ranger: 'Nhanh nhất đội. Bắn từ xa, giữ khoảng cách với quái; ngắm hỗ trợ tự xoay về mục tiêu gần. Kỹ năng bắn xuyên, đặt bẫy và mưa sao.',
    mage: 'Kho năng lượng (mana) lớn nhất. Phóng cầu sáng từ xa; kỹ năng lửa, băng, ánh sáng đánh theo vùng và khống chế quái.',
  };
  const cards = D.classes
    .map((c) => {
      const kit = CLASS_KIT[c.id];
      const weapons = c.weapons.map((w) => `<span class="wpn">${itemIcon(w, 6)}${esc(wtById[w].name)}${wtById[w].hands === 2 ? '<small>2 tay</small>' : ''}</span>`).join('');
      return `<div class="class-card" style="--c:${c.color}">
  <div class="cc-art">${img(kit.m, 'idle_down', { h: 48 })}${img(kit.f, 'idle_down', { h: 48 })}</div>
  <div class="cc-body">
    <div class="cc-head"><h3>${esc(c.name)}</h3>${chip(kit.role, c.color)}</div>
    <p>${ROLE_TEXT[c.id] ?? ''}</p>
    <div class="cc-stats">
      <div class="cc-col"><div class="cc-sub">Cấp 1 → cấp ${maxL}</div>
        ${statBar('Máu (HP)', statAt(c, 'hp', maxL), maxes.hp, '#FF4D4D').replace('</em>', ` <small>(${c.baseStats.hp})</small></em>`)}
        ${statBar('Mana', statAt(c, 'mana', maxL), maxes.mana, '#2DE2FF').replace('</em>', ` <small>(${c.baseStats.mana})</small></em>`)}
        ${statBar('Tấn công', statAt(c, 'atk', maxL), maxes.atk, '#FF7A1A').replace('</em>', ` <small>(${c.baseStats.atk})</small></em>`)}
        ${statBar('Phòng thủ', statAt(c, 'def', maxL), maxes.def, '#9BFF3C').replace('</em>', ` <small>(${c.baseStats.def})</small></em>`)}
      </div>
      <div class="cc-col"><div class="cc-sub">Vũ khí dùng được</div><div class="wpns">${weapons}</div>
        <div class="cc-sub" style="margin-top:2mm">Khởi đầu</div><p class="small">${esc(wtById[c.starterWeapon].name)} · đánh thường: ${esc(BASIC_ATTACK[c.basicAttack] ?? c.basicAttack)} · tốc độ chạy ${c.baseSpeed}</p></div>
    </div>
  </div>
</div>`;
    })
    .join('');
  const villagers = D.npcs.filter((n) => hasFrame(`npc_${n.id}`, 'idle_down'));
  const npcCards = villagers
    .map(
      (n) => `<div class="npc">${img(`npc_${n.id}`, 'idle_down', { h: 24 })}<div><b>${esc(n.name)}</b><span class="role">${esc(n.role)}</span>${n.label ? chip(n.label, n.service === 'region' ? regionById[n.region]?.gateColor ?? '#2DE2FF' : '#FF7A1A') : ''}</div></div>`,
    )
    .join('');
  const pets = D.pets.pets
    .map(
      (p) => `<div class="pet" style="--c:${p.color}">${img(`pet_${p.id}`, 'idle_down', { h: 26 })}<div><b>${esc(p.name)}</b><p>${esc(p.move)}</p><div class="pet-tags">${chip(`Vùng sáng ${num(p.light, 1)} ô`, p.color)}${p.flies ? chip('Bay', '#C9D1DE') : chip('Đi bộ', '#C9D1DE')}</div></div></div>`,
    )
    .join('');
  const skins = D.pets.skins.map((s) => `<span class="skin">${icon('pet_skins', `skin_${s.id}`, 8)}<span>${esc(s.name)}</span></span>`).join('');
  return section(
    'nhan-vat',
    '02',
    'Nhân vật',
    'Ba nghề · cư dân làng · bạn đồng hành',
    `<p class="lead">Khi tạo hồ sơ, bé đặt tên và chọn <b>bé</b> (nhân vật nam hoặc nữ), rồi sang bước hai chọn <b>nghề</b>. Nghề quyết định vũ khí, chỉ số và bộ kỹ năng; giới tính chỉ đổi ngoại hình. Cả ba nghề đều đi hết được tuyến truyện chính.</p>
${cards}
<p class="muted small">Chỉ số tăng đều mỗi cấp; con số trong ngoặc là cấp 1. Tốc độ chạy được thưởng thêm ${pct(P.speedBonusPerMilestone)} ở mỗi mốc cấp ${P.speedMilestones.join(', ')} (tối đa ×${num(P.speedMaxMultiplier, 1)}). Vũ khí hai tay chiếm luôn ô khiên.</p>
<div class="page-break"></div>
${PREVIEW ? trioSpread() : ''}
${h2('Cư dân Làng Đom Đóm', 'mỗi người một dịch vụ')}
<p>Làng là căn cứ an toàn quanh tháp Đèn Trụ. Đi tới gần một người và nhấn <kbd>E</kbd> để nói chuyện hoặc mở dịch vụ của họ. Người giữ trạm của từng vùng xuất hiện cạnh cổng vùng khi vùng đó được mở.</p>
<div class="npc-grid">${npcCards}</div>
${h2('Bạn đồng hành (pet)', `mở ở cấp ${D.pets.minLevel}`)}
<p>Từ cấp ${D.pets.minLevel}, tới <b>Bệ Đồng Hành</b> trong làng để chọn một bạn đồng hành. Pet đi theo, <b>soi sáng</b> quanh mình (rất có ích ban đêm) và <b>báo khi có bí mật ở gần</b>. Đổi pet bất cứ lúc nào ở làng.</p>
<div class="pet-grid">${pets}</div>
<div class="skins"><b>Ngoại hình pet:</b>${skins}</div><p class="small muted" style="margin-top:1mm">Ngoại hình nhận từ chuỗi nhiệm vụ phụ Nhật ký Tí Tách; chỉ đổi màu, không đổi sức mạnh.</p>`,
  );
}

// ------------------------------------------------------------------ 3. CÁCH CHƠI
function sHowTo() {
  const A = [
    ['Di chuyển', ['up', 'left', 'down', 'right'], 'Cần điều khiển ảo (bên trái)'],
    ['Đánh thường (giữ để đánh liên tục)', ['attack'], 'Nút J'],
    ['Kỹ năng 1 · 2 · 3', ['skillK', 'skillL', 'skillSpace'], 'Nút K · L · Space'],
    ['Tương tác: mở rương, cửa, nói chuyện, gạt cần', ['interact'], 'Nút E (đổi chữ theo việc)'],
    ['Uống bình hồi máu', ['potion'], 'Hai ô vật phẩm (có số bình, bé tự chọn món)'],
    ['Mở balo', ['bag'], 'Nút Balo (hàng trên)'],
    ['Tạm dừng', ['pause'], 'Nút Dừng (hàng trên)'],
  ];
  const rows = A.map(([label, acts, touch]) => {
    const keys =
      acts.length === 4
        ? `${acts.map((a) => keycap(BINDINGS[a]?.[0])).join('')}<span class="sl">hoặc</span>${acts.map((a) => keycap(BINDINGS[a]?.[1])).join('')}`
        : acts.map((a) => (BINDINGS[a] ?? []).map(keycap).join(' / ')).join('<span class="sl">·</span>');
    return `<tr><td>${esc(label)}</td><td>${keys}</td><td>${esc(touch)}</td></tr>`;
  }).join('');
  const hudRows = HUD_KEYS.map((k) => `<tr><td>${esc(k.name)}</td><td>${keycap(k.key)}</td><td>${k.id === 'hint' ? 'Nút Gợi ý (hàng trên)' : 'Chạm bản đồ nhỏ'}</td></tr>`).join('');
  const dn = D.combat.dayNight;
  const loopSteps = [
    ['Làng', 'Nhận nhiệm vụ, mua sắm, rèn đồ, chọn pet', '#7FE0C2'],
    ['Hành trình', 'Chọn vùng, nhiệm vụ chính hoặc hợp đồng + độ khó', '#2DE2FF'],
    ['Mê cung', 'Tìm chìa, mở cửa, giải đố, hạ quái, mở rương', '#9BFF3C'],
    ['Boss', 'Né vùng cam, tìm sơ hở, thanh tẩy boss vùng', '#FF7A1A'],
    ['Phần thưởng', 'EXP, vàng, trang bị, nguyên liệu boss', '#FFD23F'],
    ['Mạnh hơn', 'Lên cấp, mặc đồ mới, mở kỹ năng, mở vùng mới', '#B266FF'],
  ];
  const loop = `<div class="loop">${loopSteps.map(([t, d, c], i) => `<div class="step" style="--c:${c}"><div class="sn">${i + 1}</div><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join('<div class="arrow">➜</div>')}</div>`;
  const legend = [
    [tile('forest', 'key'), 'Chìa khóa hình lá', 'Đi qua là nhặt; mở cửa khóa cùng chặng. Chìa không bao giờ nằm sau cánh cửa nó mở.'],
    [tile('forest', 'door_locked'), 'Cửa khóa', 'Nhấn E khi có chìa. Mê cung lớn chia nhiều chặng bằng cửa.'],
    [tile('forest', 'chest_closed'), 'Rương', 'Nhấn E để mở: vàng, EXP và có thể có đồ.'],
    [tile('forest', 'spike_2'), 'Bẫy theo nhịp', 'Luôn báo trước rồi mới bật; chờ nhịp nghỉ rồi đi.'],
    [tile('forest', 'safe_pad'), 'Trạm sạc (điểm an toàn)', 'Vòng xanh chặn quái, hồi máu và mana, lưu tiến trình.'],
    [tile('forest', 'light_pillar_on'), 'Đèn trụ', 'Thắp đèn trụ cho nhiệm vụ “Thắp sáng mê cung”, soi rộng vùng quanh.'],
    [tile('forest', 'exit_open'), 'Lối thoát', 'Tối khi chưa đủ điều kiện; sáng kèm mũi tên khi đã mở. Nhấn E để rời.'],
  ]
    .map(([ic, t, d]) => `<div class="legend">${ic}<div><b>${esc(t)}</b><span>${esc(d)}</span></div></div>`)
    .join('');
  return section(
    'cach-choi',
    '03',
    'Cách chơi',
    'Điều khiển · vòng chơi · ngày đêm · gợi ý',
    `${h2('Vòng chơi')}
${loop}
${h2('Điều khiển', 'bàn phím và cảm ứng — mọi thao tác đều làm được bằng chạm')}

<table class="tbl compact"><thead><tr><th>Việc</th><th style="width:38%">Bàn phím</th><th style="width:26%">Cảm ứng</th></tr></thead><tbody>${rows}${hudRows}</tbody></table>
<div class="two">
  <div>${touchDiagram()}<p class="muted small">Trong Cài đặt: đổi phím, cỡ nút cảm ứng (Nhỏ/Vừa/Lớn), độ đậm nút, chế độ tay trái (đảo hai bên), rung khi bị đánh.</p></div>
  <div>
  ${tutCard('telegraph', '#FF7A1A')}
  ${callout('Khiên tự đỡ', `Cầm khiên và không đang ra đòn: đòn đánh thẳng từ phía trước chỉ còn ${pct(D.combat.shieldBlock.damageTaken)} sát thương.`, '#2F6BFF')}
  ${callout('Bị hạ thì sao?', 'Về trạm sạc gần nhất sau giây lát. Đồ, vàng, chìa đã nhặt vẫn còn; quái đã hạ không sống lại.', '#9BFF3C')}
  </div>
</div>
${h2('Trong mê cung có gì?')}
<div class="legend-grid">${legend}</div>
${h2('Ngày và đêm')}
<div class="two">
  <div>
    <p>Mỗi vùng mê cung có chu kỳ <b>${dn.dayMs / 60000} phút ngày – ${dn.nightMs / 60000} phút đêm</b>. Ban ngày nhìn xa khoảng <b>${num(dn.dayRadius)} ô</b>; khi trời tối, tầm nhìn co dần trong ${sec(dn.transitionMs)} còn <b>${num(dn.nightRadius, 1)} ô</b>. Trước khi tối ${sec(dn.warnMs)}, game báo “Trời sắp tối”.</p>
    <p>Vùng cam báo đòn luôn được vẽ trên lớp tối — ban đêm vẫn thấy đòn sắp tới. Đứng gần trạm sạc, đèn trụ, dùng <b>Đèn lồng</b> hoặc mang <b>pet</b> để soi rộng hơn.</p>
  </div>
  ${tutCard('night', '#6A3DE8')}
</div>
${h2('Bị lạc? Bấm Gợi ý')}
<div class="two">
  <div><p>Nhấn <kbd>G</kbd> (hoặc nút <b>Gợi ý</b>) để đổi mức gợi ý, bấm tiếp để tăng dần:</p>
  <ol class="hints">${HINT_MSG.slice(1).map((h) => `<li>${esc(h.replace(/^Gợi ý \d: /, ''))}</li>`).join('')}</ol>
  <p class="small muted">Bấm thêm lần nữa để tắt. Bản đồ lớn: phím <kbd>M</kbd> hoặc chạm bản đồ nhỏ.</p></div>
  ${callout('Lưu tự động', 'Game lưu ở trạm sạc, mỗi 30 giây, khi tạm dừng, mở balo hoặc chuyển sang ứng dụng khác. Vào lại sẽ tiếp tục ở trạm sạc gần nhất; cửa, rương và quái đã hạ được giữ nguyên.', '#2DE2FF')}
</div>`,
  );
}

function touchDiagram() {
  // Sơ đồ màn hình điện thoại ngang theo bố cục TouchControls (cần ảo trái, J/K/L/Space + E + Máu phải, hàng trên Dừng · Balo · Gợi ý).
  const btn = (x, y, r, t, c, label = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="1.4"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" font-size="${t.length > 2 ? 5.5 : r > 11 ? 11 : 9}" font-weight="800" fill="#fff">${t}</text>${label ? `<text x="${x}" y="${y + r + 9}" text-anchor="middle" font-size="7" fill="#C9D1DE">${label}</text>` : ''}`;
  const pill = (x, y, t) => `<rect x="${x - 17}" y="${y - 8}" width="34" height="16" rx="8" fill="#ffffff" fill-opacity=".1" stroke="#C9D1DE" stroke-width=".8"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-size="7.5" fill="#fff">${t}</text>`;
  return `<svg class="touch" viewBox="0 0 320 170" role="img" aria-label="Bố cục nút cảm ứng">
  <rect x="2" y="2" width="316" height="166" rx="18" fill="#14122B" stroke="#3A3360" stroke-width="3"/>
  <rect x="12" y="10" width="296" height="150" rx="10" fill="#1E1B3A"/>
  <rect x="18" y="16" width="70" height="20" rx="4" fill="#ffffff" fill-opacity=".08"/><text x="22" y="29" font-size="7" fill="#C9D1DE">Máu · Mana · Cấp</text>
  <rect x="232" y="16" width="70" height="20" rx="4" fill="#ffffff" fill-opacity=".08"/><text x="236" y="29" font-size="7" fill="#C9D1DE">Mục tiêu</text>
  <rect x="260" y="40" width="42" height="30" rx="4" fill="#2DE2FF" fill-opacity=".12" stroke="#2DE2FF" stroke-width=".6"/><text x="281" y="58" text-anchor="middle" font-size="6.5" fill="#2DE2FF">Bản đồ</text>
  ${pill(125, 26, 'II Dừng')}${pill(160, 26, '▣ Balo')}${pill(195, 26, '? Gợi ý')}
  <circle cx="62" cy="118" r="30" fill="#ffffff" fill-opacity=".06" stroke="#C9D1DE" stroke-width="1" stroke-dasharray="3 3"/>
  <circle cx="62" cy="118" r="12" fill="#ffffff" fill-opacity=".25"/>
  <text x="62" y="160" text-anchor="middle" font-size="7" fill="#C9D1DE">Cần điều khiển ảo</text>
  ${btn(272, 122, 17, 'J', '#FF7A1A')}
  ${btn(236, 136, 11, 'K', '#2DE2FF')}${btn(230, 106, 11, 'L', '#9BFF3C')}${btn(258, 88, 11, 'Space', '#FFD23F')}
  ${btn(196, 138, 10, 'E', '#C9D1DE')}${btn(196, 106, 9, '✚', '#FF4D4D')}
  <text x="160" y="92" text-anchor="middle" font-size="9" fill="#9BFF3C">● anh hùng</text>
</svg>`;
}

// ------------------------------------------------------------------ 4. VÙNG
const REGION_MECH = {
  forest: [['spike_2', 'Bẫy gai'], ['key', 'Chìa lá'], ['door_locked', 'Cửa khóa'], ['light_pillar_on', 'Đèn trụ']],
  crystal_mine: [['rail_h', 'Đường ray'], ['cart_0', 'Xe mỏ'], ['switch_on', 'Công tắc'], ['crystal_door_closed', 'Cửa pha lê'], ['rock_1', 'Đá rơi'], ['portal_on', 'Cổng sinh quái']],
  mist_swamp: [['fog_lamp_on', 'Đèn xua sương'], ['bridge_broken', 'Cầu gãy'], ['bridge_part', 'Bộ phận cầu'], ['geyser_1', 'Bùn phun']],
  gear_citadel: [['piston_1', 'Búa piston'], ['trap_switch', 'Cần tắt búa'], ['conveyor_0', 'Băng chuyền'], ['shift_block', 'Tường đổi chỗ'], ['turntable', 'Phòng xoay']],
  sun_moon_castle: [['sun_lens', 'Thấu kính'], ['mirror', 'Gương xoay'], ['receptor_on', 'Bộ thu'], ['sun_gate_closed', 'Cửa nắng'], ['sun_disc', 'Đĩa nhật/nguyệt'], ['stair', 'Cầu tầng trên']],
};
const REGION_TUT = {
  forest: ['hazard'],
  crystal_mine: ['minecart', 'hazard'],
  mist_swamp: ['fogLamp', 'bridge'],
  gear_citadel: ['conveyor', 'rotroom', 'anchor'],
  sun_moon_castle: ['lightchain', 'layers'],
};
const ROLE_VI = { melee: 'Cận chiến', ranged: 'Đánh xa', shield: 'Khiên', support: 'Hỗ trợ' };
const BEHAVIOR_VI = {
  dasher: 'Báo trước rồi lao thẳng tới một đoạn.',
  shooter: 'Giữ khoảng cách, bắn đạn chậm theo đường thẳng.',
  rammer: 'Khiên chặn đòn phía trước — vòng ra sau hoặc chờ lúc khiên mở.',
  slam: 'Giơ nắm đấm, nện sóng xung kích tròn quanh mình; sau đó cắm đất (sơ hở).',
  fan: 'Ngắm 3 đường rồi bắn 3 mảnh pha lê theo hình quạt hẹp.',
  support: '',
  lob: 'Ném bào tử rơi đúng vòng cam, để lại mây làm chậm.',
  burrow: 'Chui vào sương, trồi lên ở vòng cam rồi đứng thở.',
  saw: 'Chìa cót quay nhanh dần rồi xoay cưa vòng quanh mình.',
  rivet: 'Ngắm một hàng rồi bắn loạt 3 đinh tán bay chậm.',
  dive: 'Bay lên, đáp xuống vòng cam tạo sóng, rồi đứng thở.',
  beam: 'Dải cam chạy tới tường rồi phun tia trăng.',
};
const SUPPORT_VI = {
  ward: 'Dựng khiên pha lê đỡ 1 đòn cho quái gần — hạ trụ là khiên vỡ.',
  heal: 'Vòng hồi máu cho quái quanh mình — nên hạ trước.',
  repair: 'Tia sửa chữa nối tới một đồng đội; tường chắn là đứt tia.',
};
const enemyDesc = (e) => {
  let d = e.behavior === 'support' ? SUPPORT_VI[e.support?.kind] ?? '' : BEHAVIOR_VI[e.behavior] ?? '';
  if (e.shield?.deflect === 'glance') d += ' Đạn bắn vào mặt khiên bị bật lệch.';
  if (e.shield?.deflect === 'mirror') d += ' Mai gương dội đạn ngược lại.';
  return d;
};

function sRegions() {
  const village = D.regions.find((r) => r.id === 'village');
  const vill = `<div class="region village" style="--c:${village.gateColor}">
  <div class="rg-head"><div><div class="kicker">Căn cứ</div><h2>${esc(village.name)}</h2><p>${esc(village.blurb)}. Không có quái, không có ngày đêm. Tháp Đèn Trụ có ${D.regions.filter((r) => r.bossId).length} đoạn năng lượng — mỗi vùng hoàn thành thắp sáng một đoạn theo màu cổng vùng.</p></div>
  <div class="rg-tiles">${tile('village', 'tower_8', 15)}${tile('village', 'pedestal', 15)}${tile('village', 'mailbox', 15)}${tile('village', 'outpost', 15)}</div></div>
</div>`;
  const blocks = D.regions
    .filter((r) => r.levelRange)
    .map((r) => {
      const enemies = D.enemies.filter((e) => e.regionId === r.id);
      const mech = (REGION_MECH[r.id] ?? []).filter(([f]) => hasFrame(`tiles_${r.id}`, f));
      const tuts = (REGION_TUT[r.id] ?? []).filter((t) => TUT[t]);
      return `<div class="region" style="--c:${r.gateColor}">
  <div class="rg-head">
    <div class="rg-title"><div class="kicker">Vùng ${r.index} · cấp ${r.levelRange[0]}–${r.levelRange[1]} · mê cung tham chiếu ${r.mazeSize}×${r.mazeSize} ô</div><h2>${esc(r.name)}</h2><p>${esc(r.blurb)}.</p></div>
    <div class="rg-boss">${img(`boss_${r.bossId}`, 'idle_down', { h: 34, max: 260 })}<div><small>Boss</small><b>${esc(r.bossName)}</b><span>${esc(r.lairName)}</span></div></div>
  </div>
  <div class="rg-body">
    <div class="rg-col"><div class="cc-sub">Quái trong vùng</div><div class="rg-enemies">${enemies
      .map((e) => `<div class="mini">${img(e.atlas, 'idle_down', { h: 20 })}<span>${esc(e.name)}</span></div>`)
      .join('')}</div></div>
    <div class="rg-col"><div class="cc-sub">Cơ chế đặc trưng</div><div class="rg-mech">${mech.map(([f, t]) => `<div class="mech">${tile(r.id, f, 11)}<span>${esc(t)}</span></div>`).join('')}</div></div>
  </div>
  ${tuts.length ? `<div class="rg-tuts">${tuts.map((t) => `<div><b>${esc(TUT[t].title)}.</b> ${esc(TUT[t].body)}</div>`).join('')}</div>` : ''}
</div>`;
    })
    .join('');
  return section(
    'vung',
    '04',
    'Màn chơi & các vùng',
    'Làng Đom Đóm + 5 vùng mê cung',
    `<p class="lead">Thế giới gồm Làng Đom Đóm và ${D.regions.filter((r) => r.levelRange).length} vùng mê cung đi theo thứ tự. Mỗi lần vào vùng, game <b>tạo một mê cung mới</b> theo kích thước và cơ chế của vùng: lối chính chia chặng bằng cửa khóa, chìa nằm ở ngõ cụt chặng trước, rương ở các nhánh phụ, trạm sạc rải dọc đường. Vùng sau lớn hơn, có cơ chế mới và quái mạnh hơn.</p>
${callout('Mở vùng mới', 'Vùng kế tiếp mở <b>vĩnh viễn</b> khi đã thanh tẩy boss vùng hiện tại theo tuyến truyện <b>và</b> đi ra tới lối thoát. Cấp vùng chỉ là khuyến nghị — quái vùng cũ không tăng cấp theo người chơi, nên quay lại luyện tập thoải mái.', '#9BFF3C')}
${vill}
${blocks}
${callout('Luật chung của mọi mê cung', 'Công tắc và cần gạt luôn gạt lại được, không khóa đường. Rương đã mở giữ nắp mở. Cửa phòng boss có trạm sạc ngay bên ngoài. Tường đổi chỗ không bao giờ nhốt người chơi.', '#2DE2FF')}`,
  );
}

// ------------------------------------------------------------------ 5. NHIỆM VỤ
function sQuests() {
  const main = D.story.quests.filter((q) => q.kind === 'main');
  const side = D.story.quests.filter((q) => q.kind === 'side');
  const ep = D.story.quests.find((q) => q.kind === 'epilogue');
  const seals = Object.fromEntries(PILLARS.map((r) => [r[0], r[2]]));
  const chRows = (CHAPTERS.length ? CHAPTERS : [...new Set(main.map((q) => q.chapter))].map((n) => ({ n, title: '', from: 0, to: 0 })))
    .map((ch) => {
      const qs = main.filter((q) => q.chapter === ch.n);
      const reg = regionById[qs[0]?.region];
      const givers = [...new Set(qs.map((q) => npcStory[q.giver]?.name ?? q.giver))].join(', ');
      const ms = qs.map((q) => q.grants?.milestone).filter(Boolean);
      const seal = qs.some((q) => (q.grants?.flags ?? []).some((f) => /^compass:[1-5]$/.test(f))) ? seals[reg?.name] : '';
      return `<tr><td class="c"><b class="chn" style="background:${reg?.gateColor}">${ch.n}</b></td><td><b>${esc(ch.title)}</b><div class="small muted">${esc(reg?.name ?? '')} · cấp ${ch.from}–${ch.to} · ${esc(givers)}</div></td><td class="small">${qs.map((q) => esc(q.title)).join(' · ')}</td><td class="small">${ms
        .map((m) => `<span style="color:${rarityById[m.rarity]?.color === '#F2FBFF' ? '#8A6BFF' : rarityById[m.rarity]?.color === '#C9D1DE' ? '#5B6478' : rarityById[m.rarity]?.color}">◆</span> Bộ “${esc(m.title)}”`)
        .join('<br>')}${seal ? `<br><b class="seal">✦ ${md(seal)}</b>` : ''}</td></tr>`;
    })
    .join('');
  const chainRows = CHAINS.map((c) => {
    const qs = side.filter((q) => q.id.startsWith(`SQ-${c.code}-`));
    const row = CHAIN_ROWS.find((r) => r[0] === c.name);
    const giver = npcStory[qs[0]?.giver]?.name ?? '';
    return `<tr><td><b>${esc(c.name)}</b><div class="small muted">${esc(giver)} · ${qs.length} chặng</div></td><td class="small">${esc(row?.[1] ?? '')}</td><td class="small">${esc(row?.[2] ?? '')}</td></tr>`;
  }).join('');
  const regionDots = (ids) => D.regions.filter((r) => r.levelRange).map((r) => `<span class="rd" style="background:${ids.includes(r.id) ? r.gateColor : 'transparent'};border-color:${r.gateColor}" title="${esc(r.name)}"></span>`).join('');
  const rq = D.quests.templates
    .map((t) => `<tr><td class="c small muted">RQ${String(t.type).padStart(2, '0')}</td><td><b>${esc(t.name)}</b><div class="small">${esc(t.goal.replace('{n}', 'vài'))}</div></td><td class="small">${esc(t.hint)}</td><td class="c nowrap">${regionDots(t.regions)}</td></tr>`)
    .join('');
  const diffs = D.quests.difficulties.map((d) => `<div class="diff">${chip(d.name, d.id === 'medium' ? '#9BFF3C' : d.id === 'hard' ? '#FF7A1A' : '#FF4D4D')}<span>EXP ×${num(d.rewardMul, 2)} · vàng ×${num(d.goldMul, 1)}</span></div>`).join('');
  return section(
    'nhiem-vu',
    '05',
    'Nhiệm vụ',
    'Nhiệm vụ chính · nhiệm vụ phụ · hợp đồng vùng',
    `<div class="qkinds">
  <div style="--c:#FF7A1A"><b>${main.length} nhiệm vụ chính</b><span>${CHAPTERS.length} chương kể câu chuyện chính, đưa nhân vật từ cấp 1 tới ${P.maxLevel}. Cần đủ cấp và xong nhiệm vụ trước. Chỉ chơi tuyến chính vẫn xem được kết thúc trọn vẹn.</span></div>
  <div style="--c:#2DE2FF"><b>${side.length} nhiệm vụ phụ có truyện</b><span>${CHAINS.length} chuỗi × ${side.length / Math.max(1, CHAINS.length)} chặng qua các vùng. Không bắt buộc, không hết hạn; thưởng vàng, đồ chọn được, công thức, sách kỹ năng.</span></div>
  <div style="--c:#9BFF3C"><b>${D.quests.templates.length} loại hợp đồng</b><span>Nhận ở người giữ trạm vùng trong làng; mỗi lần là một mê cung mới với mục tiêu theo vùng — chơi lại thoải mái.</span></div>
</div>
${h2('Tuyến chính', `${CHAPTERS.length} chương · ${main.length} nhiệm vụ`)}
<table class="tbl quests"><thead><tr><th style="width:7%"></th><th style="width:30%">Chương</th><th>Các nhiệm vụ</th><th style="width:24%">Trang bị mốc · Ấn</th></tr></thead><tbody>${chRows}</tbody></table>
${ep ? `<p class="small"><b>Kết truyện — ${esc(ep.title)}</b> (sau ${esc(main[main.length - 1].id)}): ${esc(ep.rewardText ?? '')}</p>` : ''}
<p class="small muted">Trang bị mốc là phần thưởng cố định đúng nghề, không ngẫu nhiên. Mỗi Ấn cốt truyện thắp một ô của La Bàn Năm Nhịp — công cụ nhiệm vụ không chiếm ô trang bị, không bán được.</p>
<div class="keep">${h2('Nhiệm vụ phụ', `${CHAINS.length} chuỗi`)}
<table class="tbl"><thead><tr><th style="width:30%">Chuỗi</th><th>Bé sẽ làm gì</th><th style="width:32%">Phần thưởng nổi bật</th></tr></thead><tbody>${chainRows}</tbody></table></div>
${h2('Hợp đồng vùng', 'chọn loại + độ khó')}
<div class="diffs">${diffs}<span class="small muted">Khó hơn = nhiều quái canh hơn, thưởng cao hơn.</span></div>
<table class="tbl compact rq"><thead><tr><th style="width:7%">Mã</th><th style="width:30%">Hợp đồng · mục tiêu</th><th>Mẹo trong game</th><th style="width:16%">Vùng</th></tr></thead><tbody>${rq}</tbody></table>
<p class="small muted">Chấm màu = vùng có loại hợp đồng đó (theo thứ tự ${D.regions.filter((r) => r.levelRange).map((r) => esc(r.name)).join(', ')}). Riêng “${esc(D.quests.workshop.name)}” là nhiệm vụ một lần mở Xưởng sau khi thanh tẩy ${esc(regionById.forest.bossName)}.</p>`,
  );
}

// ------------------------------------------------------------------ 6. KỸ NĂNG
function sSkills() {
  const timeline = P.skillUnlocks
    .map((u) => {
      const label = u.unlock === 'pet_quest' ? 'Bạn đồng hành' : PACK_NAME[u.unlock] ?? u.unlock;
      const key = u.unlock === 'pet_quest' ? 'Pet' : D.skills.find((s) => s.unlock === u.unlock && !s.variantOf)?.key;
      return `<div class="tl"><b>Cấp ${u.level}</b><span>${esc(label)}</span>${key ? `<kbd>${esc(KEY_LABEL[key] ?? key)}</kbd>` : ''}${u.story ? `<small>sau ${esc(u.story)}</small>` : ''}</div>`;
    })
    .join('<div class="tl-line"></div>');
  const perClass = D.classes
    .map((c) => {
      const base = D.skills.filter((s) => s.classId === c.id && !s.variantOf);
      const rows = base
        .map((s) => {
          const v = D.skills.find((x) => x.variantOf === s.id);
          const ic = hasFrame('icons_skills', s.id) ? icon('icons_skills', s.id, 10) : `<span class="ico keyico" style="--c:${c.color}">${esc(KEY_LABEL[s.key] ?? s.key)}</span>`;
          const vrow = v
            ? `<div class="variant">${hasFrame('icons_skills', v.id) ? icon('icons_skills', v.id, 7) : ''}<div><b>Biến thể · ${esc(v.name)}</b> <span class="muted">(${v.manaCost} mana · ${num(v.cooldownMs / 1000, 1)} s)</span> — ${esc(v.desc)}</div></div>`
            : '';
          return `<tr><td class="c">${ic}</td><td><b>${esc(s.name)}</b><div class="small muted">${esc(PACK_NAME[s.unlock])} · cấp ${unlockLevel(s.unlock)}</div></td><td class="c"><kbd>${esc(KEY_LABEL[s.key] ?? s.key)}</kbd></td><td class="c">${s.manaCost}</td><td class="c">${num(s.cooldownMs / 1000, 1)} s</td><td>${esc(s.desc)}${vrow}</td></tr>`;
        })
        .join('');
      const passives = P.passives.filter((p) => p.classId === c.id).map((p) => `<span class="passive"><b>${esc(p.name)}</b> ${esc(p.desc)} <small>(${esc(PACK_NAME[p.unlock])})</small></span>`).join('');
      return `<div class="skill-class" style="--c:${c.color}">
  <div class="sk-head">${img(CLASS_KIT[c.id].m, 'idle_down', { h: 16 })}<h3>${esc(c.name)}</h3><div class="passives"><small>Nội tại tự có:</small> ${passives}</div></div>
  <table class="tbl compact skills"><thead><tr><th style="width:9%"></th><th style="width:20%">Kỹ năng</th><th style="width:6%">Phím</th><th style="width:7%">Mana</th><th style="width:9%">Hồi chiêu</th><th>Tác dụng</th></tr></thead><tbody>${rows}</tbody></table>
</div>`;
    })
    .join('');
  const sb = P.skillBooks;
  const runes = (sb?.runes ?? []).map((r) => `<div class="rune">${itemIcon(`rune_${r.id}`, 10)}<div><b>${esc(r.name)}</b><span>${esc(r.desc)}</span></div></div>`).join('');
  return section(
    'ky-nang',
    '06',
    'Kỹ năng',
    'Đánh thường J · kỹ năng K · L · Space',
    `<p class="lead">Nút <kbd>J</kbd> là đánh thường theo vũ khí. Kỹ năng tốn <b>mana</b> (thanh xanh, tự hồi ${num(D.combat.manaRegenPerSec)} điểm/giây) và cần chờ <b>hồi chiêu</b>. Kỹ năng mở dần theo cấp và theo tuyến truyện:</p>
<div class="timeline">${timeline}</div>
<p class="small muted">Ở cấp ${unlockLevel('pack_1')}, kỹ năng Gói I thay cho kỹ năng nhập môn ở phím K. Mỗi gói mở thêm một nội tại tăng chỉ số.</p>
${perClass}
${sb ? `${h2('Sách kỹ năng', 'không bắt buộc — đi theo tuyến chính vẫn đủ sức')}
<div class="grid3">
  ${callout('Trang sách → nâng bậc', `${itemIcon('book_page', 8)} Dùng trang để nâng bậc kỹ năng gói đã mở: bậc 1→2 tốn ${sb.tierCost[0]} trang, bậc 2→3 tốn ${sb.tierCost[1]} trang. Mỗi bậc hồi chiêu nhanh hơn ${pct(sb.tierCdr)} và mạnh hơn ${pct(sb.tierPower)}.`, '#FFD23F')}
  ${callout('Sách biến thể → dạng thứ hai', `${itemIcon('skill_book', 8)} Mở dạng thứ hai của kỹ năng Gói I hoặc Gói II (xem dòng “Biến thể” trong bảng). Ở làng đổi qua lại miễn phí. Thiếu sách thì đổi ${sb.pagesPerBook} trang lấy 1 sách.`, '#B266FF')}
  ${callout('Ô Ấn (kỹ năng bậc 3)', `Kỹ năng bậc 3 có một ô Ấn. Chế Ấn ở Xưởng bằng ${sb.rune.shards} mảnh boss + ${sb.rune.badges} huy hiệu cùng vùng; tháo/gắn miễn phí ở làng.`, '#2DE2FF')}
</div>
<div class="runes">${runes}</div>
<p class="small muted">Trang sách có từ chuỗi nhiệm vụ phụ “Những lá thư không lạc”, rương chọn một và các hợp đồng ${D.quests.reward.pages.templates.map((t) => esc(D.quests.templates.find((x) => x.id === t)?.name ?? t)).join(', ')}.</p>` : ''}`,
  );
}

// ------------------------------------------------------------------ 7. VẬT PHẨM & TRANG BỊ
function sItems() {
  const slotIcon = (s) => (s.id === 'pet' ? icon('pet_titach', 'idle_down', 8) : itemIcon(s.id === 'weapon' ? 'sword' : s.id, 8));
  const slots = D.slots.map((s) => `<div class="slot">${slotIcon(s)}<span>${esc(s.name)}</span>${s.inSet ? '<i title="Thuộc bộ">●</i>' : ''}</div>`).join('');
  const rar = D.rarities
    .map((r) => `<tr><td>${icon('icons_core', `rarity_${r.id}`, 7)}</td><td><b style="color:${r.id === 'mythic' ? '#8A6BFF' : r.id === 'common' ? '#5B6478' : r.color}">${esc(r.name)}</b></td><td class="c"><span class="swatch" style="background:${r.color}"></span></td><td class="c">${r.affixCount}</td><td class="c">×${num(r.statMultiplier, 2)}</td><td class="c">${pct(D.loot.sources.enemy.rarityWeights[r.id] / 100)}</td><td class="c">${pct(D.loot.sources.boss.rarityWeights[r.id] / 100)}</td></tr>`)
    .join('');
  const weapons = D.weaponTypes
    .map((w) => {
      const users = D.classes.filter((c) => c.weapons.includes(w.id)).map((c) => c.name).join(', ');
      return `<div class="wt">${itemIcon(w.id, 10)}<div><b>${esc(w.name)}</b><span>${esc(users)} · ${w.hands} tay · ${w.ranged ? 'tầm xa' : 'cận chiến'}</span></div></div>`;
    })
    .join('');
  const classSets = D.sets.filter((s) => s.classAffinity);
  const regionSets = D.sets.filter((s) => s.regionId);
  const setIcon = (s) => (s.classAffinity ? itemIcon({ guardian: 'set_dawn_guard', ranger: 'set_wind_traveler', mage: 'set_star' }[s.classAffinity], 9) : itemIcon(`set_${s.id}_armor`, 9));
  const setRow = (s) =>
    `<tr><td class="c">${setIcon(s)}</td><td><b>${esc(s.name)}</b><div class="small muted">${s.classAffinity ? `Bộ nghề ${esc(classById[s.classAffinity].name)}` : `Bộ vùng ${esc(regionById[s.regionId].name)}`} · ${s.slots.length} món</div></td>${s.bonuses
      .map((b) => `<td class="small">${esc(b.text)}</td>`)
      .join('')}</tr>`;
  const price = Object.fromEntries(D.shop.counter.map((c) => [c.consumableId, c.price]));
  const ICON_C = { hp_potion: 'potion_hp', mana_potion: 'potion_mana' };
  const cons = D.consumables
    .map((c) => `<tr><td class="c">${itemIcon(ICON_C[c.id] ?? c.id, 8)}</td><td><b>${esc(c.name)}</b></td><td>${esc(stripNote(c.note))}</td><td class="c">${price[c.id] ? `${price[c.id]} vàng` : '<span class="muted">rơi / thưởng</span>'}</td></tr>`)
    .join('');
  const mats = D.regions
    .filter((r) => r.levelRange)
    .map((r) => {
      const ms = D.materials.filter((m) => m.regionId === r.id);
      return `<div class="matrow" style="--c:${r.gateColor}"><b>${esc(r.name)}</b>${ms.map((m) => `<span class="mat">${itemIcon(`mat_${m.regionId}_${m.kind}`, 8)}${esc(m.name)}</span>`).join('')}</div>`;
    })
    .join('');
  const recipesByRegion = ['moss', 'crystal', 'mist', 'citadel', 'sunmoon'].map((p, i) => {
    const rs = D.recipes.filter((r) => r.id.startsWith(p + '_') && !r.tutorial);
    const reg = D.regions.filter((r) => r.levelRange)[i];
    if (!rs.length) return '';
    const rars = [...new Set(rs.map((r) => r.rarity))].map((x) => rarityById[x].name).join(' / ');
    const unlock = [...new Set(rs.map((r) => r.unlockText))][0];
    return `<tr><td><span class="dot" style="background:${reg.gateColor}"></span><b>${esc(reg.name)}</b></td><td class="c">${rs.length}</td><td class="c">${rs[0].level}</td><td>${esc(rars)}</td><td class="small">${esc(unlock)}</td></tr>`;
  }).join('');
  const lootRows = [
    ['enemy', 'Quái thường'],
    ['elite', 'Quái tinh anh'],
    ['chest', 'Rương'],
    ['treasure', 'Kho báu (hợp đồng)'],
    ['boss', 'Boss'],
  ]
    .map(([k, n]) => {
      const s = D.loot.sources[k];
      return `<tr><td><b>${n}</b></td><td class="c">${pct(s.equipChance)}</td><td class="c">${pct(s.consumableChance)}</td><td><div class="rarbar">${D.rarities.map((r) => (s.rarityWeights[r.id] ? `<i style="width:${s.rarityWeights[r.id]}%;background:${r.color}" title="${esc(r.name)}"></i>` : '')).join('')}</div></td></tr>`;
    })
    .join('');
  const gallery = regionSets
    .map((st) => {
      const reg = regionById[st.regionId];
      const its = D.items.filter((i) => i.setId === st.id && i.icon && hasFrame('icons_items', i.icon));
      return `<div class="gal-row" style="--c:${reg.gateColor}"><div class="gal-name"><b>${esc(st.name)}</b><span>${esc(reg.name)} · cấp ${reg.levelRange[0]}–${reg.levelRange[1]}</span></div>${its
        .map((i) => `<div class="gal-it">${itemIcon(i.icon, 11)}<span>${esc(i.name)}</span></div>`)
        .join('')}</div>`;
    })
    .join('');
  const lb = D.loot.boss;
  return section(
    'vat-pham',
    '07',
    'Vật phẩm & trang bị',
    'Ô trang bị · độ hiếm · bộ đồ · tiêu hao · chế tạo · cửa hàng',
    `<p class="lead">Đồ rơi <b>tự bay vào balo</b> — không cần nhặt. Balo không giới hạn, có lọc và tìm kiếm; món “Phù hợp hơn” được đánh dấu xanh. Có ${D.items.length} mẫu trang bị, mỗi món sinh ra với cấp, độ hiếm và thuộc tính phụ riêng.</p>
${h2('Ô trang bị', `${D.slots.length} ô`)}
<div class="slots">${slots}</div>
<p class="small muted">● = món có thể thuộc một bộ (đủ 2/4/6 món được thưởng thêm). Vũ khí hai tay khóa ô khiên.</p>
<div class="two">
  <div>${h2('Độ hiếm')}
  <table class="tbl compact"><thead><tr><th></th><th>Độ hiếm</th><th>Màu</th><th>Thuộc tính phụ</th><th>Chỉ số</th><th>Quái rơi</th><th>Boss rơi</th></tr></thead><tbody>${rar}</tbody></table>
  <p class="small muted">Mỗi độ hiếm có màu và hình khung riêng để bé phân biệt cả khi không nhìn màu. Hai cột cuối: tỉ lệ độ hiếm khi một món đồ rơi ra.</p></div>
  <div>${h2('Loại vũ khí')}<div class="wts">${weapons}</div></div>
</div>
${h2('Bộ trang bị', `${classSets.length} bộ nghề + ${regionSets.length} bộ vùng`)}
<table class="tbl compact sets"><thead><tr><th style="width:8%"></th><th style="width:26%">Bộ</th><th>2 món</th><th>4 món</th><th>6 món</th></tr></thead><tbody>${[...classSets, ...regionSets].map(setRow).join('')}</tbody></table>
${h2('Đồ tiêu hao')}
<table class="tbl compact"><thead><tr><th style="width:8%"></th><th style="width:22%">Tên</th><th>Tác dụng</th><th style="width:16%">Giá ở quầy</th></tr></thead><tbody>${cons}</tbody></table>
${h2('Nguyên liệu boss')}
<p>Mảnh, Lõi và Huy hiệu vùng <b>chỉ rơi từ boss</b> (mỗi trận thắng: ${lb.shards[0]}–${lb.shards[1]} mảnh, ${lb.badges} huy hiệu, ${pct(lb.coreChance)} cơ hội có lõi). Dùng để chế tạo ở Xưởng; đổi ${lb.badgesPerCore} huy hiệu lấy 1 lõi.</p>
<div class="mats">${mats}</div>
${h2('Xưởng của Bác Mộc')}
<p>Chọn công thức, xem trước món sẽ nhận, bấm Chế tạo — <b>luôn thành công</b>, không quay số. Công thức mở qua nhiệm vụ thợ rèn từng vùng.</p>
<table class="tbl compact"><thead><tr><th style="width:26%">Vùng</th><th style="width:12%">Công thức</th><th style="width:8%">Cấp</th><th style="width:20%">Độ hiếm</th><th>Mở bằng</th></tr></thead><tbody>${recipesByRegion}</tbody></table>
<div class="two">
  <div>${h2('Cửa hàng của Cô Bông')}
  <p>Mỗi lần mở có <b>${D.shop.offerCount} món</b> mới, ít nhất ${D.shop.minUsable} món dùng được ngay. Thích mà chưa đủ vàng thì <b>Ghim</b> (tối đa ${D.shop.maxPins} món) — món ghim giữ nguyên giá, không hết hạn. Quầy thiết yếu luôn bán ${D.shop.counter.map((c) => esc(D.consumables.find((x) => x.id === c.consumableId)?.name.toLowerCase() ?? c.consumableId)).join(', ')}.</p></div>
  <div style="padding-top:5mm">${tutCard('autosell', '#9BFF3C')}</div>
</div>
${h2('Đồ rơi từ đâu?')}
<table class="tbl compact"><thead><tr><th style="width:22%">Nguồn</th><th style="width:14%">Có trang bị</th><th style="width:14%">Có đồ tiêu hao</th><th>Độ hiếm khi có trang bị</th></tr></thead><tbody>${lootRows}</tbody></table>
<p class="small muted">Thanh màu theo thứ tự ${D.rarities.map((r) => esc(r.name)).join(' → ')}. ${pct(D.loot.classBias)} trang bị rơi ra hợp nghề đang chơi.</p>
${h2('Trang bị bộ vùng', 'mỗi vùng một bộ 7 món, rơi trong dải cấp của vùng')}
<div class="gallery">${gallery}</div>`,
  );
}

// ------------------------------------------------------------------ 8. QUÁI VẬT & BOSS
const BOSS_INFO = {
  moss_bear: { phases: 2, text: 'Xe tăng rêu: Húc Lao (đâm vào cột thì bị choáng 3 giây) và Dậm Xích. Còn nửa máu thì biến hình đứng hai chân: bắn Pháo Bào Tử, húc hai lần, rêu tối làm chậm lan ra góc phòng.' },
  crystal_crab: { phases: 2, text: 'Kẹp Đập và Lướt Ngang theo đường ray. Đỗ trên ray thì giẫm công tắc cùng hàng — xe mỏ lao tới làm cua lật ngửa, lộ lõi. Dạng pháo bắn Tia Lăng Kính (nấp sau cột pha lê) và Mưa Pha Lê.' },
  giant_mushroom: { phases: 3, text: 'Dậm Bùn và bào tử để lại bùn tím làm chậm. Giai đoạn 2 sương phủ phòng — thắp đủ 3 đèn tín hiệu để xua sương. Giai đoạn 3 lùi về đảo: đứng trên ô lime để nối 2 đoạn cầu.' },
  mech_knight: { phases: 3, text: 'Khiên tháp chặn mọi đòn phía trước — vòng ra sau hoặc chờ khiên cắm đất sau Nện Khiên. Mở giáp bắn Pháo Hơi Nước giữa tường đổi chỗ; cuối cùng Lốc Bánh Răng luôn chừa 2 khe trên phòng xoay.' },
  eclipse_dragon: { phases: 3, text: 'Hơi Thở Nhật Quang và Quật Đuôi. Bay lên đổi ngày – đêm mỗi 20 giây: ban ngày bổ nhào, ban đêm cầu trăng. Nhật Thực Toàn Phần: đánh vào Gương Hội Tụ để xoay tia phản ngược trúng lõi.' },
};
function sEnemies() {
  const regions = D.regions.filter((r) => r.levelRange);
  const creeps = regions
    .map((r) => {
      const es = D.enemies.filter((e) => e.regionId === r.id);
      return `<div class="creep-region" style="--c:${r.gateColor}"><div class="cr-name">${esc(r.name)}</div><div class="creeps">${es
        .map((e) => `<div class="creep"><div class="cart">${img(e.atlas, 'idle_down', { h: 26 })}</div><div><b>${esc(e.name)}</b>${chip(ROLE_VI[e.role] ?? e.role, r.gateColor, true)}<p>${esc(enemyDesc(e))}</p></div></div>`)
        .join('')}</div></div>`;
    })
    .join('');
  const bosses = regions
    .map((r) => {
      const info = BOSS_INFO[r.bossId] ?? { phases: '', text: '' };
      const lastPhase = info.phases >= 3 ? 'idle_p3_down' : 'idle_p2_down';
      return `<div class="boss" style="--c:${r.gateColor}">
  <div class="boss-art">${img(`boss_${r.bossId}`, 'idle_down', { h: 40, max: 340 })}${hasFrame(`boss_${r.bossId}`, lastPhase) ? img(`boss_${r.bossId}`, lastPhase, { h: 40, max: 340 }) : ''}</div>
  <div class="boss-body"><div class="kicker">${esc(r.name)} · ${esc(r.lairName)} · ${info.phases} giai đoạn</div><h3>${esc(r.bossName)}</h3><p>${esc(info.text)}</p></div>
</div>`;
    })
    .join('');
  const lb = D.loot.boss;
  return section(
    'quai-vat',
    '08',
    'Quái vật & boss',
    `${D.enemies.length} loại quái · ${regions.length} boss`,
    `<p class="lead">Quái là máy móc và sinh vật bị vòng khóa điều khiển. <b>Chạm vào quái không mất máu</b> — chỉ đòn đã báo trước bằng vùng cam mới gây sát thương; sau mỗi đòn quái có lúc nghỉ để bé đánh trả. Mỗi vùng có bốn vai: cận chiến, đánh xa, khiên và hỗ trợ (riêng Rừng có ba). Quái <b>tinh anh</b> to hơn, viền vàng, thưởng ×${num(D.loot.elite.expMultiplier, 1)} EXP và vàng.</p>
${creeps}
<div class="page-break"></div>
${h2('Năm boss', 'thanh tẩy, không tiêu diệt')}
<p>Mỗi vùng kết thúc ở hang boss. Boss có nhiều giai đoạn, mọi đòn đều báo trước 0,8–1 giây, và luôn có <b>sơ hở</b> (choáng, lật ngửa, quỳ nạp lõi…) để đánh vào lõi. Khi biến hình boss bất động, không đánh. Bị hạ giữa trận vẫn giữ mốc máu của giai đoạn đã qua. Thắng xong, boss được <b>thanh tẩy</b>: mắt đổi từ đỏ sang xanh và ở lại giúp cư dân.</p>
<div class="bosses">${bosses}</div>
${callout('Thưởng mỗi lần thắng boss', `EXP và vàng lớn, <b>chắc chắn có trang bị</b> (độ hiếm từ Tốt trở lên), ${lb.shards[0]}–${lb.shards[1]} Mảnh vùng, ${lb.badges} Huy hiệu, ${pct(lb.coreChance)} cơ hội có Lõi. Đánh lại boss đã thanh tẩy vẫn nhận nguyên liệu.`, '#FFD23F')}`,
  );
}

// ------------------------------------------------------------------ 9. TIẾN TRÌNH
function sProgress() {
  const W = 520;
  const H = 150;
  const maxE = expToNext(P.maxLevel - 1);
  const bw = W / (P.maxLevel - 1);
  const bars = Array.from({ length: P.maxLevel - 1 }, (_, i) => {
    const L = i + 1;
    const v = expToNext(L);
    const h = (v / maxE) * (H - 20);
    const reg = D.regions.find((r) => r.levelRange && L >= r.levelRange[0] && L <= r.levelRange[1]);
    return `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${reg?.gateColor ?? '#2DE2FF'}"/>`;
  }).join('');
  const ticks = [1, 10, 20, 30, 40, 49].map((L) => `<text x="${((L - 1) * bw + bw / 2).toFixed(1)}" y="${H + 12}" text-anchor="middle" font-size="9" fill="#5B6478">${L}</text>`).join('');
  const grid = [0.25, 0.5, 0.75, 1].map((f) => `<line x1="0" x2="${W}" y1="${H - f * (H - 20)}" y2="${H - f * (H - 20)}" stroke="#E3E5F0" stroke-width="1"/><text x="${W + 4}" y="${H - f * (H - 20) + 3}" font-size="8.5" fill="#5B6478">${num(f * maxE)}</text>`).join('');
  const chart = `<svg class="chart" viewBox="-4 0 ${W + 50} ${H + 18}" role="img" aria-label="EXP cần để lên mỗi cấp">${grid}${bars}${ticks}</svg>`;
  const milestoneRows = [10, 20, 30, 40, 50].map((L) => `<tr><td class="c"><b>${L}</b></td><td class="c">${num(totalExp(L))}</td><td>${D.regions.find((r) => r.levelRange?.[1] === L)?.bossName ? `Cuối vùng ${esc(D.regions.find((r) => r.levelRange?.[1] === L).name)}` : ''}</td></tr>`).join('');
  const regions = D.regions.filter((r) => r.levelRange);
  const flow = regions
    .map((r, i) => `<div class="rf" style="--c:${r.gateColor}"><small>Vùng ${r.index}</small><b>${esc(r.name)}</b><span>Cấp ${r.levelRange[0]}–${r.levelRange[1]}</span><em>Boss: ${esc(r.bossName)}</em></div>${i < regions.length - 1 ? '<div class="rf-arrow">➜</div>' : ''}`)
    .join('');
  const unlocks = P.skillUnlocks.map((u) => `<li><b>Cấp ${u.level}:</b> ${u.unlock === 'pet_quest' ? 'chọn bạn đồng hành' : `kỹ năng ${esc(PACK_NAME[u.unlock])} (phím ${esc(KEY_LABEL[D.skills.find((s) => s.unlock === u.unlock && !s.variantOf)?.key] ?? D.skills.find((s) => s.unlock === u.unlock && !s.variantOf)?.key)})`}${u.story ? ` — sau nhiệm vụ ${esc(u.story)}` : ''}</li>`).join('');
  return section(
    'tien-trinh',
    '09',
    'Tiến trình',
    'Cấp độ · EXP · mở khóa',
    `<p class="lead">Hạ quái, mở rương, làm nhiệm vụ đều cho <b>EXP</b>. Đủ EXP thì lên cấp: máu, mana, tấn công, phòng thủ tăng ngay. Cấp tối đa là <b>${P.maxLevel}</b>. Riêng phần thưởng EXP cố định của tuyến chính đã đủ đưa nhân vật từ cấp 1 lên ${P.maxLevel} — nhiệm vụ phụ không phải để “cày cấp”.</p>
${h2('EXP cần để lên mỗi cấp', `${num(P.expCurve.a)} + ${num(P.expCurve.b)}×cấp + ${num(P.expCurve.c)}×cấp²`)}
${chart}
<p class="small muted">Màu cột theo vùng có cấp tương ứng.</p>
<div class="two">
  <div>${h2('Tổng EXP tới các mốc')}<table class="tbl compact"><thead><tr><th>Cấp</th><th>Tổng EXP từ cấp 1</th><th>Mốc</th></tr></thead><tbody>${milestoneRows}</tbody></table></div>
  <div>${h2('Mở khóa theo cấp')}<ul class="unlocks">${unlocks}<li><b>Tốc độ chạy:</b> +${pct(P.speedBonusPerMilestone)} ở mỗi cấp ${P.speedMilestones.join(', ')}.</li><li><b>Cửa hàng:</b> mở sau nhiệm vụ “${esc(D.story.quests.find((q) => (q.grants?.flags ?? []).includes('shop:open'))?.title ?? '')}”.</li><li><b>Xưởng:</b> mở sau khi thanh tẩy ${esc(regionById.forest.bossName)}.</li></ul></div>
</div>
${h2('Đường đi qua năm vùng')}
<div class="rflow">${flow}</div>
<p class="small">Mỗi vùng hoàn thành thắp một đoạn tháp Đèn Trụ ở làng. Đi tiếp tới vùng sau khi đã thanh tẩy boss theo tuyến truyện và ra tới lối thoát. Sau khi thắng ${esc(regions[regions.length - 1].bossName)}, có thể quay lại mọi vùng để làm hợp đồng, nhiệm vụ phụ và đánh lại boss lấy nguyên liệu.</p>`,
  );
}

// ------------------------------------------------------------------ 10. PHỤ LỤC
// ------------------------------------------------------------------ (xem thử) BA ANH EM + ẢNH TRONG GAME
const CONTEXT = PREVIEW ? src('Story/00_Context_tu_luyen_va_lien_ket.md') : '';
const IDENTITY = PREVIEW ? (src('Story/01_Kich_ban_tap_chinh.md').match(/\*\*Danh tính hiện hành:\*\*\s*(.+)/) || [])[1] ?? '' : '';
function trioSpread() {
  // Danh tính: Story/01_Kich_ban_tap_chinh.md ("Danh tính hiện hành"); tính cách: Story/00_Context… mục "Ba tuyến nhân vật" (nguyên văn câu đầu).
  const TRIO = [
    { name: 'Bơ', who: 'Anh cả · nam Xạ thủ', sprite: 'ranger_m', cls: 'ranger', symbol: 'Lá' },
    { name: 'Sữa', who: 'Anh hai · nam Hộ vệ', sprite: 'guardian_m', cls: 'guardian', symbol: 'Giọt nước' },
    { name: 'Kem', who: 'Em út · nữ Pháp sư', sprite: 'mage_f', cls: 'mage', symbol: 'Ngôi sao' },
  ];
  const cards = TRIO.map((t) => {
    const m = CONTEXT.match(new RegExp(`### ${t.name} — (.+)\\n\\n(.+)`));
    const tagline = m?.[1] ?? '';
    const first = (m?.[2] ?? '').split(/(?<=\.)\s+/)[0];
    return `<div class="trio-card" style="--c:${classById[t.cls].color}">
  <div class="trio-art">${img(t.sprite, 'idle_down', { h: 44 })}</div>
  <div class="trio-body"><h3>${t.name}</h3><div class="trio-who">${esc(t.who)} · biểu tượng ${esc(t.symbol)}</div>
  <p class="trio-tag">${esc(tagline.charAt(0).toUpperCase() + tagline.slice(1))}</p><p>${esc(first)}</p></div>
</div>`;
  }).join('');
  const concept = join(ROOT, 'Story/Mê Cung Ánh Sáng_ Anh Hùng Nhí.png');
  let art = '';
  if (existsSync(concept)) {
    crops.set('concept-trio', { png: concept, rect: { x: 628, y: 800, w: 564, h: 172 }, w: 1128, h: 344, type: 'jpeg' });
    art = `<figure class="concept"><img src="@@IMG:concept-trio@@" alt=""><figcaption>Tranh ý tưởng: từ dạng nhí đến dạng anh hùng biến hình (Story/Mê Cung Ánh Sáng_ Anh Hùng Nhí.png).</figcaption></figure>`;
  }
  return `${h2('Ba anh em — nhân vật chính của truyện')}
<p>Truyện và truyện tranh đi theo ba anh em cùng một gia đình${IDENTITY ? '' : ''}: <b>Bơ</b>, <b>Sữa</b> và <b>Kem</b>. Trong game, bé vẫn <b>tự chọn bất kỳ nghề và nhân vật nam/nữ nào</b> — ba anh em là người dẫn chuyện, không giới hạn lựa chọn của người chơi.</p>
<div class="trio">${cards}</div>
${art}`;
}

const GALLERY = [
  ['region-forest', 'Khám phá mê cung Rừng Đom Đóm ban ngày, pet Cáo Máy đi theo.', 'wide'],
  ['night', 'Ban đêm: tầm nhìn co lại quanh anh hùng.'],
  ['skill-ranger-l', 'Xạ thủ dùng Bẫy Dây Leo (L) giữa đám golem pha lê.'],
  ['attack-mage', 'Pháp sư phóng cầu sáng — số sát thương bật lên khi trúng.'],
  ['boss-forest', 'Vào hang Gấu Rêu: tên boss và thanh máu hiện ở trên cùng.'],
  ['boss-crystal_mine', 'Cua Xe Khoan trúng đòn trên đường ray của Lò Khoan Pha Lê.'],
  ['bag', 'Balo: đồ rơi tự vào túi, xem chỉ số và mặc ngay.'],
  ['phone-maze', 'Trên điện thoại: cần điều khiển ảo bên trái, nút J/K/L/Space, E và hai ô vật phẩm bên phải.', 'phone'],
];
function sGallery() {
  const meta = existsSync(join(SHOTS_DIR, 'shots.json')) ? JSON.parse(readFileSync(join(SHOTS_DIR, 'shots.json'), 'utf8')) : {};
  const figs = GALLERY.filter(([id]) => meta[id] && existsSync(join(SHOTS_DIR, meta[id].file)))
    .slice(0, 8)
    .map(([id, cap, kind]) => {
      const data = `data:image/jpeg;base64,${readFileSync(join(SHOTS_DIR, meta[id].file)).toString('base64')}`;
      return `<figure class="shot ${kind ?? ''}">${kind === 'phone' ? `<div class="phoneframe"><img src="${data}" alt=""></div>` : `<img src="${data}" alt="">`}<figcaption>${esc(cap)}</figcaption></figure>`;
    });
  if (!figs.length) return '';
  return section('hinh-anh', '10', 'Hình ảnh trong game', 'Ảnh chụp thật từ bản đang phát triển', `<p class="lead">Một vài khoảnh khắc chụp trực tiếp từ game (bản phát triển, đồ họa và con số còn có thể thay đổi).</p>
<div class="gallery-shots">${figs.join('')}</div>`);
}

function sAppendix() {
  const tips = ['move', 'telegraph', 'loot', 'skillK', 'shop', 'workshop', 'pet', 'station', 'collection'].filter((t) => TUT[t]);
  const install = (() => {
    const s = RELEASE.slice(RELEASE.indexOf('## 4.'));
    const pick = (label) => (s.match(new RegExp(`- \\*\\*${label}[^*]*\\*\\*:\\s*(.+)`)) || [])[1] || '';
    return { android: pick('Android'), ios: pick('iPhone') };
  })();
  const clean = (t) => md(t.replace(/menu ⋮/g, 'menu ba chấm').replace(/\s*\(manifest[^)]*\)/g, '').replace(/`[^`]*`/g, '').replace(/\s+/g, ' ').replace(/^./, (c) => c.toUpperCase()));
  return section(
    'phu-luc',
    PREVIEW ? '11' : '10',
    'Phụ lục',
    'Mẹo cho bé · dành cho phụ huynh · cài đặt',
    `${h2('Mẹo cho bé', 'nguyên văn các thẻ hướng dẫn trong game')}
<div class="tips">${tips.map((t) => `<div class="tip"><b>${esc(TUT[t].title)}</b><span>${esc(TUT[t].body)}</span></div>`).join('')}</div>
<p class="small muted">Mọi thẻ hướng dẫn chỉ hiện đúng lúc gặp tình huống lần đầu, không tự biến mất trước khi bé bấm “Đã hiểu”, và xem lại được ở <b>Kỹ sư Lan</b> trong làng (Cẩm nang Đội Thám Hiểm).</p>
${h2('Dành cho phụ huynh')}
<div class="grid2">
  ${callout('An toàn & riêng tư', '<b>Không có gì được gửi đi đâu</b>: không quảng cáo, không thống kê, không theo dõi, không tài khoản, không mua bán trong game. Tiến trình và nhật ký lỗi chỉ nằm trên máy; phụ huynh tự quyết định có gửi file nhật ký cho nhóm phát triển hay không.', '#9BFF3C')}
  ${callout('Nội dung phù hợp trẻ', 'Không máu me: quái là máy móc và sinh vật bị điều khiển, boss được <b>thanh tẩy</b> chứ không bị tiêu diệt. Không mất đồ khi thua, không giới hạn thời gian, không có thưởng đăng nhập hằng ngày.', '#2DE2FF')}
  ${callout('Nhắc nghỉ & trợ năng', 'Trong <b>Cài đặt</b>: hẹn giờ nhắc nghỉ sau N phút chơi liên tục, phóng to chữ, giảm chuyển động (tắt rung màn hình và chớp sáng), giữ J để đánh liên tục, đổi phím, âm lượng nhạc / hiệu ứng riêng.', '#FFD23F')}
  ${callout('Sao lưu tiến trình', 'Tiến trình lưu trong trình duyệt của từng máy. <b>Xóa dữ liệu trình duyệt hoặc gỡ app là mất save</b> — vào Cài đặt › Cấu hình dữ liệu để xuất file save định kỳ và nhập lại khi đổi máy.', '#FF7A1A')}
</div>
${h2('Cài lên điện thoại / máy tính bảng')}
<div class="grid2">
  <div class="card"><h3>Android (Chrome, Edge, Samsung Internet)</h3><p>${clean(install.android)}</p></div>
  <div class="card"><h3>iPhone / iPad (Safari)</h3><p>${clean(install.ios)}</p></div>
</div>
<p class="small">Lần đầu mở cần mạng để tải sẵn hình ảnh; khi thấy thông báo “Đã tải xong — từ giờ chơi được cả khi không có mạng” là xong. Cần mở bằng địa chỉ <b>https://</b> thì mới cài được. Khi có bản mới, game báo “Có bản mới” và chờ bé xong màn mới tải lại — tiến trình đã được lưu.</p>
${h2('Giải thích từ ngữ')}
<dl class="gloss"><div><dt>EXP</dt><dd>Điểm kinh nghiệm; đủ thì lên cấp.</dd></div><div><dt>Mana</dt><dd>Năng lượng (thanh xanh) để dùng kỹ năng, tự hồi dần.</dd></div><div><dt>Hồi chiêu</dt><dd>Thời gian chờ trước khi dùng lại một kỹ năng.</dd></div><div><dt>Vùng cam</dt><dd>Vùng báo trước nơi đòn đánh sắp rơi xuống.</dd></div><div><dt>Trạm sạc</dt><dd>Điểm an toàn: hồi máu, mana và lưu tiến trình.</dd></div><div><dt>Quái tinh anh</dt><dd>Quái mạnh hơn, viền vàng, thưởng nhiều hơn.</dd></div><div><dt>Hợp đồng</dt><dd>Nhiệm vụ chơi lại được, chọn loại và độ khó.</dd></div><div><dt>Thanh tẩy</dt><dd>Giải phóng boss khỏi vòng khóa thay vì tiêu diệt.</dd></div><div><dt>Độ hiếm</dt><dd>Mức quý của đồ: màu và hình khung khác nhau.</dd></div><div><dt>Ghim</dt><dd>Giữ một món ở cửa hàng để mua sau, không đổi giá.</dd></div></dl>
<div class="endnote">
  <div>${img('pet_titach', 'idle_down', { h: 22 })}</div>
  <div><b>Mê Cung Ánh Sáng</b> · phiên bản ${esc(pkg.version)} · tài liệu tạo tự động ngày ${new Date().toLocaleDateString('vi-VN')} từ dữ liệu game.<br><span class="muted">Số liệu cân bằng (máu, sát thương, giá, tỉ lệ rơi) còn có thể thay đổi sau các buổi chơi thử với bé.</span></div>
</div>`,
  );
}

// ------------------------------------------------------------------ CSS + font
function fontFaces() {
  const out = [];
  for (const [family, dir] of [
    ['Be Vietnam Pro', 'be-vietnam-pro'],
    ['Baloo 2', 'baloo-2'],
  ]) {
    for (const w of [400, 500, 600, 700, 800]) {
      const css = readFileSync(join(ROOT, 'node_modules/@fontsource', dir, `${w}.css`), 'utf8');
      for (const block of css.match(/@font-face\s*{[^}]+}/g) ?? []) {
        const file = (block.match(/url\(\.\/files\/([^)]+\.woff2)\)/) || [])[1];
        const range = (block.match(/unicode-range:\s*([^;]+);/) || [])[1];
        if (!file || !/-(latin|latin-ext|vietnamese)-/.test(file)) continue;
        const b64 = readFileSync(join(ROOT, 'node_modules/@fontsource', dir, 'files', file)).toString('base64');
        out.push(`@font-face{font-family:'${family}';font-style:normal;font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${b64}) format('woff2');${range ? `unicode-range:${range};` : ''}}`);
      }
    }
  }
  return out.join('\n');
}

const CSS = `
:root{--navy:#14122B;--navy2:#1E1B3A;--ink:#1E1B3A;--muted:#5B6478;--line:#E3E5F0;--paper:#FFFFFF;--soft:#F4F5FA;--orange:#FF7A1A;--cyan:#2DE2FF;--lime:#9BFF3C;--gold:#FFD23F;--red:#FF4D4D}
@page{size:A4;margin:15mm 13mm 15mm 13mm;
  @top-left{content:"MÊ CUNG ÁNH SÁNG";font-family:'Baloo 2';font-weight:800;font-size:8.5pt;color:#FF7A1A;letter-spacing:.08em;vertical-align:bottom;padding-bottom:3mm}
  @top-right{content:"Tài liệu giới thiệu trò chơi";font-family:'Be Vietnam Pro';font-size:7.5pt;color:#8C97AD;vertical-align:bottom;padding-bottom:3mm}
  @bottom-center{content:counter(page);font-family:'Baloo 2';font-weight:800;font-size:10pt;color:#14122B}
  @bottom-left{content:"Phiên bản ${pkg.version}";font-family:'Be Vietnam Pro';font-size:7pt;color:#8C97AD}
  @bottom-right{content:"Dữ liệu lấy trực tiếp từ game";font-family:'Be Vietnam Pro';font-size:7pt;color:#8C97AD}}
@page cover{margin:0;@top-left{content:none}@top-right{content:none}@bottom-center{content:none}@bottom-left{content:none}@bottom-right{content:none}}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:'Be Vietnam Pro',sans-serif;font-size:9.2pt;line-height:1.48;color:var(--ink);background:#fff}
h1,h2,h3{font-family:'Baloo 2',sans-serif;line-height:1.1;margin:0}
h2{font-size:14pt;color:var(--navy);margin:5mm 0 2mm;display:flex;align-items:baseline;gap:2.5mm;break-after:avoid}
h2::before{content:"";width:2.4mm;height:2.4mm;background:var(--orange);transform:rotate(45deg) translateY(-.6mm);flex:none}
h2 small{font-family:'Be Vietnam Pro';font-size:8pt;color:var(--muted);font-weight:500}
h3{font-size:11.5pt;color:var(--navy)}
p{margin:0 0 2mm}
b{font-weight:700}
code{font-size:8pt;background:var(--soft);padding:0 1mm;border-radius:1mm}
.small{font-size:8pt;line-height:1.42}
.muted{color:var(--muted)}
.lead{font-size:10pt;line-height:1.55}
.nowrap{white-space:nowrap}
.keep{break-inside:avoid}
.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:2mm 0 3mm}
.trio-card{border-radius:3.5mm;overflow:hidden;border:1px solid var(--line);background:#fff;break-inside:avoid}
.trio-art{display:flex;justify-content:center;align-items:flex-end;height:50mm;background:radial-gradient(circle at 50% 70%,color-mix(in srgb,var(--c) 55%,#14122B),#14122B 75%)}
.trio-body{padding:2.4mm 3mm}
.trio-body h3{font-size:18pt;color:var(--c)}
.trio-who{font-size:7.6pt;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:1.4mm}
.trio-body .trio-tag{font-family:'Baloo 2';font-size:10pt;line-height:1.25;color:var(--navy);margin-bottom:1.2mm}
.trio-body p{font-size:8pt}
.concept{margin:0 0 3mm;break-inside:avoid}
.concept img{width:100%;border-radius:3mm;display:block}
.concept figcaption,.shot figcaption{font-size:7.6pt;color:var(--muted);margin-top:1mm}
.gallery-shots{display:grid;grid-template-columns:1fr 1fr;gap:4mm 4mm}
.shot{margin:0;break-inside:avoid}
.shot img{width:100%;display:block;border-radius:2.4mm;border:1px solid #2A2650}
.shot.wide,.shot.phone{grid-column:1 / -1}
.phoneframe{background:#0B0A1C;border-radius:9mm;padding:4mm 10mm;border:1.2mm solid #3A3360;width:150mm;margin:0 auto;box-shadow:inset 0 0 0 .5mm #000}
.phoneframe img{border-radius:3mm;border:none}
.shot.phone figcaption{text-align:center}
.page-break{break-after:page;height:0}
kbd{display:inline-block;min-width:5.2mm;padding:.1mm 1.3mm;border:1px solid #B9BED3;border-bottom-width:2px;border-radius:1.4mm;background:#fff;font-family:'Baloo 2';font-weight:700;font-size:8.5pt;line-height:1.35;text-align:center;color:var(--navy)}
.sl{color:#5B6478;margin:0 1.2mm;font-size:7.6pt}
.chip{display:inline-block;padding:.2mm 2mm;border-radius:10mm;background:color-mix(in srgb,var(--c) 22%,white);border:1px solid color-mix(in srgb,var(--c) 70%,white);font-size:7.2pt;font-weight:700;color:color-mix(in srgb,var(--c) 45%,#14122B);white-space:nowrap;line-height:1.5}
.dot{display:inline-block;width:2.6mm;height:2.6mm;border-radius:50%;margin-right:1.6mm;vertical-align:-.3mm}
.ico{display:inline-flex;align-items:center;justify-content:center;flex:none;vertical-align:middle}
.ico img{display:block}
.keyico{width:10mm;height:10mm;border-radius:2mm;background:var(--navy);color:var(--c);font-family:'Baloo 2';font-weight:800;font-size:13pt}
.noimg{display:inline-block;width:8mm;height:8mm;border:1px dashed #B9BED3;border-radius:2mm}
.two{display:grid;grid-template-columns:1fr 1fr;gap:6mm;align-items:start}
.two.wide-left{grid-template-columns:1.12fr 1fr}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm}
.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin:2mm 0}
.card.hl{background:#FFF3E8;border-color:#FFB27A}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:3.5mm;margin:2mm 0}
.card{border:1px solid var(--line);border-radius:3mm;padding:3mm 3.5mm;background:var(--soft);break-inside:avoid}
.card h3{font-size:10.5pt;margin-bottom:1mm}
.card p{margin:0;font-size:8.6pt}
.callout{border-radius:3mm;padding:2.6mm 3.4mm;background:color-mix(in srgb,var(--c) 9%,white);border-left:1.6mm solid var(--c);break-inside:avoid;font-size:8.6pt;margin:2mm 0}
.callout>b{display:block;font-family:'Baloo 2';font-size:10.5pt;color:var(--navy);margin-bottom:.6mm}
.callout .ico{margin-right:1mm}
.grid2>.callout,.grid3>.callout{margin:0}
/* ---- bìa */
.cover{page:cover;position:relative;width:210mm;height:296.8mm;overflow:hidden;background:radial-gradient(120% 80% at 50% 60%,#2B1E6B 0%,#14122B 60%,#0B0A1C 100%);color:#fff;break-after:page}
.cover-grid{position:absolute;inset:0;width:100%;height:100%}
.cover-bosses .cb{position:absolute;filter:saturate(.7) brightness(.9)}
.cover-top{position:absolute;top:20mm;left:0;right:0;text-align:center}
.cover .badge{display:inline-block;border:1px solid #2DE2FF;color:#2DE2FF;border-radius:10mm;padding:1mm 5mm;font-size:9pt;letter-spacing:.12em;text-transform:uppercase;background:rgba(20,18,43,.6)}
.cover .title{font-family:'Baloo 2';font-weight:800;font-size:56pt;line-height:.92;margin-top:6mm;letter-spacing:.01em;text-shadow:0 0 6mm rgba(45,226,255,.55),0 1.2mm 0 #0B0A1C}
.cover .title span{color:#FFD23F;text-shadow:0 0 8mm rgba(255,122,26,.8),0 1.2mm 0 #0B0A1C}
.cover .storyline{margin-top:4mm;font-family:'Baloo 2';font-weight:600;font-size:13pt;color:#9BFF3C;letter-spacing:.03em}
.cover-heroes{position:absolute;left:0;right:0;top:132mm;display:flex;justify-content:center;align-items:flex-end;gap:1mm}
.cover-heroes .ch{position:relative;display:flex;flex-direction:column;align-items:center;margin-top:calc(var(--d) * -1mm)}
.cover-heroes .ch img{position:relative;z-index:1;filter:drop-shadow(0 0 2.5mm rgba(45,226,255,.45))}
.cover-heroes .ch i{display:block;width:26mm;height:5mm;margin-top:-3mm;border-radius:50%;background:radial-gradient(closest-side,rgba(45,226,255,.75),rgba(45,226,255,0));}
.cover-bottom{position:absolute;left:16mm;right:16mm;bottom:14mm;text-align:center}
.cover .lead{font-size:11pt;color:#E6E9F5;max-width:150mm;margin:0 auto 4mm}
.cover .regions{font-size:8.5pt;color:#C9D1DE;margin-bottom:5mm}
.cover .regions .sep{display:inline-block;width:4mm}
.cover .facts{display:grid;grid-template-columns:repeat(5,1fr);gap:2.5mm;margin-bottom:5mm}
.cover .facts div{background:rgba(255,255,255,.06);border:1px solid rgba(45,226,255,.35);border-radius:2.5mm;padding:2mm 1mm}
.cover .facts b{display:block;font-family:'Baloo 2';font-size:20pt;line-height:1;color:#FF7A1A}
.cover .facts span{font-size:7.5pt;color:#C9D1DE}
.cover .platform{font-size:8pt;color:#8C97AD;letter-spacing:.04em}
/* ---- mục lục */
.toc-page{break-after:page}
.toc-title{background:var(--navy);color:#fff;border-radius:4mm;padding:6mm 8mm;margin-bottom:4mm;position:relative;overflow:hidden}
.toc-title h1{font-size:24pt;color:#fff}
.kicker{font-size:7.6pt;text-transform:uppercase;letter-spacing:.12em;color:var(--cyan);font-weight:700}
.toc{list-style:none;margin:0 0 4mm;padding:0}
.toc li{display:flex;align-items:baseline;gap:3mm;padding:1.8mm 0;border-bottom:1px solid var(--line);font-size:11pt}
.toc .tn{font-family:'Baloo 2';font-weight:800;color:var(--orange);width:9mm;font-size:13pt}
.toc .tt{font-weight:600}
.toc .dots{flex:1;border-bottom:1.5px dotted #B9BED3;transform:translateY(-1mm)}
.toc .tp{font-family:'Baloo 2';font-weight:800;color:var(--navy);min-width:8mm;text-align:right}
.facts-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-bottom:3mm}
.fact{border:1px solid var(--line);border-radius:3mm;padding:2.6mm 3.4mm;background:linear-gradient(135deg,#fff,var(--soft))}
.fact b{font-family:'Baloo 2';font-size:22pt;line-height:1;color:var(--orange);margin-right:1.5mm}
.fact span{font-weight:700;color:var(--navy)}
.fact small{display:block;color:var(--muted);font-size:7.6pt}
/* ---- đầu mục */
.sec{break-before:page}
.sec-head{position:relative;display:flex;align-items:center;gap:5mm;background:linear-gradient(110deg,#14122B 55%,#2B1E6B);color:#fff;border-radius:4mm;padding:5mm 7mm;margin-bottom:4mm;overflow:hidden;break-after:avoid}
.sec-num{font-family:'Baloo 2';font-weight:800;font-size:34pt;line-height:.9;color:var(--orange);text-shadow:0 0 4mm rgba(255,122,26,.5)}
.sec-head h1{font-size:22pt;color:#fff}
.hexdeco{position:absolute;right:2mm;top:0;height:100%;width:auto}
/* ---- bảng */
.tbl{width:100%;border-collapse:separate;border-spacing:0;font-size:8.4pt;margin:1mm 0 2mm;border:1px solid var(--line);border-radius:2.5mm;overflow:hidden}
.tbl th{background:var(--navy);color:#fff;font-weight:600;text-align:left;padding:1.6mm 2mm;font-size:7.8pt}
.tbl td{padding:1.6mm 2mm;border-top:1px solid var(--line);vertical-align:middle}
.tbl tbody tr:nth-child(even) td{background:#F8F9FC}
.tbl tr{break-inside:avoid}
.tbl.compact td{padding:1.1mm 1.8mm}
.tbl.rq td{padding:.45mm 1.8mm;font-size:7.8pt;line-height:1.3}
.tbl.quests td{padding:1.1mm 2mm}
.tbl .c{text-align:center}
.tbl .ico{margin:0 auto;display:flex}
.swatch{display:inline-block;width:6mm;height:3.4mm;border-radius:1mm;border:1px solid #B9BED3}
/* ---- giới thiệu */
.logline{margin:2.5mm 0;padding:3.4mm 4.5mm;border-radius:3mm;background:var(--navy);color:#fff;font-family:'Baloo 2';font-size:10.8pt;line-height:1.35;position:relative}
.logline cite{display:block;margin-top:2mm;font-family:'Be Vietnam Pro';font-style:normal;font-size:7pt;color:var(--cyan);letter-spacing:.06em}
.titach{display:flex;gap:3mm;align-items:center;border:1px dashed var(--gold);border-radius:3mm;padding:2mm 3mm;background:#FFFBEA}
.titach b{display:block;font-family:'Baloo 2';font-size:11pt}
.titach span{font-size:8.4pt}
/* ---- nhân vật */
.class-card{display:grid;grid-template-columns:44mm 1fr;gap:4mm;border:1px solid var(--line);border-radius:4mm;overflow:hidden;margin-bottom:3.5mm;break-inside:avoid;background:#fff}
.cc-art{background:radial-gradient(circle at 50% 70%,color-mix(in srgb,var(--c) 55%,#14122B),#14122B 75%);display:flex;align-items:flex-end;justify-content:center;padding:3mm 1mm 2mm;gap:0}
.cc-art img{filter:drop-shadow(0 0 2mm color-mix(in srgb,var(--c) 70%,white))}
.cc-body{padding:3mm 4mm 3mm 0}
.cc-head{display:flex;align-items:center;gap:3mm;margin-bottom:1mm}
.cc-head h3{font-size:16pt;color:var(--c)}
.cc-body>p{font-size:8.6pt;margin-bottom:2mm}
.cc-stats{display:grid;grid-template-columns:1.1fr 1fr;gap:4mm}
.cc-sub{font-size:7pt;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);font-weight:700;margin-bottom:1mm}
.sbar{display:grid;grid-template-columns:16mm 1fr 15mm;align-items:center;gap:1.5mm;font-size:7.6pt;margin-bottom:.8mm}
.sbar i{display:block;height:2.2mm;background:#EDEFF6;border-radius:2mm;overflow:hidden}
.sbar i b{display:block;height:100%;border-radius:2mm}
.sbar em{font-style:normal;font-weight:700;text-align:right}
.sbar em small{font-weight:400;color:var(--muted)}
.wpns{display:flex;flex-wrap:wrap;gap:1.2mm}
.wpn{display:inline-flex;align-items:center;gap:1mm;font-size:7.8pt;font-weight:600;background:var(--soft);border-radius:2mm;padding:.4mm 1.6mm .4mm .6mm}
.wpn small{font-weight:400;color:var(--muted);margin-left:.6mm}
.npc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2.4mm}
.npc{display:flex;gap:2mm;align-items:center;border:1px solid var(--line);border-radius:3mm;padding:1.6mm 2.4mm;background:var(--soft);break-inside:avoid}
.npc img{flex:none}
.npc b{display:block;font-family:'Baloo 2';font-size:10pt;line-height:1.1}
.npc .role{display:block;font-size:7.4pt;color:var(--muted);line-height:1.3;margin-bottom:.6mm}
.pet-grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.pet{display:flex;gap:3mm;align-items:center;border-radius:3mm;padding:2.4mm 3mm;background:color-mix(in srgb,var(--c) 10%,white);border:1px solid color-mix(in srgb,var(--c) 45%,white);break-inside:avoid}
.pet img{flex:none;filter:drop-shadow(0 0 1.5mm color-mix(in srgb,var(--c) 70%,white))}
.pet b{font-family:'Baloo 2';font-size:11pt}
.pet p{font-size:8pt;margin:.4mm 0 1mm}
.pet-tags{display:flex;gap:1mm}
.skins{margin-top:3mm;display:flex;flex-wrap:nowrap;align-items:center;gap:3.5mm;font-size:8pt}
.skins>b{flex:none}
.skin{display:inline-flex;align-items:center;gap:1mm}
/* ---- cách chơi */
.loop{display:flex;align-items:stretch;gap:1mm;margin:1mm 0 2mm}
.loop .step{flex:1;border-radius:3mm;padding:2.4mm 2mm;padding-top:5.4mm;background:var(--navy);color:#fff;border-top:1.4mm solid var(--c);position:relative}
.loop .sn{position:absolute;top:1.2mm;right:2mm;font-family:'Baloo 2';font-weight:800;color:var(--c);font-size:12pt;opacity:.8}
.loop b{display:block;font-family:'Baloo 2';font-size:10.5pt;color:var(--c)}
.loop span{display:block;font-size:7.2pt;line-height:1.35;color:#E6E9F5}
.loop .arrow{align-self:center;color:var(--orange);font-size:9pt}
svg.touch{width:100%;height:auto;font-family:'Be Vietnam Pro'}
.legend-grid{break-inside:avoid;display:grid;grid-template-columns:1fr 1fr;gap:2mm 5mm}
.legend{display:flex;gap:2.4mm;align-items:center;break-inside:avoid}
.legend b{display:block;font-size:8.8pt}
.legend span{display:block;font-size:7.8pt;color:var(--muted);line-height:1.35}
ol.hints{margin:1mm 0 2mm;padding-left:6mm}
ol.hints li{margin-bottom:.6mm}
/* ---- vùng */
.region{border:1px solid var(--line);border-radius:4mm;overflow:hidden;margin:3.5mm 0;break-inside:avoid;border-top:2mm solid var(--c)}
.rg-head{display:flex;justify-content:space-between;gap:4mm;padding:3mm 4mm;background:linear-gradient(100deg,#14122B 60%,color-mix(in srgb,var(--c) 45%,#14122B));color:#fff}
.rg-head h2{color:#fff;margin:0 0 1mm;font-size:16pt}
.rg-head h2::before{background:var(--c)}
.rg-head .kicker{color:var(--c)}
.rg-head p{margin:0;font-size:8.6pt;color:#E6E9F5}
.rg-title{flex:1}
.rg-boss{display:flex;align-items:center;gap:2mm;flex:none;max-width:68mm}
.rg-boss small{display:block;font-size:6.8pt;text-transform:uppercase;letter-spacing:.1em;color:var(--c)}
.rg-boss b{display:block;font-family:'Baloo 2';font-size:12pt;line-height:1.1}
.rg-boss span{font-size:7.6pt;color:#C9D1DE}
.rg-tiles{display:flex;gap:2mm;align-items:center}
.rg-body{display:grid;grid-template-columns:1fr 1fr;gap:4mm;padding:2.6mm 4mm}
.rg-enemies{display:flex;gap:2mm;flex-wrap:wrap}
.mini{display:flex;flex-direction:column;align-items:center;width:19mm;text-align:center}
.mini img{height:auto}
.mini span{font-size:7pt;line-height:1.2;font-weight:600;margin-top:.6mm}
.rg-mech{display:flex;flex-wrap:wrap;gap:2mm}
.mech{display:flex;flex-direction:column;align-items:center;width:16mm;text-align:center}
.mech span{font-size:7pt;line-height:1.2;margin-top:.6mm;font-weight:600}
.rg-tuts{padding:0 4mm 2.6mm;display:grid;gap:1mm;font-size:7.8pt;color:#3A3360}
.rg-tuts b{color:var(--navy)}
.region.village .rg-head{background:linear-gradient(100deg,#14122B 55%,#1F5B4F)}
/* ---- nhiệm vụ */
.chn{display:inline-flex;width:7mm;height:7mm;border-radius:50%;align-items:center;justify-content:center;font-family:'Baloo 2';font-weight:800;color:#14122B;font-size:10pt}
.seal{color:#B8860B}
.diffs{display:flex;align-items:center;gap:4mm;margin-bottom:1.5mm;flex-wrap:wrap}
.diff{display:flex;gap:1.5mm;align-items:center;font-size:8pt}
.qkinds{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-bottom:1mm}
.qkinds div{border-left:1.4mm solid var(--c);padding:1mm 2.4mm;background:color-mix(in srgb,var(--c) 9%,white);border-radius:0 2mm 2mm 0}
.qkinds b{display:block;font-family:'Baloo 2';font-size:10.5pt;color:var(--navy)}
.qkinds span{font-size:7.6pt;line-height:1.35;display:block}
.rd{display:inline-block;width:2.6mm;height:2.6mm;border-radius:50%;border:1px solid;margin:0 .3mm}
/* ---- kỹ năng */
.timeline{display:flex;align-items:center;margin:2mm 0 1mm}
.tl{flex:none;text-align:center;background:var(--navy);color:#fff;border-radius:3mm;padding:2mm 3mm;min-width:26mm}
.tl b{display:block;font-family:'Baloo 2';font-size:12pt;color:var(--gold)}
.tl span{display:block;font-size:8pt}
.tl kbd{margin-top:.8mm}
.tl small{display:block;font-size:6.6pt;color:var(--cyan);margin-top:.6mm}
.tl-line{flex:1;height:1mm;background:linear-gradient(90deg,var(--orange),var(--gold))}
.skill-class{margin:3mm 0;break-inside:avoid}
.sk-head{display:flex;align-items:center;gap:2.5mm;margin-bottom:1mm}
.sk-head h3{color:var(--c);font-size:14pt}
.passives{flex:1;font-size:7.6pt;text-align:right}
.passive{display:inline-block;background:var(--soft);border-radius:2mm;padding:.3mm 1.6mm;margin:.4mm 0 .4mm 1mm}
.passive small{color:var(--muted)}
.variant{display:flex;gap:1.6mm;align-items:center;margin-top:1mm;padding:1mm 1.6mm;border-radius:2mm;background:#F3EEFF;font-size:7.8pt}
.runes{display:grid;grid-template-columns:repeat(4,1fr);gap:2.4mm;margin:1mm 0 2mm}
.rune{display:flex;gap:2mm;align-items:center;border:1px solid var(--line);border-radius:3mm;padding:2mm;background:var(--soft)}
.rune b{display:block;font-size:8.6pt}
.rune span{display:block;font-size:7.4pt;line-height:1.3;color:var(--muted)}
/* ---- vật phẩm */
.slots{display:grid;grid-template-columns:repeat(11,1fr);gap:1.4mm}
.slot{display:flex;flex-direction:column;align-items:center;gap:.6mm;background:var(--navy);border-radius:2.4mm;padding:1.6mm .5mm;color:#fff;font-size:7pt;text-align:center;position:relative}
.slot i{position:absolute;top:.5mm;right:1mm;font-style:normal;color:var(--gold);font-size:6pt}
.wts{display:grid;grid-template-columns:1fr 1fr;gap:2mm}
.wt{display:flex;gap:2mm;align-items:center;border:1px solid var(--line);border-radius:2.6mm;padding:1.4mm 2mm;background:var(--soft)}
.wt b{display:block;font-size:8.8pt}
.wt span{font-size:7.2pt;color:var(--muted)}
.mats{display:grid;gap:1.4mm;margin-bottom:2mm}
.matrow{display:flex;align-items:center;gap:3mm;border-left:1.4mm solid var(--c);padding:.8mm 2.4mm;background:var(--soft);border-radius:0 2mm 2mm 0;font-size:8pt}
.matrow>b{width:36mm;font-family:'Baloo 2';font-size:9.6pt}
.mat{display:inline-flex;align-items:center;gap:1mm;width:42mm}
.gallery{display:grid;gap:2mm}
.gal-row{display:grid;grid-template-columns:34mm repeat(7,1fr);gap:1.4mm;align-items:center;border-left:1.6mm solid var(--c);padding:1.4mm 2mm;background:var(--soft);border-radius:0 2.4mm 2.4mm 0;break-inside:avoid}
.gal-name b{display:block;font-family:'Baloo 2';font-size:9.6pt;line-height:1.1}
.gal-name span{font-size:7pt;color:var(--muted)}
.gal-it{display:flex;flex-direction:column;align-items:center;text-align:center}
.gal-it .ico{background:#14122B;border-radius:2mm}
.gal-it span{font-size:6.6pt;line-height:1.2;margin-top:.6mm}
.rarbar{display:flex;height:3.6mm;border-radius:1.4mm;overflow:hidden;border:1px solid var(--line)}
.rarbar i{display:block;height:100%}
/* ---- quái & boss */
.creep-region{margin:2.4mm 0;border-left:1.6mm solid var(--c);padding-left:3mm;break-inside:avoid}
.cr-name{font-family:'Baloo 2';font-weight:800;font-size:11pt;color:var(--navy);margin-bottom:1mm}
.creeps{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm}
.creep{display:flex;gap:1.6mm;align-items:flex-start;border:1px solid var(--line);border-radius:2.6mm;padding:1.6mm;background:var(--soft)}
.creep .cart{flex:none;width:14mm;display:flex;justify-content:center}
.creep .cart img{max-width:14mm;height:auto !important;width:auto !important;max-height:20mm}
.creep b{display:block;font-size:8pt;line-height:1.2;margin-bottom:.6mm}
.creep p{font-size:6.9pt;line-height:1.3;margin:.6mm 0 0;color:#3A3360}
.bosses{display:grid;gap:3mm}
.boss{display:grid;grid-template-columns:62mm 1fr;border-radius:4mm;overflow:hidden;border:1px solid var(--line);break-inside:avoid}
.boss-art img{max-width:28mm;max-height:40mm;width:auto !important;height:auto !important;object-fit:contain}
.boss-art{overflow:hidden;display:flex;align-items:flex-end;justify-content:center;gap:1mm;background:radial-gradient(circle at 50% 75%,color-mix(in srgb,var(--c) 50%,#14122B),#14122B 72%);padding:2mm}
.boss-body{padding:3mm 4mm}
.boss-body .kicker{color:color-mix(in srgb,var(--c) 55%,#14122B)}
.boss-body h3{font-size:15pt;margin:.6mm 0 1mm}
.boss-body p{font-size:8.6pt;margin:0}
/* ---- tiến trình */
svg.chart{width:100%;height:auto;font-family:'Be Vietnam Pro'}
.unlocks{margin:0;padding-left:5mm;font-size:8.6pt}
.unlocks li{margin-bottom:.8mm}
.rflow{display:flex;align-items:stretch;gap:1mm}
.rf{flex:1;border-radius:3mm;padding:2.4mm;background:var(--navy);color:#fff;border-bottom:1.6mm solid var(--c)}
.rf small{display:block;font-size:6.8pt;color:var(--c);text-transform:uppercase;letter-spacing:.08em}
.rf b{display:block;font-family:'Baloo 2';font-size:10pt;line-height:1.15}
.rf span{display:block;font-size:7.6pt}
.rf em{display:block;font-style:normal;font-size:7pt;color:#C9D1DE}
.rf-arrow{align-self:center;color:var(--orange)}
/* ---- phụ lục */
.tips{display:grid;grid-template-columns:1fr 1fr 1fr;gap:2.4mm}
.tip{border:1px solid var(--line);border-radius:3mm;padding:2.2mm 2.8mm;background:var(--soft);break-inside:avoid}
.tip b{display:block;font-family:'Baloo 2';font-size:10pt;color:var(--navy)}
.tip span{font-size:7.6pt;line-height:1.34}
.gloss{display:grid;grid-template-columns:1fr 1fr;gap:1.4mm 5mm;margin:0 0 2mm}
.gloss div{display:flex;gap:2mm;font-size:8.2pt;border-bottom:1px solid var(--line);padding-bottom:1mm}
.gloss dt{font-weight:700;color:var(--navy);width:24mm;flex:none}
.gloss dd{margin:0}
.endnote{display:flex;gap:4mm;align-items:center;margin-top:3mm;padding:2mm 4mm;break-inside:avoid;border-radius:3mm;background:var(--navy);color:#fff;font-size:8.4pt}
.endnote .muted{color:#C9D1DE}
`;

// ------------------------------------------------------------------ dựng HTML
function buildHtml(pages) {
  SECTIONS.length = 0;
  const body = [sIntro(), sCharacters(), sHowTo(), sRegions(), sQuests(), sSkills(), sItems(), sEnemies(), sProgress(), ...(PREVIEW ? [sGallery()] : []), sAppendix()].join('\n');
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Mê Cung Ánh Sáng — Tài liệu giới thiệu</title>
<style>${FONTS}</style><style>${CSS}</style></head><body>
${cover()}
${tocPage(pages)}
${body}
</body></html>`;
}

async function cropAll(page) {
  const byPng = new Map();
  for (const [id, c] of crops) {
    if (!byPng.has(c.png)) byPng.set(c.png, []);
    byPng.get(c.png).push({ id, ...c });
  }
  const out = new Map();
  for (const [png, list] of byPng) {
    const data = `data:image/png;base64,${readFileSync(png).toString('base64')}`;
    const res = await page.evaluate(
      async ({ data, list }) => {
        const im = new Image();
        im.src = data;
        await im.decode();
        return list.map((c) => {
          const cv = document.createElement('canvas');
          cv.width = c.w;
          cv.height = c.h;
          const g = cv.getContext('2d');
          g.imageSmoothingEnabled = true;
          g.imageSmoothingQuality = 'high';
          g.drawImage(im, c.rect.x, c.rect.y, c.rect.w, c.rect.h, 0, 0, c.w, c.h);
          return [c.id, c.type === 'jpeg' ? cv.toDataURL('image/jpeg', 0.86) : cv.toDataURL('image/png')];
        });
      },
      { data, list },
    );
    for (const [id, url] of res) out.set(id, url);
  }
  return out;
}

const fillImages = (html, urls) => html.replace(/@@IMG:([^@]+)@@/g, (_, id) => urls.get(id) ?? '');

/** Trang (1-based) đầu tiên chứa tiêu đề từng mục, đọc bằng pdftotext. */
function findPages(pdf) {
  try {
    const txt = execFileSync('pdftotext', ['-enc', 'UTF-8', pdf, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const pages = txt.split('\f').map((p) => p.replace(/\s+/g, ' '));
    const res = {};
    for (const s of SECTIONS) {
      const needle = `${s.num} ${s.title}`.replace(/\s+/g, ' ');
      const i = pages.findIndex((p, idx) => idx > 1 && p.includes(needle));
      if (i >= 0) res[s.id] = i + 1;
    }
    return res;
  } catch {
    console.warn('! Không chạy được pdftotext — Mục lục sẽ không có số trang.');
    return null;
  }
}

// ------------------------------------------------------------------ chạy
const FONTS = fontFaces();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  let html = buildHtml(null); // đăng ký mọi ảnh cần cắt
  const urls = await cropAll(page);
  const tmp = join(tmpdir(), `mca-guide-${process.pid}.pdf`);
  const render = async (h, path) => {
    await page.setContent(fillImages(h, urls), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
  };
  await render(html, tmp);
  const pages = findPages(tmp);
  rmSync(tmp, { force: true });
  html = buildHtml(pages);
  mkdirSync(dirname(OUT), { recursive: true });
  await render(html, OUT);
  if (KEEP_HTML) writeFileSync(OUT.replace(/\.pdf$/, '.html'), fillImages(html, urls));
  let n = '?';
  try {
    n = (execFileSync('pdfinfo', [OUT], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/) || [])[1] ?? '?';
  } catch {}
  console.log(`✔ ${OUT}\n  ${n} trang · ${(statSync(OUT).size / 1024 / 1024).toFixed(2)} MB · ${crops.size} ảnh cắt từ atlas`);
  if (pages) console.log('  Mục lục:', SECTIONS.map((s) => `${s.num}→${pages[s.id] ?? '?'}`).join(' '));
} finally {
  await browser.close();
}
