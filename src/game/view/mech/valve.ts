// Vẽ cần gạt van (US-M4SWAMP-07): cửa van chắn ngõ (song chắn thép + vạch đỏ, mở → vết chân cửa mờ) và cần gạt
// (đèn đỏ ↔ lime đổi tức thì + núm lên/xuống). Gạt: vòng lóe ngắn; giảm chuyển động → không lóe. Logic ở ../swampMechs.ts.
import { TILE } from '@/sim/grid';
import { VALVE_ID, type ValveInstance } from '@/sim/mechanisms/valve';
import { closingAlpha, valveFlash, valveLook } from '../swampMechs';
import { registerMechView } from './registry';

const STEEL = 0x8c97ad;
const STEEL_D = 0x3e4656;
type ReduceHost = { app?: { store: { get(): { settings: { reduceMotion?: boolean } } } } };

registerMechView(VALVE_ID, (scene, _world, inst) => {
  const { valves } = inst as ValveInstance;
  const g = scene.add.graphics().setDepth(5);
  const reduce = () => !!(scene as unknown as ReduceHost).app?.store.get().settings.reduceMotion;
  const toggledAt = new Map<string, number>(); // nhóm → lúc gạt (ms, đồng hồ view)
  const last = new Map(valves.map((v) => [v.group, v.open] as const));
  let clock = 0;
  return {
    update(_alpha: number, now: number) {
      clock = now;
      g.clear();
      const still = reduce();
      for (const v of valves) {
        if (last.get(v.group) !== v.open) (last.set(v.group, v.open), toggledAt.set(v.group, now));
        const look = valveLook(v);
        for (const s of v.gates) {
          const x = s.tx * TILE;
          const y = s.ty * TILE;
          if (look.gate === 'open') {
            g.lineStyle(2, look.color, 0.45).strokeRect(x + 3, y + 3, TILE - 6, TILE - 6); // vết khung cửa đã mở
            continue;
          }
          const a = look.gate === 'closing' ? closingAlpha(now, still) : 1;
          g.fillStyle(STEEL_D, 0.85 * a).fillRect(x, y, TILE, TILE);
          g.fillStyle(STEEL, a);
          for (let i = 0; i < 4; i++) g.fillRect(x + 8 + i * 14, y + 4, 6, TILE - 8); // song chắn
          g.fillStyle(look.color, a).fillRect(x + 4, y + TILE / 2 - 4, TILE - 8, 8); // vạch đỏ ngang
          g.lineStyle(3, look.color, a).strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
        }
        const since = now - (toggledAt.get(v.group) ?? -1e9);
        const flash = valveFlash(since, still);
        for (const l of v.levers) {
          const cx = l.tx * TILE + TILE / 2;
          const cy = l.ty * TILE + TILE / 2;
          g.fillStyle(STEEL_D, 1).fillRoundedRect(cx - 14, cy + 2, 28, 14, 4); // đế
          const ky = look.knob === 'up' ? -22 : 14; // núm: lên = mở, xuống = đóng
          g.lineStyle(5, STEEL, 1).lineBetween(cx, cy + 6, cx + 10, cy + ky);
          g.fillStyle(STEEL, 1).fillCircle(cx + 10, cy + ky, 5);
          g.fillStyle(look.color, 1).fillCircle(cx - 4, cy - 8, 8); // đèn
          g.lineStyle(2, 0x14122b, 1).strokeCircle(cx - 4, cy - 8, 8);
          if (flash > 0) g.lineStyle(4, look.color, flash).strokeCircle(cx, cy, 20 + (1 - flash) * 14);
        }
      }
    },
    state: () => ({ valves: valves.map((v) => ({ group: v.group, ...valveLook(v) })), clock }),
  };
});
