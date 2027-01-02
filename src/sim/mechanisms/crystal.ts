// Vùng 2 · Mỏ Pha Lê: công tắc pha lê (giẫm lên) mở cửa pha lê cùng nhóm (Docs/product/M4-REGIONS.md mục 2).
// Cửa = ô tường có `data.blocks = nhóm`; công tắc có `data.opens = nhóm` (bộ kiểm tra màn dùng cặp này để đảm bảo giải được).
// PD-468 (AC-M4MINE-02-2/02-3): mỗi lần bé BƯỚC LÊN công tắc thì công tắc đổi bật ↔ tắt; cửa nhóm chỉ mở khi MỌI công tắc
// của nhóm đều bật (chuỗi N ≥ 2), gạt lại một công tắc thì cửa đóng. Cửa không đóng đè lên bé/quái: chờ ô cửa trống rồi mới đóng.
// Lưu: danh sách nhóm đã mở (dạng cũ) khi trạng thái công tắc suy ra được từ đó; nếu không thì { open, on, pending }.
import { Tile } from '../grid';
import type { Spawn } from '../level';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const CRYSTAL_ID = 'crystal';

export interface CrystalInstance {
  open: ReadonlySet<string>;
  /** Công tắc đang bật (spawn) — view vẽ cần gạt theo từng công tắc (chuỗi N: bật một nửa thì cửa còn đóng). */
  on: ReadonlySet<Spawn>;
}

/** K-260101-46: `onIds` = công tắc đang bật, đi theo ảnh mạng (`on` giữ tham chiếu spawn nên không gửi được); null = chưa ai gạt (hoặc chủ phòng bản cũ). */
interface CrystalNet {
  onIds: string[] | null;
}

interface CrystalSnap {
  open: string[];
  on: string[];
  pending: string[];
}

registerMechanism({
  id: CRYSTAL_ID,
  kinds: ['cdoor', 'cswitch'],
  create(w: World, spawns) {
    const doors = spawns.filter((s) => s.kind === 'cdoor');
    const switches = spawns.filter((s) => s.kind === 'cswitch');
    const open = new Set<string>();
    /** Công tắc đang bật (theo chỉ số trong `switches`, khóa = id spawn khi lưu). */
    const on = new Set<Spawn>();
    /** Công tắc đang có bé đứng (tick trước) — chỉ đổi trạng thái khi vừa bước lên. */
    const occ = new Set<Spawn>();
    /** Nhóm chờ đóng (ô cửa đang có bé/quái). */
    const pending = new Set<string>();
    /** Sau khôi phục: tick đầu chỉ ghi ai đang đứng, không đổi công tắc (bé đứng sẵn trên công tắc không tự gạt). */
    let primed = false;
    const group = (s: { data?: Record<string, string | number> }) => String(s.data?.blocks ?? s.data?.opens);
    const keyOf = (s: Spawn, i: number) => s.id || `#${i}`;
    for (const d of doors) w.grid.set(d.tx, d.ty, Tile.Wall);
    const onKeys = () => switches.flatMap((s, i) => (on.has(s) ? [keyOf(s, i)] : []));

    const allOn = (g: string) => switches.every((s) => group(s) !== g || on.has(s));
    const doorBusy = (world: World, g: string) =>
      doors.some((d) => {
        if (group(d) !== g) return false;
        const c = center(d);
        const hit = (p: { x: number; y: number }, r: number) => Math.abs(p.x - c.x) < 32 + r && Math.abs(p.y - c.y) < 32 + r;
        return world.heroes.some((h) => !h.removed && hit(h.pos, h.radius)) || world.enemies.some((e) => e.alive && hit(e.pos, e.radius));
      });
    const setDoors = (world: World, g: string, tile: (typeof Tile)[keyof typeof Tile]) => {
      for (const d of doors) if (group(d) === g) world.grid.set(d.tx, d.ty, tile);
      world.refreshFlow(true);
      world.vision.bakeStatic();
    };
    const openGroup = (world: World, g: string, silent = false) => {
      pending.delete(g);
      if (open.has(g)) return;
      open.add(g);
      setDoors(world, g, Tile.Floor);
      if (!silent) world.emit({ type: 'bossFx', fx: 'crystal_open', x: 0, y: 0, radius: 0 });
    };
    const closeGroup = (world: World, g: string) => {
      if (!open.has(g)) return;
      if (doorBusy(world, g)) {
        pending.add(g);
        return;
      }
      pending.delete(g);
      open.delete(g);
      setDoors(world, g, Tile.Wall);
      world.emit({ type: 'bossFx', fx: 'crystal_close', x: 0, y: 0, radius: 0 });
    };
    const standing = (world: World, s: Spawn) => {
      const c = center(s);
      return world.heroes.some((h) => !h.removed && h.state !== 'down' && Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= 40);
    };

    const inst: CrystalNet & CrystalInstance & MechanismInstance = {
      open,
      on,
      onIds: null,
      // K-260101-25: ảnh mạng không mang `on` → máy khách tự theo dõi bước chân như chủ phòng (chỉ công tắc, cửa lấy từ ảnh).
      // K-260101-46: chủ phòng đã gửi `onIds` thì lấy đúng theo đó (bé vào sau không thấy các lần gạt trước); cửa chờ đóng suy từ đó.
      netRefresh(world: World) {
        const sent = inst.onIds && new Set(inst.onIds);
        switches.forEach((s, i) => {
          const here = standing(world, s);
          if (sent) sent.has(keyOf(s, i)) ? on.add(s) : on.delete(s);
          else if (here && !occ.has(s)) on.has(s) ? on.delete(s) : on.add(s);
          if (here) occ.add(s);
          else occ.delete(s);
        });
        if (!sent) return;
        pending.clear();
        for (const g of open) if (!allOn(g)) pending.add(g);
      },
      update(world: World) {
        const fresh = primed;
        primed = false;
        for (const s of switches) {
          const here = standing(world, s);
          const stepped = here && !occ.has(s) && !fresh;
          if (here) occ.add(s);
          else occ.delete(s);
          if (!stepped) continue;
          // Vừa bước lên: đổi bật ↔ tắt (đứng yên không đổi; 2 bé cùng đứng chỉ tính 1 lần).
          const g = group(s);
          if (on.has(s)) {
            on.delete(s);
            inst.onIds = onKeys();
            closeGroup(world, g);
          } else {
            on.add(s);
            inst.onIds = onKeys();
            if (allOn(g) && !open.has(g)) {
              openGroup(world, g);
              world.emit({ type: 'hint', text: 'crystal_door' });
            } else if (allOn(g)) pending.delete(g);
          }
        }
        for (const g of [...pending]) if (!doorBusy(world, g)) closeGroup(world, g);
      },
      goals(world: World) {
        const out: { tx: number; ty: number; label: string; interact: boolean }[] = [];
        for (const s of switches) {
          if (on.has(s) || open.has(group(s))) continue;
          if (occ.has(s)) {
            // Đang đứng trên công tắc vừa tắt: bước ra một ô sàn kề rồi bước lại mới bật được.
            const n = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).find(([dx, dy]) => !world.grid.isSolid(s.tx + dx, s.ty + dy));
            if (n) out.push({ tx: s.tx + n[0], ty: s.ty + n[1], label: 'Công tắc pha lê', interact: false });
            continue;
          }
          out.push({ tx: s.tx, ty: s.ty, label: 'Công tắc pha lê', interact: false });
        }
        return out;
      },
      snapshot: () => {
        const simple = pending.size === 0 && switches.every((s) => on.has(s) === open.has(group(s)));
        if (simple) return [...open];
        const snap: CrystalSnap = { open: [...open], on: onKeys(), pending: [...pending] };
        return snap;
      },
      restore(world: World, data: unknown) {
        on.clear();
        pending.clear();
        occ.clear();
        primed = true;
        const keep = new Set(Array.isArray(data) ? (data as string[]) : data == null ? [] : (data as CrystalSnap).open);
        for (const g of [...open]) {
          if (keep.has(g)) continue;
          open.delete(g);
          setDoors(world, g, Tile.Wall);
        }
        if (Array.isArray(data) || data == null) {
          for (const g of (data as string[] | null) ?? []) {
            for (const s of switches) if (group(s) === g) on.add(s);
            openGroup(world, g, true);
          }
          if (on.size) inst.onIds = onKeys();
          return;
        }
        const d = data as CrystalSnap;
        const ids = new Set(d.on);
        switches.forEach((s, i) => {
          if (ids.has(keyOf(s, i))) on.add(s);
        });
        for (const g of d.open) openGroup(world, g, true);
        for (const g of d.pending) pending.add(g);
        inst.onIds = onKeys();
      },
    };
    return inst;
  },
});
