// US-MAZE-07: gói / mở kết quả `resolveLevel` để gửi qua Web Worker (structured clone mất lớp `Grid`).
import type { Content } from '@/content';
import { setContentOverrides } from '@/content';
import { Grid } from '@/sim/grid';
import type { LevelDef } from '@/sim/level';
import { resolveLevel, type ResolvedLevel } from '@/sim/resolveLevel';

/** Tham số dựng màn (giống chữ ký `resolveLevel`, bỏ `who` — chỉ làng dùng, làng không qua worker). */
export interface GenArgs {
  levelId: string;
  playerLevel: number;
  partyN: number;
}

export interface PackedLevel {
  level: Omit<LevelDef, 'grid'> & { grid: { w: number; h: number; tiles: Uint8Array } };
  name: string;
  generated: boolean;
}

export interface GenRequest {
  id: number;
  args: GenArgs;
  /** Lớp ghi đè nội dung đang dùng ở luồng chính (`contentOverrideState().layers`) — worker áp y hệt. */
  layers: unknown[];
}
export type GenReply = { id: number; ok: true; packed: PackedLevel; ms: number } | { id: number; ok: false; error: string };

/** Chỉ màn sinh theo seed mới tốn thời gian → chạy worker; làng / màn làm tay / phòng boss dựng thẳng. */
export const isGeneratedLevelId = (levelId: string) => /^(gen|quick|race):/.test(levelId);

export function packLevel(r: ResolvedLevel): PackedLevel {
  const grid = r.level.grid; // thay tại chỗ → giữ thứ tự khóa như bản gốc
  return { level: { ...r.level, grid: { w: grid.w, h: grid.h, tiles: grid.tiles } }, name: r.name, generated: r.generated };
}

export function unpackLevel(p: PackedLevel): ResolvedLevel {
  const grid = p.level.grid;
  return { level: { ...p.level, grid: new Grid(grid.w, grid.h, grid.tiles) }, name: p.name, generated: p.generated };
}

export const resolveArgs = (content: Content, a: GenArgs): ResolvedLevel => resolveLevel(content, a.levelId, a.playerLevel, undefined, a.partyN);

/** Phần thân worker (thuần, test gọi trực tiếp): áp ghi đè nội dung một lần theo `layers`, dựng màn, gói lại. */
export function makeGenHandler(getContent: () => Content) {
  let applied = '[]';
  return (req: GenRequest, now: () => number): GenReply => {
    try {
      const key = JSON.stringify(req.layers);
      if (key !== applied) {
        setContentOverrides(...req.layers);
        applied = key;
      }
      const t0 = now();
      const packed = packLevel(resolveArgs(getContent(), req.args));
      return { id: req.id, ok: true, packed, ms: now() - t0 };
    } catch (e) {
      return { id: req.id, ok: false, error: e instanceof Error ? e.message : String(e) };
    }
  };
}
