// Rig Người Gọi Thú (hệ Sinh Vật, bộ "Bạn Thú Giáp") · K-251231-784 (Dom) · hình GỐC cho nghề ở 0.9.8, dùng trước ở màn chào.
// Chạy: node art/src/summoner_rig.mjs → art/src/summoner/<clip>/NN.svg (CHỈ hướng ngang; CHƯA có spec, CHƯA vào atlas).
//
// Cách dựng: cùng đường của Sát Thủ / Dược Sĩ (khung xương + tư thế rig Hộ vệ, KHÔNG sửa guardian_rig.mjs), ghi đè bộ phận theo id.
//  - Dáng: mũ giáp đầu sói góc cạnh (mõm nhô ra trước, tai vuốt ngược, mắt neon) + cổ lông nhọn + đuôi giáp nhiều đốt + găng vuốt.
//  - Vũ khí: Còi Thú hổ phách hình sừng (thay kiếm). Hướng ngang: còi ở tay GẦN để thổi trước mặt, găng vuốt ở tay xa.
//  - Màu: hổ phách #FFC857 (neon) trên giáp đồng nâu, lông kem #FFF1D6. Dấu nghề: vết chân ba vuốt (góc cạnh).
// Việc 0.9.8: vẽ thêm gF-* / gB-* (mặt trước, lưng), Trượng Bạn Thú, đủ clip theo spec của Dược Sĩ.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGuardian } from './guardian_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ART = resolve(HERE, '..');
const OUT = join(HERE, 'summoner');
const TMP = 'zz784_summoner'; // atlas tạm: buildGuardian luôn ghi vào art/sprites + art/spec, xoá ngay sau khi lấy khung
const INK = '#14122B';
export const C = { main: '#C47A22', shade: '#8E4F18', light: '#E8A43A', dk: '#2C1F2B', dk2: '#46303A', ne: '#FFC857', neW: '#FFF6DC', fur: '#FFF1D6', furD: '#D9BE93', steel: '#A79C96', skin: '#D99F74', hair: '#F3E3C4', hairD: '#C9AE84' };

export const g = (id, body, sw = 3) => `<g id="${id}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round">${body}</g>`;
/** Dấu nghề: đệm chân góc cạnh + ba vuốt nhọn. */
export const claw = (x, y, s, fill = C.ne) =>
  `<g transform="translate(${x},${y}) scale(${s})" fill="${fill}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"><path d="M-4 5 L-3 0.5 L0 -1 L3 0.5 L4 5 L0 3.6 Z"/><path d="M-5.6 0 L-6 -4 L-3.4 -1.4 Z"/><path d="M-1.6 -2.6 L0 -8 L1.6 -2.6 Z"/><path d="M5.6 0 L6 -4 L3.4 -1.4 Z"/></g>`;

const thigh = (m) => `<path d="M-7 -3 L7 -3 L6.5 25 L-6.5 25 Z" fill="${C.dk}"/><path d="M-6 1 L8 0 L8.5 12 L1 18 L-5 13 Z" fill="${m}" stroke-width="2.5"/>`;
const shin = (m, k) =>
  `<path d="M-6.5 0 L7 0 L7.5 23 L-7 23 Z" fill="${C.dk2}"/><path d="M-4 -5 L8 -4 L10 6 L8 19 L0 16 L-4 6 Z" fill="${m}" stroke-width="2.5"/><path d="M0 4 L8 2" stroke="${C.ne}" stroke-width="2.2"/><path d="M-9 14 L-5 17 L-2 13 L1 18 L5 14 L9 18 L8 23 L-8 23 Z" fill="${k}" stroke-width="2"/>`;
const foot = (m) =>
  `<path d="M-8 -3 L7 -3 L14 2 L14 8 L-9 8 Z" fill="${m}"/><path d="M8 8 L10 1.5 L20 8 Z" fill="${C.fur}" stroke-width="2"/><path d="M-9 5 L9 5 L9 8 L-9 8 Z" fill="${C.dk}" stroke-width="2"/>`;

const TORSO = 'M-13 -44 L9 -46 L18 -36 L16 -21 L10 -8 L11 4 L-11 4 L-12 -8 L-16 -27 Z';
const TAIL = 'M-8 -8 L-26 -4 L-42 -12 L-52 -30 L-50 -52 L-40 -34 L-30 -24 L-12 -20 Z';
const torso =
  // Đuôi giáp: 3 đốt đồng + chóp kem nhọn vểnh lên.
  `<path d="${TAIL}" fill="${C.main}"/><path d="M-8 -8 L-26 -4 L-42 -12 L-36 -14 L-24 -11 L-10 -13 Z" fill="${C.shade}" stroke="none"/><path d="M-42 -12 L-52 -30 L-50 -52 L-40 -34 Z" fill="${C.fur}"/><path d="M-22 -22 L-25 -4 M-32 -25 L-37 -9" stroke-width="2.2"/><path d="M-27.5 -20 L-31 -9" stroke="${C.ne}" stroke-width="2.4"/>` +
  // Áo choàng ngắn rách chéo.
  `<path d="M-6 -45 L-22 -34 L-31 -6 L-24 -9 L-23 5 L-15 -3 L-9 6 L-6 -10 Z" fill="${C.dk2}"/><path d="M-20 -28 L-26 -10" stroke="${C.ne}" stroke-width="1.8"/>` +
  `<path d="M-5 -49 L5 -49 L5 -42 L-5 -42 Z" fill="${C.dk}"/><path d="${TORSO}" fill="${C.main}"/><path d="M-12 -43 L-3 -44 L-5 -9 L-10 3 L-11 -8 L-15 -27 Z" fill="${C.shade}" stroke="none"/><path d="${TORSO}" fill="none"/>` +
  `<path d="M1 -38 L17 -37 L15 -20 L6 -16 L0 -24 Z" fill="${C.dk}" stroke-width="2.2"/>` +
  `<path d="M-12 -16 L11 -18 M-11 -11 L10 -12" stroke="${C.dk}" stroke-width="2.2"/><path d="M-12 -7 L11 -7 L11 3 L-12 3 Z" fill="${C.dk}" stroke-width="2.5"/><path d="M3 -8 L10 -8 L8 4 L3 2 Z" fill="${C.ne}" stroke-width="2"/>` +
  // Cổ lông: gai kem nhọn quanh vai.
  `<path d="M-3 -50 L-16 -48 L-13 -44 L-24 -39 L-15 -37 L-19 -28 L-9 -33 L-5 -25 L0 -33 L7 -27 L9 -35 L18 -33 L13 -40 L19 -45 L9 -46 L8 -50 Z" fill="${C.fur}"/><path d="M-13 -40 L-15 -34 M-4 -36 L-5 -30 M6 -37 L7 -32" stroke="${C.furD}" stroke-width="2"/>`;

// Mũ giáp đầu sói: sọ góc cạnh, mõm trên nhô khỏi mặt, răng nanh, tai vuốt ngược; mặt người nằm trong bóng mõm.
const SK = 'M-19 -24 L-14 -39 L-2 -46 L12 -42 L22 -34 L37 -27 L38 -21 L31 -19 L7 -22 L4 -3 L-10 -1 L-19 -10 Z';
const head =
  `<path d="M-2 -42 L-13 -68 L9 -44 Z" fill="${C.shade}"/>` +
  `<path d="M3 -23 L22 -22 L24 -11 L20 -8 L18 0 L10 4 L2 1 Z" fill="${C.skin}" stroke-width="2.5"/><path d="M4 -22 L22 -21.5 L22.6 -18 L4 -17 Z" fill="${C.dk}" stroke="none" opacity="0.55"/><path d="M10 -17.5 L21 -15.5" stroke-width="2.6"/><path d="M13 -13.4 L20.5 -13" stroke="#FFFFFF" stroke-width="3.4"/><path d="M17.6 -14.6 L17.6 -11.6" stroke-width="2.4"/><path d="M14 -4 L19.5 -4.6" stroke-width="1.8"/><path d="M5 -13 L10 -11 M5 -9.5 L9 -8" stroke="${C.ne}" stroke-width="2"/>` +
  `<path d="${SK}" fill="${C.main}"/><path d="M-18 -24 L-13 -38 L-6 -42 L-5 -20 L-3 -2 L-10 -1 L-18 -10 Z" fill="${C.shade}" stroke="none"/><path d="M12 -42 L22 -34 L37 -27 L30 -26 L16 -30 L4 -38 Z" fill="${C.light}" stroke="none"/><path d="${SK}" fill="none"/>` +
  `<path d="M24.5 -20 L27 -12 L30 -19.4 Z" fill="${C.fur}" stroke-width="2"/><path d="M33 -28.6 L38 -26.5 L38 -22 L33 -24 Z" fill="${C.dk}" stroke-width="1.6"/>` +
  `<path d="M-14 -36 L-32 -61 L0 -44 L-5 -36 Z" fill="${C.main}"/><path d="M-14 -40 L-24 -53 L-5 -43 Z" fill="${C.dk}" stroke-width="2"/>` +
  `<path d="M-15 -15 L-4 -22 L1 -14 L-3 -5 L-13 -5 Z" fill="${C.dk}" stroke-width="2.4"/><path d="M-10 -12 L-3 -15" stroke="${C.ne}" stroke-width="2.4"/>`;
const headFx = `<path d="M6 -33 L20 -28 L17 -24.5 L8 -27 Z" fill="${C.ne}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M6 -33 L20 -28 L17 -24.5 L8 -27 Z" fill="${C.ne}" opacity="0.6" filter="url(#gmA-blur)"/><path d="M12 -29.6 L18 -27.4 L14 -26.6 Z" fill="#FFFFFF"/>`;

// Còi Thú: gốc = bàn tay; miệng thổi bên trái, sừng cong ra trước rồi vểnh lên, loe có vành neon.
const HORN = 'M-13 -3.6 L-4 -5.5 Q14 -5 21 -17 Q25 -25 24 -36 L42 -34 Q43 -14 32 -1 Q20 11 -3 6.5 L-13 3.4 Z';
const horn =
  `<g id="gmA-sword"><path d="${HORN}" fill="${C.ne}" opacity="0.5" filter="url(#gmA-blur)"/><g stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"><path d="${HORN}" fill="${C.ne}"/><path d="M-3 6.5 Q20 11 32 -1 Q43 -14 42 -34 L36 -34.6 Q36 -14 26 -4 Q16 4 -4 2 Z" fill="#D98A22" stroke="none"/><path d="${HORN}" fill="none"/>` +
  `<path d="M7 -6 L11 7.5 L16 6.5 L12.5 -8 Z M20 -15 L32 -1 L35.5 -5.5 L23 -20 Z" fill="${C.dk}" stroke-width="2"/><path d="M21 -41 L45 -38.4 L44 -32 L21.4 -34.6 Z" fill="${C.fur}"/><path d="M-17 -3.4 L-11 -4.4 L-11 4 L-17 3 Z" fill="${C.dk}" stroke-width="2.2"/></g><path d="M1 -2.6 Q15 -3 22.5 -14" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.85"/></g>`;
// Găng vuốt (tay xa, thay khiên): 3 lưỡi vuốt kem cong.
const claws = g('gmA-shield', `<path d="M-6 -7 L6 -7 L8 5 L-6 6 Z" fill="${C.shade}"/><path d="M5 -7 L22 -9 L7 -2 Z M6 -2 L25 0 L7 3 Z M5 3 L20 9 L4 7 Z" fill="${C.fur}" stroke-width="2"/>`, 2.5);

export const DEFS = {
  'gmA-thigh-n': g('gmA-thigh-n', thigh(C.main)), 'gmA-thigh-f': g('gmA-thigh-f', thigh(C.shade)),
  'gmA-shin-n': g('gmA-shin-n', shin(C.main, C.fur)), 'gmA-shin-f': g('gmA-shin-f', shin(C.shade, C.furD)),
  'gmA-foot-n': g('gmA-foot-n', foot(C.main)), 'gmA-foot-f': g('gmA-foot-f', foot(C.shade)),
  'gmA-uarm-n': g('gmA-uarm-n', `<path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="${C.dk2}"/>`),
  'gmA-uarm-f': g('gmA-uarm-f', `<path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="${C.dk}"/>`),
  'gmA-farm-n': g('gmA-farm-n', `<path d="M-5.5 -2 L5.5 -2 L7 13 L-7 13 Z" fill="${C.main}"/><path d="M-6 7 L6 7" stroke="${C.ne}" stroke-width="2.4"/>`),
  'gmA-farm-f': g('gmA-farm-f', `<path d="M-5.5 -2 L5.5 -2 L7 13 L-7 13 Z" fill="${C.shade}"/>`),
  'gmA-fist-n': g('gmA-fist-n', `<path d="M-6 -5 L6 -5 L7 4 L3 7 L-6 6 Z" fill="${C.dk}"/><path d="M-3 -1 L5 -1" stroke="${C.ne}" stroke-width="1.6"/>`, 2.5),
  'gmA-fist-f': g('gmA-fist-f', `<path d="M-6 -5 L6 -5 L7 4 L3 7 L-6 6 Z" fill="${C.dk}"/>`, 2.5),
  'gmA-pad-n': g('gmA-pad-n', `<path d="M-13 1 L-15 -12 L-6 -8 L0 -14 L4 -8 L12 -7 L11 4 L-7 9 Z" fill="${C.light}"/><path d="M-9 -1 L8 -3" stroke="${C.fur}" stroke-width="2"/>`),
  'gmA-pad-f': g('gmA-pad-f', `<path d="M-10 -6 L8 -8 L12 4 L-8 9 Z" fill="${C.shade}"/>`),
  'gmA-torso': g('gmA-torso', torso),
  'gmA-head': `<g id="gmA-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${head}</g>${headFx}</g>`,
  'gmA-corehex': claw(0, 2, 1.05).replace('<g ', '<g id="gmA-corehex" ').replace(/transform="[^"]*" /, ''),
  'gmA-sword': horn,
  'gmA-shield': claws,
  // Bím tóc kem dài buộc vòng đồng (xương phụ, trễ 1 khung như Hộ vệ nữ).
  'gfA-sec': g('gfA-sec', `<path d="M4 -4 L-8 -7 L-18 2 L-22 18 L-19 34 L-25 46 L-12 40 L-9 24 L-6 12 L4 5 Z" fill="${C.hair}"/><path d="M-8 -1 L-14 6 L-17 20 L-14 34 L-12 40 L-9 24 L-6 12 L0 5 Z" fill="${C.hairD}" stroke="none"/><path d="M-22 18 L-8 19 L-9 26 L-21 26 Z" fill="${C.shade}" stroke-width="2"/>`, 2.5),
};

// ── Tư thế ngang: đổi tay của Hộ vệ nữ (tay gần cầm còi, tay xa đeo vuốt).
const L1 = 16.9, L2 = 17;
const rotTo = (dx, dy) => (Math.atan2(-dx, dy) * 180) / Math.PI;
const r1 = (n) => +n.toFixed(1);
function elbow(S, T, bend) {
  const dx0 = T[0] - S[0], dy0 = T[1] - S[1];
  const d = Math.min(Math.hypot(dx0, dy0), L1 + L2 - 0.01), n = Math.hypot(dx0, dy0) || 1;
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  return [S[0] + (a * dx0) / n - (bend * h * dy0) / n, S[1] + (a * dy0) / n + (bend * h * dx0) / n];
}
/** Đặt lại một tay: k = 'n' | 'f', T = bàn tay [x, y]. */
export function setArm(get, k, T) {
  const u = get(`uarm-${k}`), S = [u[1], u[2]], E = elbow(S, T, k === 'n' ? -1 : 1);
  u[3] = r1(rotTo(E[0] - S[0], E[1] - S[1]));
  get(`pad-${k}`)[3] = r1(u[3] / 3);
  const fr = r1(rotTo(T[0] - E[0], T[1] - E[1]));
  Object.assign(get(`farm-${k}`), { 1: r1(E[0]), 2: r1(E[1]), 3: fr });
  Object.assign(get(`fist-${k}`), { 1: T[0], 2: T[1], 3: fr });
}
/** near = [x, y, góc còi], far = [x, y, góc vuốt]; o = tư thế thân { torso, head }. */
export function pose(src, near, far, o = {}) {
  const f = { ...src, fxBack: '', fxFront: '', ...o.fx };
  const layers = src.layers.map((l) => [...l]);
  const get = (n) => layers.find((l) => l[0] === n);
  const t = get('torso');
  if (o.torso !== undefined) t[3] = o.torso;
  if (o.head !== undefined) t[4] = o.head;
  if (o.sec !== undefined) t[7] = o.sec;
  setArm(get, 'n', [near[0], near[1]]);
  setArm(get, 'f', [far[0], far[1]]);
  const drop = layers.filter((l) => l[0] !== 'sword' && l[0] !== 'shield');
  const at = (n) => drop.findIndex((l) => l[0] === n);
  drop.splice(at('fist-f') + 1, 0, ['shield', far[0] + 1, far[1] + 1, far[2]]);
  drop.splice(at('fist-n'), 0, ['sword', near[0], near[1], near[2]]);
  return { ...f, layers: drop };
}
/** Sóng còi: cung hổ phách toả từ miệng loe (hướng lên-trước). k = 0..1. */
const wave = (k, o = 1) =>
  [0, 1, 2].map((i) => {
    const r = 13 + i * 8 + k * 5, w = 0.62, c0 = -1.36, a0 = c0 - w, a1 = c0 + w, x = 66, y = -134;
    const p = (a) => `${r1(x + Math.cos(a) * r)} ${r1(y + Math.sin(a) * r)}`;
    return `<path d="M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round" opacity="${(o * (0.8 - i * 0.2)).toFixed(2)}"/><path d="M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}" fill="none" stroke="${i ? C.ne : C.neW}" stroke-width="3" stroke-linecap="round" opacity="${(o * (1 - i * 0.22)).toFixed(2)}"/>`;
  }).join('');

function build() {
  const base = JSON.parse(readFileSync(join(HERE, 'guardian_f.side.json'), 'utf8'));
  const side = { ...base };
  side.idle = base.idle.map((f, i) => { const b = [0, 1, 2, 1][i]; return pose(f, [24, -74 + b * 0.6, -8 + b], [20, -60 + b * 0.5, 12], { sec: -12 + b * 3 }); });
  side.run = base.run.map((f, i) => { const s = Math.sin((i / 8) * Math.PI * 2); return pose(f, [r1(22 + s * 5), r1(-74 + (f.lift ?? 0) * 0), -6], [r1(16 - s * 12), -66, 18]); });
  const A = base.idle;
  // Thổi còi (6 khung, khung 2 = ra đòn): hạ → đưa lên → thổi ×3 → hạ.
  side.attack_sword = [
    pose(A[1], [20, -80, -2], [12, -62, 20], { torso: 0, head: 2, sec: -10 }),
    pose(A[2], [27, -92, 4], [6, -66, 30], { torso: -5, head: -4, sec: -10 }),
    pose(A[1], [34, -101, 0], [-10, -62, 150], { torso: -3, head: -6, sec: -10, fx: { fxFront: wave(0) } }),
    pose(A[1], [34, -101, -2], [-13, -63, 158], { torso: -3, head: -7, sec: -10, fx: { fxFront: wave(0.6, 0.9) } }),
    pose(A[2], [34, -100, 0], [-10, -62, 150], { torso: -2, head: -5, sec: -10, fx: { fxFront: wave(1.2, 0.5) } }),
    pose(A[1], [26, -84, -4], [12, -62, 20], { torso: 2, head: 0, sec: -10 }),
  ];
  buildGuardian({ atlas: TMP, side, defs: DEFS });
  rmSync(OUT, { recursive: true, force: true });
  let n = 0;
  for (const [from, to] of [['idle_side', 'idle_side'], ['run_side', 'run_side'], ['attack_sword_side', 'attack_horn_side']]) {
    mkdirSync(join(OUT, to), { recursive: true });
    for (const f of readdirSync(join(ART, 'sprites', TMP, from)).sort()) {
      // Quầng lõi ngực của Hộ vệ (lam) → hổ phách.
      writeFileSync(join(OUT, to, f), readFileSync(join(ART, 'sprites', TMP, from, f), 'utf8').replace(/#2DE2FF/gi, C.ne));
      n++;
    }
  }
  rmSync(join(ART, 'sprites', TMP), { recursive: true, force: true });
  rmSync(join(ART, 'spec', `${TMP}.json`), { force: true });
  console.log(`✓ Người Gọi Thú: ${n} khung SVG → art/src/summoner/ (chưa vào atlas)`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) build(); // beastmaster_rig.mjs dùng lại bộ phận ngang
