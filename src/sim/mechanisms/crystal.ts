// Vùng 2 · Mỏ Pha Lê: công tắc pha lê (giẫm lên) mở cửa pha lê cùng nhóm (Docs/product/M4-REGIONS.md mục 2).
// Cửa = ô tường có `data.blocks = nhóm`; công tắc có `data.opens = nhóm` (bộ kiểm tra màn dùng cặp này để đảm bảo giải được).
// Mở là vĩnh viễn (không khóa đường lại). Lưu: danh sách nhóm đã mở.
import { Tile } from '../grid';
import { center, type World } from '../world';
import { registerMechanism } from './registry';

export const CRYSTAL_ID = 'crystal';

export interface CrystalInstance {
  open: ReadonlySet<string>;
}

registerMechanism({
  id: CRYSTAL_ID,
  kinds: ['cdoor', 'cswitch'],
  create(w: World, spawns) {
    const doors = spawns.filter((s) => s.kind === 'cdoor');
    const switches = spawns.filter((s) => s.kind === 'cswitch');
    const open = new Set<string>();
    const group = (s: { data?: Record<string, string | number> }) => String(s.data?.blocks ?? s.data?.opens);
    for (const d of doors) w.grid.set(d.tx, d.ty, Tile.Wall);
    const openGroup = (g: string, silent = false) => {
      if (open.has(g)) return;
      open.add(g);
      for (const d of doors) if (group(d) === g) w.grid.set(d.tx, d.ty, Tile.Floor);
      w.refreshFlow(true);
      w.vision.bakeStatic();
      if (!silent) w.emit({ type: 'bossFx', fx: 'crystal_open', x: 0, y: 0, radius: 0 });
    };
    return {
      open,
      update(world: World) {
        for (const s of switches) {
          const g = group(s);
          if (open.has(g)) continue;
          const c = center(s);
          // Công tắc pha lê: BẤT KỲ bé còn đứng giẫm lên là mở (nhóm cửa chung).
          if (world.heroes.some((h) => h.state !== 'down' && Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= 40)) {
            openGroup(g);
            world.emit({ type: 'hint', text: 'crystal_door' });
          }
        }
      },
      goals() {
        return switches
          .filter((s) => !open.has(group(s)))
          .map((s) => ({ tx: s.tx, ty: s.ty, label: 'Công tắc pha lê', interact: false }));
      },
      snapshot: () => [...open],
      restore(_w: World, data: unknown) {
        for (const g of (data as string[] | null) ?? []) openGroup(g, true);
      },
    };
  },
});
