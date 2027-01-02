// Vùng 3 · Đầm Lầy Sương: cần gạt van (US-M4SWAMP-07, M4-REGIONS §3 "Cần gạt van", PD-423).
// Cửa van `vgate` (data.blocks = nhóm) chắn lối vào ngõ cụt có rương; cần gạt `vlever` ở CẢ HAI phía cửa
// (phía ngoài data.opens = nhóm cho validator, phía trong data.group = nhóm) → bé đứng phía nào cũng gạt được, không bao giờ kẹt.
// Gạt: đèn đỏ → lime, van mở; gạt lại: về trạng thái đầu (đỏ, van đóng). KHÔNG giới hạn số lần, không hồi chiêu, không trừ gì.
// Đóng lại khi có ai đứng trong ô cửa → chờ ô trống rồi mới đóng (không nhốt/đè ai).
import { Tile } from '../grid';
import type { Spawn } from '../level';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const VALVE_ID = 'valve';

export interface Valve {
  group: string;
  gates: Spawn[];
  levers: Spawn[];
  /** true = van mở (đèn lime). */
  open: boolean;
  /** Đã gạt về đóng nhưng ô cửa còn người/quái → đóng khi ô trống. */
  pendingClose: boolean;
}

export interface ValveInstance extends MechanismInstance {
  valves: Valve[];
}

/** Màu đèn trên cần gạt (view/HUD): đỏ = đóng, lime = mở. Kèm hình núm lên/xuống để không chỉ dựa vào màu. */
export const valveLight = (v: Pick<Valve, 'open'>): 'red' | 'lime' => (v.open ? 'lime' : 'red');

registerMechanism({
  id: VALVE_ID,
  kinds: ['vgate', 'vlever'],
  create(w: World, spawns): ValveInstance {
    const grp = (s: Spawn) => String(s.data?.blocks ?? s.data?.opens ?? s.data?.group);
    const groups = [...new Set(spawns.map(grp))];
    const valves: Valve[] = groups.map((g) => ({
      group: g,
      gates: spawns.filter((s) => s.kind === 'vgate' && grp(s) === g),
      levers: spawns.filter((s) => s.kind === 'vlever' && grp(s) === g),
      open: false,
      pendingClose: false,
    }));
    for (const v of valves) for (const s of v.gates) w.grid.set(s.tx, s.ty, Tile.Gate);
    // K-260101-46: nhớ cần phía trong từ lúc dựng màn — ảnh mạng cắt `data` của cần, đọc lại ở máy khách là mất.
    const inner = new Set(spawns.filter((s) => s.kind === 'vlever' && s.data?.opens === undefined).map((s) => s.id));
    const occupied = (world: World, v: Valve) =>
      v.gates.some((s) => {
        const c = center(s);
        const hit = (p: { x: number; y: number }, r: number) => Math.abs(p.x - c.x) < 32 + r && Math.abs(p.y - c.y) < 32 + r;
        return world.heroes.some((h) => !h.removed && hit(h.pos, h.radius)) || world.enemies.some((e) => e.alive && hit(e.pos, e.radius));
      });
    const setGates = (world: World, v: Valve, tile: (typeof Tile)[keyof typeof Tile]) => {
      for (const s of v.gates) world.grid.set(s.tx, s.ty, tile);
      world.gridChanged();
    };
    const toggle = (world: World, v: Valve, at: Spawn) => {
      v.open = !v.open;
      const c = center(at);
      world.emit({ type: 'bossFx', fx: v.open ? 'valve_open' : 'valve_close', x: c.x, y: c.y });
      if (v.open) {
        v.pendingClose = false;
        setGates(world, v, Tile.Floor);
      } else if (occupied(world, v)) v.pendingClose = true;
      else setGates(world, v, Tile.Gate);
    };
    /** Cần trong tầm E — nhường phím E khi rương chưa mở / cửa khóa / lối thoát cũng trong tầm (đứng mở rương không vô tình gạt van).
     *  Cần đặt cách các vật đó ≥ 2 ô nên đứng sát cần thì luôn gạt được. */
    const leverNear = (world: World, near: (s: Spawn) => boolean) => {
      const busy =
        world.chests.some((c) => !c.opened && !c.hidden && near(c.spawn)) ||
        world.level.spawns.some((s) => ((s.kind === 'door' && world.grid.get(s.tx, s.ty) === Tile.Door) || s.kind === 'exit') && near(s));
      if (busy) return null;
      for (const v of valves) for (const l of v.levers) if (near(l)) return { v, l };
      return null;
    };
    return {
      valves,
      update(world: World) {
        for (const v of valves) {
          if (!v.pendingClose || occupied(world, v)) continue;
          v.pendingClose = false;
          setGates(world, v, Tile.Gate);
        }
      },
      interact(world: World, near) {
        const f = leverNear(world, near);
        if (!f) return false;
        toggle(world, f.v, f.l);
        return true;
      },
      nearby(world: World, near) {
        const f = leverNear(world, near);
        return f ? { kind: 'vlever', spawn: f.l } : null;
      },
      goals(world: World) {
        // Van đóng: cần phía ngoài chỉ đáng gạt khi bên kia còn rương chưa mở; cần phía trong luôn là việc (ai kẹt trong ngõ thì gạt ra —
        // từ ngoài không tới được nên bot ngoài ngõ tự bỏ qua).
        const out = [];
        for (const v of valves) {
          if (v.open || !v.gates[0]) continue;
          const g = v.gates[0];
          const worth = world.chests.some((c) => !c.opened && !c.hidden && Math.hypot(c.spawn.tx - g.tx, c.spawn.ty - g.ty) <= 8);
          for (const l of v.levers) if (inner.has(l.id) || worth) out.push({ tx: l.tx, ty: l.ty, label: 'Cần gạt van', interact: true });
        }
        return out;
      },
      snapshot: () => valves.map((v) => [v.group, v.open ? 1 : 0]),
      restore(world: World, data: unknown) {
        for (const [g, o] of (data as [string, number][] | null) ?? []) {
          const v = valves.find((x) => x.group === g);
          if (!v) continue;
          v.open = !!o;
          v.pendingClose = false;
          setGates(world, v, v.open ? Tile.Floor : Tile.Gate);
        }
      },
    };
  },
});
