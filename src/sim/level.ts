// Định nghĩa màn chơi (bố cục + điểm sinh). Bộ sinh maze (E5) sẽ xuất cùng định dạng này.
import { Grid, Tile } from './grid';

export type SpawnKind =
  | 'hero'
  | 'hold'
  | 'safe'
  | 'exit'
  | 'chest'
  | 'key'
  | 'door'
  | 'enemy'
  | 'spike'
  | 'boss'
  | 'pillar'
  | 'moss'
  // vật thể nhiệm vụ (quests.ts)
  | 'light'
  | 'cage'
  | 'clue'
  | 'treasure'
  | 'supply'
  // làng
  | 'npc'
  | 'gate'
  | 'tower'
  | 'deco'
  // cơ chế vùng (src/sim/mechanisms) — module tự đăng ký loại của mình
  | (string & {});

export interface Spawn {
  /** Id ổn định trong màn (dùng làm khóa phần thưởng, khóa lưu trạng thái). */
  id: string;
  kind: SpawnKind;
  tx: number;
  ty: number;
  enemyId?: string;
  /** Lệch pha bẫy (ms) để các bẫy liền nhau không bật cùng lúc. */
  phaseMs?: number;
  /** Thuộc nhiệm vụ nào (vật thể nhiệm vụ, quái canh, quái tinh anh). */
  questId?: string;
  /** Quái tinh anh (nhiệm vụ Săn thủ lĩnh). */
  elite?: boolean;
  /** Quái canh của vật thể này (lồng): phải hạ hết mới mở được. */
  guardOf?: string;
  /** Làng: mã NPC / mã vùng của cổng. */
  npcId?: string;
  regionId?: string;
  /** Boss của phòng (mặc định boss của vùng). */
  bossId?: string;
  /** Tham số riêng của cơ chế vùng (nhóm công tắc, hướng ray, chu kỳ…). */
  data?: Record<string, string | number>;
}

export interface LevelDef {
  id: string;
  regionId: string;
  /** Cấp quái của màn (nằm trong khoảng của vùng). */
  level: number;
  grid: Grid;
  spawns: Spawn[];
  /** Nhiệm vụ phụ của màn (bộ sinh đặt sẵn vật thể). */
  quests?: import('./quests').QuestPlan[];
}

const ENEMY_CHARS: Record<string, string> = { W: 'moss_wolf', B: 'leaf_beetle', T: 'leaf_pangolin' };

/**
 * Đọc màn từ chữ: # tường · . nền · P anh hùng (kèm điểm an toàn) · S điểm an toàn · X lối thoát ·
 * C rương · K chìa · D cửa · ^ bẫy gai · W/B/T quái Rừng · G boss của vùng · O cột tàn tích (đặc) ·
 * M ô rêu tối (chỉ bật ở GĐ2 của boss) · ~ nước/hố (không đi được, nhìn/bắn qua được) · a–z đồ vật phòng boss (kind 'bprop', data.tag = chữ; module boss tự đọc).
 */
export function parseAsciiLevel(id: string, regionId: string, level: number, rows: string[]): LevelDef {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const grid = new Grid(w, h);
  const spawns: Spawn[] = [];
  const counters: Record<string, number> = {};
  const add = (kind: SpawnKind, tx: number, ty: number, extra: Partial<Spawn> = {}) => {
    const n = (counters[kind] = (counters[kind] ?? 0) + 1);
    spawns.push({ id: `${kind}${n}`, kind, tx, ty, ...extra });
  };
  rows.forEach((row, ty) => {
    for (let tx = 0; tx < w; tx++) {
      const ch = row[tx] ?? '#';
      if (ch === '#') grid.set(tx, ty, Tile.Wall);
      else if (ch === 'D') {
        grid.set(tx, ty, Tile.Door);
        add('door', tx, ty);
      } else if (ch === 'P') {
        add('hero', tx, ty);
        add('safe', tx, ty);
      } else if (ch === 'S') add('safe', tx, ty);
      else if (ch === 'X') add('exit', tx, ty);
      else if (ch === 'C') add('chest', tx, ty);
      else if (ch === 'K') add('key', tx, ty);
      else if (ch === '^') add('spike', tx, ty, { phaseMs: ((tx + ty) % 3) * 400 });
      else if (ch === 'G') add('boss', tx, ty);
      else if (ch === 'O') {
        grid.set(tx, ty, Tile.Wall);
        add('pillar', tx, ty);
      } else if (ch === 'M') add('moss', tx, ty);
      else if (ch === '~') grid.set(tx, ty, Tile.Pit);
      else if (ch >= 'a' && ch <= 'z') add('bprop', tx, ty, { data: { tag: ch, decor: 1 } });
      else if (ENEMY_CHARS[ch]) add('enemy', tx, ty, { enemyId: ENEMY_CHARS[ch] });
    }
  });
  if (!spawns.some((s) => s.kind === 'hero')) throw new Error(`Màn ${id}: thiếu điểm xuất phát P`);
  return { id, regionId, level, grid, spawns };
}
