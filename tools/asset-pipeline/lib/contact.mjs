// Contact sheet: lưới mọi khung (ảnh 2×, chưa cắt) + nhãn clip, điểm neo chân, khung sự kiện.
// Chỉ để duyệt bằng mắt — không dùng trong game.
import { writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { encodePng } from './png.mjs';

const LABEL_W = 220;
const MAX_COLS = 8;
const GAP = 8;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function writeContactSheet(atlas, outFile) {
  const scale = 2;
  const cell = atlas.size * scale;
  const cellH = (atlas.h ?? atlas.size) * scale;
  const cols = atlas.kind === 'scene' ? 2 : MAX_COLS;
  // Hàng: mỗi clip_hướng (sprite) hoặc gói 8 khung (tile/icon).
  const rows = [];
  if (atlas.kind === 'sprite') {
    const byName = new Map(atlas.frames.map((f) => [f.name, f]));
    for (const c of atlas.clips) {
      const frames = c.frames.map((n) => byName.get(n));
      for (let i = 0; i < frames.length; i += MAX_COLS) {
        const ev = c.events ?? {};
        rows.push({
          label: i === 0 ? `${c.clip} · ${c.facing}` : '',
          sub: i === 0 ? `${c.frames.length} khung · ${c.fps} fps${c.loop ? ' · lặp' : ''}` : '',
          frames: frames.slice(i, i + MAX_COLS).map((f, j) => ({ f, idx: i + j, ev: ev[i + j] })),
        });
      }
    }
  } else {
    for (let i = 0; i < atlas.frames.length; i += cols) {
      rows.push({ label: '', sub: '', frames: atlas.frames.slice(i, i + cols).map((f, j) => ({ f, idx: i + j, label: f.name })) });
    }
  }
  const rowH = cellH + 28 + GAP;
  const W = LABEL_W + cols * (cell + GAP) + GAP;
  const H = 64 + rows.length * rowH + GAP;
  const parts = [];
  parts.push(`<rect width="${W}" height="${H}" fill="#161A33"/>`);
  parts.push(`<text x="16" y="42" font-family="sans-serif" font-size="28" font-weight="700" fill="#F4F1E8">${esc(atlas.atlas)} · ${atlas.kind} · ${atlas.frames.length} khung · bundle ${esc(atlas.bundle)}</text>`);
  rows.forEach((r, ri) => {
    const y = 64 + ri * rowH;
    if (r.label) {
      parts.push(`<text x="16" y="${y + 40}" font-family="sans-serif" font-size="22" font-weight="700" fill="#F4F1E8">${esc(r.label)}</text>`);
      parts.push(`<text x="16" y="${y + 68}" font-family="sans-serif" font-size="16" fill="#7FE0C2">${esc(r.sub)}</text>`);
    }
    r.frames.forEach(({ f, idx, ev, label }, ci) => {
      const x = LABEL_W + ci * (cell + GAP);
      const stroke = ev === 'hit' ? '#FF4D2E' : ev ? '#7FE0C2' : '#2F3566';
      parts.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cellH}" fill="#2A3060" stroke="${stroke}" stroke-width="${ev ? 4 : 2}"/>`);
      // Ô caro mờ để thấy viền trong suốt.
      parts.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cellH}" fill="url(#chk)"/>`);
      const png = encodePng(f.img[scale]).toString('base64');
      parts.push(`<image x="${x}" y="${y}" width="${cell}" height="${cellH}" href="data:image/png;base64,${png}"/>`);
      if (atlas.kind === 'sprite') {
        const ax = x + 64 * scale, ay = y + 112 * scale;
        parts.push(`<path d="M${ax - 6} ${ay} L${ax + 6} ${ay} M${ax} ${ay - 6} L${ax} ${ay + 6}" stroke="#FF4D2E" stroke-width="2"/>`);
      }
      const cap = label ?? `${String(idx).padStart(2, '0')}${ev ? ` · ${ev}` : ''}`;
      parts.push(`<text x="${x + 4}" y="${y + cellH + 20}" font-family="sans-serif" font-size="15" fill="#C9C6E0">${esc(cap)}</text>`);
    });
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><pattern id="chk" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#323970"/><rect x="16" y="16" width="16" height="16" fill="#323970"/></pattern></defs>${parts.join('')}</svg>`;
  const r = new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: 'Arial' } }).render();
  writeFileSync(outFile, r.asPng());
}
