// Bảng thiết kế nhân vật truyện tranh — Ba anh em Sữa / Bơ / Kem (bản nháp chờ duyệt)
// Chạy: node Design/Comic/_src/characters.mjs  → Design/Comic/characters-v1.svg (+ png qua render.mjs)
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..');
const INK = '#14122B';
const SKIN = '#F6CFA9', SKIN_D = '#E2A97F';

const plate = (d, fill, o = {}) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${o.w ?? 5}" stroke-linejoin="round"/>` +
  (o.shade ? `<path d="${o.shade}" fill="#000" opacity=".24"/>` : '') +
  (o.hi ? `<path d="${o.hi}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>` : '');
const limb = (pts, col, w, o = {}) => {
  const d = 'M' + pts.map(p => p.join(',')).join(' L');
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 11}" stroke-linecap="round" stroke-linejoin="round"/>` +
         `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
         (o.shade ? `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="${w * 0.4}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${w * 0.27},0)"/>` : '');
};
const hex = (cx, cy, r, fill, glow) => {
  const p = [...Array(6)].map((_, i) => { const a = Math.PI / 3 * i + Math.PI / 6; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  return `<polygon points="${p}" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" ${glow ? 'filter="url(#glow)"' : ''}/>`;
};
const glowLine = (d, col, w = 4) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>`;

function eyes(c, k = 1) {
  const eye = `
    <g transform="scale(${k})">
    <path d="M-15,102 Q-2,85 15,95 Q13,116 -2,118 Q-13,116 -15,102 Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
    <clipPath id="ec${c.id}"><path d="M-15,102 Q-2,85 15,95 Q13,116 -2,118 Q-13,116 -15,102 Z"/></clipPath>
    <g clip-path="url(#ec${c.id})"><ellipse cx="1" cy="105" rx="10.5" ry="14" fill="${c.eye}"/><ellipse cx="1" cy="108" rx="10.5" ry="8" fill="${c.eyeD}" opacity=".55"/>
    <ellipse cx="1" cy="105" rx="4.8" ry="7" fill="${INK}"/></g>
    <circle cx="-3" cy="99" r="3.6" fill="#fff"/><circle cx="5" cy="110" r="1.8" fill="#fff" opacity=".8"/>
    <path d="M-17,102 Q-2,83 17,94" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-17,102 L-21,98" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></g>`;
  return `<g transform="translate(-27,0)">${eye}</g><g transform="translate(27,0) scale(-1,1)">${eye}</g>`;
}

// Đầu (tâm khuôn mặt ~ (0,100)); c.hairBack / c.hairFront / c.headgear là SVG riêng từng nhân vật
function head(c) {
  const face = `M-58,72 Q-62,140 -34,166 Q0,180 34,166 Q62,140 58,72 Q52,24 0,20 Q-52,24 -58,72 Z`;
  return `
  ${c.hairBack}
  <ellipse cx="-59" cy="108" rx="9" ry="14" fill="${SKIN}" stroke="${INK}" stroke-width="4"/><ellipse cx="59" cy="108" rx="9" ry="14" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
  <path d="${face}" fill="${SKIN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M30,60 Q60,100 34,166 Q58,140 58,72 Z" fill="${SKIN_D}" opacity=".55"/>
  ${eyes(c, c.eyeK ?? 1)}
  <path d="M-44,84 L-16,76" stroke="${c.brow}" stroke-width="6" stroke-linecap="round"/><path d="M44,84 L16,76" stroke="${c.brow}" stroke-width="6" stroke-linecap="round"/>
  <path d="M1,122 L-3,130 L4,131" fill="none" stroke="${SKIN_D}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-13,146 Q2,156 16,142" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <path d="M10,143 L18,138" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  ${c.hairFront}${c.headgear ?? ''}`;
}

// Thân + chân dùng chung, tham số hoá theo màu
function body(c) {
  const { P, D, L, A } = c; // primary, dark suit, light metal, accent glow
  return `
  ${c.backItems ?? ''}
  <!-- chân -->
  ${limb([[-30,340],[-32,425],[-34,486]], D, 34)}
  ${limb([[30,340],[32,425],[34,486]], D, 34)}
  ${plate('M-52,436 L-12,436 L-10,462 L-50,462 Z', L, { shade: 'M-26,436 L-12,436 L-10,462 L-26,462 Z' })}
  ${plate('M12,436 L52,436 L50,462 L10,462 Z', L, { shade: 'M38,436 L52,436 L50,462 L38,462 Z' })}
  ${plate('M-58,486 L-8,486 L-4,520 L-72,520 Q-74,498 -58,486 Z', P, { shade: 'M-30,486 L-8,486 L-4,520 L-30,520 Z', hi: 'M-54,494 L-30,490' })}
  ${plate('M58,486 L8,486 L4,520 L72,520 Q74,498 58,486 Z', P, { shade: 'M32,486 L8,486 L4,520 L32,520 Z', hi: 'M54,494 L30,490' })}
  ${glowLine('M-62,512 L-14,512', A, 3)}${glowLine('M62,512 L14,512', A, 3)}
  <!-- hông -->
  ${plate('M-62,316 L62,316 L66,388 L10,396 L0,376 L-10,396 L-66,388 Z', P, { shade: 'M20,316 L62,316 L66,388 L10,396 Z' })}
  <!-- thân -->
  ${plate('M-60,190 L60,190 L48,322 L-48,322 Z', D, { shade: 'M20,190 L60,190 L48,322 L20,322 Z' })}
  ${plate('M-56,192 L56,192 L50,282 L0,306 L-50,282 Z', P, { shade: 'M18,192 L56,192 L50,282 L0,306 Z', hi: 'M-48,200 L-10,198' })}
  ${glowLine('M-48,262 L-20,262 L-8,290', A, 3)}${glowLine('M48,262 L20,262 L8,290', A, 3)}
  ${hex(0, 244, 24, '#fff', false)}${hex(0, 244, 17, A, true)}
  ${plate('M-52,318 L52,318 L52,336 L-52,336 Z', '#2A2F4F', { w: 4 })}${hex(0, 327, 9, A, true)}
  <!-- cổ -->
  <rect x="-15" y="166" width="30" height="30" fill="${SKIN_D}" stroke="${INK}" stroke-width="4"/>`;
}
function pauldrons(c) {
  const { P, L, A } = c;
  return `
  ${plate('M-58,184 L-116,196 L-124,240 L-72,244 Z', P, { shade: 'M-92,190 L-116,196 L-124,240 L-100,242 Z', hi: 'M-104,200 L-70,194' })}
  ${plate('M58,184 L116,196 L124,240 L72,244 Z', P, { shade: 'M92,190 L116,196 L124,240 L100,242 Z', hi: 'M104,200 L70,194' })}
  ${glowLine('M-108,224 L-80,226', A, 3)}${glowLine('M108,224 L80,226', A, 3)}`;
}
const glove = (x, y, c) => `<circle cx="${x}" cy="${y}" r="19" fill="#2A2F4F" stroke="${INK}" stroke-width="5"/><path d="M${x-10},${y-8} L${x+10},${y-8}" stroke="${c.A}" stroke-width="3.5" stroke-linecap="round" filter="url(#glow)"/>`;
const gauntlet = (pts, c) => limb(pts, c.P, 36, { shade: true });

// ===== SỮA — Hộ vệ, xanh nước biển =====
const sua = {
  id: 'sua', P: '#2F6BFF', D: '#1B2A5E', L: '#C9D6EE', A: '#2DE2FF', eye: '#2E7BFF', eyeD: '#0E2A8A', brow: '#2A1A14',
  hairBack: `${plate('M-56,60 L-50,6 L-30,36 L-12,-8 L6,34 L26,-4 L40,34 L58,6 L60,70 Z', '#3A2418', { w: 4.5 })}`,
  hairFront: `${plate('M-62,84 Q-68,18 0,10 Q68,18 62,84 L50,46 L38,76 L22,38 L4,72 L-12,36 L-28,70 L-44,44 Z', '#4A2E20', { w: 4.5, shade: 'M20,14 Q68,18 62,84 L50,46 L38,76 Z' })}
    <path d="M-30,24 L-4,18" stroke="#2DE2FF" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
  headgear: `${plate('M-62,58 L62,58 L64,76 L-64,76 Z', '#2F6BFF', { w: 4.5, shade: 'M30,58 L62,58 L64,76 L30,76 Z' })}${glowLine('M-46,67 L46,67', '#2DE2FF', 4)}
    ${plate('M-62,52 L-86,36 L-84,92 L-64,84 Z', '#C9D6EE', { w: 4.5 })}${plate('M62,52 L86,36 L84,92 L64,84 Z', '#C9D6EE', { w: 4.5 })}
    ${hex(0, 67, 11, '#2DE2FF', true)}`,
  arms: (c) => `
    ${limb([[-92,222],[-112,290]], c.D, 34)}${gauntlet([[-112,290],[-100,336]], c)}
    ${limb([[92,222],[116,292]], c.D, 34)}${gauntlet([[116,292],[128,244]], c)}`,
  props: (c) => `
    <!-- khiên lục giác -->
    <g transform="translate(-128,318)">
      ${hex(0, 0, 78, '#C9D6EE', false)}${hex(0, 0, 64, '#2F6BFF', false)}
      <polygon points="0,-64 55,-32 0,0 -55,-32" fill="#fff" opacity=".18"/>
      <path d="M0,-3 L55,-32 L55,32 L0,64 Z" fill="#000" opacity=".22"/>
      ${hex(0, 0, 34, '#14122B', false)}${hex(0, 0, 26, '#2DE2FF', true)}${hex(0, 0, 10, '#fff', false)}
      ${glowLine('M-50,-26 L-50,26 M50,-26 L50,26', '#2DE2FF', 3)}
    </g>
    ${glove(-100, 338, c)}
    <!-- kiếm năng lượng -->
    <g transform="translate(128,240) rotate(18)">
      ${plate('M-8,-6 L8,-6 L8,24 L-8,24 Z', '#2A2F4F', { w: 4 })}
      ${plate('M-22,-8 L22,-8 L16,-18 L-16,-18 Z', '#C9D6EE', { w: 4 })}
      <path d="M-9,-18 L0,-170 L9,-18 Z" fill="#E8FDFF" stroke="#2DE2FF" stroke-width="4" stroke-linejoin="round" filter="url(#glow)"/>
      <path d="M0,-24 L0,-150" stroke="#2DE2FF" stroke-width="3" opacity=".7"/>
    </g>${glove(128, 240, c)}`,
};

// ===== BƠ — Xạ thủ, xanh lá =====
const bo = {
  id: 'bo', P: '#2E9E5B', D: '#173A2C', L: '#D2E3C8', A: '#FF7A1A', eye: '#38B24F', eyeD: '#0E5A2A', brow: '#3A2A12',
  hairBack: `${plate('M-60,64 L-62,20 L-36,6 L0,0 L40,6 L64,26 L60,70 Z', '#7A4F25', { w: 4.5 })}`,
  hairFront: `${plate('M-64,86 Q-72,16 4,8 Q74,14 64,90 L52,58 L42,84 L26,50 L12,76 L-6,46 L-22,76 L-38,50 L-48,78 Z', '#8C5E2E', { w: 4.5, shade: 'M24,12 Q74,14 64,90 L52,58 L42,84 Z' })}`,
  headgear: `
    ${plate('M-66,64 L66,64 L66,80 L-66,80 Z', '#173A2C', { w: 4.5 })}
    ${plate('M-50,34 L-12,34 L-8,70 L-54,70 Z', '#FF7A1A', { w: 4.5 })}${plate('M12,34 L50,34 L54,70 L8,70 Z', '#FF7A1A', { w: 4.5, shade: 'M32,34 L50,34 L54,70 L32,70 Z' })}
    <ellipse cx="-31" cy="52" rx="15" ry="13" fill="#9BE7FF" stroke="${INK}" stroke-width="4"/><ellipse cx="31" cy="52" rx="15" ry="13" fill="#9BE7FF" stroke="${INK}" stroke-width="4"/>
    <path d="M-40,46 L-28,44 M22,46 L34,44" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  backItems: `
    <g transform="translate(82,170) rotate(22)">${plate('M-16,0 L16,0 L12,150 L-12,150 Z', '#173A2C', { w: 4.5 })}
      <path d="M-8,0 L-10,-40 L-4,-30 L0,-46 L4,-30 L10,-40 L8,0 Z" fill="#FF7A1A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-12,40 L12,40" stroke="#FF7A1A" stroke-width="4"/></g>`,
  arms: (c) => `
    ${limb([[-92,222],[-140,244]], c.D, 34)}${gauntlet([[-140,244],[-160,300]], c)}
    ${limb([[92,222],[116,292]], c.D, 34)}${gauntlet([[116,292],[104,346]], c)}
    <!-- dây đeo chéo -->
    <path d="M-52,194 L40,300" stroke="${INK}" stroke-width="17" stroke-linecap="round" opacity="0"/>`,
  props: (c) => `
    <!-- cung -->
    <path d="M-132,130 Q-222,306 -132,482" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
    <path d="M-132,130 Q-222,306 -132,482" fill="none" stroke="#2E9E5B" stroke-width="11" stroke-linecap="round"/>
    <path d="M-132,130 Q-222,306 -132,482" fill="none" stroke="#9BFF3C" stroke-width="3" stroke-linecap="round" filter="url(#glow)"/>
    <path d="M-132,130 L-132,482" stroke="#FF7A1A" stroke-width="2.5" filter="url(#glow)"/>
    ${plate('M-182,284 L-158,284 L-158,330 L-182,330 Z', '#C9D6EE', { w: 4 })}${glove(-168, 306, c)}
    <!-- mũi tên năng lượng trên tay phải -->
    <g transform="translate(104,346) rotate(-62)"><path d="M-6,0 L-62,0" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-6,0 L-62,0" stroke="#9BFF3C" stroke-width="5" stroke-linecap="round" filter="url(#glow)"/>
      <polygon points="-6,-11 22,0 -6,11" fill="#FF7A1A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></g>
    ${glove(104, 346, c)}`,
  strap: (c) => `<path d="M-50,196 L46,298" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M-50,196 L46,298" fill="none" stroke="#7A4F25" stroke-width="9" stroke-linecap="round"/>`,
};

// ===== KEM — Pháp sư, hồng tím =====
const kem = {
  id: 'kem', P: '#B04CE8', D: '#3A1D6E', L: '#F2DFFF', A: '#FF5FD0', eye: '#B14BFF', eyeD: '#4A1590', brow: '#5A2A7A', eyeK: 1.12,
  hairBack: `${plate('M-64,70 Q-80,150 -62,184 L-40,150 L-30,110 Z', '#E86AD0', { w: 4.5 })}${plate('M64,70 Q80,150 62,184 L40,150 L30,110 Z', '#E86AD0', { w: 4.5 })}`,
  hairFront: `${plate('M-62,80 Q-60,30 0,26 Q60,30 62,80 L46,56 L34,80 L16,50 L2,78 L-14,48 L-30,76 L-44,54 Z', '#FF86DE', { w: 4.5, shade: 'M16,30 Q60,30 62,80 L46,56 Z' })}`,
  headgear: `
    ${plate('M-72,66 Q-80,-6 -6,-34 L14,-84 L32,-26 Q80,0 72,66 L60,56 Q0,26 -60,56 Z', '#7A32C8', { w: 5, shade: 'M30,-24 Q80,0 72,66 L60,56 Q40,34 28,28 Z', hi: 'M-60,20 Q-40,-6 -8,-22' })}
    ${plate('M-70,56 L70,56 L68,74 Q0,50 -68,74 Z', '#2A1458', { w: 4.5 })}
    <path d="M-60,66 Q0,44 60,66" fill="none" stroke="#FF5FD0" stroke-width="3.5" filter="url(#glow)"/>
    ${hex(0, 40, 12, '#FFD23F', true)}
    <polygon points="14,-98 20,-84 36,-82 24,-72 28,-56 14,-64 0,-56 4,-72 -8,-82 8,-84" fill="#FFD23F" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" filter="url(#glow)"/>`,
  backItems: `${plate('M-86,186 L86,186 L134,470 L0,494 L-134,470 Z', '#4A2494', { w: 5, shade: 'M30,186 L86,186 L134,470 L0,494 Z' })}
    <path d="M-86,186 L-134,470 M86,186 L134,470" stroke="#FF5FD0" stroke-width="3" fill="none" filter="url(#glow)"/>`,
  arms: (c) => `
    ${limb([[-88,218],[-128,272]], c.D, 32)}${gauntlet([[-128,272],[-136,232]], c)}
    ${limb([[88,218],[118,286]], c.D, 32)}${gauntlet([[118,286],[132,326]], c)}`,
  props: (c) => `
    <!-- quả cầu phép -->
    <g transform="translate(-140,176)" filter="url(#glow)"><circle r="30" fill="#FF5FD0" opacity=".35"/><circle r="20" fill="#FFB8EC"/><circle r="11" fill="#fff"/></g>
    <g transform="translate(-140,176)"><circle r="22" fill="none" stroke="${INK}" stroke-width="3" opacity=".6"/></g>
    ${glove(-136, 232, c)}
    <!-- gậy -->
    <path d="M136,70 L136,512" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M136,70 L136,512" stroke="#C9D6EE" stroke-width="8" stroke-linecap="round"/>
    <path d="M136,110 L136,490" stroke="#FF5FD0" stroke-width="2.5" filter="url(#glow)"/>
    <g transform="translate(136,38)"><polygon points="0,-44 22,0 0,44 -22,0" fill="#FF86DE" stroke="${INK}" stroke-width="5" stroke-linejoin="round" filter="url(#glow)"/><polygon points="0,-44 22,0 0,0" fill="#fff" opacity=".45"/>
      <polygon points="-22,0 0,44 0,0" fill="#000" opacity=".2"/></g>
    <path d="M118,74 L136,60 L154,74 L136,82 Z" fill="#B04CE8" stroke="${INK}" stroke-width="4"/>
    ${glove(132, 326, c)}`,
  skirt: (c) => `${plate('M-60,330 L60,330 L84,424 L10,436 L0,418 L-10,436 L-84,424 Z', '#B04CE8', { w: 5, shade: 'M20,330 L60,330 L84,424 L10,436 Z' })}
    <path d="M-76,408 L-10,422 L0,404 L10,422 L76,408" fill="none" stroke="#FF5FD0" stroke-width="3" filter="url(#glow)"/>`,
};

function hero(c, k = 1) {
  // k: tỉ lệ chiều cao tổng thể (Kem thấp hơn)
  const head$ = `<g transform="translate(0,${c.headDy ?? 0})">${head(c)}</g>`;
  return `<g transform="scale(${k})">
    <ellipse cx="0" cy="522" rx="120" ry="14" fill="#000" opacity=".35"/>
    ${body(c)}
    ${c.skirt ? c.skirt(c) : ''}
    ${c.arms(c)}
    ${pauldrons(c)}
    ${c.strap ? c.strap(c) : ''}
    ${c.props(c)}
    ${head$}
  </g>`;
}

// ===== Bố cục bảng =====
const W = 2400, H = 1900;
const cards = [
  { c: sua, k: 0.93, name: 'SỮA', role: 'HỘ VỆ', sub: 'Lớp 2 · 7 tuổi', col: '#2F6BFF', glow: '#2DE2FF', bg1: '#0E2A6B', bg2: '#06102E',
    note: ['Anh hai: điềm tĩnh, che chở mọi người', 'Khiên lục giác + kiếm năng lượng', 'Lõi Ánh Sáng xanh nước biển / cyan'] },
  { c: bo, k: 1.0, name: 'BƠ', role: 'XẠ THỦ', sub: 'Lớp 3 · 8 tuổi', col: '#2E9E5B', glow: '#FF7A1A', bg1: '#0F4A2E', bg2: '#06180F',
    note: ['Anh cả: nhanh nhẹn, hay nghĩ cách', 'Cung năng lượng + kính chiến thuật', 'Giáp xanh lá + điểm nhấn cam'] },
  { c: kem, k: 0.82, name: 'KEM', role: 'PHÁP SƯ', sub: '6 tuổi · út của đội', col: '#B04CE8', glow: '#FF5FD0', bg1: '#4A1F8A', bg2: '#1A0A38',
    note: ['Em út: tò mò, hay đặt câu hỏi', 'Gậy tinh thể + quả cầu phép', 'Mũ trùm công nghệ hồng tím'] },
];
const cw = 730, gap = 45, x0 = 60;
const sparks = (x, y, w, h, col, seed) => {
  let s = seed, r = () => (s = (s * 9301 + 49297) % 233280) / 233280, out = '';
  for (let i = 0; i < 24; i++) { const px = x + r() * w, py = y + r() * h, l = 40 + r() * 90; out += `<path d="M${px},${py} l${l * 0.5},${-l}" stroke="${col}" stroke-width="${1 + r() * 2}" opacity="${0.12 + r() * 0.2}" stroke-linecap="round"/>`; }
  return out;
};
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Helvetica Neue',Arial,sans-serif">
<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="bgm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B0E24"/><stop offset="1" stop-color="#14122B"/></linearGradient>
${cards.map((d, i) => `<linearGradient id="cg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.bg1}"/><stop offset="1" stop-color="${d.bg2}"/></linearGradient>
<radialGradient id="rg${i}" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="${d.glow}" stop-opacity=".45"/><stop offset="1" stop-color="${d.glow}" stop-opacity="0"/></radialGradient>`).join('')}
</defs>
<rect width="${W}" height="${H}" fill="url(#bgm)"/>
<text x="${W / 2}" y="92" text-anchor="middle" font-size="64" font-weight="900" font-style="italic" fill="#fff" letter-spacing="3">SIÊU ANH HÙNG ÁNH SÁNG</text>
<text x="${W / 2}" y="140" text-anchor="middle" font-size="28" fill="#9FB4E8" letter-spacing="2">BẢNG THIẾT KẾ NHÂN VẬT TẬP 1 · BA ANH EM · BẢN NHÁP CHỜ DUYỆT</text>`;

cards.forEach((d, i) => {
  const x = x0 + i * (cw + gap), y = 180, ch = 1000;
  svg += `<g>
  <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="22" fill="url(#cg${i})" stroke="${d.col}" stroke-width="4"/>
  <clipPath id="cl${i}"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="22"/></clipPath>
  <g clip-path="url(#cl${i})">${sparks(x, y, cw, ch, d.glow, 7 + i * 13)}
    <rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="url(#rg${i})"/>
    <polygon points="${x},${y + 640} ${x + cw},${y + 540} ${x + cw},${y + ch} ${x},${y + ch}" fill="#000" opacity=".25"/></g>
  <g transform="translate(${x + cw / 2 - 10},${y + 190})">${hero(d.c, d.k * 1.45)}</g>
  <text x="${x + 36}" y="${y + 100}" font-size="104" font-weight="900" font-style="italic" fill="#fff" stroke="${INK}" stroke-width="3" paint-order="stroke">${d.name}</text>
  <text x="${x + 40}" y="${y + 146}" font-size="34" font-weight="800" fill="${d.glow}" letter-spacing="3">${d.role}</text>
  <text x="${x + cw - 36}" y="${y + 146}" text-anchor="end" font-size="30" font-weight="700" fill="#fff">${d.sub}</text>
  </g>`;
});

// Dải dưới: so sánh chiều cao + cận mặt + ghi chú
const by = 1220;
svg += `<rect x="60" y="${by}" width="${W - 120}" height="640" rx="22" fill="#10142E" stroke="#2A3566" stroke-width="3"/>
<text x="100" y="${by + 56}" font-size="34" font-weight="800" fill="#fff">CẬN MẶT &amp; GHI CHÚ TẠO HÌNH</text>`;
cards.forEach((d, i) => {
  const x = 90 + i * 750;
  svg += `<g><circle cx="${x + 120}" cy="${by + 270}" r="130" fill="${d.bg1}" stroke="${d.col}" stroke-width="4"/>
  <clipPath id="fc${i}"><circle cx="${x + 120}" cy="${by + 270}" r="126"/></clipPath>
  <g clip-path="url(#fc${i})"><g transform="translate(${x + 120},${by + 230}) scale(1.28) translate(0,-86)">${head(d.c)}</g></g>
  <text x="${x + 270}" y="${by + 200}" font-size="34" font-weight="900" fill="${d.glow}">${d.name} · ${d.role}</text>
  ${d.note.map((t, j) => `<text x="${x + 270}" y="${by + 248 + j * 40}" font-size="21" fill="#E6ECFF">• ${t}</text>`).join('')}
  ${[d.c.P, d.c.D, d.c.L, d.c.A].map((cc, j) => `<rect x="${x + 270 + j * 62}" y="${by + 390}" width="52" height="52" rx="10" fill="${cc}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`).join('')}
  </g>`;
});
svg += `<text x="100" y="${by + 520}" font-size="26" fill="#9FB4E8">Tạo hình: tỉ lệ ~4,5 đầu (đúng lứa 6–8 tuổi, không chibi) · giáp góc cạnh, visor, Lõi Ánh Sáng hình lục giác · trang phục kín đáo, giày bảo hộ, mũ bảo hộ</text>
<text x="100" y="${by + 560}" font-size="26" fill="#9FB4E8">Hành động: không máu me; quái bị "thanh tẩy" thành ánh sáng · Đồng hành: Tí Tách (đốm sáng nhỏ) · Chiều cao: Bơ &gt; Sữa &gt; Kem</text>
<text x="100" y="${by + 600}" font-size="26" fill="#9FB4E8">Hình dùng làm chuẩn cho toàn bộ truyện — chờ xác nhận trước khi dựng 14 trang tập 1.</text>
</svg>`;
writeFileSync(join(OUT, 'characters-v1.svg'), svg);
console.log('ok');
