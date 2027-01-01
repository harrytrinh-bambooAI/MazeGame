#!/usr/bin/env node
// Chân dung nhân vật cho thẻ tài khoản (CharacterPicker) → art/icons/icons_portraits/<classId>_<gender>.svg (64×64, bundle core).
// Lấy thẳng khung idle_down/00 của sprite anh hùng (art/sprites/<nghề>_<m|f>) — cắt đầu + vai, phóng to — đặt trong
// huy hiệu lục giác màu nghề (Hộ vệ lam, Xạ thủ lá, Pháp sư tím, Dược Sĩ hồng), viền mực đậm + vạch neon, nền tối có quầng sáng.
// Cặp "bé + nghề khác" (DN-7, mọi art/spec có `body` + `kid`): <classId>_<gender>_<kid>.svg, huy hiệu vẫn màu nghề, mặt của bé.
// Chạy SAU khi sinh sprite anh hùng: node art/src/portraits.mjs && npm run assets
import fs from 'node:fs';
import nodePath from 'node:path';
import { stillSvg } from '../../tools/asset-pipeline/lib/spec.mjs';
import { ART_ROOT, C, Svg, cleanDir, line, ngon, poly, polyline, writeArt } from './lib.mjs';

const ATLAS = 'icons_portraits';
// Chân dung cặp ở tờ riêng, tải khi có bé đã đổi nghề (K-260101-117): bé không đổi nghề khỏi tải.
const PAIR_ATLAS = 'icons_portraits_pairs';
const CLASSES = {
  guardian: { col: '#2F6BFF', dark: '#14214F', acc: C.cyan },
  ranger: { col: '#2E8B57', dark: '#0F2E1F', acc: C.orange },
  mage: { col: '#6A3DE8', dark: '#22134F', acc: C.gold },
  // Dược Sĩ (S97-04, K-251231-651 Dom; K-686 nền tối hơn, hồng chỉ còn quầng / vành neon): hồng #FF4F9A, điểm lime bong bóng.
  alchemist: { col: '#FF4F9A', dark: '#1E1428', acc: '#B6F03C', glow: 0.4 },
  // Người Gọi Thú (S99-04, K-251231-927 Dom): hổ phách Sinh Vật, điểm kem.
  beastmaster: { col: '#FFC857', dark: '#2A1A18', acc: '#FFF1D6', glow: 0.45 },
  // Sát Thủ (K-260101-69 Dom): tím hồng của rig, chỉ sinh 6 chân dung cặp. Chân dung gốc vẫn do src/ui/icons.tsx cắt từ tờ
  // assassin_m/f; thêm khung assassin_male/female vào đây là đổi hình bé đang thấy.
  assassin: { col: '#A246B4', dark: '#2F1434', acc: '#F1AAFF', pairsOnly: true },
};
const GENDERS = { male: 'm', female: 'f' };
// Vùng cắt trong khung sprite 128 (đầu + vai), theo nghề (mũ trùm pháp sư cao hơn).
const CROP = { guardian: { cx: 64, cy: 43, size: 60 }, ranger: { cx: 64, cy: 45, size: 60 }, mage: { cx: 64, cy: 46, size: 64 }, alchemist: { cx: 64, cy: 44, size: 62 }, beastmaster: { cx: 64, cy: 43, size: 72 }, assassin: { cx: 64, cy: 43, size: 60 } };

function inner(svgText, prefix) {
  const open = svgText.indexOf('>', svgText.indexOf('<svg'));
  const body = svgText.slice(open + 1, svgText.lastIndexOf('</svg>'));
  // Đổi id để không trùng gradient của khung chân dung.
  return body.replace(/id="/g, `id="${prefix}`).replace(/url\(#/g, `url(#${prefix}`).replace(/href="#/g, `href="#${prefix}`);
}

const PAIRS = fs.readdirSync(nodePath.join(ART_ROOT, 'spec')).map((f) => JSON.parse(fs.readFileSync(nodePath.join(ART_ROOT, 'spec', f), 'utf8'))).filter((s) => s.body && s.kid);

let n = 0;
cleanDir(`icons/${ATLAS}`);
cleanDir(`icons/${PAIR_ATLAS}`);
for (const [cls, K] of Object.entries(CLASSES)) {
  const heroes = Object.entries(GENDERS).flatMap(([gender, g1]) => {
    const body = `${cls}_${g1}`;
    return [...(K.pairsOnly ? [] : [{ name: `${cls}_${gender}`, hero: body }]), ...PAIRS.filter((p) => p.body === body).map((p) => ({ name: `${cls}_${gender}_${p.kid}`, hero: p.atlas, pair: true }))];
  });
  for (const { name, hero: who, pair } of heroes) {
    const src = stillSvg(ART_ROOT, who);
    const s = new Svg(64);
    const hex = ngon(32, 32, 31, 6, -90);
    const clip = s.id('pc');
    s.defs.push(`<clipPath id="${clip}"><polygon points="${ngon(32, 32, 29, 6, -90).map((p) => p.join(',')).join(' ')}"/></clipPath>`);
    // Nền: lục giác tối màu nghề + quầng sáng sau đầu + vạch tốc độ chéo (chất truyện tranh).
    s.add(poly(hex, K.dark, { sw: 0 }));
    const bg = [s.glow(32, 26, 30, K.col, K.glow ?? 0.9), s.glow(32, 22, 14, K.acc, 0.35)];
    for (const x of [-6, 6, 18, 46, 58, 70]) bg.push(line(x, 64, x + 22, 0, K.col, 3, { op: 0.35 }));
    const c = CROP[cls];
    const k = 64 / c.size;
    const hero = `<g transform="translate(${32 - c.cx * k} ${32 - c.cy * k}) scale(${k})">${inner(src, `${who.replaceAll('_', '')}-`)}</g>`;
    s.add(`<g clip-path="url(#${clip})">${bg.join('')}${hero}</g>`);
    // Viền: mực đậm + vành màu nghề + vạch neon nửa trên trái.
    s.add(poly(hex, 'none', { sw: 4.5 }));
    s.add(poly(ngon(32, 32, 28.6, 6, -90), 'none', { sw: 1.8, stroke: K.col }));
    s.add(polyline([hex[4], hex[5], hex[0]], K.acc, 2));
    writeArt(`icons/${pair ? PAIR_ATLAS : ATLAS}/${name}.svg`, String(s));
    n++;
  }
}
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core' }, null, 2) + '\n');
writeArt(`spec/${PAIR_ATLAS}.json`, JSON.stringify({ atlas: PAIR_ATLAS, bundle: 'lazy' }, null, 2) + '\n');
console.log(`✓ ${ATLAS}: ${n} chân dung`);
