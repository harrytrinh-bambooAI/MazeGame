// Vùng 4 · Thành Cổ Bánh Răng: phòng xoay (Docs/product/M4-REGIONS.md mục 4).
// Đĩa 3 × 3 ô vành răng đồng; mỗi lần gạt cần (E) xoay 90° theo chiều kim đồng hồ trong 1 s; nút lime đặt lại về trạng thái đầu.
// Người/quái đứng trên đĩa xoay cùng (vị trí quay quanh tâm đĩa), không bao giờ kẹt tường; ai bước lên đĩa giữa lúc xoay
// mà cuối cùng nằm trong ô đặc thì bị đẩy ra ô trống gần nhất.
// Điểm sinh: `rroom` (tâm đĩa; data.room, data.mask = 9 bit ô trống ở trạng thái đầu, data.chest = rương sau đĩa),
// `rlever` (data.room; cần có data.opens = nhóm cho validator), `rreset` (data.room), `rgate` (chỉ để validator — ô đĩa đang đóng).
import { Grid, Tile, type Vec } from '../grid';
import type { Hero } from '../hero';
import type { Spawn } from '../level';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const ROTROOM_ID = 'rotroom';
/** Thời gian xoay 90° (ms). */
export const ROT_MS = 1000;

/** Quay độ lệch (dx,dy) 90° theo chiều kim đồng hồ trên màn hình (y hướng xuống). */
export const rotCW = (dx: number, dy: number): [number, number] => [-dy, dx];
const bit = (dx: number, dy: number) => (dy + 1) * 3 + (dx + 1);

/** Ô (dx,dy) quanh tâm có trống không khi đĩa đã xoay `rot` nấc (theo chiều kim đồng hồ) từ trạng thái đầu. */
export function rotOpen(mask: number, rot: number, dx: number, dy: number): boolean {
  let x = dx;
  let y = dy;
  // Quay ngược về trạng thái đầu: ngược chiều kim đồng hồ (x,y) → (y,−x).
  for (let i = 0; i < ((rot % 4) + 4) % 4; i++) [x, y] = [y, -x];
  return ((mask >> bit(x, y)) & 1) === 1;
}

interface Carried {
  /** Vị trí hiện tại (đọc lại mỗi lần — world có thể thay hẳn object pos). */
  pos: () => Vec;
  radius: number;
  start: Vec;
}

export interface RotRoom {
  id: string;
  spawn: Spawn;
  cx: number;
  cy: number;
  /** 9 bit ô trống ở trạng thái đầu (bit (dy+1)*3+(dx+1)). */
  mask: number;
  /** Số nấc đã xoay (0–3) so với trạng thái đầu. */
  rot: number;
  levers: Spawn[];
  resets: Spawn[];
  chestId?: string;
  /** Rương sau đĩa đang tới được từ cần gạt chính. */
  open: boolean;
  turn: { delta: number; t0: number; carried: Carried[] } | null;
}

export interface RotRoomInstance extends MechanismInstance {
  rooms: RotRoom[];
  /** Góc hiện tại (rad, chiều kim đồng hồ) để vẽ — tính cả lúc đang xoay. */
  angle(room: RotRoom, time: number): number;
}

registerMechanism({
  id: ROTROOM_ID,
  kinds: ['rroom', 'rlever', 'rreset', 'rgate'],
  create(w: World, spawns): RotRoomInstance {
    const roomSpawns = spawns.filter((s) => s.kind === 'rroom');
    const rooms: RotRoom[] = roomSpawns.map((s) => ({
      id: String(s.data?.room ?? s.id),
      spawn: s,
      cx: s.tx,
      cy: s.ty,
      mask: Number(s.data?.mask ?? 0b010111010),
      rot: 0,
      levers: [],
      resets: [],
      chestId: s.data?.chest !== undefined ? String(s.data.chest) : undefined,
      open: false,
      turn: null,
    }));
    // Cần gạt / nút đặt lại thuộc phòng ghi trong data.room; thiếu thì điều khiển phòng gần nhất.
    const owner = (s: Spawn) =>
      rooms.find((r) => s.data?.room !== undefined && r.id === String(s.data.room)) ??
      [...rooms].sort((a, b) => Math.hypot(a.cx - s.tx, a.cy - s.ty) - Math.hypot(b.cx - s.tx, b.cy - s.ty))[0];
    for (const s of spawns) {
      const r = s.kind === 'rlever' || s.kind === 'rreset' ? owner(s) : undefined;
      if (r) (s.kind === 'rlever' ? r.levers : r.resets).push(s);
    }
    // Cần chính (có data.opens) đứng đầu — dùng làm gốc kiểm "đã thông".
    for (const r of rooms) r.levers.sort((a, b) => (a.data?.opens !== undefined ? 0 : 1) - (b.data?.opens !== undefined ? 0 : 1));

    const inDisc = (r: RotRoom, p: Vec) => Math.abs(Grid.tileOf(p.x) - r.cx) <= 1 && Math.abs(Grid.tileOf(p.y) - r.cy) <= 1;

    /** Rương tới được từ cần chính (BFS trong khung 9 × 9 quanh đĩa). */
    const reachable = (r: RotRoom): boolean => {
      const from = r.levers[0];
      const chest = w.chests.find((c) => c.spawn.id === r.chestId)?.spawn;
      if (!from || !chest) return false;
      const R = 4;
      const seen = new Set<number>([from.ty * w.grid.w + from.tx]);
      const q: [number, number][] = [[from.tx, from.ty]];
      for (let head = 0; head < q.length; head++) {
        const [x, y] = q[head]!;
        if (x === chest.tx && y === chest.ty) return true;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const nx = x + dx;
          const ny = y + dy;
          if (Math.abs(nx - r.cx) > R || Math.abs(ny - r.cy) > R || w.grid.isSolid(nx, ny)) continue;
          const k = ny * w.grid.w + nx;
          if (seen.has(k)) continue;
          seen.add(k);
          q.push([nx, ny]);
        }
      }
      return false;
    };

    /** Ghi trạng thái đĩa vào lưới: ô trống = nền, ô đóng = Gate (view tự vẽ khối đồng xoay cùng đĩa). */
    const apply = (r: RotRoom, notify = true) => {
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) w.grid.set(r.cx + dx, r.cy + dy, rotOpen(r.mask, r.rot, dx, dy) ? Tile.Floor : Tile.Gate);
      r.open = reachable(r);
      if (notify) w.gridChanged();
    };

    /** Đẩy vật đang nằm trong ô đặc ra tâm ô trống gần nhất (trong đĩa + viền quanh), rồi gỡ chồng lấn tường. */
    const unstick = (r: RotRoom, pos: Vec, radius: number) => {
      if (w.grid.isSolid(Grid.tileOf(pos.x), Grid.tileOf(pos.y))) {
        let best: Vec | null = null;
        let bd = Infinity;
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++) {
            const tx = r.cx + dx;
            const ty = r.cy + dy;
            if (w.grid.isSolid(tx, ty)) continue;
            const c = center({ tx, ty });
            const d = Math.hypot(c.x - pos.x, c.y - pos.y);
            if (d < bd) {
              bd = d;
              best = c;
            }
          }
        if (best) {
          pos.x = best.x;
          pos.y = best.y;
        }
      }
      w.grid.resolve(pos, radius);
    };

    const startTurn = (r: RotRoom, delta: number) => {
      if (r.turn || delta === 0) return;
      const carried: Carried[] = [];
      // Mọi bé đứng trên đĩa lúc bắt đầu xoay đều được chở (thứ tự chỗ, rồi tới quái).
      for (const h of w.heroes) if (inDisc(r, h.pos)) carried.push({ pos: () => h.pos, radius: h.radius, start: { ...h.pos } });
      for (const e of w.enemies) if (e.alive && inDisc(r, e.pos)) carried.push({ pos: () => e.pos, radius: e.radius, start: { ...e.pos } });
      r.turn = { delta, t0: w.time, carried };
      const c = center(r.spawn);
      w.emit({ type: 'bossFx', fx: 'rot_turn', x: c.x, y: c.y });
    };

    const rotateAbout = (r: RotRoom, p: Vec, ang: number): Vec => {
      const c = center(r.spawn);
      const dx = p.x - c.x;
      const dy = p.y - c.y;
      const cs = Math.cos(ang);
      const sn = Math.sin(ang);
      return { x: c.x + dx * cs - dy * sn, y: c.y + dx * sn + dy * cs };
    };

    const finishTurn = (r: RotRoom) => {
      const t = r.turn!;
      r.turn = null;
      const wasOpen = r.open;
      r.rot = (((r.rot + t.delta) % 4) + 4) % 4;
      // Vị trí cuối quay đúng k·90° (dùng phép quay nguyên để không trôi số thực).
      const c = center(r.spawn);
      for (const m of t.carried ?? []) {
        let dx = m.start.x - c.x;
        let dy = m.start.y - c.y;
        for (let i = 0; i < ((t.delta % 4) + 4) % 4; i++) [dx, dy] = rotCW(dx, dy);
        m.pos().x = c.x + dx;
        m.pos().y = c.y + dy;
      }
      apply(r);
      for (const m of t.carried ?? []) unstick(r, m.pos(), m.radius);
      // Ai không được chở mà bước lên đĩa giữa lúc xoay cũng không bị kẹt.
      for (const h of w.heroes) unstick(r, h.pos, h.radius);
      for (const e of w.enemies) if (e.alive && Math.abs(Grid.tileOf(e.pos.x) - r.cx) <= 2 && Math.abs(Grid.tileOf(e.pos.y) - r.cy) <= 2) unstick(r, e.pos, e.radius);
      if (r.open && !wasOpen) w.emit({ type: 'bossFx', fx: 'rot_open', x: c.x, y: c.y });
    };

    for (const r of rooms) apply(r, false);

    /** Cần/nút gần nhất trong tầm; nhường cho rương chưa mở nếu rương gần hơn (rương nằm cạnh cần ở ngăn sau đĩa). */
    const pick = (world: World, near: (s: Spawn) => boolean, hero: Hero): { room: RotRoom; spawn: Spawn; reset: boolean } | null => {
      const h = hero.pos;
      const d = (s: Spawn) => Math.hypot(center(s).x - h.x, center(s).y - h.y);
      let best: { room: RotRoom; spawn: Spawn; reset: boolean } | null = null;
      for (const r of rooms) {
        for (const s of r.levers) if (near(s) && (!best || d(s) < d(best.spawn))) best = { room: r, spawn: s, reset: false };
        for (const s of r.resets) if (near(s) && (!best || d(s) < d(best.spawn))) best = { room: r, spawn: s, reset: true };
      }
      if (!best) return null;
      const bd = d(best.spawn);
      if (world.chests.some((c) => !c.opened && !c.hidden && near(c.spawn) && d(c.spawn) <= bd)) return null;
      return best;
    };

    return {
      rooms,
      angle(room: RotRoom, time: number) {
        const p = room.turn ? Math.min(1, (time - room.turn.t0) / ROT_MS) : 0;
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // êm đầu–cuối
        return (room.rot + (room.turn ? room.turn.delta * e : 0)) * (Math.PI / 2);
      },
      update(world: World) {
        for (const r of rooms) {
          if (!r.turn) continue;
          const p = Math.min(1, (world.time - r.turn.t0) / ROT_MS);
          if (p >= 1) {
            finishTurn(r);
            continue;
          }
          // K-260101-46: ảnh mạng không mang danh sách người đang được chở → máy vừa lên chủ phòng giữa lúc xoay có `carried` trống.
          r.turn.carried ??= [];
          // Chở người/quái trên đĩa theo góc hiện tại (bỏ qua bước đi của họ trong lúc xoay).
          const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const ang = r.turn.delta * e * (Math.PI / 2);
          for (const m of r.turn.carried) {
            const q = rotateAbout(r, m.start, ang);
            m.pos().x = q.x;
            m.pos().y = q.y;
          }
        }
      },
      interact(world: World, near, h) {
        const p = pick(world, near, h);
        if (!p) return false;
        if (p.room.turn) return true; // đang xoay — đợi xong
        if (p.reset) {
          if (p.room.rot === 0) return true;
          startTurn(p.room, p.room.rot <= 2 ? -p.room.rot : 4 - p.room.rot);
        } else startTurn(p.room, 1);
        return true;
      },
      nearby(world: World, near, h) {
        const p = pick(world, near, h);
        return p ? { kind: p.reset ? 'rreset' : 'rlever', spawn: p.spawn } : null;
      },
      goals(world: World) {
        // Gạt tới khi rương sau đĩa thông (chỉ khi rương còn chưa mở). Mọi cần của phòng đều là đích — bot chọn cần tới được gần nhất.
        const out = [];
        for (const r of rooms) {
          if (r.open || r.turn) continue;
          const ch = world.chests.find((c) => c.spawn.id === r.chestId);
          if (!ch || ch.opened || ch.hidden) continue;
          for (const s of r.levers) out.push({ tx: s.tx, ty: s.ty, label: 'Cần gạt phòng xoay', interact: true });
        }
        return out;
      },
      softWall(tx: number, ty: number) {
        // Đĩa đang xoay: ô đĩa sắp đổi — bot coi như đi được và chờ.
        return rooms.some((r) => r.turn && Math.abs(tx - r.cx) <= 1 && Math.abs(ty - r.cy) <= 1);
      },
      snapshot: () => rooms.map((r) => [r.id, r.turn ? (((r.rot + r.turn.delta) % 4) + 4) % 4 : r.rot]),
      restore(world: World, data: unknown) {
        for (const [id, rot] of (data as [string, number][] | null) ?? []) {
          const r = rooms.find((x) => x.id === id);
          if (!r) continue;
          r.turn = null;
          r.rot = ((rot % 4) + 4) % 4;
          apply(r);
          for (const h of world.heroes) unstick(r, h.pos, h.radius);
        }
      },
    };
  },
});
