// Bộ trang trí mê cung theo vùng: đổi một số cửa khóa thành khóa cơ chế (Docs/product/M4-REGIONS.md).
import { registerMazeDecorator } from './decorate';
import { Tile } from '../grid';
import { encodeRail } from '../mechanisms/minecart';

/** Mỏ Pha Lê: cửa khóa thứ 2 trở đi (xen kẽ) → cửa pha lê + công tắc (đặt ở chỗ chìa cũ, luôn ở chặng trước cửa). */
registerMazeDecorator('crystal_mine', (ctx) => {
  ctx.locks.forEach((lk, i) => {
    if (i % 2 === 0) return;
    const group = `g${i}`;
    ctx.remove(lk.door);
    ctx.remove(lk.key);
    ctx.grid.set(lk.door.tx, lk.door.ty, Tile.Wall);
    ctx.add('cdoor', lk.door.tx, lk.door.ty, { data: { blocks: group, color: 'cyan' } });
    ctx.add('cswitch', lk.key.tx, lk.key.ty, { data: { opens: group, color: 'cyan' } });
  });
});

/** Đầm Lầy Sương: rải bãi bùn và vùng sương vào ô lớn thường (không đè ô có vật). */
registerMazeDecorator('mist_swamp', (ctx) => {
  for (let c = 0; c < ctx.cols * ctx.rows; c++) {
    if (ctx.reserved.has(c)) continue;
    const roll = ctx.rng.next();
    const kind = roll < 0.22 ? 'mud' : roll < 0.4 ? 'fog' : null;
    const tiles = kind ? ctx.freeTiles(c) : [];
    if (!kind || tiles.length === 0) continue;
    const [tx, ty] = ctx.rng.pick(tiles);
    ctx.add(kind, tx, ty, { data: { r: kind === 'mud' ? 1.8 : 2.6, decor: 1 } });
    // Sương có đèn xua sương ở mép (bật E → sương bán kính 3 ô tan).
    if (kind === 'fog') {
      const edge = tiles.filter(([x, y]) => Math.abs(x - tx) + Math.abs(y - ty) >= 2 && !ctx.used.has(`${x},${y}`));
      if (edge.length) {
        const [lx, ly] = ctx.rng.pick(edge);
        ctx.add('mlamp', lx, ly, { data: { decor: 1 } });
      }
    }
  }
});

/** Thành Cổ: một phần lối nối rộng thành "tường đổi chỗ" theo nhịp (cả lối đóng/mở cùng lúc, lệch pha giữa các lối). */
registerMazeDecorator('gear_citadel', (ctx) => {
  let k = 0;
  for (const o of ctx.openings) {
    if (!ctx.rng.chance(0.3) || o.tiles.length > 4) continue;
    const phase = (k++ % 4) * 2000;
    for (const [tx, ty] of o.tiles) ctx.add('gwall', tx, ty, { data: { phase, decor: 1 } });
  }
});

/** Lâu Đài: lối nối hẹp thành cửa Nguyệt (mở khi đĩa ở pha Nguyệt); mỗi cửa có đĩa đổi pha ở CẢ HAI phía (không bao giờ kẹt). */
registerMazeDecorator('sun_moon_castle', (ctx) => {
  let k = 0;
  for (const o of ctx.openings) {
    if (!ctx.rng.chance(0.25) || o.tiles.length > 4) continue;
    const sides = [o.a, o.b].map((c) => ctx.freeTiles(c)).filter((t) => t.length > 0);
    if (sides.length < 2) continue;
    // Mọi cửa mở ở pha Nguyệt (mặc định Nhật = đóng): bấm đĩa một lần là mở hết — không bao giờ cần đổi pha nhiều lần (bot/trẻ nhỏ không bị kẹt).
    // Module vẫn hỗ trợ cửa 'sun' để làm câu đố phức tạp hơn sau này.
    const when = 'moon';
    k++;
    for (const [tx, ty] of o.tiles) ctx.add('pdoor', tx, ty, { data: { when, decor: 1 } });
    for (const t of sides) {
      const [tx, ty] = ctx.rng.pick(t);
      ctx.add('pdisk', tx, ty, { data: { decor: 1 } });
    }
  }
});

/** Bẫy chu kỳ theo vùng (đá rơi / bùn phun / búa piston / tia nắng): rải vào ô lớn thường, không đè vật, không chặn đường. */
function hazards(variant: string, rate: number) {
  return (ctx: Parameters<Parameters<typeof registerMazeDecorator>[1]>[0]) => {
    let k = 0;
    // Bẫy cách nhau ≥ 4 ô (kể cả bẫy loại khác): không bao giờ có hai vùng lệch pha che kín một lối (luôn có nhịp đi qua).
    const placed = ctx.spawns.filter((s) => s.kind === 'hazard').map((s) => [s.tx, s.ty] as const);
    for (let c = 0; c < ctx.cols * ctx.rows; c++) {
      if (ctx.reserved.has(c) || !ctx.rng.chance(Math.min(0.9, rate * ctx.hazardMul))) continue;
      const tiles = ctx.freeTiles(c).filter(([x, y]) => placed.every(([px, py]) => Math.abs(px - x) + Math.abs(py - y) >= 4 + (variant === 'minecart' ? 3 : 0)));
      if (tiles.length === 0) continue;
      const [tx, ty] = ctx.rng.pick(tiles);
      placed.push([tx, ty]);
      const data: Record<string, string | number> = { variant, phase: (k++ % 4) * 900, decor: 1 };
      if (variant === 'sunbeam' || variant === 'minecart') {
        // Tia dọc theo hướng có sàn trống (để tia nằm trên lối đi).
        const reach = variant === 'minecart' ? 4 : 2;
        const dirs = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).filter(([dx, dy]) => Array.from({ length: reach }, (_, i) => i + 1).every((i) => !ctx.grid.isSolid(tx + i * dx, ty + i * dy)));
        if (dirs.length === 0) continue;
        const [dx, dy] = ctx.rng.pick([...dirs]);
        data['dx'] = dx;
        data['dy'] = dy;
      }
      const hz = ctx.add('hazard', tx, ty, { data });
      if (variant === 'piston') {
        // Cần gạt tắt búa: ô trống cùng ô lớn, cách búa 2–3 ô (ngoài vùng đập).
        const spots = ctx.freeTiles(c).filter(([x, y]) => {
          const d = Math.abs(x - tx) + Math.abs(y - ty);
          return d >= 2 && d <= 3 && !ctx.used.has(`${x},${y}`);
        });
        if (spots.length) {
          const [lx, ly] = ctx.rng.pick(spots);
          ctx.add('hlever', lx, ly, { data: { target: hz.id, decor: 1 } });
        }
      }
    }
  };
}

/** Mỏ: đống đá chắn lối vào ngõ cụt có rương; ray thẳng trong ô lớn phía trước dẫn tới đá, giữa ray có bộ ghi rẽ sang
 *  nhánh cụt (mặc định chọn nhánh cụt). Gạt bộ ghi → đẩy xe → xe phá đá. Tối đa 2 chỗ. */
registerMazeDecorator('crystal_mine', (ctx) => {
  if (ctx.inner < 3) return;
  const cellOf = (tx: number, ty: number) => Math.floor((tx - ctx.ox(0)) / ctx.cellSize) + Math.floor((ty - ctx.oy(0)) / ctx.cellSize) * ctx.cols;
  const chestCell = (c: number) => ctx.spawns.some((s) => s.kind === 'chest' && cellOf(s.tx, s.ty) === c);
  const otherStuff = (c: number) => ctx.spawns.some((s) => s.kind !== 'chest' && s.kind !== 'enemy' && !s.data?.decor && cellOf(s.tx, s.ty) === c);
  const free = (tx: number, ty: number) => !ctx.grid.isSolid(tx, ty) && !ctx.used.has(`${tx},${ty}`);
  let n = 0;
  for (const o of ctx.openings) {
    if (n >= 2) break;
    if (o.tiles.some(([x, y]) => ctx.used.has(`${x},${y}`))) continue;
    const leaf = [o.a, o.b].find((c) => ctx.adj[c]!.size === 1 && !ctx.onMain.has(c) && !ctx.important.has(c) && chestCell(c) && !otherStuff(c));
    if (leaf === undefined) continue;
    const from = leaf === o.a ? o.b : o.a;
    if (ctx.reserved.has(from) || from === ctx.start || from === ctx.exit) continue;
    const dx = Math.sign((leaf % ctx.cols) - (from % ctx.cols));
    const dy = Math.sign(Math.floor(leaf / ctx.cols) - Math.floor(from / ctx.cols));
    const [ox, oy] = o.tiles[0]!;
    const x0 = ctx.ox(from);
    const y0 = ctx.oy(from);
    const inCell = (x: number, y: number) => x >= x0 && y >= y0 && x < x0 + ctx.inner && y < y0 + ctx.inner;
    // Ray chính: hết chiều ô lớn theo hướng tới lá, ô cuối sát đống đá.
    const main = Array.from({ length: ctx.inner }, (_, i) => [ox - dx * (ctx.inner - i), oy - dy * (ctx.inner - i)] as [number, number]);
    if (!main.every(([x, y]) => inCell(x, y) && free(x, y))) continue;
    const j = Math.floor(ctx.inner / 2);
    const [jx, jy] = main[j]!;
    // Nhánh rẽ vuông góc từ bộ ghi tới mép ô lớn; bộ ghi đặt phía đối diện (hoặc ô trống bất kỳ).
    let alt: [number, number][] = [];
    let side: [number, number] = [0, 0];
    for (const [px, py] of ctx.rng.chance(0.5) ? [[dy, dx], [-dy, -dx]] : [[-dy, -dx], [dy, dx]]) {
      const t: [number, number][] = [];
      for (let k = 1; inCell(jx + px! * k, jy + py! * k); k++) t.push([jx + px! * k, jy + py! * k]);
      if (t.length >= 1 && t.every(([x, y]) => free(x, y))) {
        alt = t;
        side = [px!, py!];
        break;
      }
    }
    if (alt.length === 0) continue;
    const rail = new Set([...main, ...alt].map(([x, y]) => `${x},${y}`));
    const spots = ctx.freeTiles(from).filter(([x, y]) => !rail.has(`${x},${y}`));
    // Xe / bộ ghi / nút đặt lại cách nhau ≥ 2 ô (Chebyshev) để phím E không bấm nhầm vật bên cạnh.
    const far = (a: readonly number[], b: readonly number[]) => Math.max(Math.abs(a[0]! - b[0]!), Math.abs(a[1]! - b[1]!)) >= 2;
    const opp = spots.find(([x, y]) => x === jx - side[0] && y === jy - side[1]);
    const sw = opp && far(opp, main[0]!) ? opp : spots.find((t) => far(t, main[0]!));
    const rs = sw && spots.find((t) => far(t, main[0]!) && far(t, sw));
    if (!sw || !rs) continue;
    const group = `mc${n++}`;
    for (const [tx, ty] of o.tiles) ctx.add('mrubble', tx, ty, { data: { blocks: group } });
    ctx.add('mcart', main[0]![0], main[0]![1], { data: { opens: group, rail: encodeRail(main), alt: encodeRail(alt), j, straight: 0 } });
    ctx.add('mswitch', sw[0], sw[1], { data: { opens: group } });
    ctx.add('mreset', rs[0], rs[1], { data: { group, decor: 1 } });
    for (const k of rail) ctx.used.add(k);
    ctx.reserved.add(from);
  }
});
registerMazeDecorator('crystal_mine', hazards('rockfall', 0.1));
registerMazeDecorator('crystal_mine', hazards('minecart', 0.08));
/** Đầm: cầu gãy chặn lối vào ngõ cụt có rương; bộ phận cầu ở một ô lớn khác cùng chặng (không sau cầu đó). Tối đa 2 cầu. */
registerMazeDecorator('mist_swamp', (ctx) => {
  const cellOf = (tx: number, ty: number) => Math.floor((tx - ctx.ox(0)) / ctx.cellSize) + Math.floor((ty - ctx.oy(0)) / ctx.cellSize) * ctx.cols;
  const chestCell = (c: number) => ctx.spawns.some((s) => s.kind === 'chest' && cellOf(s.tx, s.ty) === c);
  const otherStuff = (c: number) => ctx.spawns.some((s) => s.kind !== 'chest' && s.kind !== 'enemy' && !s.data?.decor && cellOf(s.tx, s.ty) === c);
  let n = 0;
  for (const o of ctx.openings) {
    if (n >= 2) break;
    if (o.tiles.some(([x, y]) => ctx.used.has(`${x},${y}`))) continue;
    const leaf = [o.a, o.b].find((c) => ctx.adj[c]!.size === 1 && !ctx.onMain.has(c) && !ctx.important.has(c) && chestCell(c) && !otherStuff(c));
    if (leaf === undefined) continue;
    const from = leaf === o.a ? o.b : o.a;
    // Ô đặt bộ phận: ô lớn khác, cùng chặng hoặc chặng trước, còn ô trống, không phải lá vừa chọn.
    const cands = [];
    for (let c = 0; c < ctx.cols * ctx.rows; c++) if (c !== leaf && ctx.zone[c]! <= ctx.zone[from]! && !ctx.reserved.has(c) && ctx.freeTiles(c).length > 0) cands.push(c);
    if (cands.length === 0) continue;
    const pc = ctx.rng.pick(cands);
    const group = `br${n++}`;
    for (const [tx, ty] of o.tiles) ctx.add('bgap', tx, ty, { data: { blocks: group } });
    const [px, py] = ctx.rng.pick(ctx.freeTiles(pc));
    ctx.add('bpart', px, py, { data: { opens: group } });
    ctx.reserved.add(pc);
  }
});
registerMazeDecorator('mist_swamp', hazards('geyser', 0.1));
registerMazeDecorator('gear_citadel', hazards('piston', 0.12));
/** Thành Cổ: băng chuyền 3 ô đẩy theo mũi tên (đi ngược được nhưng chậm) — đặt trong ô lớn thường. */
registerMazeDecorator('gear_citadel', (ctx) => {
  for (let c = 0; c < ctx.cols * ctx.rows; c++) {
    if (ctx.reserved.has(c) || !ctx.rng.chance(0.12) || ctx.inner < 3) continue;
    const horiz = ctx.rng.chance(0.5);
    const sign = ctx.rng.chance(0.5) ? 1 : -1;
    const x0 = ctx.ox(c);
    const y0 = ctx.oy(c);
    const mid = Math.floor(ctx.inner / 2);
    const tiles = Array.from({ length: ctx.inner }, (_, i) => (horiz ? [x0 + i, y0 + mid] : [x0 + mid, y0 + i]) as [number, number]);
    if (tiles.some(([x, y]) => ctx.grid.isSolid(x, y) || ctx.used.has(`${x},${y}`))) continue;
    for (const [x, y] of tiles) ctx.add('conveyor', x, y, { data: { dx: horiz ? sign : 0, dy: horiz ? 0 : sign, decor: 1 } });
  }
});
/** Lâu Đài: chuỗi ánh sáng chắn lối vào ngõ cụt có rương — thấu kính, gương, bộ thu đặt trong ô lớn phía trước (tối đa 2). */
registerMazeDecorator('sun_moon_castle', (ctx) => {
  const cellOf = (tx: number, ty: number) => Math.floor((tx - ctx.ox(0)) / ctx.cellSize) + Math.floor((ty - ctx.oy(0)) / ctx.cellSize) * ctx.cols;
  const chestCell = (c: number) => ctx.spawns.some((s) => s.kind === 'chest' && cellOf(s.tx, s.ty) === c);
  const otherStuff = (c: number) => ctx.spawns.some((s) => s.kind !== 'chest' && s.kind !== 'enemy' && !s.data?.decor && cellOf(s.tx, s.ty) === c);
  const free = (tx: number, ty: number) => !ctx.grid.isSolid(tx, ty) && !ctx.used.has(`${tx},${ty}`);
  let n = 0;
  for (const o of ctx.openings) {
    if (n >= 2 || ctx.inner < 3) break;
    if (o.tiles.some(([x, y]) => ctx.used.has(`${x},${y}`))) continue;
    const leaf = [o.a, o.b].find((c) => ctx.adj[c]!.size === 1 && !ctx.onMain.has(c) && !ctx.important.has(c) && chestCell(c) && !otherStuff(c));
    if (leaf === undefined) continue;
    const from = leaf === o.a ? o.b : o.a;
    if (ctx.reserved.has(from) || from === ctx.start || from === ctx.exit) continue;
    const x0 = ctx.ox(from);
    const y0 = ctx.oy(from);
    const x1 = x0 + ctx.inner - 1;
    const y1 = y0 + ctx.inner - 1;
    // Thấu kính góc trên-trái chiếu sang phải → gương góc trên-phải → bộ thu góc dưới-phải (gương ban đầu chỉ lên).
    if (![[x0, y0], [x1, y0], [x1, y1]].every(([x, y]) => free(x!, y!))) continue;
    // Đường tia phải thông: hàng trên (thấu kính → gương) và cột phải (gương → bộ thu); không có đĩa Nhật/Nguyệt sát gương.
    const row = Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y0] as const);
    const col = Array.from({ length: y1 - y0 + 1 }, (_, i) => [x1, y0 + i] as const);
    if ([...row, ...col].some(([x, y]) => ctx.grid.isSolid(x, y))) continue;
    if (ctx.spawns.some((sp) => sp.kind === 'pdisk' && Math.abs(sp.tx - x1) + Math.abs(sp.ty - y0) <= 2)) continue;
    const group = `lc${n++}`;
    for (const [tx, ty] of o.tiles) ctx.add('lgate', tx, ty, { data: { blocks: group } });
    ctx.add('lens', x0, y0, { data: { group, dir: 3, decor: 1 } });
    ctx.add('lmirror', x1, y0, { data: { opens: group, start: 2 } });
    ctx.add('receptor', x1, y1, { data: { group, decor: 1 } });
    ctx.reserved.add(from);
  }
});
registerMazeDecorator('sun_moon_castle', hazards('sunbeam', 0.12));
/** Thành Cổ: phòng xoay 3 × 3 trong ngõ cụt có rương (tối đa 2). Đĩa chữ T (luôn mở 3 cạnh), lối vào một phía,
 *  ngăn rương ở phía vuông góc; mỗi phía có cần gạt + nút lime đặt lại cạnh cần chính → đứng đâu cũng không bị nhốt. */
registerMazeDecorator('gear_citadel', (ctx) => {
  // BUG-VID-02: ô rộng hơn 5 (chơi chung 3 người: inner 6) → khung 5×5 đặt sát phía lối vào, phần dư lấp tường.
  if (ctx.inner < 5) return;
  const cellOf = (tx: number, ty: number) => Math.floor((tx - ctx.ox(0)) / ctx.cellSize) + Math.floor((ty - ctx.oy(0)) / ctx.cellSize) * ctx.cols;
  const chestOf = (c: number) => ctx.spawns.find((s) => s.kind === 'chest' && cellOf(s.tx, s.ty) === c);
  const otherStuff = (c: number) => ctx.spawns.some((s) => s.kind !== 'chest' && s.kind !== 'enemy' && cellOf(s.tx, s.ty) === c);
  let n = 0;
  for (const o of ctx.openings) {
    if (n >= 2) break;
    if (o.tiles.some(([x, y]) => ctx.used.has(`${x},${y}`))) continue;
    const leaf = [o.a, o.b].find((c) => ctx.adj[c]!.size === 1 && !ctx.onMain.has(c) && !ctx.important.has(c) && chestOf(c) && !otherStuff(c));
    if (leaf === undefined) continue;
    const chest = chestOf(leaf)!;
    const cx0 = ctx.ox(leaf);
    const cy0 = ctx.oy(leaf);
    const extra = ctx.inner - 5;
    // Khung chuẩn: lối vào ở cột u = 0 (phía Tây); quay theo phía thật của lối nối (phép quay, giữ chiều kim đồng hồ).
    const [ox0, oy0] = o.tiles[0]!;
    const side = ox0 < cx0 ? 'W' : ox0 > cx0 + ctx.inner - 1 ? 'E' : oy0 < cy0 ? 'N' : 'S';
    // Dịch khung theo phương vuông góc sao cho mọi ô lối nối nằm trong khung (inner = 5 → dịch 0, như cũ).
    const horizSide = side === 'W' || side === 'E';
    const perp = (t: readonly [number, number]) => (horizSide ? t[1] - cy0 : t[0] - cx0);
    const off = Array.from({ length: extra + 1 }, (_, i) => i).find((d) => o.tiles.every((t) => perp(t) >= d && perp(t) <= d + 4));
    if (off === undefined) continue;
    const x0 = side === 'W' ? cx0 : side === 'E' ? cx0 + extra : cx0 + off;
    const y0 = side === 'N' ? cy0 : side === 'S' ? cy0 + extra : cy0 + off;
    const T = (u: number, v: number): [number, number] =>
      side === 'W' ? [x0 + u, y0 + v] : side === 'E' ? [x0 + 4 - u, y0 + 4 - v] : side === 'N' ? [x0 + 4 - v, y0 + u] : [x0 + v, y0 + 4 - u];
    let clean = true;
    for (let v = 0; v < 5; v++)
      for (let u = 0; u < 5; u++) {
        const [x, y] = T(u, v);
        if (ctx.grid.isSolid(x, y) || (ctx.used.has(`${x},${y}`) && !(x === chest.tx && y === chest.ty))) clean = false;
      }
    // Phần dư của ô (ngoài khung) sẽ lấp tường: không được có vật nào đứng đó (trừ rương, rương dời vào khung).
    const inFrame = (x: number, y: number) => x >= x0 && x <= x0 + 4 && y >= y0 && y <= y0 + 4;
    for (let y = cy0; y < cy0 + ctx.inner; y++)
      for (let x = cx0; x < cx0 + ctx.inner; x++)
        if (!inFrame(x, y) && ctx.used.has(`${x},${y}`) && !(x === chest.tx && y === chest.ty)) clean = false;
    if (!clean) continue;
    // Ngăn rương ở hàng v = vp (u = 2..4), nối với cạnh đĩa (2, vp±1). Cột u = 0 là hành lang vào, nối cạnh Tây (1,2).
    const vp = ctx.rng.chance(0.5) ? 0 : 4;
    const pocketEdge: [number, number] = [2, vp === 0 ? 1 : 3];
    const solvedClosed: [number, number] = [3, 2]; // đóng cạnh Đông → Tây + phía ngăn rương cùng mở
    const initClosed: [number, number] = ctx.rng.chance(0.5) ? [1, 2] : pocketEdge;
    const open = (u: number, v: number, closed: [number, number]) => {
      if (u < 0 || v < 0 || u > 4 || v > 4) return false;
      if (u === 0) return true;
      if (u <= 3 && v >= 1 && v <= 3) return !((u !== 2 && v !== 2) || (u === closed[0] && v === closed[1]));
      return v === vp && u >= 2;
    };
    // BFS kiểm: trạng thái giải được tới rương; trạng thái đầu thì chưa (có ý nghĩa gạt).
    const reach = (closed: [number, number]) => {
      const seen = new Set(['0,2']);
      const q: [number, number][] = [[0, 2]];
      for (let h = 0; h < q.length; h++) {
        const [u, v] = q[h]!;
        for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const k = `${u + du},${v + dv}`;
          if (!seen.has(k) && open(u + du, v + dv, closed)) {
            seen.add(k);
            q.push([u + du, v + dv]);
          }
        }
      }
      return seen.has(`4,${vp}`);
    };
    if (!reach(solvedClosed) || reach(initClosed)) continue;
    for (let v = 0; v < 5; v++)
      for (let u = 0; u < 5; u++) {
        const [x, y] = T(u, v);
        if (!open(u, v, initClosed)) ctx.grid.set(x, y, Tile.Wall);
      }
    for (let y = cy0; y < cy0 + ctx.inner; y++)
      for (let x = cx0; x < cx0 + ctx.inner; x++) if (!inFrame(x, y)) ctx.grid.set(x, y, Tile.Wall);
    const [cx, cy] = T(2, 2);
    let mask = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!ctx.grid.isSolid(cx + dx, cy + dy)) mask |= 1 << ((dy + 1) * 3 + (dx + 1));
    // Rương dời vào ngăn sau đĩa.
    ctx.used.delete(`${chest.tx},${chest.ty}`);
    [chest.tx, chest.ty] = T(4, vp);
    ctx.used.add(`${chest.tx},${chest.ty}`);
    const room = `rr${n++}`;
    const group = `rot_${room}`;
    ctx.add('rroom', cx, cy, { data: { room, mask, chest: chest.id, decor: 1 } });
    ctx.add('rlever', ...T(0, 2), { data: { room, opens: group } });
    ctx.add('rlever', ...T(2, vp), { data: { room, decor: 1 } });
    ctx.add('rreset', ...T(0, 4 - vp), { data: { room, decor: 1 } });
    ctx.add('rgate', ...T(initClosed[0], initClosed[1]), { data: { room, blocks: group } });
    ctx.reserved.add(leaf);
  }
});
/** Lâu Đài: đường nhiều lớp — cầu tầng trên (5 ô, chật thì 3 ô) vắt qua tường giữa hai ô lớn KHÔNG nối nhau, cùng chặng,
 *  cầu thang ở hai đầu (mechanisms/layers.ts). Tầng dưới giữ nguyên → cầu chỉ là lối tắt, không bao giờ bắt buộc, không
 *  vượt cửa khóa (cùng chặng), không vào ngõ cụt đang chắn bởi cơ chế. Ưu tiên lối tắt vào ngõ cụt có rương. Tối đa 3 cầu. */
registerMazeDecorator('sun_moon_castle', (ctx) => {
  if (ctx.inner < 3) return;
  const cellOf = (tx: number, ty: number) => Math.floor((tx - ctx.ox(0)) / ctx.cellSize) + Math.floor((ty - ctx.oy(0)) / ctx.cellSize) * ctx.cols;
  const plain = new Set(['chest', 'enemy', 'key', 'safe', 'hero', 'exit', 'light', 'cage', 'clue', 'treasure', 'supply', 'spike', 'hazard', 'pdisk', 'pdoor']);
  const busy = (c: number) => ctx.spawns.some((s) => !plain.has(s.kind) && cellOf(s.tx, s.ty) === c);
  const blockTiles = new Set(ctx.spawns.filter((s) => s.data?.blocks !== undefined).map((s) => `${s.tx},${s.ty}`));
  const gatedLeaf = (c: number) => ctx.adj[c]!.size === 1 && ctx.openings.some((o) => (o.a === c || o.b === c) && o.tiles.some(([x, y]) => blockTiles.has(`${x},${y}`)));
  const chestLeaf = (c: number) => ctx.adj[c]!.size === 1 && !ctx.onMain.has(c) && ctx.spawns.some((s) => s.kind === 'chest' && cellOf(s.tx, s.ty) === c);
  const hazards = ctx.spawns.filter((s) => s.kind === 'hazard');
  const ok = (c: number) => c !== ctx.start && c !== ctx.exit && !busy(c) && !gatedLeaf(c);
  const cands: { a: number; b: number; horiz: boolean; score: number }[] = [];
  for (let a = 0; a < ctx.cols * ctx.rows; a++) {
    for (const horiz of [true, false]) {
      if (horiz ? a % ctx.cols === ctx.cols - 1 : a + ctx.cols >= ctx.cols * ctx.rows) continue;
      const b = horiz ? a + 1 : a + ctx.cols;
      if (ctx.adj[a]!.has(b) || ctx.zone[a] !== ctx.zone[b] || !ok(a) || !ok(b)) continue;
      cands.push({ a, b, horiz, score: (chestLeaf(a) || chestLeaf(b) ? 1 : 0) + ctx.rng.next() * 0.5 });
    }
  }
  cands.sort((p, q) => q.score - p.score);
  const taken = new Set<number>();
  let n = 0;
  for (const { a, b, horiz } of cands) {
    if (n >= 3) break;
    if (taken.has(a) || taken.has(b)) continue;
    const wallX = ctx.ox(a) + ctx.inner;
    const wallY = ctx.oy(a) + ctx.inner;
    let path: [number, number][] | null = null;
    for (const len of ctx.inner >= 4 ? [5, 3] : [3]) {
      const h = (len - 1) / 2;
      for (const k of ctx.rng.shuffle(Array.from({ length: ctx.inner }, (_, i) => i))) {
        const p = Array.from({ length: len }, (_, i) => (horiz ? [wallX + i - h, ctx.oy(a) + k] : [ctx.ox(a) + k, wallY + i - h]) as [number, number]);
        const good = p.every(([x, y], i) =>
          i === h ? ctx.grid.get(x, y) === Tile.Wall : !ctx.grid.isSolid(x, y) && !ctx.used.has(`${x},${y}`) && hazards.every((z) => Math.abs(z.tx - x) + Math.abs(z.ty - y) >= 3),
        );
        if (good) {
          path = p;
          break;
        }
      }
      if (path) break;
    }
    if (!path) continue;
    const id = `lb${n++}`;
    const enc = encodeRail(path);
    ctx.add('lstair', path[0]![0], path[0]![1], { data: { bridge: id, path: enc, decor: 1 } });
    ctx.add('lstair', path[path.length - 1]![0], path[path.length - 1]![1], { data: { bridge: id, path: enc, decor: 1 } });
    for (const [x, y] of path) ctx.used.add(`${x},${y}`);
    taken.add(a);
    taken.add(b);
  }
});

/** Mỏ: máy khoan địa danh 3×2 ô, đúng 1 máy / nhánh lớn (US-M4MINE-07, PD-420: màu mắt + biểu tượng riêng mỗi nhánh).
 *  Chỉ trang trí (`deco`, không đặc, không chặn đường) — KHÔNG dùng rng và trả lại ô `used` để không đổi thứ tự RNG/chỗ quái
 *  (golden n=1 giữ nguyên). Nhánh = cụm ô lớn ngoài tuyến chính nối với nhau; "lớn" = ≥ DRILL_BRANCH_MIN ô (*), tối đa 4 nhánh. */
export const DRILL_BRANCH_MIN = 3;
export const DRILL_EYES = [
  { eye: 'cyan', icon: 'circle' },
  { eye: 'amber', icon: 'triangle' },
  { eye: 'lime', icon: 'square' },
  { eye: 'pink', icon: 'star' },
] as const;

/** Nhánh lớn của cây ô lớn: cụm ô ngoài tuyến chính (BFS theo `adj`), lọc cỡ ≥ min, lớn trước, tối đa `max`. Thuần (test được). */
export function bigBranches(adj: readonly Set<number>[], onMain: ReadonlySet<number>, min = DRILL_BRANCH_MIN, max = DRILL_EYES.length): number[][] {
  const seen = new Set<number>();
  const out: number[][] = [];
  for (let c = 0; c < adj.length; c++) {
    if (onMain.has(c) || seen.has(c)) continue;
    const comp: number[] = [];
    const q = [c];
    seen.add(c);
    while (q.length) {
      const x = q.shift()!;
      comp.push(x);
      for (const y of adj[x]!) if (!onMain.has(y) && !seen.has(y)) (seen.add(y), q.push(y));
    }
    if (comp.length >= min) out.push(comp);
  }
  return out.sort((a, b) => b.length - a.length || a[0]! - b[0]!).slice(0, max);
}

registerMazeDecorator('crystal_mine', (ctx) => {
  if (ctx.inner < 3) return;
  const fits = (x: number, y: number) => {
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 3; dx++) if (ctx.grid.isSolid(x + dx, y + dy) || ctx.used.has(`${x + dx},${y + dy}`)) return false;
    return true;
  };
  let k = 0;
  for (const branch of bigBranches(ctx.adj, ctx.onMain)) {
    // Ô sâu nhất trước (xa tuyến chính hơn → địa danh cuối nhánh); thứ tự xác định theo số hiệu ô.
    const order = [...branch].sort((a, b) => ctx.adj[a]!.size - ctx.adj[b]!.size || a - b);
    let spot: [number, number] | null = null;
    for (const c of order) {
      for (let y = 0; y + 2 <= ctx.inner && !spot; y++)
        for (let x = 0; x + 3 <= ctx.inner && !spot; x++) if (fits(ctx.ox(c) + x, ctx.oy(c) + y)) spot = [ctx.ox(c) + x, ctx.oy(c) + y];
      if (spot) break;
    }
    if (!spot) continue;
    const { eye, icon } = DRILL_EYES[k]!;
    ctx.add('deco', spot[0], spot[1], { data: { landmark: 'drill', branch: k, eye, icon, w: 3, h: 2, decor: 1 } });
    ctx.used.delete(`${spot[0]},${spot[1]}`); // không giữ ô: quái/bẫy sau vẫn đặt như cũ (RNG không đổi)
    k++;
  }
});

/** Đầm: cọc đèn tín hiệu cam làm địa danh dẫn đường ban đêm (US-M4SWAMP-08, M4-REGIONS §3 "cọc ở góc").
 *  Đặt ở góc ô lớn trên tuyến chính, cứ SIGNAL_EVERY ô một cọc (bắt đầu từ ô thứ 2), tối đa SIGNAL_MAX (*).
 *  Chỉ trang trí (`deco`, không đặc): KHÔNG dùng rng và trả lại ô `used` → quái/bẫy/RNG như cũ. Đăng ký CUỐI cho mist_swamp. */
export const SIGNAL_EVERY = 3;
export const SIGNAL_MAX = 6;
export { SIGNAL_RADIUS } from './decorate';

registerMazeDecorator('mist_swamp', (ctx) => {
  let k = 0;
  for (let i = 1; i < ctx.mainPath.length - 1 && k < SIGNAL_MAX; i += SIGNAL_EVERY) {
    const c = ctx.mainPath[i]!;
    const e = ctx.inner - 1;
    const corner = ([[0, 0], [e, 0], [0, e], [e, e]] as const)
      .map(([x, y]) => [ctx.ox(c) + x, ctx.oy(c) + y] as const)
      // Cọc đứng sát nước: góc còn ít nhất một cạnh là tường nước (ô gộp phòng có góc mở → bỏ qua góc đó).
      .find(([x, y]) => !ctx.grid.isSolid(x, y) && !ctx.used.has(`${x},${y}`) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => ctx.grid.isSolid(x + dx!, y + dy!)));
    if (!corner) continue;
    ctx.add('deco', corner[0], corner[1], { data: { landmark: 'signal', n: k, decor: 1 } });
    ctx.used.delete(`${corner[0]},${corner[1]}`); // không giữ ô: quái/bẫy sau vẫn đặt như cũ (RNG không đổi)
    k++;
  }
});

// ---------------------------------------------------------------- Đầm: mạng đèn mở cầu, cần gạt van (S3-c)
// Đăng ký SAU cọc đèn tín hiệu: các bộ trang trí trước giữ nguyên RNG/vị trí; chỉ thêm vật mới (và gắn `opens` cho đèn có sẵn).
// Thứ tự giành lối: đèn trụ nhiệm vụ (bắt buộc có) → mạng đèn xua sương → van.
type Ctx = Parameters<Parameters<typeof registerMazeDecorator>[1]>[0];
type Opening = Ctx['openings'][number];
const cellAt = (ctx: Ctx, tx: number, ty: number) => Math.floor((tx - ctx.ox(0)) / ctx.cellSize) + Math.floor((ty - ctx.oy(0)) / ctx.cellSize) * ctx.cols;
/** Ô lớn ngõ cụt phụ (không trên tuyến chính). */
const isLeaf = (ctx: Ctx, c: number) => ctx.adj[c]!.size === 1 && !ctx.onMain.has(c);
const free = (ctx: Ctx, o: Opening) => !o.tiles.some(([x, y]) => ctx.used.has(`${x},${y}`));
/** Lối nối thuộc vòng (chặn vĩnh viễn vẫn tới được cả hai phía). */
function onLoop(ctx: Ctx, o: Opening) {
  const seen = new Set([o.a]);
  const q = [o.a];
  while (q.length) {
    const c = q.pop()!;
    for (const nb of ctx.adj[c]!) {
      if ((c === o.a && nb === o.b) || (c === o.b && nb === o.a) || seen.has(nb)) continue;
      seen.add(nb);
      q.push(nb);
    }
  }
  return seen.has(o.b);
}
/**
 * Lối để chắn: vào ngõ cụt phụ còn trống (không việc bắt buộc) — ưu tiên ngõ có rương; `needChest` = chỉ ngõ có rương.
 * `loops` = hết ngõ cụt thì lấy lối nối thuộc vòng (chặn không cắt đường nào).
 */
function pickOpening(ctx: Ctx, needChest: boolean, loops = false) {
  const has = (c: number, f: (s: (typeof ctx.spawns)[number]) => boolean) => ctx.spawns.some((s) => cellAt(ctx, s.tx, s.ty) === c && f(s));
  const ok = (c: number) => isLeaf(ctx, c) && !ctx.important.has(c) && !has(c, (s) => s.kind !== 'chest' && s.kind !== 'enemy' && !s.data?.decor);
  const list = ctx.openings
    .filter((o) => free(ctx, o))
    .map((o) => {
      const leaf = [o.a, o.b].find((c) => ok(c));
      return leaf === undefined ? null : { o, leaf, from: leaf === o.a ? o.b : o.a, chest: has(leaf, (s) => s.kind === 'chest') };
    })
    .filter((x) => x !== null);
  const best = list.find((x) => x.chest) ?? (needChest ? undefined : list[0]);
  if (best || !loops) return best;
  const o = ctx.openings.find((x) => free(ctx, x) && onLoop(ctx, x));
  return o ? { o, leaf: o.b, from: o.a, chest: false } : undefined;
}
/**
 * Ô trống trong ô lớn c, không có vật nào (kể cả cọc trang trí không giữ ô), cách vật khác ≥ 2 ô; cách vật nhiệm vụ (đèn trụ, ga, điểm…) ≥ 3 ô:
 * bé/bot đứng sát đích (≤ 1,1 ô) bấm E không chạm cần (tầm E ~1,3 ô). Rương/cửa/lối thoát gần hơn cần thì E dành cho chúng (valve.ts).
 */
function quietTiles(ctx: Ctx, c: number) {
  const busy = ctx.spawns.filter((s) => s.kind !== 'enemy' && s.kind !== 'mud' && s.kind !== 'fog' && s.kind !== 'hazard');
  const far = (s: (typeof busy)[number]) => (s.questId ? 3 : 2);
  return ctx.freeTiles(c).filter(([x, y]) => busy.every((s) => Math.max(Math.abs(s.tx - x), Math.abs(s.ty - y)) >= far(s)));
}
const nearestTo = (tiles: [number, number][], ref: [number, number][]) =>
  [...tiles].sort((a, b) => Math.min(...ref.map(([x, y]) => Math.abs(a[0] - x) + Math.abs(a[1] - y))) - Math.min(...ref.map(([x, y]) => Math.abs(b[0] - x) + Math.abs(b[1] - y))))[0];

/** US-M4SWAMP-22 (BUG-L4-06): Thắp sáng Rất khó — đèn trụ nhiệm vụ (data.net) là mạng đèn mở cầu ánh sáng; thắp đủ thì đường mở. */
function questLightNet(ctx: Ctx) {
  const byQuest = new Map<string, (typeof ctx.spawns)[number][]>();
  for (const s of ctx.spawns) if (s.kind === 'light' && s.data?.net && s.questId) byQuest.set(s.questId, [...(byQuest.get(s.questId) ?? []), s]);
  let n = 0;
  for (const lights of byQuest.values()) {
    const pick = pickOpening(ctx, false, true);
    if (!pick) return;
    const group = `lm${n++}`;
    for (const [tx, ty] of pick.o.tiles) ctx.add('bgap', tx, ty, { data: { blocks: group, lamp: 1 } });
    for (const l of lights) l.data = { ...l.data, opens: group };
  }
}

/** US-M4SWAMP-04 (BUG-L4-01): mạng 2–3 đèn xua sương mở cầu ánh sáng vào ngõ cụt có rương. Đèn ở ô lớn không phải ngõ cụt, chặng ≤ chặng lối vào. */
export const LAMP_NET_MIN = 2;
export const LAMP_NET_MAX = 3;
function lampNet(ctx: Ctx) {
  const pick = pickOpening(ctx, true);
  if (!pick) return;
  const okCell = (c: number) => c !== pick.leaf && !isLeaf(ctx, c) && ctx.zone[c]! <= ctx.zone[pick.from]!;
  const door = pick.o.tiles[0]!;
  const dist = (s: { tx: number; ty: number }) => Math.abs(s.tx - door[0]) + Math.abs(s.ty - door[1]);
  const lamps = ctx.spawns.filter((s) => s.kind === 'mlamp' && s.data?.opens === undefined && okCell(cellAt(ctx, s.tx, s.ty))).sort((a, b) => dist(a) - dist(b)).slice(0, LAMP_NET_MAX);
  while (lamps.length < LAMP_NET_MIN) {
    const cells = [];
    for (let c = 0; c < ctx.cols * ctx.rows; c++) if (okCell(c) && !lamps.some((l) => cellAt(ctx, l.tx, l.ty) === c) && quietTiles(ctx, c).length) cells.push(c);
    if (cells.length === 0) return;
    const [tx, ty] = ctx.rng.pick(quietTiles(ctx, ctx.rng.pick(cells)));
    lamps.push(ctx.add('mlamp', tx, ty, { data: { decor: 1 } }));
  }
  const group = 'ln0';
  for (const [tx, ty] of pick.o.tiles) ctx.add('bgap', tx, ty, { data: { blocks: group, lamp: 1 } });
  for (const l of lamps) l.data = { ...l.data, opens: group };
}

/** US-M4SWAMP-07 (PD-423): cần gạt van chắn ngõ cụt có rương (hết thì lối vòng); cần ở cả hai phía cửa → không bao giờ kẹt, mọi trạng thái đều có đường ra. */
function valve(ctx: Ctx) {
  const pick = pickOpening(ctx, true, true);
  if (!pick) return;
  const outer = nearestTo(quietTiles(ctx, pick.from), pick.o.tiles);
  const inner = nearestTo(quietTiles(ctx, pick.leaf), pick.o.tiles);
  if (!outer || !inner) return;
  const group = 'vv0';
  for (const [tx, ty] of pick.o.tiles) ctx.add('vgate', tx, ty, { data: { blocks: group } });
  ctx.add('vlever', outer[0], outer[1], { data: { opens: group } });
  ctx.add('vlever', inner[0], inner[1], { data: { group, inner: 1 } });
}

registerMazeDecorator('mist_swamp', (ctx) => {
  questLightNet(ctx);
  lampNet(ctx);
  valve(ctx);
});

/** Thành Cổ (US-M4GEAR-06, AC-06-3): hộp + băng chuyền đè công tắc mở cửa ngõ cụt có rương. Cửa = lối nối vào ngõ cụt;
 *  ở ô lớn phía trước: một hàng thẳng 5 ô trống = ô hộp chờ → 3 ô băng → công tắc sàn. Bé nhấn E đẩy hộp lên băng.
 *  Tối đa 1 chỗ mỗi màn; đăng ký SAU mọi bộ trang trí Thành Cổ khác (RNG của chúng giữ nguyên). Không chặn lối chính. */
registerMazeDecorator('gear_citadel', (ctx) => {
  if (ctx.inner < 5) return;
  const cellOf = (tx: number, ty: number) => Math.floor((tx - ctx.ox(0)) / ctx.cellSize) + Math.floor((ty - ctx.oy(0)) / ctx.cellSize) * ctx.cols;
  const chestOf = (c: number) => ctx.spawns.find((s) => s.kind === 'chest' && cellOf(s.tx, s.ty) === c);
  const otherStuff = (c: number) => ctx.spawns.some((s) => s.kind !== 'chest' && s.kind !== 'enemy' && cellOf(s.tx, s.ty) === c);
  const free = (x: number, y: number) => !ctx.grid.isSolid(x, y) && !ctx.used.has(`${x},${y}`);
  for (const o of ctx.openings) {
    if (o.tiles.some(([x, y]) => ctx.used.has(`${x},${y}`))) continue;
    const leaf = [o.a, o.b].find((c) => ctx.adj[c]!.size === 1 && !ctx.onMain.has(c) && !ctx.important.has(c) && chestOf(c) && !otherStuff(c));
    if (leaf === undefined) continue;
    const front = leaf === o.a ? o.b : o.a;
    if (ctx.important.has(front) || front === ctx.start || front === ctx.exit) continue;
    // Hàng/cột thẳng 5 ô trống trong ô phía trước (không đè lối nối vào ngõ cụt).
    const lines: [number, number, number, number][] = [];
    for (let k = 0; k < ctx.inner; k++) {
      lines.push([ctx.ox(front), ctx.oy(front) + k, 1, 0], [ctx.ox(front) + k, ctx.oy(front), 0, 1]);
    }
    const okLines = lines.filter(([x, y, dx, dy]) => Array.from({ length: 5 }, (_, i) => i).every((i) => free(x + i * dx, y + i * dy)));
    if (okLines.length === 0) continue;
    const [x0, y0, ldx, ldy] = ctx.rng.pick(okLines);
    const sign = ctx.rng.chance(0.5) ? 1 : -1;
    const tiles = Array.from({ length: 5 }, (_, i) => [x0 + i * ldx, y0 + i * ldy] as [number, number]);
    if (sign < 0) tiles.reverse();
    const dx = ldx * sign;
    const dy = ldy * sign;
    const group = 'belt0';
    ctx.add('crate', tiles[0]![0], tiles[0]![1], { data: { opens: group, dx, dy } });
    for (let i = 1; i <= 3; i++) ctx.add('conveyor', tiles[i]![0], tiles[i]![1], { data: { dx, dy, decor: 1 } });
    ctx.add('bplate', tiles[4]![0], tiles[4]![1], { data: { opens: group } });
    for (const [tx, ty] of o.tiles) {
      ctx.grid.set(tx, ty, Tile.Wall);
      ctx.add('bdoor', tx, ty, { data: { blocks: group, decor: 1 } });
    }
    ctx.reserved.add(leaf);
    return;
  }
});
