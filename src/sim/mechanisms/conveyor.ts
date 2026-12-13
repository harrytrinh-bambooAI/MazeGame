// Vùng 4 · Thành Cổ: băng chuyền đẩy nhân vật theo mũi tên (Docs/product/M4-REGIONS.md mục 4); đi ngược được nhưng chậm.
// US-M4GEAR-06 (AC-06-3): hộp (`crate`) đứng cạnh đầu băng — bé nhấn E đẩy hộp lên băng, băng chở hộp tới công tắc sàn
// (`bplate`, data.opens = nhóm) → công tắc bị đè, cửa liên kết (`bdoor`, data.blocks = nhóm) mở. Mở là vĩnh viễn.
import { Grid, Tile, TILE, type Vec } from '../grid';
import type { Spawn } from '../level';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const CONVEYOR_ID = 'conveyor';
export const CONVEYOR_SPEED = 70;

export interface BeltCrate {
  spawn: Spawn;
  group: string;
  /** Ô hộp đi qua: ô đứng chờ → các ô băng → ô công tắc. */
  path: { tx: number; ty: number }[];
  /** Quãng đã đi (px) dọc `path` tính từ ô đứng chờ. */
  dist: number;
  state: 'idle' | 'moving' | 'done';
  pos: Vec;
}

export interface ConveyorInstance extends MechanismInstance {
  belts: Map<number, { dx: number; dy: number }>;
  crates: BeltCrate[];
  open: ReadonlySet<string>;
}

registerMechanism({
  id: CONVEYOR_ID,
  kinds: ['conveyor', 'crate', 'bplate', 'bdoor'],
  create(w: World, spawns): ConveyorInstance {
    const belts = new Map(spawns.filter((s) => s.kind === 'conveyor').map((s) => [s.ty * w.grid.w + s.tx, { dx: Number(s.data?.dx ?? 1), dy: Number(s.data?.dy ?? 0) }]));
    const plates = spawns.filter((s) => s.kind === 'bplate');
    const doors = spawns.filter((s) => s.kind === 'bdoor');
    for (const d of doors) w.grid.set(d.tx, d.ty, Tile.Wall);
    const open = new Set<string>();
    const openGroup = (g: string, world: World, silent = false) => {
      if (open.has(g)) return;
      open.add(g);
      for (const d of doors) if (String(d.data?.blocks) === g) world.grid.set(d.tx, d.ty, Tile.Floor);
      world.refreshFlow(true);
      world.vision.bakeStatic();
      if (!silent) {
        const p = plates.find((s) => String(s.data?.opens) === g);
        const c = p ? center(p) : { x: 0, y: 0 };
        world.emit({ type: 'bossFx', fx: 'plate_open', x: c.x, y: c.y });
      }
    };
    // Đường hộp: ô chờ → theo hướng băng tới hết băng → ô công tắc kế tiếp.
    const crates: BeltCrate[] = spawns
      .filter((s) => s.kind === 'crate')
      .map((s) => {
        const g = String(s.data?.opens ?? '');
        const dx = Number(s.data?.dx ?? 0);
        const dy = Number(s.data?.dy ?? 0);
        const path = [{ tx: s.tx, ty: s.ty }];
        let tx = s.tx + dx;
        let ty = s.ty + dy;
        while (belts.has(ty * w.grid.w + tx) && path.length < 16) {
          path.push({ tx, ty });
          tx += dx;
          ty += dy;
        }
        path.push({ tx, ty });
        return { spawn: s, group: g, path, dist: 0, state: 'idle' as const, pos: center(s) };
      });
    const at = (c: BeltCrate): Vec => {
      const i = Math.min(c.path.length - 1, Math.floor(c.dist / TILE));
      const a = center(c.path[i]!);
      const b = center(c.path[Math.min(c.path.length - 1, i + 1)]!);
      const f = c.dist / TILE - i;
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    };
    const land = (c: BeltCrate, world: World, silent = false) => {
      c.state = 'done';
      c.dist = (c.path.length - 1) * TILE;
      c.pos = at(c);
      openGroup(c.group, world, silent);
    };
    const pick = (near: (s: Spawn) => boolean) => crates.find((c) => c.state === 'idle' && near(c.spawn));
    return {
      belts,
      crates,
      open,
      heroPush(world: World, h) {
        const b = belts.get(Grid.tileOf(h.pos.y) * world.grid.w + Grid.tileOf(h.pos.x));
        return b ? { x: b.dx * CONVEYOR_SPEED, y: b.dy * CONVEYOR_SPEED } : null;
      },
      interact(world: World, near) {
        const c = pick(near);
        if (!c) return false;
        c.state = 'moving';
        world.emit({ type: 'bossFx', fx: 'crate_push', x: c.pos.x, y: c.pos.y });
        return true;
      },
      nearby(_w: World, near) {
        const c = pick(near);
        return c ? { kind: 'crate', spawn: c.spawn } : null;
      },
      update(world: World, dt: number) {
        for (const c of crates) {
          if (c.state !== 'moving') continue;
          c.dist += (CONVEYOR_SPEED * dt) / 1000;
          if (c.dist >= (c.path.length - 1) * TILE) land(c, world);
          else c.pos = at(c);
        }
      },
      goals() {
        return crates.filter((c) => c.state === 'idle').map((c) => ({ tx: c.spawn.tx, ty: c.spawn.ty, label: 'Hộp trên băng chuyền', interact: true }));
      },
      snapshot: () => (crates.length ? crates.filter((c) => c.state === 'done').map((c) => c.spawn.id) : null),
      restore(world: World, data: unknown) {
        for (const id of (data as string[] | null) ?? []) {
          const c = crates.find((x) => x.spawn.id === id);
          if (c) land(c, world, true);
        }
      },
    };
  },
});
