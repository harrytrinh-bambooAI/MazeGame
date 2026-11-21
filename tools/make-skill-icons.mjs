#!/usr/bin/env node
// Sinh icon chiêu thức (mẫu 6 chiêu, phong cách Neon Hero) → Design/Icons/skills/*.svg + *.png (192 và 384 px).
// Nguồn vẽ giống bản Figma "Skill Icons". Chạy: node tools/make-skill-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const OUT_DIR = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'Design', 'Icons', 'skills');
mkdirSync(OUT_DIR, { recursive: true });
const OUT = '#14122b';
const star = (cx, cy, r, fill) => {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4;
    const rr = i % 2 === 0 ? r : r * 0.38;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>`;
};
const SHIELD = 'M48 20 L73 29 V50 C73 65 61 73 48 78 C35 73 23 65 23 50 V29 Z';
const BOLT = 'M56 18 L30 54 H46 L38 80 L68 42 H52 Z';
const glyphs = {
  star_shield: `<path d="${SHIELD}" fill="#1d3a6e" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="${SHIELD}" fill="none" stroke="#2de2ff" stroke-width="2.5" stroke-linejoin="round"/>${star(48, 49, 15, '#ffd23f')}`,
  thunder_step: `<path d="${BOLT}" fill="#ffd23f" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="${BOLT}" fill="#ffd23f" stroke="#fff3b0" stroke-width="1.5" stroke-linejoin="round"/><path d="M22 36 H34 M18 48 H28 M70 62 H80" stroke="#5be9ff" stroke-width="4" stroke-linecap="round"/>`,
  leaf_arrow: `<path d="M24 72 L66 30" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/><path d="M24 72 L66 30" stroke="#d9f5b0" stroke-width="4" stroke-linecap="round"/><polygon points="76,20 54,26 70,42" fill="#9bff3c" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M24 72 C14 66 16 54 26 54 C30 58 30 66 24 72 Z" fill="#3fbf3f" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M24 72 C30 82 42 80 42 70 C36 66 28 66 24 72 Z" fill="#3fbf3f" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`,
  star_rain: `${star(34, 34, 14, '#ffd23f')}${star(60, 52, 17, '#fff3b0')}${star(32, 68, 10, '#ffd23f')}<path d="M44 24 L52 14 M70 38 L78 28 M42 62 L50 52" stroke="#ffd23f" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`,
  fire_spark: `<path d="M48 16 C54 32 72 38 68 56 C65 70 56 78 47 78 C36 78 27 68 29 56 C31 48 37 46 38 36 C43 40 45 36 48 16 Z" fill="#ff7a1a" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M48 44 C52 54 60 56 58 64 C56 72 50 74 46 74 C40 74 36 68 38 62 C40 58 45 56 48 44 Z" fill="#ffd23f" stroke="#fff3b0" stroke-width="1.5" stroke-linejoin="round"/>`,
  ice_ring: `<ellipse cx="48" cy="52" rx="28" ry="14" fill="none" stroke="${OUT}" stroke-width="9"/><ellipse cx="48" cy="52" rx="28" ry="14" fill="none" stroke="#8ff3ff" stroke-width="4"/><path d="M48 22 V50 M36 30 L60 44 M60 30 L36 44" stroke="${OUT}" stroke-width="8" stroke-linecap="round"/><path d="M48 22 V50 M36 30 L60 44 M60 30 L36 44" stroke="#e8fbff" stroke-width="3.5" stroke-linecap="round"/>`,
};
// id khớp skills.json: star_shield_1 · thunder_step_2 · leaf_arrow_1 · star_rain_3 · fire_spark · ice_ring_2
const defs = [
  { id: 'star_shield', skill: 'star_shield_1', ring: '#2de2ff', bg: '#12303a' },
  { id: 'thunder_step', skill: 'thunder_step_2', ring: '#2de2ff', bg: '#12303a' },
  { id: 'leaf_arrow', skill: 'leaf_arrow_1', ring: '#9bff3c', bg: '#16331a' },
  { id: 'star_rain', skill: 'star_rain_3', ring: '#9bff3c', bg: '#16331a' },
  { id: 'fire_spark', skill: 'fire_spark', ring: '#a64dff', bg: '#2a1747' },
  { id: 'ice_ring', skill: 'ice_ring_2', ring: '#a64dff', bg: '#2a1747' },
];
for (const d of defs) {
  const svg = `<svg width="96" height="96" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><circle cx="48" cy="48" r="45" fill="${d.bg}" stroke="${OUT}" stroke-width="6"/><circle cx="48" cy="48" r="42" fill="none" stroke="${d.ring}" stroke-width="3.5"/><circle cx="48" cy="48" r="36" fill="none" stroke="${d.ring}" stroke-width="1" opacity="0.35"/>${glyphs[d.id]}</svg>\n`;
  const name = `skill_${d.skill}`;
  writeFileSync(join(OUT_DIR, `${name}.svg`), svg);
  for (const w of [192, 384]) writeFileSync(join(OUT_DIR, `${name}${w === 384 ? '@2x' : ''}.png`), new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng());
}
console.log(`Đã ghi ${defs.length} icon vào ${OUT_DIR}`);
