// Hiệu ứng chiêu hệ ÁM của Sát Thủ (0.9.6 · thẻ K-251231-558 · S96-05 phần còn thiếu) · Heather (DES-2), 31/12/2026.
// Họ hình Ám (cùng icon assassin_icons_s96.mjs): VỆT TRĂNG liềm + KHÓI CHÀM + BÓNG MỜ, màu tím ngả xanh 245° (khác tím Sét 275°).
// Bóng trong hiệu ứng: MŨ TRÙM KHÔNG TAI (đỉnh mũ nhọn một chóp, dải mặt nạ, mắt khe xếch) → anh hùng ngầu, không giống mèo.
// Mạnh dần theo mốc 10–50 (FX-PROGRESSION-094): cỡ, số mảnh, độ sáng tăng; lõi trắng nhỏ (≤ 16 %, bảng skillFx.json hệ "am").
// Hình học như lô 1/2: tâm (64,64), vùng r = 54, chân bóng y = 112. Tên clip = id chiêu kit_assassin_am_<mốc> (TẠM, khớp tên icon).
// KHÔNG sửa clip cũ: chỉ THÊM mục vào CLIPS / GEN của skills_packs.mjs. 5 clip.
import { circle, ellipse, g, poly, star, Svg } from './lib.mjs';

export const AMP = { l: '#E9E6FF', c: '#8E8BFF', m: '#4C48C4', d: '#221E66', s: '#C9D3EE', e: '#B8F1FF' };
const CX = 64, CY = 64, ZR = 54, GY = 112;
const rad = (d) => (d * Math.PI) / 180;
const ease = (t) => 1 - (1 - t) * (1 - t);

/** Mũ trùm KHÔNG TAI nhìn thẳng (đầu + vai): chóp mũ nhọn một đỉnh, dải mặt nạ, 2 mắt khe sáng. op < 1 + viền đứt = bóng mờ. */
export const hoodNoEar = (x, y, s, { fill = AMP.d, eye = AMP.e, ghost = false, op = 1 } = {}) => {
  const P = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]);
  const head = P([[-0.52, 0.05], [-0.58, -0.34], [-0.38, -0.6], [-0.06, -0.72], [0.1, -0.86], [0.2, -0.66], [0.46, -0.52], [0.58, -0.3], [0.52, 0.05], [0.36, 0.36], [0, 0.5], [-0.36, 0.36]]);
  const band = P([[-0.55, -0.18], [0.55, -0.18], [0.53, 0.12], [-0.53, 0.12]]);
  const body = P([[-0.5, 0.36], [0.5, 0.36], [0.95, 1.05], [-0.95, 1.05]]);
  const o = ghost ? { sw: 2.2, stroke: AMP.c, op: op * 0.55 } : { sw: 2.8, op };
  const dash = { sw: 1.6, stroke: AMP.l, op, extra: ' stroke-dasharray="4 3"' };
  return g(null,
    poly(body, fill, o), poly(head, fill, o),
    ghost ? poly(head, 'none', dash) : '', ghost ? poly(body, 'none', dash) : '',
    poly(band, AMP.m, { sw: 0, op }),
    poly(P([[-0.44, -0.12], [-0.07, 0.02], [-0.38, 0.07]]), eye, { sw: 0, op }),
    poly(P([[0.44, -0.12], [0.07, 0.02], [0.38, 0.07]]), eye, { sw: 0, op }));
};
/** Vệt trăng liềm: cung dày ở giữa, nhọn hai đầu. Tâm (x,y), bán kính r, từ góc a0 tới a1 (độ), dày w. */
const crescentArc = (x, y, r, a0, a1, w, fill, op = 1, sw = 2.4) => {
  const n = 14, out = [], inn = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = rad(a0 + (a1 - a0) * t), th = Math.sin(Math.PI * t) * w;
    out.push([x + Math.cos(a) * (r + th / 2), y + Math.sin(a) * (r + th / 2)]);
    inn.push([x + Math.cos(a) * (r - th / 2), y + Math.sin(a) * (r - th / 2)]);
  }
  return poly([...out, ...inn.reverse()], fill, { sw, op });
};
/** Cụm khói chàm (4 viên tròn chồng nhau). */
const puff = (x, y, s, col = AMP.m, op = 0.8) => g(null,
  ...[[-0.8, 0.2, 0.6], [0, -0.2, 0.8], [0.8, 0.15, 0.6], [0.2, 0.5, 0.5]].map(([dx, dy, r]) => circle(x + dx * s, y + dy * s, r * s, col, { sw: 1.8, stroke: AMP.d, op })));
/** Mảnh sao 4 cánh sắc (mảnh vỡ hệ Ám). */
const shard = (x, y, r, col = AMP.l, op = 1) => poly(star(x, y, r, r * 0.3, 4, -90), col, { sw: 1.2, op });
const shadowFoot = (s, rx = 16, op = 0.3) => s.add(ellipse(CX, GY, rx, rx * 0.28, '#000', { op }));

// ---------------------------------------------------------------- 10 · Hóa Bóng (tàng hình): bóng mờ tan vào khói chàm
function hideShadow(i) {
  const s = new Svg(128), t = i / 5;
  shadowFoot(s, 18, 0.3 * (1 - t));
  s.add(s.glow(CX, 70, 28 + 6 * t, AMP.m, 0.45));
  s.add(hoodNoEar(CX, 66 - 4 * t, 24, { ghost: true, fill: AMP.m, op: 1 - 0.75 * t }));
  for (const [k, dx] of [[0, -26], [1, 0], [2, 26]]) s.add(puff(CX + dx * (0.55 + 0.4 * t), 100 - 22 * t - k * 3, 7 + 4 * t, AMP.m, 0.85 - 0.4 * t));
  s.add(crescentArc(CX + 22, 30, 12, 110, 330, 6, AMP.l, 0.9 - 0.5 * t));
  return String(s);
}
// ---------------------------------------------------------------- 20 · Nhát Sau Lưng: vệt trăng liềm chém chéo + khói chàm tại chỗ biến mất
function backStab(i) {
  const s = new Svg(128), t = i / 5, sw = ease(Math.min(1, t * 1.6));
  s.add(s.glow(CX, CY, 40, AMP.c, 0.4 * (1 - 0.5 * t)));
  s.add(puff(24, 96, 10 + 4 * t, AMP.d, 0.8 - 0.6 * t));
  const a1 = -150 + 220 * sw;
  if (a1 > -140) s.add(crescentArc(CX, CY, 40, -150, a1, 16, AMP.c, 1 - 0.6 * Math.max(0, t - 0.5)), crescentArc(CX, CY, 40, -150, a1, 6, AMP.l, 1 - 0.6 * Math.max(0, t - 0.5), 0));
  for (let k = 0; k < 4; k++) {
    const a = rad(-120 + k * 55), r = 46 + 14 * t;
    s.add(shard(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 5, k % 2 ? AMP.e : AMP.l, 1 - t * 0.7));
  }
  return String(s);
}
// ---------------------------------------------------------------- 30 · Bóng Đánh Theo: bóng mờ lao tới, chém vệt trăng, để lại vệt khói
function shadowFollow(i) {
  const s = new Svg(128), t = i / 6, x = 30 + 40 * ease(Math.min(1, t * 1.5));
  shadowFoot(s, 20, 0.25);
  for (let k = 0; k < 3; k++) s.add(puff(x - 18 - k * Math.min(14, (x - 27) / 2), 96 - k * 4, 7 - k, AMP.m, 0.7 - k * 0.18));
  s.add(s.glow(x, 64, 36, AMP.m, 0.4));
  s.add(hoodNoEar(x, 60, 26, { ghost: true, fill: AMP.m, op: 0.85 }));
  if (t > 0.35) {
    const u = Math.min(1, (t - 0.35) / 0.4);
    s.add(crescentArc(x + 10, 58, 36, -80, -80 + 180 * u, 15, AMP.c, 1 - 0.5 * Math.max(0, t - 0.8) * 5), crescentArc(x + 10, 58, 36, -80, -80 + 180 * u, 5, AMP.l, 0.9, 0));
  }
  for (let k = 0; k < 5; k++) s.add(shard(x + 36 + Math.cos(k) * 10 * t, 30 + k * 16, 3.5 + t * 2, k % 2 ? AMP.e : AMP.l, 0.4 + 0.6 * t));
  return String(s);
}
// ---------------------------------------------------------------- 40 · Màn Đêm: vùng khói chàm tròn r = 54, trăng liềm giữa, sao chàm
function nightVeil(i) {
  const s = new Svg(128), t = i / 7, r = ZR * (0.55 + 0.45 * ease(Math.min(1, t * 1.8)));
  s.add(circle(CX, CY, r, AMP.d, { op: 0.4 }), s.glow(CX, CY, r, AMP.c, 0.75));
  s.add(circle(CX, CY, r, 'none', { sw: 3, stroke: AMP.c, op: 0.9, dash: '10 6' }));
  for (let k = 0; k < 10; k++) {
    const a = rad(k * 36 + i * 9);
    s.add(puff(CX + Math.cos(a) * r * 0.92, CY + Math.sin(a) * r * 0.92, 7.5, k % 2 ? AMP.m : AMP.d, 0.85));
  }
  s.add(crescentArc(CX, CY, 16, 100, 350, 10, AMP.l, 0.95));
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + 30 - i * 6), rr = r * 0.6;
    s.add(shard(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr, 4 + (k % 2) * 2, k % 3 ? AMP.e : AMP.c, 0.85));
  }
  return String(s);
}
// ---------------------------------------------------------------- 50 · Phân Thân Bóng: 2 bóng giả hai bên, rồi nổ sao chàm gây choáng
function twinBurst(i) {
  const s = new Svg(128), t = i / 7;
  if (t < 0.6) {
    const u = t / 0.6, d = 14 + 22 * ease(u);
    s.add(s.glow(CX, 64, 44, AMP.m, 0.45));
    for (const sg of [-1, 1]) s.add(hoodNoEar(CX + sg * d, 62, 22, { ghost: true, fill: AMP.m, op: 0.9 }));
    s.add(puff(CX, 102, 10, AMP.d, 0.8));
  } else {
    const u = (t - 0.6) / 0.4, r = ZR * (0.6 + 0.4 * u);
    s.add(s.glow(CX, CY, r + 6, AMP.c, 0.75 * (1 - 0.4 * u)));
    s.add(poly(star(CX, CY, r, r * 0.42, 8, -90), AMP.m, { sw: 2.6, op: 1 - 0.5 * u }));
    s.add(poly(star(CX, CY, r * 0.6, r * 0.26, 8, -67.5), AMP.c, { sw: 0, op: 1 - 0.4 * u }));
    s.add(crescentArc(CX, CY, r * 0.9, -60, 200, 10, AMP.l, 0.9 - 0.5 * u));
    s.add(circle(CX, CY, 7, AMP.l, { op: 0.9 - 0.5 * u }));
    for (let k = 0; k < 8; k++) {
      const a = rad(k * 45 + 22), rr = r * (0.8 + 0.2 * u);
      s.add(shard(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr, 5, k % 2 ? AMP.e : AMP.l, 1 - 0.5 * u));
    }
    for (const sg of [-1, 1]) s.add(puff(CX + sg * 40, 100, 8 + 4 * u, AMP.d, 0.7 - 0.5 * u));
  }
  return String(s);
}

const CLIPS = {
  kit_assassin_am_10: { fps: 14, loop: false, facings: ['side'], frames: 6 },
  kit_assassin_am_20: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  kit_assassin_am_30: { fps: 14, loop: false, facings: ['side'], frames: 7 },
  kit_assassin_am_40: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  kit_assassin_am_50: { fps: 14, loop: false, facings: ['side'], frames: 8 },
};
const GEN = {
  kit_assassin_am_10: hideShadow,
  kit_assassin_am_20: backStab,
  kit_assassin_am_30: shadowFollow,
  kit_assassin_am_40: nightVeil,
  kit_assassin_am_50: twinBurst,
};

/** Thêm 5 clip hệ Ám vào bảng clip / hàm vẽ của skills_packs.mjs (không ghi đè id đã có). */
export function addSkillVfxAssassinAm(clips, gen) {
  for (const [id, c] of Object.entries(CLIPS)) {
    if (clips[id]) throw new Error(`skill_vfx_assassin_am: trùng id clip ${id}`);
    clips[id] = c;
    gen[id] = GEN[id];
  }
}
export const AM_CLIPS = CLIPS;
export const AM_GEN = GEN;
