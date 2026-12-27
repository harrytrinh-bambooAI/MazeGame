// Lớp hoàn thiện Full HD cho 3 anh hùng (Bơ = ranger, Sữa = guardian, Kem = mage) · K-251227-153 · IN-53b.
// Thay bộ lọc viền cũ (ngưỡng alpha cứng slope 5 → viền răng cưa khi phóng to) bằng bộ lọc cùng id:
//  1) viền mực giữ khử răng cưa: nở alpha mềm + làm mịn 0,35;
//  2) đổ khối: bóng trong phía dưới-phải theo bóng dáng (ánh sáng trên-trái), mực tím đậm 45 %;
//  3) ánh viền sáng mảnh phía trên-trái (rim light) — chất anh hùng kim loại/giáp, không làm "dễ thương".
// Cùng id filter + cùng khung → tên khung/clip không đổi, code không đổi. Dùng: hdOutline('g-outline', INK).
const f = (n) => +n.toFixed(2);

/** Bộ lọc viền + đổ khối + ánh viền. `w` = bán kính viền (đơn vị thiết kế, trước SCALE), `rim` = màu viền ngoài. */
export function hdOutline(id, ink, { w = 1.8, rim = null, shade = '#0B0A1F', light = '#E9FDFF' } = {}) {
  const out = rim ?? ink;
  return `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">`
    // alpha ngưỡng mềm: bỏ quầng sáng mờ (như cũ) nhưng giữ dải khử răng cưa 0,4–0,73 thay vì 0,6–0,8
    + `<feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="3" intercept="-1.2"/></feComponentTransfer>`
    // lõi bên trong nét mực (co 1,7) để đổ khối / ánh viền không đè lên nét mực ngoài
    + `<feMorphology in="a" operator="erode" radius="1.7" result="ai"/>`
    // đổ khối: phần trong bóng dáng mà dịch lên-trái thì ra ngoài → mép dưới-phải
    + `<feOffset in="ai" dx="-3" dy="-3.6" result="sh0"/><feComposite in="ai" in2="sh0" operator="out" result="sh1"/>`
    + `<feGaussianBlur in="sh1" stdDeviation="0.9" result="sh2"/><feFlood flood-color="${shade}" flood-opacity="0.45"/><feComposite in2="sh2" operator="in" result="sh3"/><feComposite in="sh3" in2="ai" operator="in" result="shade"/>`
    // ánh viền: mép trên-trái
    + `<feOffset in="ai" dx="1.5" dy="1.9" result="li0"/><feComposite in="ai" in2="li0" operator="out" result="li1"/>`
    + `<feGaussianBlur in="li1" stdDeviation="0.45" result="li2"/><feFlood flood-color="${light}" flood-opacity="0.42"/><feComposite in2="li2" operator="in" result="li3"/><feComposite in="li3" in2="ai" operator="in" result="light"/>`
    // viền mực ngoài
    + `<feMorphology in="a" operator="dilate" radius="${f(w)}" result="d0"/><feGaussianBlur in="d0" stdDeviation="0.35" result="d"/><feFlood flood-color="${out}"/><feComposite in2="d" operator="in" result="o"/>`
    + `<feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="light"/></feMerge></filter>`;
}

// ── Đổ bóng mềm từng bộ phận: màu phẳng của giáp/vải → dải sáng trên → gốc → tối dưới (theo hộp bộ phận, xoay theo tay chân).
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (c, t, k) => { const a = hex(c), b = hex(t); return toHex(a.map((v, i) => v + (b[i] - v) * k)); };

/**
 * Thay `fill="#RRGGBB"` (chỉ màu thuộc `colors`) trong defs bộ phận bằng gradient sáng–tối cùng tông.
 * Màu không có trong danh sách (mực, neon, da, vàng phát sáng) giữ phẳng để nét neon vẫn rõ.
 * Trả về defs mới (gradient thêm ở đầu). `p` = tiền tố id để không trùng giữa các rig.
 */
export function hdShadeDefs(defs, colors, p = 'hd') {
  let grads = '';
  let out = defs;
  for (const c of colors) {
    const id = `${p}-${c.slice(1)}`;
    grads += `<linearGradient id="${id}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${mix(c, '#FFFFFF', 0.22)}"/><stop offset="0.45" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#0B0A1F', 0.28)}"/></linearGradient>`;
    out = out.split(`fill="${c}"`).join(`fill="url(#${id})"`);
  }
  return grads + out;
}
