// Ghép chữ lên tranh: node compose.mjs <pageId|all>
// Tranh: art/<id>.png (do AI vẽ, không chữ) · Bố cục chữ: layout/<id>.json · Xuất: out/<id>.png (1080×1920 Full HD dọc)
import { chromium } from 'playwright';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const W = 1080, H = 1920;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONT = `'Avenir Next','Helvetica Neue',Arial,sans-serif`;

// layout: { title:{text,show}, bubbles:[{who,text,x,y,w,tail:[tx,ty]}], captions:[{text,x,y,w}], sfx:[{text,x,y,size,rot,color,stroke}], badges:[{text,x,y,color}] }
function bubble(b) {
  const w = b.w ?? 360, pad = 22, fs = b.size ?? 30, lh = fs * 1.28;
  const words = b.text.split(' '); const lines = []; let cur = '';
  const maxCh = Math.floor((w - pad * 2) / (fs * 0.52));
  for (const wd of words) { if ((cur + ' ' + wd).trim().length > maxCh) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); }
  if (cur) lines.push(cur);
  const h = lines.length * lh + pad * 2 + (b.who ? fs * 1.1 : 0);
  const [tx0, ty0] = b.tail ?? [b.x + w / 2, b.y + h + 60];
  let tailSvg = '', patch = '';
  const R = 18, inset = 44;
  const dist = (ax, ay) => Math.hypot(tx0 - ax, ty0 - ay);
  let ex, ey, nx, ny;
  if (ty0 >= b.y + h) { ex = Math.min(Math.max(tx0, b.x + inset), b.x + w - inset); ey = b.y + h; nx = 0; ny = 1; }
  else if (ty0 <= b.y) { ex = Math.min(Math.max(tx0, b.x + inset), b.x + w - inset); ey = b.y; nx = 0; ny = -1; }
  else { ex = tx0 < b.x ? b.x : b.x + w; ey = Math.min(Math.max(ty0, b.y + inset), b.y + h - inset); nx = tx0 < b.x ? -1 : 1; ny = 0; }
  const len = Math.min(dist(ex, ey), 95); const dx = tx0 - ex, dy = ty0 - ey, dl = Math.hypot(dx, dy) || 1;
  const tx = ex + dx / dl * len, ty = ey + dy / dl * len;
  const px = ny !== 0 ? R : 0, py = ny !== 0 ? 0 : R;
  tailSvg = `<polygon points="${ex - px},${ey - py} ${ex + px},${ey + py} ${tx},${ty}" fill="#fff" stroke="#14122B" stroke-width="5" stroke-linejoin="round"/>`;
  patch = `<line x1="${ex - px + (px ? 3 : 0)}" y1="${ey - py + (py ? 3 : 0)}" x2="${ex + px - (px ? 3 : 0)}" y2="${ey + py - (py ? 3 : 0)}" stroke="#fff" stroke-width="9"/>`;
  return `<g>
    ${tailSvg}
    <rect x="${b.x}" y="${b.y}" width="${w}" height="${h}" rx="${Math.min(34, h / 2)}" fill="#fff" stroke="#14122B" stroke-width="5"/>
    ${patch}
    ${b.who ? `<text x="${b.x + pad}" y="${b.y + pad + fs * 0.85}" font-family="${FONT}" font-size="${fs * 0.82}" font-weight="900" fill="${b.whoColor ?? '#2F6BFF'}">${esc(b.who)}</text>` : ''}
    ${lines.map((l, i) => `<text x="${b.x + pad}" y="${b.y + pad + (b.who ? fs * 1.1 : 0) + fs * 0.9 + i * lh}" font-family="${FONT}" font-size="${fs}" font-weight="700" fill="#14122B">${esc(l)}</text>`).join('')}
  </g>`;
}
function caption(c) {
  const w = c.w ?? 520, fs = c.size ?? 28, pad = 18, lh = fs * 1.3;
  const maxCh = Math.floor((w - pad * 2) / (fs * 0.52)); const lines = []; let cur = '';
  for (const wd of c.text.split(' ')) { if ((cur + ' ' + wd).trim().length > maxCh) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); }
  if (cur) lines.push(cur);
  const h = lines.length * lh + pad * 2;
  return `<g><rect x="${c.x}" y="${c.y}" width="${w}" height="${h}" fill="#FFF3C4" stroke="#14122B" stroke-width="4"/>
  ${lines.map((l, i) => `<text x="${c.x + pad}" y="${c.y + pad + fs * 0.85 + i * lh}" font-family="${FONT}" font-size="${fs}" font-weight="700" font-style="italic" fill="#14122B">${esc(l)}</text>`).join('')}</g>`;
}
const sfx = s => `<g transform="translate(${s.x},${s.y}) rotate(${s.rot ?? -8})"><text font-family="${FONT}" font-size="${s.size ?? 110}" font-weight="900" font-style="italic" text-anchor="middle" fill="${s.color ?? '#FFD23F'}" stroke="#14122B" stroke-width="${(s.size ?? 110) / 9}" paint-order="stroke" stroke-linejoin="round" letter-spacing="2">${esc(s.text)}</text></g>`;
const badge = b => `<g><rect x="${b.x}" y="${b.y}" width="${b.w ?? 420}" height="64" rx="12" fill="#14122B" stroke="${b.color ?? '#2DE2FF'}" stroke-width="4"/><text x="${b.x + (b.w ?? 420) / 2}" y="${b.y + 43}" text-anchor="middle" font-family="${FONT}" font-size="30" font-weight="900" fill="${b.color ?? '#2DE2FF'}">${esc(b.text)}</text></g>`;
const titleBar = t => `<g><rect x="0" y="0" width="${W}" height="96" fill="#14122B" opacity=".92"/><rect x="0" y="92" width="${W}" height="6" fill="#2DE2FF"/>
  <text x="${W / 2}" y="66" text-anchor="middle" font-family="${FONT}" font-size="48" font-weight="900" font-style="italic" fill="#fff" letter-spacing="2">${esc(t)}</text></g>`;
const folio = n => `<g><rect x="${W - 96}" y="${H - 70}" width="84" height="58" rx="10" fill="#14122B" opacity=".9"/><text x="${W - 54}" y="${H - 28}" text-anchor="middle" font-family="${FONT}" font-size="36" font-weight="900" fill="#fff">${n}</text></g>`;

export function svgFor(id, artDataUrl, L, pageNo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <image href="${artDataUrl}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
  ${L.title?.show !== false && L.title?.text ? titleBar(L.title.text) : ''}
  ${(L.captions ?? []).map(caption).join('')}${(L.bubbles ?? []).map(bubble).join('')}
  ${(L.sfx ?? []).map(sfx).join('')}${(L.badges ?? []).map(badge).join('')}${pageNo ? folio(pageNo) : ''}</svg>`;
}
const ids = process.argv[2] ?? 'all';
const { PAGES } = await import('./pages.mjs');
mkdirSync(join(HERE, 'out'), { recursive: true });
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: W, height: H } });
for (const p of PAGES) {
  if (ids !== 'all' && ids !== p.id) continue;
  const artPath = join(HERE, 'art', p.id + '.png'); const lp = join(HERE, 'layout', p.id + '.json');
  if (!existsSync(artPath)) { console.log('skip (chưa có tranh):', p.id); continue; }
  const L = existsSync(lp) ? JSON.parse(readFileSync(lp, 'utf8')) : { title: { text: p.title } };
  const url = 'data:image/png;base64,' + readFileSync(artPath).toString('base64');
  await page.setContent(`<body style="margin:0">${svgFor(p.id, url, L, p.n)}</body>`);
  await page.screenshot({ path: join(HERE, 'out', p.id + '.png') }); console.log('ok', p.id);
}
await browser.close();
