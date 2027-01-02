// Ghép cặp "bé + nghề khác" (DN-7, TECH-100 mục 5): lấy khung SVG của thân nghề, thay đầu bằng đầu của bé, trong bộ nhớ.
// Không ghi SVG ra đĩa. Không đụng rig. Spec của cặp: art/spec/<thân>_<bé>.json { atlas, bundle, body, kid }.
// Kiểu áo / mũ cho MỌI cặp nằm ở art/hero_pairs.json:
//   cloth: "class" = áo màu của nghề (1A) · "kid" = áo màu của bé (1B)
//   hat:   "kid"   = đầu và mũ của bé (2A) · "class" = giữ nguyên mũ của nghề (2B)
//   suaBack: "kid" = lưng Sữa nữ giữ nơ và đuôi tóc như Sữa gốc · "tail" = đuôi tóc buộc cao vẽ riêng cho hình cặp
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Bé → nghề gốc (nơi có sẵn đầu của bé). */
export const KIDS = { sua: 'guardian', bo: 'ranger', kem: 'mage' };
export const CLOTHS = ['class', 'kid'];
export const HATS = ['kid', 'class'];
export const SUA_BACKS = ['kid', 'tail'];
/** Tông màu chính của nghề (độ trên vòng màu), cho cloth = "kid". */
const HUE = { guardian: 223, ranger: 147, mage: 255, assassin: 292, alchemist: 334, beastmaster: 38 };

/** Bộ phận đầu trong SVG của từng rig. Nghề không có ở đây dùng rig Hộ vệ. */
const HEAD = {
  guardian: { down: 'gF-head', up: 'gB-head', side: 'gmA-head' },
  ranger: { down: 'rF-head', up: 'rB-head', side: { m: 'rmA-head', f: 'rfA-head' } },
  mage: { down: 'mg-headF', up: 'mg-headB', side: { m: 'mmA-head', f: 'mfA-head' } },
};
/** Tóc và phần sau đầu của thân gốc: bỏ hết khi thay đầu. */
const BODY_HAIR = ['gfA-sec', 'gfA-braid', 'rfA-braid', 'rfA-head-back', 'rF-braid', 'rB-braid', 'mfA-braid', 'mg-braidF', 'mg-braidB'];

/** Bộ phận vẽ riêng cho hình cặp, không có trong rig gốc.
 *  k-tail: đuôi tóc Sữa nữ nhìn từ lưng. Ở rig gốc đuôi tóc nhọn một bên, nơ hồng nằm giữa mũ, nhỏ lại thì giống mỏ chim;
 *  ở đây tóc xoã thẳng, hai bên cân nhau, kẹp thép che vạch sáng sau mũ. Gốc toạ độ = chỗ buộc. */
const EXTRA = {
  'k-tail': '<g id="k-tail" stroke="#14122B" stroke-width="2.5" stroke-linejoin="round"><path d="M-4 0 L-10 9 L-13 24 L-12 38 L-15 50 L-7 46 L-3 58 L2 48 L8 54 L11 40 L13 24 L10 9 L4 0 Z" fill="url(#hdg-E0457B)"/><path d="M1 1 L4 1 L9 10 L12 24 L10 39 L7.5 51 L2 46 L0 51 L3 28 Z" fill="url(#hdg-A82D5C)" stroke="none"/><path d="M0 8 L-3 26 L-2 42 M6 14 L7 34" fill="none" stroke-width="1.8" stroke-linecap="round"/><path d="M-5 9 L-9 24 L-8 36" stroke="#FF8DB5" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-5 -5 L5 -5 L7 0 L5 4 L-5 4 L-7 0 Z" fill="#8E9BB5"/></g>',
};

/** Vũ khí xoay thêm quanh tay cầm (độ), chỉ ở hình cặp: thân gốc có mõm mũ dài nên không lộ, đầu bé ngắn hơn thì bị che kín mặt. */
const TILT = {
  guardian: { idle_hammer_side: ['gmA-hammer', 50] },
  assassin: { idle_hammer_side: ['gmA-hammer', 65] }, // vuốt xoè rộng nên ngả thêm
  alchemist: { idle_hammer_side: ['gmA-hammer', 50] },
  beastmaster: { hurt_hammer_side: ['gmA-hammer', 50] },
};
/** Màu đầu của bé đổi riêng ở một cặp `<nghề>_<bé>`, khi mũ gần trùng màu áo: mũ tím của Kem sáng hơn trên áo tím hồng Sát Thủ. */
const HEAD_TINT = { assassin_kem: { 'hdm-6A3DE8': '#A68CFF', 'hdm-4E2BB8': '#7458E0' } };

const use = (id, t = '') => `<use href="#${id}"${t ? ` transform="${t}"` : ''}/>`;
/** Đầu bé nữ kèm tóc; h = góc tóc lệch so với lúc đứng yên. Bé nam chỉ có đầu. */
const FEMALE = {
  guardian: {
    side: (h) => use('gfA-sec', `translate(-15,-24) rotate(${h - 58})`) + use('gmA-head'),
    down: (h) => use('gfA-sec', `translate(13,-36) rotate(${h + 22}) scale(-1,1)`) + use('gF-head'),
    up: (h, { tail }) => use('gB-head') + (tail ? use('k-tail', `translate(0,-33) rotate(${r1(h * 0.7)})`) : use('gfA-sec', `translate(0,-24) rotate(${h * 0.7 - 87})`)),
  },
  ranger: {
    side: (h) => `${use('rfA-braid', `translate(-13,-12) rotate(${h * 0.5 + 24}) scale(0.86)`)}<g transform="scale(0.86)">${use('rfA-head-back')}${use('rfA-head')}</g>`,
    down: (h) => use('rF-head') + use('rF-braid', `translate(17,-19) rotate(${h * 0.6 + 3})`),
    // Thân dùng rig Hộ vệ có giáp vai rộng che mất bím ở 14: kéo vào giữa lưng.
    up: (h, { cls }) => use('rB-head') + use('rB-braid', `translate(${HEAD[cls] && cls !== 'guardian' ? 14 : 5},-5) rotate(${h * 0.6 + 3})`),
  },
  mage: {
    side: (h) => use('mfA-braid', `translate(-14.8,-5.5) rotate(${h * 0.5 + 6})`) + use('mfA-head'),
    down: (h) => use('mg-headF') + use('mg-braidF', `translate(-21.6,-6) rotate(${h * 0.6 + 4})`),
    up: (h) => use('mg-headB') + use('mg-braidB', `translate(0,-2.4) rotate(${-h * 0.6}) scale(1.15)`),
  },
};

export function headId(cls, g, facing) {
  const v = (HEAD[cls] ?? HEAD.guardian)[facing];
  return typeof v === 'string' ? v : v[g];
}

/** Vị trí [đầu, cuối) của thẻ có id này (cân thẻ lồng nhau), hoặc null. */
function defRange(svg, id) {
  const m = new RegExp(`<(\\w+) id="${id}"`).exec(svg);
  if (!m) return null;
  const re = new RegExp(`<${m[1]}\\b[^>]*?(/?)>|</${m[1]}>`, 'g');
  re.lastIndex = m.index;
  let d = 0;
  for (let t; (t = re.exec(svg)); ) {
    if (t[0].startsWith('</')) d--;
    else if (!t[1]) d++;
    if (d === 0) return [m.index, re.lastIndex];
  }
  return null;
}

// ── Ma trận [a b c d e f] của thuộc tính transform SVG.
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const OPS = {
  translate: ([x, y = 0]) => [1, 0, 0, 1, x, y],
  scale: ([x, y = x]) => [x, 0, 0, y, 0, 0],
  rotate: ([d]) => { const a = (d * Math.PI) / 180; return [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]; },
  skewX: ([d]) => [1, 0, Math.tan((d * Math.PI) / 180), 1, 0, 0],
};
function parseTransform(attrs) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, op, args] of (/\btransform="([^"]*)"/.exec(attrs)?.[1] ?? '').matchAll(/(\w+)\(([^)]*)\)/g)) {
    if (!OPS[op]) throw new Error(`transform "${op}" chưa hỗ trợ`);
    m = mul(m, OPS[op](args.trim().split(/[\s,]+/).map(Number)));
  }
  return m;
}
/** Ma trận của mọi <use> trỏ tới id, tính ở hệ khung 128. */
export function useMatrices(svg, id) {
  const from = svg.indexOf('</defs>') + 7;
  const stack = [[1, 0, 0, 1, 0, 0]];
  const out = [];
  for (const m of svg.slice(from).matchAll(/<(\/?)(g|use)\b([^>]*?)(\/?)>/g)) {
    if (m[1]) { if (m[2] === 'g') stack.pop(); continue; }
    const top = mul(stack.at(-1), parseTransform(m[3]));
    if (m[2] === 'g' && !m[4]) stack.push(top);
    else if (m[2] === 'use' && m[3].includes(`href="#${id}"`)) out.push(top);
  }
  return out;
}
/** Cổ: vị trí, góc (độ), tỉ lệ. */
export function neckOf(svg, id) {
  const all = useMatrices(svg, id);
  if (all.length !== 1) throw new Error(`cần đúng 1 chỗ dùng "${id}", thấy ${all.length}`);
  const [a, b, c, d, x, y] = all[0];
  return { x, y, rot: (Math.atan2(b, a) * 180) / Math.PI, sc: Math.sqrt(Math.abs(a * d - b * c)) };
}

/** Đầu của bé: định nghĩa đã đổi id (không trùng thân) + tỉ lệ thật của rig gốc. */
function loadHead(spriteDir, kid, g, facing, on) {
  const cls = KIDS[kid];
  const svg = readFileSync(join(spriteDir, `${cls}_${g}`, `idle_${facing}`, '00.svg'), 'utf8');
  const part = (g === 'f' && FEMALE[cls][facing]) || (() => use(headId(cls, g, facing)));
  const pre = `k-${kid}-`;
  const rename = (s) => s.replace(/\bid="/g, `id="${pre}`).replace(/href="#/g, `href="#${pre}`).replace(/url\(#/g, `url(#${pre}`);
  const defs = new Map();
  const walk = (s) => {
    for (const [, id] of s.matchAll(/(?:href="#|url\(#)([\w-]+)/g)) {
      if (defs.has(id)) continue;
      const r = defRange(svg, id);
      if (!r && !EXTRA[id]) throw new Error(`đầu bé "${kid}": thiếu bộ phận ${id}`);
      defs.set(id, EXTRA[id] ?? svg.slice(...r));
      walk(defs.get(id));
    }
  };
  walk(part(0, on));
  const inner = cls === 'ranger' && g === 'f' && facing === 'side' ? 0.86 : 1; // rig này thu đầu thêm một lần bên trong
  return { defs: rename([...defs.values()].join('')), part: (h) => rename(part(h, on)), sc: neckOf(svg, headId(cls, g, facing)).sc / inner };
}

/** Thay dải bóng HD `id` (hdm-…) bằng dải của màu mới, cùng cách pha của các rig (sáng 22 %, tối 28 %). */
function regrade(defs, id, col) {
  const mix = (to, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(col.slice(i, i + 2), 16) * (1 - t) + parseInt(to.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  const stops = [mix('#FFFFFF', 0.22), col, mix('#0B0A1F', 0.28)];
  return defs.replace(new RegExp(`(<linearGradient id="[\\w-]*${id}"[^>]*>)(.*?)</linearGradient>`), (_, open, body) => `${open}${body.replace(/stop-color="[^"]*"/g, () => `stop-color="${stops.shift()}"`)}</linearGradient>`);
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r1 = (v) => +v.toFixed(1);
/** Góc tóc theo tư thế khung TRƯỚC (xương phụ trễ 1 khung), như ba nghề gốc. Trả độ lệch so với lúc đứng yên. */
function hairSwing(facing, clip, necks, i, rest, loop) {
  const n = necks.length;
  const prev = necks[i > 0 ? i - 1 : loop ? n - 1 : 0];
  const dy = (prev.y - rest.y) / rest.sc;
  if (facing !== 'side') return r1(clamp(dy * 2 + (prev.rot - rest.rot) * 1.2, -22, 18));
  // Hướng ngang: chạy thì tóc bay ngang ra sau, lượn một nhịp mỗi vòng chạy; còn lại thì rủ, trễ theo góc và bước của đầu.
  if (clip.startsWith('run')) return r1(46 + 6 * Math.sin((2 * Math.PI * (i - 1)) / n));
  return r1(clamp((prev.rot - necks[i].rot) * 0.6 + ((necks[i].x - prev.x) / rest.sc) * 1.2 + dy * 2.5, -24, 30));
}

// ── Màu áo theo bé: xoay tông các màu cùng họ với màu nghề, giữ đậm nhạt.
function rehue(hex, from, to) {
  const [r, g, b] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), c = max - min;
  if (c < 0.12) return hex;
  const h = 60 * (max === r ? ((g - b) / c + 6) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4);
  if (Math.abs(((h - from + 540) % 360) - 180) > 24) return hex;
  const l = (max + min) / 2, s = c / (1 - Math.abs(2 * l - 1)) * (to === HUE.ranger ? 0.65 : 1);
  const a = s * Math.min(l, 1 - l);
  const ch = (k) => { const q = (k + to / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(q - 3, 9 - q, 1)))).toString(16).padStart(2, '0'); };
  return `#${ch(0)}${ch(8)}${ch(4)}`.toUpperCase();
}

/**
 * Ghép một clip (mọi khung của một hướng, theo thứ tự).
 * @param {{ body: string, kid: string, facing: string, clip: string, loop: boolean, svgs: string[], rest: string, spriteDir: string, style: {cloth: string, hat: string, suaBack?: string} }} o
 *   rest = SVG thân đứng yên khung 0 cùng hướng
 */
export function pairClip({ body, kid, facing, clip, loop, svgs, rest, spriteDir, style }) {
  const [, cls, g] = /^(\w+)_([mf])$/.exec(body);
  const id = headId(cls, g, facing);
  const tint = (s) => (style.cloth === 'kid' ? s.replace(/#[0-9A-Fa-f]{6}\b/g, (c) => rehue(c, HUE[cls], HUE[KIDS[kid]])) : s);
  if (style.hat === 'class') return svgs.map(tint);
  const head = loadHead(spriteDir, kid, g, facing, { cls, tail: style.suaBack === 'tail' });
  for (const [grad, col] of Object.entries(HEAD_TINT[`${cls}_${kid}`] ?? {})) head.defs = regrade(head.defs, grad, col);
  const restNeck = neckOf(rest, id);
  const necks = svgs.map((s) => neckOf(s, id));
  const k = +(head.sc / restNeck.sc).toFixed(4);
  const tilt = TILT[cls]?.[`${clip}_${facing}`];
  return svgs.map((raw, i) => {
    let s = tint(raw);
    if (tilt) s = s.replace(new RegExp(`(<use href="#${tilt[0]}" transform="[^"]*)"`), `$1 rotate(${tilt[1]})"`);
    const put = (target, inner) => {
      const r = defRange(s, target);
      if (r) s = `${s.slice(0, r[0])}<g id="${target}">${inner}</g>${s.slice(r[1])}`;
      return !!r;
    };
    for (const h of BODY_HAIR) put(h, '');
    if (!put(id, `<g transform="scale(${k})">${head.part(hairSwing(facing, clip, necks, i, restNeck, loop))}</g>`)) throw new Error(`${body} ${clip}_${facing}: không có bộ phận ${id}`);
    return s.replace('</defs>', `${head.defs}</defs>`);
  });
}

/** Đọc art/hero_pairs.json; ném lỗi nếu giá trị lạ. */
export function loadPairStyle(artDir) {
  const s = JSON.parse(readFileSync(join(artDir, 'hero_pairs.json'), 'utf8'));
  if (!CLOTHS.includes(s.cloth) || !HATS.includes(s.hat) || !SUA_BACKS.includes(s.suaBack)) throw new Error(`art/hero_pairs.json: cloth phải là ${CLOTHS.join(' | ')}, hat phải là ${HATS.join(' | ')}, suaBack phải là ${SUA_BACKS.join(' | ')}`);
  return s;
}
