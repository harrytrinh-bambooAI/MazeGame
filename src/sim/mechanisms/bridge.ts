// Vùng 3 · Đầm Lầy Sương: cầu gãy (Docs/product/M4-REGIONS.md mục 3). Ô gãy = hố nước `bgap` (data.blocks = nhóm);
// bộ phận cầu phát sáng `bpart` (data.opens = nhóm) nằm ở nhánh khác — đi qua là nhặt, tới chỗ gãy nhấn E để lắp.
// Cầu đã sửa là vĩnh viễn. Chỉ đặt trên lối vào nhánh phụ có rương (không chặn đường chính).
// Cầu ánh sáng (US-M4SWAMP-04/22, BUG-L4-01/06): nhóm không có `bpart` mà có vật mở là đèn xua sương `mlamp` / đèn trụ nhiệm vụ
// `light` (data.opens = nhóm) → nối đủ mạng đèn (bật/thắp hết) thì cầu tự hiện, không cần nhấn E ở chỗ gãy.
import { Tile } from '../grid';
import type { Spawn } from '../level';
import { center, type World } from '../world';
import { MIST_ID, type MistInstance } from './mist';
import { registerMechanism, type MechanismInstance } from './registry';

export const BRIDGE_ID = 'bridge';

export interface BridgeInstance extends MechanismInstance {
  carried: ReadonlySet<string>;
  fixed: ReadonlySet<string>;
  /** Cầu ánh sáng: nhóm → đèn phải bật (tiến độ n/N = số đèn đã bật / số đèn). */
  network: ReadonlyMap<string, readonly Spawn[]>;
}

registerMechanism({
  id: BRIDGE_ID,
  kinds: ['bgap', 'bpart'],
  create(w: World, spawns): BridgeInstance {
    const gaps = spawns.filter((s) => s.kind === 'bgap');
    const parts = spawns.filter((s) => s.kind === 'bpart');
    const group = (s: { data?: Record<string, string | number> }) => String(s.data?.blocks ?? s.data?.opens);
    const carried = new Set<string>();
    const fixed = new Set<string>();
    for (const g of gaps) w.grid.set(g.tx, g.ty, Tile.Pit);
    // Mạng đèn: nhóm → các đèn phải bật (đèn xua sương hoặc đèn trụ nhiệm vụ).
    const net = new Map<string, Spawn[]>();
    for (const s of w.level.spawns) {
      if ((s.kind !== 'mlamp' && s.kind !== 'light') || s.data?.opens === undefined) continue;
      const g = String(s.data.opens);
      if (gaps.some((x) => group(x) === g)) net.set(g, [...(net.get(g) ?? []), s]);
    }
    const lampOn = (world: World, s: Spawn) =>
      s.kind === 'light' ? world.questDone.has(s.id) : !!(world.mechs.find((m) => m.id === MIST_ID)?.inst as MistInstance | undefined)?.lit.has(s.id);
    const fix = (g: string, silent = false) => {
      if (fixed.has(g)) return;
      fixed.add(g);
      carried.delete(g);
      for (const s of gaps) if (group(s) === g) w.grid.set(s.tx, s.ty, Tile.Floor);
      w.gridChanged();
      if (!silent) {
        const c = center(gaps.find((s) => group(s) === g)!);
        w.emit({ type: 'bossFx', fx: 'bridge_fix', x: c.x, y: c.y });
      }
    };
    const gapNear = (near: (s: (typeof gaps)[number]) => boolean) => gaps.find((s) => !fixed.has(group(s)) && !net.has(group(s)) && near(s));
    return {
      carried,
      fixed,
      network: net,
      update(world: World) {
        for (const [g, lamps] of net) if (!fixed.has(g) && lamps.every((l) => lampOn(world, l))) fix(g);
        for (const p of parts) {
          const g = group(p);
          if (carried.has(g) || fixed.has(g)) continue;
          const c = center(p);
          // Linh kiện cầu: bé nào chạm trước nhặt, nhưng đội dùng chung (bé nào cũng sửa được cầu).
          if (world.heroes.some((h) => h.state !== 'down' && Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= 40)) {
            carried.add(g);
            world.emit({ type: 'bossFx', fx: 'part_taken', x: c.x, y: c.y });
          }
        }
      },
      interact(world: World, near) {
        const s = gapNear(near);
        if (!s) return false;
        if (carried.has(group(s))) fix(group(s));
        else world.emit({ type: 'hint', text: 'bridge_part' });
        return true;
      },
      nearby(_world: World, near) {
        const s = gapNear(near);
        return s ? { kind: carried.has(group(s)) ? 'bgap_fix' : 'bgap', spawn: s } : null;
      },
      goals(world: World) {
        // Chỉ đáng sửa khi bên kia còn rương chưa mở.
        const worth = (g: string) => {
          const s = gaps.find((x) => group(x) === g);
          return !!s && world.chests.some((c) => !c.opened && !c.hidden && Math.hypot(c.spawn.tx - s.tx, c.spawn.ty - s.ty) <= 8);
        };
        const out = [];
        for (const p of parts) if (!carried.has(group(p)) && !fixed.has(group(p)) && worth(group(p))) out.push({ tx: p.tx, ty: p.ty, label: 'Bộ phận cầu', interact: false });
        for (const s of gaps) if (carried.has(group(s)) && !fixed.has(group(s))) out.push({ tx: s.tx, ty: s.ty, label: 'Cầu gãy', interact: true });
        // Cầu ánh sáng: bật các đèn xua sương còn tắt của mạng (đèn trụ nhiệm vụ do nhiệm vụ dẫn đường).
        for (const [g, lamps] of net) {
          if (fixed.has(g) || !worth(g)) continue;
          for (const l of lamps) if (l.kind === 'mlamp' && !lampOn(world, l)) out.push({ tx: l.tx, ty: l.ty, label: 'Đèn xua sương', interact: true });
        }
        return out;
      },
      snapshot: () => ({ carried: [...carried], fixed: [...fixed] }),
      restore(_w: World, data: unknown) {
        const d = data as { carried?: string[]; fixed?: string[] } | null;
        for (const g of d?.fixed ?? []) fix(g, true);
        for (const g of d?.carried ?? []) if (!fixed.has(g)) carried.add(g);
      },
    };
  },
});
