// Rig Người Gọi Thú (atlas beastmaster_m / beastmaster_f) · mặc bộ "Bạn Thú Giáp" · S99-04, K-251231-927 (Dom).
// Chạy: node art/src/beastmaster_m.mjs && node art/src/beastmaster_f.mjs && npm run assets
//
// Cách dựng (cùng đường của Sát Thủ / Dược Sĩ): khung xương, chân, nhịp thở = rig Hộ vệ (KHÔNG sửa guardian_rig.mjs); bộ phận ngang = dáng gốc
// summoner_rig.mjs; mặt trước, lưng, 3 vũ khí và tư thế tay vẽ mới ở đây. Mỗi vũ khí một lượt dựng với tư thế riêng (qua móc frontPoses + side).
// Bộ "Bạn Thú Giáp": mũ giáp đầu sói có tai, cổ lông, đuôi giáp, găng vuốt, giày có vuốt.
//   Còi Thú    (bộ gốc)   idle · run · attack_sword (thổi) · skill_cast (gọi thú) · hurt
//   Trượng     (*_hammer) idle · run · attack · skill · hurt_hammer
//   Roi Dây Leo (*_gun)   idle · run · attack · skill · hurt_gun
//   chung: block · rescued · levelup. Ngã = hurt: bụi lông sáng, không máu. Gọi thú: dấu chân sáng lớn dưới chân ở khung 3–6, `release` khung 4.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGuardian, CLIPS as G_CLIPS } from './guardian_rig.mjs';
import { hdShadeDefs } from './hero_hd.mjs';
import { C, DEFS as SIDE_DEFS, claw, g, pose, setArm } from './summoner_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ART = resolve(HERE, '..');
const INK = '#14122B';
const V = { leaf: '#4FB560', leafD: '#256B3C', leafL: '#A6EE7A', wood: '#7A5236', woodD: '#4F3328' };
const F3 = ['down', 'side', 'up'];

// ───────────────────────── Bộ phận mặt trước / lưng
const FT = 'M-21 -46 L21 -46 L18 -28 L13 -11 L15 6 L-15 6 L-13 -11 L-18 -28 Z', FT_R = 'M0 -46 L21 -46 L18 -28 L13 -11 L15 6 L0 6 Z';
/** Đuôi giáp 3 đốt + chóp lông, gốc ở hông; f = 1 vểnh sang phải ảnh. */
const tail = (f) => `<g transform="scale(${f},1)"><path d="M6 -8 L24 -2 L40 -8 L50 -26 L48 -48 L38 -32 L28 -22 L10 -18 Z" fill="${C.main}"/><path d="M40 -8 L50 -26 L48 -48 L38 -32 Z" fill="${C.fur}"/><path d="M20 -20 L23 -3 M30 -24 L35 -6" stroke-width="2.2"/><path d="M25.5 -20 L29 -7" stroke="${C.ne}" stroke-width="2.4"/></g>`;
const collar = `<path d="M0 -51 L-13 -54 L-12 -48 L-27 -47 L-20 -41 L-27 -33 L-16 -34 L-14 -25 L-6 -31 L0 -22 L6 -31 L14 -25 L16 -34 L27 -33 L20 -41 L27 -47 L12 -48 L13 -54 Z" fill="${C.fur}"/><path d="M-15 -41 L-18 -36 M15 -41 L18 -36 M-7 -38 L-8 -32 M7 -38 L8 -32" stroke="${C.furD}" stroke-width="2"/>`;
const torsoFront =
  tail(1) +
  `<path d="${FT}" fill="${C.main}"/><path d="${FT_R}" fill="${C.shade}" stroke="none"/><path d="${FT}" fill="none"/>` +
  `<path d="M-15 -38 L15 -38 L13 -22 L0 -13 L-13 -22 Z" fill="${C.dk}" stroke-width="2.2"/><path d="M-12 -12 L-3 -9 M12 -12 L3 -9" stroke="${C.dk}" stroke-width="2.4"/>` +
  collar +
  `<path d="M-14 -7 L14 -7 L15 4 L-15 4 Z" fill="${C.dk}" stroke-width="2.5"/><path d="M-6 -9 L6 -9 L4 5 L0 8 L-4 5 Z" fill="${C.ne}" stroke-width="2"/>`;
const torsoBack =
  `<path d="${FT}" fill="${C.main}"/><path d="${FT_R}" fill="${C.shade}" stroke="none"/><path d="${FT}" fill="none"/>` +
  // Áo choàng ngắn rách chéo + dấu vuốt.
  `<path d="M-19 -44 L19 -44 L22 -20 L25 8 L15 1 L9 13 L0 3 L-9 13 L-15 1 L-25 8 L-22 -20 Z" fill="${C.dk2}"/><path d="M-19 -18 L-21 -2 M19 -18 L21 -2" stroke="${C.ne}" stroke-width="2"/>${claw(0, -14, 1.5)}` +
  collar + tail(1);

// Mũ giáp đầu sói nhìn thẳng: sọ ôm đầu, mõm phủ trán, nanh hai bên, mặt người lộ bên dưới.
const ear = (f) => `<g transform="scale(${f},1)"><path d="M5 -45 L31 -62 L21 -31 Z" fill="${f > 0 ? C.shade : C.main}"/><path d="M13 -44 L26 -55.5 L19 -37 Z" fill="${C.dk}" stroke="none"/></g>`;
const SK = 'M-21 -20 L-20 -36 L-11 -46 L0 -49 L11 -46 L20 -36 L21 -20 L18 -5 L13 -1 L12 -20 L-12 -20 L-13 -1 L-18 -5 Z', SK_R = 'M0 -49 L11 -46 L20 -36 L21 -20 L18 -5 L13 -1 L12 -20 L0 -20 Z';
const RUFF = `<path d="M-19 -33 L-32 -27 L-25 -22 L-33 -13 L-24 -11 L-27 -1 L-16 -3 L-12 5 L0 7 L12 5 L16 -3 L27 -1 L24 -11 L33 -13 L25 -22 L32 -27 L19 -33 Z" fill="${C.fur}"/><path d="M-26 -14 L-21 -13 M26 -14 L21 -13" stroke="${C.furD}" stroke-width="2"/>`;
const headFront = ({ male }) =>
  `<g id="gF-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${ear(-1)}${ear(1)}${RUFF}` +
  `<path d="M-13 -24 L13 -24 L13 -7 L7 1 L0 4 L-7 1 L-13 -7 Z" fill="${C.skin}" stroke-width="2.5"/><path d="M-12.5 -24 L12.5 -24 L12.5 -16 L-12.5 -16 Z" fill="${C.dk}" stroke="none" opacity="0.5"/>` +
  `<path d="M-10.5 -15.5 L-3 -12.5 M10.5 -15.5 L3 -12.5" stroke-width="3"/><path d="M-9.5 -11.5 L-4 -10.5 M9.5 -11.5 L4 -10.5" stroke="#FFFFFF" stroke-width="3.6"/><path d="M-6 -12.4 L-6 -9 M6 -12.4 L6 -9" stroke-width="2.4"/>` +
  (male ? `<path d="M-10 -5 L10 -5 L7 1.5 L0 4.5 L-7 1.5 Z" fill="${C.dk}" stroke-width="2"/><path d="M-4 -1.6 L4 -1.6" stroke="${C.ne}" stroke-width="2"/>` : `<path d="M-3.4 -2.4 L3.4 -2.4" stroke-width="2"/><path d="M-12 -6 L-7.5 -4.6 M12 -6 L7.5 -4.6" stroke="${C.ne}" stroke-width="2.2"/>`) +
  `<path d="${SK}" fill="${C.main}"/><path d="${SK_R}" fill="${C.shade}" stroke="none"/><path d="${SK}" fill="none"/>` +
  `<path d="M-9.5 -44 L9.5 -44 L10 -27 L7 -17 L0 -14 L-7 -17 L-10 -27 Z" fill="${C.light}" stroke-width="2.6"/><path d="M-5.5 -21 L5.5 -21 L3 -15.6 L0 -14.6 L-3 -15.6 Z" fill="${C.dk}" stroke-width="1.8"/><path d="M-12 -21 L-7.5 -21 L-9.4 -11.5 Z M12 -21 L7.5 -21 L9.4 -11.5 Z" fill="${C.fur}" stroke-width="2"/><path d="M0 -42 L0 -30" stroke="${C.dk}" stroke-width="2.2"/></g>` +
  ['', '<g transform="scale(-1,1)">'].map((o) => `${o}<path d="M5 -34 L18 -38 L16 -31 L7 -29 Z" fill="${C.ne}" opacity="0.6" filter="url(#gmA-blur)"/><path d="M5 -34 L18 -38 L16 -31 L7 -29 Z" fill="${C.ne}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M8 -33 L15 -35 L13 -32 Z" fill="#FFFFFF"/>${o ? '</g>' : ''}`).join('') + '</g>';
const BK = 'M-21 -20 L-20 -36 L-11 -46 L0 -49 L11 -46 L20 -36 L21 -20 L16 -4 L0 2 L-16 -4 Z', BK_R = 'M0 -49 L11 -46 L20 -36 L21 -20 L16 -4 L0 2 Z';
const headBack = `<g id="gB-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${ear(-1).replace(/<path d="M12[^>]*>/, '')}${ear(1).replace(/<path d="M12[^>]*>/, '')}<path d="${BK}" fill="${C.main}"/><path d="${BK_R}" fill="${C.shade}" stroke="none"/><path d="${BK}" fill="none"/>` +
  `<path d="M0 -53 L6 -42 L4 -36 L9 -26 L5 -22 L9 -10 L0 0 L-9 -10 L-5 -22 L-9 -26 L-4 -36 L-6 -42 Z" fill="${C.fur}" stroke-width="2.4"/></g><path d="M-17 -30 L-12 -14 M17 -30 L12 -14" stroke="${C.ne}" stroke-width="2.2" stroke-linecap="round"/></g>`;

const thighF = (c) => `<path d="M-8 -2 L8 -2 L7 23 L-7 23 Z" fill="${C.dk}"/><path d="M-7 1 L7 1 L6.5 13 L0 18 L-6.5 13 Z" fill="${c}" stroke-width="2.5"/>`;
const shinF = (c, k) => `<path d="M-7.5 0 L7.5 0 L8 19 L-8 19 Z" fill="${C.dk2}"/><path d="M-8 -4 L8 -4 L9 6 L6 15 L-6 15 L-9 6 Z" fill="${c}" stroke-width="2.5"/><path d="M-5 3 L5 3" stroke="${C.ne}" stroke-width="2.2"/><path d="M-10 11 L-6 14 L-3 10 L0 15 L3 10 L6 14 L10 11 L9 20 L-9 20 Z" fill="${k}" stroke-width="2"/>`;
const bootF = (c) => `<path d="M-9 -11 L9 -11 L12 -3 L-12 -3 Z" fill="${c}"/><path d="M-12.5 -4 L12.5 -4 L12.5 1 L-12.5 1 Z" fill="${C.dk}" stroke-width="2.5"/>${[-8, 0, 8].map((x) => `<path d="M${x - 3.4} 1.6 L${x} -6.5 L${x + 3.4} 1.6 Z" fill="${C.fur}" stroke-width="1.6"/>`).join('')}`;
const padF = (c) => `<path d="M-12 3 L-17 -8 L-8 -7 L-6 -15 L1 -8 L9 -9 L10 5 L-4 9 Z" fill="${c}"/><path d="M-9 0 L6 -2" stroke="${C.fur}" stroke-width="2.2"/>`;
const mirror = (s) => `<g transform="scale(-1,1)">${s}</g>`;

// ───────────────────────── Vũ khí
/** Trượng Bạn Thú: cán gỗ quấn dây, đầu sọ thú giáp ngậm lõi hổ phách, hai sừng cong. Gốc = tay trên, +x dọc cán. */
const STAFF = `<g id="gmA-hammer"><g transform="scale(0.86)"><circle cx="46" cy="0" r="18" fill="${C.ne}" opacity="0.45" filter="url(#gmA-blur)"/><g stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"><path d="M-34 -2.8 L30 -3.4 L30 3.4 L-34 2.8 Z" fill="${V.wood}"/><path d="M-40 0 L-33 -4.4 L-29 0 L-33 4.4 Z" fill="${C.ne}" stroke-width="2"/><path d="M-10 -3 L-5 3 M2 -3 L7 3 M14 -3 L19 3" stroke="${C.fur}" stroke-width="2.6"/>` +
  `<path d="M32 -9 L26 -21 L36 -32 L54 -33 L43 -26 L40 -15 Z M32 9 L26 21 L36 32 L54 33 L43 26 L40 15 Z" fill="${C.fur}"/>` +
  `<path d="M25 -7 L35 -13 L50 -12 L66 -5 L68 0 L66 5 L50 12 L35 13 L25 7 Z" fill="${C.main}"/><path d="M25 7 L35 13 L50 12 L66 5 L68 0 L25 0 Z" fill="${C.shade}" stroke="none"/><path d="M25 -7 L35 -13 L50 -12 L66 -5 L68 0 L66 5 L50 12 L35 13 L25 7 Z" fill="none"/><path d="M36 0 L43 -7.5 L50 0 L43 7.5 Z" fill="${C.ne}" stroke-width="2.2"/><path d="M55 -7 L60 -4.5 M55 7 L60 4.5" stroke="${C.ne}" stroke-width="2.4"/></g><path d="M40 -1 L43 -4.4 L45.6 -1.6 Z" fill="#FFFFFF"/></g></g>`;
const thorn = (x, y, r) => `<path d="M-3 0 L0 -6.5 L3 0 Z" transform="translate(${x} ${y}) rotate(${r})" fill="${V.leafL}" stroke-width="1.6"/>`;
/** Roi Dây Leo khi cuộn: cán gỗ + hai vòng dây có gai lá. */
const grip = `<path d="M-12 -4 L18 -4.6 L18 4.6 L-12 4 Z" fill="${V.wood}"/><path d="M-16 -5.4 L-10 -5.4 L-10 5.4 L-16 5.4 Z" fill="${C.main}" stroke-width="2"/><path d="M14 -5.6 L21 -4 L21 4 L14 5.6 Z" fill="${C.ne}" stroke-width="2"/>`;
const loop = (d, c = V.leaf) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4.6" stroke-linecap="round"/>`;
const WHIP = `<g id="gmA-sword"><g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">${loop('M20 0 Q36 8 30 27 Q22 42 10 30 Q2 14 16 4', V.leafD)}${loop('M18 2 Q26 12 20 26 Q10 38 0 24 Q-4 10 8 3')}${loop('M12 32 Q16 44 27 42', V.leaf)}${thorn(34, 16, 80)}${thorn(-5, 20, -95)}${thorn(23, 37, 140)}<path d="M0 -8 L4 0 L0 8 L-4 0 Z" transform="translate(31 42) rotate(85)" fill="${C.ne}"/>${grip}</g></g>`;
const WHIP_OPEN = `<g id="gmA-sword"><g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">${grip}</g></g>`;

// ───────────────────────── Hiệu ứng (toạ độ khung: gốc = chân, y âm = lên)
const r1 = (n) => +n.toFixed(1);
const ringFx = (rx, o, w = 4) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${r1(rx * 0.26)}" fill="${C.ne}" fill-opacity="${r1(o * 0.18)}" stroke="${INK}" stroke-width="${w + 3}" stroke-opacity="${r1(o * 0.5)}"/><ellipse cx="0" cy="0" rx="${rx}" ry="${r1(rx * 0.26)}" fill="none" stroke="${C.ne}" stroke-width="${w}" stroke-opacity="${o}"/>`;
/** Vòng gọi thú dưới chân: 5 dấu vuốt sáng chạy quanh vòng, k = 0 (gom) … 3 (toả). */
const callRing = (k) => { const rx = [34, 50, 66, 78][k], o = [0.7, 1, 0.75, 0.4][k]; return ringFx(rx, o) + [0, 1, 2, 3, 4].map((j) => { const a = j * 1.257 + k * 0.35 + 0.3; return `<g opacity="${o}">${claw(r1(Math.cos(a) * rx), r1(Math.sin(a) * rx * 0.26 - 3), 1.5 + k * 0.1)}</g>`; }).join(''); };
/** Sóng còi tại miệng loe (x, y), hướng a (rad). */
const wave = (x, y, a, k, o = 1, s = 1) => [0, 1, 2].map((i) => { const r = (12 + i * 8 + k * 6) * s, p = (t) => `${r1(x + Math.cos(t) * r)} ${r1(y + Math.sin(t) * r)}`; const d = `M${p(a - 0.62)} A${r1(r)} ${r1(r)} 0 0 1 ${p(a + 0.62)}`; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" opacity="${r1(o * (0.8 - i * 0.2))}"/><path d="${d}" fill="none" stroke="${i ? C.ne : C.neW}" stroke-width="3.2" stroke-linecap="round" opacity="${r1(o * (1 - i * 0.2))}"/>`; }).join('');
/** Dây roi vung: đường cong mềm có gai lá, ngọn sáng. */
const lash = (d, tip, o = 1, thorns = []) => `<g opacity="${o}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" fill="none" stroke="${INK}" stroke-width="11"/><path d="${d}" fill="none" stroke="${V.leaf}" stroke-width="5.6"/><path d="${d}" fill="none" stroke="${V.leafL}" stroke-width="1.8"/><g stroke="${INK}" stroke-width="2.2">${thorns.map(([x, y, r]) => thorn(x, y, r)).join('')}<path d="M0 -9 L4 0 L0 9 L-4 0 Z" transform="translate(${tip[0]} ${tip[1]}) rotate(${tip[2] ?? 0}) scale(1.3)" fill="${C.ne}"/></g></g>`;
const LASH = {
  side: [['M26 -98 Q4 -138 -34 -120 Q-58 -106 -46 -88', [-44, -86, 30], [[-8, -129, -10], [-42, -114, -60]]], ['M34 -82 Q60 -112 78 -84 Q86 -70 94 -74', [96, -75, 70], [[54, -98, 15], [78, -86, 70]]], ['M34 -80 Q58 -62 74 -72 Q86 -80 92 -62', [92, -58, 10], [[56, -66, 180], [80, -77, 20]]]],
  down: [['M30 -104 Q62 -128 72 -96 Q76 -78 62 -72', [60, -70, 60], [[56, -115, 20], [73, -92, 90]]], ['M12 -66 Q44 -44 10 -24 Q-22 -6 -40 -18', [-44, -19, 80], [[28, -44, 90], [-8, -11, 180]]], ['M8 -62 Q-28 -50 -8 -28 Q16 -8 38 -16', [42, -17, 80], [[-16, -44, -90], [14, -10, 180]]]],
  up: [['M-30 -106 Q-62 -128 -72 -96 Q-76 -78 -62 -72', [-60, -70, -60], [[-56, -115, -20], [-73, -92, -90]]], ['M-10 -116 Q-50 -142 -8 -158 Q24 -168 44 -152', [48, -150, 100], [[-30, -140, -60], [14, -162, 0]]], ['M0 -114 Q40 -138 4 -154 Q-26 -164 -44 -148', [-48, -146, -100], [[22, -138, 60], [-12, -159, 0]]]],
};
/** Ngã: tia sao + mảnh lông sáng bật ra (không máu). */
const fluff = (face, k) => { const b = face === 'up' ? 1 : -1; return `<g opacity="${k}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">${[[38, -84, 20], [48, -104, 50], [34, -60, 95], [-40, -108, -40]].map(([x, y, r]) => `<path d="M0 -9 L4 -1 L2 8 L-2 8 L-4 -1 Z" transform="translate(${x * b} ${y}) rotate(${r * b})" fill="${C.fur}"/>`).join('')}</g>`; };

// ───────────────────────── Dựng
const PAL = { '#2F6BFF': C.main, '#1E4BC2': C.shade, '#3D7BFF': C.light, '#232A45': C.dk, '#2DE2FF': C.ne, '#E9FDFF': C.neW, '#FF7A1A': C.light, '#9EA3D6': C.furD, '#8A2BE2': C.ne, '#8C97AD': C.furD, '#5B6478': C.dk2, '#DDE6F5': C.fur };
const SHADE = [C.main, C.shade, C.light, C.dk2, C.fur, C.furD, C.steel, V.leaf, V.wood].filter((c, i, a) => a.indexOf(c) === i);
function finish(svg) {
  const out = svg.replace(/(stop-color|fill|stroke)="(#[0-9A-Fa-f]{6})"/g, (m, k, c) => (PAL[c.toUpperCase()] ? `${k}="${PAL[c.toUpperCase()]}"` : m));
  // Đổ dải sáng tối cho bộ phận mới (chỉ trong <defs>, hiệu ứng giữ phẳng).
  const a = out.indexOf('<defs>') + 6, b = out.lastIndexOf('</defs>');
  return out.slice(0, a) + hdShadeDefs(out.slice(a, b), SHADE, 'hdb') + out.slice(b);
}
const addBack = (svg, fx) => svg.replace(/(filter="url\(#g-shadowblur\)"\/>)/, `$1${fx}`);
const addFront = (svg, fx) => svg.replace(/<\/g><\/svg>\n?$/, `${fx}</g></svg>\n`);
const stripSlash = (svg) => svg.replace(/<g(?: transform="translate\(0,0\)")?><path d="[^"]*" fill="none" stroke="#[0-9A-F]{6}" stroke-width="[\d.]+" stroke-linecap="round" opacity="[\d.]+" filter="url\(#gmA-blur\)"\/><path d="[^"]*" fill="none" stroke="#FFFFFF"[^>]*\/>(?:<path d="[^"]*" fill="#[0-9A-F]{6}"\/>)*<\/g>/g, '');
/** Hơi piston của búa → bỏ (trượng không có piston). */
const stripSteam = (svg) => svg.replace(/<g><circle [^>]*fill="#FF7A1A" opacity="0.55"[^>]*\/><g fill="#DDE6F5"[^>]*>(?:<circle[^>]*\/>)+<\/g><\/g>/g, '');

// Thứ tự gọi frontPoses trong generate() của rig Hộ vệ → biết đang dựng clip nào.
const ORDER = [...['down', 'up'].flatMap((v) => ['idle', 'run', 'attack_sword', 'hurt', 'block', 'attack_hammer', 'idle_hammer', 'run_hammer', 'skill_hammer'].map((c) => `${c}_${v}`)), 'rescued_down', 'levelup_down'];
const HAIR = `<path d="M4 -4 L-7 -6 L-13 6 L-12 20 L-16 34 L-4 40 L2 26 L2 10 Z" fill="${C.hair}"/><path d="M-13 14 L0 14 L1 21 L-13 21 Z" fill="${C.shade}" stroke-width="2"/>`;

/** Một lượt rig: tư thế trước / lưng qua `front[clip_hướng](pose, i)`, tư thế ngang qua `side`. Trả { clip_hướng: [svg] } (màu Hộ vệ, chưa finish). */
function render({ female, weapon, side, front = {} }) {
  const atlas = 'zz927_beastmaster';
  let n = 0;
  const defs = {
    ...SIDE_DEFS,
    'gF-thigh-l': g('gF-thigh-l', thighF(C.main)), 'gF-thigh-r': g('gF-thigh-r', thighF(C.shade)),
    'gF-shin-l': g('gF-shin-l', shinF(C.main, C.fur)), 'gF-shin-r': g('gF-shin-r', shinF(C.shade, C.furD)),
    'gF-boot-l': g('gF-boot-l', bootF(C.main)), 'gF-boot-r': g('gF-boot-r', bootF(C.shade)),
    'gF-pad-l': g('gF-pad-l', padF(C.light)), 'gF-pad-r': g('gF-pad-r', mirror(padF(C.main))),
    'gF-torso': g('gF-torso', torsoFront), 'gB-torso': g('gB-torso', torsoBack),
    'gF-head': headFront({ male: !female }), 'gB-head': headBack,
    'gB-shield': SIDE_DEFS['gmA-shield'].replace('id="gmA-shield"', 'id="gB-shield"'),
    ...(weapon && { 'gmA-sword': weapon }),
    'gfA-skirt-f': g('gfA-skirt-f', `<path d="M-15 -3 L15 -3 L20 17 L11 13 L7 23 L0 12 L-7 23 L-11 13 L-20 17 Z" fill="${C.dk2}"/><path d="M-15 11 L-11 13 L-7 23 L0 12 L7 23 L11 13 L15 11" fill="none" stroke="${C.ne}" stroke-width="2"/>`),
    'gfA-skirt-b': g('gfA-skirt-b', `<path d="M-15 -3 L15 -3 L19 17 L10 13 L0 20 L-10 13 L-19 17 Z" fill="${C.dk}"/>`),
    'gfA-braid': g('gfA-braid', HAIR, 2.5),
  };
  // Nam: không bím tóc (góc bím bỏ khỏi lớp thân).
  const noHair = (list) => list.map((f) => ({ ...f, layers: f.layers.map((l) => (l[0] === 'torso' ? l.slice(0, 7) : [...l])) }));
  const S = female ? side : Object.fromEntries(Object.entries(side).map(([k, v]) => [k, Array.isArray(v) && v[0]?.layers ? noHair(v) : v]));
  buildGuardian({
    atlas, side: S, defs,
    frontPoses: (poses) => { const key = ORDER[n++]; return front[key] ? poses.map((p, i) => front[key](p, i)) : poses; },
    ...(female && {
      shoulderX: 20,
      frontTorso: (down) => `<use href="#${down ? 'gfA-skirt-f' : 'gfA-skirt-b'}"/><g transform="scale(0.9,1)"><use href="#${down ? 'gF-torso' : 'gB-torso'}"/></g>`,
      frontHead: (down, P) => (down ? `<use href="#gfA-braid" transform="translate(-13,-6) rotate(${r1(6 + (P.bob ?? 0) * 1.5)})"/><use href="#gfA-braid" transform="translate(13,-6) scale(-1,1) rotate(${r1(6 + (P.bob ?? 0) * 1.5)})"/><use href="#gF-head"/>` : '<use href="#gB-head"/>'),
    }),
  });
  const dir = join(ART, 'sprites', atlas), out = {};
  for (const c of readdirSync(dir)) out[c] = readdirSync(join(dir, c)).sort().map((f) => readFileSync(join(dir, c, f), 'utf8'));
  rmSync(dir, { recursive: true, force: true });
  rmSync(join(ART, 'spec', `${atlas}.json`), { force: true });
  return out;
}

/** Tư thế tay mặt trước viết cho hướng xuống (tay vũ khí bên phải ảnh), lật cho hướng lên. h = [x, y, góc, tỉ lệ x], o = tay vuốt [x, y, góc]. */
const hands = (v, p, h, o, extra = {}) => {
  const m = v === 'down' ? 1 : -1;
  return { ...p, tilt: p.tilt ?? 0, ...extra, hammer: undefined, sword: { hand: [h[0] * m, h[1]], ang: h[2] * m, sx: (h[3] ?? 1) * m, front: extra.front, behind: undefined }, shield: { hand: [-o[0] * m, o[1]], ang: m > 0 ? 180 - o[2] : o[2], s: 1, off: [0, 0], behind: false } };
};
const KEEP = ['bob', 'legs', 'core', 'lift', 'shadow'];
const clean = (p) => Object.fromEntries(Object.entries(p).filter(([k, v]) => KEEP.includes(k) && v !== undefined));

/** Hướng ngang: ngả trượng ra trước (quay quanh tay trên), tay dưới dời theo cán. */
function tiltStaff(base) {
  const f = base.attack_hammer[0], layers = f.layers.map((l) => [...l]), h = layers.find((l) => l[0] === 'hammer'), D = 48;
  const P = (a) => [h[1] - 12 * Math.cos((a * Math.PI) / 180), h[2] - 12 * Math.sin((a * Math.PI) / 180)], p0 = P(h[3]), p1 = P(h[3] + D);
  for (const n of ['fist-f', 'farm-f']) { const l = layers.find((q) => q[0] === n); const k = n === 'fist-f' ? 1 : 0.5; l[1] = r1(l[1] + (p1[0] - p0[0]) * k); l[2] = r1(l[2] + (p1[1] - p0[1]) * k); }
  h[3] += D;
  return { ...base, attack_hammer: [{ ...f, layers }, ...base.attack_hammer.slice(1)] };
}

export function buildBeastmaster({ female }) {
  const base = JSON.parse(readFileSync(join(HERE, female ? 'guardian_f.side.json' : 'guardian_m.side.json'), 'utf8'));
  const A = base.idle, sec = (i) => (female ? { sec: -12 + [0, 1, 2, 1][i % 4] * 3 } : {});
  const B4 = [0, 1, 2, 1];
  const all = {};
  const legsWide = { l: { x: -15, lift: 0 }, r: { x: 15, lift: 0 } };

  // ── Hai vũ khí một tay: Còi (bộ gốc) và Roi (*_gun). K = bảng tư thế.
  const one = (weapon, K) => {
    const both = (fn) => ({ down: fn('down'), up: fn('up') });
    const idleP = both((v) => (p, i) => hands(v, { ...clean(p) }, [K.idle[0], K.idle[1] + B4[i] * 0.4, K.idle[2] + B4[i]], [23, -60 + B4[i] * 0.3, -75]));
    const runP = both((v) => (p, i) => { const s = Math.sin((i / 8) * Math.PI * 2); return hands(v, { ...clean(p), fxBack: p.fxBack, tilt: p.tilt }, [K.idle[0] + 1, K.idle[1] + s * 4, K.idle[2] + s * 5], [24, -62 - s * 5, -60]); });
    const hurtP = both((v) => (p, i) => hands(v, { ...clean(p), head: p.head ?? 0, rim: p.rim, fxFront: p.fxFront, fxBack: fluff(v, i ? 0.6 : 1) }, i ? [25, -64, K.idle[2] + 12] : [31, -76, K.idle[2] + 30], i ? [24, -64, -40] : [31, -80, 10], i ? {} : { front: true }));
    const blockP = both((v) => (p, i) => hands(v, { ...clean(p), fxFront: p.fxFront }, [[23, -70, K.idle[2]], [13, -80, K.idle[2]], [13, -79, K.idle[2]], [22, -68, K.idle[2]]][i], [[18, -72, 40], [9, -82, 55], [9, -81, 55], [18, -70, 20]][i], { front: true }));
    const atk = both((v) => (p, i) => K.attack(v, clean(p), i));
    const cast = both((v) => (p, i) => K.cast(v, { bob: [4, 1, 0, 0, 3, 2, 1, 0][i], legs: legsWide, core: [9, 0.9] }, i));
    const side1 = {
      ...base,
      idle: A.map((f, i) => pose(f, K.sIdle(B4[i]), [20, -60 + B4[i] * 0.5, 12], sec(i))),
      run: base.run.map((f, i) => { const s = Math.sin((i / 8) * Math.PI * 2), q = K.sIdle(0); return pose(f, [r1(q[0] - 2 + s * 5), q[1], q[2] + 2], [r1(16 - s * 12), -66, 18]); }),
      attack_sword: K.sAttack(A, sec),
      hurt: base.hurt.map((f, i) => pose({ ...f }, i ? [18, -72, K.sIdle(0)[2] + 10] : [14, -92, K.sIdle(0)[2] + 25], i ? [10, -62, 30] : [-34, -94, 200], { fx: { fxFront: f.fxFront ?? '' } })),
    };
    const a = render({ female, weapon, side: side1, front: { idle_down: idleP.down, idle_up: idleP.up, run_down: runP.down, run_up: runP.up, attack_sword_down: atk.down, attack_sword_up: atk.up, hurt_down: hurtP.down, hurt_up: hurtP.up, block_down: blockP.down, block_up: blockP.up,
      rescued_down: (p) => ({ ...hands('down', p, [p.sword.hand[0], p.sword.hand[1], K.idle[2] + 40, 0.9], [-p.shield.hand[0], p.shield.hand[1], -80]), head: p.head ?? 0, tilt: 0 }),
      levelup_down: (p) => ({ ...hands('down', p, [p.sword.hand[0], p.sword.hand[1], K.up ?? K.idle[2]], [22, -62, -70]), tilt: 0 }) } });
    const b = render({ female, weapon, side: { ...side1, run: K.sCast(A, sec) }, front: { run_down: cast.down, run_up: cast.up } });
    return { a, cast: Object.fromEntries(F3.map((f) => [f, b[`run_${f}`]])) };
  };

  // Còi Thú
  const horn = one(null, {
    idle: [20, -67, 8], up: 0,
    sIdle: (b) => [24, r1(-74 + b * 0.6), -8 + b],
    attack: (v, p, i) => { const m = v === 'down' ? 1 : -1, H = [[20, -76, 6], [17, -90, 4], [14, -99, 0], [14, -99, -3], [14, -98, 0], [20, -80, 6]][i]; return hands(v, { ...p, head: [0, -2, -4, -4, -3, 0][i] * m, fxFront: i >= 2 && i <= 4 ? wave(m * 52, -142, m > 0 ? -1.1 : Math.PI + 1.1, [0, 0.6, 1.2][i - 2], [1, 0.9, 0.5][i - 2]) : '' }, H, [[25, -62, -60], [28, -66, -30], [33, -74, 10], [34, -75, 14], [32, -72, 6], [26, -64, -50]][i]); },
    cast: (v, p, i) => { const m = v === 'down' ? 1 : -1, H = [[22, -62, 20], [18, -84, 8], [14, -98, 0], [14, -100, -6], [14, -101, -10], [14, -100, -8], [15, -98, -2], [20, -78, 6]][i]; return hands(v, { ...p, head: [4, 0, -4, -6, -7, -6, -3, 0][i] * m, fxBack: i >= 3 && i <= 6 ? callRing(i - 3) : '', fxFront: i >= 3 && i <= 6 ? wave(m * 50, -144, m > 0 ? -1.15 : Math.PI + 1.15, (i - 3) * 0.5, [1, 1, 0.8, 0.45][i - 3], 1.08) : '' }, H, [[22, -56, -80], [28, -66, -30], [33, -78, 20], [36, -86, 40], [37, -90, 50], [36, -88, 45], [32, -76, 10], [25, -63, -60]][i]); },
    sAttack: (A4, sc) => [
      pose(A4[1], [20, -80, -2], [12, -62, 20], { torso: 0, head: 2, ...sc(0) }), pose(A4[2], [27, -92, 4], [6, -66, 30], { torso: -5, head: -4, ...sc(0) }),
      ...[0, 0.6, 1.2].map((k, j) => pose(A4[j === 2 ? 2 : 1], [34, j === 2 ? -100 : -101, -j % 2], [-11, -62, 152], { torso: -3, head: -6, ...sc(0), fx: { fxFront: wave(66, -134, -1.36, k, [1, 0.9, 0.5][j]) } })),
      pose(A4[1], [26, -84, -4], [12, -62, 20], { torso: 2, head: 0, ...sc(0) })],
    sCast: (A4, sc) => [[22, -66, 10, 4, 4, 14, -58, 20], [26, -86, 2, -2, -2, 6, -64, 30], [33, -99, 2, -5, -6, -8, -64, 130], [34, -103, -6, -8, -8, -16, -70, 165], [34, -104, -8, -9, -9, -20, -74, 175], [34, -103, -6, -8, -8, -18, -72, 170], [33, -99, 0, -4, -5, -10, -64, 145], [26, -82, -4, 2, 0, 12, -62, 20]].map((q, i) =>
      pose(A4[i % 2], q.slice(0, 3), q.slice(5), { torso: q[3], head: q[4], ...sc(i), fx: i >= 3 && i <= 6 ? { fxBack: callRing(i - 3), fxFront: wave(64, -140, -1.3, (i - 3) * 0.5, [1, 1, 0.8, 0.45][i - 3], 1.08) } : {} })),
  });
  for (const c of ['idle', 'run', 'attack_sword', 'hurt', 'block']) for (const f of F3) all[`${c}_${f}`] = horn.a[`${c}_${f}`];
  all.rescued_down = horn.a.rescued_down;
  all.levelup_down = horn.a.levelup_down;
  for (const f of F3) all[`skill_cast_${f}`] = horn.cast[f];

  // Roi Dây Leo
  const LA = (face, k, o = 1) => lash(LASH[face][k][0], LASH[face][k][1], o, LASH[face][k][2]);
  const whip = one(WHIP, {
    idle: [23, -64, 20], up: -60,
    sIdle: (b) => [25, r1(-70 + b * 0.6), 6 + b],
    attack: (v, p, i) => hands(v, { ...p, tilt: [0, 5, -6, -4, -2, 0][i] * (v === 'down' ? 1 : -1), fxFront: i >= 1 && i <= 3 ? LA(v, i - 1, i === 3 ? 0.85 : 1) : '' }, v === 'down' ? [[26, -84, -40], [30, -102, -60], [11, -66, 40], [8, -62, 150], [18, -62, 60], [23, -64, 20]][i] : [[26, -84, -40], [30, -104, -60], [10, -114, -90], [0, -112, -90], [18, -80, -20], [23, -64, 20]][i], [25, -66, -40], { front: i > 0 && i < 5 }),
    cast: (v, p, i) => { const up = i >= 1 && i <= 3; return hands(v, { ...p, tilt: [0, 4, 5, 4, -5, -4, -1, 0][i] * (v === 'down' ? 1 : -1), fxBack: i >= 3 && i <= 6 ? callRing(i - 3) : '', fxFront: i === 1 || i === 2 || i === 3 ? LA(v, 0, i === 1 ? 0.9 : 1) : i === 4 ? LA(v, 1) : i === 5 ? LA(v, 2) : '' }, i === 0 ? [22, -58, 40] : up ? [30, -103, -60] : i === 4 ? (v === 'down' ? [11, -66, 40] : [10, -114, -90]) : i === 5 ? (v === 'down' ? [8, -62, 150] : [0, -112, -90]) : [22, -68, 10], up || i === 4 ? [33, -84, 30] : [25, -64, -50], { front: i > 0 && i < 6 }); },
    sAttack: (A4, sc) => [pose(A4[1], [16, -92, -60], [16, -68, 10], { torso: -4, head: 0, ...sc(0) }),
      pose(A4[2], [25, -101, -120], [20, -72, 0], { torso: -9, head: 2, ...sc(0), fx: { fxFront: LA('side', 0) } }), pose(A4[1], [32, -82, -10], [-8, -66, 150], { torso: 9, head: -3, ...sc(0), fx: { fxFront: LA('side', 1) } }),
      pose(A4[1], [33, -79, 15], [-10, -66, 150], { torso: 8, head: -3, ...sc(0), fx: { fxFront: LA('side', 2, 0.85) } }), pose(A4[2], [28, -74, 20], [8, -64, 60], { torso: 4, head: 0, ...sc(0) }), pose(A4[1], [25, -70, 6], [20, -60, 12], sc(0))],
    sCast: (A4, sc) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const up = i >= 1 && i <= 3; const [h, far, t] = i === 0 ? [[22, -60, 30], [16, -58, 20], 6] : up ? [[25, -102, -120], [22, -84, -40], -8] : i === 4 ? [[32, -82, -10], [-10, -74, 165], 9] : i === 5 ? [[33, -79, 15], [-10, -70, 160], 8] : [[25, -71, 6], [18, -61, 14], 2]; return pose(A4[i % 2], h, far, { torso: t, head: -t * 0.4, ...sc(i), fx: { ...(i >= 3 && i <= 6 && { fxBack: callRing(i - 3) }), ...(up && { fxFront: LA('side', 0, i === 1 ? 0.9 : 1) }), ...(i === 4 && { fxFront: LA('side', 1) }), ...(i === 5 && { fxFront: LA('side', 2, 0.85) }) } }); }),
  });
  const swap = (s) => s.replace(/<g id="gmA-sword">[^\n]*/, WHIP_OPEN); // lúc quất: dây bung khỏi cán
  for (const f of F3) {
    all[`idle_gun_${f}`] = whip.a[`idle_${f}`];
    all[`run_gun_${f}`] = whip.a[`run_${f}`];
    all[`hurt_gun_${f}`] = whip.a[`hurt_${f}`];
    all[`attack_gun_${f}`] = [1, 2, 3, 5].map((i) => (i < 4 ? swap(whip.a[`attack_sword_${f}`][i]) : whip.a[`attack_sword_${f}`][i]));
    all[`skill_gun_${f}`] = whip.cast[f].map((s, i) => (i >= 1 && i <= 5 ? swap(s) : s));
  }

  // Trượng Bạn Thú: bộ búa (cùng góc vung = cùng vùng đòn), đổi đầu búa, bỏ hơi piston, thêm vòng gọi thú.
  const staffSvg = (s) => stripSteam(s).replace(/<g id="gmA-hammer">[^\n]*/, STAFF);
  // Đứng và chạy: trượng chếch ra ngoài vai để không che mặt.
  const hold = (v) => (p, i) => { const q = B4[i % 4], h = { hand: [12, r1(-69 + q * 0.3)], ang: -36 + q * 1.5 }; return { ...p, hammer: v === 'down' ? h : { ...h, hand: [-h.hand[0], h.hand[1]], ang: 180 - h.ang } }; };
  const st = render({ female, side: tiltStaff(base), front: { idle_hammer_down: hold('down'), idle_hammer_up: hold('up'), run_hammer_down: hold('down'), run_hammer_up: hold('up') } });
  // Chạy ngang cầm trượng: cán chếch trước ngực (rig búa vác đầu búa sau vai, che mặt).
  const runSide = base.run.map((f, i) => {
    const sw = Math.sin((i / 8) * Math.PI * 2), h = [r1(17 + sw * 2), r1(-60 + sw), r1(-18 + sw * 4)], a = (h[2] * Math.PI) / 180;
    const layers = f.layers.filter((l) => l[0] !== 'sword' && l[0] !== 'shield').map((l) => [...l]), get = (k) => layers.find((l) => l[0] === k);
    setArm(get, 'n', [h[0], h[1]]);
    setArm(get, 'f', [r1(h[0] - 12 * Math.cos(a)), r1(h[1] - 12 * Math.sin(a))]);
    layers.splice(layers.indexOf(get('fist-n')), 0, ['hammer', ...h]);
    return { ...f, layers };
  });
  st.run_hammer_side = render({ female, side: { ...base, run: runSide } }).run_side;
  for (const f of F3) {
    all[`idle_hammer_${f}`] = st[`idle_hammer_${f}`].map(staffSvg);
    all[`run_hammer_${f}`] = st[`run_hammer_${f}`].map(staffSvg);
    all[`attack_hammer_${f}`] = st[`attack_hammer_${f}`].map(staffSvg);
    all[`skill_hammer_${f}`] = st[`skill_hammer_${f}`].map(staffSvg).map((s, i) => (i >= 3 && i <= 6 ? addBack(s, callRing(i - 3)) : s));
  }
  // Khung bật nhảy giơ trượng: hạ 1,6 px để quầng lõi không chạm mép trên khung.
  all.skill_hammer_side[2] = all.skill_hammer_side[2].replace('translate(64,112)', 'translate(64,113.6)');
  // Ngã khi cầm Trượng: thân của hurt, hai tay ôm trượng chéo người.
  const H0 = base.attack_hammer[0];
  const hurtSide = base.hurt.map((f, i) => {
    const t = f.layers.find((l) => l[0] === 'torso'), legs = f.layers.filter((l) => /^(thigh|shin|foot)-/.test(l[0]));
    const t0 = H0.layers.find((l) => l[0] === 'torso');
    return { ...f, layers: H0.layers.map((l) => { const k = legs.find((q) => q[0] === l[0]); if (k) return [...k]; if (l[0] === 'torso') return [...t]; const a = ((t[3] - t0[3]) * Math.PI) / 180, dx = l[1] - t0[1], dy = l[2] - t0[2]; return [l[0], r1(t[1] + dx * Math.cos(a) - dy * Math.sin(a)), r1(t[2] + dx * Math.sin(a) + dy * Math.cos(a)), r1(l[3] + t[3] - t0[3] + (l[0] === 'hammer' ? (i ? -4 : -14) : 0)), ...l.slice(4)]; }) };
  });
  const hp = (v) => (p, i) => ({ ...clean(p), tilt: 0, head: p.head ?? 0, rim: p.rim, fxFront: p.fxFront, fxBack: fluff(v, i ? 0.6 : 1), sword: p.sword, shield: p.shield, hammer: v === 'down' ? { hand: [i ? 5 : 10, i ? -74 : -82], ang: i ? -50 : -30 } : { hand: [i ? -5 : -10, i ? -74 : -82], ang: i ? 230 : 210 } });
  const hs = render({ female, side: { ...base, hurt: hurtSide }, front: { hurt_down: hp('down'), hurt_up: hp('up') } });
  for (const f of F3) all[`hurt_hammer_${f}`] = hs[`hurt_${f}`].map(staffSvg);
  for (const k of ['hurt', 'hurt_gun', 'hurt_hammer']) all[`${k}_side`] = all[`${k}_side`].map((s, i) => addBack(s, fluff('side', i ? 0.6 : 1)));
  all.levelup_down = all.levelup_down.map((s, i) => (i >= 4 ? addBack(s, callRing(Math.min(3, i - 4))) : s));

  return Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.map(finish)]));
}

const WEAPON_CLIPS = {
  skill_cast: { fps: 12, loop: false, facings: F3, frames: 8, events: { 4: 'release' } },
  hurt_hammer: { fps: 12, loop: false, facings: F3, frames: 2 },
  hurt_gun: { fps: 12, loop: false, facings: F3, frames: 2 },
  idle_gun: { fps: 12, loop: true, facings: F3, frames: 4 },
  run_gun: { fps: 12, loop: true, facings: F3, frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_gun: { fps: 14, loop: false, facings: F3, frames: 4, events: { 1: 'hit' } },
  skill_gun: { fps: 12, loop: false, facings: F3, frames: 8, events: { 4: 'release' } },
};

export function writeBeastmaster(atlas, all) {
  const dir = join(ART, 'sprites', atlas), clips = { ...G_CLIPS, ...WEAPON_CLIPS };
  rmSync(dir, { recursive: true, force: true });
  let n = 0;
  for (const [c, v] of Object.entries(clips)) for (const f of v.facings) {
    const list = all[`${c}_${f}`];
    if (list?.length !== v.frames) throw new Error(`${c}_${f}: ${list?.length} khung, cần ${v.frames}`);
    mkdirSync(join(dir, `${c}_${f}`), { recursive: true });
    list.forEach((s, i) => { writeFileSync(join(dir, `${c}_${f}`, `${String(i).padStart(2, '0')}.svg`), s); n++; });
  }
  writeFileSync(join(ART, 'spec', `${atlas}.json`), JSON.stringify({ atlas, bundle: 'core', clips }, null, 2) + '\n');
  console.log(`✓ ${atlas}: ${n} khung SVG → art/sprites/${atlas}/`);
}
