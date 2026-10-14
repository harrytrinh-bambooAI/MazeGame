// Xếp hình chữ nhật vào trang atlas — thuật toán "kệ" (shelf) theo chiều cao giảm dần.
// Xác định: thứ tự sắp xếp có khóa phụ là tên, không dùng ngẫu nhiên.

/**
 * @param {{name:string,w:number,h:number}[]} items  kích thước đã gồm padding
 * @param {number} width  bề rộng trang
 * @returns {{height:number, placed: Map<string,{x:number,y:number}>}}
 */
function shelfPack(items, width) {
  const placed = new Map();
  let x = 0, y = 0, shelfH = 0;
  for (const it of items) {
    if (it.w > width) return null;
    if (x + it.w > width) {
      y += shelfH;
      x = 0;
      shelfH = 0;
    }
    placed.set(it.name, { x, y });
    x += it.w;
    if (it.h > shelfH) shelfH = it.h;
  }
  return { height: y + shelfH, placed };
}

export function sortForPacking(items) {
  return [...items].sort((a, b) => b.h - a.h || b.w - a.w || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

/**
 * Tìm bề rộng trang cho diện tích nhỏ nhất (ưu tiên gần vuông) mà không vượt maxSize.
 * @returns {{width:number,height:number,placed:Map<string,{x:number,y:number}>}|null}
 */
export function packPage(items, maxSize, step = 16) {
  if (items.length === 0) return { width: 1, height: 1, placed: new Map() };
  const sorted = sortForPacking(items);
  const minW = Math.max(...sorted.map((i) => i.w));
  let best = null;
  for (let w = Math.ceil(minW / step) * step; w <= maxSize; w += step) {
    const r = shelfPack(sorted, w);
    if (!r || r.height > maxSize) continue;
    const h = r.height;
    const area = w * h;
    const score = area + Math.abs(w - h) * 8; // phạt nhẹ trang quá dẹt
    if (!best || score < best.score) best = { score, width: w, height: h, placed: r.placed };
  }
  return best && { width: best.width, height: best.height, placed: best.placed };
}
