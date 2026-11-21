// Vùng 3 · Đầm Lầy Sương: bãi bùn (đi chậm ×0,55) và sương dày (tầm nhìn ×0,6 khi đứng trong) — Docs/product/M4-REGIONS.md mục 3.
// Mỗi vật là một vùng tròn `data.r` ô. Không chắn đường nên màn luôn giải được; chỉ đổi nhịp đi.
// Đèn xua sương `mlamp`: E bật → tan mọi vùng sương trong bán kính 3 ô (vĩnh viễn trong lượt chơi).
import { TILE } from '../grid';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const MIST_ID = 'mist';
const MUD_SLOW = 0.55;
const FOG_VISION = 0.6;
export const LAMP_CLEAR_TILES = 3;

export interface MistInstance extends MechanismInstance {
  cleared: ReadonlySet<string>;
  lit: ReadonlySet<string>;
}

registerMechanism({
  id: MIST_ID,
  kinds: ['mud', 'fog', 'mlamp'],
  create(_w: World, spawns): MistInstance {
    const mud = spawns.filter((s) => s.kind === 'mud');
    const fog = spawns.filter((s) => s.kind === 'fog');
    const lamps = spawns.filter((s) => s.kind === 'mlamp');
    const cleared = new Set<string>();
    const lit = new Set<string>();
    const inside = (s: { tx: number; ty: number; data?: Record<string, string | number> }, x: number, y: number) =>
      Math.hypot(center(s).x - x, center(s).y - y) <= Number(s.data?.r ?? 2) * TILE;
    const light = (w: World, l: (typeof lamps)[number], silent = false) => {
      lit.add(l.id);
      const c = center(l);
      for (const f of fog) if (Math.hypot(center(f).x - c.x, center(f).y - c.y) <= LAMP_CLEAR_TILES * TILE) cleared.add(f.id);
      if (!silent) w.emit({ type: 'bossFx', fx: 'fog_lamp', x: c.x, y: c.y, radius: LAMP_CLEAR_TILES * TILE });
    };
    const lampNear = (near: (s: (typeof lamps)[number]) => boolean) => lamps.find((l) => !lit.has(l.id) && near(l));
    return {
      cleared,
      lit,
      speedMul: (tx: number, ty: number) => (mud.some((m) => inside(m, tx * TILE + TILE / 2, ty * TILE + TILE / 2)) ? MUD_SLOW : 1),
      visionMul: (_w: World, h) => (fog.some((f) => !cleared.has(f.id) && inside(f, h.pos.x, h.pos.y)) ? FOG_VISION : 1),
      interact(w: World, near) {
        const l = lampNear(near);
        if (!l) return false;
        light(w, l);
        return true;
      },
      nearby(_w: World, near) {
        const l = lampNear(near);
        return l ? { kind: 'mlamp', spawn: l } : null;
      },
      snapshot: () => [...lit],
      restore(w: World, data: unknown) {
        for (const id of (data as string[] | null) ?? []) {
          const l = lamps.find((x) => x.id === id);
          if (l) light(w, l, true);
        }
      },
    };
  },
});
