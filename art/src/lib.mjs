// Thư viện dựng SVG dùng chung cho các script sinh nguồn ảnh (E4b).
// Phong cách: Design/_kit/STYLE.md mục 3 — vector viền đậm #14122B, cel-shading 3 tông, neon.
// Không dùng <filter> (để mọi bộ render SVG đều ra giống nhau); quầng sáng = radialGradient.
import fs from 'node:fs';
import nodePath from 'node:path';
import { fileURLToPath } from 'node:url';
import { hdShadeDefs } from './hero_hd.mjs';

export const ART_ROOT = nodePath.resolve(nodePath.dirname(fileURLToPath(import.meta.url)), '..');

/** Bảng màu chung (STYLE.md mục 3). */
export const C = {
  ink: '#14122B',
  cyan: '#2DE2FF',
  orange: '#FF7A1A',
  gold: '#FFD23F',
  lime: '#9BFF3C',
  steel: '#5B6478',
  steelL: '#8C97AD',
  steelHi: '#DDE6F5',
  armor: '#232A45',
  shadowPurple: '#2A1747',
  toxic: '#8A2BE2',
  eye: '#FF4D2E',
  leaf: '#2F8F4E',
  leafD: '#1F5F38',
  wood: '#6B4A3A',
  white: '#FFFFFF',
};

const r2 = (n) => Math.round(n * 100) / 100;
export const pts = (arr) => arr.map(([x, y]) => `${r2(x)},${r2(y)}`).join(' ');

/** Bộ dựng 1 file SVG: tự đánh id duy nhất cho gradient trong file.
 *  `hd` (mặc định tắt · IN-53b lô 3, K-251227-165): khi bật, màu phẳng của thân đổi thành dải sáng trên → gốc → tối dưới
 *  (dùng lại hdShadeDefs của anh hùng). Giữ phẳng: mực, trắng, màu neon/mắt (bão hoà ≥ 0,6 và sáng ≥ 0,85). Không thêm filter,
 *  không đổi hình → khung bao, tên khung, hitbox giữ nguyên. */
export class Svg {
  constructor(size, { hd = false } = {}) {
    this.size = size;
    this.hd = hd;
    this.defs = [];
    this.body = [];
    this.n = 0;
  }
  id(prefix = 'g') {
    return `${prefix}${this.n++}`;
  }
  add(...parts) {
    for (const p of parts) if (p) this.body.push(p);
    return this;
  }
  /** Quầng sáng tròn: màu đậm ở tâm, mờ dần ra ngoài. */
  glow(cx, cy, r, color, op = 0.7, ry = r) {
    const id = this.id('gl');
    this.defs.push(
      `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="0.45" stop-color="${color}" stop-opacity="${r2(op * 0.45)}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
    );
    return `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(r)}" ry="${r2(ry)}" fill="url(#${id})"/>`;
  }
  /** Gradient dọc tuyến tính (cho bóng đổ của mặt tường…). */
  vgrad(stops) {
    const id = this.id('lg');
    this.defs.push(
      `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops
        .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
        .join('')}</linearGradient>`,
    );
    return `url(#${id})`;
  }
  toString() {
    const s = this.size;
    let body = this.body.join('');
    const defList = [...this.defs];
    if (this.hd) {
      const cols = [...new Set([...body.matchAll(/fill="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1]))].filter((c) => {
        const u = c.toUpperCase();
        if (u === C.ink || u === C.white) return false;
        const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
        const hi = Math.max(...v), lo = Math.min(...v);
        return !(hi >= 0.85 && (hi - lo) / hi >= 0.6);
      });
      const SEP = '\u0000';
      const [grads, b2] = hdShadeDefs(SEP + body, cols, 'hd').split(SEP);
      if (grads) defList.unshift(grads);
      body = b2;
    }
    const defs = defList.length ? `<defs>${defList.join('')}</defs>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">${defs}${body}</svg>\n`;
  }
}

/** Đa giác viền đậm. o: {sw, stroke, op, extra} */
export function poly(points, fill, o = {}) {
  const sw = o.sw ?? 3;
  const stroke = o.stroke ?? (sw ? C.ink : 'none');
  return `<polygon points="${pts(points)}" fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.extra ?? ''}/>`;
}
export function path(d, fill, o = {}) {
  const sw = o.sw ?? 3;
  const stroke = o.stroke ?? (sw ? C.ink : 'none');
  return `<path d="${d}" fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.extra ?? ''}/>`;
}
export function line(x1, y1, x2, y2, stroke, sw = 2, o = {}) {
  return `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
export function polyline(points, stroke, sw = 2, o = {}) {
  return `<polyline points="${pts(points)}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
export function circle(cx, cy, r, fill, o = {}) {
  const sw = o.sw ?? 0;
  return `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}" fill="${fill}"${sw ? ` stroke="${o.stroke ?? C.ink}" stroke-width="${sw}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
export function ellipse(cx, cy, rx, ry, fill, o = {}) {
  const sw = o.sw ?? 0;
  return `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(rx)}" ry="${r2(ry)}" fill="${fill}"${sw ? ` stroke="${o.stroke ?? C.ink}" stroke-width="${sw}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
export function rect(x, y, w, h, fill, o = {}) {
  const sw = o.sw ?? 0;
  return `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}"${o.rx ? ` rx="${o.rx}"` : ''} fill="${fill}"${sw ? ` stroke="${o.stroke ?? C.ink}" stroke-width="${sw}" stroke-linejoin="round"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
}
export function g(transform, ...children) {
  const inner = children.flat().filter(Boolean).join('');
  return transform ? `<g transform="${transform}">${inner}</g>` : `<g>${inner}</g>`;
}
export function gOp(op, ...children) {
  return `<g opacity="${r2(op)}">${children.flat().filter(Boolean).join('')}</g>`;
}

/** Đa giác đều (lục giác, bát giác…), góc bắt đầu a0 (độ). */
export function ngon(cx, cy, r, n, a0 = -90, ry = r) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + (360 / n) * i) * Math.PI) / 180;
    out.push([cx + r * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
}
/** Ngôi sao n cánh. */
export function star(cx, cy, ro, ri, n, a0 = -90) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? ri : ro;
    const a = ((a0 + (180 / n) * i) * Math.PI) / 180;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}
/** Tia điện zigzag giữa 2 điểm (deterministic theo seed). */
export function bolt(x1, y1, x2, y2, seg = 4, amp = 4, seed = 1) {
  const out = [[x1, y1]];
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  for (let i = 1; i < seg; i++) {
    const t = i / seg;
    const s = (i % 2 ? 1 : -1) * amp * (0.6 + 0.4 * Math.abs(Math.sin(seed * 12.9898 + i * 78.233)));
    out.push([x1 + dx * t + nx * s, y1 + dy * t + ny * s]);
  }
  out.push([x2, y2]);
  return out;
}
/** RNG có seed (mulberry32) để chi tiết trang trí ổn định giữa các lần sinh. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pha màu: trộn hex a→b theo t. */
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const m = (s) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
  return '#' + ((1 << 24) | (m(16) << 8 << 8) | (m(8) << 8) | m(0)).toString(16).slice(1).toUpperCase();
}

/** Ghi file (tạo thư mục); trả đường dẫn tương đối từ art/. */
export function writeArt(rel, content) {
  const full = nodePath.join(ART_ROOT, rel);
  fs.mkdirSync(nodePath.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  return rel;
}
/** Xóa thư mục con trước khi sinh lại (tránh khung thừa từ lần chạy cũ). */
export function cleanDir(rel) {
  fs.rmSync(nodePath.join(ART_ROOT, rel), { recursive: true, force: true });
}
export const nn = (i) => String(i).padStart(2, '0');
