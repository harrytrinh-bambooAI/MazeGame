// Sinh icon cốt lõi → art/icons/icons_core/*.svg + art/spec/icons_core.json (bundle core)
// Màu độ hiếm theo Design/06-vat-pham/3-do-hiem/rarity-frames.dc.html; khung kỹ năng kiểu B "Lõi Lục Giác" (DECISIONS).
// Chạy: node art/src/icons_core.mjs
import { potionHd } from './icons_ui_fullhd.mjs';
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star, writeArt, cleanDir } from './lib.mjs';

const ATLAS = 'icons_core';
const OUT = `icons/${ATLAS}`;
const S = 64;
const files = {};
const put = (n, s) => (files[n] = String(s));

const RARITY = {
  common: { c: '#C9D1DE', d: '#8E97A8' },
  uncommon: { c: '#2DE2FF', d: '#1597B8' },
  rare: { c: '#B266FF', d: '#7A3CC4' },
  legendary: { c: '#FF9F1A', d: '#C46A00' },
  mythic: { c: '#F2FBFF', d: '#9FF3FF' },
};

{
  // heart: tim giáp vát
  const s = new Svg(S);
  const h = [[32, 56], [8, 32], [8, 18], [16, 9], [26, 9], [32, 16], [38, 9], [48, 9], [56, 18], [56, 32]];
  s.add(poly(h, '#FF4D6D', { sw: 4 }));
  s.add(poly([[32, 56], [32, 16], [38, 9], [48, 9], [56, 18], [56, 32]], '#C42A4A', { sw: 0 }));
  s.add(poly(h, 'none', { sw: 4 }));
  s.add(polyline([[13, 28], [13, 20], [18, 14], [24, 14]], '#FFC2CF', 3));
  s.add(poly(ngon(32, 30, 7, 6), C.white, { sw: 0, op: 0.35 }));
  put('heart', s);
}
{
  // mana: pha lê năng lượng cyan
  const s = new Svg(S);
  s.add(s.glow(32, 32, 30, C.cyan, 0.45));
  const d = [[32, 4], [50, 26], [32, 60], [14, 26]];
  s.add(poly(d, C.cyan, { sw: 4 }));
  s.add(poly([[32, 4], [50, 26], [32, 60]], '#1597B8', { sw: 0 }));
  s.add(poly([[14, 26], [50, 26], [32, 34]], '#8FF2FF', { sw: 0 }));
  s.add(poly(d, 'none', { sw: 4 }));
  s.add(line(14, 26, 50, 26, C.ink, 2), line(32, 34, 32, 58, C.ink, 1.5));
  s.add(line(22, 20, 29, 11, C.white, 2.5));
  put('mana', s);
}
{
  // coin: đồng vàng tròn có độ dày + khắc lục giác (không hình sao → khác Huyền thoại)
  const s = new Svg(S);
  s.add(ellipse(32, 36, 24, 22, '#B88400', { sw: 4 }));
  s.add(ellipse(32, 31, 24, 22, C.gold, { sw: 4 }));
  s.add(ellipse(32, 31, 17, 15.5, '#F2B600', { sw: 2.5 }));
  s.add(poly(ngon(32, 31, 8, 6, -90, 7.5), '#FFE88A', { sw: 2.5 }));
  s.add(path('M15 24 Q20 14 32 12', 'none', { sw: 3, stroke: '#FFF4C2' }));
  put('coin', s);
}
{
  // exp: mũi tên kép đi lên trong khung thoi — kinh nghiệm/thăng cấp
  const s = new Svg(S);
  s.add(s.glow(32, 32, 30, C.lime, 0.4));
  s.add(poly(ngon(32, 32, 26, 6, -90), '#1E3A12', { sw: 4 }));
  s.add(poly(ngon(32, 32, 26, 6, -90), 'none', { sw: 2, stroke: C.lime }));
  for (const y of [22, 36]) s.add(poly([[18, y + 10], [32, y - 2], [46, y + 10], [46, y + 15], [32, y + 4], [18, y + 15]], C.lime, { sw: 2.5 }));
  s.add(line(22, 31, 32, 22.5, C.white, 1.5));
  put('exp', s);
}
{
  // key_leaf: chìa hình lá (Input 18.2)
  const s = new Svg(S);
  s.add(s.glow(32, 28, 30, C.lime, 0.45));
  const leaf = 'M32 4 Q52 16 32 44 Q12 16 32 4Z';
  s.add(
    g(
      'rotate(-25 32 32)',
      circle(32, 54, 7, C.steelL, { sw: 3.5 }),
      circle(32, 54, 2.8, C.ink),
      rect(29, 40, 6, 9, C.steel, { sw: 3 }),
      rect(35, 44, 5, 3, C.steel, { sw: 2 }),
      path(leaf, C.lime, { sw: 3.5 }),
      path('M32 4 Q52 16 32 44Z', '#5FCB1E', { sw: 0 }),
      path(leaf, 'none', { sw: 3.5 }),
      line(32, 8, 32, 40, C.ink, 2),
      line(32, 20, 39, 15, C.ink, 1.5),
      line(32, 28, 25, 22, C.ink, 1.5),
      line(25, 12, 27, 9, C.white, 2),
    ),
  );
  put('key_leaf', s);
}
function potion(liquid, dark, hi) {
  const s = new Svg(S);
  const flask = [[26, 6], [38, 6], [38, 20], [52, 38], [52, 52], [46, 58], [18, 58], [12, 52], [12, 38], [26, 20]];
  s.add(poly(flask, '#2A3350', { sw: 4 }));
  s.add(poly([[14, 38], [50, 38], [52, 40], [52, 52], [46, 58], [18, 58], [12, 52], [12, 40]], liquid, { sw: 0 }));
  s.add(poly([[32, 38], [50, 38], [52, 40], [52, 52], [46, 58], [32, 58]], dark, { sw: 0 }));
  s.add(line(14, 38, 50, 38, hi, 2.5));
  s.add(poly(flask, 'none', { sw: 4 }));
  s.add(rect(23, 2, 18, 7, C.steelL, { sw: 3 }));
  s.add(line(18, 42, 18, 52, C.white, 2.5, { op: 0.8 }));
  s.add(circle(40, 46, 2, C.white, { op: 0.8 }), circle(34, 52, 1.4, C.white, { op: 0.7 }));
  return s;
}
put('potion_hp', potion('#FF4D6D', '#C42A4A', '#FFC2CF'));
put('potion_mana', potion(C.cyan, '#1597B8', '#B8F7FF'));
// Full HD lô 1 (Heather K-154): bình máu/mana vẽ lại to + viền sáng, cùng tên khung.
put('potion_hp', potionHd('#FF4D6D', '#C42A4A', '#FFC2CF'));
put('potion_mana', potionHd(C.cyan, '#1597B8', '#B8F7FF'));
{
  // return_scroll: Cuộn Về Làng — cuộn công nghệ có lõi lục giác dịch chuyển
  const s = new Svg(S);
  s.add(s.glow(32, 32, 28, C.lime, 0.3));
  s.add(poly([[14, 14], [50, 14], [50, 50], [14, 50]], '#E9E2C8', { sw: 4 }));
  s.add(poly([[34, 14], [50, 14], [50, 50], [34, 50]], '#CFC6A6', { sw: 0 }));
  s.add(poly([[14, 14], [50, 14], [50, 50], [14, 50]], 'none', { sw: 4 }));
  for (const y of [10, 46]) s.add(rect(8, y, 48, 8, C.steel, { sw: 3.5 }), line(11, y + 2.5, 53, y + 2.5, C.steelHi, 1.5));
  s.add(poly(ngon(32, 32, 10, 6), C.armor, { sw: 3 }));
  s.add(poly(ngon(32, 32, 6, 6), C.lime, { sw: 0 }));
  s.add(polyline([[32, 24], [32, 19]], C.lime, 2), polyline([[32, 40], [32, 45]], C.lime, 2));
  put('return_scroll', s);
}

// ---------- Biểu tượng độ hiếm (hình dạng + màu) ----------
function rarityIcon(shape, { c, d }, mythic = false) {
  const s = new Svg(S);
  if (mythic) s.add(s.glow(32, 32, 30, '#9FF3FF', 0.6));
  let p;
  if (shape === 'square') p = [[14, 14], [50, 14], [50, 50], [14, 50]];
  else if (shape === 'diamond') p = ngon(32, 32, 24, 4, -90);
  else if (shape === 'hex') p = ngon(32, 32, 22, 6, -90);
  else if (shape === 'star4') p = star(32, 32, 26, 9, 4, -90);
  else p = star(32, 32, 27, 13, 8, -90);
  s.add(poly(p, c, { sw: 4 }));
  // mảng tối nửa phải (cel) — cắt bằng clipPath
  const cid = s.id('cl');
  s.defs.push(`<clipPath id="${cid}"><rect x="32" y="0" width="32" height="64"/></clipPath>`);
  s.add(`<g clip-path="url(#${cid})">${poly(p, d, { sw: 0, op: 0.6 })}</g>`);
  s.add(poly(p, 'none', { sw: 4, stroke: mythic ? '#14122B' : C.ink }));
  if (mythic) s.add(poly(star(32, 32, 27, 13, 8, -90), 'none', { sw: 1.5, stroke: '#9FF3FF' }));
  s.add(circle(32, 32, 3, C.white, { op: 0.9 }));
  return s;
}
put('rarity_common', rarityIcon('square', RARITY.common));
put('rarity_uncommon', rarityIcon('diamond', RARITY.uncommon));
put('rarity_rare', rarityIcon('hex', RARITY.rare));
put('rarity_legendary', rarityIcon('star4', RARITY.legendary));
put('rarity_mythic', rarityIcon('star8', RARITY.mythic, true));

{
  // skill_frame: khung Lõi Lục Giác (kiểu B) — viền thép + neon cyan, lòng tối để đặt hình kỹ năng
  const s = new Svg(S);
  s.add(poly(ngon(32, 32, 30, 6, -90), C.armor, { sw: 4 }));
  s.add(poly(ngon(32, 32, 26, 6, -90), C.steel, { sw: 0 }));
  s.add(poly(ngon(32, 32, 26, 6, -90).slice(3).concat([ngon(32, 32, 26, 6, -90)[0]]), C.steelL, { sw: 0, op: 0.6 }));
  s.add(poly(ngon(32, 32, 21, 6, -90), '#1B2140', { sw: 3 }));
  s.add(poly(ngon(32, 32, 21, 6, -90), 'none', { sw: 1.5, stroke: C.cyan }));
  for (const [x, y] of ngon(32, 32, 26, 6, -90)) s.add(circle(x, y, 2, C.cyan));
  s.add(polyline([ngon(32, 32, 28, 6, -90)[5], ngon(32, 32, 28, 6, -90)[0], ngon(32, 32, 28, 6, -90)[1]], C.steelHi, 1.5));
  put('skill_frame', s);
}
{
  // quest_marker: huy hiệu lục giác cam + dấu "!"
  const s = new Svg(S);
  s.add(s.glow(32, 28, 30, C.orange, 0.4));
  s.add(poly([[32, 62], [24, 50], [40, 50]], C.orange, { sw: 3.5 }));
  s.add(poly(ngon(32, 28, 24, 6, -90), C.orange, { sw: 4 }));
  s.add(poly(ngon(32, 28, 24, 6, -90).slice(0, 4), '#C45400', { sw: 0, op: 0.6 }));
  s.add(poly(ngon(32, 28, 24, 6, -90), 'none', { sw: 4 }));
  s.add(poly([[28, 12], [36, 12], [34.5, 32], [29.5, 32]], C.white, { sw: 2.5 }), rect(28.5, 36, 7, 7, C.white, { sw: 2.5 }));
  put('quest_marker', s);
}
{
  // hint_arrow: mũi tên chỉ xuống (xoay trong game), cam viền đậm
  const s = new Svg(S);
  s.add(s.glow(32, 40, 26, C.orange, 0.4));
  const a = [[22, 4], [42, 4], [42, 28], [56, 28], [32, 58], [8, 28], [22, 28]];
  s.add(poly(a, C.orange, { sw: 4 }));
  s.add(poly([[32, 4], [42, 4], [42, 28], [56, 28], [32, 58]], '#C45400', { sw: 0, op: 0.55 }));
  s.add(poly(a, 'none', { sw: 4 }));
  s.add(line(26, 9, 26, 26, '#FFD0A8', 2.5));
  put('hint_arrow', s);
}
{
  // pause: ô vát góc kính tối, 2 vạch cyan
  const s = new Svg(S);
  const box = [[12, 4], [60, 4], [60, 48], [52, 60], [4, 60], [4, 16]];
  s.add(poly(box, '#1B2140', { sw: 4 }));
  s.add(poly(box, 'none', { sw: 2, stroke: C.cyan }));
  s.add(rect(20, 18, 8, 28, C.cyan, { sw: 2.5 }), rect(36, 18, 8, 28, C.cyan, { sw: 2.5 }));
  put('pause', s);
}

cleanDir(OUT);
for (const [n, svg] of Object.entries(files)) writeArt(`${OUT}/${n}.svg`, svg);
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core' }, null, 2) + '\n');
console.log(`${ATLAS}: ${Object.keys(files).length} icon`);
