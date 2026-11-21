#!/usr/bin/env node
// Hướng dẫn Walkthrough PDF "Mê Cung Ánh Sáng" — `npm run walkthrough`.
// Cùng cách làm với tools/make-guide.mjs (Playwright Chromium in PDF, font @fontsource nhúng, ảnh cắt từ atlas, Mục lục 2 lượt
// bằng pdftotext) nhưng nội dung dành cho người chơi: từng vùng (nhiệm vụ, quái, cơ chế, boss, farm), bộ trang bị, build theo
// nhân vật (Bơ/Sữa/Kem), hiệu ứng kỹ năng và mẹo. Mọi số liệu đọc từ src/content/data/*.json và src/sim/boss/*.ts lúc chạy.
// Ảnh chụp: chỉ dùng Docs/guides/guide-shots/ (chú thích viết riêng ở đây sau khi xem ảnh, không dùng chú thích trong shots.json).
// Kết quả: Docs/guides/Huong-dan-Walkthrough-Me-Cung-Anh-Sang.pdf. `--html` ghi kèm file HTML để soi.

import { readFileSync, writeFileSync, mkdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { chromium } from '@playwright/test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'Docs', 'guides', 'Huong-dan-Walkthrough-Me-Cung-Anh-Sang.pdf');
const SHOTS_DIR = join(ROOT, 'Docs/guides/guide-shots');
const DATA = join(ROOT, 'src/content/data');
const ATLAS_DIR = join(ROOT, 'public/assets');
const KEEP_HTML = process.argv.includes('--html');

// ------------------------------------------------------------------ dữ liệu
const J = (f) => JSON.parse(readFileSync(join(DATA, f), 'utf8'));
const D = {
  classes: J('classes.json'),
  skills: J('skills.json'),
  items: J('items.json'),
  itemization: J('itemization.json'),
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
const CHAIN_NAME = Object.fromEntries([...BIBLE.matchAll(/^### Chuỗi (\w+): (.+)$/gm)].map((m) => [m[1], m[2].trim()]));

/** Chuỗi JS trong nháy đơn. */
const STR = `'((?:[^'\\\\]|\\\\.)*)'`;
const unq = (s) => s.replace(/\\'/g, "'").replace(/\\n/g, ' ');
const TUT = {};
for (const m of src('src/app/tutorials.ts').matchAll(new RegExp(`id: ${STR},\\s*title: ${STR},\\s*body: ${STR}`, 'g'))) {
  TUT[unq(m[1])] = { title: unq(m[2]), body: unq(m[3]) };
}
const HINT_MSG = (() => {
  const m = src('src/game/scenes/HudScene.ts').match(/const HINT_MSG = \[([^\]]*)\]/);
  return m ? [...m[1].matchAll(new RegExp(STR, 'g'))].map((x) => unq(x[1])) : [];
})();
const ACTIONS_SRC = src('src/game/input/actions.ts');
const BINDINGS = {};
for (const m of ACTIONS_SRC.slice(ACTIONS_SRC.indexOf('DEFAULT_BINDINGS')).matchAll(/^\s+(\w+): \[([^\]]*)\]/gm)) {
  BINDINGS[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  if (m[1] === 'skillSpace') break;
}
const HUD_KEYS = Object.fromEntries([...ACTIONS_SRC.matchAll(/\{ key: '([^']+)', id: '([^']+)', name: '([^']+)'/g)].map((m) => [m[2], { key: m[1], name: m[3] }]));

// ------------------------------------------------------------------ số liệu boss đọc từ src/sim/boss
const TILE = Number((src('src/sim/grid.ts').match(/export const TILE = (\d+)/) || [])[1] ?? 64);
const evalNum = (expr) => {
  try {
    const v = Function('TILE', 'Math', `return (${expr.replace(/(\d)_(\d)/g, '$1$2')})`)(TILE, Math);
    return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
  } catch {
    return undefined;
  }
};
/** Hằng số `const X = …;` ở đầu module boss. */
function bossConsts(file) {
  const o = {};
  for (const m of src(`src/sim/boss/${file}`).matchAll(/^const ([A-Z_0-9]+) = ([^;\n]+);/gm)) {
    const v = evalNum(m[2]);
    if (v !== undefined) o[m[1]] = v;
  }
  return o;
}
/** Khối object `{ … }` (đơn giản): số, mảng số, {base, perLevel}. */
function parseObj(text) {
  const o = {};
  for (const m of text.matchAll(/(hp|atk|def): \{ base: ([\d.]+), perLevel: ([\d.]+) \}/g)) o[m[1]] = { base: +m[2], perLevel: +m[3] };
  const rest = text.replace(/(hp|atk|def): \{[^}]*\}/g, '');
  for (const m of rest.matchAll(/(\w+): \[([\d.,\s]*)\]/g)) o[m[1]] = m[2].split(',').map((x) => x.trim()).filter(Boolean).map(Number);
  for (const m of rest.matchAll(/(\w+): (-?[\d._]+)(?=\s*(?:[,}\n]|$))/g)) o[m[1]] = evalNum(m[2]);
  return o;
}
const RB = src('src/sim/boss/regionBosses.ts');
const COMMON = parseObj((RB.match(/const COMMON = \{([^}]*)\}/) || [])[1] ?? '');
function patternDef(name) {
  const i = RB.indexOf(`export const ${name}: PatternBossDef = {`);
  const block = RB.slice(i, RB.indexOf('\n};', i));
  return { ...COMMON, ...parseObj(block.replace('...COMMON,', '')) };
}
const MB_SRC = src('src/sim/boss/mossBear.ts');
const MOSS = parseObj(MB_SRC.slice(MB_SRC.indexOf('export const MOSS_BEAR = {'), MB_SRC.indexOf('} as const')));
const BOSS_DEF = {
  moss_bear: MOSS,
  crystal_crab: patternDef('CRYSTAL_CRAB'),
  giant_mushroom: patternDef('GIANT_MUSHROOM'),
  mech_knight: patternDef('MECH_KNIGHT'),
  eclipse_dragon: patternDef('ECLIPSE_DRAGON'),
};
const BC = {
  crystal_crab: bossConsts('crab.ts'),
  giant_mushroom: bossConsts('mushroom.ts'),
  mech_knight: bossConsts('knight.ts'),
  eclipse_dragon: bossConsts('dragon.ts'),
};
// Hệ số độ khó cao (src/sim/boss/base.ts makeHard / restK).
const BASE_SRC = src('src/sim/boss/base.ts');
const HARD = (() => {
  const m = BASE_SRC.match(/very_hard' \? \{ hp: ([\d.]+), atk: ([\d.]+) \} : \{ hp: ([\d.]+), atk: ([\d.]+) \}/);
  const r = BASE_SRC.match(/very_hard' \? ([\d.]+) : this\.difficulty === 'hard' \? ([\d.]+) : 1/);
  return m ? { vh: { hp: +m[1], atk: +m[2] }, h: { hp: +m[3], atk: +m[4] }, restVh: r ? +r[1] : null, restH: r ? +r[2] : null } : null;
})();

// ------------------------------------------------------------------ tiện ích
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const num = (v, d = 0) => {
  const s = Number(v).toFixed(d);
  const [a, b] = s.split('.');
  const int = a.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return b && +b ? `${int},${b.replace(/0+$/, '')}` : int;
};
const pct = (v, d = 1) => `${num(v * 100, d)}%`;
const sec = (ms) => `${num(ms / 1000, 1)} giây`;
const tiles = (px) => `${num(px / TILE, 1)} ô`;
const regionById = Object.fromEntries(D.regions.map((r) => [r.id, r]));
const classById = Object.fromEntries(D.classes.map((c) => [c.id, c]));
const wtById = Object.fromEntries(D.weaponTypes.map((w) => [w.id, w]));
const slotById = Object.fromEntries(D.slots.map((s) => [s.id, s]));
const rarityById = Object.fromEntries(D.rarities.map((r) => [r.id, r]));
const matById = Object.fromEntries(D.materials.map((m) => [m.id, m]));
const itemById = Object.fromEntries(D.items.map((i) => [i.id, i]));
const setById = Object.fromEntries(D.sets.map((s) => [s.id, s]));
const skillById = Object.fromEntries(D.skills.map((s) => [s.id, s]));
const npcStory = D.story.npcs;
const P = D.progression;
const REGIONS = D.regions.filter((r) => r.levelRange);
const unlockLevel = (u) => P.skillUnlocks.find((x) => x.unlock === u)?.level;
const PACK_NAME = { skill_k_intro: 'Nhập môn', pack_1: 'Gói I', pack_2: 'Gói II', pack_3: 'Gói III' };
const KEY_LABEL = { SPACE: 'Space' };
const keyLabel = (k) => KEY_LABEL[k] ?? k;
const rarName = (id) => rarityById[id]?.name ?? id;
const rarColor = (id) => ({ mythic: '#8A6BFF', common: '#5B6478', uncommon: '#0A9CC0', legendary: '#E07F00' })[id] ?? rarityById[id]?.color ?? '#14122B';
const rar = (id) => `<b style="color:${rarColor(id)}">${esc(rarName(id))}</b>`;
const statAt = (c, k, L) => Math.round(c.baseStats[k] + (L - 1) * c.growth[k]);
const at = (s, L) => Math.round(s.base + s.perLevel * (L - 1));
const STAT_VI = { hp: 'HP', mana: 'mana', atk: 'tấn công', def: 'phòng thủ', speed: 'tốc độ', rangedDamage: 'sát thương đánh xa', skillCost: 'chi phí kỹ năng', cdr: 'giảm hồi chiêu', manaRegen: 'hồi mana' };

/** Ba anh em (Story/01: Bơ anh cả nam Xạ thủ, Sữa anh hai nam Hộ vệ, Kem em út nữ Pháp sư). */
const HERO = {
  ranger: { name: 'Bơ', sprite: 'ranger_m', who: 'anh cả' },
  guardian: { name: 'Sữa', sprite: 'guardian_m', who: 'anh hai' },
  mage: { name: 'Kem', sprite: 'mage_f', who: 'em út' },
};
const HERO_ORDER = ['ranger', 'guardian', 'mage'];

// ------------------------------------------------------------------ ảnh từ atlas (như make-guide.mjs)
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
const crops = new Map();
function frameOf(group, name) {
  for (const p of atlasParts(group)) {
    const f = p.json.frames[name] ?? p.json.frames[`${name}/00`];
    if (f && !f.rotated) return { part: p, f };
  }
  return null;
}
const hasFrame = (group, name) => !!frameOf(group, name);
function img(group, name, { h, fit, max = 300, cls = '', style = '' } = {}) {
  const fr = frameOf(group, name);
  if (!fr) return '';
  const { part, f } = fr;
  const id = `${group}/${name}`;
  const scale = Math.min(1, max / Math.max(f.frame.w, f.frame.h));
  crops.set(id, { png: part.png, rect: f.frame, w: Math.max(1, Math.round(f.frame.w * scale)), h: Math.max(1, Math.round(f.frame.h * scale)) });
  let size = '';
  if (h) {
    const k = h / f.sourceSize.h;
    size = `width:${(f.frame.w * k).toFixed(2)}mm;height:${(f.frame.h * k).toFixed(2)}mm`;
  } else if (fit) {
    const k = fit / Math.max(f.sourceSize.w, f.sourceSize.h);
    size = `width:${(f.frame.w * k).toFixed(2)}mm;height:${(f.frame.h * k).toFixed(2)}mm`;
  }
  return `<img class="${cls}" alt="" src="@@IMG:${id}@@" style="${size};${style}">`;
}
const icon = (group, name, size = 9, extra = '') =>
  hasFrame(group, name) ? `<span class="ico" style="width:${size}mm;height:${size}mm;${extra}">${img(group, name, { fit: size, max: 160 })}</span>` : '';
const itemIcon = (name, size) => icon('icons_items', name, size);
const tile = (region, name, size = 11) => icon(`tiles_${region}`, name, size, 'background:#0E0C22;border-radius:2mm');

// ------------------------------------------------------------------ ảnh chụp trong game (Docs/guides/guide-shots)
const SHOTS = existsSync(join(SHOTS_DIR, 'shots.json')) ? JSON.parse(readFileSync(join(SHOTS_DIR, 'shots.json'), 'utf8')) : {};
const usedShots = new Set();
/** Ảnh chụp + chú thích viết tay (không dùng chú thích tự sinh trong shots.json). */
function shot(id, caption, cls = '') {
  const m = SHOTS[id];
  if (!m || !existsSync(join(SHOTS_DIR, m.file))) return '';
  usedShots.add(id);
  const data = `data:image/jpeg;base64,${readFileSync(join(SHOTS_DIR, m.file)).toString('base64')}`;
  return `<figure class="shot ${cls}"><img src="${data}" alt=""><figcaption>${md(caption)}</figcaption></figure>`;
}

// ------------------------------------------------------------------ khối giao diện
const SECTIONS = [];
function section(id, n, title, kicker, body) {
  SECTIONS.push({ id, num: n, title });
  return `<section class="sec" id="${id}">
  <header class="sec-head"><div class="sec-num">${n}</div><div><div class="kicker">${esc(kicker)}</div><h1>${esc(title)}</h1></div>${hexDeco()}</header>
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
const h3 = (t, sub = '') => `<h3 class="h3">${esc(t)}${sub ? ` <small>${esc(sub)}</small>` : ''}</h3>`;
const chip = (t, color = '#2DE2FF') => `<span class="chip" style="--c:${color}">${esc(t)}</span>`;
const kbd = (k) => `<kbd>${esc(k === 'SPACE' ? 'Space' : k === 'ESC' ? 'Esc' : k === 'TAB' ? 'Tab' : k === 'UP' ? '↑' : k === 'DOWN' ? '↓' : k === 'LEFT' ? '←' : k === 'RIGHT' ? '→' : k)}</kbd>`;
const callout = (title, body, color = '#FF7A1A') => `<div class="callout" style="--c:${color}"><b>${esc(title)}</b><div>${body}</div></div>`;
const table = (cls, head, rows) => `<table class="tbl ${cls}"><thead><tr>${head.map(([t, w]) => `<th${w ? ` style="width:${w}"` : ''}>${esc(t)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;

// ------------------------------------------------------------------ phần thưởng nhiệm vụ (từ grants)
const OPTION_VI = (o) => {
  const [k, a] = o.split(':');
  if (k === 'pages') return `${a} trang sách`;
  if (k === 'book') return a === 'variant_1' ? 'sách biến thể Gói I' : a === 'variant_2' ? 'sách biến thể Gói II' : 'sách biến thể';
  if (k === 'set') return `${slotById[a]?.name ?? a} bộ nghề`;
  if (k === 'missing') return 'món ở ô còn trống';
  return slotById[k]?.name ?? k;
};
const STACK_VI = (k, q) => {
  const [t, id] = k.split(':');
  if (t === 'mat') return `${q} ${matById[id]?.name ?? id}`;
  if (t === 'use') return `${q} ${D.consumables.find((c) => c.id === id)?.name.toLowerCase() ?? id}`;
  if (t === 'book') return `${q} ${OPTION_VI(k).toLowerCase()}`;
  return '';
};
const recipeNamesFor = (flag) => {
  const id = flag.slice('recipe:'.length);
  const list = D.recipes.filter((r) => r.id === id || r.unlockFlag === flag);
  return list.map((r) => r.name);
};
const PET_SKIN = Object.fromEntries(D.pets.skins.map((s) => [s.flag, s.name]));
function rewardCell(q) {
  const g = q.grants ?? {};
  const out = [];
  if (q.exp || q.gold) out.push(`${q.exp ? `${num(q.exp)} EXP` : ''}${q.exp && q.gold ? ' · ' : ''}${q.gold ? `${num(q.gold)} vàng` : ''}`);
  if (g.milestone) {
    const m = g.milestone;
    const slots = [...m.set.map((s) => `${slotById[s]?.name ?? s} (bộ nghề)`), ...m.other.map((s) => slotById[s]?.name ?? s)];
    out.push(`Quà mốc <b>“${esc(m.title)}”</b> ${rar(m.rarity)} cấp ${m.level}: vũ khí Dẫn Lối${slots.length ? ` + ${esc(slots.join(', '))}` : ''}`);
  }
  if (g.pages) out.push(`${g.pages} trang sách`);
  if (g.chest) out.push(`Rương chọn 1 (${rar(g.chest.rarity)} cấp ${g.chest.level}): ${esc(g.chest.options.map(OPTION_VI).join(' / '))}`);
  if (g.stacks) out.push(esc(Object.entries(g.stacks).map(([k, v]) => STACK_VI(k, v)).filter(Boolean).join(', ')));
  for (const f of g.flags ?? []) {
    if (f === 'shop:open') out.push('Mở Cửa hàng');
    else if (f === 'item:compass') out.push('Nhận La Bàn Năm Nhịp');
    else if (/^compass:[1-5]$/.test(f)) out.push(`Ấn La Bàn thứ ${f.slice(8)}`);
    else if (f === 'ally:ti_tach') out.push('Tí Tách đồng hành');
    else if (f === 'campaign:complete') out.push('Hoàn thành tuyến chính');
    else if (f.startsWith('recipe:')) out.push(`Mở công thức: ${esc(recipeNamesFor(f).join(', '))}`);
    else if (PET_SKIN[f]) out.push(`Ngoại hình pet ${esc(PET_SKIN[f])}`);
  }
  return out.join('<br>');
}
const objectiveCell = (q) => (q.stages ?? []).map((s) => `${esc(s.label)}${s.target > 1 ? ` <span class="muted">×${s.target}</span>` : ''}`).join('<br>');

// ------------------------------------------------------------------ BÌA + MỤC LỤC
function cover() {
  const bosses = REGIONS.map((r) => r.bossId);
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
  </svg>
  <div class="cover-bosses">${bosses
    .map((b, i) => `<div class="cb" style="left:${[-6, 64, 140, 18, 108][i]}mm;top:${[78, 64, 80, 120, 116][i]}mm;opacity:${[0.32, 0.4, 0.32, 0.22, 0.22][i]}">${img(`boss_${b}`, 'idle_down', { h: [64, 72, 64, 56, 56][i], max: 360 })}</div>`)
    .join('')}</div>
  <div class="cover-top">
    <div class="badge">Hướng dẫn Walkthrough cho người chơi</div>
    <div class="title">MÊ CUNG<br><span>ÁNH SÁNG</span></div>
    <div class="storyline">Từng vùng · từng boss · build đồ cho Bơ, Sữa và Kem</div>
  </div>
  <div class="cover-heroes">${HERO_ORDER.map((c, i) => `<div class="ch" style="--d:${[1, 0, 1][i]}">${img(HERO[c].sprite, 'idle_down', { h: [66, 74, 66][i], max: 320 })}<i></i><b>${HERO[c].name}</b><span>${esc(classById[c].name)}</span></div>`).join('')}</div>
  <div class="cover-bottom">
    <div class="regions">${REGIONS.map((r) => `<span style="color:${r.gateColor}">◆</span> ${esc(r.name)}`).join('<span class="sep"></span>')}</div>
    <div class="platform">Phiên bản ${esc(pkg.version)} · số liệu lấy trực tiếp từ dữ liệu game khi tạo tài liệu</div>
  </div>
</div>`;
}

function tocPage(pages) {
  const rows = SECTIONS.map((s) => `<li><span class="tn">${s.num}</span><span class="tt">${esc(s.title)}</span><span class="dots"></span><span class="tp">${pages?.[s.id] ?? ''}</span></li>`).join('');
  return `<section class="toc-page" id="toc">
  <div class="toc-title"><div class="kicker">Mục lục</div><h1>Hướng dẫn Walkthrough</h1></div>
  <ol class="toc">${rows}</ol>
  ${callout(
    'Mê cung luôn thay đổi',
    'Mỗi lần vào một vùng, game <b>tạo một mê cung mới</b> theo kích thước, quái và cơ chế của vùng đó. Vì vậy hướng dẫn này không vẽ đường đi cố định mà chỉ ra <b>bạn sẽ gặp gì ở từng vùng</b>: nhiệm vụ, quái, cơ chế, cách đánh boss và nên farm gì. Phòng boss là phòng dựng sẵn nên cơ chế boss luôn giống nhau.',
    '#2DE2FF',
  )}
  <p class="small muted">Tên, con số và cơ chế trong tài liệu đọc trực tiếp từ dữ liệu game (<code>src/content/data</code>) và mã mô phỏng boss (<code>src/sim/boss</code>). Số cân bằng còn có thể đổi sau chơi thử — chạy lại <code>npm run walkthrough</code> để cập nhật.</p>
</section>`;
}

// ------------------------------------------------------------------ 01. TRƯỚC KHI BẮT ĐẦU
function sStart() {
  const trio = HERO_ORDER.map((c) => {
    const cl = classById[c];
    return `<div class="trio-card" style="--c:${cl.color}"><div class="trio-art">${img(HERO[c].sprite, 'idle_down', { h: 24 })}</div><div class="trio-body"><h3>${HERO[c].name}</h3><div class="trio-who">${esc(cl.name)} · ${esc(HERO[c].who)}</div><p>Cấp 1: HP ${cl.baseStats.hp} · mana ${cl.baseStats.mana} · tấn công ${cl.baseStats.atk} · phòng thủ ${cl.baseStats.def}</p><p>Vũ khí: ${esc(cl.weapons.map((w) => wtById[w].name).join(', '))}</p></div></div>`;
  }).join('');
  const flow = REGIONS.map((r, i) => {
    const bossQ = D.story.quests.find((q) => q.kind === 'main' && q.region === r.id && q.stages?.some((s) => s.type === 'boss'));
    return `<div class="rf" style="--c:${r.gateColor}"><small>Vùng ${r.index}</small><b>${esc(r.name)}</b><span>Cấp ${r.levelRange[0]}–${r.levelRange[1]}</span><em>${esc(r.bossName)}${bossQ ? ` · ${esc(bossQ.id)}` : ''}</em></div>${i < REGIONS.length - 1 ? '<div class="rf-arrow">➜</div>' : ''}`;
  }).join('');
  const bossRows = REGIONS.map((r) => {
    const d = BOSS_DEF[r.bossId];
    const sc = D.combat.bossScale?.[r.bossId] ?? { hp: 1, atk: 1 };
    const L = r.levelRange[1];
    const hp = Math.round(at(d.hp, L) * sc.hp);
    const atk = Math.round(at(d.atk, L) * sc.atk);
    const ph = d.phases ?? [];
    return `<tr><td><span class="dot" style="background:${r.gateColor}"></span><b>${esc(r.bossName)}</b> <span class="small muted">· ${esc(r.lairName)}</span></td><td class="c">${L}</td><td class="c">${num(hp)}</td><td class="c">${num(atk)}</td><td class="c">${ph.length + 1}</td><td class="small">${ph.map((p) => `còn ${pct(p, 0)} máu`).join(' · ')}</td></tr>`;
  });
  const lb = D.loot.boss;
  return section(
    'bat-dau',
    '01',
    'Trước khi bắt đầu',
    'Ba anh em · đường đi qua năm vùng · luật chung khi đánh boss',
    `<p class="lead">Truyện đi theo ba anh em <b>Bơ</b>, <b>Sữa</b> và <b>Kem</b>. Trong game bạn tự chọn nghề khi tạo hồ sơ; hướng dẫn gọi mỗi nghề theo người anh em dùng nghề đó: <b>Bơ = Xạ thủ</b>, <b>Sữa = Hộ vệ</b>, <b>Kem = Pháp sư</b>.</p>
<div class="trio">${trio}</div>
${h2('Đường đi qua năm vùng', `cấp tối đa ${P.maxLevel}`)}
<div class="rflow">${flow}</div>
<p class="small">Vùng kế tiếp mở khi bạn thanh tẩy boss của vùng trước. Mỗi vùng có 8 nhiệm vụ chính và 6 nhiệm vụ phụ. Quái có cấp bằng cấp của bạn nhưng giới hạn trong dải cấp của vùng.</p>
${h2('Luật chung khi đánh boss', 'đọc từ src/sim/boss')}
<div class="grid2 rules">
  ${callout('Báo trước rồi mới đánh', `Mọi đòn boss đều vẽ <b>vùng cam</b> trên sàn trước khi trúng (vòng tròn, dải thẳng, hình quạt hoặc vành tròn). Phần cam đậm lấp dần — đầy là đòn tới. Bước ra khỏi vùng cam là an toàn. Sau khi trúng đòn, anh hùng được miễn thương ${sec(D.combat.hero.iframesMs)}.`, '#FF7A1A')}
  ${callout('Sơ hở = lõi lộ', `Sau nhiều đòn lớn boss đứng thở, bị choáng, lật ngửa hoặc quỳ: lúc đó <b>lõi lộ ra</b> và boss nhận <b>×${num(MOSS.exposedDamageMul, 1)} sát thương</b>. Dồn kỹ năng mạnh vào lúc này.`, '#9BFF3C')}
  ${callout('Biến hình không đánh được', `Khi máu chạm ngưỡng, boss biến hình ${sec(MOSS.phaseChangeMs)}: bất tử và không đánh. Dùng lúc này để hồi máu, chờ mana, đứng vào chỗ an toàn.`, '#2DE2FF')}
  ${callout('Bị hạ không mất tiến độ', 'Nếu bạn bị hạ, boss về chỗ cũ nhưng <b>giữ mốc máu của giai đoạn đã đạt</b> — không phải đánh lại từ đầu. Đèn đã thắp, cầu đã nối cũng được giữ.', '#FFD23F')}
</div>
${h2('Năm boss trong một bảng', 'cấp boss = cấp cuối vùng')}
${table('compact', [['Boss', '30%'], ['Cấp', '8%'], ['HP', '12%'], ['Tấn công', '12%'], ['Giai đoạn', '10%'], ['Chuyển giai đoạn khi', '']], bossRows)}
<p class="small muted">HP/Tấn công = số gốc trong mã boss × hệ số <code>combat.bossScale</code>. Chọn độ khó ở bảng hành trình: <b>Khó</b> ×${num(HARD?.h.atk ?? 1, 2)} tấn công, <b>Rất khó</b> ×${num(HARD?.vh.hp ?? 1, 1)} HP và ×${num(HARD?.vh.atk ?? 1, 1)} tấn công; nghỉ giữa đòn ngắn lại (×${num(HARD?.restH ?? 1, 2)} / ×${num(HARD?.restVh ?? 1, 1)}) nhưng <b>thời gian báo trước giữ nguyên</b>. Rất khó: khi boss sang giai đoạn 2 có thêm 2 quái của vùng (một cận chiến, một đánh xa).</p>
<p class="small"><b>Thưởng mỗi lần thắng boss:</b> EXP = ${num(lb.exp.base)} + ${num(lb.exp.perLevel)} × (cấp − 1), vàng = ${num(lb.gold.base)} + ${num(lb.gold.perLevel)} × (cấp − 1), nhân thêm theo độ khó. <b>Chắc chắn có 1 trang bị</b> (${pct(lb.bonusEquipChance, 0)} cơ hội thêm món thứ hai; ${pct(lb.regionSetChance, 0)} món bảo đảm là món bộ vùng), ${lb.shards[0]}–${lb.shards[1]} Mảnh (+${lb.shardsPerRegion} mỗi vùng sau Rừng), ${lb.badges} Huy hiệu, ${pct(lb.coreChance, 0)} có Lõi. Đánh lại boss đã thanh tẩy vẫn nhận nguyên liệu.</p>`,
  );
}

// ------------------------------------------------------------------ 02. LÀNG
function sVillage() {
  const npcs = D.npcs.filter((n) => n.service !== 'none').map((n) => `<div class="npc">${img(`npc_${n.id}`, 'idle_down', { h: 9 })}<div><b>${esc(n.name)}</b><span>${esc(n.label || (n.service === 'pet' ? 'Chọn pet' : ''))}${n.region ? ` · ${esc(regionById[n.region].name)}` : ` · ${esc(n.role)}`}</span></div></div>`);
  const ep = D.story.quests.find((q) => q.kind === 'epilogue');
  const diffs = D.quests.difficulties.map((d) => `<b>${esc(d.name)}</b> EXP ×${num(d.rewardMul, 2)}, vàng ×${num(d.goldMul, 1)}`).join(' · ');
  const pages = D.quests.reward.pages;
  const pageTpl = pages.templates.map((t) => D.quests.templates.find((x) => x.id === t)?.name ?? t);
  const counter = D.shop.counter.map((c) => `${esc(D.consumables.find((x) => x.id === c.consumableId)?.name ?? c.consumableId)} ${c.price} vàng`).join(' · ');
  return section(
    'lang',
    '02',
    `Làng Đom Đóm (căn cứ)`,
    'Nhận nhiệm vụ · mua sắm · rèn đồ · chọn pet',
    `<div class="two wide-left">
  <div>
    <p class="lead">${esc(regionById.village.blurb)}. Làng không có quái và không có ngày đêm. Đi tới gần một người và nhấn ${kbd('E')} để nói chuyện hoặc mở dịch vụ. Người giao nhiệm vụ vùng đứng cạnh cổng vùng khi vùng đó đã mở.</p>
    <div class="npcs">${npcs.join('')}</div>
  </div>
  <div>
    ${shot('village', 'Quảng trường làng: tháp Đèn Trụ ở giữa, Robot Bin (Tự bán) bên trái, Kỹ sư Lan (Hướng dẫn) phía dưới, Bệ Đồng Hành ở góc phải.')}
    ${shot('journeys', 'Bảng **Chọn hành trình**: chọn độ khó nhiệm vụ phụ, nhận nhiệm vụ cốt truyện tiếp theo, vào mê cung mới hoặc vào thẳng hang boss.')}
  </div>
</div>
${h2('Việc nên làm mỗi lần về làng')}
<div class="grid3">
  ${callout('Cửa hàng · Cô Bông', `Mở sau nhiệm vụ “${esc(D.story.quests.find((q) => (q.grants?.flags ?? []).includes('shop:open'))?.title ?? '')}”. Mỗi lần mở có ${D.shop.offerCount} món, ít nhất ${D.shop.minUsable} món dùng được ngay; ghim tối đa ${D.shop.maxPins} món để giữ giá. Quầy luôn bán: ${counter}.`, '#FF7A1A')}
  ${callout('Xưởng · Bác Mộc', `Mở bằng nhiệm vụ “${esc(D.quests.workshop.name)}” sau khi thanh tẩy ${esc(regionById.forest.bossName)}. Chế tạo luôn thành công, có phí vàng. Đổi ${D.loot.boss.badgesPerCore} Huy hiệu lấy 1 Lõi cùng vùng.`, '#2DE2FF')}
  ${callout('Bệ Đồng Hành', `Từ cấp ${D.pets.minLevel} chọn một trong ${D.pets.pets.length} bạn đồng hành; đổi miễn phí ở làng. Pet soi sáng quanh bạn và báo khi có bí mật ở gần.`, '#9BFF3C')}
</div>
${h2('Hợp đồng vùng (chơi lại)', 'nhận ở người giữ trạm vùng')}
<p>Ngoài cốt truyện, mỗi vùng có ${D.quests.templates.length} loại hợp đồng chơi lại không giới hạn: mỗi lần là một mê cung mới với mục tiêu riêng. Độ khó: ${diffs}. Các hợp đồng ${esc(pageTpl.join(', '))} thưởng thêm trang sách kỹ năng (${pages.byDifficulty.medium} / ${pages.byDifficulty.hard} / ${pages.byDifficulty.very_hard} trang theo độ khó) — nguồn trang sách đều đặn nhất.</p>
${ep ? callout(`Kết truyện · ${ep.title}`, `Sau khi xong tuyến chính, về làng gặp những người đã được cứu (${esc(ep.stages.map((s) => s.label).join('; '))}). Mở danh hiệu, trang phục lễ hội và thư viện cảnh truyện.`, '#FFD23F') : ''}`,
  );
}

// ------------------------------------------------------------------ VÙNG: quái, cơ chế, boss, farm
const REGION_MECH = {
  forest: [['spike_2', 'Bẫy gai'], ['key', 'Chìa lá'], ['door_locked', 'Cửa khóa'], ['light_pillar_on', 'Đèn trụ']],
  crystal_mine: [['rail_h', 'Đường ray'], ['cart_0', 'Xe mỏ'], ['switch_on', 'Công tắc'], ['crystal_door_closed', 'Cửa pha lê'], ['rock_1', 'Đá rơi'], ['portal_on', 'Cổng sinh quái']],
  mist_swamp: [['fog_lamp_on', 'Đèn xua sương'], ['bridge_broken', 'Cầu gãy'], ['bridge_part', 'Bộ phận cầu'], ['geyser_1', 'Bùn phun']],
  gear_citadel: [['piston_1', 'Búa piston'], ['trap_switch', 'Cần tắt búa'], ['conveyor_0', 'Băng chuyền'], ['shift_block', 'Tường đổi chỗ'], ['turntable', 'Phòng xoay']],
  sun_moon_castle: [['sun_lens', 'Thấu kính'], ['mirror', 'Gương xoay'], ['receptor_on', 'Bộ thu'], ['sun_gate_closed', 'Cửa nắng'], ['sun_disc', 'Đĩa nhật/nguyệt'], ['stair', 'Cầu tầng trên']],
};
const REGION_TUT = {
  forest: ['hazard', 'spawner'],
  crystal_mine: ['minecart', 'lightchain'],
  mist_swamp: ['fogLamp', 'bridge', 'sequence'],
  gear_citadel: ['conveyor', 'anchor', 'pistonLever', 'rotroom'],
  sun_moon_castle: ['lightchain', 'layers', 'rotor'],
};
const ROLE_VI = { melee: 'Cận chiến', ranged: 'Đánh xa', shield: 'Khiên', support: 'Hỗ trợ' };
/** Mô tả đòn quái dựng từ enemies.json (attack/shield/support). */
function enemyHow(e) {
  const a = e.attack ?? {};
  const t = sec(a.telegraphMs);
  switch (e.behavior) {
    case 'dasher':
      return [`Báo trước ${t} rồi lao ${num(a.dashTiles, 1)} ô.`, `Bước ngang khỏi đường lao; sau cú lao nó nghỉ ${sec(a.recoverMs)}.`];
    case 'shooter':
      return [`Giữ cách ${num(a.keepDistanceTiles, 1)} ô, bắn đạn bay tới ${a.projectileRangeTiles} ô (báo trước ${t}).`, 'Đạn bay thẳng và chậm — đi ngang để né, áp sát để đánh.'];
    case 'rammer': {
      const extra = e.shield?.deflect === 'glance' ? ' Đạn bắn vào mặt khiên bị bật lệch.' : e.shield?.deflect === 'mirror' ? ` Mai gương dội đạn ngược lại (×${num(e.shield.reflectMul, 1)} sát thương).` : '';
      return [`Khiên chặn đòn phía trước (cung ${e.shield?.frontArcDeg ?? ''}°); húc ngắn ${num(a.dashTiles, 1)} ô, báo trước ${t}.${extra}`, `Vòng ra sau lưng, hoặc đánh ngay sau cú húc (nghỉ ${sec(a.recoverMs)}).`];
    }
    case 'slam':
      return [`Nện sóng tròn bán kính ${num(a.radiusTiles, 1)} ô quanh mình, báo trước ${t}.`, `Lùi ra ngoài vòng, đánh lại lúc nó nghỉ ${sec(a.recoverMs)}.`];
    case 'fan':
      return [`Bắn ${a.count} mảnh pha lê hình quạt (${a.spreadDeg}° mỗi tia), báo trước ${t}.`, 'Đứng chéo giữa hai tia hoặc tiến sát vào thân.'];
    case 'lob':
      return [`Ném bào tử rơi vào vòng ${num(a.radiusTiles, 1)} ô (báo trước ${t}); để lại mây làm chậm còn ${pct(a.slowMul, 0)} tốc độ trong ${sec(a.lingerMs)}.`, 'Ra khỏi vòng cam rồi tránh đứng trong mây.'];
    case 'burrow':
      return [`Chui xuống rồi trồi lên ở vòng ${num(a.radiusTiles, 1)} ô dưới chân bạn (báo trước ${t}).`, `Chạy khỏi vòng; trồi lên xong nó đứng thở ${sec(a.recoverMs)}.`];
    case 'saw':
      return [`Xoay cưa vòng ${num(a.radiusTiles, 1)} ô quanh mình (báo trước ${t}, quay ${sec(a.activeMs)}).`, `Giữ khoảng cách hơn ${num(a.radiusTiles, 1)} ô; đánh khi nó nghỉ ${sec(a.recoverMs)}.`];
    case 'rivet':
      return [`Ngắm rồi bắn loạt ${a.count} đinh tán bay chậm (báo trước ${t}).`, 'Đi ngang khỏi hàng đạn.'];
    case 'dive':
      return [`Bay lên, đáp xuống vòng ${num(a.radiusTiles, 1)} ô (báo trước ${t}).`, `Chạy khỏi vòng; đáp xong nó đứng thở ${sec(a.recoverMs)}.`];
    case 'beam':
      return [`Phun tia sáng thẳng (báo trước ${t}, kéo dài ${sec(a.activeMs)}).`, 'Bước ngang khỏi dải cam trước khi tia phun.'];
    case 'support': {
      const s = e.support ?? {};
      if (s.kind === 'ward') return [`Cứ ${sec(s.intervalMs)} dựng khiên pha lê cho quái trong ${num(s.radiusTiles, 1)} ô — khiên đỡ trọn 1 đòn.`, 'Hạ trụ này trước, khiên của quái khác sẽ hết.'];
      if (s.kind === 'heal') return [`Cứ ${sec(s.intervalMs)} hồi ${pct(s.healPct, 0)} máu cho quái trong ${num(s.radiusTiles, 1)} ô.`, 'Hạ trước tiên — để lâu cả nhóm hồi máu.'];
      if (s.kind === 'repair') return [`Cứ ${sec(s.intervalMs)} sửa ${pct(s.healPct, 0)} máu cho quái trong ${num(s.radiusTiles, 1)} ô.`, 'Hạ trước tiên; tường chắn giữa hai con là tia sửa bị đứt.'];
      return ['', ''];
    }
  }
  return ['', ''];
}

// Hướng dẫn boss: số liệu từ src/sim/boss (BOSS_DEF, BC), lời văn mô tả đúng nhánh mã.
function bossGuide(id) {
  const d = BOSS_DEF[id];
  const c = BC[id] ?? {};
  const pc = (i) => pct(d.phases[i], 0);
  const T = (ms) => sec(ms);
  switch (id) {
    case 'moss_bear':
      return {
        quest: 'MQ02-04',
        phases: [
          {
            title: `Giai đoạn 1 · Xe tăng rêu (100% → ${pc(0)} máu)`,
            moves: [
              ['Húc Lao', `Dải cam thẳng từ gấu tới tường, rộng bằng thân, báo trước ${T(d.chargeTelegraphMs)}.`, 'Bước ngang ra khỏi dải.', `Đứng trước một <b>cột</b>: gấu đâm cột thì <b>choáng ${T(d.stunMs)}</b>, lõi lộ. Đâm tường thường chỉ nghỉ ${T(d.restMs)}.`],
              ['Dậm Xích', `Chỉ dùng khi bạn đứng gần hơn ${num(d.slamRangeTiles, 1)} ô. Vòng cam bán kính ${tiles(d.slamRadius)} quanh gấu, báo trước ${T(d.slamTelegraphMs)}.`, 'Lùi ra ngoài vòng.', `Nghỉ ${T(d.restMs)} sau cú dậm.`],
            ],
          },
          {
            title: `Giai đoạn 2 · Đứng hai chân (dưới ${pc(0)} máu)`,
            note: `Biến hình ${T(d.phaseChangeMs)}. Từ đây gấu không dậm nữa mà xen kẽ Pháo Bào Tử và Húc Lao đôi; các ô rêu tối trong phòng làm chậm bước chân.`,
            moves: [
              ['Pháo Bào Tử', `3–4 vòng cam bán kính ${tiles(d.cannonRadius)}, một vòng ngay chỗ bạn đứng, các vòng khác quanh đó; báo trước ${T(d.cannonTelegraphMs)}.`, 'Bước ra chỗ trống giữa các vòng.', `Sau loạt pháo gấu <b>xả hơi ${T(d.ventMs)}</b>, lõi lộ.`],
              ['Húc Lao ×2', 'Hai lần húc liền; dải thứ hai chỉ hiện khi cú húc đầu dừng lại.', 'Né dải đầu, nhìn ngay dải thứ hai.', `Đâm cột vẫn choáng ${T(d.stunMs)}.`],
            ],
          },
        ],
        hard: 'Khó/Rất khó: thêm 1 vòng pháo; giai đoạn 2 húc 3 lần; Rất khó giai đoạn 1 húc 2 lần.',
        tips: { ranger: 'Bắn từ xa hơn tầm Dậm Xích; giữ một cột giữa bạn và gấu để dụ Húc Lao.', guardian: 'Đứng lưng tựa cột, chờ dải cam rồi bước ngang — gấu choáng là lúc dồn K.', mage: 'Đứng xa, dùng Tia Lửa (K) lúc gấu choáng hoặc xả hơi để ăn ×1,5.' },
      };
    case 'crystal_crab':
      return {
        quest: 'MQ04-04',
        phases: [
          {
            title: `Giai đoạn 1 · Trên đường ray (100% → ${pc(0)} máu)`,
            moves: [
              ['Kẹp Đập', `Dùng khi bạn đứng sát: dải cam ${num(c.CLAMP_WIDTH / TILE, 0)}×${num(c.CLAMP_DEPTH / TILE, 0)} ô trước mặt, báo trước ${T(d.telegraphMs)}.`, 'Lùi hoặc bước sang bên.', `Nghỉ ${T(d.restMs)}.`],
              ['Lướt Ngang', `Cua chui đất ${T(c.BURROW_MS)} (lúc này đòn không trúng), trồi lên ở đầu trái hàng ray gần bạn nhất, báo dải cam rộng 2 ô dọc ray rồi lướt sang phải.`, 'Rời khỏi hàng ray đang sáng cam.', `Cua <b>đỗ trên ray ${T(c.PARK_MS)}</b>: ray và công tắc cùng hàng sáng lên. <b>Giẫm công tắc</b> → xe mỏ lao tới đâm → cua <b>lật ngửa ${T(c.FLIP_MS)}</b>, lõi lộ.`],
            ],
            note: 'Không kịp giẫm công tắc? Sau 2 lần lướt cua tự lật ngửa.',
          },
          {
            title: `Giai đoạn 2 · Dạng pháo (dưới ${pc(0)} máu)`,
            moves: [
              ['Tia Lăng Kính', `Dải cam rộng ${tiles(d.beamWidth)} từ cua tới vật cản đầu tiên, báo trước ${T(d.telegraphMs)}.`, '<b>Nấp sau cột pha lê</b> — cột chặn tia. Mỗi tia làm cột nứt, trúng 3 lần thì vỡ.', `Sau tia cua quá nhiệt <b>${T(d.openMs)}</b>, lõi lộ.`],
              ['Mưa Pha Lê', `${d.rainCount[0]} vòng cam bán kính ${tiles(d.rainRadius)}, một vòng ngay chỗ bạn, báo trước ${T(d.telegraphMs)}.`, 'Bước ra chỗ trống.', `Lõi lộ ${T(d.openMs)} sau loạt mưa.`],
            ],
            note: `Cột vỡ hết chỗ nấp? <b>Đứng trên công tắc ${T(c.REBUILD_MS)}</b> để dựng lại các cột đã vỡ.`,
          },
        ],
        hard: 'Khó/Rất khó: thêm vòng Mưa Pha Lê, nghỉ và sơ hở ngắn hơn, cua đi nhanh hơn. Rất khó: lúc cua đỗ trên ray có thêm một loạt mưa 3 vòng quanh bạn (vẫn kịp tới công tắc).',
        tips: { ranger: 'Kẹp Đập chỉ ra khi bạn đứng sát — giữ khoảng cách; dồn đòn lúc cua lật ngửa.', guardian: 'Đứng gần công tắc của hàng ray bạn đang ở; cua đỗ là giẫm ngay.', mage: 'Giai đoạn 2 đứng sau cột, chờ tia bắn xong rồi bước ra đánh lúc quá nhiệt.' },
      };
    case 'giant_mushroom':
      return {
        quest: 'MQ06-04',
        phases: [
          {
            title: `Giai đoạn 1 · Dậm Bùn (100% → ${pc(0)} máu)`,
            moves: [
              ['Dậm Bùn', `Vòng cam bán kính ${tiles(d.slamRadius)} quanh nấm, báo trước ${T(d.telegraphMs)}.`, 'Chạy ra ngoài vòng.', `Chân nấm lún <b>${T(d.openMs)}</b>, lõi lộ.`],
              ['Bắn Bào Tử', `${d.rainCount[0]} vòng cam bán kính ${tiles(d.rainRadius)}, báo trước ${T(d.telegraphMs)}.`, `Bước ra chỗ trống. Mỗi vòng để lại <b>vũng bùn tím ${T(c.MUD_MS)}</b> làm chậm còn ${pct(c.MUD_MUL, 0)} tốc độ — đừng đứng trong bùn.`, `Lõi lộ ${T(d.openMs)}.`],
            ],
          },
          {
            title: `Giai đoạn 2 · Sương phủ (${pc(0)} → ${pc(1)} máu)`,
            note: `Sương làm tầm nhìn chỉ còn ${c.FOG_TILES} ô. <b>Đứng cạnh đèn tín hiệu ${T(c.LAMP_MS)}</b> để thắp (mỗi đèn soi sáng ${c.LAMP_LIGHT} ô). Thắp đủ mọi đèn → sương tan, nấm <b>kẹt cánh ${T(c.STUCK_FOG_MS)}</b>, lõi lộ.`,
            moves: [
              ['Lốc Bào Tử', `4 dải cam hình chữ thập (rộng ${num(c.CROSS_WIDTH / TILE, 1)} ô) tới tường; mỗi lần quay thêm 45°. Báo trước ${T(d.telegraphMs)}.`, 'Đứng chéo giữa hai dải.', 'Nấm nghỉ lâu hơn sau đòn này.'],
              ['Bắn Bào Tử', 'Như giai đoạn 1, vẫn để lại bùn tím.', 'Tránh bùn khi đi thắp đèn.', ''],
            ],
          },
          {
            title: `Giai đoạn 3 · Lùi về đảo (dưới ${pc(1)} máu)`,
            note: `Nấm lùi ra đảo giữa nước, các đoạn cầu chưa nối bị sập; khi cầu chưa nối đủ, đòn của bạn <b>không làm nấm mất máu</b>. <b>Đứng trên ô xanh lime ${T(c.BRIDGE_MS)}</b> cạnh mỗi đoạn để nối cầu. Nối xong cả hai → nấm <b>khựng ${T(c.STUCK_BRIDGE_MS)}</b>, lõi lộ.`,
            moves: [
              ['Sóng Bùn', `Vành cam lan ra rất xa, luôn chừa <b>một khe trắng ${c.WAVE_GAP_DEG}°</b> ở gần phía bạn. Báo trước ít nhất 1 giây.`, 'Chạy vào khe trắng.', ''],
              ['Bắn Bào Tử / Dậm Bùn', 'Trên đảo nấm xen kẽ Sóng Bùn và Bào Tử; nối cầu xong có thêm Dậm Bùn.', 'Như trên.', ''],
            ],
          },
        ],
        hard: 'Khó/Rất khó: thêm vòng bào tử, nghỉ và sơ hở ngắn hơn. Rất khó: Lốc Bào Tử bắn 2 loạt liền (loạt sau xoay 45°).',
        tips: { ranger: 'Tầm bắn của bạn dài hơn tầm nhìn trong sương — thắp đèn trước rồi hãy bắn.', guardian: 'Ưu tiên thắp đèn và nối cầu; đánh khi nấm kẹt cánh hoặc khựng.', mage: 'Giữ mana cho lúc nấm kẹt cánh / khựng để dồn kỹ năng vào lõi lộ.' },
      };
    case 'mech_knight':
      return {
        quest: 'MQ08-04',
        phases: [
          {
            title: `Giai đoạn 1 · Tuần tra (100% → ${pc(0)} máu)`,
            note: 'Khiên tháp chặn <b>mọi đòn khi bạn đứng trước mặt hiệp sĩ</b> (trong khoảng ±55° hướng nhìn) — cả đòn tầm xa. Vòng sang bên/sau lưng, hoặc đánh lúc khiên cắm đất.',
            moves: [
              ['Chém Quét', `Quạt cam ${c.SWEEP_ARC}°, bán kính ${num(c.SWEEP_RADIUS / TILE, 1)} ô trước mặt; báo trước ${T(Math.max(800, d.telegraphMs - 100))}. Đứng sát thân cũng trúng.`, 'Ra khỏi quạt — vòng ra sau lưng là đẹp nhất.', `Nghỉ ${T(d.restMs)}.`],
              ['Nện Khiên', `Vòng cam bán kính ${tiles(d.slamRadius)} quanh hiệp sĩ, báo trước ${T(d.telegraphMs)}.`, 'Chạy ra ngoài vòng.', `<b>Khiên cắm đất ${T(d.openMs)}</b>: lõi lộ, khiên không chặn.`],
            ],
          },
          {
            title: `Giai đoạn 2 · Mở giáp pháo (${pc(0)} → ${pc(1)} máu)`,
            note: `Khiên không còn chặn đòn. Hai đoạn tường trong phòng <b>đổi chỗ mỗi ${T(c.WALL_CYCLE_MS)}</b>, báo trước ${T(c.WALL_WARN_MS)} (“Tường sắp đổi chỗ!”); tường không đóng lên ô bạn đang đứng.`,
            moves: [
              ['Pháo Hơi Nước', `Hai dải cam (rộng ${num(c.STEAM_WIDTH / TILE, 1)} ô) từ hai vai nhắm vào bạn, báo trước ít nhất 1 giây. Cột chặn hơi.`, 'Bước ngang khỏi cả hai dải hoặc nấp sau cột.', `Sau mỗi loạt <b>xả hơi ${T(c.VENT_MS)}</b>, lõi lộ.`],
              ['Nện Khiên', 'Như giai đoạn 1.', 'Chạy ra ngoài vòng.', `Lõi lộ ${T(d.openMs)}.`],
            ],
          },
          {
            title: `Giai đoạn 3 · Lõi lộ diện (dưới ${pc(1)} máu)`,
            note: `Tường mở hết. Vành sàn ngoài (cách tâm phòng hơn ${num(c.RING_INNER / TILE, 1)} ô) <b>kéo bạn theo chiều kim đồng hồ</b>, không đẩy vào tường gây sát thương.`,
            moves: [
              ['Lốc Bánh Răng', `Vành cam bán kính ${num(c.SPIN_RADIUS / TILE, 0)} ô quanh thân, luôn chừa <b>2 khe trắng ${c.SPIN_GAP_DEG}°</b>; báo trước ít nhất 1 giây.`, 'Chạy vào một trong hai khe trắng.', `Sau 2 vòng hiệp sĩ <b>quỳ nạp lõi ${T(c.KNEEL_MS)}</b> — đánh ngay.`],
              ['Chém Quét', 'Như giai đoạn 1.', 'Ra khỏi quạt.', ''],
            ],
          },
        ],
        hard: `Khó: tường đổi chỗ mỗi 6 giây; Rất khó: mỗi 5 giây và Chém Quét 2 nhát liền. Báo trước tường vẫn ${T(c.WALL_WARN_MS)}.`,
        tips: { ranger: 'Giai đoạn 1 phải bắn từ bên hông/sau lưng — đứng trước mặt thì tên bị khiên chặn.', guardian: 'Chờ Nện Khiên rồi lao vào lúc khiên cắm đất; giai đoạn 3 đứng gần khe để kịp vào.', mage: 'Giai đoạn 2 nấp sau cột chờ Pháo Hơi Nước bắn xong, rồi dồn kỹ năng lúc xả hơi.' },
      };
    case 'eclipse_dragon':
      return {
        quest: 'MQ10-04',
        phases: [
          {
            title: `Giai đoạn 1 · Mặt đất (100% → ${pc(0)} máu)`,
            moves: [
              ['Hơi Thở Nhật Quang', `Nón cam ${c.BREATH_ARC}°, dài ${num(c.BREATH_RADIUS / TILE, 0)} ô trước mặt; báo trước ${T(Math.max(d.telegraphMs, 1000))}. Cột đá chặn hơi thở.`, 'Né sang hai bên hoặc nấp sau cột.', `Rồng cúi đầu <b>xả nhiệt ${T(c.VENT_MS)}</b>, lõi lộ.`],
              ['Quật Đuôi', `Chỉ khi bạn đứng sau lưng: quạt cam ${c.TAIL_ARC}°, bán kính ${num(c.TAIL_RADIUS / TILE, 1)} ô phía sau; báo trước ${T(Math.max(800, d.telegraphMs - 100))}.`, 'Ra khỏi quạt sau lưng.', `Nghỉ ${T(d.restMs)}.`],
            ],
          },
          {
            title: `Giai đoạn 2 · Bay ngày – đêm (${pc(0)} → ${pc(1)} máu)`,
            note: `Ngày và đêm đổi nhau <b>mỗi ${T(c.DAYNIGHT_MS)}</b>; HUD báo trước ${T(c.DAYNIGHT_WARN_MS)} (“Trời sắp tối/sáng”). Ban đêm tầm nhìn còn ${c.NIGHT_TILES} ô, 4 đèn góc phòng tạo vùng sáng ${c.LAMP_LIGHT} ô.`,
            moves: [
              ['Ngày · Bổ Nhào', `3 lần liên tiếp, mỗi lần vòng cam bán kính ${num(c.DIVE_RADIUS / TILE, 1)} ô ngay chỗ bạn, báo trước 1 giây.`, 'Di chuyển liên tục, mỗi vòng bước ra một lần.', `Sau lần cuối rồng <b>cắm vuốt xuống sàn ${T(c.CLAW_MS)}</b>, lõi lộ.`],
              ['Đêm · Cầu Trăng', `2 vòng cam bán kính ${num(c.ORB_RADIUS / TILE, 1)} ô (một ngay chỗ bạn, một cách 2 ô); báo trước ${T(Math.max(800, d.telegraphMs - 100))}.`, 'Đứng gần đèn góc để thấy đường, bước ra khỏi vòng.', ''],
              ['Hơi Thở Nhật Quang', 'Như giai đoạn 1.', 'Né sang bên.', `Xả nhiệt ${T(c.VENT_MS)}.`],
            ],
          },
          {
            title: `Giai đoạn 3 · Nhật Thực Toàn Phần (dưới ${pc(1)} máu)`,
            note: `Rồng về giữa ngai, đứng yên quay <b>Tia Nhật Thực</b>: mỗi bước ${T(c.BEAM_STEP_MS)} một dải cam (rộng ${num(c.BEAM_WIDTH / TILE, 1)} ô), ${c.BEAM_STEPS} bước một vòng. <b>Gương Hội Tụ đang sáng</b> là gương tia sắp quét tới. Đứng cạnh gương (trong ${num(c.MIRROR_REACH / TILE, 1)} ô) và <b>đánh thường</b> một lần để xoay gương về phía rồng — khi tia quét tới, tia phản ngược trúng lõi, rồng <b>rơi xuống sàn ${T(c.FALL_MS)}</b>. Đứng sau gương thì gương chặn tia cho bạn. Sau 2 vòng chưa xoay gương, gương gần nhất nhấp nháy mạnh để gợi ý.`,
            moves: [['Tia Nhật Thực', 'Dải cam từ rồng tới tường hoặc tới gương; quay đều quanh rồng.', 'Bước ngang khỏi dải, hoặc nấp sau gương.', `Phản tia bằng gương → rơi ${T(c.FALL_MS)}.`]],
          },
        ],
        hard: `Khó/Rất khó: Bổ Nhào 4 lần. Rất khó: ngày – đêm đổi mỗi 15 giây và có 3 Cầu Trăng.`,
        tips: { ranger: 'Giai đoạn 3 vẫn phải đứng sát gương và bấm J (đánh thường) mới xoay được gương.', guardian: 'Khiên kỹ năng hữu ích lúc Bổ Nhào dồn dập; giai đoạn 3 núp sau gương rồi chém gương.', mage: 'Dồn Bão Ánh Sáng (Space) vào lúc rồng rơi xuống sàn.' },
      };
  }
  return null;
}

function regionSection(r, n) {
  const main = D.story.quests.filter((q) => q.kind === 'main' && q.region === r.id);
  const side = D.story.quests.filter((q) => q.kind === 'side' && q.region === r.id);
  const enemies = D.enemies.filter((e) => e.regionId === r.id);
  const mech = (REGION_MECH[r.id] ?? []).filter(([f]) => hasFrame(`tiles_${r.id}`, f));
  const tuts = (REGION_TUT[r.id] ?? []).filter((t) => TUT[t]);
  const G = bossGuide(r.bossId);
  const def = BOSS_DEF[r.bossId];
  const L = r.levelRange[1];
  const sc = D.combat.bossScale?.[r.bossId] ?? { hp: 1, atk: 1 };
  const bossQ = D.story.quests.find((q) => q.id === G?.quest);
  const pics = {
    forest: ['region-forest', 'Rừng Đom Đóm ban ngày: hành lang rêu, rương ở nhánh phụ, Sói Thép Rêu đang tới gần; Cáo Máy đi theo anh hùng.'],
    crystal_mine: ['region-crystal_mine', 'Mỏ Pha Lê: đường ray với xe mỏ và cần gạt đổi nhánh ở phía dưới, cụm pha lê tím rải dọc hành lang.'],
    mist_swamp: ['mech-mist_swamp', 'Đầm Lầy Sương: lối ván gỗ giữa các kênh nước; quái họ nấm canh các ngã rẽ.'],
    gear_citadel: ['mech-gear_citadel', 'Thành Cổ Bánh Răng: vòng cam quanh khối máy là bẫy sắp đánh; mép trên là băng chuyền mũi tên vàng.'],
    sun_moon_castle: ['region-sun_moon_castle', 'Lâu Đài Nhật Nguyệt: vòng cam dưới chân và hình quạt phía dưới là đòn quái sắp đánh — bước ra khỏi vùng cam.'],
  }[r.id];
  const bossPic = {
    forest: ['boss-forest-p2', 'Gấu Rêu (giai đoạn 1) nạp **Dậm Xích**: vòng cam quanh thân — lùi ra ngoài vòng.'],
    crystal_mine: ['boss-crystal_mine-p2', 'Cua Xe Khoan trồi lên ở đầu ray: dải cam dọc đường ray là đường **Lướt Ngang** — đứng ngoài dải.'],
    mist_swamp: ['boss-mist_swamp-p2', 'Nấm Lò Phản Ứng **Bắn Bào Tử**: ba vòng cam, một vòng ngay chỗ anh hùng đứng.'],
    gear_citadel: ['boss-gear_citadel-p2', 'Hiệp Sĩ Máy nạp **Chém Quét**: quạt cam trước mặt; dòng chữ xanh nhắc vòng ra sau khiên.'],
    sun_moon_castle: ['boss-sun_moon_castle-p2', 'Rồng Vành Nhật Thực nạp **Hơi Thở Nhật Quang**: nón cam dài trước mặt — né sang bên.'],
  }[r.id];
  const extraPic = {
    forest: ['victory-forest', 'Thắng Gấu Rêu: đồ tự vào balo, cổng Mỏ Pha Lê mở và Xưởng chế tạo được mở khóa.'],
    sun_moon_castle: ['victory-sun_moon_castle', 'Rồng đã được thanh tẩy ở lại trên ngai; mục tiêu đổi sang tìm lối thoát (cổng xanh lá).'],
  }[r.id];

  const mainRows = main.map((q) => `<tr><td class="c small id"><b>${esc(q.id)}</b></td><td><b>${esc(q.title)}</b><div class="small muted">${esc(npcStory[q.giver]?.name ?? q.giver)} · từ cấp ${q.minLevel}</div></td><td class="small">${objectiveCell(q)}</td><td class="small">${rewardCell(q)}</td></tr>`);
  const sideRows = side.map((q) => {
    const code = q.id.split('-')[1];
    return `<tr><td class="small"><b>${esc(q.title)}</b><div class="muted">${esc(CHAIN_NAME[code] ?? code)} · ${esc(npcStory[q.giver]?.name ?? q.giver)} · cấp ${q.minLevel}</div></td><td class="small">${objectiveCell(q)}</td><td class="small">${rewardCell(q)}</td></tr>`;
  });
  const enemyRows = enemies.map((e) => {
    const [how, counter] = enemyHow(e);
    return `<tr><td class="c">${img(e.atlas, 'idle_down', { h: 13, max: 200 })}</td><td><b>${esc(e.name)}</b><div class="small">${chip(ROLE_VI[e.role] ?? e.role, r.gateColor)}</div></td><td class="small">${esc(how)}</td><td class="small">${esc(counter)}</td></tr>`;
  });
  // Boss
  const hp = Math.round(at(def.hp, L) * sc.hp);
  const atk = Math.round(at(def.atk, L) * sc.atk);
  const phaseBlocks = (G?.phases ?? [])
    .map(
      (p) => `<div class="phase">${h3(p.title)}${p.note ? `<p class="small">${p.note}</p>` : ''}
${table('compact boss-moves', [['Đòn', '17%'], ['Báo trước', '33%'], ['Né / chống', '25%'], ['Sơ hở', '']], p.moves.map(([a, b, c2, d2]) => `<tr><td><b>${esc(a)}</b></td><td class="small">${b}</td><td class="small">${c2}</td><td class="small">${d2}</td></tr>`))}</div>`,
    )
    .join('');
  const lastPhase = def.phases.length >= 2 ? 'idle_p3_down' : 'idle_p2_down';
  const tips = G?.tips ? HERO_ORDER.map((c) => `<div class="tipc" style="--c:${classById[c].color}"><b>${HERO[c].name} · ${esc(classById[c].name)}</b><span>${esc(G.tips[c])}</span></div>`).join('') : '';
  // Farm
  const mats = D.materials.filter((m) => m.regionId === r.id);
  const shard = mats.find((m) => m.kind === 'shard');
  const badge = mats.find((m) => m.kind === 'badge');
  const core = mats.find((m) => m.kind === 'core');
  const lb = D.loot.boss;
  const extraShards = lb.shardsPerRegion * Math.max(0, r.index - 1);
  const regionSet = D.sets.find((s) => s.regionId === r.id);
  const recipes = D.recipes.filter((x) => !x.tutorial && Object.keys(x.materials).some((k) => matById[k]?.regionId === r.id));
  const recipeRows = recipes.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td class="c">${rar(x.rarity)}</td><td class="c">${x.level}</td><td class="small">${esc(Object.entries(x.materials).map(([k, v]) => `${v} ${matById[k]?.name ?? k}`).join(' + '))}</td><td class="small">${esc(x.unlockText)}</td></tr>`);
  const plainSet = D.items.filter((i) => !i.setId && !i.craftOnly && !i.questOnly && i.minLevel === r.levelRange[0] && i.maxLevel === r.levelRange[1]);
  const contracts = D.quests.templates.filter((t) => t.regions.includes(r.id));
  const firstTime = side.filter((q) => q.grants?.stacks && Object.keys(q.grants.stacks).some((k) => k.startsWith('mat:')));
  return section(
    `vung-${r.id}`,
    n,
    r.name,
    `Vùng ${r.index} · cấp ${r.levelRange[0]}–${r.levelRange[1]} · mê cung tham chiếu ${r.mazeSize}×${r.mazeSize} ô`,
    `<div class="two wide-left">
  <div>
    <p class="lead">${esc(r.blurb)}. ${r.hasDayNight ? `Vùng có ngày và đêm: mỗi pha ${num(D.combat.dayNight.dayMs / 60000)} phút, ban ngày nhìn xa ${D.combat.dayNight.dayRadius} ô, ban đêm còn ${num(D.combat.dayNight.nightRadius, 1)} ô.` : ''} Lối chính chia chặng bằng cửa khóa; chìa khóa hình lá nằm ở các nhánh, rương ở các nhánh phụ.</p>
    ${h3('Cơ chế gặp trong vùng')}
    <div class="rg-mech">${mech.map(([f, t]) => `<div class="mech">${tile(r.id, f, 11)}<span>${esc(t)}</span></div>`).join('')}</div>
    <div class="tuts">${tuts.map((t) => `<div><b>${esc(TUT[t].title)}.</b> ${esc(TUT[t].body)}</div>`).join('')}</div>
  </div>
  <div>${shot(pics[0], pics[1])}</div>
</div>
${h2('Nhiệm vụ chính', `${main.length} nhiệm vụ · theo thứ tự chơi`)}
${table('compact quests', [['Mã', '10%'], ['Nhiệm vụ · người giao', '23%'], ['Mục tiêu', '33%'], ['Thưởng', '']], mainRows)}
<p class="small muted">Quà mốc là trang bị cố định đúng nghề của bạn (thuộc tính phụ theo nghề: Hộ vệ “Chống chịu”, Xạ thủ “Tấn công”, Pháp sư “Năng lượng”), vũ khí Dẫn Lối theo loại vũ khí bạn đang dùng.</p>
${h2('Nhiệm vụ phụ', 'không bắt buộc, không hết hạn')}
${table('compact quests', [['Nhiệm vụ · chuỗi', '30%'], ['Mục tiêu', '30%'], ['Thưởng', '']], sideRows)}
${h2('Quái trong vùng', 'mọi đòn đều có vùng cam báo trước')}
${table('compact enemies', [['', '9%'], ['Quái', '19%'], ['Cách đánh', '40%'], ['Cách xử lý', '']], enemyRows)}
<div class="boss-block" style="--c:${r.gateColor}">
  <div class="boss-head">
    <div class="boss-art">${img(`boss_${r.bossId}`, 'idle_down', { h: 34, max: 340 })}${hasFrame(`boss_${r.bossId}`, lastPhase) ? img(`boss_${r.bossId}`, lastPhase, { h: 34, max: 340 }) : ''}</div>
    <div class="boss-meta"><div class="kicker">Hướng dẫn boss · ${esc(r.lairName)}</div><h2>${esc(r.bossName)}</h2>
      <div class="bstats"><span><b>${def.phases.length + 1}</b> giai đoạn</span><span>Cấp <b>${L}</b></span><span>HP <b>${num(hp)}</b></span><span>Tấn công <b>${num(atk)}</b></span></div>
      <p class="small">Khuyến nghị: vào hang khi nhận nhiệm vụ <b>${esc(bossQ?.id ?? '')} “${esc(bossQ?.title ?? '')}”</b> (từ cấp ${bossQ?.minLevel ?? ''}); boss ở cấp ${L}. Cả ba nghề đều đánh được — xem mẹo theo nghề bên dưới.</p></div>
  </div>
</div>
${phaseBlocks}
${G?.hard ? `<p class="small"><b>Độ khó cao:</b> ${esc(G.hard)}</p>` : ''}
<div class="tipcs">${tips}</div>
<div class="two">${shot(bossPic[0], bossPic[1])}${extraPic ? shot(extraPic[0], extraPic[1]) : ''}</div>
${h2('Farm gì ở đây', 'nguyên liệu · công thức · đồ rơi')}
<div class="two">
  <div>
    <div class="matrow" style="--c:${r.gateColor}">${mats.map((m) => `<span class="mat">${itemIcon(`mat_${m.regionId}_${m.kind}`, 8)}${esc(m.name)}</span>`).join('')}</div>
    <ul class="ul">
      <li><b>Mỗi lần thắng ${esc(r.bossName)}:</b> ${lb.shards[0] + extraShards}–${lb.shards[1] + extraShards} ${esc(shard?.name)}, ${lb.badges} ${esc(badge?.name)}, ${pct(lb.coreChance, 0)} có ${esc(core?.name)}. Nguyên liệu vùng chỉ rơi từ boss.</li>
      <li><b>Đổi:</b> ${lb.badgesPerCore} ${esc(badge?.name)} → 1 ${esc(core?.name)} ở Xưởng.</li>
      ${firstTime.map((q) => `<li><b>Lần đầu xong “${esc(q.title)}”:</b> thêm ${esc(Object.entries(q.grants.stacks).map(([k, v]) => STACK_VI(k, v)).join(', '))}.</li>`).join('')}
      <li><b>Đồ rơi cấp ${r.levelRange[0]}–${r.levelRange[1]}:</b> ${plainSet.length} mẫu đồ thường của vùng (${esc(plainSet.slice(0, 3).map((i) => i.name).join(', '))}…, đủ mọi ô và mọi loại vũ khí) và bộ vùng <b>${esc(regionSet?.name)}</b> (${regionSet?.slots.length} món).</li>
      <li><b>Hợp đồng ở vùng này:</b> ${esc(contracts.map((t) => t.name).join(', '))}.</li>
    </ul>
  </div>
  <div>${regionSet ? callout(`Bộ vùng · ${regionSet.name}`, regionSet.bonuses.map((b) => `<b>${b.pieces} món:</b> ${esc(b.text)}`).join('<br>'), r.gateColor) : ''}
  <p class="small">Mảnh và huy hiệu dùng để chế đồ ở Xưởng (bảng dưới) và chế Ấn kỹ năng (${P.skillBooks.rune.shards} mảnh boss + ${P.skillBooks.rune.badges} huy hiệu cùng vùng).</p></div>
</div>
${recipeRows.length ? `${h3('Công thức dùng nguyên liệu vùng này')}${table('compact', [['Công thức', '28%'], ['Độ hiếm', '12%'], ['Cấp', '7%'], ['Nguyên liệu', '25%'], ['Mở bằng', '']], recipeRows)}` : ''}`,
  );
}

// ------------------------------------------------------------------ 08. BỘ COMBO TRANG BỊ
const SPECIAL_VI = (b) => {
  const g = D.combat.gear;
  const out = [];
  for (const e of b.effects) {
    if (e.stat) out.push(`${e.value > 0 ? '+' : '−'}${pct(Math.abs(e.value), 0)} ${STAT_VI[e.stat] ?? e.stat}`);
    else if (e.special === 'periodic_shield') out.push(`khi trúng đòn bật khiên ${pct(e.value, 0)} HP tối đa trong ${sec(g.shieldMs)}, hồi ${sec(e.cooldownMs)}`);
    else if (e.special === 'pierce') out.push(`đạn <b>đánh thường</b> xuyên thêm 1 quái, sát thương sau xuyên ×${num(e.value, 1)}`);
    else if (e.special === 'bonus_spell') out.push(`kỹ năng vừa có hiệu lực → 1 ngôi sao rơi vào quái gần nhất trong ${g.bonusSpellRangeTiles} ô, sát thương = tấn công × ${num(e.value * g.bonusSpellAtkMul, 1)}, hồi ${sec(e.cooldownMs)}`);
  }
  return out.join('; ');
};
const MILESTONES = D.story.quests.filter((q) => q.grants?.milestone).map((q) => ({ q, m: q.grants.milestone }));
function sSets() {
  const classSets = D.sets.filter((s) => s.classAffinity);
  const regionSets = D.sets.filter((s) => s.regionId);
  const setIcon = (s) => (s.classAffinity ? itemIcon({ guardian: 'set_dawn_guard', ranger: 'set_wind_traveler', mage: 'set_star' }[s.classAffinity], 9) : itemIcon(`set_${s.id}_armor`, 9));
  const pieceNames = (s) => D.items.filter((i) => i.setId === s.id).map((i) => `${i.name} <span class="muted">(${esc(slotById[i.slot]?.name)})</span>`).join(', ');
  const classRows = classSets.map((s) => {
    const c = s.classAffinity;
    const ms = MILESTONES.filter(({ m }) => m.set.length).map(({ q, m }) => `${esc(q.id)} “${esc(m.title)}” ${rar(m.rarity)} cấp ${m.level}: ${esc(m.set.map((x) => slotById[x]?.name).join(', '))}`);
    const chests = D.story.quests.filter((q) => q.grants?.chest?.options.some((o) => o.startsWith('set:'))).map((q) => `${esc(q.title)} (${rar(q.grants.chest.rarity)} cấp ${q.grants.chest.level})`);
    const lv = Math.min(...D.items.filter((i) => i.setId === s.id).map((i) => i.minLevel));
    const craft = D.recipes.filter((x) => x.output?.byClass?.[c]?.startsWith(`set_${s.id}_`));
    return `<div class="setcard" style="--c:${classById[c].color}">
  <div class="sc-head">${setIcon(s)}<div><h3>${esc(s.name)}</h3><div class="small muted">Bộ nghề ${esc(classById[c].name)} — hợp nhất với <b>${HERO[c].name}</b> · ${s.slots.length} ô: ${esc(s.slots.map((x) => slotById[x]?.name).join(', '))}</div></div></div>
  <table class="tbl compact"><tbody>${s.bonuses.map((b) => `<tr><td class="c" style="width:10%"><b>${b.pieces} món</b></td><td style="width:30%">${esc(b.text)}</td><td class="small">${SPECIAL_VI(b)}</td></tr>`).join('')}</tbody></table>
  <p class="small"><b>Món:</b> ${pieceNames(s)}.</p>
  <p class="small"><b>Lấy ở đâu:</b> rơi ngẫu nhiên từ cấp ${lv} (${pct(D.loot.classBias, 0)} đồ rơi hợp nghề đang chơi); quà mốc tuyến chính — ${ms.join('; ')}; rương chọn 1 của ${chests.join(', ')}; Xưởng: ${esc(craft.map((x) => x.name).join(', '))} (cấp ${craft[0]?.level ?? ''}, ${esc(craft[0]?.unlockText ?? '')}).</p>
</div>`;
  }).join('');
  const regionRows = regionSets.map((s) => {
    const r = regionById[s.regionId];
    const craft = D.recipes.filter((x) => x.output?.templateId?.startsWith(`set_${s.id}_`));
    return `<tr><td class="c">${setIcon(s)}</td><td><b>${esc(s.name)}</b><div class="small muted">${esc(r.name)} · cấp ${r.levelRange[0]}–${r.levelRange[1]}</div></td>${s.bonuses.map((b) => `<td class="small">${esc(b.text.replace(/^[^:]+:\s*/, ''))}</td>`).join('')}<td class="small">Rơi trong vùng; boss: ${pct(D.loot.boss.regionSetChance, 0)} món bảo đảm là món bộ vùng${craft.length ? `; Xưởng: ${craft.length} món` : ''}</td></tr>`;
  });
  return section(
    'bo-trang-bi',
    '08',
    'Bộ combo trang bị',
    `${classSets.length} bộ nghề + ${regionSets.length} bộ vùng · thưởng 2/4/6 món`,
    `<p class="lead">Mặc nhiều món cùng một bộ để nhận thưởng theo mốc <b>2 / 4 / 6 món</b>. Các ô tính vào bộ: ${esc(D.slots.filter((s) => s.inSet).map((s) => s.name).join(', '))} (${D.slots.filter((s) => s.inSet).length} ô); riêng bộ Vệ Binh Bình Minh của Hộ vệ có thêm <b>Khiên</b>. Vũ khí và nhẫn không thuộc bộ nào.</p>
${classRows}
${h2('Bộ vùng', 'ai cũng mặc được')}
${table('compact sets', [['', '7%'], ['Bộ', '20%'], ['2 món', '16%'], ['4 món', '16%'], ['6 món', '19%'], ['Lấy ở đâu', '']], regionRows)}
${h2('Ghép combo', 'tính từ số ô thuộc bộ')}
<div class="grid3">
  ${callout('6 món một bộ', `Đủ 6 món để mở hiệu ứng đặc biệt của bộ nghề (khiên định kỳ / xuyên / ngôi sao hỗ trợ). Với ${D.slots.filter((s) => s.inSet).length} ô thuộc bộ, bạn còn dư 1 ô để giữ món có chỉ số tốt.`, '#FF7A1A')}
  ${callout('4 + 2', 'Ghép 4 món bộ nghề + 2 món bộ vùng: nhận thưởng 2 và 4 món của bộ nghề cộng thưởng 2 món của bộ vùng. Hợp khi chưa đủ 6 món nghề, hoặc thưởng 2 món của bộ vùng hợp lối chơi.', '#2DE2FF')}
  ${callout('Riêng Sữa: 6 + 2', `Bộ ${esc(setById.dawn_guard?.name ?? '')} có thêm ô Khiên, nên Hộ vệ cầm kiếm + khiên có ${D.slots.filter((s) => s.inSet).length + 1} ô tính bộ: đủ 6 món Vệ Binh mà vẫn còn 2 ô cho thưởng 2 món của một bộ vùng.`, '#9BFF3C')}
</div>
<p class="small muted">Trần chỉ số từ trang bị (combat.gear): giảm hồi chiêu tối đa ${pct(D.combat.gear.cdrCap, 0)}, giảm chi phí kỹ năng tối đa ${pct(D.combat.gear.skillCostCap, 0)}, sát thương đánh xa tối đa +${pct(D.combat.gear.rangedDamageCap, 0)}, hồi mana thêm tối đa +${D.combat.gear.manaRegenCap}/giây. Nhiều nguồn cùng một hiệu ứng đặc biệt chỉ lấy nguồn mạnh nhất.</p>`,
  );
}

// ------------------------------------------------------------------ 09. BUILD THEO NHÂN VẬT
const VARIANT_OF = Object.fromEntries(Object.entries(D.itemization.defaultVariant));
const BUILD = {
  ranger: {
    weapon: 'Cung là vũ khí khởi đầu và cân bằng. Súng ánh sáng một tay ra đòn nhanh nhất nhưng mỗi phát yếu hơn; nỏ dùng thông số của cung; pháo tia sáng dùng thông số của quyền trượng (đạn to, chậm, mạnh).',
    early: 'Giữ cung, mặc quà mốc “Mầm Sáng”, “Rễ Bền”, “Pha Lê”. Sau Gấu Rêu, chế Cung Rêu Sáng ở Xưởng. Hai món bộ vùng Rừng hoặc Mỏ cho thưởng 2 món sớm.',
    mid: 'Gom bộ Lữ Khách Gió: “Truyền Sáng” (cấp 20) cho 2 món, “Nhịp Sống” (cấp 30) cho 4 món. Thưởng 4 món +10% sát thương đánh xa áp cho mọi phát bắn.',
    late: '“Tự Do” (cấp 40) và “Hợp Nhịp” (cấp 50) cho đủ 6 món: đạn đánh thường xuyên thêm 1 quái. Vũ khí Nhật Nguyệt (Thần thoại, cấp 50) ở Xưởng.',
    skills: ['K trước tiên: Tên Xuyên Lá xuyên mọi quái trên đường thẳng — dọn hành lang rất nhanh. Biến thể Tên Chẻ Ba hợp khi quái đứng thành cụm trước mặt.', 'L: Bẫy Dây Leo làm chậm cả vùng để giữ khoảng cách; Dây Trói khóa đứng 1 con nguy hiểm.', 'Space: Mưa Sao dồn vào lúc boss lộ lõi.'],
    runes: 'Ấn Rộng cho Bẫy Dây Leo / Mưa Sao (vùng to hơn 20%); Ấn Tiết Kiệm nếu hay cạn mana.',
    affix: 'Ưu tiên tấn công, giảm hồi chiêu, tốc độ, hồi mana.',
  },
  guardian: {
    weapon: 'Kiếm một tay + khiên: khi không đang chém, khiên tự đỡ đòn trực diện trong cung 120° và chỉ nhận 50% sát thương. Búa hai tay chém rộng và mạnh hơn (×1,35) nhưng chậm và khóa ô khiên — mất khả năng đỡ.',
    early: 'Kiếm + khiên, mặc quà mốc. Sau Gấu Rêu chế Kiếm Rêu Sáng. Hai món bộ vùng Rừng (+HP) hoặc Mỏ (+phòng thủ) hợp vai đỡ đòn.',
    mid: 'Gom bộ Vệ Binh Bình Minh qua quà mốc “Truyền Sáng”, “Nhịp Sống”; khiên của bộ (Khiên Tháp Bình Minh) cũng tính vào bộ. Xưởng có Khiên Sương Mù (Huyền thoại, cấp 30).',
    late: 'Đủ 6 món Vệ Binh để có khiên định kỳ khi trúng đòn, vẫn còn ô cho thưởng 2 món một bộ vùng (Nhật Nguyệt +8% HP, +8% mana).',
    skills: ['K: Khiên Sao chặn mọi đòn phía trước rồi phản công — bật đúng lúc vùng cam sắp đầy. Biến thể Khiên Neo cắm khiên chắn đạn 4 giây.', 'L: Bước Chân Sấm lao ngắn thoát vòng cam và đẩy quái; Sấm Rền làm choáng quái quanh mình.', 'Space: Hộ Thần Ánh Sáng che mọi phía — dùng khi bị vây hoặc khi boss tung đòn liên tiếp.'],
    runes: 'Ấn Hồi trên kỹ năng hay trúng quái (hồi 5% máu); Ấn Choáng cho Sấm Rền (không có tác dụng với boss).',
    affix: 'Ưu tiên phòng thủ, HP, giảm hồi chiêu.',
  },
  mage: {
    weapon: 'Gậy phép một tay ra đòn nhanh hơn; quyền trượng hai tay bắn cầu sáng to, chậm, mạnh ×1,5 và cộng nhiều mana hơn.',
    early: 'Gậy phép, mặc quà mốc. Sau Gấu Rêu chế Gậy Rêu Sáng. Hai món bộ vùng Đầm Lầy (+10% mana) rất hợp khi tới cấp 21.',
    mid: 'Gom bộ Tinh Tú: 2 món +12% mana, 4 món −10% chi phí kỹ năng — dùng kỹ năng nhiều hơn mà vẫn đủ mana.',
    late: 'Đủ 6 món Tinh Tú: mỗi kỹ năng kích hoạt thêm một ngôi sao rơi (hồi 6 giây). Vũ khí Nhật Nguyệt (Thần thoại) ở Xưởng.',
    skills: ['K: Tia Lửa / Cầu Lửa nổ vùng nhỏ quanh mục tiêu; biến thể Lửa Nảy nảy sang tối đa 3 quái.', 'L: Vòng Băng làm chậm cả nhóm; Tường Băng chặn quái và đạn trong 4 giây — riêng bạn đi qua được.', 'Space: Bão Ánh Sáng ba đợt cột sáng, vùng lớn nhất trong các kỹ năng Space.'],
    runes: 'Ấn Tiết Kiệm (−20% mana) để tung kỹ năng liên tục, kích ngôi sao của bộ Tinh Tú; Ấn Rộng cho Vòng Băng / Bão Ánh Sáng.',
    affix: 'Ưu tiên mana, hồi mana, giảm hồi chiêu, tấn công.',
  },
};
function sBuilds() {
  const blocks = HERO_ORDER.map((c) => {
    const cl = classById[c];
    const B = BUILD[c];
    const set = D.sets.find((s) => s.classAffinity === c);
    const variant = D.itemization.craftVariants[VARIANT_OF[c]];
    const wrows = cl.weapons.map((w) => {
      const wt = wtById[w];
      const r = D.combat.ranged[w] ?? (w === 'crossbow' ? D.combat.ranged.bow : w === 'beam_cannon' ? D.combat.ranged.scepter : null);
      const m = D.combat[w];
      const stat = (D.itemization.weaponStats[w] ?? []).map((s) => `${STAT_VI[s.stat]} ${num(s.base, 1)} + ${num(s.perLevel, 2)}/cấp`).join(', ');
      const info = r ? `tầm ${r.rangeTiles} ô · ×${num(r.damageMul, 2)} sát thương · ra đòn ${r.windupMs} ms` : m ? `cung chém ${m.arcDeg}° · tầm ${tiles(m.range)} · ×${num(m.damageMul, 2)} sát thương · ra đòn ${m.windupMs} ms` : '';
      return `<tr><td>${itemIcon(w, 7)}</td><td><b>${esc(wt.name)}</b><div class="small muted">${wt.hands} tay</div></td><td class="small">${esc(info)}</td><td class="small">${esc(stat)}</td></tr>`;
    });
    const ms = MILESTONES.map(({ q, m }) => `<tr><td class="c">${m.level}</td><td><b>${esc(m.title)}</b> <span class="small muted">${esc(q.id)}</span></td><td class="c">${rar(m.rarity)}</td><td class="small">Vũ khí Dẫn Lối${m.set.length ? ` + ${m.set.length} món ${esc(set.name)} (${esc(m.set.map((x) => slotById[x]?.name).join(', '))})` : ''}${m.other.length ? ` + ${esc(m.other.map((x) => slotById[x]?.name).join(', '))}` : ''}</td></tr>`);
    const passives = P.passives.filter((p) => p.classId === c).map((p) => `<b>${esc(p.name)}</b> ${esc(p.desc)} <span class="muted">(${esc(PACK_NAME[p.unlock])})</span>`).join(' · ');
    return `<div class="build" style="--c:${cl.color}">
  <div class="b-head">${img(HERO[c].sprite, 'idle_down', { h: 22 })}<div><div class="kicker">${esc(cl.name)}</div><h2>${HERO[c].name}</h2><p class="small">HP ${statAt(cl, 'hp', 1)} → ${statAt(cl, 'hp', P.maxLevel)} · mana ${statAt(cl, 'mana', 1)} → ${statAt(cl, 'mana', P.maxLevel)} · tấn công ${statAt(cl, 'atk', 1)} → ${statAt(cl, 'atk', P.maxLevel)} · phòng thủ ${statAt(cl, 'def', 1)} → ${statAt(cl, 'def', P.maxLevel)} <span class="muted">(cấp 1 → ${P.maxLevel})</span></p></div></div>
  <p class="small">${esc(B.weapon)}</p>
  ${table('compact', [['', '6%'], ['Vũ khí', '18%'], ['Đánh thường', '42%'], ['Chỉ số gốc', '']], wrows)}
  <div class="grid3 phases3">
    ${callout('Đầu game · cấp 1–20', esc(B.early), '#9BFF3C')}
    ${callout('Giữa game · cấp 21–40', esc(B.mid), '#2DE2FF')}
    ${callout('Cuối game · cấp 41–50', esc(B.late), '#FFD23F')}
  </div>
  ${table('compact', [['Cấp', '7%'], ['Quà mốc tuyến chính', '28%'], ['Độ hiếm', '13%'], ['Gồm', '']], ms)}
  <div class="two">
    <div>${h3('Thứ tự kỹ năng')}<ol class="ol">${B.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
    <div>${h3('Ấn & chỉ số phụ')}<p class="small"><b>Nội tại tự có:</b> ${passives}</p><p class="small"><b>Ấn:</b> ${esc(B.runes)}</p><p class="small"><b>Chỉ số phụ:</b> ${esc(B.affix)} Quà mốc và đồ chế mặc định dùng biến thể <b>“${esc(variant?.name ?? '')}”</b> (${esc((variant?.affixes ?? []).map((a) => D.itemization.affixes[a]?.name ?? a).join(', '))}).</p></div>
  </div>
</div>`;
  }).join('');
  const sb = P.skillBooks;
  const runes = sb.runes.map((r) => `<div class="rune">${itemIcon(`rune_${r.id}`, 9)}<div><b>${esc(r.name)}</b><span>${esc(r.desc)}</span></div></div>`).join('');
  const pets = D.pets.pets.map((p) => `<div class="pet" style="--c:${p.color}">${img(`pet_${p.id}`, 'idle_down', { h: 14 })}<div><b>${esc(p.name)}</b><span>${esc(p.move)} Vùng sáng ${num(p.light, 1)} ô${p.flies ? ' · bay' : ''}.</span></div></div>`).join('');
  return section(
    'build',
    '09',
    'Build đồ theo nhân vật',
    'Bơ · Sữa · Kem — trang bị đầu/giữa/cuối game, kỹ năng, Ấn, pet',
    `${blocks}
${h2('Sách kỹ năng & Ấn', 'dùng chung cho cả ba')}
<p class="small">Trang sách nâng bậc kỹ năng gói đã mở: bậc 1→2 tốn ${sb.tierCost[0]} trang, bậc 2→3 tốn ${sb.tierCost[1]} trang; mỗi bậc hồi chiêu nhanh hơn ${pct(sb.tierCdr, 0)} và mạnh hơn ${pct(sb.tierPower, 0)}. Sách biến thể mở dạng thứ hai của kỹ năng Gói I / Gói II (đổi qua lại miễn phí ở làng); thiếu sách thì đổi ${sb.pagesPerBook} trang lấy 1 sách. Kỹ năng bậc 3 có một ô Ấn — chế ở Xưởng bằng ${sb.rune.shards} mảnh boss + ${sb.rune.badges} huy hiệu cùng vùng.</p>
<div class="runes">${runes}</div>
${h2('Bạn đồng hành', `mở ở cấp ${D.pets.minLevel} · không pet nào mạnh hơn`)}
<div class="pets">${pets}</div>
<p class="small muted">Pet không đánh quái; khác nhau ở cách đi theo và độ rộng vùng sáng (rất có ích ban đêm và trong sương). Rùa Pha Lê có vùng sáng rộng nhất.</p>`,
  );
}

// ------------------------------------------------------------------ 10. KỸ NĂNG: HIỆU ỨNG
// Hình ảnh đọc từ src/game/view/FxView.ts + ActorView.ts (clip atlas fx_skills / fx_magic / fx_ranged, màu vẽ tay khi thiếu clip).
const SKILL_LOOK = {
  star_shield_intro: ['Anh hùng giơ khiên (clip đỡ đòn); biểu tượng khiên sao lục giác xanh hiện trước mặt suốt thời gian khiên, nhấp nháy khi sắp hết.', 'Đòn bị đỡ bắn tia sáng.'],
  star_shield_1: ['Như bản nhập môn, thêm hoạt cảnh khiên sao lúc tung; phản công bằng tia sao bay thẳng (đạn xuyên).', 'Tia sao bay về quái vừa đánh bạn.'],
  star_shield_1_v: ['Một dãy trụ khiên vàng bật lên lệch nhịp từ giữa ra hai đầu, nối bằng vạch năng lượng mờ.', 'Đạn trúng trụ tóe tia vàng và kêu “keng”.'],
  thunder_step_2: ['Hoạt cảnh sấm ở điểm lao tới kèm chùm tia lửa vàng.', 'Quái bị đẩy dạt sang hai bên.'],
  thunder_step_2_v: ['Búa sấm nện xuống, vòng sóng vàng lan ra tới bán kính choáng.', 'Quái choáng hiện dấu ★ vàng.'],
  light_dome_3: ['Hoạt cảnh vòm ánh sáng quanh Hộ vệ lúc tung; khiên sao hiện suốt thời gian che chắn.', 'Mọi đòn từ ngoài bị chặn.'],
  leaf_arrow_intro: ['Mũi tên xuyên lá bay thẳng.', 'Chớp sáng khi trúng.'],
  leaf_arrow_1: ['Hoạt cảnh nạp tên xoay theo hướng nhìn lúc tung, rồi một mũi tên lá bay thẳng tới tường.', 'Mỗi quái trên đường bay hiện số sát thương.'],
  leaf_arrow_1_v: ['Ba mũi tên lá xòe hình quạt.', 'Số sát thương trên từng quái trúng.'],
  vine_trap_2: ['Đĩa bẫy bung thành lưới dây leo xanh lá giữ suốt thời gian bẫy, nền xanh lá mờ đánh dấu vùng.', 'Quái trong vùng đi chậm hẳn.'],
  vine_trap_2_v: ['Một bẫy dây nhỏ nằm chờ trên sàn tới khi có quái giẫm vào.', 'Bắt được: dây leo quất lên quấn quanh quái, tóe lá xanh.'],
  star_rain_3: ['Mỗi đợt một ngôi sao vàng giáng xuống vùng trước mặt, tia lửa vàng.', 'Màn hình rung nhẹ mỗi đợt.'],
  fire_spark: ['Đốm lửa bay tới quái gần nhất.', 'Vụ nổ lửa nhỏ khi trúng.'],
  fireball_1: ['Hoạt cảnh cầu lửa xoay theo hướng nhìn lúc tung, cầu lửa bay tới mục tiêu.', 'Vụ nổ lửa quanh mục tiêu.'],
  fireball_1_v: ['Vệt lửa hình cung vồng lên nối từ quái vừa trúng sang quái kế tiếp.', 'Chớp phép ở mỗi điểm nảy.'],
  ice_ring_2: ['Vòng băng xanh có gai pha lê nằm trên sàn suốt thời gian hiệu lực, mờ dần ở cuối.', 'Quái bước vào bị làm chậm.'],
  ice_ring_2_v: ['Dãy trụ băng dựng thành tường 3 ô trước mặt.', 'Đạn trúng tường tóe tia xanh băng.'],
  light_storm_3: ['Mỗi đợt một cột sáng giáng xuống vùng lớn trước mặt.', 'Màn hình rung nhẹ mỗi đợt.'],
};
const skillNumbers = (s) => {
  const p = s.params ?? {};
  const o = [];
  if (p.damageMul) o.push(`×${num(p.damageMul, 2)} sát thương${p.count ? ` mỗi mũi (${p.count} mũi, ${p.spreadDeg}°)` : ''}`);
  if (p.rangeTiles) o.push(`tầm ${p.rangeTiles} ô`);
  if (p.pierce === 99) o.push('xuyên mọi quái');
  if (p.aoeRadius) o.push(`nổ ${tiles(p.aoeRadius)} (×${num(p.aoeMul, 1)})`);
  if (p.bounces) o.push(`nảy ${p.bounces} lần (×${num(p.bounceMul, 1)}, trong ${p.bounceRangeTiles} ô)`);
  if (s.behavior === 'shield' || s.behavior === 'anchor_shield') o.push(`${sec(p.durationMs)}${p.frontArcDeg ? `, che ${p.frontArcDeg}°` : ''}${p.widthTiles ? `, rộng ${num(p.widthTiles, 1)} ô` : ''}`);
  if (p.counterMul) o.push(`phản công ×${num(p.counterMul, 1)} tầm ${p.counterRangeTiles} ô`);
  if (p.tiles) o.push(`lao ${num(p.tiles, 1)} ô`);
  if (s.behavior === 'slam') o.push(`vòng ${tiles(p.radius)}, choáng ${sec(p.stunMs)}`);
  if (s.behavior === 'slow_zone') o.push(`vòng ${tiles(p.radius)}, ${sec(p.durationMs)}, quái còn ${pct(p.slowMul, 0)} tốc độ`);
  if (s.behavior === 'root_zone') o.push(`trói ${sec(p.rootMs)}, bẫy chờ ${sec(p.durationMs)}`);
  if (s.behavior === 'ice_wall') o.push(`tường ${p.widthTiles} ô, ${sec(p.durationMs)}`);
  if (s.behavior === 'rain') o.push(`${p.waves} đợt cách ${p.intervalMs} ms, vòng ${tiles(p.radius)}`);
  return o.join(' · ');
};
function sSkillFx() {
  const shots = {
    guardian: shot('skill-guardian-k', '**Khiên Sao (K)**: khiên lục giác có hình ngôi sao bật ra trước mặt Hộ vệ, chắn bầy Sói Thép Rêu.'),
    ranger: `${shot('skill-ranger-l', '**Bẫy Dây Leo (L)**: lưới dây leo xanh lá hình bát giác bung ra giữa đám Golem; vòng cam bên trái là đòn Golem Đấm Thạch sắp nện.')}${shot('skillfx-ranger-space', '**Mưa Sao (Space)**: một ngôi sao vàng giáng xuống vùng trước mặt; hai dải cam bên trái là đòn quạt của quái.')}`,
    mage: shot('skillfx-mage-l', '**Vòng Băng (L)**: vòng băng xanh viền gai pha lê đặt quanh Pháp sư; quái bước vào bị làm chậm.'),
  };
  const blocks = HERO_ORDER.map((c) => {
    const cl = classById[c];
    const list = D.skills.filter((s) => s.classId === c).sort((a, b) => (unlockLevel(a.unlock) ?? 0) - (unlockLevel(b.unlock) ?? 0) || (a.variantOf ? 1 : 0) - (b.variantOf ? 1 : 0));
    const rows = list.map((s) => {
      const look = SKILL_LOOK[s.id] ?? ['', ''];
      const ic = hasFrame('icons_skills', s.id) ? icon('icons_skills', s.id, 8) : '';
      return `<tr><td class="c">${ic}</td><td><b>${esc(s.name)}</b><div class="small muted">${kbd(s.key)} ${s.variantOf ? `biến thể của ${esc(skillById[s.variantOf]?.name ?? '')}` : `${esc(PACK_NAME[s.unlock])} · cấp ${unlockLevel(s.unlock)}`}</div></td><td class="small">${s.manaCost} mana · hồi ${num(s.cooldownMs / 1000, 1)} giây<br>${esc(skillNumbers(s))}</td><td class="small">${esc(look[0])}</td><td class="small">${esc(look[1])}</td></tr>`;
    });
    return `<div class="skfx" style="--c:${cl.color}">
  <div class="sk-head">${img(HERO[c].sprite, 'idle_down', { h: 14 })}<h3>${HERO[c].name} · ${esc(cl.name)}</h3></div>
  ${table('compact skills', [['', '6%'], ['Kỹ năng', '20%'], ['Số liệu', '24%'], ['Trông như thế nào', '30%'], ['Bạn thấy gì khi trúng', '']], rows)}
  <div class="shots-row">${shots[c]}</div>
</div>`;
  }).join('');
  return section(
    'ky-nang',
    '10',
    'Kỹ năng: hiệu ứng & xem trước',
    'Phím K · L · Space — số liệu từ skills.json, hình ảnh từ mã hiển thị',
    `<p class="lead">Kỹ năng tốn mana (thanh xanh, tự hồi ${D.combat.manaRegenPerSec} điểm/giây) và có hồi chiêu. K mở ở cấp ${unlockLevel('skill_k_intro')}; Gói I (K) ở cấp ${unlockLevel('pack_1')}, Gói II (L) ở cấp ${unlockLevel('pack_2')}, Gói III (Space) ở cấp ${unlockLevel('pack_3')} — mỗi gói cần thêm nghi thức của nhiệm vụ chính tương ứng. Lúc tung kỹ năng có âm thanh và rung nhẹ (trên máy hỗ trợ rung). Thiếu mana: game báo “Chưa đủ mana — đợi thanh xanh hồi lại.”; nút kỹ năng trên màn hình cảm ứng hiện số giây hồi chiêu còn lại.</p>
${blocks}`,
  );
}

// ------------------------------------------------------------------ 11. MẸO & THỦ THUẬT
function sTips() {
  const C = D.combat;
  const cons = Object.fromEntries(D.consumables.map((c) => [c.id, c]));
  const price = Object.fromEntries(D.shop.counter.map((c) => [c.consumableId, c.price]));
  const k = (a) => (BINDINGS[a] ?? []).map(kbd).join(' / ');
  const tips = [
    ['Đọc vùng cam', `Thời gian báo trước tối thiểu của mọi đòn là ${sec(C.minTelegraphMs)}; boss thường ${sec(800)}–${sec(1000)}. Vùng cam đầy là đòn tới — đi ra, chờ quái/boss nghỉ rồi mới đánh. Bẫy (đá rơi, bùn phun, búa piston…) cũng báo trước bằng vùng cam và luôn có nhịp nghỉ.`],
    ['Khiên tự đỡ (Sữa)', `Cầm khiên và không đang chém: đòn trực diện trong cung ${C.shieldBlock.frontArcDeg}° chỉ gây ${pct(C.shieldBlock.damageTaken, 0)} sát thương. Đứng yên quay mặt về quái khi chờ sơ hở.`],
    ['Quản lý mana', `Mana tự hồi ${C.manaRegenPerSec}/giây. Bình năng lượng hồi ${pct(cons.mana_potion.effect.amount, 0)} mana (${price.mana_potion} vàng). Giảm chi phí: Tinh Tú 4 món −10%, Ấn Tiết Kiệm −20% (trần ${pct(C.gear.skillCostCap, 0)}).`],
    ['Bình máu', `Phím ${k('potion')} (nút “Máu” trên màn hình cảm ứng): hồi ${pct(cons.hp_potion.effect.amount, 0)} HP tối đa. ${price.hp_potion} vàng một bình ở quầy Cô Bông. Khiên bong bóng (${price.bubble_shield} vàng) hấp thụ ${pct(cons.bubble_shield.effect.amount, 0)} HP trong ${sec(cons.bubble_shield.effect.durationMs)} — mang theo trước trận boss.`],
    ['Gợi ý tìm đường', `Phím ${kbd(HUD_KEYS.hint?.key ?? 'G')} xoay vòng: ${esc(HINT_MSG.slice(1).join(' → '))} → tắt.`],
    ['Bản đồ lớn', `Phím ${kbd(HUD_KEYS.map?.key ?? 'M')} (hoặc chạm bản đồ nhỏ) mở bản đồ phần đã khám phá; trò chơi tạm dừng khi bản đồ mở.`],
    ['Ban đêm', `Mỗi pha ngày/đêm dài ${num(C.dayNight.dayMs / 60000)} phút; đêm tầm nhìn còn ${num(C.dayNight.nightRadius, 1)} ô (ngày ${C.dayNight.dayRadius} ô). Đèn lồng +${cons.lantern.effect.amount} ô trong ${sec(cons.lantern.effect.durationMs)} (${price.lantern} vàng). Pet và đèn trụ cũng soi sáng.`],
    ['Cửa hàng', `Mỗi lần mở có ${D.shop.offerCount} món mới, tối đa cao hơn cấp bạn ${D.shop.maxAboveLevel} cấp. Ghim tối đa ${D.shop.maxPins} món để giữ giá khi chưa đủ vàng. Bán đồ được ${pct(D.itemization.price.sellRate, 0)} giá; bật Tự bán ở Robot Bin để đồ trắng tự đổi thành vàng.`],
    ['Xưởng', `Chế tạo luôn thành công và cho xem trước món nhận được; chọn biến thể thuộc tính (Tấn công / Chống chịu / Năng lượng). Thiếu Lõi thì đổi ${D.loot.boss.badgesPerCore} Huy hiệu lấy 1 Lõi.`],
    ['Farm trang sách', `Làm hợp đồng ${esc(D.quests.reward.pages.templates.map((t) => D.quests.templates.find((x) => x.id === t)?.name ?? t).join(', '))}: ${D.quests.reward.pages.byDifficulty.medium}/${D.quests.reward.pages.byDifficulty.hard}/${D.quests.reward.pages.byDifficulty.very_hard} trang theo độ khó. Độ khó Rất khó còn tăng EXP ×${num(D.quests.difficulties.find((d) => d.id === 'very_hard').rewardMul, 1)} và vàng ×${num(D.quests.difficulties.find((d) => d.id === 'very_hard').goldMul, 1)}.`],
    ['Đồ rơi', `Đồ tự bay vào balo, không cần nhặt. Quái tinh anh thưởng ×${num(D.loot.elite.expMultiplier, 1)} EXP và vàng, rơi trang bị ${pct(D.loot.sources.elite.equipChance, 0)} (quái thường ${pct(D.loot.sources.enemy.equipChance, 0)}). Rương: ${pct(D.loot.sources.chest.equipChance, 0)} có trang bị.`],
    ['Bùa & la bàn', `La bàn đom đóm chỉ hướng mục tiêu ${sec(cons.firefly_compass.effect.durationMs)}; Bùa ổn định tạm ngừng tường động ${sec(cons.stabilizer_charm.effect.durationMs)} (rơi từ quái/rương). Giày gió +${pct(cons.wind_boots.effect.amount, 0)} tốc độ ${sec(cons.wind_boots.effect.durationMs)}.`],
  ];
  const keys = [
    ['Di chuyển', `${k('up')} ${k('left')} ${k('down')} ${k('right')}`],
    ['Đánh thường', k('attack')],
    ['Tương tác (mở cửa, rương, nói chuyện)', k('interact')],
    ['Kỹ năng', `${k('skillK')} ${k('skillL')} ${k('skillSpace')}`],
    ['Bình máu', k('potion')],
    ['Balo', k('bag')],
    ['Tạm dừng', k('pause')],
    ['Gợi ý · Bản đồ', `${kbd(HUD_KEYS.hint?.key ?? 'G')} ${kbd(HUD_KEYS.map?.key ?? 'M')}`],
  ].map(([a, b]) => `<tr><td>${esc(a)}</td><td>${b}</td></tr>`);
  return section(
    'meo',
    '11',
    'Mẹo & thủ thuật',
    'Chiến đấu · tài nguyên · tìm đường · chơi trên điện thoại',
    `<div class="tips">${tips.map(([t, b]) => `<div class="tip"><b>${esc(t)}</b><span>${b}</span></div>`).join('')}</div>
<div class="two">
  <div>${h2('Phím mặc định', 'đổi được trong Cài đặt')}${table('compact', [['Hành động', '55%'], ['Phím', '']], keys)}
  ${shot('hint', 'Gợi ý mức 3: mũi tên vàng dưới chân chỉ hướng tới mục tiêu.')}</div>
  <div>${shot('bigmap', 'Bản đồ lớn (M): ô trắng là bạn, các ô màu là chỗ cần tới; chỉ hiện phần đã đi qua.')}
  ${shot('night', 'Ban đêm: tầm nhìn co lại quanh anh hùng; trạm sạc và pet soi thêm ánh sáng.')}</div>
</div>
${h2('Chơi trên điện thoại & máy tính bảng')}
<div class="two wide-left">
  <div>${shot('phone-maze', 'Điện thoại cầm ngang: cần điều khiển ảo bên trái; bên phải là J (đánh), K, L, Space, E (Dùng) và Máu; trên cùng là Dừng, Balo, Gợi ý.')}</div>
  <div><ul class="ul">
    <li>Nút cảm ứng tự bật khi máy có màn cảm ứng; trong Cài đặt chọn luôn bật / tắt, cỡ nút Nhỏ/Vừa/Lớn và độ đậm.</li>
    <li><b>Tay trái:</b> bật để cần điều khiển sang phải, cụm nút đánh sang trái.</li>
    <li><b>Giữ J để đánh lặp</b> đang bật sẵn — giữ ngón trên nút J thay vì bấm liên tục.</li>
    <li>Nút kỹ năng hiện số giây hồi chiêu; nút còn khóa hiện cấp mở.</li>
    <li>Rung nhẹ khi bị đánh hoặc dùng kỹ năng (tắt được). “Giảm chuyển động” tắt rung màn hình và chớp sáng.</li>
  </ul></div>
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
:root{--navy:#14122B;--ink:#1E1B3A;--muted:#5B6478;--line:#E3E5F0;--soft:#F4F5FA;--orange:#FF7A1A;--cyan:#2DE2FF;--lime:#9BFF3C;--gold:#FFD23F}
@page{size:A4;margin:15mm 13mm 15mm 13mm;
  @top-left{content:"MÊ CUNG ÁNH SÁNG";font-family:'Baloo 2';font-weight:800;font-size:8.5pt;color:#FF7A1A;letter-spacing:.08em;vertical-align:bottom;padding-bottom:3mm}
  @top-right{content:"Hướng dẫn Walkthrough";font-family:'Be Vietnam Pro';font-size:7.5pt;color:#8C97AD;vertical-align:bottom;padding-bottom:3mm}
  @bottom-center{content:counter(page);font-family:'Baloo 2';font-weight:800;font-size:10pt;color:#14122B}
  @bottom-left{content:"Phiên bản ${pkg.version}";font-family:'Be Vietnam Pro';font-size:7pt;color:#8C97AD}
  @bottom-right{content:"Dữ liệu lấy trực tiếp từ game";font-family:'Be Vietnam Pro';font-size:7pt;color:#8C97AD}}
@page cover{margin:0;@top-left{content:none}@top-right{content:none}@bottom-center{content:none}@bottom-left{content:none}@bottom-right{content:none}}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:'Be Vietnam Pro',sans-serif;font-size:9pt;line-height:1.45;color:var(--ink);background:#fff}
h1,h2,h3{font-family:'Baloo 2',sans-serif;line-height:1.1;margin:0}
h2{font-size:14pt;color:var(--navy);margin:4.5mm 0 1.8mm;display:flex;align-items:baseline;gap:2.5mm;break-after:avoid}
h2::before{content:"";width:2.4mm;height:2.4mm;background:var(--orange);transform:rotate(45deg) translateY(-.6mm);flex:none}
h2 small,h3 small{font-family:'Be Vietnam Pro';font-size:8pt;color:var(--muted);font-weight:500}
h3{font-size:11pt;color:var(--navy)}
.h3{margin:3mm 0 1.4mm;break-after:avoid}
p{margin:0 0 1.8mm}
b{font-weight:700}
code{font-size:7.8pt;background:var(--soft);padding:0 1mm;border-radius:1mm}
.small{font-size:7.9pt;line-height:1.4}
.muted{color:var(--muted)}
.lead{font-size:9.8pt;line-height:1.5}
kbd{display:inline-block;min-width:5mm;padding:0 1.2mm;border:1px solid #B9BED3;border-bottom-width:2px;border-radius:1.4mm;background:#fff;font-family:'Baloo 2';font-weight:700;font-size:8pt;line-height:1.35;text-align:center;color:var(--navy)}
.chip{display:inline-block;padding:.1mm 1.8mm;border-radius:10mm;background:color-mix(in srgb,var(--c) 22%,white);border:1px solid color-mix(in srgb,var(--c) 70%,white);font-size:7pt;font-weight:700;color:color-mix(in srgb,var(--c) 40%,#14122B);white-space:nowrap;line-height:1.5}
.dot{display:inline-block;width:2.6mm;height:2.6mm;border-radius:50%;margin-right:1.6mm;vertical-align:-.3mm}
.ico{display:inline-flex;align-items:center;justify-content:center;flex:none;vertical-align:middle}
.ico img{display:block}
.two{display:grid;grid-template-columns:1fr 1fr;gap:5mm;align-items:start}
.two.wide-left{grid-template-columns:1.1fr 1fr}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:2mm 0}
.callout{border-radius:3mm;padding:2.4mm 3.2mm;background:color-mix(in srgb,var(--c) 9%,white);border-left:1.6mm solid var(--c);break-inside:avoid;font-size:8.3pt;margin:2mm 0}
.callout>b{display:block;font-family:'Baloo 2';font-size:10.2pt;color:var(--navy);margin-bottom:.5mm}
.grid2>.callout,.grid3>.callout{margin:0}
.rules .callout{font-size:7.8pt;padding:1.8mm 2.6mm}
.rules .callout>b{font-size:9.4pt}
.ul,.ol{margin:1mm 0 2mm;padding-left:5mm;font-size:8.3pt}
.ul li,.ol li{margin-bottom:.8mm}
/* bìa */
.cover{page:cover;position:relative;width:210mm;height:296.8mm;overflow:hidden;background:radial-gradient(120% 80% at 50% 60%,#2B1E6B 0%,#14122B 60%,#0B0A1C 100%);color:#fff;break-after:page}
.cover-grid{position:absolute;inset:0;width:100%;height:100%}
.cover-bosses .cb{position:absolute;filter:saturate(.7) brightness(.9)}
.cover-top{position:absolute;top:22mm;left:0;right:0;text-align:center}
.cover .badge{display:inline-block;border:1px solid #2DE2FF;color:#2DE2FF;border-radius:10mm;padding:1mm 5mm;font-size:9pt;letter-spacing:.12em;text-transform:uppercase;background:rgba(20,18,43,.6)}
.cover .title{font-family:'Baloo 2';font-weight:800;font-size:56pt;line-height:.92;margin-top:6mm;text-shadow:0 0 6mm rgba(45,226,255,.55),0 1.2mm 0 #0B0A1C}
.cover .title span{color:#FFD23F;text-shadow:0 0 8mm rgba(255,122,26,.8),0 1.2mm 0 #0B0A1C}
.cover .storyline{margin-top:4mm;font-family:'Baloo 2';font-weight:600;font-size:13pt;color:#9BFF3C}
.cover-heroes{position:absolute;left:0;right:0;top:150mm;display:flex;justify-content:center;align-items:flex-end;gap:14mm}
.cover-heroes .ch{display:flex;flex-direction:column;align-items:center;margin-top:calc(var(--d) * -6mm)}
.cover-heroes .ch img{filter:drop-shadow(0 0 2.5mm rgba(45,226,255,.45))}
.cover-heroes .ch i{display:block;width:30mm;height:5mm;margin-top:-3mm;border-radius:50%;background:radial-gradient(closest-side,rgba(45,226,255,.75),rgba(45,226,255,0))}
.cover-heroes .ch b{font-family:'Baloo 2';font-size:20pt;color:#FFD23F;line-height:1;margin-top:2mm}
.cover-heroes .ch span{font-size:9pt;color:#C9D1DE}
.cover-bottom{position:absolute;left:16mm;right:16mm;bottom:16mm;text-align:center}
.cover .regions{font-size:9pt;color:#C9D1DE;margin-bottom:5mm}
.cover .regions .sep{display:inline-block;width:4mm}
.cover .platform{font-size:8pt;color:#8C97AD}
/* mục lục */
.toc-page{break-after:page}
.toc-title{background:var(--navy);color:#fff;border-radius:4mm;padding:6mm 8mm;margin-bottom:4mm}
.toc-title h1{font-size:24pt;color:#fff}
.kicker{font-size:7.4pt;text-transform:uppercase;letter-spacing:.12em;color:var(--cyan);font-weight:700}
.toc{list-style:none;margin:0 0 4mm;padding:0}
.toc li{display:flex;align-items:baseline;gap:3mm;padding:2mm 0;border-bottom:1px solid var(--line);font-size:11.5pt}
.toc .tn{font-family:'Baloo 2';font-weight:800;color:var(--orange);width:9mm;font-size:13pt}
.toc .tt{font-weight:600}
.toc .dots{flex:1;border-bottom:1.5px dotted #B9BED3;transform:translateY(-1mm)}
.toc .tp{font-family:'Baloo 2';font-weight:800;color:var(--navy);min-width:8mm;text-align:right}
/* đầu mục */
.sec{break-before:page}
.sec-head{position:relative;display:flex;align-items:center;gap:5mm;background:linear-gradient(110deg,#14122B 55%,#2B1E6B);color:#fff;border-radius:4mm;padding:4.5mm 7mm;margin-bottom:3.5mm;overflow:hidden;break-after:avoid}
.sec-num{font-family:'Baloo 2';font-weight:800;font-size:32pt;line-height:.9;color:var(--orange)}
.sec-head h1{font-size:21pt;color:#fff}
.hexdeco{position:absolute;right:2mm;top:0;height:100%;width:auto}
/* bảng */
.tbl{width:100%;border-collapse:separate;border-spacing:0;font-size:8.2pt;margin:1mm 0 2mm;border:1px solid var(--line);border-radius:2.5mm;overflow:hidden}
.tbl th{background:var(--navy);color:#fff;font-weight:600;text-align:left;padding:1.4mm 1.8mm;font-size:7.6pt}
.tbl td{padding:1.3mm 1.8mm;border-top:1px solid var(--line);vertical-align:top}
.tbl tbody tr:nth-child(even) td{background:#F8F9FC}
.tbl tr{break-inside:avoid}
.tbl.compact td{padding:1mm 1.6mm}
.tbl .c{text-align:center}
.tbl td .ico{margin:0 auto}
.tbl.quests td{font-size:7.7pt;line-height:1.35}
.tbl.enemies td{vertical-align:middle}
.npcs{display:grid;grid-template-columns:1fr 1fr;gap:1.4mm}
.npc{display:flex;gap:1.6mm;align-items:center;border:1px solid var(--line);border-radius:2.4mm;padding:.8mm 1.6mm;background:var(--soft)}
.npc b{display:block;font-size:8pt;line-height:1.15}
.npc span{display:block;font-size:6.9pt;line-height:1.25;color:var(--muted)}
.tbl td.id{white-space:nowrap}
.tbl.boss-moves td{vertical-align:top}
/* ảnh */
.shot{margin:0 0 2.5mm;break-inside:avoid}
.shot img{width:100%;display:block;border-radius:2.4mm;border:1px solid #2A2650}
.shot figcaption{font-size:7.4pt;color:var(--muted);margin-top:.8mm;line-height:1.35}
.shots-row{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-top:1mm}
/* bắt đầu */
.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:2mm 0}
.trio-card{border-radius:3mm;overflow:hidden;border:1px solid var(--line);display:grid;grid-template-columns:20mm 1fr;break-inside:avoid}
.trio-art{display:flex;justify-content:center;align-items:flex-end;background:radial-gradient(circle at 50% 70%,color-mix(in srgb,var(--c) 55%,#14122B),#14122B 75%);padding:2mm 0}
.trio-body{padding:2mm 2.6mm}
.trio-body h3{font-size:15pt;color:var(--c)}
.trio-who{font-size:7pt;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:1mm}
.trio-body p{font-size:7.2pt;margin:0 0 .5mm;line-height:1.3}
.rflow{display:flex;align-items:stretch;gap:1mm}
.rf{flex:1;border-radius:3mm;padding:2.2mm;background:var(--navy);color:#fff;border-bottom:1.6mm solid var(--c)}
.rf small{display:block;font-size:6.8pt;color:var(--c);text-transform:uppercase;letter-spacing:.08em}
.rf b{display:block;font-family:'Baloo 2';font-size:9.6pt;line-height:1.15}
.rf span{display:block;font-size:7.4pt}
.rf em{display:block;font-style:normal;font-size:6.8pt;color:#C9D1DE}
.rf-arrow{align-self:center;color:var(--orange)}
/* vùng */
.rg-mech{display:flex;flex-wrap:wrap;gap:2mm;margin-bottom:1.5mm}
.mech{display:flex;flex-direction:column;align-items:center;width:15mm;text-align:center}
.mech span{font-size:6.8pt;line-height:1.2;margin-top:.6mm;font-weight:600}
.tuts{display:grid;gap:1mm;font-size:7.7pt;color:#3A3360}
.boss-block{margin:4mm 0 1mm;break-inside:avoid;break-after:avoid}
.boss-head{display:grid;grid-template-columns:58mm 1fr;border-radius:4mm;overflow:hidden;border:1px solid var(--line);border-top:2mm solid var(--c)}
.boss-art{display:flex;align-items:flex-end;justify-content:center;gap:1mm;background:radial-gradient(circle at 50% 75%,color-mix(in srgb,var(--c) 50%,#14122B),#14122B 72%);padding:2mm;overflow:hidden}
.boss-art img{max-width:26mm;max-height:34mm;width:auto !important;height:auto !important;object-fit:contain}
.boss-meta{padding:3mm 4mm}
.boss-meta h2{margin:.5mm 0 1.5mm;font-size:17pt}
.boss-meta h2::before{background:var(--c)}
.boss-meta .kicker{color:color-mix(in srgb,var(--c) 55%,#14122B)}
.bstats{display:flex;gap:2mm;flex-wrap:wrap;margin-bottom:1.5mm}
.bstats span{background:var(--soft);border-radius:2mm;padding:.4mm 2mm;font-size:8pt}
.bstats b{font-family:'Baloo 2';font-size:10pt;color:var(--navy)}
.phase{break-inside:auto}
.phase .h3{color:var(--navy)}
.tipcs{display:grid;grid-template-columns:repeat(3,1fr);gap:2.4mm;margin:2mm 0 3mm;break-inside:avoid}
.tipc{border-left:1.4mm solid var(--c);padding:1.4mm 2.2mm;background:color-mix(in srgb,var(--c) 8%,white);border-radius:0 2mm 2mm 0}
.tipc b{display:block;font-size:8.2pt}
.tipc span{font-size:7.6pt;line-height:1.35;display:block}
.matrow{display:flex;flex-wrap:wrap;align-items:center;gap:3mm;border-left:1.4mm solid var(--c);padding:1mm 2.4mm;background:var(--soft);border-radius:0 2mm 2mm 0;font-size:8pt;margin-bottom:1.5mm}
.mat{display:inline-flex;align-items:center;gap:1mm;font-weight:600}
/* bộ */
.setcard{border:1px solid var(--line);border-left:2mm solid var(--c);border-radius:3mm;padding:2.4mm 3mm;margin-bottom:3mm;break-inside:avoid}
.sc-head{display:flex;gap:2.4mm;align-items:center;margin-bottom:1mm}
.sc-head h3{font-size:13pt;color:var(--c)}
.setcard p{margin:0 0 1mm}
/* build */
.build{border:1px solid var(--line);border-top:2mm solid var(--c);border-radius:3.5mm;padding:3mm 3.5mm;margin-bottom:4mm}
.build + .build{break-before:page}
.build .tbl.compact td{padding:.55mm 1.6mm;line-height:1.3}
.build .callout{padding:1.8mm 2.6mm}
.b-head{display:flex;gap:3mm;align-items:center;margin-bottom:1.5mm}
.b-head h2{margin:0;font-size:20pt;color:var(--c)}
.b-head h2::before{display:none}
.b-head .kicker{color:var(--c)}
.phases3 .callout{font-size:8pt}
.runes{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm;margin:1mm 0 2mm;break-inside:avoid}
.rune{display:flex;gap:1.6mm;align-items:center;border:1px solid var(--line);border-radius:2.6mm;padding:1.6mm;background:var(--soft)}
.rune b{display:block;font-size:8.2pt}
.rune span{display:block;font-size:7.1pt;line-height:1.3;color:var(--muted)}
.pets{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm}
.pet{display:flex;gap:2.4mm;align-items:center;border-radius:3mm;padding:1.8mm 2.4mm;background:color-mix(in srgb,var(--c) 10%,white);border:1px solid color-mix(in srgb,var(--c) 45%,white);break-inside:avoid}
.pet b{display:block;font-family:'Baloo 2';font-size:10pt}
.pet span{font-size:7.6pt;line-height:1.35}
/* kỹ năng */
.skfx{margin-bottom:4mm}
.skfx .sk-head{break-after:avoid}
.shots-row{break-inside:avoid}
.sk-head{display:flex;align-items:center;gap:2.4mm;margin-bottom:1mm}
.sk-head h3{color:var(--c);font-size:14pt}
.tbl.skills td{font-size:7.6pt;line-height:1.35}
/* mẹo */
.tips{display:grid;grid-template-columns:1fr 1fr 1fr;gap:2.4mm;margin-bottom:2mm}
.tip{border:1px solid var(--line);border-radius:3mm;padding:2mm 2.6mm;background:var(--soft);break-inside:avoid}
.tip b{display:block;font-family:'Baloo 2';font-size:9.8pt;color:var(--navy)}
.tip span{font-size:7.6pt;line-height:1.36}
`;

// ------------------------------------------------------------------ dựng HTML
function buildHtml(pages) {
  SECTIONS.length = 0;
  const body = [sStart(), sVillage(), ...REGIONS.map((r, i) => regionSection(r, String(i + 3).padStart(2, '0'))), sSets(), sBuilds(), sSkillFx(), sTips()].join('\n');
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Mê Cung Ánh Sáng — Hướng dẫn Walkthrough</title>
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
          return [c.id, cv.toDataURL('image/png')];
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
      const needle = ` ${s.num} ${s.title}`.replace(/\s+/g, ' ');
      const i = pages.findIndex((p, idx) => idx > 1 && ` ${p}`.includes(needle));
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
  let html = buildHtml(null);
  const urls = await cropAll(page);
  const tmp = join(tmpdir(), `mca-walkthrough-${process.pid}.pdf`);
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
  console.log(`✔ ${OUT}\n  ${n} trang · ${(statSync(OUT).size / 1024 / 1024).toFixed(2)} MB · ${crops.size} ảnh atlas · ${usedShots.size} ảnh chụp`);
  if (pages) console.log('  Mục lục:', SECTIONS.map((s) => `${s.num}→${pages[s.id] ?? '?'}`).join(' '));
} finally {
  await browser.close();
}
