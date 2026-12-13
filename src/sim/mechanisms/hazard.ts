// Bẫy chu kỳ theo vùng (Docs/product/M4-REGIONS.md): đá rơi (Mỏ), bùn phun (Đầm), búa piston (Thành Cổ), tia nắng (Lâu Đài).
// Luôn báo trước bằng vùng cam (bot/AI né được) rồi mới gây sát thương; không chặn đường (màn luôn giải được).
import { TILE, type Vec } from '../grid';
import { inShape } from '../shapes';
import type { TelegraphShape } from '../types';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const HAZARD_ID = 'hazard';

/** Thông số từng loại [cân bằng]: chu kỳ, thời gian báo trước, hình vùng. */
export const HAZARDS: Record<string, { cycleMs: number; warnMs: number; radius?: number; lane?: number }> = {
  rockfall: { cycleMs: 4000, warnMs: 1000, radius: 0.75 * TILE }, // vòng cam + bóng to dần 1 s
  geyser: { cycleMs: 4000, warnMs: 1000, radius: 0.8 * TILE }, // bong bóng 1 s rồi phun
  piston: { cycleMs: 3000, warnMs: 1500, radius: 0.7 * TILE }, // 3 đèn × 0,5 s rồi đập
  sunbeam: { cycleMs: 4000, warnMs: 1000, lane: 3 }, // khe sàn sáng 1 s rồi phóng tia dài 3 ô
  minecart: { cycleMs: 6000, warnMs: 1200, lane: 5 }, // ray dọc hành lang: còi + đèn 1,2 s rồi xe lao qua
};

export interface HazardInstance extends MechanismInstance {
  list: { id: string; pos: Vec; kind: string; phase: number; dir: Vec; cycle: number; struck: number; off: boolean; offBy?: string }[];
  levers: { spawn: import('../level').Spawn; target: string }[];
}

registerMechanism({
  id: HAZARD_ID,
  kinds: ['hazard', 'hlever'],
  create(_w: World, spawns): HazardInstance {
    const levers = spawns.filter((s) => s.kind === 'hlever').map((s) => ({ spawn: s, target: String(s.data?.target ?? '') }));
    const list = spawns.filter((s) => s.kind === 'hazard').map((s) => ({
      id: s.id,
      off: false,
      pos: center(s),
      kind: String(s.data?.variant ?? 'rockfall'),
      phase: Number(s.data?.phase ?? 0),
      dir: { x: Number(s.data?.dx ?? 1), y: Number(s.data?.dy ?? 0) },
      cycle: -1,
      struck: -1,
      // Hành lang bẫy (US-M4GEAR-21): bẫy tắt khi cơ cấu nhiệm vụ `offBy` đã làm xong (suy từ questDone → lưu/khôi phục sẵn).
      ...(s.data?.offBy !== undefined ? { offBy: String(s.data.offBy) } : {}),
    }));
    const shapeOf = (hz: (typeof list)[number]): TelegraphShape => {
      const P = HAZARDS[hz.kind] ?? HAZARDS['rockfall']!;
      if (P.lane) {
        const from = { x: hz.pos.x - hz.dir.x * TILE * 0.5, y: hz.pos.y - hz.dir.y * TILE * 0.5 };
        return { type: 'lane', from, dir: { ...hz.dir }, length: P.lane * TILE, width: 0.8 * TILE };
      }
      return { type: 'circle', from: { ...hz.pos }, radius: P.radius ?? TILE * 0.75 };
    };
    const leverNear = (near: (s: import('../level').Spawn) => boolean) => levers.find((l) => near(l.spawn) && !list.find((x) => x.id === l.target)?.off);
    return {
      list,
      levers,
      interact(w: World, near) {
        // Cần gạt tắt búa piston (Docs/product/M4-REGIONS.md mục 4: "có công tắc tắt").
        const l = leverNear(near);
        if (!l) return false;
        const hz = list.find((x) => x.id === l.target);
        if (hz) {
          hz.off = true;
          w.clearDangers(hz);
          w.emit({ type: 'bossFx', fx: 'lever_off', x: hz.pos.x, y: hz.pos.y });
        }
        return true;
      },
      nearby(_w: World, near) {
        const l = leverNear(near);
        return l ? { kind: 'hlever', spawn: l.spawn } : null;
      },
      update(w: World) {
        for (const hz of list) {
          if (!hz.off && hz.offBy !== undefined && w.questDone.has(hz.offBy)) {
            hz.off = true;
            w.clearDangers(hz);
            w.emit({ type: 'bossFx', fx: 'lever_off', x: hz.pos.x, y: hz.pos.y });
          }
          if (hz.off) continue;
          const P = HAZARDS[hz.kind] ?? HAZARDS['rockfall']!;
          const t = w.time + hz.phase;
          const cycle = Math.floor(t / P.cycleMs);
          const local = t - cycle * P.cycleMs;
          const strikeAt = P.cycleMs - 400; // báo trước [strikeAt − warnMs, strikeAt), đánh tại strikeAt
          // Chỉ bẫy gần người chơi (≤ 10 ô) mới báo/đánh — đỡ tốn và không làm nhiễu vùng cam.
          // Bẫy chỉ chạy khi có bé còn đứng trong 10 ô (không phí tính toán nơi không ai tới).
          if (!w.targetPool.some((h) => Math.hypot(h.pos.x - hz.pos.x, h.pos.y - hz.pos.y) <= 10 * TILE)) continue;
          if (local >= strikeAt - P.warnMs && local < strikeAt && hz.cycle !== cycle) {
            hz.cycle = cycle;
            w.warn(shapeOf(hz), strikeAt - local, 0, hz);
          }
          if (local >= strikeAt && hz.struck !== cycle && hz.cycle === cycle) {
            hz.struck = cycle;
            const shape = shapeOf(hz);
            for (const h of w.heroes) {
              if (h.state !== 'down' && inShape(shape, h.pos, h.radius * 0.5)) w.damageHero(Math.round(h.maxHp * w.content.combat.trap.damagePctMaxHp * 2), hz.pos, 260, h);
            }
            const fx = shape.type === 'lane' ? { x: hz.pos.x + hz.dir.x * TILE, y: hz.pos.y + hz.dir.y * TILE } : hz.pos;
            w.emit({ type: 'strike', x: fx.x, y: fx.y, radius: shape.type === 'circle' ? shape.radius : TILE * 0.8, fx: hz.kind });
          }
        }
      },
      snapshot: () => list.filter((x) => x.off).map((x) => x.id),
      restore(_w: World, data: unknown) {
        for (const id of (data as string[] | null) ?? []) {
          const hz = list.find((x) => x.id === id);
          if (hz) hz.off = true;
        }
      },
    };
  },
});
