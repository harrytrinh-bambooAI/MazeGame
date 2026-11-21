// Ghép chữ: node compose2.mjs <id|all> [v2|v3]  →  out/<ver>/<id>.png (1080×1920). v3 = không đuôi bóng thoại
// Font: Baloo 2 (thoại/lời dẫn/nhãn), Bangers (SFX/tiêu đề) — đều có đủ dấu tiếng Việt. Cỡ chữ thoại cố định.
import { chromium } from 'playwright';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const W = 1080, H = 1920;
const DLG = 26, CAP = 22, NAME = 15;           // cỡ chữ cố định
const { PAGES } = await import('./pages.mjs');
const ids = process.argv[2] ?? 'all';
const VER = process.argv[3] ?? 'v2', NOTAIL = VER === 'v3';   // v3: bóng thoại bo tròn, không đuôi nhọn
mkdirSync(join(HERE, 'out', VER), { recursive: true });
const furl = f => 'data:font/ttf;base64,' + readFileSync(join(HERE, 'fonts', f)).toString('base64');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
for (const p of PAGES) {
  if (ids !== 'all' && ids !== p.id) continue;
  const artPath = join(HERE, 'art', p.id + '.png'), lp = join(HERE, 'layout2', p.id + '.json');
  if (!existsSync(artPath) || !existsSync(lp)) { console.log('skip', p.id); continue; }
  const L = JSON.parse(readFileSync(lp, 'utf8'));
  const art = 'data:image/png;base64,' + readFileSync(artPath).toString('base64');
  await page.setContent(`<style>
    @font-face{font-family:Baloo;src:url("${furl('Baloo2[wght].ttf')}");font-weight:400 800}
    @font-face{font-family:Bang;src:url("${furl('Bangers-Regular.ttf')}")}
    body{margin:0;background:#000}</style><body><canvas id=c width=${W} height=${H}></canvas></body>`);
  await page.evaluate(async () => { await document.fonts.load('700 26px Baloo'); await document.fonts.load('800 20px Baloo'); await document.fonts.load('40px Bang'); });
  const png = await page.evaluate(async ({ art, L, title, n, W, H, DLG, CAP, NAME, NOTAIL }) => {
    const img = new Image(); img.src = art; await img.decode();
    const c = document.getElementById('c'), g = c.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H);
    const INK = '#14122B';
    const wrap = (text, font, maxw) => { g.font = font; const out = []; let cur = '';
      for (const w of text.split(' ')) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxw && cur) { out.push(cur); cur = w; } else cur = t; }
      if (cur) out.push(cur); return out; };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    const bubble = b => {
      const font = `700 ${DLG}px Baloo`, lh = DLG * 1.22, padX = 18, padY = 11;
      const lines = wrap(b.text, font, (b.maxw ?? 300) - padX * 2); g.font = font;
      const tw = Math.max(...lines.map(l => g.measureText(l).width));
      const w = Math.ceil(tw + padX * 2), h = Math.ceil(lines.length * lh + padY * 2), x = b.x, y = b.y;
      g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = INK; g.fillStyle = '#fff';
      let tail = null;
      if (b.tail && !NOTAIL) {
        const [tx0, ty0] = b.tail; let ex, ey, px = 0, py = 0;
        if (ty0 >= y + h) { ex = Math.min(Math.max(tx0, x + 34), x + w - 34); ey = y + h; px = 14; }
        else if (ty0 <= y) { ex = Math.min(Math.max(tx0, x + 34), x + w - 34); ey = y; px = 14; }
        else { ex = tx0 < x ? x : x + w; ey = Math.min(Math.max(ty0, y + 24), y + h - 24); py = 14; }
        const dx = tx0 - ex, dy = ty0 - ey, dl = Math.hypot(dx, dy) || 1, len = Math.min(dl, b.tailLen ?? 140);
        const tx = ex + dx / dl * len, ty = ey + dy / dl * len;
        g.beginPath(); g.moveTo(ex - px, ey - py); g.lineTo(tx, ty); g.lineTo(ex + px, ey + py); g.closePath(); g.fill(); g.stroke();
        tail = { ex, ey, px, py };
      }
      rr(x, y, w, h, Math.min(24, h / 2)); g.fill(); g.stroke();
      if (tail) { g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(tail.ex - tail.px + (tail.px ? 3 : 0), tail.ey - tail.py + (tail.py ? 3 : 0)); g.lineTo(tail.ex + tail.px - (tail.px ? 3 : 0), tail.ey + tail.py - (tail.py ? 3 : 0)); g.stroke(); }
      g.fillStyle = INK; g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      lines.forEach((l, i) => g.fillText(l, x + w / 2, y + padY + DLG * 0.95 + i * lh));
      if (b.who) { g.font = `800 ${NAME}px Baloo`; const nw = g.measureText(b.who).width + 16; g.fillStyle = b.color ?? '#2F6BFF';
        rr(x + 12, y - 11, nw, 21, 10); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
        g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(b.who, x + 20, y + 4); }
    };
    const caption = b => { const font = `600 ${CAP}px Baloo`, lh = CAP * 1.25, pad = 14; const lines = wrap(b.text, font, (b.maxw ?? 380) - pad * 2); g.font = font;
      const w = Math.ceil(Math.max(...lines.map(l => g.measureText(l).width)) + pad * 2), h = Math.ceil(lines.length * lh + pad * 1.4);
      g.fillStyle = '#FFF3C4'; g.strokeStyle = INK; g.lineWidth = 4; g.fillRect(b.x, b.y, w, h); g.strokeRect(b.x, b.y, w, h);
      g.fillStyle = INK; g.textAlign = 'left'; lines.forEach((l, i) => g.fillText(l, b.x + pad, b.y + pad * 0.7 + CAP * 0.95 + i * lh)); };
    const sfx = s => { g.save(); g.translate(s.x, s.y); g.rotate((s.rot ?? -8) * Math.PI / 180); g.font = `${s.size ?? 100}px Bang`; g.textAlign = 'center'; g.lineJoin = 'round';
      g.lineWidth = (s.size ?? 100) / 7; g.strokeStyle = INK; g.strokeText(s.text, 0, 0); g.fillStyle = s.color ?? '#FFD23F'; g.fillText(s.text, 0, 0); g.restore(); };
    const badge = b => { g.font = `800 ${b.size ?? 20}px Baloo`; const w = Math.ceil(g.measureText(b.text).width + 36), h = Math.round((b.size ?? 20) * 1.9); const x = b.cx ? b.cx - w / 2 : b.x;
      g.fillStyle = INK; g.strokeStyle = b.color ?? '#2DE2FF'; g.lineWidth = 3.5; rr(x, b.y, w, h, 9); g.fill(); g.stroke();
      g.fillStyle = b.color ?? '#2DE2FF'; g.textAlign = 'center'; g.fillText(b.text, x + w / 2, b.y + h * 0.68); };
    if (L.title?.show !== false && (L.title?.text ?? title)) { g.fillStyle = 'rgba(20,18,43,.93)'; g.fillRect(0, 0, W, 92); g.fillStyle = '#2DE2FF'; g.fillRect(0, 88, W, 5);
      g.font = '54px Bang'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(L.title?.text ?? title, W / 2, 66); }
    (L.captions ?? []).forEach(caption); (L.bubbles ?? []).forEach(bubble); (L.sfx ?? []).forEach(sfx); (L.badges ?? []).forEach(badge);
    if (n) { g.fillStyle = 'rgba(20,18,43,.9)'; rr(W - 86, H - 62, 74, 50, 9); g.fill(); g.fillStyle = '#fff'; g.font = '40px Bang'; g.textAlign = 'center'; g.fillText(String(n), W - 49, H - 24); }
    return c.toDataURL('image/png');
  }, { art, L, title: p.title.toUpperCase(), n: p.n, W, H, DLG, CAP, NAME, NOTAIL });
  const { writeFileSync } = await import('node:fs');
  writeFileSync(join(HERE, 'out', VER, p.id + '.png'), Buffer.from(png.split(',')[1], 'base64')); console.log('ok', p.id);
}
await browser.close();
