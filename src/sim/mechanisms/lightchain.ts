// Vùng 5 · Lâu Đài Nhật Nguyệt: chuỗi ánh sáng (Docs/product/M4-REGIONS.md mục 5): thấu kính → gương xoay → bộ thu → cửa nắng mở.
// Gương: E xoay 90° (xoay tiếp = đặt lại, không bao giờ kẹt). Tia đi thẳng tới ô chắn; trúng bộ thu → mở cửa.
// Đặt lại (US-M4CASTLE-03, PD-423): gương đã mở cửa, bấm E lần nữa → gương về hướng đầu, cửa liên kết đóng lại (ô có người
// đứng thì đóng khi người rời đi — không nhốt ai), xoay lại được ngay; không giới hạn lượt, không hồi chiêu.
// Cửa nắng = ô `lgate` (data.blocks = nhóm); gương có data.opens = nhóm (validator kiểm giải được).
import { Grid, TILE, Tile, type Vec } from '../grid';
import type { Spawn } from '../level';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const LIGHT_ID = 'lightchain';
export const LDIRS: readonly [number, number][] = [
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, 0],
];

export interface LightChain {
  group: string;
  lens: Spawn;
  mirror: Spawn;
  receptor: Spawn;
  gates: Spawn[];
  dir: number;
  open: boolean;
  /** Đường tia hiện tại (để vẽ): các điểm px. */
  path: Vec[];
  /** Ô cửa chờ đóng sau khi đặt lại (đang có người/quái đứng trên). */
  closing?: Spawn[];
}

export interface LightInstance extends MechanismInstance {
  chains: LightChain[];
}

registerMechanism({
  id: LIGHT_ID,
  kinds: ['lgate', 'lens', 'lmirror', 'receptor'],
  create(w: World, spawns): LightInstance {
    const grp = (s: Spawn) => String(s.data?.blocks ?? s.data?.opens ?? s.data?.group);
    const groups = [...new Set(spawns.map(grp))];
    const chains: LightChain[] = groups.flatMap((g) => {
      const of = (k: string) => spawns.filter((s) => s.kind === k && grp(s) === g);
      const [lens] = of('lens');
      const [mirror] = of('lmirror');
      const [receptor] = of('receptor');
      if (!lens || !mirror || !receptor) return [];
      return [{ group: g, lens, mirror, receptor, gates: of('lgate'), dir: Number(mirror.data?.start ?? 2), open: false, path: [] }];
    });
    for (const c of chains) for (const s of c.gates) w.grid.set(s.tx, s.ty, Tile.Gate);
    /** Dò tia từ ô (tx,ty) theo hướng d; trả về ô cuối (trước ô chắn) và có trúng `hit` không. */
    const ray = (tx: number, ty: number, d: [number, number], hit: Spawn | null) => {
      let x = tx;
      let y = ty;
      for (let i = 0; i < 24; i++) {
        const nx = x + d[0];
        const ny = y + d[1];
        if (w.grid.blocksSight(nx, ny)) break;
        x = nx;
        y = ny;
        if (hit && hit.tx === x && hit.ty === y) return { x, y, hit: true };
      }
      return { x, y, hit: false };
    };
    const trace = (c: LightChain): boolean => {
      const L = c.lens;
      const ld = LDIRS[Number(L.data?.dir ?? 3)]!;
      const a = ray(L.tx, L.ty, ld, c.mirror);
      c.path = [center(L)];
      if (!a.hit) {
        c.path.push(center({ tx: a.x, ty: a.y }));
        return false;
      }
      c.path.push(center(c.mirror));
      const b = ray(c.mirror.tx, c.mirror.ty, LDIRS[c.dir]!, c.receptor);
      c.path.push(center({ tx: b.x, ty: b.y }));
      return b.hit;
    };
    const open = (c: LightChain, silent = false) => {
      if (c.open) return;
      c.open = true;
      for (const s of c.gates) w.grid.set(s.tx, s.ty, Tile.Floor);
      w.gridChanged();
      if (!silent) w.emit({ type: 'bossFx', fx: 'receptor_open', x: center(c.receptor).x, y: center(c.receptor).y });
    };
    /** Ô cửa đang có bé hoặc quái chồng lên (không đóng đè lên người). */
    const occupied = (s: Spawn) => {
      const x0 = s.tx * TILE;
      const y0 = s.ty * TILE;
      const over = (p: Vec, r: number) => p.x + r > x0 && p.x - r < x0 + TILE && p.y + r > y0 && p.y - r < y0 + TILE;
      return w.heroes.some((h) => over(h.pos, h.radius)) || w.enemies.some((e) => e.alive && over(e.pos, e.radius));
    };
    const closeGates = (c: LightChain) => {
      const wait: Spawn[] = [];
      for (const s of c.closing ?? c.gates) {
        if (occupied(s)) wait.push(s);
        else w.grid.set(s.tx, s.ty, Tile.Gate);
      }
      c.closing = wait.length ? wait : undefined;
      w.gridChanged();
    };
    /** Đặt lại: gương về hướng đầu, cửa liên kết đóng lại. */
    const reset = (c: LightChain) => {
      c.dir = Number(c.mirror.data?.start ?? 2);
      c.open = false;
      c.closing = undefined;
      closeGates(c);
      trace(c);
      w.emit({ type: 'bossFx', fx: 'mirror_reset', x: center(c.mirror).x, y: center(c.mirror).y });
    };
    for (const c of chains) trace(c);
    // Gương chưa mở ưu tiên (xoay); không có thì gương đã mở cạnh bé (đặt lại).
    const mirrorNear = (near: (s: Spawn) => boolean) => chains.find((c) => !c.open && near(c.mirror)) ?? chains.find((c) => c.open && near(c.mirror));
    return {
      chains,
      interact(world: World, near) {
        const c = mirrorNear(near);
        if (!c) return false;
        if (c.open) {
          reset(c);
          return true;
        }
        c.dir = (c.dir + 1) % 4;
        world.emit({ type: 'bossFx', fx: 'mirror_turn', x: center(c.mirror).x, y: center(c.mirror).y });
        if (trace(c)) open(c);
        return true;
      },
      nearby(_world: World, near) {
        const c = mirrorNear(near);
        return c ? { kind: c.open ? 'lmreset' : 'lmirror', spawn: c.mirror } : null;
      },
      update(world: World) {
        // Tia vẽ lại khi lưới đổi (cửa khác mở…) — rẻ, vài chuỗi mỗi màn.
        if (world.tick % 30 === 0) for (const c of chains) if (!c.open) trace(c);
        for (const c of chains) if (c.closing && !c.open) closeGates(c);
      },
      goals(world: World) {
        return chains
          .filter((c) => !c.open && world.chests.some((ch) => !ch.opened && !ch.hidden && Math.hypot(ch.spawn.tx - c.gates[0]!.tx, ch.spawn.ty - c.gates[0]!.ty) <= 8))
          .map((c) => ({ tx: c.mirror.tx, ty: c.mirror.ty, label: 'Gương xoay', interact: true }));
      },
      snapshot: () => chains.map((c) => [c.group, c.dir, c.open ? 1 : 0]),
      restore(_w: World, data: unknown) {
        for (const [g, dir, o] of (data as [string, number, number][] | null) ?? []) {
          const c = chains.find((x) => x.group === g);
          if (!c) continue;
          c.dir = dir;
          trace(c);
          if (o) open(c, true);
        }
      },
    };
  },
});
void Grid;
